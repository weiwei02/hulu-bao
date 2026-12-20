#!/usr/bin/env python3
"""Generate 8 non-investigation UI/office/result 1280x720 scenes via Tencent TokenHub hy-image-v3.5."""
import argparse
import base64
import json
import os
import sys
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from io import BytesIO
from pathlib import Path
from PIL import Image

STYLE_PREFIX = (
    "European cozy storybook hand-drawn ink and watercolor illustration, 16:9 widescreen 1280x720. "
    "Delicate sepia dip-pen ink outlines (#4A3A2E), translucent layered watercolor washes, subtle cold-press paper grain. "
    "Warm muted earthy palette of cream parchment (#F2E7D0), honey oak wood (#B58450), dusty sage green (#8A9B7E), "
    "muted terracotta (#C27E63), soft ochre (#D4A95F), and warm slate (#6E7F91). "
    "Strictly NO rainbow candy colors, NO neon, NO harsh black shadows, NO scary horror elements. "
    "Empty scene, NO characters, NO people, NO animals, NO silhouettes, "
    "NO text, NO letters, NO numbers, NO signage words, NO logos, NO watermark, NO UI overlays. "
)

UI_SCENE_PROMPTS = [
    (
        "ui_detective_office_day.jpg",
        "Interior background of a charming small-town detective office in bright warm morning daylight. "
        "Tall arched window on the far left casting gentle diagonal golden sunbeams across the back wall, "
        "potted fern and ivy on the windowsill, neat wooden bookshelves and brass magnifying glass resting on a small side cabinet along the edges. "
        "Framed botanical prints and blank rolled paper maps on the distant wall. "
        "Wide open uncluttered wooden floor with a simple flat woven muted-sage rug in the center and lower foreground "
        "to leave generous calm space for UI cards and character sprites. Eye-level straight-on composition.",
    ),
    (
        "ui_detective_office_night.jpg",
        "Interior background of a charming small-town detective office at cozy calm nightfall. "
        "Tall arched window on the far left revealing a gentle moonlit indigo sky with warm distant village window lights. "
        "A classic green-shaded brass banker's lamp on a side desk near the far edge casting a cozy pool of golden light across wood paneling, "
        "quiet bookshelves, and a ceramic teacup resting on the far corner. "
        "Open uncluttered center wall and wide smooth floor with a flat woven rug in the foreground for UI cards and sprites. "
        "Comforting, whimsical mystery mood suitable for children.",
    ),
    (
        "ui_deduction_board.jpg",
        "Straight-on frontal interior view of a warm wooden study wall featuring a very large wide rectangular corkboard framed in honey-oak molding. "
        "The expansive central cork surface is calm, evenly lit, and mostly empty with only a few tiny blank cream paper corner scraps, "
        "plain matte brass thumbtacks, and very faint delicate muted-terracotta twine threads near the far outer edges, "
        "keeping the entire middle and lower area wide open and low-contrast for UI cards and deduction grids. "
        "Warm wood wainscoting along the bottom strip, soft edge props only at the far borders: a brass magnifying glass and folded linen cloth tucked in the corner.",
    ),
    (
        "ui_suspect_gallery.jpg",
        "Straight-on symmetrical interior view of a charming European small-town courthouse and village constable reception corridor. "
        "Three evenly spaced shallow arched plaster wall bays arranged horizontally across the center background, "
        "softly lit and completely blank inside (no portraits, no drawings, no faces) so UI cards can be aligned in 2 or 3 neat columns. "
        "Small classic brass wall sconces between the arches emitting gentle warm light, decorative wooden molding at the top edge, "
        "smooth uncluttered parquet floor and calm open foreground across the lower third. Friendly dignified storybook atmosphere.",
    ),
    (
        "ui_episodes_archive.jpg",
        "Wide symmetrical interior background of a cozy warm-wood detective archive library room. "
        "Along the gently recessed back wall stand tall wooden archive cabinets clearly organized into 6 neat horizontal shelf tiers "
        "filled with softly blurred, muted watercolor cloth-bound folders and blank archival boxes with completely plain spines. "
        "Brass library ladder resting calmly at the far left edge, soft arched skylight and warm pendant lanterns at the top edge casting soft even golden-amber light. "
        "Spacious wide uncluttered warm wooden floor and calm center area with a muted woven runner rug leaving plenty of open low-contrast space for UI episode cards.",
    ),
    (
        "ui_playground_hall.jpg",
        "Bright cheerful interior background of a whimsical vintage wooden puzzle and brain-teaser game hall. "
        "Tall sunlit arched windows framing soft sky light along the upper-left and upper-right edges, "
        "charming oversized flat decorative wooden gears and brass pendulum motifs clustered lightly near the upper corners and side pillars, "
        "small low wooden cabinets holding colorful unmarked wooden blocks, smooth round marbles, and plain geometric puzzle shapes tucked along the far borders. "
        "Wide calm open center wall and smooth sunlit wooden floor across the middle and lower foreground for UI level grids and sprites.",
    ),
    (
        "ui_result_win.jpg",
        "Joyful exterior background of a sunlit leafy European town plaza with a classic carved stone fountain at center-back. "
        "Warm muted earthy celebratory palette of golden sunlight, cream limestone, honey terracotta roofs, lush muted sage-green trees, "
        "soft sky blue, and pastel ochre and dusty-coral bunting pennants draped lightly across upper corners (completely blank fabric triangles). "
        "Sparkling sunlit water gently arching in the fountain, flower boxes along distant cottage facades, a few drifting flower petals in the warm air. "
        "Wide open uncluttered warm cobblestone square across the center and lower foreground giving generous calm space for UI result cards and sprites.",
    ),
    (
        "ui_result_fail.jpg",
        "Gentle comforting exterior background of a quiet European village street corner at soft early twilight dusk with light cozy mist. "
        "Soft dusty lavender-slate evening sky, warm cream plaster cottages, muted sage hedges, cobblestone tones, "
        "and a glowing warm amber wrought-iron streetlamp near the left-midground casting a gentle golden halo and soft reflections on slightly damp cobblestones. "
        "Soft warm glows inside distant cottage windows. Wide calm uncluttered street and soft open lower-center foreground for UI retry cards and sprites. "
        "Whimsical, hopeful, cozy, completely non-scary mood suitable for young children.",
    ),
]


def load_tokenhub_key() -> str:
    for path in (
        Path.home() / ".config" / "hulu-bao" / "tokenhub.env",
        Path.home() / ".config" / "tokenhub.env",
    ):
        if os.path.exists(path):
            with open(path, "r", encoding="utf-8") as f:
                for line in f:
                    line = line.strip()
                    if not line or line.startswith("#") or "=" not in line:
                        continue
                    k, v = line.split("=", 1)
                    if k.strip() in ("TOKENHUB_API_KEY", "API_KEY", "TENCENT_TOKENHUB_API_KEY"):
                        return v.strip().strip('"').strip("'")
    raise RuntimeError("TOKENHUB_API_KEY not found in ~/.config/")


def find_image(obj):
    if isinstance(obj, dict):
        if "b64_json" in obj and isinstance(obj["b64_json"], str):
            return ("b64", obj["b64_json"])
        if "url" in obj and isinstance(obj["url"], str) and obj["url"].startswith("http"):
            return ("url", obj["url"])
        if "image_url" in obj:
            iu = obj["image_url"]
            if isinstance(iu, dict) and isinstance(iu.get("url"), str):
                u = iu["url"]
                return ("data_uri" if u.startswith("data:") else "url", u)
            if isinstance(iu, str):
                return ("data_uri" if iu.startswith("data:") else "url", iu)
        for v in obj.values():
            res = find_image(v)
            if res:
                return res
    elif isinstance(obj, list):
        for item in obj:
            res = find_image(item)
            if res:
                return res
    return None


def generate_one(api_key: str, out_dir: Path, filename: str, desc: str, max_retries: int = 2):
    out_path = out_dir / filename
    if out_path.exists() and out_path.stat().st_size > 20_000:
        return (filename, "SKIPPED", out_path.stat().st_size, 0)

    url = "https://tokenhub.tencentmaas.com/v1/wand/hunyuan-image/generation"
    payload = {
        "model": "hy-image-v3.5",
        "task_type": "text2image",
        "generation_mode": "single_non_realistic",
        "size": "1280x720",
        "messages": [{"role": "user", "content": STYLE_PREFIX + desc}],
    }
    data_bytes = json.dumps(payload).encode("utf-8")
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {api_key}",
    }

    last_err = None
    for attempt in range(max_retries + 1):
        try:
            t0 = time.time()
            req = urllib.request.Request(url, data=data_bytes, headers=headers, method="POST")
            with urllib.request.urlopen(req, timeout=120) as resp:
                raw = json.loads(resp.read().decode("utf-8", errors="replace"))
            found = find_image(raw)
            if not found:
                raise RuntimeError("No image URL or b64 in response")
            kind, val = found
            if kind == "b64":
                img_bytes = base64.b64decode(val)
            elif kind == "data_uri":
                img_bytes = base64.b64decode(val.split(",", 1)[1])
            else:
                with urllib.request.urlopen(val, timeout=60) as ir:
                    img_bytes = ir.read()
            im = Image.open(BytesIO(img_bytes)).convert("RGB")
            if im.size != (1280, 720):
                im = im.resize((1280, 720), Image.Resampling.LANCZOS)
            im.save(out_path, "JPEG", quality=86, optimize=True)
            tokens = (raw.get("usage") or {}).get("total_tokens", 0)
            elapsed = time.time() - t0
            return (filename, f"OK ({elapsed:.1f}s)", out_path.stat().st_size, tokens)
        except Exception as e:
            last_err = str(e)
            time.sleep(2 * (attempt + 1))
    return (filename, f"FAIL: {last_err}", 0, 0)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--concurrency", type=int, default=4)
    parser.add_argument("--out-dir", default=str(Path(__file__).resolve().parent.parent / "remote_bundles" / "scenes"))
    parser.add_argument("--only", type=str, default="", help="Comma-separated filenames or stems")
    args = parser.parse_args()

    api_key = load_tokenhub_key()
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    targets = list(UI_SCENE_PROMPTS)
    if args.only:
        allowed = {x.strip().replace(".jpg", "") for x in args.only.split(",") if x.strip()}
        targets = [(fn, desc) for fn, desc in targets if fn.replace(".jpg", "") in allowed]

    print(f"START ui_scenes total={len(targets)} concurrency={args.concurrency}", flush=True)
    ok_count = skip_count = total_tokens = total_bytes = 0
    fail_list = []

    with ThreadPoolExecutor(max_workers=args.concurrency) as ex:
        futs = {ex.submit(generate_one, api_key, out_dir, fn, desc): fn for fn, desc in targets}
        for i, fut in enumerate(as_completed(futs), 1):
            fn, status, sz, toks = fut.result()
            total_tokens += toks
            total_bytes += sz
            if status == "SKIPPED":
                skip_count += 1
            elif status.startswith("OK"):
                ok_count += 1
            else:
                fail_list.append((fn, status))
            print(f"[{i}/{len(targets)}] {fn} -> {status} ({sz//1024}KB, {toks} tok)", flush=True)

    print(
        f"DONE ok={ok_count} skipped={skip_count} failed={len(fail_list)} "
        f"total_kb={total_bytes//1024} total_tokens={total_tokens}",
        flush=True,
    )
    if fail_list:
        print("FAILED_ITEMS=", fail_list, flush=True)
        sys.exit(1)


if __name__ == "__main__":
    main()
