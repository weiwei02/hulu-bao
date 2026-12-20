#!/usr/bin/env python3
"""Upload backed-up custom main cast PNGs from remote_bundles/characters_custom/ to COS.
Reads all COS credentials and bucket config strictly from ~/.config/hulu-bao/cos.env or env vars.
"""
import os
import sys
from pathlib import Path

from qcloud_cos import CosConfig, CosS3Client

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / "remote_bundles" / "characters_custom"
TARGET_SUBDIR = os.environ.get("COS_CUSTOM_CHAR_PATH", "characters_custom").strip("/")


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


def main():
    if not SRC_DIR.exists():
        print(f"Source directory not found: {SRC_DIR}")
        sys.exit(1)
    files = sorted(SRC_DIR.glob("*.png"))
    if not files:
        print(f"No PNG files found in {SRC_DIR}")
        sys.exit(1)

    sid, skey, bucket, region, prefix = load_cos_env()
    client = CosS3Client(CosConfig(Region=region, SecretId=sid, SecretKey=skey))

    print(f"Uploading {len(files)} custom main cast sprites to {bucket}/{prefix}/{TARGET_SUBDIR}/...")
    for p in files:
        key = f"{prefix}/{TARGET_SUBDIR}/{p.name}"
        with open(p, "rb") as f:
            client.put_object(
                Bucket=bucket,
                Body=f,
                Key=key,
                ContentType="image/png",
                CacheControl="public, max-age=31536000, immutable",
            )
        print(f"[OK] {key} ({p.stat().st_size // 1024}KB)")
    print("DONE")


if __name__ == "__main__":
    main()
