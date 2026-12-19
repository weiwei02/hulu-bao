import { registerHooks } from 'node:module';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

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
const { EPISODES, SEASONS } = await import('../assets/scripts/core/EpisodeData.ts');
const { PUZZLE_CATALOG, PUZZLE_CATEGORIES, createPuzzle } = await import('../assets/scripts/core/PuzzleCatalog.ts');

let totalAsserts = 0;
function assert(cond, msg) {
  totalAsserts++;
  if (!cond) {
    console.error(`  [FAIL] ${msg}`);
    process.exit(1);
  }
}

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

function playPuzzleToWin(eng) {
  let guard = 0;
  while (eng.activePuzzle && eng.activePuzzle.status === 'playing' && guard < 300) {
    guard++;
    const p = eng.activePuzzle;
    if (p.phase === 'memorize') {
      eng.doPuzzleAction({ kind: 'ready' });
      continue;
    }
    switch (p.type) {
      case 'maze': {
        const d = p.data;
        // Verify direct path to goal is BLOCKED while gate is locked!
        const blocked = solveMazeBFS(d.grid, d.px, d.py, d.gx, d.gy, false, d.dx, d.dy);
        assert(blocked === null, `maze ${d.cols}x${d.rows}: direct path to G blocked while gate locked`);
        const p1 = solveMazeBFS(d.grid, d.px, d.py, d.bx, d.by, false, d.dx, d.dy);
        assert(p1 && p1.length > 0, `maze ${d.cols}x${d.rows}: S->B reachable`);
        for (const [mx, my] of p1) eng.doPuzzleAction({ kind: 'move', dx: mx, dy: my });
        assert(p.data.gateOpen === true, 'maze gate unlocked after switch');
        const p2 = solveMazeBFS(d.grid, d.px, d.py, d.gx, d.gy, true, d.dx, d.dy);
        assert(p2 && p2.length > 0, `maze ${d.cols}x${d.rows}: B->D->G reachable`);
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
        eng.doPuzzleAction({ kind: 'pick', index: p.data.choices.indexOf(expected) });
        break;
      }
      case 'code_lock':
        for (const d of p.data.secret) eng.doPuzzleAction({ kind: 'digit', value: d });
        eng.doPuzzleAction({ kind: 'submit' });
        break;
      case 'mini_sudoku': {
        const blankIdx = p.data.grid.findIndex((v) => v === -1);
        eng.doPuzzleAction({ kind: 'select_icon', value: p.data.solved[blankIdx] });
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
            if (p.data.cards[i] + p.data.cards[j] === p.data.target) { found = [i, j]; break; }
          }
        }
        assert(found !== null, 'make_target has valid pair');
        eng.doPuzzleAction({ kind: 'pick', index: found[0] });
        eng.doPuzzleAction({ kind: 'pick', index: found[1] });
        break;
      }
      case 'number_sort':
        eng.doPuzzleAction({ kind: 'pick', index: p.data.cards.indexOf(p.data.sorted[p.data.nextIdx]) });
        break;
      case 'pair_match': {
        const lIdx = p.data.leftList.findIndex((x) => !x.matched);
        const rIdx = p.data.rightList.findIndex((x) => x.id === p.data.leftList[lIdx].id);
        eng.doPuzzleAction({ kind: 'left', index: lIdx });
        eng.doPuzzleAction({ kind: 'right', index: rIdx });
        break;
      }
      case 'fart_timing': {
        let tGuard = 0;
        while ((p.data.pos < p.data.zoneStart || p.data.pos > p.data.zoneEnd) && tGuard < 150) {
          eng.tick(0.03);
          tGuard++;
        }
        eng.doPuzzleAction({ kind: 'fire' });
        break;
      }
      case 'safe_dial':
        while (p.data.current !== p.data.target) eng.doPuzzleAction({ kind: 'turn', value: 1 });
        eng.doPuzzleAction({ kind: 'lock' });
        break;
    }
  }
}

console.log('=== 1. 校验 30 种 8–12 岁儿童益智游戏（Lv.1 与 Lv.6 难度梯度 + 随机 + 通关 + 失败） ===');
assert(PUZZLE_CATALOG.length === 30, `Catalog must have 30 games (got ${PUZZLE_CATALOG.length})`);
// Verify real difficulty scaling between Lv.1 and Lv.6
const m1 = createPuzzle('maze', 123, 1);
const m6 = createPuzzle('maze', 123, 6);
assert(m1.data.cols === 13 && m1.data.rows === 11, `Lv.1 maze is 13x11 (got ${m1.data.cols}x${m1.data.rows})`);
assert(m6.data.cols === 17 && m6.data.rows === 13, `Lv.6 maze is 17x13 (got ${m6.data.cols}x${m6.data.rows})`);
assert(createPuzzle('code_lock', 123, 1).data.len === 4 && createPuzzle('code_lock', 123, 6).data.len === 5, 'code_lock scales 4-digit -> 5-digit');
assert(createPuzzle('spot_odd', 123, 1).data.cells.length === 16 && createPuzzle('spot_odd', 123, 6).data.cells.length === 25, 'spot_odd scales 4x4 -> 5x5');

const pgEngine = new GameEngine(20261219);
for (const meta of PUZZLE_CATALOG) {
  for (const lv of [1, 6]) {
    pgEngine.startPlaygroundPuzzle(meta.type, 500 + meta.index * 13 + lv, lv);
    playPuzzleToWin(pgEngine);
    assert(pgEngine.activePuzzle.status === 'won' && pgEngine.outcome === 'win', `#${meta.index} ${meta.type} Lv.${lv} WON`);
    assert(pgEngine.puzzleScore > 60, `#${meta.index} ${meta.type} Lv.${lv} earned puzzleScore=${pgEngine.puzzleScore}`);
  }
  // Lose check at Lv.3
  pgEngine.startPlaygroundPuzzle(meta.type, 777 + meta.index, 3);
  if (pgEngine.activePuzzle.phase === 'memorize') pgEngine.doPuzzleAction({ kind: 'ready' });
  if (pgEngine.activePuzzle.timeLimit > 0) {
    pgEngine.tick(pgEngine.activePuzzle.timeLimit + 1);
    assert(pgEngine.outcome === 'lose', `#${meta.index} ${meta.type} loses on timeout`);
  } else if (meta.type === 'code_lock') {
    const bad = [9, 8, 7, 6];
    const alt = bad.every((v, i) => v === pgEngine.activePuzzle.data.secret[i]) ? [1, 2, 3, 4] : bad;
    for (let k = 0; k < 6 && pgEngine.outcome === 'pending'; k++) {
      for (const d of alt) pgEngine.doPuzzleAction({ kind: 'digit', value: d });
      pgEngine.doPuzzleAction({ kind: 'submit' });
    }
    assert(pgEngine.outcome === 'lose', 'code_lock loses after max attempts');
  } else if (meta.type === 'timeline_sort') {
    for (let k = 0; k < 3 && pgEngine.outcome === 'pending'; k++) {
      for (const v of [3, 2, 1, 0]) pgEngine.doPuzzleAction({ kind: 'tap', index: v });
      pgEngine.doPuzzleAction({ kind: 'submit' });
    }
    assert(pgEngine.outcome === 'lose', 'timeline_sort loses after 3 fails');
  } else if (meta.type === 'lights_out') {
    for (let k = 0; k < 14 && pgEngine.outcome === 'pending'; k++) pgEngine.doPuzzleAction({ kind: 'toggle', index: 0 });
    assert(pgEngine.outcome === 'lose', 'lights_out loses after max moves');
  } else if (meta.type === 'wire_circuit') {
    for (let k = 0; k < 28 && pgEngine.outcome === 'pending'; k++) pgEngine.doPuzzleAction({ kind: 'rotate', index: 0 });
    assert(pgEngine.outcome === 'lose', 'wire_circuit loses after max moves');
  } else if (meta.type === 'memory_match') {
    const cards = pgEngine.activePuzzle.data.cards;
    const i2 = cards.findIndex((c, idx) => idx > 0 && c.icon !== cards[0].icon);
    for (let k = 0; k < 14 && pgEngine.outcome === 'pending'; k++) {
      pgEngine.doPuzzleAction({ kind: 'flip', index: 0 });
      pgEngine.doPuzzleAction({ kind: 'flip', index: i2 });
    }
    assert(pgEngine.outcome === 'lose', 'memory_match loses after max turns');
  }
}
assert(pgEngine.playgroundClearedCount === 30, 'All 30 playground games cleared');
console.log('  [PASS] 全部 30 种儿童益智游戏（Lv.1 & Lv.6 难度梯度 + 通关 + 超时/失误失败）100% 通过！');

console.log('\n=== 2. 校验全 6 季 · 60 话主线推理（100%全员口供 + 干扰项扣分 + 双维得分 + 逐关解锁） ===');
assert(SEASONS.length === 6 && EPISODES.length === 60, `Expected 6 seasons / 60 episodes (got ${SEASONS.length}/${EPISODES.length})`);

const storyEng = new GameEngine(888888);
assert(!storyEng.startEpisode(1), 'EP02 locked initially');

for (let idx = 0; idx < EPISODES.length; idx++) {
  assert(storyEng.startEpisode(idx), `EP${idx + 1} unlocked & started`);
  const ep = storyEng.ep;
  // Universal Alibi Rule: culprit MUST be among testimonies!
  assert(ep.testimonies.some((t) => t.npcKey === ep.culpritId), `EP${ep.id}: culprit ${ep.culpritName} MUST be interviewed`);
  assert(ep.testimonies.length === ep.suspects.length, `EP${ep.id}: 100% suspects interviewed`);
  assert(!storyEng.enterInvestigation(), `EP${ep.id}: cannot enter investigation before interviewing all suspects`);

  for (const t of ep.testimonies) storyEng.talkToNpc(t.npcKey, t.speaker);
  assert(storyEng.enterInvestigation(), `EP${ep.id}: enters investigation after all ${ep.testimonies.length} suspects interviewed`);

  // Distractor test on EP01
  if (idx === 0) {
    const dist = ep.clues.find((c) => c.isDistractor);
    const before = storyEng.deductionScore;
    const dr = storyEng.tapInvestigation(dist.hitboxes[0].rx, dist.hitboxes[0].ry);
    assert(dr.status === 'distractor' && storyEng.deductionScore === before - 5, 'EP01 distractor deducts -5 deductionScore');
  }

  // Collect all true clues
  assert(!storyEng.enterDeduction(), `EP${ep.id}: blocks deduction before true clues found`);
  for (const c of ep.clues.filter((x) => !x.isDistractor)) {
    const r = storyEng.tapInvestigation(c.hitboxes[0].rx, c.hitboxes[0].ry);
    assert(r.status === 'found', `EP${ep.id}: true clue ${c.id} found`);
  }
  assert(storyEng.enterDeduction(), `EP${ep.id}: enters deduction`);
  const okDed = ep.deduction.options.find((o) => o.ok);
  assert(storyEng.submitDeduction(okDed.id).ok, `EP${ep.id}: deduction solved`);
  assert(storyEng.enterSuspectLineup(), `EP${ep.id}: enters suspect lineup`);
  const culprit = ep.suspects.find((s) => s.isCulprit);
  assert(storyEng.pickSuspect(culprit), `EP${ep.id}: culprit locked`);

  for (let r = 0; r < ep.contraRounds.length; r++) {
    const okEv = ep.contraRounds[r].evidences.find((e) => e.ok);
    assert(storyEng.submitEvidence(okEv.clueId), `EP${ep.id}: contra round ${r + 1} solved`);
    storyEng.nextContradictionOrMaze();
  }

  assert(storyEng.deductionScore > 0 && storyEng.puzzleScore === 0, `EP${ep.id}: deductionScore=${storyEng.deductionScore}, puzzleScore=0 before Stage 8`);
  assert(storyEng.screen === 'maze' && storyEng.activePuzzle.difficulty === ep.difficulty, `EP${ep.id}: Stage 8 puzzle at Lv.${ep.difficulty}`);
  playPuzzleToWin(storyEng);
  assert(storyEng.outcome === 'win' && storyEng.screen === 'result', `EP${ep.id} WON`);
  assert(storyEng.puzzleScore > 0 && storyEng.detectiveScore === storyEng.deductionScore + storyEng.puzzleScore, `EP${ep.id}: dual score valid`);

  if ((idx + 1) % 10 === 0) {
    const st = storyEng.getScoreAndTier();
    console.log(`  [PASS] 第 ${ep.season} 季完结（EP${idx - 8}–EP${idx + 1}, Lv.${ep.difficulty}）：推理 ${st.deductionScore} + 游戏 ${st.puzzleScore} = 总分 ${st.score}/${st.maxScore} (${st.tier})`);
  }
}

assert(storyEng.completedCount === 60 && storyEng.unlockedMaxEp === 60, 'All 60 episodes completed & unlocked');
console.log(`\n=== 全量测试 100% 通过！共执行 ${totalAsserts} 项断言，0 失败（60/60 话全员口供推理 + 30/30 难度递增儿童益智） ===`);
