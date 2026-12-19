const assert = require('assert');
const CASES = require('../packages/pupu-detective/data/cases');
const ACHIEVEMENTS = require('../packages/pupu-detective/data/achievements');
const caseEngine = require('../packages/pupu-detective/engine/caseEngine');
const mazeEngine = require('../packages/pupu-detective/engine/maze');
const scoring = require('../packages/pupu-detective/engine/scoring');

assert(CASES.length >= 2, '至少包含 2 个完整案件');
for (const c of CASES) {
  assert(mazeEngine.isMazeSolvable(c.maze), `案件 ${c.id} 的迷宫不可通关！`);
  assert(c.deduction.options.some(o => o.id === c.deduction.answerId), `案件 ${c.id} 的 answerId 不在 options 中`);
  let s = caseEngine.advanceFromIntro(caseEngine.createSession(c));
  assert.strictEqual(caseEngine.enterDeduce(s, c).ok, false);
  for (const clue of c.clues) s = caseEngine.discoverClue(s, c, clue.id).session;
  for (const stamp of c.stamps) s = caseEngine.discoverStamp(s, c, stamp.id).session;
  s = caseEngine.enterDeduce(s, c).session;
  const wrongOpt = c.deduction.options.find(o => o.id !== c.deduction.answerId);
  s = caseEngine.submitDeduce(s, c, wrongOpt.id).session;
  const rRes = caseEngine.submitDeduce(s, c, c.deduction.answerId);
  assert.strictEqual(rRes.correct, true);
  const maze = mazeEngine.createMazeState(c.maze);
  s = caseEngine.finishMaze(rRes.session, { ...maze, status: 'won', timeLeft: Math.floor(maze.timeLimit * 0.7), piesCollected: maze.totalPies });
  const scoreRes = scoring.calculateScore(s, c);
  assert(scoreRes.score >= 70 && scoreRes.score <= 100);
}
const evalRes = scoring.evaluateAchievements({ cleared: { case_01: true, case_02: true }, bestRanks: { case_01: 'S' }, totalStamps: 3, achievements: [] }, ACHIEVEMENTS);
assert.strictEqual(evalRes.achievements.length, ACHIEVEMENTS.length);
console.log('pupu_detective.test.js PASS');
