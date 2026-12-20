#!/usr/bin/env python3
"""
压缩并增量上传《呼噜宝侦探》远端资源包（场景 + 角色 + 音效 + 配音含 shared/ 与 h/ 子目录）到腾讯云 COS。

使用方式：
  python3 -m pip install cos-python-sdk-v5 pillow
  python3 scripts/upload_to_cos.py --dry-run          # 先预览压缩体积与增量上传数量
  python3 scripts/upload_to_cos.py --subpath shared   # 快速上传共享语音池（14条 + manifest.v2.json）
  python3 scripts/upload_to_cos.py --voice-only       # 仅增量上传新增/变动的语音 MP3（含 shared/ 与 h/）
  python3 scripts/upload_to_cos.py                    # 全量检查并增量上传所有改动资源
  python3 scripts/upload_to_cos.py --force-all        # 忽略本地哈希缓存强制全量覆盖
"""

import argparse
from concurrent.futures import ThreadPoolExecutor, as_completed
import hashlib
import io
import json
import os
from pathlib import Path
from typing import Dict, List, Tuple

from PIL import Image


DEFAULT_ENV_CANDIDATES = [
    str(Path.home() / ".config" / "hulu-bao" / "cos.env"),
]
DEFAULT_REGION = "ap-chongqing"
UPLOAD_CACHE_FILE = ".cos_upload_cache.json"


def resolve_env_path(explicit_env: str, root: Path) -> str:
    if explicit_env:
        return explicit_env
    for candidate in DEFAULT_ENV_CANDIDATES:
        p = Path(candidate)
        if not p.is_absolute():
            p = root / p
        if p.exists():
            return str(p)
    return DEFAULT_ENV_CANDIDATES[-1]


def load_env(path: str) -> Dict[str, str]:
    data: Dict[str, str] = {}
    env_path = Path(path)
    if not env_path.exists():
        return data
    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        data[key.strip()] = value.strip().strip('"').strip("'")
    return data


def load_upload_cache(root: Path) -> Dict[str, str]:
    p = root / UPLOAD_CACHE_FILE
    if not p.exists():
        return {}
    try:
        data = json.loads(p.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else {}
    except Exception:
        return {}


def save_upload_cache(root: Path, cache: Dict[str, str]) -> None:
    p = root / UPLOAD_CACHE_FILE
    p.write_text(json.dumps(cache, ensure_ascii=False, indent=2, sort_keys=True), encoding="utf-8")


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def compress_jpeg(src: Path, max_size: Tuple[int, int] = (1280, 720), quality: int = 78) -> bytes:
    with Image.open(src) as img:
        img = img.convert("RGB")
        img.thumbnail(max_size, Image.Resampling.LANCZOS)
        buf = io.BytesIO()
        img.save(buf, format="JPEG", quality=quality, optimize=True, progressive=True)
        return buf.getvalue()


def compress_png(src: Path, max_height: int = 512) -> bytes:
    with Image.open(src) as img:
        if img.mode not in ("RGBA", "RGB"):
            img = img.convert("RGBA")
        if img.height > max_height:
            ratio = max_height / float(img.height)
            new_size = (max(1, int(img.width * ratio)), max_height)
            img = img.resize(new_size, Image.Resampling.LANCZOS)
        if img.mode == "RGBA":
            quantized = img.quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
            buf = io.BytesIO()
            quantized.save(buf, format="PNG", optimize=True)
            out = buf.getvalue()
        else:
            buf = io.BytesIO()
            img.save(buf, format="PNG", optimize=True)
            out = buf.getvalue()
        raw = src.read_bytes()
        return out if len(out) < len(raw) else raw


def collect_assets(root: Path, voice_only: bool = False, subpath: str = "") -> List[Tuple[Path, str, str]]:
    """返回 [(本地路径, COS 相对路径, 类型)]，递归扫描 audio/voice/** 以覆盖 shared/ 与 h/"""
    items: List[Tuple[Path, str, str]] = []
    norm_sub = subpath.strip().strip("/")

    if not voice_only and not norm_sub:
        remote_scenes_dir = root / "remote_bundles" / "scenes"
        if remote_scenes_dir.exists():
            for p in sorted(remote_scenes_dir.glob("*.jpg")):
                items.append((p, f"scenes/{p.name}", "jpg"))

        local_images_dir = root / "assets" / "resources" / "images"
        if local_images_dir.exists():
            for p in sorted(local_images_dir.glob("*.jpg")):
                items.append((p, f"scenes/{p.name}", "jpg"))
            for p in sorted(local_images_dir.glob("*.png")):
                if p.name.startswith("char_"):
                    items.append((p, f"characters/{p.name}", "png"))

        sfx_dir = root / "remote_bundles" / "audio" / "sfx"
        if sfx_dir.exists():
            for p in sorted(sfx_dir.glob("*.wav")):
                items.append((p, f"audio/sfx/{p.name}", "wav"))

    voice_dir = root / "remote_bundles" / "audio" / "voice"
    if voice_dir.exists():
        scan_root = (voice_dir / norm_sub) if norm_sub else voice_dir
        if scan_root.exists():
            mp3s = sorted(scan_root.rglob("*.mp3"))
            mp3s.sort(
                key=lambda p: (
                    0 if p.relative_to(voice_dir).parts[0] == "shared" else (1 if p.relative_to(voice_dir).parts[0] == "h" else 2),
                    p.as_posix(),
                )
            )
            for p in mp3s:
                rel = p.relative_to(voice_dir).as_posix()
                items.append((p, f"audio/voice/{rel}", "mp3"))
        for manifest_name in ("manifest.v2.json", "manifest.json"):
            v_manifest = voice_dir / manifest_name
            if v_manifest.exists():
                items.append((v_manifest, f"audio/voice/{manifest_name}", "json"))

    return items


def main() -> None:
    parser = argparse.ArgumentParser(description="Compress and incrementally upload HuluBao assets to Tencent Cloud COS")
    parser.add_argument("--env", default="", help="Path to user-level cos.env file")
    parser.add_argument("--root", default=".", help="Project root directory")
    parser.add_argument("--bucket", default="", help="COS bucket (defaults to COS_BUCKET in cos.env)")
    parser.add_argument("--region", default="", help="COS region (defaults to COS_REGION in cos.env)")
    parser.add_argument("--prefix", default="", help="COS prefix (defaults to COS_PREFIX in cos.env)")
    parser.add_argument("--jpg-quality", type=int, default=78)
    parser.add_argument("--max-char-height", type=int, default=512)
    parser.add_argument("--voice-only", action="store_true", help="Only scan and upload audio/voice/** (including shared/ and h/)")
    parser.add_argument("--subpath", default="", help="Restrict voice upload to a subfolder under audio/voice/ (e.g. shared or h)")
    parser.add_argument("--workers", type=int, default=12, help="Concurrent upload workers (default: 12)")
    parser.add_argument("--force-all", action="store_true", help="Ignore .cos_upload_cache.json and upload every file")
    parser.add_argument("--dry-run", action="store_true", help="Only compress and print sizes without uploading")
    args = parser.parse_args()

    root = Path(args.root).resolve()
    assets = collect_assets(root, voice_only=args.voice_only, subpath=args.subpath)
    if not assets:
        raise SystemExit(f"No assets found under {root}")

    content_types = {
        "jpg": "image/jpeg",
        "png": "image/png",
        "wav": "audio/wav",
        "mp3": "audio/mpeg",
        "json": "application/json; charset=utf-8",
    }

    upload_cache = {} if args.force_all else load_upload_cache(root)
    total_before = 0
    total_after = 0
    skipped_unchanged = 0
    payloads: List[Tuple[str, bytes, str, str]] = []
    manifest_entries: List[Dict[str, object]] = []

    for src, rel_key, kind in assets:
        before = src.stat().st_size
        if kind == "jpg":
            data = compress_jpeg(src, quality=args.jpg_quality)
        elif kind == "png":
            data = compress_png(src, max_height=args.max_char_height)
        else:
            data = src.read_bytes()
        content_type = content_types[kind]
        after = len(data)
        digest = sha256_bytes(data)
        total_before += before
        total_after += after
        manifest_entries.append({
            "key": rel_key,
            "bytes": after,
            "contentType": content_type,
        })
        if upload_cache.get(rel_key) == digest:
            skipped_unchanged += 1
            continue
        payloads.append((rel_key, data, content_type, digest))

    env_path = resolve_env_path(args.env, root)
    env = load_env(env_path)
    bucket = args.bucket or env.get("COS_BUCKET") or os.environ.get("COS_BUCKET") or ""
    region = args.region or env.get("COS_REGION") or os.environ.get("COS_REGION") or DEFAULT_REGION
    prefix = (args.prefix or env.get("COS_PREFIX") or os.environ.get("COS_PREFIX") or "").strip("/")

    if not args.voice_only and not args.subpath:
        manifest_json = json.dumps(
            {
                "version": "v2",
                "prefix": prefix,
                "assets": manifest_entries,
            },
            ensure_ascii=False,
            indent=2,
        ).encode("utf-8")
        m_digest = sha256_bytes(manifest_json)
        if upload_cache.get("scenes/manifest.json") != m_digest:
            payloads.append(("scenes/manifest.json", manifest_json, "application/json; charset=utf-8", m_digest))

    print("-" * 80)
    total_saving = (1.0 - total_after / total_before) * 100.0 if total_before else 0.0
    print(
        f"[TOTAL]    {len(assets)} scanned ({skipped_unchanged} unchanged, {len(payloads)} to upload): "
        f"{total_before/1024:.1f} KB -> {total_after/1024:.1f} KB ({total_saving:.1f}% saved)"
    )

    if args.dry_run:
        print("[DRY-RUN] Skipped upload.")
        return

    if not payloads:
        print("Everything is already up-to-date on COS.")
        return

    secret_id = env.get("TENCENTCLOUD_SECRET_ID") or env.get("COS_SECRET_ID") or os.environ.get("TENCENTCLOUD_SECRET_ID") or os.environ.get("COS_SECRET_ID")
    secret_key = env.get("TENCENTCLOUD_SECRET_KEY") or env.get("COS_SECRET_KEY") or os.environ.get("TENCENTCLOUD_SECRET_KEY") or os.environ.get("COS_SECRET_KEY")
    if not secret_id or not secret_key or not bucket or not prefix:
        raise SystemExit(
            f"Missing COS config/credentials. Checked {env_path} and env vars "
            "(COS_SECRET_ID, COS_SECRET_KEY, COS_BUCKET, COS_PREFIX)."
        )

    from qcloud_cos import CosConfig, CosS3Client

    client = CosS3Client(CosConfig(Region=region, SecretId=secret_id, SecretKey=secret_key))
    workers = max(1, min(args.workers, len(payloads)))

    def upload_one(item: Tuple[str, bytes, str, str]) -> Tuple[str, str, int]:
        rel_key, data, content_type, digest = item
        cos_key = f"{prefix}/{rel_key}"
        client.put_object(
            Bucket=bucket,
            Body=data,
            Key=cos_key,
            ContentType=content_type,
            CacheControl="public, max-age=2592000",
        )
        return rel_key, digest, len(data)

    done = 0
    with ThreadPoolExecutor(max_workers=workers) as pool:
        futures = [pool.submit(upload_one, item) for item in payloads]
        for fut in as_completed(futures):
            rel_key, digest, size = fut.result()
            upload_cache[rel_key] = digest
            done += 1
            if done % 50 == 0 or done == len(payloads):
                save_upload_cache(root, upload_cache)
                print(f"[UPLOADED] {done}/{len(payloads)} latest={prefix}/{rel_key} ({size/1024:.1f} KB)")

    save_upload_cache(root, upload_cache)
    print(f"\nDone! Uploaded {len(payloads)} changed objects to {bucket}/{prefix}/ in {region}.")


if __name__ == "__main__":
    main()
