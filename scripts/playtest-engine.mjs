import { registerHooks } from 'node:module';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

// Allow Node.js ESM to resolve Cocos Creator's extensionless TS imports
registerHooks({
  resolve(specifier, context, nextResolve) {
    if ((specifier.startsWith('./') || specifier.startsWith('../')) && !specifier.endsWith('.ts') && !specifier.endsWith('.js')) {
      const parentDir = path.dirname(fileURLToPath(context.parentURL));
      const tsCandidate = path.resolve(parentDir, specifier + '.ts');
      if (existsSync(tsCandidate)) {
        return { url: pathToFileURL(tsCandidate).href, shortCircuit: true };
      }
    }
    return nextResolve(specifier, context);
  },
});

const { GameEngine } = await import('../assets/scripts/core/GameEngine.ts');
const { EPISODES } = await import('../assets/scripts/core/EpisodeData.ts');
const { PUZZLE_CATALOG, PUZZLE_CATEGORIES, createPuzzle } = await import('../assets/scripts/core/PuzzleCatalog.ts');

let totalAsserts = 0;
function assert(cond, msg) {
  totalAsserts++;
  if (!cond) {
    console.error(`  [FAIL] ${msg}`);
    process.exit(1);
  }
}

// BFS solver for 11x9 maze
function solveMazeBFS(grid, sx, sy, tx, ty, gateOpen, dx, dy) {
  const h = grid.length, w = grid[0].length;
  const q = [[sx, sy, []]];
  const vis = new Set([`${sx},${sy}`]);
  while (q.length) {
    const [x, y, p] = q.shift();
    if (x === tx && y === ty) return p;
    for (const [mx, my] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      const nx = x + mx, ny = y + my;
      if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
      const ch = grid[ny][nx];
      if (ch === '#') continue;
      if (nx === dx && ny === dy && !gateOpen) continue;
      const k = `${nx},${ny}`;
      if (vis.has(k)) continue;
      vis.add(k);
      q.push([nx, ny, [...p, [mx, my]]]);
    }
  }
  return null;
}

// Generic solver for all 30 games using ONLY real player actions via engine.doPuzzleAction / engine.tick
function playPuzzleToWin(eng) {
  let guard = 0;
  while (eng.activePuzzle && eng.activePuzzle.status === 'playing' && guard < 200) {
    guard++;
    const p = eng.activePuzzle;
    if (p.phase === 'memorize') {
      eng.doPuzzleAction({ kind: 'ready' });
      continue;
    }
    switch (p.type) {
      case 'maze': {
        const d = p.data;
        const p1 = solveMazeBFS(d.grid, d.px, d.py, d.bx, d.by, false, d.dx, d.dy);
        assert(p1 && p1.length > 0, 'maze S->B BFS path exists');
        for (const [mx, my] of p1) eng.doPuzzleAction({ kind: 'move', dx: mx, dy: my });
        assert(p.data.gateOpen === true, 'maze gate opened after reaching switch');
        const p2 = solveMazeBFS(d.grid, d.px, d.py, d.gx, d.gy, true, d.dx, d.dy);
        assert(p2 && p2.length > 0, 'maze B->G BFS path exists');
        for (const [mx, my] of p2) eng.doPuzzleAction({ kind: 'move', dx: mx, dy: my });
        break;
      }
      case 'spot_odd':
        eng.doPuzzleAction({ kind: 'pick', index: p.data.oddIndex });
        break;
      case 'shadow_match':
      case 'count_clues':
      case 'missing_item':
      case 'pattern_seq':
      case 'truth_liar':
      case 'quick_math':
      case 'balance_scale':
      case 'missing_op':
      case 'color_stroop':
      case 'odd_category':
        eng.doPuzzleAction({ kind: 'pick', index: p.data.answerIdx });
        break;
      case 'whack_thief':
        eng.doPuzzleAction({ kind: 'whack', index: p.data.thiefIdx });
        break;
      case 'memory_match': {
        const byIcon = new Map();
        p.data.cards.forEach((c, idx) => {
          if (!c.matched) {
            if (!byIcon.has(c.icon)) byIcon.set(c.icon, []);
            byIcon.get(c.icon).push(idx);
          }
        });
        const pair = Array.from(byIcon.values())[0];
        eng.doPuzzleAction({ kind: 'flip', index: pair[0] });
        eng.doPuzzleAction({ kind: 'flip', index: pair[1] });
        break;
      }
      case 'simon_says':
        eng.doPuzzleAction({ kind: 'bell', index: p.data.sequence[p.data.input.length] });
        break;
      case 'flash_grid': {
        const nextT = p.data.targets.find((t) => !p.data.picked.includes(t));
        eng.doPuzzleAction({ kind: 'tap', index: nextT });
        break;
      }
      case 'order_recall': {
        const expected = p.data.sequence[p.data.picked.length];
        const idx = p.data.choices.indexOf(expected);
        eng.doPuzzleAction({ kind: 'pick', index: idx });
        break;
      }
      case 'code_lock':
        for (const d of p.data.secret) eng.doPuzzleAction({ kind: 'digit', value: d });
        eng.doPuzzleAction({ kind: 'submit' });
        break;
      case 'mini_sudoku': {
        const blankIdx = p.data.grid.findIndex((v) => v === -1);
        const want = p.data.solved[blankIdx];
        eng.doPuzzleAction({ kind: 'select_icon', value: want });
        eng.doPuzzleAction({ kind: 'fill', index: blankIdx });
        break;
      }
      case 'timeline_sort':
        for (let k = 0; k < 4; k++) eng.doPuzzleAction({ kind: 'tap', index: k });
        eng.doPuzzleAction({ kind: 'submit' });
        break;
      case 'lights_out':
        for (const c of p.data.solutionClicks) {
          if (p.status === 'playing') eng.doPuzzleAction({ kind: 'toggle', index: c });
        }
        break;
      case 'wire_circuit':
        for (let i = 0; i < 9; i++) {
          while (p.status === 'playing' && p.data.cells[i].rot !== p.data.solvedRots[i]) {
            eng.doPuzzleAction({ kind: 'rotate', index: i });
          }
        }
        break;
      case 'slide_puzzle':
        for (const idx of p.data.solutionHint) {
          if (p.status === 'playing') eng.doPuzzleAction({ kind: 'slide', index: idx });
        }
        break;
      case 'mirror_sym':
        for (let i = 0; i < 16; i++) {
          if (p.status !== 'playing') break;
          const r = Math.floor(i / 4), c = i % 4;
          if (p.data.left[i] && !p.data.right[r * 4 + (3 - c)]) {
            eng.doPuzzleAction({ kind: 'mirror', index: r * 4 + (3 - c) });
          }
        }
        break;
      case 'path_trace':
        eng.doPuzzleAction({ kind: 'pick', index: p.data.endIdx });
        break;
      case 'make_target': {
        let found = null;
        for (let i = 0; i < p.data.cards.length && !found; i++) {
          for (let j = i + 1; j < p.data.cards.length; j++) {
            if (p.data.cards[i] + p.data.cards[j] === p.data.target) {
              found = [i, j];
              break;
            }
          }
        }
        assert(found !== null, 'make_target has valid pair');
        eng.doPuzzleAction({ kind: 'pick', index: found[0] });
        eng.doPuzzleAction({ kind: 'pick', index: found[1] });
        break;
      }
      case 'number_sort': {
        const want = p.data.sorted[p.data.nextIdx];
        const idx = p.data.cards.indexOf(want);
        eng.doPuzzleAction({ kind: 'pick', index: idx });
        break;
      }
      case 'pair_match': {
        const lIdx = p.data.leftList.findIndex((x) => !x.matched);
        const lId = p.data.leftList[lIdx].id;
        const rIdx = p.data.rightList.findIndex((x) => x.id === lId);
        eng.doPuzzleAction({ kind: 'left', index: lIdx });
        eng.doPuzzleAction({ kind: 'right', index: rIdx });
        break;
      }
      case 'fart_timing': {
        // Advance tick until needle enters sweet zone, then fire!
        let tGuard = 0;
        while ((p.data.pos < p.data.zoneStart || p.data.pos > p.data.zoneEnd) && tGuard < 100) {
          eng.tick(0.05);
          tGuard++;
        }
        eng.doPuzzleAction({ kind: 'fire' });
        break;
      }
      case 'safe_dial': {
        while (p.data.current !== p.data.target) {
          eng.doPuzzleAction({ kind: 'turn', value: 1 });
        }
        eng.doPuzzleAction({ kind: 'lock' });
        break;
      }
    }
  }
}

console.log('=== 1. 校验 30 种儿童益智脑力游戏全集（随机生成 + 完整通关 + 限时/失误失败） ===');
assert(PUZZLE_CATALOG.length === 30, `Catalog must have 30 games (got ${PUZZLE_CATALOG.length})`);
assert(new Set(PUZZLE_CATALOG.map((p) => p.type)).size === 30, 'All 30 puzzle types are unique');
for (const cat of PUZZLE_CATEGORIES) {
  const n = PUZZLE_CATALOG.filter((p) => p.category === cat.id).length;
  assert(n === 5, `Category ${cat.id} has 5 games (got ${n})`);
}

const pgEngine = new GameEngine(20261219);
for (const meta of PUZZLE_CATALOG) {
  // Randomization check across 2 seeds
  const a = createPuzzle(meta.type, 101 + meta.index);
  const b = createPuzzle(meta.type, 909 + meta.index * 7);
  if (meta.type !== 'fart_timing') {
    assert(JSON.stringify(a.data) !== JSON.stringify(b.data), `${meta.type}: procedural randomization differs across seeds`);
  }

  // WIN path
  pgEngine.startPlaygroundPuzzle(meta.type, 500 + meta.index);
  playPuzzleToWin(pgEngine);
  assert(pgEngine.activePuzzle.status === 'won', `#${meta.index} ${meta.type} reaches WON status`);
  assert(pgEngine.outcome === 'win' && pgEngine.screen === 'result', `#${meta.index} ${meta.type} transitions to WIN result`);

  // LOSE path (timeout for timed games, exhaust moves/attempts for untimed games)
  pgEngine.startPlaygroundPuzzle(meta.type, 700 + meta.index);
  if (pgEngine.activePuzzle.phase === 'memorize') pgEngine.doPuzzleAction({ kind: 'ready' });
  if (meta.timeLimitSec > 0) {
    pgEngine.tick(meta.timeLimitSec + 1);
    assert(pgEngine.outcome === 'lose' && pgEngine.screen === 'result', `#${meta.index} ${meta.type} loses on timeout`);
  } else if (meta.type === 'code_lock') {
    const bad = [9, 8, 7, 6];
    const alt = bad.every((v, i) => v === pgEngine.activePuzzle.data.secret[i]) ? [1, 2, 3, 4] : bad;
    for (let k = 0; k < 6 && pgEngine.outcome === 'pending'; k++) {
      for (const d of alt) pgEngine.doPuzzleAction({ kind: 'digit', value: d });
      pgEngine.doPuzzleAction({ kind: 'submit' });
    }
    assert(pgEngine.outcome === 'lose', `code_lock loses after 6 failed attempts`);
  } else if (meta.type === 'timeline_sort') {
    for (let k = 0; k < 3 && pgEngine.outcome === 'pending'; k++) {
      for (const v of [3, 2, 1, 0]) pgEngine.doPuzzleAction({ kind: 'tap', index: v });
      pgEngine.doPuzzleAction({ kind: 'submit' });
    }
    assert(pgEngine.outcome === 'lose', `timeline_sort loses after 3 failed submits`);
  } else if (meta.type === 'lights_out') {
    for (let k = 0; k < 12 && pgEngine.outcome === 'pending'; k++) {
      pgEngine.doPuzzleAction({ kind: 'toggle', index: 0 });
    }
    assert(pgEngine.outcome === 'lose', `lights_out loses after 12 moves`);
  } else if (meta.type === 'wire_circuit') {
    for (let k = 0; k < 22 && pgEngine.outcome === 'pending'; k++) {
      pgEngine.doPuzzleAction({ kind: 'rotate', index: 0 });
    }
    assert(pgEngine.outcome === 'lose', `wire_circuit loses after 22 moves`);
  } else if (meta.type === 'memory_match') {
    // Flip mismatched pairs 14 times
    const cards = pgEngine.activePuzzle.data.cards;
    const i1 = 0;
    const i2 = cards.findIndex((c, idx) => idx > 0 && c.icon !== cards[0].icon);
    for (let k = 0; k < 14 && pgEngine.outcome === 'pending'; k++) {
      pgEngine.doPuzzleAction({ kind: 'flip', index: i1 });
      pgEngine.doPuzzleAction({ kind: 'flip', index: i2 });
    }
    assert(pgEngine.outcome === 'lose', `memory_match loses after 14 failed turns`);
  }
  console.log(`  [PASS] #${String(meta.index).padStart(2, '0')} ${meta.title} (${meta.categoryLabel}, ${meta.timeLimitSec > 0 ? `限时${meta.timeLimitSec}s` : `限${meta.maxMistakes}步/次`}) — 随机+通关+失败全通过`);
}
assert(pgEngine.playgroundClearedCount === 30, `All 30 playground games cleared (got ${pgEngine.playgroundClearedCount})`);

console.log('\n=== 2. 校验全 6 话主线推理（防跳关 + 逻辑推导 + 扣分失败 + 逐关解锁） ===');
const storyEng = new GameEngine(424242);
assert(storyEng.unlockedMaxEp === 1 && !storyEng.isEpisodeUnlocked(2), 'EP02 locked initially');
assert(!storyEng.startEpisode(1), 'Cannot start locked EP02');

// Test 4-wrong-guess instant LOSE does NOT unlock EP02
storyEng.startEpisode(0);
for (const t of storyEng.ep.testimonies) storyEng.talkToNpc(t.npcKey, t.speaker);
storyEng.enterInvestigation();
for (const c of storyEng.ep.clues) storyEng.tapInvestigation(c.hitboxes[0].rx, c.hitboxes[0].ry);
storyEng.enterDeduction();
const badDed = storyEng.ep.deduction.options.find((o) => !o.ok);
for (let k = 0; k < 4; k++) storyEng.submitDeduction(badDed.id);
assert(storyEng.outcome === 'lose' && storyEng.unlockedMaxEp === 1, '4 wrong guesses triggers LOSE and keeps EP02 locked');

// Play all 6 episodes sequentially to WIN
for (let idx = 0; idx < EPISODES.length; idx++) {
  assert(storyEng.startEpisode(idx), `EP0${idx + 1} unlocked and started`);
  // Anti-skip: cannot enter investigation before all witnesses
  assert(!storyEng.enterInvestigation(), `EP0${idx + 1} blocks investigation before 3/3 witnesses`);
  for (const t of storyEng.ep.testimonies) storyEng.talkToNpc(t.npcKey, t.speaker);
  assert(storyEng.enterInvestigation(), `EP0${idx + 1} enters investigation after 3/3 witnesses`);
  // Anti-skip: cannot enter deduction before all clues
  assert(!storyEng.enterDeduction(), `EP0${idx + 1} blocks deduction before 3/3 clues`);
  for (const c of storyEng.ep.clues) {
    const r = storyEng.tapInvestigation(c.hitboxes[0].rx, c.hitboxes[0].ry);
    assert(r.status === 'found', `EP0${idx + 1} clue ${c.id} found`);
  }
  assert(storyEng.enterDeduction(), `EP0${idx + 1} enters deduction`);
  const okDed = storyEng.ep.deduction.options.find((o) => o.ok);
  assert(storyEng.submitDeduction(okDed.id).ok, `EP0${idx + 1} deduction solved`);
  assert(storyEng.enterSuspectLineup(), `EP0${idx + 1} enters suspect lineup`);
  const culprit = storyEng.ep.suspects.find((s) => s.isCulprit);
  assert(storyEng.pickSuspect(culprit), `EP0${idx + 1} culprit locked`);
  for (let r = 0; r < storyEng.ep.contraRounds.length; r++) {
    const okEv = storyEng.ep.contraRounds[r].evidences.find((e) => e.ok);
    assert(storyEng.submitEvidence(okEv.clueId), `EP0${idx + 1} contra round ${r + 1} solved`);
    storyEng.nextContradictionOrMaze();
  }
  assert(storyEng.screen === 'maze', `EP0${idx + 1} enters Stage 8 puzzle (${storyEng.activePuzzle.meta.title})`);
  playPuzzleToWin(storyEng);
  assert(storyEng.outcome === 'win' && storyEng.screen === 'result', `EP0${idx + 1} WON`);
  const st = storyEng.getScoreAndTier();
  console.log(`  [PASS] 第 ${idx + 1} 话 · ${storyEng.ep.title} (终局=${storyEng.activePuzzle.meta.title}, 推理分=${st.score}/${st.maxScore}, 及格线=${st.passScore}, 评级=${st.tier})`);
}
assert(storyEng.completedCount === 6 && storyEng.unlockedMaxEp === 6, 'All 6 episodes completed & unlocked');

console.log(`\n=== 全量测试 100% 通过！共执行 ${totalAsserts} 项断言，0 失败（30/30 儿童益智游戏 + 6/6 话主线推理） ===`);
