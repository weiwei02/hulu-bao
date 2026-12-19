const CASES = require('../../data/cases');
const store = require('../../../../core/store');
function initProgress() { return { cleared: {}, bestScores: {}, bestRanks: {}, stampsByCase: {}, totalStamps: 0, achievements: [] }; }
Page({
  data: { cases: [], achievementCount: 0, totalStamps: 0 },
  onShow() {
    const progress = store.game('pupu-detective', initProgress);
    const list = CASES.map(c => ({
      id: c.id, number: c.number, title: c.title, subtitle: c.subtitle, difficulty: c.difficulty,
      bestScore: progress.bestScores[c.id] || 0, bestRank: progress.bestRanks[c.id] || '',
      stampsFound: (progress.stampsByCase[c.id] || []).length, stampsTotal: c.stamps.length,
      cleared: Boolean(progress.cleared[c.id])
    }));
    this.setData({ cases: list, achievementCount: (progress.achievements || []).length, totalStamps: progress.totalStamps || 0 });
  },
  onSelectCase(e) {
    const id = e.currentTarget.dataset.id;
    getApp().globalData.activeCaseId = id;
    wx.navigateTo({ url: `/packages/pupu-detective/pages/case/case?caseId=${id}` });
  },
  onOpenNotebook() { wx.navigateTo({ url: '/packages/pupu-detective/pages/notebook/notebook' }); }
});
