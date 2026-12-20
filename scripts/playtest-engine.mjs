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
const { BONUS_EPISODES } = await import('../assets/scripts/core/BonusEpisodes.ts');
const { PUZZLE_CATALOG, PUZZLE_CATEGORIES, createPuzzle, isExtendedPuzzleType, getExtendedPuzzleMeta } = await import('../assets/scripts/core/PuzzleCatalog.ts');
const { SHARED_VOICE_POOL, SHARED_VOICE_KEYS, normalizeVoiceText, hashVoiceText, buildSharedVoicePath, buildHashedVoicePath, buildLegacyVoicePath } = await import('../assets/scripts/core/VoiceCatalog.ts');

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
      default: {
        if (isExtendedPuzzleType(p.type)) {
          const ext = getExtendedPuzzleMeta(p.type);
          const arch = ext?.archetype;
          if (arch === 'pair_match') {
            const lIdx = p.data.leftList.findIndex((x) => !x.matched);
            const rIdx = p.data.rightList.findIndex((x) => x.id === p.data.leftList[lIdx].id);
            eng.doPuzzleAction({ kind: 'left', index: lIdx });
            eng.doPuzzleAction({ kind: 'right', index: rIdx });
          } else if (arch === 'sequence_order') {
            for (let k = 0; k < 4; k++) eng.doPuzzleAction({ kind: 'tap', index: k });
            eng.doPuzzleAction({ kind: 'submit' });
          } else if (arch === 'toggle_matrix') {
            for (const t of p.data.targets) {
              if (!p.data.picked.includes(t)) eng.doPuzzleAction({ kind: 'toggle', index: t });
            }
          } else if (arch === 'path_grid') {
            eng.doPuzzleAction({ kind: 'pick', index: p.data.endIdx });
          } else if (arch === 'water_jug') {
            const [c0, c1] = p.data.caps;
            const tgt = p.data.target;
            const q = [{ a: p.data.cur[0], b: p.data.cur[1], ops: [] }];
            const seen = new Set([`${p.data.cur[0]},${p.data.cur[1]}`]);
            let plan = null;
            while (q.length > 0) {
              const st = q.shift();
              if (st.a === tgt || st.b === tgt) { plan = st.ops; break; }
              const nexts = [
                { a: c0, b: st.b, op: { kind: 'fill', index: 0 } },
                { a: st.a, b: c1, op: { kind: 'fill', index: 1 } },
                { a: 0, b: st.b, op: { kind: 'empty', index: 0 } },
                { a: st.a, b: 0, op: { kind: 'empty', index: 1 } },
                { a: st.a - Math.min(st.a, c1 - st.b), b: st.b + Math.min(st.a, c1 - st.b), op: { kind: 'pour', index: 0 } },
                { a: st.a + Math.min(st.b, c0 - st.a), b: st.b - Math.min(st.b, c0 - st.a), op: { kind: 'pour', index: 1 } },
              ];
              for (const nx of nexts) {
                const k = `${nx.a},${nx.b}`;
                if (!seen.has(k)) { seen.add(k); q.push({ a: nx.a, b: nx.b, ops: [...st.ops, nx.op] }); }
              }
            }
            assert(plan !== null && plan.length > 0, `water_jug (${c0},${c1})->${tgt} solvable via BFS`);
            for (const op of plan) eng.doPuzzleAction(op);
          } else if (arch === 'hanoi_tower') {
            const moves = [];
            const solve = (n, src, dst, aux) => {
              if (n <= 0) return;
              solve(n - 1, src, aux, dst);
              moves.push([src, dst]);
              solve(n - 1, aux, dst, src);
            };
            solve(p.data.diskCount, 0, 2, 1);
            for (const [s, d] of moves) {
              eng.doPuzzleAction({ kind: 'peg', index: s });
              eng.doPuzzleAction({ kind: 'peg', index: d });
            }
          } else if (arch === 'one_stroke') {
            for (let k = 1; k < p.data.solution.length; k++) {
              eng.doPuzzleAction({ kind: 'node', index: p.data.solution[k] });
            }
          } else if (arch === 'nonogram') {
            for (let r = 0; r < p.data.size; r++) {
              for (let c = 0; c < p.data.size; c++) {
                if (p.data.solution[r][c] === 1) {
                  eng.doPuzzleAction({ kind: 'cell', index: r * p.data.size + c });
                }
              }
            }
          } else if (arch === 'lights_out') {
            for (const idx of p.data.solution) {
              if (p.status === 'playing') eng.doPuzzleAction({ kind: 'lamp', index: idx });
            }
          } else if (arch === 'sliding_puzzle') {
            for (const tileIdx of p.data.solution) {
              if (p.status === 'playing') eng.doPuzzleAction({ kind: 'slide', index: tileIdx });
            }
          } else if (arch === 'visual_board_pick') {
            eng.doPuzzleAction({ kind: 'pick', index: p.data.answerIdx });
          } else if (arch === 'tally_counter') {
            const diff = p.data.target - (p.data.current || 0);
            if (diff !== 0) eng.doPuzzleAction({ kind: 'delta', value: diff });
            eng.doPuzzleAction({ kind: 'submit' });
          } else if (arch === 'keypad_solve') {
            for (const ch of String(p.data.answerStr)) {
              eng.doPuzzleAction({ kind: 'digit', value: Number(ch) });
            }
            eng.doPuzzleAction({ kind: 'submit' });
          } else if (arch === 'coin_builder') {
            for (const c of p.data.solutionCoins) {
              eng.doPuzzleAction({ kind: 'coin', value: c });
            }
            eng.doPuzzleAction({ kind: 'submit' });
          } else if (arch === 'bubble_pop') {
            for (const idx of p.data.targets) {
              if (p.status === 'playing' && !p.data.popped.includes(idx)) {
                eng.doPuzzleAction({ kind: 'pop', index: idx });
              }
            }
          } else if (arch === 'operator_slots') {
            if (p.data.mode === 'matchstick') {
              for (let s = 0; s < 2; s++) {
                let tries = 0;
                while (p.data.slots[s] !== p.data.solution[s] && tries < 6) {
                  eng.doPuzzleAction({ kind: 'cycle_slot', index: s });
                  tries++;
                }
              }
              eng.doPuzzleAction({ kind: 'submit' });
            } else {
              for (let s = 0; s < 2; s++) {
                eng.doPuzzleAction({ kind: 'select_slot', index: s });
                const opIdx = p.data.palette.indexOf(p.data.solution[s]);
                eng.doPuzzleAction({ kind: 'set_op', index: opIdx });
              }
              eng.doPuzzleAction({ kind: 'submit' });
            }
          } else if (arch === 'memory_spot') {
            if (p.data.mode === 'basket_pick') {
              for (const idx of p.data.targets) {
                if (p.status === 'playing' && !p.data.picked.includes(idx)) {
                  eng.doPuzzleAction({ kind: 'pick', index: idx });
                }
              }
            } else {
              eng.doPuzzleAction({ kind: 'pick', index: p.data.answerIdx });
            }
          } else if (arch === 'spatial_interactive') {
            if (p.data.mode === 'gear_chain') {
              eng.doPuzzleAction({ kind: 'gear', value: p.data.answerDir });
            } else if (p.data.mode === 'polyomino_fill') {
              for (const idx of p.data.targets) {
                if (p.status === 'playing' && !p.data.filled.includes(idx)) {
                  eng.doPuzzleAction({ kind: 'fill', index: idx });
                }
              }
            } else if (p.data.mode === 'fraction_shade') {
              for (let k = 0; k < p.data.targetNum; k++) {
                eng.doPuzzleAction({ kind: 'shade', index: k });
              }
              eng.doPuzzleAction({ kind: 'submit' });
            } else {
              eng.doPuzzleAction({ kind: 'pick', index: p.data.answerIdx });
            }
          } else {
            eng.doPuzzleAction({ kind: 'pick', index: p.data.answerIdx });
          }
        }
        break;
      }
    }
  }
}

console.log('=== 1. 校验 100 种 8–12 岁儿童益智游戏（Lv.1 与 Lv.6 难度梯度 + 随机 + 通关 + 失败） ===');
assert(PUZZLE_CATALOG.length === 100, `Catalog must have 100 games (got ${PUZZLE_CATALOG.length})`);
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
assert(pgEngine.playgroundClearedCount === 100, 'All 100 playground games cleared');
console.log('  [PASS] 全部 100 种儿童益智游戏（Lv.1 & Lv.6 难度梯度 + 通关 + 超时/失误失败）100% 通过！');

console.log('\n=== 2. 校验全 30 季 · 300 话主线推理（100%全员口供 + 干扰项扣分 + 双维得分 + 逐关解锁） ===');
assert(SEASONS.length === 30 && EPISODES.length === 300, `Expected 30 seasons / 300 episodes (got ${SEASONS.length}/${EPISODES.length})`);

const storyEng = new GameEngine(888888);
assert(!storyEng.startEpisode(storyEng.unlockedMaxEp), `EP${storyEng.unlockedMaxEp + 1} locked initially`);
{
  const savedMax = storyEng.unlockedMaxEp;
  storyEng.unlockedMaxEp = 1;
  assert(!storyEng.startEpisode(1), 'EP02 locked when sequential mode active');
  storyEng.unlockedMaxEp = savedMax;
}

for (let idx = 0; idx < EPISODES.length; idx++) {
  assert(storyEng.startEpisode(idx), `EP${idx + 1} unlocked & started`);
  const ep = storyEng.ep;
  // Universal Alibi Rule: culprit MUST be among testimonies!
  assert(ep.testimonies.some((t) => t.npcKey === ep.culpritId), `EP${ep.id}: culprit ${ep.culpritName} MUST be interviewed`);
  const tKeys = new Set(ep.testimonies.map((t) => t.npcKey));
  assert(ep.suspects.every((s) => tKeys.has(s.id)), `EP${ep.id}: 100% suspects have testimonies`);
  assert(!storyEng.enterInvestigation(), `EP${ep.id}: cannot enter investigation before interviewing all suspects`);

  for (const t of ep.testimonies) {
    storyEng.talkToNpc(t.npcKey, t.speaker);
    if (t.followUp) storyEng.talkToNpc(t.npcKey, t.speaker);
  }
  assert(storyEng.enterInvestigation(), `EP${ep.id}: enters investigation after all ${ep.testimonies.length} witnesses interviewed`);

  // Zero-spoiler neutral investigation check on EP07: distractor has no -5 score leak and no '干扰' text spoiler
  if (ep.id === 7) {
    const dist = ep.clues.find((c) => c.isDistractor);
    const before = storyEng.deductionScore;
    const dr = storyEng.tapInvestigation(dist.hitboxes[0].rx, dist.hitboxes[0].ry);
    assert(
      dr.status === 'distractor' && storyEng.deductionScore === before && !storyEng.toastText.includes('干扰'),
      'EP07 distractor stays zero-spoiler neutral (no -5 leak, no 干扰 text)'
    );
  }

  // Collect all true clues
  assert(!storyEng.enterDeduction(), `EP${ep.id}: blocks deduction before true clues found`);
  for (const c of ep.clues.filter((x) => !x.isDistractor)) {
    const r = storyEng.tapInvestigation(c.hitboxes[0].rx, c.hitboxes[0].ry);
    assert(r.status === 'found', `EP${ep.id}: true clue ${c.id} found`);
  }
  assert(storyEng.enterDeduction(), `EP${ep.id}: enters deduction`);
  if (storyEng.hasEliminationBoard) {
    for (const step of storyEng.getEliminationSteps()) {
      assert(storyEng.submitElimination(step.targetSuspectId).ok, `EP${ep.id}: elimination step ${step.targetSuspectId} ok`);
    }
    assert(storyEng.deductionSolved, `EP${ep.id}: elimination board solved`);
  } else {
    const okDed = ep.deduction.options.find((o) => o.ok);
    assert(storyEng.submitDeduction(okDed.id).ok, `EP${ep.id}: deduction solved`);
  }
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

assert(storyEng.completedCount === 300 && storyEng.unlockedMaxEp === 300, 'All 300 episodes completed & unlocked');

// Verify MissionArchetypes across EP61..EP300 + Large-Scene Town Explorer scan
const archSet = new Set(EPISODES.filter((e) => e.missionArchetype).map((e) => e.missionArchetype));
assert(archSet.size === 7, `Expected 7 distinct missionArchetypes in extended episodes (got ${archSet.size})`);
storyEng.startEpisode(61, true);
assert(storyEng.toggleTownMap(true) === true, 'townMapOpen toggles on');
const districts = storyEng.getTownDistricts();
const targetDists = districts.filter((d) => d.hasTarget);
assert(targetDists.length === 2, 'Each episode exposes 2 town hunt targets');
const scoreBeforeScan = storyEng.deductionScore;
for (const d of targetDists) {
  const sr = storyEng.scanTownLandmark(d.id);
  assert(sr.found && sr.isNew, `scanTownLandmark finds ${d.id}`);
}
assert(storyEng.townTargetsFound.length === 2 && storyEng.deductionScore === scoreBeforeScan + 10, 'Town hunt grants +5 per target');

console.log('\n=== 3. 校验 P0 + P1 经济闭环（初始40币 + 得分不直接变币 + 星级发币差额 + 4大道具 + 跨季券 + 商店装扮 + 段位/宝箱奖励） ===');
const econEng = new GameEngine(20261220);
assert(econEng.coins === 40, `Initial coins must be 40 (got ${econEng.coins})`);
assert(econEng.totalStars === 0 && econEng.getCurrentRank().id === 'rank_novice', 'Initial rank is rank_novice at 0 stars');

// Start EP01 and verify raw deductionScore does NOT auto-mint coins
assert(econEng.startEpisode(0), 'EP01 starts');
const c0 = econEng.coins;
for (const t of econEng.ep.testimonies) {
  econEng.talkToNpc(t.npcKey, t.speaker);
  if (t.followUp) econEng.talkToNpc(t.npcKey, t.speaker);
}
assert(econEng.deductionScore > 0 && econEng.coins === c0, `Raw deductionScore must NOT add coins (coins=${econEng.coins}, expected ${c0})`);

// Paid Red Pen on town_explore (-25 coins, no score penalty)
econEng.goTo('town_explore');
const scoreBeforeRedPen = econEng.deductionScore;
const rpRes = econEng.useRedPen();
assert(rpRes.ok && econEng.coins === c0 - 25 && econEng.deductionScore === scoreBeforeRedPen, 'Red Pen costs 25 coins with zero deductionScore penalty');

// Enter investigation & test insufficient coins for hint (only 15 left < 20)
assert(econEng.enterInvestigation(), 'EP01 enters investigation');
assert(econEng.requestHint() === null && econEng.coins === 15, 'Hint blocked when coins < 20');

// Grant coins to test Hint (20c, no score penalty), Puzzle Boost (30c), and Story Reroll (15c)
econEng.coins = 100;
const scoreBeforeHint = econEng.deductionScore;
const hintId = econEng.requestHint();
assert(hintId !== null && econEng.coins === 80 && econEng.deductionScore === scoreBeforeHint, 'Hint costs 20 coins with zero score penalty');
// 2 paid tools used in EP01 -> estimated stars capped at 2★
assert(econEng.getEstimatedStars() === 2, `Using >1 paid tool caps stars at 2★ (got ${econEng.getEstimatedStars()})`);

// Finish EP01 -> should award 2★ = 50 coins
for (const c of econEng.ep.clues.filter((x) => !x.isDistractor)) {
  econEng.tapInvestigation(c.hitboxes[0].rx, c.hitboxes[0].ry);
}
assert(econEng.enterDeduction(), 'EP01 enters deduction');
for (const step of econEng.getEliminationSteps()) {
  assert(econEng.submitElimination(step.targetSuspectId).ok, 'EP01 elimination step ok');
}
assert(econEng.enterSuspectLineup(), 'EP01 enters suspect lineup');
assert(econEng.pickSuspect(econEng.ep.suspects.find((s) => s.isCulprit)), 'EP01 culprit locked');
for (let r = 0; r < econEng.ep.contraRounds.length; r++) {
  econEng.submitEvidence(econEng.ep.contraRounds[r].evidences.find((e) => e.ok).clueId);
  econEng.nextContradictionOrMaze();
}
// Test Story Reroll (-15c) and Puzzle Boost (-30c)
const beforeRerollCoins = econEng.coins;
const rerolled = econEng.rerollStoryPuzzle(999);
assert(rerolled !== null && econEng.coins === beforeRerollCoins - 15, 'Story reroll costs 15 coins');
const beforeBoostCoins = econEng.coins;
const timeBefore = econEng.activePuzzle.timeLeft;
const maxErrBefore = econEng.activePuzzle.maxMistakes;
const boostRes = econEng.usePuzzleBoost();
assert(boostRes.ok && econEng.coins === beforeBoostCoins - 30, 'Puzzle boost costs 30 coins');
assert(
  econEng.activePuzzle.meta.timeLimitSec > 0
    ? econEng.activePuzzle.timeLeft >= timeBefore + 14.9
    : econEng.activePuzzle.maxMistakes === maxErrBefore + 1,
  'Puzzle boost adds +15s or +1 mistake tolerance'
);
assert(!econEng.usePuzzleBoost().ok, 'Puzzle boost cannot be used twice in same run');

const coinsBeforeWin = econEng.coins;
playPuzzleToWin(econEng);
assert(econEng.outcome === 'win' && econEng.bestStarsByEp[1] === 2, `EP01 capped at 2★ after paid tools (got ${econEng.bestStarsByEp[1]})`);
assert(econEng.lastReward.baseCoins === 50 && econEng.coins === coinsBeforeWin + 50, `2★ clear pays 50 coins (got ${econEng.lastReward.baseCoins})`);

// Replay EP01 cleanly with 0 paid tools -> upgrade 2★ -> 3★ pays ONLY delta (+30 coins)
assert(econEng.startEpisode(0), 'EP01 replay starts');
for (const t of econEng.ep.testimonies) {
  econEng.talkToNpc(t.npcKey, t.speaker);
  if (t.followUp) econEng.talkToNpc(t.npcKey, t.speaker);
}
econEng.enterInvestigation();
for (const c of econEng.ep.clues.filter((x) => !x.isDistractor)) {
  econEng.tapInvestigation(c.hitboxes[0].rx, c.hitboxes[0].ry);
}
econEng.enterDeduction();
for (const step of econEng.getEliminationSteps()) econEng.submitElimination(step.targetSuspectId);
econEng.enterSuspectLineup();
econEng.pickSuspect(econEng.ep.suspects.find((s) => s.isCulprit));
for (let r = 0; r < econEng.ep.contraRounds.length; r++) {
  econEng.submitEvidence(econEng.ep.contraRounds[r].evidences.find((e) => e.ok).clueId);
  econEng.nextContradictionOrMaze();
}
const coinsBeforeUpgrade = econEng.coins;
playPuzzleToWin(econEng);
assert(econEng.bestStarsByEp[1] === 3 && econEng.lastReward.baseCoins === 30 && econEng.coins === coinsBeforeUpgrade + 30, 'Upgrading 2★->3★ pays exact 30-coin delta');

// Playground first clear (+25c) + daily random blind box (+30c)
const cBeforePg = econEng.coins;
econEng.startRandomPlaygroundPuzzle(4242);
playPuzzleToWin(econEng);
assert(econEng.lastReward.baseCoins === 25 && econEng.lastReward.dailyRandomCoins === 30 && econEng.coins === cBeforePg + 55, 'Daily random playground first clear pays 25+30=55 coins');

// Season Pass early unlock (-200c)
econEng.coins = 500;
assert(!econEng.isEpisodeUnlocked(21), 'Season 3 EP21 initially locked');
const passRes = econEng.unlockSeasonEarly(3);
assert(passRes.ok && econEng.isEpisodeUnlocked(21) && econEng.coins === 300, 'Season pass unlocks Season 3 EP21 for 200 coins');

// Detective Shop buy/equip/toggle
econEng.coins = 1000;
const buyMag = econEng.buyOrEquipShopItem('mag_starlight');
assert(buyMag.ok && buyMag.action === 'bought' && econEng.equippedMagnifier === 'mag_starlight' && econEng.coins === 880, 'Bought & equipped mag_starlight');
const buyAcc = econEng.buyOrEquipShopItem('acc_goggles');
assert(buyAcc.ok && econEng.equippedAccessory === 'acc_goggles' && econEng.coins === 730, 'Bought & equipped acc_goggles');
const buyDecor = econEng.buyOrEquipShopItem('decor_trophy');
assert(buyDecor.ok && econEng.placedDecorIds.includes('decor_trophy') && econEng.coins === 550, 'Bought & placed decor_trophy');
const toggleOff = econEng.buyOrEquipShopItem('decor_trophy');
assert(toggleOff.ok && toggleOff.action === 'toggled_off' && !econEng.placedDecorIds.includes('decor_trophy'), 'Decor toggles off');
const toggleOn = econEng.buyOrEquipShopItem('decor_trophy');
assert(toggleOn.ok && toggleOn.action === 'toggled_on' && econEng.placedDecorIds.includes('decor_trophy'), 'Decor toggles back on');

// Verify Season Clear Chest (+150c) & Rank-up Milestone Bonuses in full 300-ep run
assert(storyEng.claimedSeasonChests[1] === true && storyEng.claimedSeasonChests[30] === true, 'All season clear chests claimed in 300-ep run');
assert(storyEng.totalStars >= 400 && storyEng.getCurrentRank().id === 'rank_legend', `300-ep run reaches rank_legend (totalStars=${storyEng.totalStars})`);
assert(storyEng.claimedRankIds['rank_patrol'] && storyEng.claimedRankIds['rank_legend'], 'All rank-up milestone bonuses claimed');
console.log('  [PASS] 经济闭环全部断言通过（40初始币 / 得分脱钩 / 星级差额 / 4道具 / 跨季券 / 商店装扮 / 段位晋升 / 赛季宝箱）！');

console.log('\n=== 4. 校验特别番外篇（12篇金币专属解锁 + 全8步完整通关 + 星级差额返币 + 不污染主线进度） ===');
assert(BONUS_EPISODES.length === 12, `Expected 12 bonus episodes (got ${BONUS_EPISODES.length})`);
const bonusEng = new GameEngine(20261221);
assert(bonusEng.bonusUnlockedCount === 0 && bonusEng.bonusClearedCount === 0, 'Initially 0 bonus episodes unlocked/cleared');
assert(!bonusEng.startBonusEpisode(1001), 'Locked bonus episode 1001 cannot start without purchase');
assert(!bonusEng.buyBonusEpisode(1001).ok, 'Insufficient coins (40 < 120) blocks buying bonus 1001');

// Grant sufficient coins to buy & clear all 12 bonus episodes
bonusEng.coins = 3000;
for (const b of BONUS_EPISODES) {
  assert(b.testimonies.some((t) => t.npcKey === b.culpritId), `Bonus ${b.id}: culprit ${b.culpritName} has testimony`);
  const tSet = new Set(b.testimonies.map((t) => t.npcKey));
  assert(b.suspects.every((s) => tSet.has(s.id)), `Bonus ${b.id}: 100% suspects covered by testimonies`);
  for (const cl of b.clues) {
    const hb = cl.hitboxes[0];
    assert(hb.rx >= 0.20 && hb.rx <= 0.78 && hb.ry >= 0.70 && hb.ry <= 0.85, `Bonus ${b.id} clue ${cl.id} hitbox grounded (${hb.rx},${hb.ry})`);
  }
  const beforeBuy = bonusEng.coins;
  const buyRes = bonusEng.buyBonusEpisode(b.id);
  assert(buyRes.ok && bonusEng.isBonusEpisodeUnlocked(b.id) && bonusEng.coins === beforeBuy - b.unlockCost, `Bought bonus ${b.id} for ${b.unlockCost} coins`);
  assert(!bonusEng.buyBonusEpisode(b.id).ok, `Duplicate purchase of bonus ${b.id} rejected`);
  assert(bonusEng.startBonusEpisode(b.id), `Started bonus ${b.id}`);
  assert(bonusEng.activeBonusEp && bonusEng.activeBonusEp.id === b.id && bonusEng.ep.id === b.id, `activeBonusEp bound to ${b.id}`);

  for (const t of b.testimonies) {
    bonusEng.talkToNpc(t.npcKey, t.speaker);
    if (t.followUp) bonusEng.talkToNpc(t.npcKey, t.speaker);
  }
  assert(bonusEng.enterInvestigation(), `Bonus ${b.id}: enters investigation`);
  for (const c of b.clues.filter((x) => !x.isDistractor)) {
    const r = bonusEng.tapInvestigation(c.hitboxes[0].rx, c.hitboxes[0].ry);
    assert(r.status === 'found', `Bonus ${b.id}: found clue ${c.id}`);
  }
  assert(bonusEng.enterDeduction(), `Bonus ${b.id}: enters deduction`);
  const okDed = b.deduction.options.find((o) => o.ok);
  assert(bonusEng.submitDeduction(okDed.id).ok, `Bonus ${b.id}: deduction solved`);
  assert(bonusEng.enterSuspectLineup(), `Bonus ${b.id}: enters suspect lineup`);
  assert(bonusEng.pickSuspect(b.suspects.find((s) => s.isCulprit)), `Bonus ${b.id}: culprit locked`);
  for (let r = 0; r < b.contraRounds.length; r++) {
    assert(bonusEng.submitEvidence(b.contraRounds[r].evidences.find((e) => e.ok).clueId), `Bonus ${b.id}: contra round ${r + 1} ok`);
    bonusEng.nextContradictionOrMaze();
  }
  assert(bonusEng.screen === 'maze', `Bonus ${b.id}: reached Stage 8 puzzle ${b.puzzleType}`);
  const coinsBeforeBonusWin = bonusEng.coins;
  playPuzzleToWin(bonusEng);
  assert(bonusEng.outcome === 'win' && bonusEng.screen === 'result', `Bonus ${b.id} WON`);
  assert(bonusEng.bestStarsByBonusId[b.id] === 3 && bonusEng.lastReward.baseCoins === 100, `Bonus ${b.id} 3★ refunds 100 coins`);
  assert(bonusEng.coins >= coinsBeforeBonusWin + 100, `Bonus ${b.id} coins credited`);
}
assert(bonusEng.bonusUnlockedCount === 12 && bonusEng.bonusClearedCount === 12, 'All 12 bonus episodes unlocked & cleared');
assert(bonusEng.totalStars === 36, `12 3★ bonus clears yield 36 totalStars (got ${bonusEng.totalStars})`);
assert(bonusEng.completedCount === 0 && bonusEng.unlockedMaxEp === 6, 'Bonus clears must NOT mutate main-story completedCount or unlockedMaxEp');

// Test star-delta refund on bonus episode (2★ = 65 coins, then 3★ replay = +35 delta)
const deltaEng = new GameEngine(20261222);
deltaEng.coins = 500;
assert(deltaEng.buyBonusEpisode(1001).ok && deltaEng.startBonusEpisode(1001), 'deltaEng starts bonus 1001');
deltaEng.paidToolsUsedInEp = 2; // caps at 2★
const b1 = BONUS_EPISODES[0];
for (const t of b1.testimonies) {
  deltaEng.talkToNpc(t.npcKey, t.speaker);
  if (t.followUp) deltaEng.talkToNpc(t.npcKey, t.speaker);
}
deltaEng.enterInvestigation();
for (const c of b1.clues.filter((x) => !x.isDistractor)) deltaEng.tapInvestigation(c.hitboxes[0].rx, c.hitboxes[0].ry);
deltaEng.enterDeduction();
deltaEng.submitDeduction(b1.deduction.options.find((o) => o.ok).id);
deltaEng.enterSuspectLineup();
deltaEng.pickSuspect(b1.suspects.find((s) => s.isCulprit));
for (let r = 0; r < b1.contraRounds.length; r++) {
  deltaEng.submitEvidence(b1.contraRounds[r].evidences.find((e) => e.ok).clueId);
  deltaEng.nextContradictionOrMaze();
}
playPuzzleToWin(deltaEng);
assert(deltaEng.bestStarsByBonusId[1001] === 2 && deltaEng.lastReward.baseCoins === 65, `Bonus 2★ pays 65 coins (got ${deltaEng.lastReward.baseCoins})`);
assert(deltaEng.startBonusEpisode(1001), 'deltaEng replays bonus 1001 cleanly');
for (const t of b1.testimonies) {
  deltaEng.talkToNpc(t.npcKey, t.speaker);
  if (t.followUp) deltaEng.talkToNpc(t.npcKey, t.speaker);
}
deltaEng.enterInvestigation();
for (const c of b1.clues.filter((x) => !x.isDistractor)) deltaEng.tapInvestigation(c.hitboxes[0].rx, c.hitboxes[0].ry);
deltaEng.enterDeduction();
deltaEng.submitDeduction(b1.deduction.options.find((o) => o.ok).id);
deltaEng.enterSuspectLineup();
deltaEng.pickSuspect(b1.suspects.find((s) => s.isCulprit));
for (let r = 0; r < b1.contraRounds.length; r++) {
  deltaEng.submitEvidence(b1.contraRounds[r].evidences.find((e) => e.ok).clueId);
  deltaEng.nextContradictionOrMaze();
}
playPuzzleToWin(deltaEng);
assert(deltaEng.bestStarsByBonusId[1001] === 3 && deltaEng.lastReward.baseCoins === 35, `Bonus 2★->3★ pays exact 35-coin delta (got ${deltaEng.lastReward.baseCoins})`);
console.log('  [PASS] 全部 12 篇特别番外篇（金币专属解锁 / 全8步通关 / 3★返100币与差额补发 / 主线零污染）100% 通过！');


console.log('\n=== 5. 校验 5 大体验重构（零剧透中立勘查 / 红线详情仅入笔记本 / 侦探每步推理与对峙解析） ===');
const uxEng = new GameEngine(20261223);
uxEng.coins = 200;
// 5.1 Neutral investigation active across EP01, EP07, EP60, Bonus 1001
assert(uxEng.startEpisode(0) && uxEng.isNeutralInvestigation === true, 'EP01 isNeutralInvestigation=true');
assert(uxEng.startEpisode(6, true) && uxEng.isNeutralInvestigation === true, 'EP07 isNeutralInvestigation=true');
assert(uxEng.startEpisode(59, true) && uxEng.isNeutralInvestigation === true, 'EP60 isNeutralInvestigation=true');
assert(uxEng.buyBonusEpisode(1001).ok && uxEng.startBonusEpisode(1001) && uxEng.isNeutralInvestigation === true, 'Bonus 1001 isNeutralInvestigation=true');

// 5.2 Red pen writes detail into redPenNotes ONLY, toast directs to Notebook
assert(uxEng.startEpisode(0), 'uxEng restarts EP01');
uxEng.goTo('town_explore');
const uxRp = uxEng.useRedPen();
assert(uxRp.ok && uxEng.redPenNotes.length === 1 && Boolean(uxEng.redPenTargetNpcKey), 'Red pen records redPenNotes & redPenTargetNpcKey');
assert(uxEng.toastText.includes('笔记') && !uxEng.toastText.includes(uxEng.redPenNotes[0].text), 'Red pen toast directs to Notebook without dumping hint text on stage');

// 5.3 Detective explanations populated on deduction, wrong/right lineup, and wrong/right contradiction
for (const t of uxEng.ep.testimonies) {
  uxEng.talkToNpc(t.npcKey, t.speaker);
  if (t.followUp) uxEng.talkToNpc(t.npcKey, t.speaker);
}
uxEng.enterInvestigation();
for (const c of uxEng.ep.clues.filter((x) => !x.isDistractor)) {
  uxEng.tapInvestigation(c.hitboxes[0].rx, c.hitboxes[0].ry);
}
uxEng.enterDeduction();
const firstElim = uxEng.getEliminationSteps()[0];
uxEng.submitElimination(firstElim.targetSuspectId);
assert(uxEng.lastDeductionExplain.length > 10, 'Elimination step populates lastDeductionExplain');
for (const step of uxEng.getEliminationSteps().slice(1)) uxEng.submitElimination(step.targetSuspectId);
uxEng.enterSuspectLineup();
const innocent = uxEng.ep.suspects.find((s) => !s.isCulprit);
assert(!uxEng.pickSuspect(innocent) && uxEng.lastLineupExplain.length > 10, 'Wrong suspect pick populates detective lastLineupExplain');
const realCulprit = uxEng.ep.suspects.find((s) => s.isCulprit);
assert(uxEng.pickSuspect(realCulprit) && uxEng.lastLineupExplain.includes(realCulprit.name), 'Correct suspect pick populates detective accusation rationale');

const round0 = uxEng.ep.contraRounds[0];
const wrongEv = round0.evidences.find((e) => !e.ok);
const rightEv = round0.evidences.find((e) => e.ok);
assert(!uxEng.submitEvidence(wrongEv.clueId) && uxEng.lastContraExplain.length > 10, 'Wrong evidence populates detective lastContraExplain');
assert(uxEng.submitEvidence(rightEv.clueId) && uxEng.lastContraExplain.includes(rightEv.label), 'Right evidence populates detective rebuttal lastContraExplain');
assert(uxEng.getClueNote(rightEv.clueId).length > 5, 'getClueNote returns full recorded observation');
console.log('  [PASS] 5 大体验重构断言全部通过（全集零剧透 / 红线归笔记本 / 侦探全流程逻辑解析）！');

console.log('\n=== 6. 校验方案 A 零后端可扩展语音架构（共享池 / 内容哈希去重 / 防剧透清洗 / 路径规范） ===');
assert(SHARED_VOICE_KEYS.length === 14, `Expected 14 shared voice keys (got ${SHARED_VOICE_KEYS.length})`);
for (const k of SHARED_VOICE_KEYS) {
  const entry = SHARED_VOICE_POOL[k];
  assert(Boolean(entry && entry.role && entry.text && entry.text.length >= 4), `Shared voice ${k} has valid role and text`);
  assert(buildSharedVoicePath(k) === `audio/voice/shared/${k}.mp3`, `Shared voice path format valid for ${k}`);
}
const normClean = normalizeVoiceText('干扰项！这是一条现场发现🔎');
assert(!normClean.includes('干扰') && !normClean.includes('🔎') && normClean.includes('现场发现'), `normalizeVoiceText strips spoiler & emoji (got: ${normClean})`);
const hPupu1 = hashVoiceText('pupu', '呼噜宝发现了一条重要线索！');
const hPupu2 = hashVoiceText('pupu', '  呼噜宝发现了一条重要线索！🔎  ');
const hSuspect = hashVoiceText('suspect', '呼噜宝发现了一条重要线索！');
assert(/^[0-9a-f]{12}$/.test(hPupu1), `hashVoiceText returns 12-char hex (got ${hPupu1})`);
assert(hPupu1 === hPupu2, 'hashVoiceText is deterministic after normalization');
assert(hPupu1 !== hSuspect, 'hashVoiceText separates different speaker roles');
assert(/^audio\/voice\/h\/pupu_[0-9a-f]{12}\.mp3$/.test(buildHashedVoicePath('pupu', '测试台词')), 'buildHashedVoicePath matches audio/voice/h/<role>_<hash>.mp3');
assert(buildLegacyVoicePath('ep01_title') === 'audio/voice/ep01_title.mp3', 'buildLegacyVoicePath preserves legacy EP01-EP60 path');
console.log('  [PASS] 方案 A 语音架构断言全部通过（14 条共享语音池 / 12位稳定哈希 / 去剧透清洗 / 兼容旧路径）！');

console.log(`\n=== 全量测试 100% 通过！共执行 ${totalAsserts} 项断言，0 失败（300/300 话主线 + 12/12 特别番外 + 100/100 脑力益智 + P0/P1 经济闭环 + 5 大体验重构 + 方案 A 语音架构） ===`);
