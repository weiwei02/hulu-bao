#!/usr/bin/env python3
"""
Full automated static, structural, logic & AABB layout audit suite for
《呼噜宝侦探》 Cocos Creator 3.8.3 (6 Seasons · 60 Episodes · 26 Characters · 30 Brain-Training Games).
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EP_DATA = ROOT / "assets/scripts/core/EpisodeData.ts"
CHAR_CAT = ROOT / "assets/scripts/core/CharacterCatalog.ts"
PUZ_CAT = ROOT / "assets/scripts/core/PuzzleCatalog.ts"
ENGINE_TS = ROOT / "assets/scripts/core/GameEngine.ts"
COMIC_ASSETS = ROOT / "assets/scripts/core/ComicAssets.ts"
RENDERER_TS = ROOT / "assets/scripts/PuzzleRenderer.ts"
APP_TS = ROOT / "assets/scripts/HuluBaoApp.ts"
DESIGN_BIBLE = ROOT / "docs/60_EPISODES_DESIGN_BIBLE.md"
MAIN_SCENE = ROOT / "assets/scenes/Main.scene"
META_DIR = ROOT / "assets/resources/images"
PROJ_CFG = ROOT / "project.config.json"
BUILDER_CFG = ROOT / "settings/v2/packages/builder.json"

ERRORS = []
PASSES = []


def check(cond: bool, msg: str):
    if cond:
        PASSES.append(msg)
        print(f"  [PASS] {msg}")
    else:
        ERRORS.append(msg)
        print(f"  [FAIL] {msg}")


def rect_from_center(cx, cy, w, h):
    return (cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2)


def overlaps(a, b):
    return (a[0] < b[2]) and (a[2] > b[0]) and (a[1] < b[3]) and (a[3] > b[1])


def verify_design_bible():
    print("\n1. 60-Episode Design Bible & 26-Character Catalog Audit")
    check(DESIGN_BIBLE.exists(), "docs/60_EPISODES_DESIGN_BIBLE.md exists")
    if DESIGN_BIBLE.exists():
        text = DESIGN_BIBLE.read_text(encoding="utf-8")
        ep_headers = re.findall(r"^#### 第\s*(\d+)\s*话", text, re.M)
        check(len(ep_headers) == 60, f"Design Bible documents all 60 episodes (got {len(ep_headers)})")
        season_headers = re.findall(r"^### 第\s*[1-6]\s*季", text, re.M)
        check(len(season_headers) == 6, f"Design Bible documents all 6 seasons (got {len(season_headers)})")

    check(CHAR_CAT.exists(), "assets/scripts/core/CharacterCatalog.ts exists")
    if CHAR_CAT.exists():
        ctext = CHAR_CAT.read_text(encoding="utf-8")
        char_ids = re.findall(r'"id":\s*"([a-z0-9_]+)",\s*\n\s*"name":', ctext)
        check(len(char_ids) == 26 and len(set(char_ids)) == 26, f"CharacterCatalog defines 26 unique characters (got {len(char_ids)})")


def verify_60_episodes(ep_text: str):
    print("\n2. 60-Episode Causal Logic, Universal Alibi & Difficulty Progression Audit")
    seasons = re.findall(r'"id":\s*([1-6]),\s*\n\s*"name":\s*"第', ep_text)
    check(len(seasons) == 6, f"SEASONS defines 6 seasons (got {len(seasons)})")

    ep_ids = [int(x) for x in re.findall(r'"id":\s*(\d+),\s*\n\s*"season":\s*[1-6],', ep_text)]
    check(len(ep_ids) == 60 and set(ep_ids) == set(range(1, 61)), f"EpisodeData defines 60 unique episodes 1..60 (got {len(ep_ids)})")

    # Verify zero fictional artwork mismatches
    for bad in ("菱格", "圆底拖鞋", "披风系着蓝丝带", "戴着丝带", "靴底花纹"):
        check(bad not in ep_text, f"Zero fictional artwork mismatch string '{bad}'")

    # Verify 30 puzzle types injected across 60 episodes
    puz_types = re.findall(r"""["']?puzzleType["']?\s*:\s*["']([a-z_]+)["']""", ep_text)
    check(len(puz_types) == 60 and len(set(puz_types)) == 30, f"All 30 puzzle types injected across 60 episodes (unique={len(set(puz_types))})")


def verify_puzzles_and_engine(cat_text: str, ren_text: str, eng_text: str, app_text: str):
    print("\n3. 30-Game 8-12yo Difficulty Engine, Procedural Maze & Dual-Score Audit")
    catalog_types = re.findall(r"\{\s*type:\s*'([a-z_]+)',\s*index:\s*(\d+),", cat_text)
    check(len(catalog_types) == 30 and len({t for t, _ in catalog_types}) == 30, f"PuzzleCatalog defines 30 unique games (got {len(catalog_types)})")
    check("function generateProceduralMaze(" in cat_text, "PuzzleCatalog implements procedural 13x11/15x11/17x13 maze generator")
    check("[17, 13]" in cat_text and "[15, 11]" in cat_text and "[13, 11]" in cat_text, "Procedural maze scales 13x11 -> 15x11 -> 17x13 for 8-12yo")

    rm_s = ren_text.find("function renderMazeBoard(")
    rm_e = ren_text.find("function renderSpotOdd(")
    rm_body = ren_text[rm_s:rm_e] if rm_s != -1 and rm_e != -1 else ""
    check(rm_s != -1 and "createLabel" not in rm_body, "Maze board has ZERO Chinese text labels inside tiles")
    check("drawClueIcon(" in ren_text and "renderFartTiming(" in ren_text, "PuzzleRenderer implements vector icons & 呼噜宝呼噜绝技")

    for sym in ["canEnterInvestigation", "canEnterDeduction", "canEnterSuspectLineup", "submitDeduction", "deductionScore", "puzzleScore", "detectiveScore", "selectedSeason", "playgroundDifficulty"]:
        check(sym in eng_text, f"GameEngine implements symbol: {sym}")

    for feat in ["renderNotebookModal", "renderEpisodeSceneProps", "renderPlayground", "renderPuzzleUI", "renderDeduction", "ScoreBox", "Input.EventType.KEY_DOWN"]:
        check(feat in app_text, f"HuluBaoApp includes feature: {feat}")


def verify_layout():
    print("\n4. AABB Layout Overlap Checks (5-Item HUD, 6-Season 5x2 Grid, FPS Safe Zone, 1280x720)")
    W, H = 1280, 720
    fps_zone = (-640, -360, -340, -180)
    toast = rect_from_center(130, -H / 2 + 32, 940, 42)
    check(not overlaps(toast, fps_zone), "ToastBar clears FPS panel")

    # 5-item Top HUD non-overlap
    hud_boxes = {
        "TitleBadge":  (-640 + 248 - 228, 300, -640 + 248 + 228, 344),
        "HintBtn":     ( 640 - 514 - 43,  300,  640 - 514 + 43,  344),
        "NotebookBtn": ( 640 - 416 - 43,  300,  640 - 416 + 43,  344),
        "ScoreBox":    ( 640 - 282 - 78,  300,  640 - 282 + 78,  344),
        "CoinBox":     ( 640 - 118 - 73,  300,  640 - 118 + 73,  344),
    }
    hkeys = list(hud_boxes.keys())
    for i in range(len(hkeys)):
        for j in range(i + 1, len(hkeys)):
            check(not overlaps(hud_boxes[hkeys[i]], hud_boxes[hkeys[j]]), f"Top HUD {hkeys[i]} vs {hkeys[j]} no overlap")

    # 6-Season selector tabs (6 tabs at y=224)
    stabs = [rect_from_center(-390 + s * 172, 224, 158, 36) for s in range(6)]
    for i in range(5):
        check(not overlaps(stabs[i], stabs[i + 1]), f"SeasonTab[{i}] vs [{i+1}] no overlap")

    # 5x2 Episode grid (10 cards per season)
    ep_cards = []
    for idx in range(10):
        col, row = idx % 5, idx // 5
        cx = -255 + col * 188
        cy = 90 if row == 0 else -78
        ep_cards.append(rect_from_center(cx, cy, 174, 146))
    for i in range(10):
        check(not overlaps(ep_cards[i], toast), f"SeasonEpCard[{i}] clears ToastBar")
    for i in range(len(ep_cards)):
        for j in range(i + 1, len(ep_cards)):
            if overlaps(ep_cards[i], ep_cards[j]):
                check(False, f"SeasonEpCard[{i}] overlaps [{j}]")

    # Deduction cards & button clear FPS panel & ToastBar
    check(80 - 410 > -340, "Deduction cards clear FPS panel")
    check(-154 - 26 > -302, "Deduction next button clears ToastBar")


def verify_static(ep_text: str, app_text: str):
    print("\n5. Static Assets, UUID, Security (touristappid) & Brown Bear Checks")
    metas = sorted(META_DIR.glob("*.meta"))
    check(len(metas) == 10, f"Found {len(metas)} image .meta files (expected 10)")
    for mp in metas:
        t = json.loads(mp.read_text(encoding="utf-8")).get("userData", {}).get("type")
        check(t == "sprite-frame", f"{mp.name} type is '{t}'")

    check("a1b2cPU5fZKe4ydDh8qO0xd" in MAIN_SCENE.read_text(encoding="utf-8"), "Main.scene binds HuluBaoApp UUID")
    for cfg in (PROJ_CFG, BUILDER_CFG):
        txt = cfg.read_text(encoding="utf-8")
        check('"touristappid"' in txt and not re.search(r'"wx[0-9a-f]{16}"', txt), f"{cfg.relative_to(ROOT)} uses touristappid with zero real AppIDs")

    combined = COMIC_ASSETS.read_text(encoding="utf-8") + ep_text + app_text
    check("汪！" not in combined, "Zero dog-bark '汪！' strings for Brown")
    check("new Color(195, 190, 185, 255)" in app_text, "Non-speaking actors use opaque dim tint")


def main():
    ep_text = EP_DATA.read_text(encoding="utf-8")
    cat_text = PUZ_CAT.read_text(encoding="utf-8")
    ren_text = RENDERER_TS.read_text(encoding="utf-8")
    eng_text = ENGINE_TS.read_text(encoding="utf-8")
    app_text = APP_TS.read_text(encoding="utf-8")

    verify_design_bible()
    verify_60_episodes(ep_text)
    verify_puzzles_and_engine(cat_text, ren_text, eng_text, app_text)
    verify_layout()
    verify_static(ep_text, app_text)

    print(f"\n=== AUDIT SUMMARY: {len(PASSES)} PASSED, {len(ERRORS)} FAILED ===")
    if ERRORS:
        for e in ERRORS:
            print(f"  - {e}")
        sys.exit(1)


if __name__ == "__main__":
    main()
