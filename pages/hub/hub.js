const REGISTRY = require('../../games/registry');
const store = require('../../core/store');

Page({
  data: {
    games: [],
    profile: null,
    loadingGame: '',
    tip: ''
  },

  onShow() {
    let profile = store.current();
    if (!profile) {
      profile = store.createProfile('小侦探', store.AVATARS[0]);
    }
    const games = REGISTRY.map(g => ({
      ...g,
      ready: g.status === 'ready'
    }));
    this.setData({ games, profile, loadingGame: '' });
  },

  showTip(msg) {
    this.setData({ tip: msg });
    clearTimeout(this._tipTimer);
    this._tipTimer = setTimeout(() => this.setData({ tip: '' }), 2000);
  },

  onUnload() {
    clearTimeout(this._tipTimer);
  },

  onProfile() {
    wx.navigateTo({ url: '/pages/profile/profile' });
  },

  onEnterGame(e) {
    const id = e.currentTarget.dataset.id;
    const game = REGISTRY.find(g => g.id === id);
    if (!game) return;
    if (game.status !== 'ready') {
      this.showTip('这个小游戏正在筹备中，敬请期待～');
      return;
    }

    const app = getApp();
    app.globalData.activeGameId = game.id;

    if (game.subpackage && typeof wx.loadSubpackage === 'function') {
      this.setData({ loadingGame: game.id });
      wx.loadSubpackage({
        name: game.subpackage,
        success: () => {
          this.setData({ loadingGame: '' });
          wx.navigateTo({ url: game.entry });
        },
        fail: () => {
          this.setData({ loadingGame: '' });
          wx.navigateTo({
            url: game.entry,
            fail: () => this.showTip('加载游戏分包失败，请重试')
          });
        }
      });
      return;
    }

    wx.navigateTo({ url: game.entry });
  }
});
