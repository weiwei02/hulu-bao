#!/usr/bin/env python3
"""Generate 24 dedicated 1280x720 European cozy ink-and-watercolor season backgrounds
for Seasons S07-S30 (s07_comic.jpg .. s30_comic.jpg) via Tencent TokenHub hy-image-v3.5.
"""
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
    "European cozy storybook ink-and-watercolor illustration. "
    "Fine delicate sepia-brown pen outlines with subtle architectural cross-hatching, "
    "clean controlled watercolor wash (NOT messy blotchy splashes). "
    "Warm muted earthy palette with natural cream, honey-oak wood, muted terracotta, olive, and sage green accents "
    "(strictly NO rainbow candy colors, NO overly bright neon, NO pastel pink overload, NO chibi/toddler style). "
    "Friendly realistic architectural perspective, wide 16:9 horizontal composition with open floor/table foreground "
    "suitable for game character sprites and clickable detective clue props. "
    "Empty scene, no characters, no people, no animals, no text, no letters, no signage words, no watermark. "
)

SEASON_SCENE_PROMPTS = {
    7: ("s07_comic.jpg", "A tranquil bamboo-grove tea house courtyard opening onto a cozy old-town night market lane at dusk: warm timber tea veranda with low wooden tea tables, clay teapots, hanging warm paper lanterns (blank, no text), stone flagstones, swaying muted-sage bamboo stalks, warm twilight glow."),
    8: ("s08_comic.jpg", "A charming starlight outdoor movie studio backlot set at twilight: vintage wooden film camera on a tripod, classic timber director chairs, warm canvas studio backdrop flats, coiled cables along cobblestone ground, brass studio spotlights (soft warm glow), starry indigo evening sky."),
    9: ("s09_comic.jpg", "A cozy alpine mountain wooden chalet terrace overlooking a winter ice-sculpture festival courtyard: warm honey-pine timber lodge porch with carved wooden railing, glistening translucent carved ice arches and snowman-free geometric ice lanterns in midground, soft sunlit snow, distant misty evergreens."),
    10: ("s10_comic.jpg", "A picturesque vintage European underground metro station platform and arched brick tunnel gallery: vaulted cream-and-sage ceramic tile arches, antique brass platform lamps, ornate wrought-iron ticket kiosk (blank), wooden waiting benches, classic tiled platform floor."),
    11: ("s11_comic.jpg", "A luminous Victorian-style tropical glass botanical conservatory interior: soaring arched wrought-iron and glass dome roof, stone mosaic pathways, lush muted-emerald ferns, banana palms, potted orchids on wooden potting benches, vintage brass watering can, warm filtered sunlight."),
    12: ("s12_comic.jpg", "The wide sunlit timber main deck of a classic marine research vessel at sea: weathered teak deck planking, brass deck railings, wooden crates with coiled nautical ropes, compact diving-bell crane, chart table under a canvas awning, calm muted teal ocean horizon."),
    13: ("s13_comic.jpg", "A warm kid-friendly vintage robotics and maker science hall interior: arched brick-and-timber workshop gallery, long honey-oak workbenches with neat brass gears, clockwork toy robots on display pedestals, glass-fronted tool cabinets, wide checkered floor, sunlit clerestory windows."),
    14: ("s14_comic.jpg", "A scenic European countryside windmill farmstead courtyard in golden afternoon light: stone-and-timber classic windmill with wooden sails in midground, rustic wooden fence, hay bales, woven vegetable baskets on a wooden farm table, cobblestone farmyard, rolling sage hills."),
    15: ("s15_comic.jpg", "A centuries-old scholarly academy courtyard and ancient book restoration studio: warm carved cedar bookshelves, long oak restoration tables with blank parchment sheets, brass magnifying lamp, wooden book-press, tall mullioned windows overlooking an ivy courtyard."),
    16: ("s16_comic.jpg", "A serene desert oasis caravan camp beside ancient sandstone ruins at late afternoon: weathered ochre stone arches, woven terracotta-and-cream canvas nomad tent awning, low wooden supply crates, ceramic water amphorae, date palms beside a clear oasis pool, open sandy foreground."),
    17: ("s17_comic.jpg", "A lively yet empty vintage European racing carnival pit-lane garage: brick-and-timber arched paddock bay, wooden tool chests, neatly stacked vintage spoked tires, brass oil cans on a sturdy workbench, checkered bunting pennants (blank), clean stone pit floor."),
    18: ("s18_comic.jpg", "A cozy alpine symphony music village luthier workshop interior: warm honey-spruce wood walls hung with handcrafted violins, mandolins, and brass horns, curved wooden luthier workbench with wood shavings and chisels, sunlit arched window overlooking a village lane."),
    19: ("s19_comic.jpg", "A whimsical high-altitude mountain-top cloud weather station deck: timber-and-stone observatory balcony above soft sunlit clouds, brass anemometer and weather vane on a wooden mast, barometer desk with blank weather charts, glass dome cabin doorway, wooden deck floor."),
    20: ("s20_comic.jpg", "A charming heritage woodworking workshop opening onto a sunlit traditional kite-craft street: carved timber joinery benches with mallets and wooden lanterns, colorful yet muted hand-painted paper kites (blank, no text) hanging neatly under wooden eaves, warm stone street."),
    21: ("s21_comic.jpg", "A picturesque northern aurora lighthouse island fishing harbor at twilight: weathered timber pier, moored wooden fishing boats, coiled nets and lobster crates on dock planks, classic stone lighthouse on a rocky headland, gentle muted green-and-gold aurora ribbons across starry sky."),
    22: ("s22_comic.jpg", "An inviting, well-lit underground limestone stalactite cavern and geological expedition camp: warm golden lantern light illuminating honey-ochre rock formations and calm underground pool, sturdy wooden plank walkway, canvas expedition crates, brass mining lanterns, geologist table."),
    23: ("s23_comic.jpg", "A grand fairytale central post office exhibition hall interior: soaring cream plaster vaults, carved oak mail-sorting cubbies, brass letter scales on a polished counter, vintage leather mailbags, framed blank stamp-art display boards, warm checkered marble floor."),
    24: ("s24_comic.jpg", "An ancient brick city wall promenade decorated for a warm lantern festival at dusk: wide weathered stone ramparts, timber watchtower pavilion, rows of glowing warm ochre and terracotta paper lanterns (blank, no text), wooden festival stall tables, twilight sky."),
    25: ("s25_comic.jpg", "A cozy sunlit eco-park vertical farm conservatory interior: curved timber-and-glass greenhouse hall, terraced wooden hydroponic planters growing lush herbs and leafy greens, clear water circulation channels, wooden harvest sorting table, warm mosaic tile walkway."),
    26: ("s26_comic.jpg", "A bustling yet empty historic ocean cargo pier alongside a classic red-and-cream steam freighter ship: broad timber wharf, stacked wooden shipping crates and barrels, brass mooring bollards, dockside wooden tally booth, calm sunlit harbor water."),
    27: ("s27_comic.jpg", "A warm, welcoming storybook zoo veterinary care station courtyard: cream-and-timber clinic cottage with arched glass windows, oak exam table on a covered porch, neatly arranged medicine jars and wicker pet carriers, potted herbs, clean cobblestone yard."),
    28: ("s28_comic.jpg", "A grand vintage fantasy circus big-top tent interior: warm muted cream-and-terracotta striped canvas canopy, circular sawdust performance ring bordered by painted wood curbing, empty tiered wooden benches, juggling props and velvet ringmaster stand at the edge, warm festoon lights."),
    29: ("s29_comic.jpg", "A high-mountain astronomical observatory Phase-II hall interior: soaring circular stone-and-timber gallery with twin arched observation windows, gleaming brass equatorial telescope, wooden star-atlas table with blank celestial charts, warm lantern sconces, wooden floor."),
    30: ("s30_comic.jpg", "The grand Greenleaf Town Hundred-Cases Detective Memorial Hall interior: sunlit octagonal wood-paneled museum atrium, glass display cases holding miniature magnifying glasses, brass keys, and vintage detective hats, carved oak central lectern, warm checkered stone floor."),
}


def load_tokenhub_key() -> str:
    for p in (
        Path.home() / ".config" / "hulu-bao" / "tokenhub.env",
        Path.home() / ".config" / "tokenhub.env",
    ):
        if os.path.exists(p):
            with open(p, "r", encoding="utf-8") as f:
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


def generate_one(api_key: str, out_dir: Path, season_id: int, filename: str, desc: str, force: bool, max_retries: int = 2):
    out_path = out_dir / filename
    if not force and out_path.exists() and out_path.stat().st_size > 20_000:
        return (season_id, filename, "SKIPPED", out_path.stat().st_size, 0)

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
            return (season_id, filename, f"OK ({elapsed:.1f}s)", out_path.stat().st_size, tokens)
        except Exception as e:
            last_err = str(e)
            time.sleep(2 * (attempt + 1))
    return (season_id, filename, f"FAIL: {last_err}", 0, 0)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--concurrency", type=int, default=5)
    parser.add_argument("--out-dir", default=str(Path(__file__).resolve().parent.parent / "remote_bundles" / "scenes"))
    parser.add_argument("--only", type=str, default="", help="Comma-separated season numbers, e.g. 7,8,9")
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args()

    api_key = load_tokenhub_key()
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    targets = sorted(SEASON_SCENE_PROMPTS.items())
    if args.only:
        allowed = {int(x.strip()) for x in args.only.split(",") if x.strip()}
        targets = [(sid, val) for sid, val in targets if sid in allowed]

    print(f"START s07-s30 total={len(targets)} concurrency={args.concurrency}", flush=True)
    ok_count = skip_count = total_tokens = total_bytes = 0
    fail_list = []

    with ThreadPoolExecutor(max_workers=args.concurrency) as ex:
        futs = {
            ex.submit(generate_one, api_key, out_dir, sid, fn, desc, args.force): (sid, fn)
            for sid, (fn, desc) in targets
        }
        for i, fut in enumerate(as_completed(futs), 1):
            sid, fn, status, sz, toks = fut.result()
            total_tokens += toks
            total_bytes += sz
            if status == "SKIPPED":
                skip_count += 1
            elif status.startswith("OK"):
                ok_count += 1
            else:
                fail_list.append((sid, fn, status))
            print(f"[{i}/{len(targets)}] S{sid:02d} {fn} -> {status} ({sz//1024}KB, {toks} tok)", flush=True)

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
