#!/usr/bin/env python3
"""Upload generated ui_*.jpg scenes and npc_*.png sprites to Tencent Cloud COS
and update scenes/manifest.json + characters/manifest.json (v3).
Reads credentials strictly from ~/.config/hulu-bao/cos.env (never prints secrets).
"""
import hashlib
import json
import os
import sys
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

from qcloud_cos import CosConfig, CosS3Client

VERSION = "v3"
BASE_DIR = Path(__file__).resolve().parent.parent / "remote_bundles"


def load_cos_env():
    env_path = Path.home() / ".config" / "hulu-bao" / "cos.env"
    vals = {}
    if env_path.exists():
        for line in env_path.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            vals[k.strip()] = v.strip().strip('"').strip("'")
    sid = vals.get("COS_SECRET_ID") or vals.get("TENCENTCLOUD_SECRET_ID") or os.environ.get("COS_SECRET_ID") or os.environ.get("TENCENTCLOUD_SECRET_ID")
    skey = vals.get("COS_SECRET_KEY") or vals.get("TENCENTCLOUD_SECRET_KEY") or os.environ.get("COS_SECRET_KEY") or os.environ.get("TENCENTCLOUD_SECRET_KEY")
    bucket = vals.get("COS_BUCKET") or os.environ.get("COS_BUCKET")
    region = vals.get("COS_REGION") or os.environ.get("COS_REGION") or "ap-chongqing"
    prefix = (vals.get("COS_PREFIX") or os.environ.get("COS_PREFIX") or "").strip("/")
    if not sid or not skey or not bucket or not prefix:
        raise RuntimeError("Missing COS_SECRET_ID/COS_SECRET_KEY/COS_BUCKET/COS_PREFIX in ~/.config/hulu-bao/cos.env or env")
    return sid, skey, bucket, region, prefix


def sha256_short(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()[:12]


def upload_file(client: CosS3Client, bucket: str, local_path: Path, cos_key: str, content_type: str, cache_control: str):
    with open(local_path, "rb") as f:
        client.put_object(
            Bucket=bucket,
            Body=f,
            Key=cos_key,
            ContentType=content_type,
            CacheControl=cache_control,
        )
    return cos_key, local_path.stat().st_size, sha256_short(local_path)


def main():
    sid, skey, bucket, region, prefix = load_cos_env()
    cfg = CosConfig(Region=region, SecretId=sid, SecretKey=skey)
    client = CosS3Client(cfg)

    scenes_dir = BASE_DIR / "scenes"
    chars_dir = BASE_DIR / "characters"
    ui_files = sorted(scenes_dir.glob("ui_*.jpg"))
    npc_files = sorted(p for p in chars_dir.glob("npc_*.png") if p.is_file())

    tasks = []
    for p in ui_files:
        tasks.append((p, f"{prefix}/scenes/{p.name}", "image/jpeg", "public, max-age=31536000, immutable"))
    for p in npc_files:
        tasks.append((p, f"{prefix}/characters/{p.name}", "image/png", "public, max-age=31536000, immutable"))

    if not tasks:
        print("No ui_*.jpg or npc_*.png files found to upload.")
        sys.exit(0)

    print(f"Uploading {len(ui_files)} UI scenes + {len(npc_files)} NPC sprites to {bucket}/{prefix}/...", flush=True)
    uploaded = 0
    failed = []
    char_entries = {}
    ui_entries = {}

    with ThreadPoolExecutor(max_workers=6) as ex:
        futs = {ex.submit(upload_file, client, bucket, lp, ck, ct, cc): (lp, ck) for lp, ck, ct, cc in tasks}
        for fut in as_completed(futs):
            lp, ck = futs[fut]
            try:
                key, sz, h = fut.result()
                uploaded += 1
                if lp.parent.name == "characters":
                    char_entries[lp.stem] = {
                        "file": lp.name,
                        "size": [512, 512],
                        "anchor": [0.5, 0.0],
                        "padBottom": 8,
                        "bytes": sz,
                        "sha256": h,
                    }
                else:
                    ui_entries[lp.stem] = {"file": lp.name, "bytes": sz, "sha256": h}
                print(f"[OK] {key} ({sz//1024}KB, sha={h})", flush=True)
            except Exception as e:
                failed.append((ck, str(e)))
                print(f"[FAIL] {ck}: {e}", flush=True)

    # Update characters/manifest.json
    chars_manifest_path = chars_dir / "manifest.json"
    chars_manifest = {
        "version": VERSION,
        "basePath": f"{prefix}/characters",
        "assets": dict(sorted(char_entries.items())),
        "aliases": {"npc_penguin": "npc_postman"},
    }
    chars_dir.mkdir(parents=True, exist_ok=True)
    chars_manifest_path.write_text(json.dumps(chars_manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    upload_file(client, bucket, chars_manifest_path, f"{prefix}/characters/manifest.json", "application/json", "public, max-age=300")

    # Merge into scenes/manifest.json
    scenes_manifest_path = scenes_dir / "manifest.json"
    if scenes_manifest_path.exists():
        scenes_manifest = json.loads(scenes_manifest_path.read_text(encoding="utf-8"))
    else:
        scenes_manifest = {}
    scenes_manifest["version"] = VERSION
    scenes_manifest["ui_scenes"] = dict(sorted(ui_entries.items()))
    scenes_manifest_path.write_text(json.dumps(scenes_manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    upload_file(client, bucket, scenes_manifest_path, f"{prefix}/scenes/manifest.json", "application/json", "public, max-age=300")

    print(f"DONE uploaded={uploaded} failed={len(failed)} version={VERSION}", flush=True)
    if failed:
        sys.exit(1)


if __name__ == "__main__":
    main()
