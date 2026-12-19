import { registerHooks } from 'node:module';
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('./') && !specifier.endsWith('.ts') && !specifier.endsWith('.js')) {
      return nextResolve(specifier + '.ts', context);
    }
    return nextResolve(specifier, context);
  },
});
const { EPISODES } = await import('../assets/scripts/core/EpisodeData.ts');
const { GameEngine, SCORE_RULES } = await import('../assets/scripts/core/GameEngine.ts');


let passed = 0;
let failed = 0;

function assert(cond, msg) {
  if (cond) {
    passed += 1;
  } else {
    failed += 1;
    console.error(`  [FAIL] ${msg}`);
  }
}

function solveMazeBFS(maze, start, target, allowGate) {
  const q = [[start.x, start.y, []]];
  const seen = new Set([`${start.x},${start.y}`]);
  const dirs = [
    [0, -1],
    [0, 1],
    [-1, 0],
    [1, 0],
  ];
  while (q.length > 0) {
    const [x, y, path] = q.shift();
    if (x === target.x && y === target.y) return path;
    for (const [dx, dy] of dirs) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= maze.width || ny >= maze.height) continue;
      if (maze.grid[ny][nx] === '#') continue;
      if (!allowGate && nx === maze.gatePos.x && ny === maze.gatePos.y) continue;
      const key = `${nx},${ny}`;
      if (seen.has(key)) continue;
      seen.add(key);
      q.push([nx, ny, [...path, [dx, dy]]]);
    }
  }
  return null;
}

console.log(`=== 启动全 6 话 8 阶段防跳过 + 实时加扣分端到端自动试玩 (${EPISODES.length} 话) ===`);
const engine = new GameEngine();
assert(EPISODES.length === 6, 'EPISODES length === 6');

for (let epIdx = 0; epIdx < EPISODES.length; epIdx++) {
  const ep = EPISODES[epIdx];
  engine.startEpisode(epIdx);
  assert(engine.screen === 'office', `EP${ep.id}: starts at office`);
  assert(engine.detectiveScore === 0, `EP${ep.id}: detectiveScore resets to 0`);

  // 1. Story intro
  engine.goTo('story');
  assert(engine.screen === 'story', `EP${ep.id}: entered story`);
  let guard = 0;
  while (engine.screen === 'story' && guard++ < 20) {
    engine.advanceStory();
  }
  assert(engine.screen === 'town_explore', `EP${ep.id}: reached town_explore`);

  // 2. Anti-skip gate: cannot enter investigation/deduction/suspect before all 3 witnesses
  assert(engine.canEnterInvestigation() === false, `EP${ep.id}: cannot enter investigation at 0/3 witnesses`);
  assert(engine.enterInvestigation() === false, `EP${ep.id}: enterInvestigation blocked at 0/3`);
  assert(engine.goTo('bakery_photo') === false, `EP${ep.id}: goTo(bakery_photo) blocked at 0/3`);
  assert(engine.goTo('deduction') === false, `EP${ep.id}: goTo(deduction) blocked at 0/3`);
  assert(engine.goTo('suspect_lineup') === false, `EP${ep.id}: goTo(suspect_lineup) blocked at 0/3`);

  // Notebook toggle
  engine.toggleNotebook(true);
  assert(engine.notebookOpen === true, `EP${ep.id}: notebook opens`);
  engine.toggleNotebook(false);
  assert(engine.notebookOpen === false, `EP${ep.id}: notebook closes`);

  // Interview witnesses one by one; verify gate stays locked until 3/3 & score +10 each
  for (let i = 0; i < ep.testimonies.length; i++) {
    const t = ep.testimonies[i];
    const before = engine.detectiveScore;
    engine.talkToNpc(t.npcKey, t.npcName);
    assert(engine.detectiveScore === before + SCORE_RULES.TESTIMONY_GAIN, `EP${ep.id}: witness ${i + 1} adds +${SCORE_RULES.TESTIMONY_GAIN} score`);
    if (i < ep.testimonies.length - 1) {
      assert(engine.enterInvestigation() === false, `EP${ep.id}: enterInvestigation still blocked at ${i + 1}/3 witnesses`);
    }
  }
  assert(engine.testimonyCount === 3, `EP${ep.id}: 3/3 testimonies collected`);
  assert(engine.canEnterInvestigation() === true, `EP${ep.id}: investigation unlocked at 3/3`);
  assert(engine.enterInvestigation() === true && engine.screen === 'bakery_photo', `EP${ep.id}: entered bakery_photo`);

  // 3. Crime scene investigation: test miss penalty (-5), hint penalty (-15), anti-skip gate, and +20 per clue
  const scoreBeforeMiss = engine.detectiveScore;
  const missRes = engine.tapInvestigation(0.01, 0.01);
  assert(missRes.status === 'miss', `EP${ep.id}: corner tap is miss`);
  assert(engine.detectiveScore === Math.max(0, scoreBeforeMiss + SCORE_RULES.CLUE_MISS_PENALTY), `EP${ep.id}: miss deducts ${SCORE_RULES.CLUE_MISS_PENALTY}`);

  const scoreBeforeHint = engine.detectiveScore;
  const hintId = engine.requestHint();
  assert(hintId !== null, `EP${ep.id}: hint returns clueId`);
  assert(engine.detectiveScore === Math.max(0, scoreBeforeHint + SCORE_RULES.HINT_PENALTY), `EP${ep.id}: hint deducts ${SCORE_RULES.HINT_PENALTY}`);

  for (let i = 0; i < ep.clues.length; i++) {
    const clue = ep.clues[i];
    const scoreBefore = engine.detectiveScore;
    const hb = clue.hitboxes[0];
    const r = engine.tapInvestigation(hb.rx, hb.ry);
    assert(r.status === 'found' && r.clueId === clue.id, `EP${ep.id}: found clue ${clue.id}`);
    assert(engine.detectiveScore === scoreBefore + SCORE_RULES.CLUE_FOUND_GAIN, `EP${ep.id}: clue adds +${SCORE_RULES.CLUE_FOUND_GAIN}`);

    // Repeat tap does not penalize or double-add
    const r2 = engine.tapInvestigation(hb.rx, hb.ry);
    assert(r2.status === 'already_found' && engine.detectiveScore === scoreBefore + SCORE_RULES.CLUE_FOUND_GAIN, `EP${ep.id}: repeat tap neutral`);

    if (i < ep.clues.length - 1) {
      assert(engine.enterDeduction() === false, `EP${ep.id}: enterDeduction blocked at ${i + 1}/3 clues`);
      assert(engine.goTo('suspect_lineup') === false, `EP${ep.id}: goTo(suspect_lineup) blocked at ${i + 1}/3 clues`);
    }
  }
  assert(engine.foundCount === 3, `EP${ep.id}: 3/3 clues found`);
  assert(engine.goTo('suspect_lineup') === false, `EP${ep.id}: suspect_lineup still blocked before deduction`);
  assert(engine.enterDeduction() === true && engine.screen === 'deduction', `EP${ep.id}: entered deduction`);

  // 4. Logic Deduction stage: wrong (-15) & right (+25), anti-skip before solved
  assert(ep.deduction.options.length === 3, `EP${ep.id}: deduction has 3 options`);
  const wrongDed = ep.deduction.options.find((o) => !o.ok);
  const rightDed = ep.deduction.options.find((o) => o.ok);
  assert(!!wrongDed && !!rightDed, `EP${ep.id}: deduction has wrong & right options`);

  const scBeforeWrongDed = engine.detectiveScore;
  const wdRes = engine.submitDeduction(wrongDed.id);
  assert(wdRes.ok === false, `EP${ep.id}: wrong deduction rejected`);
  assert(engine.detectiveScore === Math.max(0, scBeforeWrongDed + SCORE_RULES.DEDUCTION_WRONG_PENALTY), `EP${ep.id}: wrong deduction deducts ${SCORE_RULES.DEDUCTION_WRONG_PENALTY}`);
  assert(engine.enterSuspectLineup() === false, `EP${ep.id}: suspect_lineup blocked after wrong deduction`);

  const scBeforeRightDed = engine.detectiveScore;
  const rdRes = engine.submitDeduction(rightDed.id);
  assert(rdRes.ok === true, `EP${ep.id}: right deduction accepted`);
  assert(engine.detectiveScore === scBeforeRightDed + SCORE_RULES.DEDUCTION_GAIN, `EP${ep.id}: right deduction adds +${SCORE_RULES.DEDUCTION_GAIN}`);
  assert(engine.enterSuspectLineup() === true && engine.screen === 'suspect_lineup', `EP${ep.id}: entered suspect_lineup`);

  // 5. Suspect lineup: wrong (-20), contradiction blocked before culprit picked, right (+30)
  assert(engine.goTo('contradiction') === false, `EP${ep.id}: contradiction blocked before culprit picked`);
  const wrongSus = ep.suspects.find((s) => !s.isCulprit);
  const rightSus = ep.suspects.find((s) => s.isCulprit);
  const scBeforeWrongSus = engine.detectiveScore;
  assert(engine.pickSuspect(wrongSus) === false, `EP${ep.id}: wrong suspect rejected`);
  assert(engine.detectiveScore === Math.max(0, scBeforeWrongSus + SCORE_RULES.SUSPECT_WRONG_PENALTY), `EP${ep.id}: wrong suspect deducts ${SCORE_RULES.SUSPECT_WRONG_PENALTY}`);

  const scBeforeRightSus = engine.detectiveScore;
  assert(engine.pickSuspect(rightSus) === true && engine.screen === 'contradiction', `EP${ep.id}: right suspect accepted -> contradiction`);
  assert(engine.detectiveScore === scBeforeRightSus + SCORE_RULES.SUSPECT_RIGHT_GAIN, `EP${ep.id}: right suspect adds +${SCORE_RULES.SUSPECT_RIGHT_GAIN}`);

  // 6. Contradiction rounds: wrong (-15), right (+25)
  for (let rIdx = 0; rIdx < ep.contraRounds.length; rIdx++) {
    const round = ep.contraRounds[rIdx];
    const wrongEv = round.evidences.find((e) => !e.ok);
    const rightEv = round.evidences.find((e) => e.ok);

    const scBeforeWrongEv = engine.detectiveScore;
    assert(engine.submitEvidence(wrongEv.clueId) === false, `EP${ep.id} R${rIdx + 1}: wrong evidence rejected`);
    assert(engine.detectiveScore === Math.max(0, scBeforeWrongEv + SCORE_RULES.CONTRA_WRONG_PENALTY), `EP${ep.id} R${rIdx + 1}: wrong evidence deducts ${SCORE_RULES.CONTRA_WRONG_PENALTY}`);

    const scBeforeRightEv = engine.detectiveScore;
    assert(engine.submitEvidence(rightEv.clueId) === true, `EP${ep.id} R${rIdx + 1}: right evidence accepted`);
    assert(engine.detectiveScore === scBeforeRightEv + SCORE_RULES.CONTRA_RIGHT_GAIN, `EP${ep.id} R${rIdx + 1}: right evidence adds +${SCORE_RULES.CONTRA_RIGHT_GAIN}`);

    engine.nextContradictionOrMaze();
    if (rIdx < ep.contraRounds.length - 1) {
      assert(engine.screen === 'contradiction' && engine.contraRound === rIdx + 1, `EP${ep.id}: advanced to R${rIdx + 2}`);
    } else {
      assert(engine.screen === 'maze', `EP${ep.id}: entered maze after final contradiction`);
    }
  }

  // 7. Maze BFS solve
  const toSw = solveMazeBFS(ep.maze, ep.maze.start, ep.maze.switchPos, false);
  assert(!!toSw && toSw.length > 0, `EP${ep.id}: BFS path to switch exists`);
  for (const [dx, dy] of toSw) engine.moveMaze(dx, dy);
  assert(engine.gateOpen === true, `EP${ep.id}: gate opened`);

  const toGoal = solveMazeBFS(ep.maze, ep.maze.switchPos, ep.maze.goal, true);
  assert(!!toGoal && toGoal.length > 0, `EP${ep.id}: BFS path to goal exists`);
  const scBeforeWin = engine.detectiveScore;
  let won = false;
  for (const [dx, dy] of toGoal) {
    const mv = engine.moveMaze(dx, dy);
    if (mv.won) won = true;
  }
  assert(won && engine.screen === 'result', `EP${ep.id}: maze won -> result`);
  assert(engine.detectiveScore === scBeforeWin + SCORE_RULES.MAZE_WIN_GAIN, `EP${ep.id}: maze win adds +${SCORE_RULES.MAZE_WIN_GAIN}`);
  assert(ep.continuityTease && ep.continuityTease.length > 10, `EP${ep.id}: has continuityTease`);

  const tierInfo = engine.getScoreAndTier();
  console.log(
    `  [PASS] ${ep.title} (真凶=${ep.culpritName}, 推理分=${tierInfo.score}/${tierInfo.maxScore}, 评级=${tierInfo.tier.split(' ')[0]}, 迷宫步数=${engine.mazeSteps})`
  );
}

assert(engine.completedCount === 6, `All 6 episodes completed (${engine.completedCount}/6)`);
console.log(`\n=== 全部 6 话 8 阶段防跳过 + 加扣分试玩通过！共执行 ${passed} 项断言，${failed} 失败 ===`);
process.exit(failed ? 1 : 0);
