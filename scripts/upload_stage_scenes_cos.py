#!/usr/bin/env python3
"""Upload generated stage_*.jpg scenes to Tencent Cloud COS and merge into scenes/manifest.json (v4)."""
import hashlib
import json
import os
import sys
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

from qcloud_cos import CosConfig, CosS3Client

VERSION = "v4"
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
    stage_files = sorted(scenes_dir.glob("stage_*.jpg"))
    if not stage_files:
        print("No stage_*.jpg files found.")
        sys.exit(1)

    print(f"Uploading {len(stage_files)} stage scenes to {bucket}/{prefix}/scenes/...", flush=True)
    uploaded = 0
    failed = []
    stage_entries = {}

    with ThreadPoolExecutor(max_workers=6) as ex:
        futs = {
            ex.submit(
                upload_file,
                client,
                bucket,
                p,
                f"{prefix}/scenes/{p.name}",
                "image/jpeg",
                "public, max-age=31536000, immutable",
            ): p
            for p in stage_files
        }
        for fut in as_completed(futs):
            p = futs[fut]
            try:
                key, sz, h = fut.result()
                uploaded += 1
                stage_entries[p.stem] = {"file": p.name, "bytes": sz, "sha256": h}
                print(f"[OK] {key} ({sz//1024}KB, sha={h})", flush=True)
            except Exception as e:
                failed.append((p.name, str(e)))
                print(f"[FAIL] {p.name}: {e}", flush=True)

    manifest_path = scenes_dir / "manifest.json"
    if manifest_path.exists():
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    else:
        manifest = {}
    manifest["version"] = VERSION
    manifest["stage_scenes"] = dict(sorted(stage_entries.items()))
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    upload_file(client, bucket, manifest_path, f"{prefix}/scenes/manifest.json", "application/json", "public, max-age=300")

    print(f"DONE uploaded={uploaded} failed={len(failed)} version={VERSION}", flush=True)
    if failed:
        sys.exit(1)


if __name__ == "__main__":
    main()
