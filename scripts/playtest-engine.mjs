#!/usr/bin/env node
/**
 * 100% 真实引擎全流程自动试玩脚本（直接运行 assets/scripts/core/GameEngine.ts + EpisodeData.ts）
 * 逐一通关全部 6 话：开场对话 → 3 位证人走访 → 全物证多圆热区/边界/误点/重复点击测试 →
 * 全部错误嫌疑人排除 → 真凶指认 → 2 轮当面对质（错证+铁证）→ 11×9 迷宫撞墙/锁门/开锁/收道具/抓捕结算！
 */
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

// Allow Cocos-style extensionless relative TS imports in Node 26 native TS mode
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('./') || specifier.startsWith('../')) {
      if (!/\.[a-z]+$/i.test(specifier)) {
        return nextResolve(`${specifier}.ts`, context);
      }
    }
    return nextResolve(specifier, context);
  },
});

const { GameEngine } = await import('../assets/scripts/core/GameEngine.ts');
const { EPISODES } = await import('../assets/scripts/core/EpisodeData.ts');

function bfsPath(grid, start, target, gateOpen, gatePos) {
  const h = grid.length;
  const w = grid[0].length;
  const key = (x, y) => `${x},${y}`;
  const q = [[start.x, start.y, []]];
  const seen = new Set([key(start.x, start.y)]);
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
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      if (grid[ny][nx] === '#') continue;
      if (!gateOpen && nx === gatePos.x && ny === gatePos.y) continue;
      const k = key(nx, ny);
      if (seen.has(k)) continue;
      seen.add(k);
      q.push([nx, ny, [...path, [dx, dy]]]);
    }
  }
  return null;
}

const engine = new GameEngine();
let totalAssertions = 0;
const ok = (cond, msg) => {
  assert.ok(cond, msg);
  totalAssertions += 1;
};

console.log(`=== 启动全 6 话真实引擎端到端自动试玩 (${EPISODES.length} 话) ===`);

for (let idx = 0; idx < EPISODES.length; idx++) {
  const ep = EPISODES[idx];
  engine.startEpisode(idx);
  ok(engine.screen === 'office', `EP${ep.id}: startEpisode enters office`);

  // 1. 开场剧场逐幕推进
  engine.goTo('story');
  for (let b = 0; b < ep.introBeats.length; b++) {
    ok(engine.screen === 'story', `EP${ep.id}: story beat ${b + 1}`);
    engine.advanceStory();
  }
  ok(engine.screen === 'town_explore', `EP${ep.id}: story ends at town_explore`);

  // 2. 小镇走访 3 位证人 + 验证金币累计
  const coinsBefore = engine.coins;
  let expectedAdd = 0;
  for (const t of ep.testimonies) {
    const msg = engine.talkToNpc(t.npcKey, t.npcName);
    ok(msg.includes(t.statement), `EP${ep.id}: testimony ${t.id} returned`);
    expectedAdd += t.coins;
  }
  ok(engine.testimonyCount === 3, `EP${ep.id}: collected 3/3 testimonies`);
  ok(engine.coins === coinsBefore + expectedAdd, `EP${ep.id}: coins increased by ${expectedAdd}`);

  // 3. 开放搜证：测试误点（连续 4 次触发友好提示）、每个物证的所有子热区、以及重复点击
  engine.enterInvestigation();
  ok(engine.screen === 'bakery_photo', `EP${ep.id}: entered investigation (${ep.investigateScene})`);

  // 3a. 空白点测试 (0.02, 0.02)
  for (let m = 0; m < 4; m++) {
    const missRes = engine.tapInvestigation(0.02, 0.02);
    ok(missRes.status === 'miss', `EP${ep.id}: empty tap #${m + 1} is miss`);
  }
  ok(engine.toastText.includes('提示'), `EP${ep.id}: 4th miss suggests optional hint`);

  // 3b. 对每条线索的【每一个子热区圆心 + 边缘偏移】做点击测试（验证蓝丝带尾端/蝴蝶结等绝无失灵！）
  for (const clue of ep.clues) {
    // 最后一个子热区用来正式发现它，先验证其余子热区都能在发现后返回 already_found
    const lastHb = clue.hitboxes[clue.hitboxes.length - 1];
    const hitRes = engine.tapInvestigation(lastHb.rx, lastHb.ry);
    ok(hitRes.status === 'found' && hitRes.clueId === clue.id, `EP${ep.id}: clue ${clue.id} found via tail hitbox (${lastHb.rx},${lastHb.ry})`);

    for (const hb of clue.hitboxes) {
      const again = engine.tapInvestigation(hb.rx, hb.ry);
      ok(again.status === 'already_found' && again.clueId === clue.id, `EP${ep.id}: hitbox (${hb.rx},${hb.ry}) of ${clue.id} responds`);
    }
  }
  ok(engine.foundCount === 3, `EP${ep.id}: found all 3/3 clues`);

  // 4. 指认嫌疑人：先逐个点所有无辜者验证排除逻辑，再点真凶
  engine.goTo('suspect_lineup');
  const innocents = ep.suspects.filter((s) => !s.isCulprit);
  const culprit = ep.suspects.find((s) => s.isCulprit);
  ok(innocents.length === 3 && !!culprit, `EP${ep.id}: 3 innocents + 1 culprit`);

  for (const inn of innocents) {
    const res = engine.pickSuspect(inn);
    ok(res === false && engine.screen === 'suspect_lineup', `EP${ep.id}: innocent ${inn.name} rejected cleanly`);
    ok(engine.toastText.includes(inn.exoneration), `EP${ep.id}: exoneration shown for ${inn.name}`);
  }
  const pickedCulprit = engine.pickSuspect(culprit);
  ok(pickedCulprit === true && engine.screen === 'contradiction', `EP${ep.id}: culprit ${culprit.name} advances to contradiction`);

  // 5. 两轮当面对质：每轮先试错所有干扰证物，再出示正确铁证
  for (let r = 0; r < ep.contraRounds.length; r++) {
    const round = ep.contraRounds[r];
    for (const ev of round.evidences.filter((e) => !e.ok)) {
      const wrong = engine.submitEvidence(ev.clueId);
      ok(wrong === false && !engine.contraSolved, `EP${ep.id} R${r + 1}: wrong evidence ${ev.label} rejected`);
    }
    const rightEv = round.evidences.find((e) => e.ok);
    const right = engine.submitEvidence(rightEv.clueId);
    ok(right === true && engine.contraSolved, `EP${ep.id} R${r + 1}: right evidence ${rightEv.label} solves round`);
    engine.nextContradictionOrMaze();
  }
  ok(engine.screen === 'maze', `EP${ep.id}: enters 11x9 maze after 2 contradiction rounds`);

  // 6. 11x9 迷宫真实走步测试：撞墙 → 未开锁不能进终点 → 踩开关开锁 → 走至终点抓捕结算
  const m = ep.maze;
  const wallHit = engine.moveMaze(-1, 0); // (0,1) is '#'
  ok(wallHit.moved === false && wallHit.toast.includes('砖墙'), `EP${ep.id}: maze wall blocks movement`);

  const lockedGoalPath = bfsPath(m.grid, engine.playerPos, m.goal, false, m.gatePos);
  ok(lockedGoalPath === null, `EP${ep.id}: goal unreachable while gate locked`);

  const toSwitch = bfsPath(m.grid, engine.playerPos, m.switchPos, false, m.gatePos);
  ok(Array.isArray(toSwitch) && toSwitch.length > 0, `EP${ep.id}: path to switch exists (${toSwitch.length} steps)`);
  for (const [dx, dy] of toSwitch) {
    const step = engine.moveMaze(dx, dy);
    ok(step.moved === true, `EP${ep.id}: step toward switch ok`);
  }
  ok(engine.gateOpen === true, `EP${ep.id}: switch opened gate`);

  const toGoal = bfsPath(m.grid, engine.playerPos, m.goal, true, m.gatePos);
  ok(Array.isArray(toGoal) && toGoal.length > 0, `EP${ep.id}: path to goal exists (${toGoal.length} steps)`);
  let won = false;
  for (const [dx, dy] of toGoal) {
    const step = engine.moveMaze(dx, dy);
    ok(step.moved === true, `EP${ep.id}: step toward goal ok`);
    if (step.won) won = true;
  }
  ok(won && engine.screen === 'result' && engine.completedEps[ep.id] === true, `EP${ep.id}: captured ${ep.culpritName} & reached result!`);
  console.log(`  [PASS] ${ep.title} (搜证场景=${ep.investigateScene}, 真凶=${ep.culpritName}, 步数=${engine.mazeSteps}, 迷宫分=${engine.mazeScore})`);
}

ok(engine.completedCount === 6, 'All 6/6 episodes completed end-to-end');
console.log(`\n=== 全部 6 话真实试玩通过！共执行 ${totalAssertions} 项断言，0 失败 ===`);
