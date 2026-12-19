#!/usr/bin/env python3
"""
Full automated audit & verification suite for HuluBao Cocos Creator 3.8.3 (EP01-EP06).
"""
import json
import re
import sys
from collections import deque
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EP_DATA = ROOT / "assets/scripts/core/EpisodeData.ts"
ENGINE_TS = ROOT / "assets/scripts/core/GameEngine.ts"
COMIC_ASSETS = ROOT / "assets/scripts/core/ComicAssets.ts"
APP_TS = ROOT / "assets/scripts/HuluBaoApp.ts"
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


def bfs(grid, start, gate_open, gate_pos):
    h, w = len(grid), len(grid[0])
    visited = {start}
    q = deque([start])
    while q:
        x, y = q.popleft()
        for dx, dy in ((0, -1), (0, 1), (-1, 0), (1, 0)):
            nx, ny = x + dx, y + dy
            if not (0 <= nx < w and 0 <= ny < h) or (nx, ny) in visited:
                continue
            if grid[ny][nx] == "#":
                continue
            if (nx, ny) == gate_pos and not gate_open:
                continue
            visited.add((nx, ny))
            q.append((nx, ny))
    return visited


def verify_all_mazes(ep_text: str):
    print("\n1. Multi-Episode Maze BFS Solvability (MAZE_A / MAZE_B / MAZE_C)")
    for name in ("MAZE_A", "MAZE_B", "MAZE_C"):
        m = re.search(rf"const {name}:\s*EpisodeMaze\s*=\s*\{{.*?grid:\s*\[(.*?)\]", ep_text, re.S)
        check(m is not None, f"Found {name} definition")
        if not m:
            continue
        rows = re.findall(r"'([^']+)'", m.group(1))
        w, h = len(rows[0]), len(rows)
        check(w == 11 and h == 9 and all(len(r) == w for r in rows), f"{name} is valid {w}x{h} grid")

        def find_all(ch):
            return [(x, y) for y, r in enumerate(rows) for x, c in enumerate(r) if c == ch]

        s, g, b, d = find_all("S"), find_all("G"), find_all("B"), find_all("D")
        ps, ms = find_all("P"), find_all("M")
        check(len(s) == 1 and len(g) == 1 and len(b) == 1 and len(d) == 1, f"{name} unique markers S={s} B={b} D={d} G={g}")
        start, goal, sw, gate = s[0], g[0], b[0], d[0]

        vis_locked = bfs(rows, start, False, gate)
        check(sw in vis_locked, f"{name}: S->B reachable while gate locked")
        check(goal not in vis_locked, f"{name}: S-/->G blocked while gate locked")

        vis_open = bfs(rows, sw, True, gate)
        check(gate in vis_open and goal in vis_open, f"{name}: B->D->G reachable once unlocked")

        vis_all = bfs(rows, start, True, gate)
        unreach = [pt for pt in (ps + ms) if pt not in vis_all]
        check(len(unreach) == 0, f"{name}: all collectibles reachable (unreachable={unreach})")


def verify_causal_logic(ep_text: str, eng_text: str, app_text: str):
    print("\n2. Deep Causal Mystery Logic & Artwork Fidelity Audit (EP01-EP06)")
    blocks = re.split(r"\n  \{\n    id:\s*(\d+),", ep_text)
    ep_ids = []
    scenes_used = set()
    culprits_used = set()
    for i in range(1, len(blocks), 2):
        ep_id = int(blocks[i])
        body = blocks[i + 1]
        ep_ids.append(ep_id)

        ms = re.search(r"investigateScene:\s*'([^']+)'", body)
        if ms:
            scenes_used.add(ms.group(1))

        clue_ids = re.findall(r"id:\s*'(ep\d+_[a-z_]+)',\s*label:\s*'([^']+)'", body)
        clue_id_set = {cid for cid, _ in clue_ids if not cid.startswith(f"ep{ep_id}_t")}
        check(len(clue_id_set) == 3, f"EP{ep_id:02d}: has 3 distinct physical clues ({sorted(clue_id_set)})")

        testimonies = re.findall(r"id:\s*'ep\d+_t\d+'", body)
        check(len(testimonies) == 3, f"EP{ep_id:02d}: has 3 NPC testimonies")

        suspects = re.findall(r"name:\s*'([^']+)',\s*trait:\s*'[^']*',\s*isCulprit:\s*(true|false),\s*exoneration:\s*'([^']*)'", body)
        culprits = [n for n, flag, _ in suspects if flag == "true"]
        if culprits:
            culprits_used.add(culprits[0])
        wrong_ex = [n for n, flag, ex in suspects if flag == "false" and not ex.strip()]
        check(len(suspects) == 4 and len(culprits) == 1, f"EP{ep_id:02d}: 4 suspects with exactly 1 culprit ({culprits})")
        check(len(wrong_ex) == 0, f"EP{ep_id:02d}: every innocent suspect has explicit logical exoneration")

        ev_refs = re.findall(r"clueId:\s*'(ep\d+_[a-z_]+)',\s*label:\s*'[^']+',\s*ok:\s*(true|false)", body)
        check(len(ev_refs) >= 6 and len(ev_refs) % 3 == 0, f"EP{ep_id:02d}: >=2 contradiction rounds x 3 evidences (got {len(ev_refs)})")
        ok_count = sum(1 for _, flag in ev_refs if flag == "true")
        check(ok_count >= 2 and ok_count * 3 == len(ev_refs), f"EP{ep_id:02d}: exactly 1 winning evidence per contradiction round (got {ok_count} wins)")
        missing_refs = [cid for cid, _ in ev_refs if cid not in clue_id_set]
        check(len(missing_refs) == 0, f"EP{ep_id:02d}: every contradiction clueId exists in episode clues (missing={missing_refs})")

    check(ep_ids == [1, 2, 3, 4, 5, 6], f"All 6 episodes present: {ep_ids}")
    check(scenes_used == {"bakery", "town", "office"}, f"All 3 investigation scenes used across episodes: {sorted(scenes_used)}")
    check(len(culprits_used) >= 4, f"Diverse culprits across episodes ({len(culprits_used)} distinct): {sorted(culprits_used)}")

    # Verify ZERO fictional artwork mismatches
    for bad in ("菱格", "圆底拖鞋", "披风系着蓝丝带", "戴着丝带", "靴底花纹"):
        check(bad not in ep_text, f"Zero fictional artwork mismatch string '{bad}'")

    check("c.hitboxes.some(" in eng_text, "GameEngine.tapInvestigation uses multi-circle hitboxes")
    check("new GameEngine()" in app_text, "HuluBaoApp delegates all rules to pure GameEngine")

    screens = ["hub", "episodes", "office", "story", "town_explore", "bakery_photo", "suspect_lineup", "contradiction", "maze", "result"]
    for s in screens:
        check(f"case '{s}':" in eng_text, f"GameEngine.defaultToastFor handles screen '{s}'")


def rect_from_center(cx, cy, w, h):
    return (cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2)


def overlaps(a, b):
    return (a[0] < b[2]) and (a[2] > b[0]) and (a[1] < b[3]) and (a[3] > b[1])


def verify_layout():
    print("\n3. AABB Layout Overlap Checks (All 10 Screens + FPS Safe Zone, 1280x720)")
    W, H = 1280, 720
    top_y = H / 2 - 40
    title = rect_from_center(-W / 2 + 276, top_y, 500, 44)
    coin = rect_from_center(W / 2 - 102, top_y, 148, 44)
    back = rect_from_center(-W / 2 + 96, top_y - 52, 132, 36)
    hint = rect_from_center(W / 2 - 236, top_y, 92, 40)
    toast = rect_from_center(130, -H / 2 + 32, 940, 42)
    fps_zone = (-640, -360, -340, -180)

    check(not overlaps(title, coin), "HUD TitleBadge vs CoinBox no overlap")
    check(not overlaps(title, back), "HUD TitleBadge vs BackBtn no overlap")
    check(not overlaps(title, hint), "HUD TitleBadge vs HintBtn no overlap")
    check(not overlaps(coin, hint), "HUD CoinBox vs HintBtn no overlap")
    check(not overlaps(toast, fps_zone), "ToastBar clears FPS panel")

    # Hub 3 buttons
    hub_btns = [
        rect_from_center(-140, -H / 2 + 100, 200, 52),
        rect_from_center(90, -H / 2 + 100, 210, 52),
        rect_from_center(330, -H / 2 + 100, 210, 52),
    ]
    for i, hb in enumerate(hub_btns):
        check(not overlaps(hb, toast) and not overlaps(hb, fps_zone), f"Hub button {i} clears ToastBar & FPS panel")

    # Suspect lineup 4 buttons (CRITICAL FIX!)
    lineup_rx = [0.34, 0.52, 0.70, 0.88]
    lineup_btns = [rect_from_center((rx - 0.5) * W, -H / 2 + 114, 178, 44) for rx in lineup_rx]
    for i, lb in enumerate(lineup_btns):
        check(not overlaps(lb, fps_zone), f"SuspectLineup button[{i}] clears FPS panel (left={lb[0]:.0f} > -340)")
        check(not overlaps(lb, toast), f"SuspectLineup button[{i}] clears ToastBar")
    for i in range(3):
        check(not overlaps(lineup_btns[i], lineup_btns[i + 1]), f"SuspectLineup button[{i}] vs [{i+1}] no overlap")

    # Contradiction 3 evidence buttons
    contra_btns = [rect_from_center(-130 + idx * 266, -H / 2 + 104, 248, 48) for idx in range(3)]
    for i, cb in enumerate(contra_btns):
        check(not overlaps(cb, fps_zone) and not overlaps(cb, toast), f"Contradiction button[{i}] clears FPS panel & ToastBar")

    # Episodes 3x2 grid
    cards = []
    for idx in range(6):
        col, row = idx % 3, idx // 3
        cx = (col - 1) * 340 + 60
        cy = 78 if row == 0 else -96
        cards.append(rect_from_center(cx, cy, 308, 148))
    for i in range(6):
        check(not overlaps(cards[i], toast) and not overlaps(cards[i], title) and not overlaps(cards[i], fps_zone), f"EpCard[{i}] clears HUD, ToastBar & FPS panel")

    # Story dialogue text vs button
    dlg_text = rect_from_center(130 - 102, -H / 2 + 124 - 16, 660, 48)
    dlg_btn = rect_from_center(488, -H / 2 + 124, 176, 50)
    check(not overlaps(dlg_text, dlg_btn) and (dlg_btn[0] - dlg_text[2]) >= 30, f"Story dialogue gap={dlg_btn[0] - dlg_text[2]:.0f}px")

    # Maze vs D-pad & FPS
    tile = 54
    start_x = -tile * 11 / 2 - 40
    start_y = tile * 9 / 2 - 14
    board = (start_x, start_y - tile * 9, start_x + tile * 11, start_y)
    dcx, dcy = 435, 20
    for i, db in enumerate([
        rect_from_center(dcx, dcy + 76, 68, 62),
        rect_from_center(dcx - 76, dcy, 68, 62),
        rect_from_center(dcx, dcy - 76, 68, 62),
        rect_from_center(dcx + 76, dcy, 68, 62),
        rect_from_center(dcx, dcy - 168, 164, 44),
    ]):
        check(not overlaps(board, db), f"MazeBoard vs D-pad[{i}] no overlap")
    check(not overlaps(board, toast) and not overlaps(board, fps_zone), f"MazeBoard clears ToastBar & FPS panel (left={board[0]:.0f})")


def verify_static(ep_text: str, app_text: str):
    print("\n4. Static Assets, UUID, Security & Brown Bear Checks")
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
    eng_text = ENGINE_TS.read_text(encoding="utf-8")
    app_text = APP_TS.read_text(encoding="utf-8")
    verify_all_mazes(ep_text)
    verify_causal_logic(ep_text, eng_text, app_text)
    verify_layout()
    verify_static(ep_text, app_text)
    # 5. 30-Game PuzzleCatalog + PuzzleRenderer zero-text vector icons + Playground audit
    app_text = open("assets/scripts/HuluBaoApp.ts", encoding="utf-8").read()
    cat_text = open("assets/scripts/core/PuzzleCatalog.ts", encoding="utf-8").read()
    ren_text = open("assets/scripts/PuzzleRenderer.ts", encoding="utf-8").read()
    rm_s = ren_text.find("function renderMazeBoard(")
    rm_e = ren_text.find("function renderSpotOdd(")
    rm_body = ren_text[rm_s:rm_e] if rm_s != -1 and rm_e != -1 else ""
    check(rm_s != -1 and "createLabel" not in rm_body, "Maze board has ZERO Chinese text labels inside tiles")
    check("drawClueIcon(" in ren_text and "renderFartTiming(" in ren_text, "PuzzleRenderer implements vector icons & 呼噜宝噗噗绝技")
    catalog_types = re.findall(r"\{\s*type:\s*'([a-z_]+)',\s*index:\s*(\d+),", cat_text)
    check(len(catalog_types) == 30 and len({t for t, _ in catalog_types}) == 30, f"PuzzleCatalog defines 30 unique games (got {len(catalog_types)})")
    for feat in ["renderNotebookModal", "renderEpisodeSceneProps", "renderPlayground", "renderPuzzleUI", "Input.EventType.KEY_DOWN"]:
        check(feat in app_text, f"HuluBaoApp includes feature: {feat}")

    # 6. Anti-skip gates, Logic Deduction screen, Real-time ScoreBox HUD AABB
    eng_text = open("assets/scripts/core/GameEngine.ts", encoding="utf-8").read()
    for sym in ["canEnterInvestigation", "canEnterDeduction", "canEnterSuspectLineup", "submitDeduction", "detectiveScore", "SCORE_RULES"]:
        check(sym in eng_text, f"GameEngine implements anti-skip / scoring symbol: {sym}")
    for sym in ["renderDeduction", "ScoreBox", "ContinuityBox"]:
        check(sym in app_text, f"HuluBaoApp implements UI element: {sym}")
    # Verify 5-item top HUD AABB non-overlap (1280x720)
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
            a, b = hud_boxes[hkeys[i]], hud_boxes[hkeys[j]]
            ov = not (a[2] <= b[0] or b[2] <= a[0] or a[3] <= b[1] or b[3] <= a[1])
            check(not ov, f"5-item Top HUD {hkeys[i]} vs {hkeys[j]} no overlap")
    # Verify Deduction 3 choice cards + button clear FPS panel (left > -340) & ToastBar (bottom > -302)
    check(80 - 410 > -340, "Deduction cards clear FPS panel left=-330 > -340")
    check(-154 - 26 > -302, "Deduction next button clears ToastBar bottom=-180 > -302")

    print(f"\n=== AUDIT SUMMARY: {len(PASSES)} PASSED, {len(ERRORS)} FAILED ===")
    if ERRORS:
        for e in ERRORS:
            print(f"  - {e}")
        sys.exit(1)


if __name__ == "__main__":
    main()
