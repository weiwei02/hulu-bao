#!/usr/bin/env python3
"""
批量生成《呼噜宝侦探》多角色中文配音 MP3（支持 v2 共享语音池 + 按内容哈希增量 + 24kbps 单声道压缩 + 断点续传）。

依赖：
  python3 -m pip install edge-tts
  brew install ffmpeg   # 可选：用于将语音二次压缩为 24kbps 单声道 22050Hz MP3（体积再降 ~60%）

使用方式：
  # 1. 先导出 v2 清单（任选其一）
  node scripts/build-voice-manifest.mjs --shared-only          # 仅 14 条高频共享语音（~150KB）
  node scripts/build-voice-manifest.mjs --seasons 1-6 --bonus  # 第 1~6 季 + 12 篇番外
  node scripts/build-voice-manifest.mjs --seasons 7-12         # 后续按季增量

  # 2. 批量合成 MP3（自动跳过已生成，支持 24kbps 单声道压缩）
  python3 scripts/generate_voice_pack.py --kind shared         # 先生成共享语音池（约 5 秒）
  python3 scripts/generate_voice_pack.py --seasons 1-6         # 增量生成第 1~6 季
  python3 scripts/generate_voice_pack.py --ep 1                # 仅生成第 1 话试听

  # 3. 增量上传到 COS（仅上传新增/变动文件）
  python3 scripts/upload_to_cos.py --voice-only
"""

import argparse
import asyncio
import json
import shutil
import subprocess
from pathlib import Path
from typing import Optional, Set


PITCH_MAP = {
    "pupu": "+8Hz",
    "apprentice": "+10Hz",
    "brown": "-2Hz",
    "thief": "+4Hz",
    "baker": "-6Hz",
    "police": "-8Hz",
    "suspect": "+0Hz",
    "narrator": "+0Hz",
}


def parse_season_set(expr: str) -> Set[int]:
    result: Set[int] = set()
    for part in expr.split(","):
        p = part.strip()
        if not p:
            continue
        if "-" in p:
            a, b = p.split("-", 1)
            lo, hi = int(a.strip()), int(b.strip())
            for s in range(min(lo, hi), max(lo, hi) + 1):
                result.add(s)
        else:
            result.add(int(p))
    return result


def transcode_mono_mp3(src: Path, bitrate: str, sample_rate: int) -> None:
    tmp = src.with_suffix(".tmp.mp3")
    cmd = [
        "ffmpeg",
        "-y",
        "-loglevel",
        "error",
        "-i",
        str(src),
        "-ac",
        "1",
        "-ar",
        str(sample_rate),
        "-b:a",
        bitrate,
        str(tmp),
    ]
    subprocess.run(cmd, check=True)
    tmp.replace(src)


async def synth_one(
    sem: asyncio.Semaphore,
    entry: dict,
    out_root: Path,
    rate: str,
    bitrate: str,
    sample_rate: int,
    use_ffmpeg: bool,
    force: bool,
) -> str:
    import edge_tts

    target = out_root / entry["path"]
    if target.exists() and target.stat().st_size > 200 and not force:
        return "skipped"

    target.parent.mkdir(parents=True, exist_ok=True)
    voice = entry.get("voice", "zh-CN-XiaoxiaoNeural")
    role = entry.get("role", "narrator")
    pitch = PITCH_MAP.get(role, "+0Hz")
    text = entry["text"]

    async with sem:
        comm = edge_tts.Communicate(text=text, voice=voice, rate=rate, pitch=pitch)
        await comm.save(str(target))
        if use_ffmpeg:
            await asyncio.to_thread(transcode_mono_mp3, target, bitrate, sample_rate)
    return "generated"


def resolve_manifest(root: Path, explicit: str) -> Path:
    if explicit:
        return Path(explicit).resolve()
    v2 = root / "remote_bundles" / "audio" / "voice" / "manifest.v2.json"
    if v2.exists():
        return v2
    return root / "remote_bundles" / "audio" / "voice" / "manifest.json"


async def main_async(args) -> None:
    root = Path(args.root).resolve()
    manifest_path = resolve_manifest(root, args.manifest)
    if not manifest_path.exists():
        raise SystemExit(
            f"Manifest not found: {manifest_path}\n"
            "Run `node scripts/build-voice-manifest.mjs --seasons 1-6 --bonus` first."
        )

    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    entries = manifest.get("entries", [])

    if args.kind != "all":
        entries = [e for e in entries if e.get("kind", "legacy") == args.kind]
    if args.seasons:
        season_set = parse_season_set(args.seasons)
        entries = [
            e
            for e in entries
            if e.get("kind") == "shared" or e.get("season") in season_set
        ]
    if args.ep:
        entries = [
            e
            for e in entries
            if e.get("epId") == args.ep or args.ep in (e.get("epIds") or [])
        ]
    if args.limit > 0:
        entries = entries[: args.limit]

    has_ffmpeg = shutil.which("ffmpeg") is not None
    use_ffmpeg = has_ffmpeg and not args.no_compress
    if not has_ffmpeg and not args.no_compress:
        print("[INFO] ffmpeg not found in PATH — saving raw edge-tts MP3 (install ffmpeg for 24kbps mono compression).")

    print(
        f"Manifest: {manifest_path.name} | Target lines: {len(entries)} | "
        f"concurrency={args.concurrency} | compress={'24k mono' if use_ffmpeg else 'raw'}"
    )
    out_root = root / "remote_bundles"

    sem = asyncio.Semaphore(args.concurrency)
    tasks = [
        synth_one(sem, e, out_root, args.rate, args.bitrate, args.sample_rate, use_ffmpeg, args.force)
        for e in entries
    ]

    gen = skip = fail = 0
    for i, fut in enumerate(asyncio.as_completed(tasks), 1):
        try:
            st = await fut
            if st == "generated":
                gen += 1
            else:
                skip += 1
        except Exception as exc:
            fail += 1
            print(f"[WARN] TTS failed: {exc}")
        if i % 25 == 0 or i == len(entries):
            print(f"  Progress: {i}/{len(entries)} (generated={gen}, skipped={skip}, failed={fail})")

    print(f"Done! generated={gen}, skipped={skip}, failed={fail}")


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Batch generate multi-role Mandarin TTS voice pack for HuluBao (v2 incremental + 24kbps mono)"
    )
    parser.add_argument("--root", default=".", help="Project root")
    parser.add_argument("--manifest", default="", help="Manifest JSON path (default: auto-prefer manifest.v2.json)")
    parser.add_argument("--kind", choices=["all", "shared", "hashed", "legacy"], default="all", help="Filter entry kind")
    parser.add_argument("--seasons", default="", help="Filter seasons, e.g. 1-6 or 7,8")
    parser.add_argument("--ep", type=int, default=0, help="Only generate for a specific episode id (e.g. 1)")
    parser.add_argument("--limit", type=int, default=0, help="Limit number of lines to generate")
    parser.add_argument("--concurrency", type=int, default=6, help="Concurrent TTS requests")
    parser.add_argument("--rate", default="+4%", help="Speaking rate adjustment")
    parser.add_argument("--bitrate", default="24k", help="Output MP3 bitrate when ffmpeg is available")
    parser.add_argument("--sample-rate", type=int, default=22050, help="Output MP3 sample rate (Hz)")
    parser.add_argument("--no-compress", action="store_true", help="Skip ffmpeg 24kbps mono transcoding")
    parser.add_argument("--force", action="store_true", help="Regenerate even if MP3 already exists")
    args = parser.parse_args()
    asyncio.run(main_async(args))


if __name__ == "__main__":
    main()
