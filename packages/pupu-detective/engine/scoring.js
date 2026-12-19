function calculateScore(session, caseData) {
  const base = 50;
  const deducePenalty = Math.min(24, (session.deduceErrors || 0) * 8);
  const deduceBonus = Math.max(0, 25 - deducePenalty);
  let mazeBonus = 0, pieBonus = 0;
  const maze = session.mazeResult;
  if (maze && maze.status === 'won') {
    const ratio = maze.timeLimit > 0 ? Math.min(1, maze.timeLeft / maze.timeLimit) : 0;
    mazeBonus = 15 + Math.round(ratio * 10);
    if (maze.totalPies > 0) pieBonus = Math.round((maze.piesCollected / maze.totalPies) * 5);
  }
  const stampBonus = (session.foundStamps || []).length * 5;
  const score = Math.max(0, Math.min(100, base + deduceBonus + mazeBonus + pieBonus + stampBonus - 25));
  let rank = 'B', skillTitle = '噗噗呼噜·初露锋芒！';
  if (score >= 90) { rank = 'S'; skillTitle = '超级呼噜旋风·完美破案！'; }
  else if (score >= 70) { rank = 'A'; skillTitle = '机智呼噜闪光·干得漂亮！'; }
  return {
    score, rank, skillTitle,
    deduceErrors: session.deduceErrors || 0,
    stampsFound: (session.foundStamps || []).length,
    stampsTotal: (caseData.stamps || []).length,
    piesCollected: maze ? maze.piesCollected : 0,
    totalPies: maze ? maze.totalPies : 0,
    wonMaze: Boolean(maze && maze.status === 'won')
  };
}
function evaluateAchievements(progress, achievements) {
  const unlocked = new Set(progress.achievements || []);
  const newly = [];
  for (const a of achievements) {
    if (!unlocked.has(a.id) && a.check(progress)) { unlocked.add(a.id); newly.push(a.id); }
  }
  return { achievements: Array.from(unlocked), newlyUnlocked: newly };
}
module.exports = { calculateScore, evaluateAchievements };
