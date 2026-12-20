#!/usr/bin/env python3
"""Generate 20 multi-stage 1280x720 storybook scenes (story, explore, contradiction, maze)
via Tencent TokenHub hy-image-v3.5 so intake, theater, witness exploration, investigation,
confrontation, and maze stages each have rich distinct visuals across all 60 episodes.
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
    "European cozy storybook hand-drawn ink and watercolor illustration, 16:9 widescreen 1280x720. "
    "Delicate sepia dip-pen ink outlines (#4A3A2E), translucent layered watercolor washes, subtle cold-press paper grain. "
    "Warm muted earthy palette of cream parchment (#F2E7D0), honey oak wood (#B58450), dusty sage green (#8A9B7E), "
    "muted terracotta (#C27E63), soft ochre (#D4A95F), and warm slate (#6E7F91). "
    "Strictly NO rainbow candy colors, NO neon, NO harsh black shadows, NO scary horror elements. "
    "Empty scene, NO characters, NO people, NO animals, NO silhouettes, "
    "NO text, NO letters, NO numbers, NO signage words, NO logos, NO watermark, NO UI overlays. "
)

STAGE_SCENE_PROMPTS = [
    # --- 6 Story / Opening Theater scenes (stage_story_*.jpg) ---
    (
        "stage_story_village_morning.jpg",
        "Exterior opening-scene view of a charming European small-town morning square seen straight-on. "
        "Warm cream plaster cottages with terracotta tiled roofs, flower boxes under arched windows, "
        "an awning-shaded little bakery doorway on the far left and a cozy floral stall on the far right, "
        "leafy sage-green linden trees framing the upper corners. "
        "Wide open sunlit cobblestone ground across the lower third giving calm uncluttered floor space for two characters and dialogue box.",
    ),
    (
        "stage_story_campus_garden.jpg",
        "Exterior morning view of a gentle European village schoolhouse courtyard and wrought-iron garden gate. "
        "Warm honey-brick main building with tall arched windows in the distance, climbing ivy along low stone walls, "
        "a cheerful wooden archway and small clock gable framed by soft sage trees. "
        "Wide smooth sandy-cream courtyard path across the lower foreground leaving generous clean space for character sprites and dialogue UI.",
    ),
    (
        "stage_story_museum_plaza.jpg",
        "Exterior daytime view of a grand yet cozy classical limestone museum entrance plaza. "
        "Dignified stone steps, rounded neoclassical arches, soft cream columns, potted olive and laurel shrubs along the sides, "
        "gentle cerulean sky with puffy warm watercolor clouds. "
        "Spacious pale stone forecourt across the center and lower foreground for standing characters and theater dialogue UI.",
    ),
    (
        "stage_story_harbor_carnival.jpg",
        "Exterior breezy afternoon view of a sunny storybook coastal harbor promenade. "
        "Gentle muted-teal bay water with tiny distant wooden sailboats, a soft cream lighthouse on the far headland, "
        "warm weathered timber pier railings and muted-ochre canvas bunting flags (no text) along the far edges. "
        "Wide uncluttered warm wooden boardwalk across the lower foreground for two characters and dialogue box.",
    ),
    (
        "stage_story_twilight_station.jpg",
        "Exterior early-golden-dusk view of a nostalgic European vintage railway station facade and arched platform entrance. "
        "Soft amber glow spilling from arched glass lanterns and tall windows, warm muted-slate twilight sky fading into peach horizon, "
        "iron-framed canopy edge, neat wooden luggage bench tucked far to the side. "
        "Wide calm stone platform floor across the center and lower third for dialogue sprites and bottom UI.",
    ),
    (
        "stage_story_grand_theater.jpg",
        "Interior foyer entrance view of a cozy grand storybook theater hall before showtime. "
        "Softly draped muted-terracotta velvet curtains framing the far left and right edges, warm golden brass wall sconces, "
        "curved cream plaster balconies and arched doorway softly lit at center-back. "
        "Wide uncluttered patterned warm parquet floor across the lower foreground for two characters and dialogue box.",
    ),
    # --- 6 Witness Exploration scenes (stage_explore_*.jpg) ---
    (
        "stage_explore_bakery_lane.jpg",
        "Wide straight-on side-scrolling view of a quiet European cobblestone shopping lane in warm daylight. "
        "Cozy pastel-ochre and cream shopfronts with blank striped fabric awnings, potted lavender and wooden crates tucked tight against the back wall, "
        "hanging wrought-iron flower baskets overhead. "
        "Broad continuous flat cobblestone walkway running horizontally across the entire lower foreground for character interviews.",
    ),
    (
        "stage_explore_library_corridor.jpg",
        "Wide symmetrical interior corridor of a sunlit wooden village library and archive wing. "
        "Tall warm-oak bookcases filled with softly muted cloth-bound books running along the recessed back wall, "
        "arched clerestory windows casting gentle diagonal sunbeams, a quiet brass reading lamp on a tiny far-edge side table. "
        "Broad uncluttered warm wooden floor runner across the lower third leaving ample space for detective and witness sprites.",
    ),
    (
        "stage_explore_gallery_hall.jpg",
        "Wide calm interior hallway of a refined storybook exhibition gallery and spa pavilion lounge. "
        "Soft sage-cream plaster walls with tall shallow arched niches, blank framed botanical watercolors softly muted in the distance, "
        "warm brass pendant globes overhead, a low cushioned wooden bench tucked tightly near the far border. "
        "Wide open polished parquet floor across the entire lower foreground for interview UI.",
    ),
    (
        "stage_explore_harbor_boardwalk.jpg",
        "Wide straight-on sunlit view along a peaceful seaside boardwalk and fairground terrace. "
        "Weathered honey-wood deck railing overlooking calm muted-blue water and soft hazy hills in the distance, "
        "vintage rope bollards and small warm lantern posts spaced far apart along the rail. "
        "Very wide flat unobstructed wooden deck surface across the lower foreground for standing interview characters.",
    ),
    (
        "stage_explore_observatory_terrace.jpg",
        "Wide elevated stone terrace walkway outside a cozy hillside observatory and castle tower at soft twilight. "
        "Low carved limestone balustrade overlooking rolling dusty-sage hills and distant twinkling village windows, "
        "warm amber brass sconce lamps mounted on the tower wall to the far left, gentle starry slate-blue sky above. "
        "Wide flat stone terrace floor across the lower foreground for detective and witness characters.",
    ),
    (
        "stage_explore_lantern_alley.jpg",
        "Wide gentle evening view of a charming quiet European lantern-lit stone alleyway and backstage passage. "
        "Warm honey-amber paper and brass wall lanterns glowing softly along cream plaster cottages and arched wooden doors, "
        "potted ivy and quiet shutters tucked along the edges, calm deep dusty-slate evening sky above. "
        "Wide uncluttered warm-lit cobblestone lane across the lower third, cozy and completely non-scary for children.",
    ),
    # --- 2 Confrontation / Showdown scenes (stage_contra_*.jpg) ---
    (
        "stage_contra_day_court.jpg",
        "Dramatic yet cozy sunlit interior of a charming European village assembly hall arranged for a friendly detective showdown. "
        "Tall arched central window pouring a broad soft shaft of golden daylight straight down onto the center floor, "
        "warm honey-oak paneled side walls, subtle deep-sage drapes tucked to the far outer edges, symmetrical low wooden gallery rails far behind. "
        "Wide calm open parquet floor across the foreground giving crisp contrast for detective vs culprit sprites and statement UI.",
    ),
    (
        "stage_contra_night_spotlight.jpg",
        "Dramatic cozy interior of a classic storybook theater stage at nightfall for a climactic mystery reveal. "
        "Rich muted-terracotta velvet curtains drawn wide to the far left and right borders, "
        "two gentle warm golden overhead spotlight cones illuminating the left and right standing areas of the polished wooden stage, "
        "soft warm indigo-slate backdrop with subtle painted star motifs behind. Clean uncluttered center for statement bubble and evidence buttons.",
    ),
    # --- 6 Maze / Puzzle Stage scenes (stage_maze_*.jpg) ---
    (
        "stage_maze_garden_hedge.jpg",
        "Soft airy storybook background framed by lush sunlit dusty-sage garden hedges and climbing cream roses along the far outer edges. "
        "Warm cream gravel garden courtyard occupying a vast calm low-contrast center area, subtle soft distant stone pergola at top edge, "
        "gentle dappled sunlight across the flat ground. Designed as a calm uncluttered backdrop behind a puzzle or maze board.",
    ),
    (
        "stage_maze_clockwork_attic.jpg",
        "Warm low-contrast interior background of a whimsical vintage wooden clockmaker's attic workshop. "
        "Oversized soft watercolor brass gears, delicate pendulum silhouettes, and honey-oak rafters clustered only around the far outer frame and upper corners, "
        "leaving the entire expansive center and lower zone warm, calm, evenly lit cream-parchment wood grain for puzzle UI readability.",
    ),
    (
        "stage_maze_museum_vault.jpg",
        "Serene low-contrast interior background of a classical cream-limestone museum gallery rotunda. "
        "Soft arched marble colonnades and gentle warm brass wall lanterns arranged far along the outer perimeter edges, "
        "pale warm travertine stone expanse across the center keeping high readability behind grids, cards, and maze tiles.",
    ),
    (
        "stage_maze_harbor_dock.jpg",
        "Light breezy low-contrast storybook background of a calm sunlit coastal bay and soft cream sandy shore. "
        "Muted sky-blue horizon, gentle distant lighthouse and weathered pier posts tucked along the outer left and right edges, "
        "wide peaceful pale warm parchment-toned center zone leaving clean contrast for interactive puzzle boards and mazes.",
    ),
    (
        "stage_maze_starlight_tower.jpg",
        "Calm cozy low-contrast interior background of an enchanting hilltop starlight observatory dome. "
        "Soft muted slate-indigo vaulted ceiling with delicate pale-gold painted constellation lines and soft arched rim windows at the far borders, "
        "a brass telescope tucked far in the left corner, wide serene evenly lit warm-mist center area for crisp puzzle UI readability.",
    ),
    (
        "stage_maze_theater_labyrinth.jpg",
        "Warm refined low-contrast interior background of a grand storybook theater backstage hall. "
        "Softly draped muted-terracotta curtains, coiled theater ropes, and warm brass footlight glow tucked gracefully along the far outer edges, "
        "expansive calm warm cream-beige plaster and soft timber center area ensuring puzzle grids and maze elements pop clearly.",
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
    parser.add_argument("--only", type=str, default="")
    args = parser.parse_args()

    api_key = load_tokenhub_key()
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    targets = list(STAGE_SCENE_PROMPTS)
    if args.only:
        allowed = {x.strip().replace(".jpg", "") for x in args.only.split(",") if x.strip()}
        targets = [(fn, desc) for fn, desc in targets if fn.replace(".jpg", "") in allowed]

    print(f"START stage_scenes total={len(targets)} concurrency={args.concurrency}", flush=True)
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
