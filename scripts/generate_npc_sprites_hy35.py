#!/usr/bin/env python3
"""Generate 29 supporting NPC comic sprites (14 original + 15 extended) via TokenHub hy-image-v3.5
with edge-safe 4-connected BFS alpha cutout & 512x512 bottom-anchored RGBA packing.
Works with pure Pillow (no numpy required).
"""
import argparse
import base64
import json
import math
import os
import sys
import time
import urllib.request
from collections import deque
from concurrent.futures import ThreadPoolExecutor, as_completed
from io import BytesIO
from pathlib import Path

from PIL import Image

CHAR_STYLE_PREFIX = (
    "European cozy storybook ink-and-watercolor character sprite matching the visual style "
    "of char_pupu, char_brown, and char_baker. Cute anthropomorphic animal villager with "
    "rounded expressive proportions (gentle 2.5-head-tall storybook build), warm hand-painted "
    "transparent watercolor washes, subtle matte paper-grain shading only inside the body, "
    "and soft muted warm-cozy palette. "
    "Single full-body character standing upright and centered in frame, facing front-three-quarter "
    "view toward viewer, both feet planted flat on an invisible horizontal ground line with clear "
    "breathing room around ears, hats, tails, and props (no cropping). "
    "CRITICAL LINEWORK: delicate yet crisp, continuous, completely closed and unbroken warm "
    "sepia-brown ink outer contour outline (#4A3528) tracing 100% of the entire silhouette "
    "including white fur, white clothing, hats, whiskers, ears, tail, and prop edges—zero broken "
    "ink lines, zero faded outer edges, zero lost edges into the background. "
    "Isolated on a pure flat solid uniform white background (#FFFFFF) with no cast shadow, "
    "no ground shadow, no contact shadow, no floor line, no scenery, no floating dust or sparkles, "
    "no vignette, no border, no frame, no text, and no watermarks. "
)

NPC_PROMPTS = [
    ("npc_fox", "红狐魔术师", 1,
     "Subject: a clever, friendly red fox stage magician with warm russet-orange fur, cream muzzle, chest, and bushy tail tip, alert pointed ears with dark sepia-brown tips, and a charming playful smile. Wearing a tailored deep burgundy magician waistcoat over a crisp cream collared shirt, a small gleaming antique gold bowtie, and a tilted miniature dark sepia-brown top hat perched between his ears. Holding a slim dark-wood magic wand with a pale ivory tip lightly angled at his side in one paw, other paw resting naturally near his vest pocket. Closed unbroken sepia-brown ink outline around the cream tail tip, shirt cuffs, and wand tip."),
    ("npc_squirrel", "松鼠钟表匠", 1,
     "Subject: a meticulous, cheerful chestnut squirrel clockmaker with a large fluffy curled chestnut-brown tail rising gently behind his back, rounded ears, cream cheek tufts, and bright focused eyes. Wearing a warm cream rolled-sleeve linen shirt beneath a worn saddle-brown leather workshop apron with small tool pockets, and a vintage brass jeweler loupe resting snugly over one eye. Holding a medium antique brass pocket-watch gear prop carefully at chest height in both paws. Ensure the empty holes inside the gear prop and the curl gap behind the tail stay pure flat #FFFFFF with closed sepia-brown ink outlines."),
    ("npc_tanuki", "狸猫道具师", 1,
     "Subject: an energetic, resourceful tanuki (raccoon dog) theater prop master with warm tawny-brown fur, distinctive dark charcoal-brown eye mask patches, cream muzzle, round ears, and a fluffy striped brown-and-cream tail curling gently to one side. Wearing a cozy olive-green multi-pocket canvas utility vest over a soft cream undershirt, and a slightly tilted warm taupe-brown artist beret. Holding a sturdy pewter-gray metal wrench angled casually at waist height in one paw. Crisp closed sepia-brown ink outline around all cream fur edges and beret."),
    ("npc_owl", "猫头鹰馆长", 1,
     "Subject: a scholarly, gentle owl museum curator with soft warm cocoa-brown plumage, expressive feathery ear tufts, a neat scalloped cream-and-oatmeal belly pattern, and warm wise eyes. Wearing round antique gold-rimmed spectacles balanced on his beak and a neat deep burgundy fabric bowtie beneath his chin. Holding a thick leather-bound museum catalog book tucked against his side under one wing-arm. Feet are sturdy small bird talons resting flat on the invisible ground line. Crisp unbroken sepia-brown ink contour enclosing all outer feather edges and book corners."),
    ("npc_raccoon", "浣熊夜班保安", 1,
     "Subject: a dependable, sleepy-sweet raccoon night-shift security guard with soft silver-gray fur, crisp charcoal-black eye mask, rounded gray ears with cream inner edges, and a thick ringed charcoal-and-gray tail curved gently to the side. Wearing a classic muted navy-blue button-up guard uniform jacket and trousers with subtle brass buttons, dark leather belt, and a matching navy peaked security cap. Holding an unlit vintage silver-and-navy cylindrical flashlight angled slightly downward at his side (strictly NO light beam, NO glow halo). Closed sepia-brown ink contour enclosing the entire silhouette."),
    ("npc_turtle", "乌龟古董商", 1,
     "Subject: a calm, wise tortoise antique dealer with gentle sage-olive skin, wrinkled friendly smile, and a classic domed warm olive-brown hexagonal-patterned shell curving smoothly behind his torso. Wearing a snug heritage brown-and-oatmeal tweed waistcoat over a cream collared shirt, and round antique brass eyeglasses. Holding a vintage brass-rimmed magnifying glass gently up near chest height in one hand, with its circular lens tinted a faint pale translucent cream-blue so it stays solid inside a closed brass rim. Sturdy short rounded legs standing flat on the invisible ground line."),
    ("npc_rabbit", "垂耳兔甜点师", 2,
     "Subject: a sweet, gentle lop-eared rabbit pastry chef with soft warm-cream-white fur, long droopy lop ears framing her cheeks, rosy watercolor blush cheeks, and a warm welcoming smile. Wearing a soft muted sage-green ruffled pastry apron tied neatly over a cozy cream puffed-sleeve blouse, with a delicate dusty-pink ribbon bow pinned near the base of one lop ear. Holding a classic wooden-handled wire balloon whisk at waist height in one paw. Feet in soft warm-brown flat shoes standing firmly on the invisible ground line. CRITICAL: completely closed sepia-brown ink outer contour around all cream-white fur, ears, and white blouse edges."),
    ("npc_postman", "企鹅邮差", 2,
     "Subject: a brisk, polite little penguin postman with smooth slate-charcoal back feathers, soft warm-cream-white belly, golden-ochre beak, and cheerful round eyes. Wearing a muted teal-blue vintage postal uniform jacket with subtle brass buttons and a matching teal peaked postman cap. A worn tan leather crossbody mailbag with a brass buckle rests snugly against his hip, strap crossing his chest. Holding a wooden delivery clipboard with a slightly cream-tinted receipt sheet against his chest with one flipper. Flat ochre webbed feet planted squarely on the invisible ground line. Closed sepia-brown ink contour enclosing white belly edges, flippers, and cap."),
    ("npc_bear", "玩具店熊老板", 2,
     "Subject: a warm, jolly toy-shop proprietor bear with plush honey-brown fur, rounded ears, cream snout muzzle, and a kind grandfatherly smile. Wearing a cozy cream-white canvas shopkeeper apron with front patch pockets over a soft warm-brown waistcoat, and a cheerful classic muted-red fabric bowtie at his collar. Holding a charming oversized antique brass wind-up toy key upright in one paw at chest height. Sturdy bear feet standing flat on the invisible ground line. Unbroken sepia-brown ink outline tracing the cream apron edges and silhouette."),
    ("npc_koala", "考拉管理员", 2,
     "Subject: a gentle, calm koala library clerk with soft warm dove-gray fur, large fluffy rounded ears with cream-white inner tufts, a distinctive plump dark charcoal-brown oval nose, and kind relaxed eyes. Wearing a cozy muted sage-green button-front knit cardigan over a soft oatmeal-cream shirt. Holding a slim wooden library clipboard with a cream index checkout card tucked against her chest in both paws. Neat warm gray feet planted flat on the invisible ground line. Unbroken closed sepia-brown ink contour carefully tracing the fluffy ear edges and cream inner fur tufts."),
    ("npc_panda", "熊猫大厨", 2,
     "Subject: a jovial, hearty giant panda head chef with rounded warm-cream-white fur, soft charcoal-black ears, eye patches, arms, and lower legs. Wearing a tall gently pleated chef toque hat in warm ivory-white (lightly shaded with subtle soft beige watercolor folds) and a crisp ivory-white tied chef apron with subtle warm-taupe pocket stitching over his round belly. Holding a rustic pale-tan bamboo soup ladle comfortably across his front in one paw. CRITICAL: maintain an extra-clear, continuous, completely closed and unbroken warm sepia-brown ink outline (#4A3528) around every millimeter of the white chef hat, white face cheeks, white sleeves, and white apron edges."),
    ("npc_hedgehog", "刺猬花艺师", 2,
     "Subject: an adorable, gentle hedgehog florist with rounded warm-brown spiky quill hair neatly framing her head (soft storybook scallop-spike texture, fully outlined), cream-tan face and paws, tiny round ears, and a sweet gentle smile. Wearing a soft muted sage-green linen florist apron with front pocket tied over a cozy cream blouse. A cheerful small golden-yellow sunflower accent tucked behind one ear. Holding a single delicate dusty-pink garden flower stem with two small muted-green leaves at chest height in one paw. Small warm-brown shoes planted flat on the invisible ground line."),
    ("npc_deer", "梅花鹿画家", 2,
     "Subject: a graceful, dreamy sika deer painter with warm golden-fawn fur dotted with delicate pale-cream spots, big gentle dark eyes, and a modest pair of small smooth chestnut-brown branching antlers with generous #FFFFFF margin above the tips. Wearing a soft cream-white artist smock lightly dappled with tiny muted watercolor paint flecks (ochre, dusty blue, sage) over warm tawny-brown legs, and a jaunty muted berry-red wool beret tilted gently beside one antler. Holding a slim wooden artist paintbrush casually in one hoof-hand. Small dark hooves planted flat on the invisible ground line. CRITICAL: closed unbroken sepia-brown ink outline around the cream smock and every antler tine."),
    ("npc_goat", "山羊老教授", 2,
     "Subject: a dignified, kindly elderly white goat professor with soft warm-ivory-white fur, a neat fluffy white goatee beard beneath his chin, flopped gentle ears, and a pair of smoothly curved ridged warm-gray-brown horns rising above his forehead with ample top margin. Wearing a tailored heritage warm-brown-and-taupe tweed professor coat over a muted cream vest, and delicate antique gold-rimmed eyeglasses. Holding a neatly rolled aged-parchment scroll tied with a slim muted-burgundy ribbon against one arm. Sturdy dark hooves resting flat on the invisible ground line. CRITICAL: completely closed unbroken sepia-brown ink outer contour tracing the white goatee beard, face fur, horns, and coat hem."),
    ("npc_hippo", "河马列车长", 3,
     "Subject: a friendly, dependable hippopotamus train conductor with soft warm muted slate-lavender-gray skin, small rounded ears, generous rounded snout, and a warm welcoming smile. Wearing a classic muted navy-blue conductor uniform jacket with antique brass buttons, matching trousers, and a peaked navy conductor cap with a small gold badge. Holding a small brass vintage train whistle and a pocket watch chain neatly at chest height in one hand. Sturdy feet in dark brown shoes planted flat on the invisible ground line. Unbroken closed sepia-brown ink contour around the entire silhouette."),
    ("npc_shiba", "柴犬体育老师", 3,
     "Subject: an energetic, cheerful shiba inu gym teacher with warm toasted-cinnamon-orange fur, cream cheeks, chest, and curled fluffy tail, alert triangular ears, and a bright encouraging grin. Wearing a vintage muted terracotta-red and cream athletic track jacket with a brass coach whistle hanging on a lanyard around his neck, and comfy slate-gray jogger pants with canvas sneakers. Holding a classic wooden-and-brass stopwatch in one paw at waist height. Closed unbroken sepia-brown ink outline around the cream muzzle, tail curl, and sneakers."),
    ("npc_zebra", "斑马检票员", 3,
     "Subject: a polite, attentive zebra ticket inspector with crisp cream-white fur and soft charcoal-sepia stripes, neat upright striped mane, alert ears, and a friendly focused expression. Wearing a tailored muted teal-gray railway inspector vest over a cream collared shirt, a neat dark bowtie, and a small peaked railway cap. Holding a vintage brass ticket puncher in one hoof-hand and a pale cream ticket stub in the other. Dark hooves planted flat on the invisible ground line. CRITICAL: completely closed unbroken sepia-brown ink contour around all cream-white fur and shirt edges."),
    ("npc_otter", "水獭船长", 3,
     "Subject: a warm, adventurous river otter boat captain with rich cocoa-chestnut fur, paler warm-oatmeal muzzle and belly, neat whiskers, small round ears, and a sleek otter tail curving gently behind. Wearing a classic muted navy-blue double-breasted captain peacoat with brass buttons, a cream-and-blue striped knit undershirt, and a white-topped navy sailor captain cap (with crisp sepia-brown ink contour around the white cap crown). Holding a small brass maritime spyglass telescope tucked under one paw. Webbed otter feet planted flat on the invisible ground line."),
    ("npc_parrot", "鹦鹉主持人", 3,
     "Subject: a lively, charismatic parrot stage emcee with warm muted emerald-sage and ochre-gold plumage (soft storybook watercolor tones, not neon), expressive crest feathers, curved warm-ivory beak, and cheerful eyes. Wearing a neat deep burgundy showman tailcoat waistcoat over a cream ruffled shirt and a crisp antique gold bowtie. Holding a classic vintage retro silver stage microphone upright in one wing-hand. Sturdy bird talons planted flat on the invisible ground line. Closed unbroken sepia-brown ink contour around every feather edge and crest."),
    ("npc_ferret", "雪貂音乐家", 3,
     "Subject: a graceful, artistic cream-and-sable ferret chamber musician with slender warm-ivory fur, soft cocoa-brown mask across his eyes, dark paws and tail tip, and gentle expressive eyes. Wearing a tailored charcoal-brown velvet concert vest over a soft cream collared shirt with a muted olive cravat. Holding a miniature handcrafted honey-wood violin and bow gently at waist height. CRITICAL: completely closed unbroken sepia-brown ink outer contour tracing all cream-ivory fur, ears, and shirt sleeves."),
    ("npc_chief", "马尔济斯局长", 3,
     "Subject: a dignified, kindly little Maltese dog police chief with fluffy warm-ivory-white fur, soft feathery lop ears, a neatly trimmed little white mustache, and wise warm eyes. Wearing a formal muted navy-blue police chief uniform jacket with antique gold epaulets and brass buttons, matching trousers, and a peaked navy chief cap. Holding a small leather-bound badge notebook neatly in one paw. CRITICAL: extra-clear, continuous, completely closed warm sepia-brown ink contour (#4A3528) tracing every edge of the fluffy white fur, mustache, and ears."),
    ("npc_polar_bear", "北极熊冰雕师", 3,
     "Subject: a gentle, sturdy polar bear ice sculptor with plush warm-ivory-white fur (lightly shaded with soft pale-oatmeal watercolor washes inside the body), small rounded ears, dark button nose, and a calm proud smile. Wearing a cozy muted slate-blue wool turtleneck sweater beneath a worn tan leather craftsman apron, and warm knitted mittens tucked into his belt. Holding a wooden-handled steel carving chisel carefully at chest height in one paw. CRITICAL: completely closed unbroken warm sepia-brown ink outer contour around every millimeter of the white fur."),
    ("npc_sloth", "树懒茶农", 3,
     "Subject: a peaceful, smiling three-toed sloth tea farmer with warm taupe-gray-brown shaggy fur, gentle cream face mask with soft dark eye bands, and a relaxed welcoming expression. Wearing a rustic woven-straw sun hat tilted back slightly, a cozy sage-green linen work tunic, and a small woven bamboo tea-leaf basket strapped at his hip. Holding a small sprig of fresh green tea leaves gently in one long-clawed paw. Sturdy feet planted flat on the invisible ground line. Closed unbroken sepia-brown ink outline enclosing the entire silhouette."),
    ("npc_firefly", "萤火虫灯光师", 3,
     "Subject: a clever, friendly anthropomorphic firefly stage lighting technician with warm chestnut-brown and honey-ochre storybook proportions, cute curved antennae, neat folded translucent-cream wings tucked behind his back, and big bright goggles pushed up on his forehead. Wearing a charcoal-olive utility work jumpsuit with tool pockets and a coiled cord at his belt. Holding a small vintage unlit brass theater lantern prop in one hand (strictly NO light beam, NO glow halo). Small dark boots planted flat on the invisible ground line. Closed unbroken sepia-brown ink contour around antennae and wings."),
    ("npc_camel", "骆驼沙海向导", 3,
     "Subject: a calm, wise desert camel caravan guide with warm sandy-ochre fur, gentle sleepy-kind eyes, small rounded ears, and a subtle tufted tail. Wearing a flowing muted terracotta-and-cream woven desert vest and headscarf draped neatly around his shoulders, plus a worn leather canteen strapped across his chest. Holding a carved wooden walking staff upright beside him in one hoof-hand. Sturdy camel feet planted flat on the invisible ground line. Closed unbroken sepia-brown ink contour around the cream scarf and silhouette."),
    ("npc_octopus", "章鱼海洋研究员", 3,
     "Subject: a curious, scholarly octopus marine researcher with soft muted coral-terracotta skin (warm storybook watercolor wash), big friendly expressive eyes, and cute curled tentacles—standing upright on two neat curled lower tentacles like legs with two upper tentacles acting as arms. Wearing round antique brass spectacles, a crisp cream-white lab coat over a muted teal knit sweater, and a small navy beret. Holding a wooden clipboard with a blank ocean chart in one tentacle. CRITICAL: closed unbroken sepia-brown ink outline around the white lab coat and every tentacle curl."),
    ("npc_elk", "麋鹿雪山护林员", 3,
     "Subject: a noble, warm-hearted mountain elk forest ranger with rich chestnut-taupe fur, cream throat tuft, kind steady eyes, and modest graceful branching tan antlers with generous #FFFFFF margin above the tips. Wearing a classic muted forest-green wool ranger jacket with brass buttons, a warm plaid scarf, and a ranger utility belt. Holding a vintage brass compass in one hoof-hand. Sturdy dark hooves planted flat on the invisible ground line. Closed unbroken sepia-brown ink contour around every antler tine and cream fur tuft."),
    ("npc_chameleon", "变色龙电影导演", 3,
     "Subject: an imaginative, eccentric chameleon film director with soft muted sage-and-teal watercolor-dappled scales, charming curved head crest, expressive wide eyes, and a neatly curled spiral tail behind him. Wearing a classic warm taupe director beret, a cream rolled-sleeve shirt under a muted ochre multi-pocket vest, and a tiny dark scarf. Holding a miniature wooden film clapperboard (blank, no text) at waist height in one hand. Small scaly feet planted flat on the invisible ground line. Closed unbroken sepia-brown ink contour around the entire silhouette."),
    ("npc_mouse", "小白鼠实验员", 3,
     "Subject: a bright, enthusiastic little white laboratory mouse scientist with soft warm-ivory-white fur, big round ears with pale dusty-pink inner ear shading, delicate whiskers, and a sleek pale tail curling gently to one side. Wearing oversized round antique brass safety glasses and a neat cream-white lab coat with a pocket protector over a muted blue shirt. Holding a small glass beaker filled with pale sage-green liquid carefully in both paws. CRITICAL: extra-clear, continuous, completely closed warm sepia-brown ink outer contour (#4A3528) tracing the white fur, ears, whiskers, tail, and lab coat."),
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


def _color_dist(r1, g1, b1, r2, g2, b2):
    dr = r1 - r2
    dg = g1 - g2
    db = b1 - b2
    rm = 0.5 * (r1 + r2)
    return math.sqrt((2.0 + rm / 256.0) * dr * dr + 4.0 * dg * dg + (2.0 + (255.0 - rm) / 256.0) * db * db)


def remove_bg_edge_safe(img: Image.Image, tol: float = 36.0, soft_band: float = 28.0) -> Image.Image:
    if img.mode == "RGBA":
        a_min, _ = img.getchannel("A").getextrema()
        if a_min < 250:
            return img

    rgb = img.convert("RGB")
    w, h = rgb.size
    pix = rgb.load()

    # Estimate background color from border pixels
    rs, gs, bs = [], [], []
    for x in range(0, w, 4):
        for y in (0, 1, h - 2, h - 1):
            r, g, b = pix[x, y]
            rs.append(r); gs.append(g); bs.append(b)
    for y in range(0, h, 4):
        for x in (0, 1, w - 2, w - 1):
            r, g, b = pix[x, y]
            rs.append(r); gs.append(g); bs.append(b)
    rs.sort(); gs.sort(); bs.sort()
    mid = len(rs) // 2
    bg_r, bg_g, bg_b = float(rs[mid]), float(gs[mid]), float(bs[mid])
    bg_sat = max(bg_r, bg_g, bg_b) - min(bg_r, bg_g, bg_b)

    visited = bytearray(w * h)
    bg_mask = bytearray(w * h)
    q = deque()

    def is_bg(x, y):
        r, g, b = pix[x, y]
        sat = max(r, g, b) - min(r, g, b)
        eff_tol = tol * 0.45 if (bg_sat < 22.0 and sat > 35.0) else tol
        return _color_dist(r, g, b, bg_r, bg_g, bg_b) <= eff_tol

    for x in range(w):
        for y in (0, h - 1):
            idx = y * w + x
            if not visited[idx]:
                visited[idx] = 1
                if is_bg(x, y):
                    bg_mask[idx] = 1
                    q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            idx = y * w + x
            if not visited[idx]:
                visited[idx] = 1
                if is_bg(x, y):
                    bg_mask[idx] = 1
                    q.append((x, y))

    while q:
        cx, cy = q.popleft()
        for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                idx = ny * w + nx
                if not visited[idx]:
                    visited[idx] = 1
                    if is_bg(nx, ny):
                        bg_mask[idx] = 1
                        q.append((nx, ny))

    rgba = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    out_pix = rgba.load()
    for y in range(h):
        row_off = y * w
        for x in range(w):
            if bg_mask[row_off + x]:
                continue
            r, g, b = pix[x, y]
            # 1px soft feather on boundary adjacent to bg
            adj_bg = (
                (x > 0 and bg_mask[row_off + x - 1])
                or (x + 1 < w and bg_mask[row_off + x + 1])
                or (y > 0 and bg_mask[row_off - w + x])
                or (y + 1 < h and bg_mask[row_off + w + x])
            )
            if adj_bg:
                d = _color_dist(r, g, b, bg_r, bg_g, bg_b)
                t = max(0.0, min(1.0, (d - tol) / max(soft_band, 1e-3)))
                a = int(round((t * t * (3.0 - 2.0 * t)) * 255))
                out_pix[x, y] = (r, g, b, max(32, a))
            else:
                out_pix[x, y] = (r, g, b, 255)
    return rgba


def crop_and_bottom_anchor(rgba: Image.Image, canvas_size: int = 512, pad_x: int = 20, pad_top: int = 20, pad_bottom: int = 8) -> Image.Image:
    bbox = rgba.getchannel("A").point(lambda a: 255 if a >= 16 else 0).getbbox()
    if not bbox:
        raise ValueError("Empty foreground mask after cutout")
    cropped = rgba.crop(bbox)
    scale = min((canvas_size - 2 * pad_x) / cropped.width, (canvas_size - pad_top - pad_bottom) / cropped.height)
    new_w = max(1, int(round(cropped.width * scale)))
    new_h = max(1, int(round(cropped.height * scale)))
    resized = cropped.resize((new_w, new_h), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (canvas_size, canvas_size), (0, 0, 0, 0))
    canvas.paste(resized, ((canvas_size - new_w) // 2, canvas_size - pad_bottom - new_h), resized)
    return canvas


def generate_one(api_key: str, out_dir: Path, key: str, cn_name: str, desc: str, mode: str, force: bool, max_retries: int = 2):
    out_path = out_dir / f"{key}.png"
    raw_dir = out_dir / "_raw"
    raw_dir.mkdir(parents=True, exist_ok=True)
    raw_path = raw_dir / f"{key}.png"

    if not force and out_path.exists() and out_path.stat().st_size > 15_000:
        return (key, cn_name, "SKIPPED", out_path.stat().st_size, 0)

    url = "https://tokenhub.tencentmaas.com/v1/wand/hunyuan-image/generation"
    payload = {
        "model": "hy-image-v3.5",
        "task_type": "text2image",
        "generation_mode": mode,
        "size": "768x1024",
        "messages": [{"role": "user", "content": CHAR_STYLE_PREFIX + desc}],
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
            raw_path.write_bytes(img_bytes)
            im = Image.open(BytesIO(img_bytes))
            cut = remove_bg_edge_safe(im)
            packed = crop_and_bottom_anchor(cut)
            packed.save(out_path, format="PNG", optimize=True)
            tokens = (raw.get("usage") or {}).get("total_tokens", 0)
            elapsed = time.time() - t0
            return (key, cn_name, f"OK ({elapsed:.1f}s)", out_path.stat().st_size, tokens)
        except Exception as e:
            last_err = str(e)
            time.sleep(2 * (attempt + 1))
    return (key, cn_name, f"FAIL: {last_err}", 0, 0)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--concurrency", type=int, default=4)
    parser.add_argument("--out-dir", default=str(Path(__file__).resolve().parent.parent / "remote_bundles" / "characters"))
    parser.add_argument("--only", type=str, default="", help="Comma-separated npc keys")
    parser.add_argument("--mode", type=str, default="single_non_realistic", choices=["single_non_realistic", "transparent_normal"])
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args()

    api_key = load_tokenhub_key()
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    targets = list(NPC_PROMPTS)
    if args.only:
        allowed = {x.strip() for x in args.only.split(",") if x.strip()}
        targets = [row for row in targets if row[0] in allowed]

    print(f"START npcs total={len(targets)} concurrency={args.concurrency} mode={args.mode}", flush=True)
    ok_count = skip_count = total_tokens = total_bytes = 0
    fail_list = []

    with ThreadPoolExecutor(max_workers=args.concurrency) as ex:
        futs = {ex.submit(generate_one, api_key, out_dir, k, cn, desc, args.mode, args.force): k for k, cn, _, desc in targets}
        for i, fut in enumerate(as_completed(futs), 1):
            k, cn, status, sz, toks = fut.result()
            total_tokens += toks
            total_bytes += sz
            if status == "SKIPPED":
                skip_count += 1
            elif status.startswith("OK"):
                ok_count += 1
            else:
                fail_list.append((k, status))
            print(f"[{i}/{len(targets)}] {k}.png ({cn}) -> {status} ({sz//1024}KB, {toks} tok)", flush=True)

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
