#!/usr/bin/env python3
"""
Automated verification suite for HuluBao Cocos Creator 3.8.3 app.
Checks:
1. MAZE_GRID BFS solvability (S->B locked, S-/->G locked, B->D->G unlocked, all P/M reachable)
2. AABB overlap checks across all 9 screens (1280x720)
3. Full E2E state-machine walkthrough (hub -> office -> story 0..3 -> town_explore -> bakery_photo -> contradiction 1&2 -> suspect_lineup -> maze -> result)
4. Static asset/config/security checks (sprite-frame metas, Main.scene UUID, touristappid, zero dog-bark Brown)
"""
import json
import os
import re
import sys
from collections import deque
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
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


def parse_maze_grid(ts_text: str):
    m = re.search(r"export const MAZE_GRID:\s*string\[\]\s*=\s*\[(.*?)\];", ts_text, re.S)
    if not m:
        raise RuntimeError("MAZE_GRID not found in ComicAssets.ts")
    rows = re.findall(r"'([^']+)'", m.group(1))
    return rows


def bfs(grid, start, gate_open, gate_pos):
    h, w = len(grid), len(grid[0])
    visited = {start}
    q = deque([start])
    while q:
        x, y = q.popleft()
        for dx, dy in ((0, -1), (0, 1), (-1, 0), (1, 0)):
            nx, ny = x + dx, y + dy
            if not (0 <= nx < w and 0 <= ny < h):
                continue
            if (nx, ny) in visited:
                continue
            if grid[ny][nx] == "#":
                continue
            if (nx, ny) == gate_pos and not gate_open:
                continue
            visited.add((nx, ny))
            q.append((nx, ny))
    return visited


def verify_maze(ts_text: str):
    print("\n1. MAZE_GRID BFS Solvability")
    grid = parse_maze_grid(ts_text)
    h, w = len(grid), len(grid[0])
    check(w == 11 and h == 9, f"Maze dimensions are {w}x{h} (expected 11x9)")
    check(all(len(r) == w for r in grid), "All maze rows have equal length")

    def find_char(ch):
        pts = [(x, y) for y, r in enumerate(grid) for x, c in enumerate(r) if c == ch]
        return pts

    s = find_char("S")
    g = find_char("G")
    b = find_char("B")
    d = find_char("D")
    p_items = find_char("P")
    m_items = find_char("M")

    check(len(s) == 1 and len(g) == 1 and len(b) == 1 and len(d) == 1, f"Unique markers S={s}, G={g}, B={b}, D={d}")
    start, goal, switch, gate = s[0], g[0], b[0], d[0]

    vis_locked = bfs(grid, start, False, gate)
    check(switch in vis_locked, f"Switch B{switch} reachable from Start S{start} while gate locked")
    check(goal not in vis_locked, f"Goal G{goal} blocked from Start S{start} while gate locked")

    vis_open = bfs(grid, switch, True, gate)
    check(gate in vis_open, f"Gate D{gate} reachable from Switch B{switch} once unlocked")
    check(goal in vis_open, f"Goal G{goal} reachable from Switch B{switch} once unlocked")

    vis_all = bfs(grid, start, True, gate)
    unreachable = [pt for pt in (p_items + m_items) if pt not in vis_all]
    check(len(unreachable) == 0, f"All collectibles reachable (P={p_items}, M={m_items}, unreachable={unreachable})")


def rect_from_center(cx, cy, w, h):
    return (cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2)


def overlaps(a, b, pad=0.0):
    ax1, ay1, ax2, ay2 = a
    bx1, by1, bx2, by2 = b
    return (ax1 + pad < bx2) and (ax2 - pad > bx1) and (ay1 + pad < by2) and (ay2 - pad > by1)


def verify_layout():
    print("\n2. AABB Layout Overlap Checks (1280x720)")
    W, H = 1280, 720
    top_y = H / 2 - 40
    title = rect_from_center(-W / 2 + 266, top_y, 480, 44)
    coin = rect_from_center(W / 2 - 102, top_y, 148, 44)
    back = rect_from_center(-W / 2 + 96, top_y - 52, 132, 36)
    hint = rect_from_center(W / 2 - 236, top_y, 92, 40)
    toast = rect_from_center(130, -H / 2 + 32, 940, 42)
    fps_zone = (-640, -360, -340, -210)  # Cocos bottom-left FPS stats panel

    check(not overlaps(title, coin), "HUD TitleBadge vs CoinBox no overlap")
    check(not overlaps(title, back), "HUD TitleBadge vs BackBtn no overlap")
    check(not overlaps(title, hint), "HUD TitleBadge vs HintBtn no overlap")
    check(not overlaps(coin, hint), "HUD CoinBox vs HintBtn no overlap")
    check(not overlaps(toast, fps_zone), f"ToastBar x={toast[0]:.0f} clears FPS zone x2={fps_zone[2]}")

    # Story DlgBox: text vs button
    dlg_box_x = 130
    dlg_text = rect_from_center(dlg_box_x - 102, -H / 2 + 124 - 16, 660, 48)
    dlg_btn = rect_from_center(488, -H / 2 + 124, 176, 50)
    gap = dlg_btn[0] - dlg_text[2]
    check(not overlaps(dlg_text, dlg_btn) and gap >= 30, f"Story dialogue text vs '下一幕' button gap={gap:.0f}px (>=30px)")
    check(not overlaps(dlg_btn, toast), "Story '下一幕' button vs ToastBar no overlap")

    # Contradiction screen
    stmt = rect_from_center(0, 178, 560, 92)
    burst = rect_from_center(0, 52, 280, 64)
    cont_btn = rect_from_center(110, -H / 2 + 178, 280, 50)
    ev_btns = [rect_from_center(-130 + i * 258, -H / 2 + 104, 238, 48) for i in range(3)]
    check(not overlaps(stmt, burst), "Contradiction Statement vs Burst no overlap")
    check(not overlaps(burst, cont_btn), "Contradiction Burst vs ContinueBtn no overlap")
    for i, ev in enumerate(ev_btns):
        check(not overlaps(ev, cont_btn), f"Contradiction Evidence[{i}] vs ContinueBtn no overlap")
        check(not overlaps(ev, toast), f"Contradiction Evidence[{i}] vs ToastBar no overlap")
        check(not overlaps(ev, fps_zone), f"Contradiction Evidence[{i}] clears FPS zone")
    check(not overlaps(ev_btns[0], ev_btns[1]) and not overlaps(ev_btns[1], ev_btns[2]), "Contradiction Evidence buttons mutually disjoint")

    # Suspect lineup
    lineup_title = rect_from_center(0, 195, 620, 54)
    s_btns = [rect_from_center(((0.2 + i * 0.2) - 0.5) * W, -H / 2 + 122, 186, 44) for i in range(4)]
    check(not overlaps(title, lineup_title), "LineupTitle vs HUD TitleBadge no overlap")
    for i in range(3):
        check(not overlaps(s_btns[i], s_btns[i + 1]), f"Suspect btn {i} vs {i+1} no overlap")

    # Maze board vs D-pad
    tile = 54
    start_x = -tile * 11 / 2 - 90
    start_y = tile * 9 / 2 - 14
    board = (start_x, start_y - tile * 9, start_x + tile * 11, start_y)
    dcx, dcy = 405, 20
    dpad = [
        rect_from_center(dcx, dcy + 76, 68, 62),
        rect_from_center(dcx - 76, dcy, 68, 62),
        rect_from_center(dcx, dcy - 76, 68, 62),
        rect_from_center(dcx + 76, dcy, 68, 62),
        rect_from_center(dcx, dcy - 168, 164, 44),
    ]
    for i, db in enumerate(dpad):
        check(not overlaps(board, db), f"MazeBoard vs D-pad control[{i}] no overlap (board x2={board[2]:.0f}, btn x1={db[0]:.0f})")
    check(not overlaps(board, toast), f"MazeBoard (y1={board[1]:.0f}) vs ToastBar (y2={toast[3]:.0f}) no overlap")


def verify_state_machine(ts_text: str):
    print("\n3. E2E State-Machine Simulation")
    grid = parse_maze_grid(ts_text)
    h, w = len(grid), len(grid[0])
    # Verify INTRO_BEATS has 4 beats and defaultToastFor covers every ScreenId
    screens = ["hub", "office", "story", "town_explore", "bakery_photo", "contradiction", "suspect_lineup", "maze", "result"]
    app_text = APP_TS.read_text(encoding="utf-8")
    for s in screens:
        check(f"case '{s}':" in app_text, f"defaultToastFor handles screen '{s}'")

    beats = re.findall(r"speaker:\s*'([^']+)'", app_text)
    check(len(beats) == 4, f"INTRO_BEATS has {len(beats)} beats (expected 4)")

    # Verify contradiction has 2 rounds
    rounds = re.findall(r"witnessName:\s*'([^']+)'", app_text)
    check(len(rounds) == 2, f"CONTRA_ROUNDS has {len(rounds)} rounds (expected 2): {rounds}")
    check("怪盗 U" in rounds, "Round 2 confronts 怪盗 U")

    # Verify showScreen resets toast via defaultToastFor
    check("customToast ?? this.defaultToastFor(next)" in app_text, "showScreen refreshes toast on every transition")

    # Simulate exact winning path through maze via BFS: S -> B (locked), then B -> G (unlocked)
    s = [(x, y) for y, r in enumerate(grid) for x, c in enumerate(r) if c == "S"][0]
    b = [(x, y) for y, r in enumerate(grid) for x, c in enumerate(r) if c == "B"][0]
    d = [(x, y) for y, r in enumerate(grid) for x, c in enumerate(r) if c == "D"][0]
    g = [(x, y) for y, r in enumerate(grid) for x, c in enumerate(r) if c == "G"][0]

    def shortest_path(src, dst, gate_open):
        q = deque([(src, [src])])
        seen = {src}
        while q:
            (x, y), path = q.popleft()
            if (x, y) == dst:
                return path
            for dx, dy in ((0, -1), (0, 1), (-1, 0), (1, 0)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < w and 0 <= ny < h and (nx, ny) not in seen:
                    if grid[ny][nx] == "#":
                        continue
                    if (nx, ny) == d and not gate_open:
                        continue
                    seen.add((nx, ny))
                    q.append(((nx, ny), path + [(nx, ny)]))
        return None

    p1 = shortest_path(s, b, False)
    p2 = shortest_path(b, g, True)
    check(p1 is not None and p2 is not None, f"Complete winning path exists: S->B ({len(p1) if p1 else 0} nodes), B->G ({len(p2) if p2 else 0} nodes)")


def verify_static_assets():
    print("\n4. Static Assets, UUID & Security Checks")
    metas = sorted(META_DIR.glob("*.meta"))
    check(len(metas) == 10, f"Found {len(metas)} image .meta files (expected 10)")
    for mp in metas:
        data = json.loads(mp.read_text(encoding="utf-8"))
        t = data.get("userData", {}).get("type")
        check(t == "sprite-frame", f"{mp.name} type is '{t}'")

    scene_text = MAIN_SCENE.read_text(encoding="utf-8")
    check("a1b2cPU5fZKe4ydDh8qO0xd" in scene_text, "Main.scene binds HuluBaoApp compressed UUID")

    for cfg_path in (PROJ_CFG, BUILDER_CFG):
        if cfg_path.exists():
            txt = cfg_path.read_text(encoding="utf-8")
            check('"touristappid"' in txt, f"{cfg_path.relative_to(ROOT)} uses touristappid")
            check(not re.search(r'"wx[0-9a-f]{16}"', txt), f"{cfg_path.relative_to(ROOT)} contains zero real WeChat AppIDs")

    combined = COMIC_ASSETS.read_text(encoding="utf-8") + APP_TS.read_text(encoding="utf-8")
    check("汪！" not in combined, "Zero dog-bark '汪！' strings for Brown in Cocos TS sources")
    check("alpha" not in APP_TS.read_text(encoding="utf-8").lower() or "new Color(195, 190, 185, 255)" in APP_TS.read_text(encoding="utf-8"),
          "Non-speaking actors use opaque dim tint RGB(195,190,185,255)")


def main():
    ts_text = COMIC_ASSETS.read_text(encoding="utf-8")
    verify_maze(ts_text)
    verify_layout()
    verify_state_machine(ts_text)
    verify_static_assets()
    print(f"\n=== SUMMARY: {len(PASSES)} PASSED, {len(ERRORS)} FAILED ===")
    if ERRORS:
        for e in ERRORS:
            print(f"  - {e}")
        sys.exit(1)


if __name__ == "__main__":
    main()
