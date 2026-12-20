#!/usr/bin/env python3
"""Generate unique 1280x720 European cozy ink-and-watercolor episode backgrounds via Tencent TokenHub hy-image-v3.5."""
import os
import sys
import json
import time
import base64
import argparse
import urllib.request
import urllib.error
from io import BytesIO
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor, as_completed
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

# 40 episodes that do NOT yet have a dedicated 1-to-1 scene file (20 already covered: ep01-07,09,13,15,21,22,31,32,41,42,54,56,58,60)
SCENE_PROMPTS = {
    8:  ("ep08_comic.jpg", "A bright cozy elementary school trophy and honor room interior: warm oak display cabinets filled with brass cups, ribbons, and framed blank certificates, a long wooden table, tall sunlit windows looking out onto green trees, parquet wooden floor."),
    10: ("ep10_comic.jpg", "A charming European town clock-tower square in late afternoon sunlight: stone cobblestone plaza, a tall honey-stone bell tower with a classic round clock face (Roman-free blank ticks), wooden benches, warm lantern posts, terracotta-roofed shops framing the sides."),
    11: ("ep11_comic.jpg", "A cozy sunlit town art gallery interior: cream plaster walls hung with framed impressionist landscape and still-life paintings (no text), polished oak floors, wooden gallery benches, arched skylight casting soft golden light, velvet rope stanchions."),
    12: ("ep12_comic.jpg", "A vintage concert hall backstage area: warm timber stage wings, thick muted burgundy velvet curtains, wooden music stands, resting cello and violin cases, brass wall sconces, coiled stage cables neatly tucked near the floorboards."),
    14: ("ep14_comic.jpg", "A lively yet empty European town dessert plaza outdoors: cobblestone terrace, wooden market stalls with striped sage-and-cream canvas awnings, pastry display carts with blank domes, wrought-iron patio tables and chairs, warm flower planters, afternoon sunlight."),
    16: ("ep16_comic.jpg", "A classic covered shopping arcade gallery street: arched glass-and-iron skylight roof, warm limestone storefronts with wooden bay windows, brass hanging lanterns, tiled mosaic promenade floor, potted olive and fern planters."),
    17: ("ep17_comic.jpg", "A quaint old-town secondhand bookshop interior: narrow cozy timber floor, towering cedar shelves packed with muted vintage hardcover books, stacked reading crates, brass bell above the wooden door, sunlit bay window nook with a small wooden stool."),
    18: ("ep18_comic.jpg", "An inviting rustic carrot dessert cafe interior: cream walls, honey-oak pastry counter with clean glass domes showing tarts and carrot cakes, wooden café tables, hanging warm glass pendant lamps, chalkboard with blank simple doodle borders, potted herbs on windowsill."),
    19: ("ep19_comic.jpg", "A picturesque European central town square: wide cobblestone plaza with a carved limestone fountain in the background, surrounded by half-timbered cozy cottages, wrought-iron street lamps, wooden benches, shade trees with soft dappled sunlight."),
    20: ("ep20_comic.jpg", "A warm vintage elementary school academic building exterior courtyard: brick-and-cream stone facade with tall arched windows, wooden double entrance doors, clean stone walkway, trimmed hedges, bicycle rack, small brass school bell tower, sunny blue sky with soft clouds."),
    23: ("ep23_comic.jpg", "A museum art conservation and restoration studio: wide oak workbench with wooden easels, brushes in ceramic jars, soft magnifying lamp, palette dishes, linen-covered painting frame under examination, tall north-facing factory-style windows."),
    24: ("ep24_comic.jpg", "A warm mountain hot-spring inn dining hall: natural timber beams and paper-screen shoji-style warm windows overlooking misty green hills, low and regular oak dining tables neatly set with ceramic tea pots and wooden trays, warm hanging paper lanterns."),
    25: ("ep25_comic.jpg", "A classic natural history museum paleontology hall: soaring vaulted cream ceiling with skylights, a graceful fossil skeleton mounted on a low oak pedestal in the midground, wooden glass-topped fossil display cases, warm stone tile floors."),
    26: ("ep26_comic.jpg", "A clean rustic hot-spring inn back kitchen: natural cypress wood counters, steaming copper and clay cooking pots on a brick stove, neatly arranged ceramic bowls, bamboo baskets, sliding wooden window showing green pine garden outside."),
    27: ("ep27_comic.jpg", "An elegant vintage museum jewelry gallery: muted sage and cream paneled walls, rows of brass-and-glass pedestal display cases holding subtle sparkling gemstones and golden brooches, patterned warm stone floor, soft overhead spotlighting."),
    28: ("ep28_comic.jpg", "A tranquil mountain hot-spring town front street in crisp sunlit weather: cobblestone lane lined with timber-framed inns, warm hanging cloth noren curtains (blank, no text), stone lanterns, wooden footbridges over a shallow clear stream, misty green pines."),
    29: ("ep29_comic.jpg", "A hidden museum secret study room behind a slightly ajar wooden bookcase door: dim cozy lantern light, dark honey-oak desk with rolled blank parchment maps, antique brass compass, old velvet armchair, warm paneled walls."),
    30: ("ep30_comic.jpg", "A panoramic museum rooftop terrace at golden hour: carved stone balustrade, copper skylight domes, brass telescope on a tripod, potted cypress trees, sweeping view of cozy European terracotta rooftops and distant hills."),
    33: ("ep33_comic.jpg", "A charming vintage amusement park dessert kiosk pavilion: scalloped cream-and-sage wooden awning, curved service counter with neat glass jars and ice-cream cone stands, warm string bulbs draped along the rafters, cobblestone walkway."),
    34: ("ep34_comic.jpg", "A vintage seaside circus backstage tent interior: warm muted cream-and-terracotta striped canvas ceiling, wooden prop trunks, juggling pins on a crate, brass hoop rack, draped velvet stage entrance curtain glowing with warm stage light."),
    35: ("ep35_comic.jpg", "A breezy coastal town street opening onto a sandy beach: weathered painted timber cottages, whitewashed low seawall, wooden boardwalk steps descending to warm sand and calm turquoise sea, moored small rowboats, sunny seagulls in the distance."),
    36: ("ep36_comic.jpg", "A grand vintage coastal aquarium exhibition hall: arched stone walls with large glowing muted teal glass viewing tanks showing gentle swimming fish, kelp, and coral, brass railings, cool-warm bounced water light across smooth stone floors."),
    37: ("ep37_comic.jpg", "A playful, kid-friendly amusement park haunted-house prop workshop (NOT scary, cozy comic style): wooden storage shelves holding smiling painted cardboard ghosts, velvet capes on a rack, fake cobweb spools, theatrical lanterns, wooden workbench."),
    38: ("ep38_comic.jpg", "The circular interior lantern room of a seaside lighthouse: tall curved brass-mullioned glass windows overlooking calm ocean and coastal cliffs, shining vintage Fresnel glass lens mechanism in the center, spiral iron stair railing, sunlit wooden floor."),
    39: ("ep39_comic.jpg", "An elegant vintage cruise ship dining salon: porthole and arched sea-view windows showing sunlit calm ocean, polished mahogany paneling, crisp cream linen-draped dining tables with brass lamps, soft patterned carpet aisle."),
    40: ("ep40_comic.jpg", "A sunny seaside amusement park main promenade avenue: vintage wooden carousel visible in the background, striped carnival booths, warm iron lamp posts, pennants in muted gold and teal, clean cobblestone midway."),
    43: ("ep43_comic.jpg", "A hilltop European castle study chamber: vaulted stone arches blended with warm oak bookshelves, leaded diamond-pane tall window overlooking misty valleys, carved fireplace with gentle glowing embers, writing desk with brass candleholder and quill."),
    44: ("ep44_comic.jpg", "A picturesque European countryside railway platform street: arched iron-and-glass station canopy, warm cream stone platform, vintage wooden luggage bench, brass station clock (no text), classic railway tracks curving toward distant green hills."),
    45: ("ep45_comic.jpg", "A grand stone castle banquet kitchen: soaring brick hearth fireplace with hanging copper kettles, long scrubbed oak prep tables with bowls, herbs, and wooden cutting boards, arched cellar windows casting slanted sunlight across flagstone floor."),
    46: ("ep46_comic.jpg", "A cozy mountain-top observatory dome interior: open curved shutter revealing soft twilight indigo-and-gold sky, large antique brass refracting telescope angled upward, spiral wooden staircase, circular observation balcony with star charts (no text)."),
    47: ("ep47_comic.jpg", "A charming European railway station entrance plaza: warm limestone station facade with arched glass doorway, stone fountain, wrought-iron lamp posts, parked vintage bicycle, cobblestone forecourt in soft morning mist."),
    48: ("ep48_comic.jpg", "A cozy castle underground food cellar pantry: vaulted brick arches, neat timber racks holding woven baskets of apples, cheese wheels, ceramic jam crocks, glass jars, hanging dried herbs, warm golden lantern light along flagstone floor."),
    49: ("ep49_comic.jpg", "A sunlit hilltop castle stone courtyard: arched stone cloisters, wellhead in the center, trimmed boxwood hedges and climbing ivy on warm limestone walls, cobblestone ground, scenic misty valley horizon."),
    50: ("ep50_comic.jpg", "A scenic panoramic rooftop deck view of a classic vintage passenger train traveling across an arched stone viaduct over misty green valleys at golden sunset, railings along the rounded carriage roof, dramatic warm clouds."),
    51: ("ep51_comic.jpg", "A friendly cozy small-town police station archive room: tall oak filing cabinets with brass label pulls (blank labels), neatly boxed case files on shelves, green-shaded desk lamp on a wooden desk, cork evidence board with blank pinned cards, sunlit window."),
    52: ("ep52_comic.jpg", "A spacious clean classic bakery front lobby hall: warm cream walls, curved glass pastry display cases filled with golden croissants and loaves, checkered terracotta-and-cream tile floor, wooden entrance door with brass bell, morning sunlight."),
    53: ("ep53_comic.jpg", "A quaint historic old-town neighborhood square: narrow timber-framed cottages with flower boxes, old stone well, weathered wooden notice board (blank), cobblestone circle, warm afternoon shade from a large oak tree."),
    55: ("ep55_comic.jpg", "A grand bright European dessert exhibition hall pavilion: airy arched glass-and-iron conservatory roof, tiered wooden display stands with neat cakes and pastries under glass cloches, cream banner pennants (no text), checkered stone floor."),
    57: ("ep57_comic.jpg", "A sunny coastal harbor cargo dockyard: weathered timber pier, stacked wooden shipping crates, neatly coiled hemp ropes, brass dock crane silhouette, red-and-white lighthouse far across calm blue-teal water."),
    59: ("ep59_comic.jpg", "A bustling yet peaceful heart of a European town shopping street: sunlit curved cobblestone main road, warm pastel-ochre and cream facades with wooden awnings, hanging iron sign brackets (blank), flower carts, street lanterns."),
}

def load_tokenhub_key():
    for path in [
        Path.home() / '.config' / 'hulu-bao' / 'tokenhub.env',
        Path.home() / '.config' / 'tokenhub.env',
    ]:
        if os.path.exists(path):
            with open(path, 'r', encoding='utf-8') as f:
                for line in f:
                    line = line.strip()
                    if not line or line.startswith('#') or '=' not in line:
                        continue
                    k, v = line.split('=', 1)
                    if k.strip() in ('TOKENHUB_API_KEY', 'API_KEY', 'TENCENT_TOKENHUB_API_KEY'):
                        return v.strip().strip('"').strip("'")
    raise RuntimeError('TOKENHUB_API_KEY not found in ~/.config/')

def find_image(obj):
    if isinstance(obj, dict):
        if 'b64_json' in obj and isinstance(obj['b64_json'], str):
            return ('b64', obj['b64_json'])
        if 'url' in obj and isinstance(obj['url'], str) and obj['url'].startswith('http'):
            return ('url', obj['url'])
        if 'image_url' in obj:
            iu = obj['image_url']
            if isinstance(iu, dict) and isinstance(iu.get('url'), str):
                u = iu['url']
                return ('data_uri' if u.startswith('data:') else 'url', u)
            if isinstance(iu, str):
                return ('data_uri' if iu.startswith('data:') else 'url', iu)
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

def generate_one(api_key, out_dir, ep_id, filename, desc, max_retries=2):
    out_path = out_dir / filename
    if out_path.exists() and out_path.stat().st_size > 20_000:
        return (ep_id, filename, 'SKIPPED', out_path.stat().st_size, 0)

    url = 'https://tokenhub.tencentmaas.com/v1/wand/hunyuan-image/generation'
    payload = {
        'model': 'hy-image-v3.5',
        'task_type': 'text2image',
        'generation_mode': 'single_non_realistic',
        'size': '1280x720',
        'messages': [{'role': 'user', 'content': STYLE_PREFIX + desc}],
    }
    data_bytes = json.dumps(payload).encode('utf-8')
    headers = {
        'Content-Type': 'application/json',
        'Authorization': f'Bearer {api_key}',
    }

    last_err = None
    for attempt in range(max_retries + 1):
        try:
            t0 = time.time()
            req = urllib.request.Request(url, data=data_bytes, headers=headers, method='POST')
            with urllib.request.urlopen(req, timeout=120) as resp:
                raw = json.loads(resp.read().decode('utf-8', errors='replace'))
            found = find_image(raw)
            if not found:
                raise RuntimeError('No image URL or b64 in response')
            kind, val = found
            if kind == 'b64':
                img_bytes = base64.b64decode(val)
            elif kind == 'data_uri':
                img_bytes = base64.b64decode(val.split(',', 1)[1])
            else:
                with urllib.request.urlopen(val, timeout=60) as ir:
                    img_bytes = ir.read()
            im = Image.open(BytesIO(img_bytes)).convert('RGB')
            if im.size != (1280, 720):
                im = im.resize((1280, 720), Image.Resampling.LANCZOS)
            im.save(out_path, 'JPEG', quality=86, optimize=True)
            tokens = (raw.get('usage') or {}).get('total_tokens', 0)
            elapsed = time.time() - t0
            return (ep_id, filename, f'OK ({elapsed:.1f}s)', out_path.stat().st_size, tokens)
        except Exception as e:
            last_err = str(e)
            time.sleep(2 * (attempt + 1))
    return (ep_id, filename, f'FAIL: {last_err}', 0, 0)

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--concurrency', type=int, default=5)
    parser.add_argument('--out-dir', default=str(Path(__file__).resolve().parent.parent / 'remote_bundles' / 'scenes'))
    parser.add_argument('--only', type=str, default='', help='Comma-separated episode IDs')
    args = parser.parse_args()

    api_key = load_tokenhub_key()
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    targets = sorted(SCENE_PROMPTS.items())
    if args.only:
        allowed = {int(x.strip()) for x in args.only.split(',') if x.strip()}
        targets = [(eid, val) for eid, val in targets if eid in allowed]

    print(f'START total={len(targets)} concurrency={args.concurrency}', flush=True)
    ok_count = 0
    skip_count = 0
    fail_list = []
    total_tokens = 0
    total_bytes = 0

    with ThreadPoolExecutor(max_workers=args.concurrency) as ex:
        futs = {
            ex.submit(generate_one, api_key, out_dir, eid, fn, desc): (eid, fn)
            for eid, (fn, desc) in targets
        }
        for i, fut in enumerate(as_completed(futs), 1):
            eid, fn, status, sz, toks = fut.result()
            total_tokens += toks
            total_bytes += sz
            if status == 'SKIPPED':
                skip_count += 1
            elif status.startswith('OK'):
                ok_count += 1
            else:
                fail_list.append((eid, fn, status))
            print(f'[{i}/{len(targets)}] ep{eid:02d} {fn} -> {status} ({sz//1024}KB, {toks} tok)', flush=True)

    print(f'DONE ok={ok_count} skipped={skip_count} failed={len(fail_list)} total_kb={total_bytes//1024} total_tokens={total_tokens}', flush=True)
    if fail_list:
        print('FAILED_ITEMS=', fail_list, flush=True)
        sys.exit(1)

if __name__ == '__main__':
    main()
