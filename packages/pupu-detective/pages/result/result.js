const CASES = require('../../data/cases');
const ACHIEVEMENTS = require('../../data/achievements');
const scoring = require('../../engine/scoring');
const store = require('../../../../core/store');
const RANK_WEIGHT = { B: 1, A: 2, S: 3 };
function initProgress() { return { cleared: {}, bestScores: {}, bestRanks: {}, stampsByCase: {}, totalStamps: 0, achievements: [] }; }

Page({
  data: { caseData: null, summary: null, newlyUnlockedTitles: [] },
  onLoad(options) {
    const app = getApp();
    const id = (options && options.caseId) || app.globalData.activeCaseId || CASES[0].id;
    const caseData = CASES.find(c => c.id === id) || CASES[0];
    const session = app.globalData.sessionState || { caseId: caseData.id, foundStamps: [], deduceErrors: 0, mazeResult: null };
    const summary = scoring.calculateScore(session, caseData);
    const progress = store.game('pupu-detective', initProgress);
    const oldStamps = new Set(progress.stampsByCase[caseData.id] || []);
    (session.foundStamps || []).forEach(s => oldStamps.add(s));
    progress.stampsByCase[caseData.id] = Array.from(oldStamps);
    progress.totalStamps = Object.values(progress.stampsByCase).reduce((acc, arr) => acc + arr.length, 0);
    if (summary.wonMaze) progress.cleared[caseData.id] = true;
    if (summary.score >= (progress.bestScores[caseData.id] || 0)) progress.bestScores[caseData.id] = summary.score;
    const prevRank = progress.bestRanks[caseData.id];
    if (!prevRank || (RANK_WEIGHT[summary.rank] || 0) > (RANK_WEIGHT[prevRank] || 0)) progress.bestRanks[caseData.id] = summary.rank;
    const evalRes = scoring.evaluateAchievements(progress, ACHIEVEMENTS);
    progress.achievements = evalRes.achievements;
    store.saveGame('pupu-detective', progress);
    this.setData({ caseData, summary, newlyUnlockedTitles: ACHIEVEMENTS.filter(a => evalRes.newlyUnlocked.includes(a.id)).map(a => `${a.icon} ${a.title}`) });
  },
  onReplay() { wx.redirectTo({ url: `/packages/pupu-detective/pages/case/case?caseId=${this.data.caseData.id}` }); },
  onBackMenu() { wx.navigateBack({ delta: 10 }); },
  onOpenNotebook() { wx.redirectTo({ url: '/packages/pupu-detective/pages/notebook/notebook' }); }
});
