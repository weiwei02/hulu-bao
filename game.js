// 呼噜宝微信小游戏 · 主入口（V3.0 全角色立绘漫画交互版）
// 流程：大厅(点角色打招呼) -> 事务所报到 -> 双角色开场剧场 -> 小镇点角色委托
//       -> 面包屋放大镜拖动搜证 -> 面对面质问「呼噜！等等！」 -> 找不同 -> 真凶显影 -> 实景角色迷宫 -> 必杀技谢幕

const { COLORS, roundRect, vibrate } = require('./src/ui/draw-utils');
const { preloadComics } = require('./src/ui/comic-loader');
const {
  SIDE_CLIENTS,
  PHOTO_TARGETS,
  SKETCH_SLOTS,
  CHALLENGE_LOCK,
  MAZE_GRID,
  MAZE_W,
  MAZE_H,
  MAZE_START,
  MAZE_GOAL,
  MAZE_GIMMICKS,
  MAZE_ITEMS,
  NOTEBOOK_SHOP,
} = require('./src/data/ep01');
const {
  SEASON_STORIES,
  EP01_INTRO_DIALOGUES,
  EP01_CONTRADICTION,
  EP01_SPOT_DIFF,
} = require('./src/data/story-season');
const { renderHub, renderAvatar, renderExplore, renderNotebook } = require('./src/scenes/core-scenes');
const { renderPhoto, renderSketch, renderMaze, renderResult } = require('./src/scenes/play-scenes');
const { renderStoryIntro, renderContradiction, renderSpotDiff, renderStoryList } = require('./src/scenes/extra-puzzles');

preloadComics();

const canvas = wx.createCanvas();
const ctx = canvas.getContext('2d');

const STORAGE_KEY = 'hulubao_ep01_v2_save';

let W = 844;
let H = 390;
let dpr = 2;

function loadSave() {
  try {
    if (typeof wx.getStorageSync === 'function') {
      const raw = wx.getStorageSync(STORAGE_KEY);
      if (raw && typeof raw === 'object') return raw;
    }
  } catch (_e) {}
  return {
    coins: 0,
    bestInference: 0,
    bestMazeScore: 0,
    buttMarks: [],
    duckFound: false,
    clearedCount: 0,
    unlockedShop: [],
  };
}

function writeSave(save) {
  try {
    if (typeof wx.setStorageSync === 'function') {
      wx.setStorageSync(STORAGE_KEY, save);
    }
  } catch (_e) {}
}

const state = {
  screen: 'hub',
  mode: 'pure',
  save: loadSave(),
  avatar: { hair: 'round', outfit: 'sky' },
  sideDone: {},
  showGuide: true,
  bounceChar: '',
  bounceTimer: 0,
  toast: '点点呼噜宝打招呼，或点「开始破案」体验第 1 话！',

  dialogueIdx: 0,
  contraPicked: '',
  contraSolved: false,
  spotFound: {},
  storyPage: 0,

  zoom: 1.4,
  lensPos: { rx: 0.45, ry: 0.55 },
  photoFound: {},
  photoMiss: 0,
  flashAlpha: 0,

  sketchPicked: {},
  lockPicked: -1,
  sketchWrongs: 0,

  player: { x: MAZE_START.x, y: MAZE_START.y },
  gateOpen: false,
  itemsTaken: {},
  mazeScore: 0,
  timeLeft: 120,
  overtimeUsed: false,
  mazeTimer: null,
  popups: [],

  result: null,
};

let hitBoxes = [];
let photoViewport = null;
let spotViewport = null;
let mazeMetrics = null;
let animTime = 0;

function syncViewport() {
  const sys = typeof wx.getWindowInfo === 'function' ? wx.getWindowInfo() : wx.getSystemInfoSync();
  W = sys.windowWidth || 844;
  H = sys.windowHeight || 390;
  dpr = sys.pixelRatio || 2;
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

syncViewport();
if (typeof wx.onWindowResize === 'function') {
  wx.onWindowResize(() => {
    syncViewport();
    render();
  });
}

function stopMazeTimer() {
  if (state.mazeTimer) {
    clearInterval(state.mazeTimer);
    state.mazeTimer = null;
  }
}

function addPopup(x, y, text) {
  state.popups.push({ x, y, text, life: 1.0 });
}

function startMazeRun() {
  stopMazeTimer();
  state.screen = 'maze';
  state.player = { x: MAZE_START.x, y: MAZE_START.y };
  state.gateOpen = false;
  state.itemsTaken = {};
  state.mazeScore = 0;
  state.timeLeft = 120;
  state.overtimeUsed = false;
  state.popups = [];
  state.toast = '点相邻格或方向键移动，先踩「挖机B」开蓝漆铁门！';
  state.mazeTimer = setInterval(() => {
    if (state.screen !== 'maze') {
      stopMazeTimer();
      return;
    }
    state.timeLeft = Math.max(0, state.timeLeft - 1);
    if (state.timeLeft <= 0) {
      if (state.mode === 'pure' && !state.overtimeUsed) {
        state.overtimeUsed = true;
        state.timeLeft = 30;
        state.toast = '纯推理友好续时 +30s，加油抓住怪盗！';
        vibrate('medium');
      } else {
        finishEpisode(false);
      }
    }
  }, 1000);
}

function render() {
  hitBoxes = [];
  ctx.fillStyle = COLORS.bgCream;
  ctx.fillRect(0, 0, W, H);

  const padX = Math.max(12, Math.round(W * 0.036));
  const padY = Math.max(10, Math.round(H * 0.036));
  roundRect(ctx, padX, padY, W - padX * 2, H - padY * 2, 22, COLORS.panel, COLORS.outline, 3, 4);

  if (state.screen === 'hub') renderHub(ctx, hitBoxes, W, H, padX, padY, state, animTime);
  else if (state.screen === 'avatar') renderAvatar(ctx, hitBoxes, W, H, padX, padY, state, animTime);
  else if (state.screen === 'story') renderStoryIntro(ctx, hitBoxes, W, H, padX, padY, state, animTime);
  else if (state.screen === 'explore') renderExplore(ctx, hitBoxes, W, H, padX, padY, state, animTime);
  else if (state.screen === 'photo') photoViewport = renderPhoto(ctx, hitBoxes, W, H, padX, padY, state);
  else if (state.screen === 'contradiction') renderContradiction(ctx, hitBoxes, W, H, padX, padY, state, animTime);
  else if (state.screen === 'spot_diff') spotViewport = renderSpotDiff(ctx, hitBoxes, W, H, padX, padY, state);
  else if (state.screen === 'sketch') renderSketch(ctx, hitBoxes, W, H, padX, padY, state);
  else if (state.screen === 'stories') renderStoryList(ctx, hitBoxes, W, H, padX, padY, state);
  else if (state.screen === 'maze') mazeMetrics = renderMaze(ctx, hitBoxes, W, H, padX, padY, state, animTime);
  else if (state.screen === 'notebook') renderNotebook(ctx, hitBoxes, W, H, padX, padY, state);
  else if (state.screen === 'result') renderResult(ctx, hitBoxes, W, H, padX, padY, state, animTime);

  ctx.fillStyle = COLORS.muted;
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'bottom';
  ctx.fillText(state.toast, padX + 16, H - padY - 10);
}

function finishEpisode(cleared) {
  stopMazeTimer();
  const correctSlots = SKETCH_SLOTS.filter((s) => {
    const opt = s.options.find((o) => o.id === state.sketchPicked[s.id]);
    return opt && opt.correct;
  }).length;
  const infScore = Math.max(0, Math.min(100, Math.round((correctSlots / SKETCH_SLOTS.length) * 100 - state.sketchWrongs * 8)));
  const tierLabel =
    infScore >= 100 ? '完美破案 · 黄金呼噜旋风' :
    infScore >= 70 ? '出色推理 · 经典呼噜一击' :
    infScore >= 40 ? '勉强命中 · 乌龙小呼噜' :
    '搞笑翻车 · 呼噜大打滑';

  const totalMaze = state.mazeScore + (cleared ? 1500 + state.timeLeft * 45 : 0);
  const rank = totalMaze >= 7000 ? 'S' : totalMaze >= 5000 ? 'A' : 'B';

  let coins = MAZE_ITEMS.filter((i) => state.itemsTaken[i.id]).reduce((a, b) => a + b.coins, 0) + (cleared ? 60 : 0);
  if (state.mode === 'challenge') coins = Math.round(coins * 1.25);

  const collectedMarks = MAZE_ITEMS.filter((i) => i.type === 'mark' && state.itemsTaken[i.id]).map((i) => i.id);
  const prevMarks = state.save.buttMarks || [];
  collectedMarks.forEach((m) => {
    if (!prevMarks.includes(m)) prevMarks.push(m);
  });

  state.save = {
    ...state.save,
    coins: (state.save.coins || 0) + coins,
    bestInference: Math.max(state.save.bestInference || 0, infScore),
    bestMazeScore: Math.max(state.save.bestMazeScore || 0, totalMaze),
    buttMarks: prevMarks,
    clearedCount: (state.save.clearedCount || 0) + (cleared ? 1 : 0),
  };
  writeSave(state.save);

  state.result = { inferenceScore: infScore, tierLabel, mazeScore: totalMaze, rank, coins, cleared };
  state.screen = 'result';
  state.toast = '掉落预告函碎片①：「当胡萝卜」｜ 成绩已存入手册';
  vibrate(cleared ? 'medium' : 'light');
}

function moveMaze(dx, dy) {
  const nx = state.player.x + dx;
  const ny = state.player.y + dy;
  if (nx < 0 || ny < 0 || nx >= MAZE_W || ny >= MAZE_H) return;
  if (MAZE_GRID[ny][nx] === '#') {
    state.toast = '哎呀，撞到砖墙啦！';
    vibrate('light');
    return;
  }
  const gate = MAZE_GIMMICKS.find((g) => g.type === 'gate' && g.x === nx && g.y === ny && !state.gateOpen);
  if (gate) {
    state.toast = '蓝漆铁门还锁着，先去踩「挖机B」打开它！';
    vibrate('light');
    return;
  }
  state.player = { x: nx, y: ny };

  MAZE_GIMMICKS.forEach((g) => {
    if (g.x !== nx || g.y !== ny) return;
    if (g.type === 'excavator' && !state.gateOpen) {
      state.gateOpen = true;
      state.toast = '轰隆隆！挖掘机 B 已打开蓝漆铁门！';
      addPopup(nx, ny, '铁门已开!');
      vibrate('medium');
    } else if (g.type === 'lift') {
      state.player = { x: g.tx, y: g.ty };
      state.toast = `搭乘 ${g.label} 传送成功！`;
      addPopup(g.tx, g.ty, '传送!');
      vibrate('light');
    }
  });

  MAZE_ITEMS.forEach((it) => {
    if (state.itemsTaken[it.id]) return;
    if (it.x === state.player.x && it.y === state.player.y) {
      state.itemsTaken[it.id] = true;
      state.mazeScore += it.score;
      addPopup(it.x, it.y, `+${it.score}`);
      state.toast = it.type === 'mark' ? `找到呼噜印记！+${it.score} 分` : `捡到紫薯派！+${it.score} 分`;
      vibrate('light');
    }
  });

  if (state.player.x === MAZE_GOAL.x && state.player.y === MAZE_GOAL.y) {
    finishEpisode(true);
  }
}

function handlePhotoTap(clientX, clientY) {
  if (!photoViewport) return false;
  const { x, y, w, h } = photoViewport;
  if (clientX < x || clientX > x + w || clientY < y || clientY > y + h) return false;
  const rx = (clientX - x) / w;
  const ry = (clientY - y) / h;
  state.lensPos = { rx, ry };

  state.flashAlpha = 0.72;
  const hit = PHOTO_TARGETS.find((t) => Math.hypot(rx - t.rx, ry - t.ry) <= t.r);
  if (!hit) {
    state.photoMiss += 1;
    state.toast = '呼噜呼噜，拖着放大镜瞄准闪光点再点吧！';
  } else if (state.zoom < hit.minZoom) {
    state.photoMiss += 1;
    state.toast = `离得有点远，切到 ≥${hit.minZoom.toFixed(1)}× 放大镜再拍「${hit.label}」！`;
  } else if (!hit.isClue) {
    state.photoMiss += 1;
    state.toast = hit.msg;
    vibrate('light');
  } else {
    state.photoFound[hit.id] = true;
    state.photoMiss = 0;
    const total = Object.keys(state.photoFound).length;
    state.toast = total >= 3 ? '3 条线索集齐！点右侧「去对质证人」' : `${hit.msg} (${total}/3)`;
    vibrate('medium');
  }
  return true;
}

function handleSpotTap(clientX, clientY) {
  if (!spotViewport) return false;
  const { x, y, w, h } = spotViewport;
  if (clientX < x || clientX > x + w || clientY < y || clientY > y + h) return false;
  const rx = (clientX - x) / w;
  const ry = (clientY - y) / h;
  const hit = EP01_SPOT_DIFF.diffs.find((d) => Math.hypot(rx - d.rx, ry - d.ry) <= d.r);
  if (hit && !state.spotFound[hit.id]) {
    state.spotFound[hit.id] = true;
    const total = Object.keys(state.spotFound).length;
    state.toast = total >= 3 ? '3 处不同全部找到！点「指认嫌疑人」' : `圈对了！「${hit.label}」(${total}/3)`;
    vibrate('medium');
  } else if (!hit) {
    state.toast = '这里和案发前一样哦，再仔细比对一下右侧！';
  }
  return true;
}

if (typeof wx.onTouchMove === 'function') {
  wx.onTouchMove((res) => {
    if (state.screen !== 'photo' || !photoViewport) return;
    const touch = res.touches && res.touches[0];
    if (!touch) return;
    const { x, y, w, h } = photoViewport;
    if (touch.clientX >= x && touch.clientX <= x + w && touch.clientY >= y && touch.clientY <= y + h) {
      state.lensPos = {
        rx: (touch.clientX - x) / w,
        ry: (touch.clientY - y) / h,
      };
    }
  });
}

wx.onTouchStart((res) => {
  const touch = res.touches && res.touches[0];
  if (!touch) return;
  const { clientX, clientY } = touch;

  for (let i = hitBoxes.length - 1; i >= 0; i--) {
    const b = hitBoxes[i];
    if (clientX < b.x || clientX > b.x + b.w || clientY < b.y || clientY > b.y + b.h) continue;
    vibrate('light');

    if (b.id === 'poke_pupu') {
      state.bounceChar = 'pupu';
      state.bounceTimer = 0.65;
      state.toast = '呼噜宝：嗯~呼噜呼噜，案子有有趣的味道呢！';
    } else if (b.id === 'poke_brown') {
      state.bounceChar = 'brown';
      state.bounceTimer = 0.65;
      state.toast = '布朗：笔记本准备好啦，随时出发！';
    } else if (b.id === 'poke_apprentice') {
      state.bounceChar = 'apprentice';
      state.bounceTimer = 0.65;
      state.toast = '见习小助手：咔嚓！我也要拍到关键证据！';
    } else if (b.id === 'toggle_mode') {
      state.mode = state.mode === 'pure' ? 'challenge' : 'pure';
      state.toast = state.mode === 'pure' ? '纯推理模式：答错2次提示 / 迷宫可续时30s' : '挑战思维模式：新增算术锁 / 金币+25%';
    } else if (b.id === 'back_hub') {
      stopMazeTimer();
      state.screen = 'hub';
      state.toast = '已返回大厅';
    } else if (b.id === 'open_stories') {
      state.storyPage = 0;
      state.screen = 'stories';
      state.toast = '第一季 6 话主线 + 4 篇番外，后续话数持续扩展';
    } else if (b.id === 'story_prev_page') {
      state.storyPage = Math.max(0, (state.storyPage || 0) - 1);
    } else if (b.id === 'story_next_page') {
      const maxP = Math.ceil(SEASON_STORIES.length / 4) - 1;
      state.storyPage = Math.min(maxP, (state.storyPage || 0) + 1);
    } else if (b.id === 'start_ep01') {
      state.screen = 'avatar';
      state.toast = '欢迎来到侦探事务所！给见习小助手挑个徽章吧！';
    } else if (b.id === 'go_story') {
      state.dialogueIdx = 0;
      state.screen = 'story';
      state.toast = '点右下角「下一幕」看呼噜宝和搭档双人演出！';
    } else if (b.id === 'story_next') {
      if (state.dialogueIdx < EP01_INTRO_DIALOGUES.length - 1) {
        state.dialogueIdx += 1;
      } else {
        state.screen = 'explore';
        state.toast = '直接点站在小镇里的老板、布朗、警官完成委托！';
      }
    } else if (b.id === 'toggle_guide') {
      state.showGuide = !state.showGuide;
    } else if (b.id === 'found_duck') {
      state.save.duckFound = true;
      state.save.coins = (state.save.coins || 0) + 40;
      writeSave(state.save);
      state.toast = '嘎嘎！找到迷路小鸭子啦！奖励 +40 金币';
    } else if (b.id.startsWith('side_')) {
      const cid = b.id.replace('side_', '');
      const client = SIDE_CLIENTS.find((c) => c.id === cid);
      if (client && !state.sideDone[cid]) {
        state.sideDone[cid] = true;
        state.save.coins = (state.save.coins || 0) + client.coins;
        writeSave(state.save);
        state.toast = client.doneMsg;
      }
    } else if (b.id === 'open_notebook') {
      stopMazeTimer();
      state.screen = 'notebook';
      state.toast = '用破案攒的金币兑换角色图鉴、BGM 与语音！';
    } else if (b.id.startsWith('buy_')) {
      const iid = b.id.replace('buy_', '');
      const item = NOTEBOOK_SHOP.find((it) => it.id === iid);
      const owned = state.save.unlockedShop || [];
      if (item && !owned.includes(iid)) {
        if ((state.save.coins || 0) >= item.cost) {
          state.save.coins -= item.cost;
          state.save.unlockedShop = [...owned, iid];
          writeSave(state.save);
          state.toast = `成功兑换「${item.name}」！`;
        } else {
          state.toast = `金币还差 ${item.cost - (state.save.coins || 0)}，去刷迷宫攒金币吧！`;
        }
      }
    } else if (b.id === 'quick_maze' || b.id === 'replay_maze') {
      startMazeRun();
    } else if (b.id.startsWith('hair_')) {
      state.avatar.hair = b.id.replace('hair_', '');
    } else if (b.id.startsWith('outfit_')) {
      state.avatar.outfit = b.id.replace('outfit_', '');
    } else if (b.id === 'go_photo') {
      state.screen = 'photo';
      state.photoFound = {};
      state.photoMiss = 0;
      state.zoom = 1.4;
      state.toast = '拖动放大镜瞄准闪光点，轻点拍照收集 3 条线索！';
    } else if (b.id.startsWith('zoom_')) {
      state.zoom = parseFloat(b.id.replace('zoom_', ''));
      state.toast = `放大镜倍率：${state.zoom.toFixed(1)}×`;
    } else if (b.id === 'go_contradiction') {
      state.contraPicked = '';
      state.contraSolved = false;
      state.screen = 'contradiction';
      state.toast = '点底部证物，当面反驳老板的漏洞！';
    } else if (b.id.startsWith('contra_')) {
      const evId = b.id.replace('contra_', '');
      const ev = EP01_CONTRADICTION.evidences.find((e) => e.id === evId);
      if (ev) {
        state.contraPicked = evId;
        state.toast = ev.reply;
        if (ev.correct) {
          state.contraSolved = true;
          vibrate('medium');
        }
      }
    } else if (b.id === 'go_spot_diff') {
      state.spotFound = {};
      state.screen = 'spot_diff';
      state.toast = '在右侧「现在现场」圈出 3 处不同！';
    } else if (b.id === 'go_sketch') {
      state.screen = 'sketch';
      state.sketchPicked = {};
      state.lockPicked = -1;
      state.sketchWrongs = 0;
      state.toast = '对照证物选特征，让左侧真凶立绘完全显影！';
    } else if (b.id.startsWith('sketch_')) {
      const parts = b.id.split('_');
      const slotId = parts[1];
      const optId = parts.slice(2).join('_');
      const slot = SKETCH_SLOTS.find((s) => s.id === slotId);
      const opt = slot && slot.options.find((o) => o.id === optId);
      if (opt) {
        state.sketchPicked[slotId] = optId;
        if (opt.correct) {
          state.toast = `好眼力！「${opt.label}」真凶越来越清晰了！`;
        } else {
          state.sketchWrongs += 1;
          const threshold = state.mode === 'pure' ? 2 : 3;
          const rightOpt = slot.options.find((o) => o.correct);
          state.toast = state.sketchWrongs >= threshold && state.mode === 'pure'
            ? `${opt.wrongMsg} ${rightOpt.hint}`
            : opt.wrongMsg;
        }
      }
    } else if (b.id.startsWith('lock_')) {
      const idx = parseInt(b.id.replace('lock_', ''), 10);
      state.lockPicked = idx;
      state.toast = idx === CHALLENGE_LOCK.answerIdx ? '暗号解开啦！8 - 3 = 5！' : '再算算：8 个剩 3 个哦！';
    } else if (b.id === 'go_maze') {
      const allOk = SKETCH_SLOTS.every((s) => {
        const opt = s.options.find((o) => o.id === state.sketchPicked[s.id]);
        return opt && opt.correct;
      });
      const lockOk = state.mode !== 'challenge' || state.lockPicked === CHALLENGE_LOCK.answerIdx;
      if (allOk && lockOk) startMazeRun();
      else state.toast = '还有选项没选对呢，再对照证物试试！';
    } else if (b.id === 'move_up') moveMaze(0, -1);
    else if (b.id === 'move_down') moveMaze(0, 1);
    else if (b.id === 'move_left') moveMaze(-1, 0);
    else if (b.id === 'move_right') moveMaze(1, 0);
    else if (b.id === 'reset_maze') {
      state.player = { x: MAZE_START.x, y: MAZE_START.y };
      state.gateOpen = false;
      state.toast = '已复位本屋机关位置';
    }
    return;
  }

  if (state.screen === 'photo') handlePhotoTap(clientX, clientY);
  else if (state.screen === 'spot_diff') handleSpotTap(clientX, clientY);
  else if (state.screen === 'maze' && mazeMetrics) {
    const gx = Math.floor((clientX - mazeMetrics.gx) / mazeMetrics.tile);
    const gy = Math.floor((clientY - mazeMetrics.gy) / mazeMetrics.tile);
    if (Math.abs(gx - state.player.x) + Math.abs(gy - state.player.y) === 1) {
      moveMaze(gx - state.player.x, gy - state.player.y);
    }
  }
});

let lastTs = 0;
function loop(ts) {
  const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
  lastTs = ts;
  animTime += dt;
  if (state.bounceTimer > 0) {
    state.bounceTimer = Math.max(0, state.bounceTimer - dt);
    if (state.bounceTimer === 0) state.bounceChar = '';
  }
  if (state.flashAlpha > 0) state.flashAlpha = Math.max(0, state.flashAlpha - dt * 4.5);
  if (state.popups.length > 0) {
    state.popups = state.popups.filter((p) => {
      p.life -= dt * 1.4;
      return p.life > 0;
    });
  }
  render();
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(loop);
}

console.log('[hulu-bao] V3.0 full-character comic slice booted:', W, 'x', H, 'dpr:', dpr);
if (typeof requestAnimationFrame === 'function') requestAnimationFrame(loop);
else render();
