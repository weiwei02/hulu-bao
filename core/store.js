// 呼噜宝多游戏平台本地存档：多小队员共用一台设备，按队员、按游戏命名空间隔离。
// 在 Node 单测环境中自动降级为内存存储，不依赖 wx。
const IS_WX = typeof wx !== 'undefined' && typeof wx.getStorageSync === 'function';
const KEY = 'hulubao_store_v1';
const mem = {};

const AVATARS = ['🐶', '🐱', '🐰', '🐻', '🦊', '🐼'];

function defaultState() {
  return {
    version: 1,
    currentProfile: '',
    profiles: {}
  };
}

function rawLoad() {
  try {
    const raw = IS_WX ? wx.getStorageSync(KEY) : mem[KEY];
    if (raw) {
      return typeof raw === 'string' ? JSON.parse(raw) : raw;
    }
  } catch (e) {
    // 存档损坏时回退到空状态
  }
  return defaultState();
}

function rawSave(data) {
  const s = JSON.stringify(data);
  if (IS_WX) {
    try { wx.setStorageSync(KEY, s); } catch (e) {}
  } else {
    mem[KEY] = s;
  }
}

function uid() {
  return 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
}

const store = {
  AVATARS,
  all() { return rawLoad(); },
  profiles() {
    const d = rawLoad();
    return Object.values(d.profiles);
  },
  current() {
    const d = rawLoad();
    return d.profiles[d.currentProfile] || null;
  },
  createProfile(name, avatar) {
    const d = rawLoad();
    const id = uid();
    d.profiles[id] = {
      id,
      name: String(name || '小侦探').trim().slice(0, 8) || '小侦探',
      avatar: avatar || AVATARS[0],
      createdAt: Date.now(),
      games: {}
    };
    d.currentProfile = id;
    rawSave(d);
    return d.profiles[id];
  },
  switchProfile(id) {
    const d = rawLoad();
    if (d.profiles[id]) {
      d.currentProfile = id;
      rawSave(d);
    }
    return d.profiles[id] || null;
  },
  deleteProfile(id) {
    const d = rawLoad();
    delete d.profiles[id];
    if (d.currentProfile === id) {
      d.currentProfile = Object.keys(d.profiles)[0] || '';
    }
    rawSave(d);
  },
  game(gameId, init) {
    const d = rawLoad();
    const p = d.profiles[d.currentProfile];
    if (!p) return typeof init === 'function' ? init() : {};
    if (!p.games[gameId]) {
      p.games[gameId] = typeof init === 'function' ? init() : {};
      rawSave(d);
    }
    return p.games[gameId];
  },
  saveGame(gameId, data) {
    const d = rawLoad();
    const p = d.profiles[d.currentProfile];
    if (!p) return;
    p.games[gameId] = data;
    rawSave(d);
  },
  reset() {
    rawSave(defaultState());
  }
};

module.exports = store;
