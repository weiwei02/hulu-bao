const ACHIEVEMENTS = require('../../data/achievements');
const store = require('../../../../core/store');
function initProgress() { return { cleared: {}, bestScores: {}, bestRanks: {}, stampsByCase: {}, totalStamps: 0, achievements: [] }; }
Page({
  data: { items: [], unlockedCount: 0, totalStamps: 0 },
  onShow() {
    const progress = store.game('pupu-detective', initProgress);
    const unlocked = new Set(progress.achievements || []);
    this.setData({
      items: ACHIEVEMENTS.map(a => ({ id: a.id, icon: a.icon, title: a.title, desc: a.desc, unlocked: unlocked.has(a.id) })),
      unlockedCount: unlocked.size, totalStamps: progress.totalStamps || 0
    });
  }
});
