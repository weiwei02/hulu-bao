// 呼噜宝微信小游戏 · 第 1 话可完整通关垂直切片（零外部依赖 Canvas 2D 预览）
// 正式 Cocos Creator 3.8.3 工程源码位于 assets/ 目录。
// 流程：大厅 -> 自定义见习小助手 -> 面包屋拍照变焦取景 -> 嫌犯拼画像 -> 11x9 机关迷宫追捕 -> 结算存档。

const canvas = wx.createCanvas();
const ctx = canvas.getContext('2d');

let W = 844;
let H = 390;
let dpr = 2;

const COLORS = {
  bgCream: '#FFF8E8',
  panel: '#FFFDF7',
  outline: '#3D2B1F',
  amber: '#F5B041',
  amberSoft: '#FFF3D1',
  sky: '#5DADE2',
  skySoft: '#EBF6FD',
  mint: '#58D68D',
  mintSoft: '#F0FFF5',
  berry: '#EC7063',
  berrySoft: '#FDEDEC',
  purple: '#9B59B6',
  text: '#3D2B1F',
  muted: '#7D6654',
  wall: '#8D6E63',
  floor: '#FBEED7',
};

const STORAGE_KEY = 'hulubao_ep01_preview_save_v1';

const HAIR_OPTIONS = [
  { id: 'round', label: '圆顶' },
  { id: 'ponytail', label: '马尾' },
  { id: 'curly', label: '卷毛' },
  { id: 'cap', label: '报童帽' },
];

const OUTFIT_OPTIONS = [
  { id: 'sky', label: '天蓝', hex: '#5DADE2' },
  { id: 'mint', label: '薄荷', hex: '#58D68D' },
  { id: 'amber', label: '琥珀', hex: '#F5B041' },
  { id: 'berry', label: '莓果', hex: '#EC7063' },
];

const PHOTO_TARGETS = [
  {
    id: 'flour',
    label: '面粉小脚印',
    rx: 0.34,
    ry: 0.74,
    r: 0.085,
    minZoom: 1.2,
    isClue: true,
    msg: '咔嚓！面粉脚印拍进证物袋啦！',
  },
  {
    id: 'spoon',
    label: '紫薯泥小勺',
    rx: 0.62,
    ry: 0.56,
    r: 0.08,
    minZoom: 1.4,
    isClue: true,
    msg: '咔嚓！沾着紫薯泥的小勺子！',
  },
  {
    id: 'ribbon',
    label: '掉落的蓝丝带',
    rx: 0.25,
    ry: 0.43,
    r: 0.08,
    minZoom: 1.3,
    isClue: true,
    msg: '咔嚓！柜台边挂着一根蓝丝带！',
  },
  {
    id: 'toast',
    label: '烤焦的吐司',
    rx: 0.80,
    ry: 0.33,
    r: 0.09,
    minZoom: 1.0,
    isClue: false,
    msg: '呼噜噜，这是店长烤糊的早饭吐司哦！',
  },
];

const SKETCH_SLOTS = [
  {
    id: 'headwear',
    title: '帽子或发饰',
    options: [
      { id: 'blue_hat', label: '蓝丝带小礼帽', correct: true, hint: '提示：看看证物袋里的蓝丝带' },
      { id: 'chef_hat', label: '白色高厨师帽', correct: false, wrongMsg: '噗噗，店长戴着厨师帽一直在柜台后呢！' },
    ],
  },
  {
    id: 'bag',
    title: '随身物品',
    options: [
      { id: 'paper_bag', label: '沾面粉的牛皮纸袋', correct: true, hint: '提示：地上掉的是白白的面粉' },
      { id: 'empty_box', label: '干净的空铁盒', correct: false, wrongMsg: '空铁盒里什么面包屑都没有呀！' },
    ],
  },
];

const CHALLENGE_LOCK = {
  prompt: '面包盘原有 8 个胡萝卜面包，偷走后剩 3 个，小偷拿走几个？',
  choices: ['4 个', '5 个', '6 个'],
  answerIdx: 1,
};

const MAZE_GRID = [
  '###########',
  '#S..#.....#',
  '#.#.#.###.#',
  '#.#...#...#',
  '#.###.#.#.#',
  '#...#.#.#.#',
  '###.#...#.#',
  '#.....#..G#',
  '###########',
];
const MAZE_W = 11;
const MAZE_H = 9;
const MAZE_START = { x: 1, y: 1 };
const MAZE_GOAL = { x: 9, y: 7 };

const MAZE_GIMMICKS = [
  { id: 'excavator_b', type: 'excavator', label: '挖机B', x: 5, y: 3, opens: 'gate_main' },
  { id: 'gate_main', type: 'gate', label: '铁门', x: 8, y: 7 },
  { id: 'lift_a', type: 'lift', label: '梯A', x: 1, y: 5, tx: 5, ty: 1 },
  { id: 'lift_c', type: 'lift', label: '梯C', x: 7, y: 3, tx: 9, ty: 5 },
];

const MAZE_ITEMS = [
  { id: 'pie_1', type: 'pie', label: '派', x: 2, y: 1, score: 400, coins: 10 },
  { id: 'pie_2', type: 'pie', label: '派', x: 6, y: 1, score: 400, coins: 10 },
  { id: 'mark_f', type: 'mark', label: '印', x: 4, y: 3, score: 800, coins: 25 },
  { id: 'mark_r1', type: 'mark', label: '印', x: 1, y: 3, score: 600, coins: 20 },
  { id: 'mark_r2', type: 'mark', label: '印', x: 5, y: 7, score: 600, coins: 20 },
  { id: 'mark_r3', type: 'mark', label: '印', x: 9, y: 2, score: 600, coins: 20 },
];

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
    clearedCount: 0,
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
  screen: 'hub', // 'hub' | 'avatar' | 'photo' | 'sketch' | 'maze' | 'result'
  mode: 'pure',  // 'pure' | 'challenge'
  save: loadSave(),
  avatar: { hair: 'round', outfit: 'sky' },
  toast: '点击「开始第 1 话」开启完整流程体验',

  // photo state
  zoom: 1.0,
  photoFound: {},
  photoMiss: 0,
  flashAlpha: 0,

  // sketch state
  sketchPicked: {},
  lockPicked: -1,
  sketchWrongs: 0,

  // maze state
  player: { x: MAZE_START.x, y: MAZE_START.y },
  gateOpen: false,
  itemsTaken: {},
  mazeScore: 0,
  timeLeft: 120,
  overtimeUsed: false,
  mazeTimer: null,

  // result state
  result: null,
};

let hitBoxes = [];
let photoViewport = null;
let mazeMetrics = null;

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

function startMazeRun() {
  stopMazeTimer();
  state.screen = 'maze';
  state.player = { x: MAZE_START.x, y: MAZE_START.y };
  state.gateOpen = false;
  state.itemsTaken = {};
  state.mazeScore = 0;
  state.timeLeft = 120;
  state.overtimeUsed = false;
  state.toast = '方向键或点相邻格移动，先踩「挖机B」开铁门！';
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
      } else {
        finishEpisode(false);
        return;
      }
    }
    render();
  }, 1000);
}

function roundRect(x, y, w, h, r, fill, stroke, lw = 2.5) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

function btn(id, x, y, w, h, label, bg, fg = COLORS.text, fontSize = 14) {
  roundRect(x, y, w, h, Math.min(12, h / 2), bg, COLORS.outline, 2.5);
  ctx.fillStyle = fg;
  ctx.font = `bold ${fontSize}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 0.5);
  hitBoxes.push({ id, x, y, w, h });
}

function drawAvatar(cx, cy, s, hair, outfitId) {
  const outfit = (OUTFIT_OPTIONS.find((o) => o.id === outfitId) || OUTFIT_OPTIONS[0]).hex;
  // body
  roundRect(cx - s * 0.42, cy + s * 0.25, s * 0.84, s * 0.65, s * 0.22, outfit, COLORS.outline, 2.5);
  // badge
  ctx.beginPath();
  ctx.arc(cx + s * 0.16, cy + s * 0.48, s * 0.1, 0, Math.PI * 2);
  ctx.fillStyle = '#FFE066';
  ctx.fill();
  ctx.strokeStyle = COLORS.outline;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // head
  ctx.beginPath();
  ctx.arc(cx, cy - s * 0.08, s * 0.42, 0, Math.PI * 2);
  ctx.fillStyle = '#FFE0C4';
  ctx.fill();
  ctx.strokeStyle = COLORS.outline;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // hair
  ctx.fillStyle = '#5C4033';
  if (hair === 'cap') {
    roundRect(cx - s * 0.44, cy - s * 0.55, s * 0.88, s * 0.28, s * 0.14, '#4A6FA5', COLORS.outline, 2);
    ctx.beginPath();
    ctx.ellipse(cx + s * 0.26, cy - s * 0.3, s * 0.32, s * 0.09, 0.08, 0, Math.PI * 2);
    ctx.fillStyle = '#4A6FA5';
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(cx, cy - s * 0.18, s * 0.42, Math.PI, Math.PI * 2);
    ctx.fill();
    if (hair === 'ponytail') {
      ctx.beginPath();
      ctx.ellipse(cx + s * 0.46, cy - s * 0.14, s * 0.16, s * 0.24, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (hair === 'curly') {
      for (const ox of [-0.28, 0, 0.28]) {
        ctx.beginPath();
        ctx.arc(cx + s * ox, cy - s * 0.46, s * 0.14, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  // eyes & smile
  ctx.fillStyle = COLORS.outline;
  ctx.beginPath();
  ctx.arc(cx - s * 0.14, cy - s * 0.04, s * 0.045, 0, Math.PI * 2);
  ctx.arc(cx + s * 0.14, cy - s * 0.04, s * 0.045, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy + s * 0.06, s * 0.1, 0.15, Math.PI - 0.15);
  ctx.stroke();
}

function drawTopBar(padX, padY, titleText, showBack) {
  let titleX = padX + 18;
  if (showBack) {
    btn('back_hub', padX + 14, padY + 11, 66, 32, '‹ 大厅', '#FFFFFF', COLORS.text, 13);
    titleX = padX + 90;
  }
  ctx.fillStyle = COLORS.text;
  ctx.font = `bold ${W >= 960 ? 21 : 17}px sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(titleText, titleX, padY + 27);

  const modeW = W >= 960 ? 190 : 158;
  const modeLabel = state.mode === 'pure' ? '纯推理 (4–7岁)' : '挑战思维 (6–10岁)';
  btn('toggle_mode', W - padX - modeW - 14, padY + 10, modeW, 34, modeLabel, state.mode === 'pure' ? COLORS.mint : COLORS.amber, COLORS.text, 12);

  const coinText = `💰 ${state.save.coins}`;
  ctx.fillStyle = COLORS.muted;
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(coinText, W - padX - modeW - 26, padY + 27);
}

function renderHub(padX, padY) {
  drawTopBar(padX, padY, '呼噜宝 · hulu-bao 大厅', false);
  const top = padY + 56;
  const innerH = H - padY - 40 - top;
  const leftW = Math.round((W - padX * 2 - 44) * 0.54);
  const cardX = padX + 16;

  // Main Episode 1 Card
  roundRect(cardX, top, leftW, innerH, 16, COLORS.amberSoft, COLORS.outline, 2.5);
  ctx.fillStyle = COLORS.text;
  ctx.font = `bold ${W >= 960 ? 22 : 18}px sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('《呼噜宝侦探》', cardX + 18, top + 16);

  ctx.fillStyle = COLORS.muted;
  ctx.font = '13px sans-serif';
  ctx.fillText('第 1 话 · 呼噜宝·未来名侦探登场！', cardX + 18, top + 46);
  ctx.fillText('定制助手 → 拍照搜证 → 拼画像 → 11×9 迷宫', cardX + 18, top + 70);

  drawAvatar(cardX + leftW - 58, top + Math.min(82, innerH * 0.42), W >= 960 ? 48 : 38, state.avatar.hair, state.avatar.outfit);

  btn('start_ep01', cardX + 18, top + innerH - 54, Math.min(180, leftW - 36), 40, '开始第 1 话', COLORS.amber, COLORS.text, 15);

  // Right Notebook Summary Card
  const rx = cardX + leftW + 12;
  const rw = W - padX - 16 - rx;
  roundRect(rx, top, rw, innerH, 16, COLORS.skySoft, COLORS.outline, 2.5);
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('秘密侦探手册 · 进度', rx + 16, top + 16);

  ctx.fillStyle = COLORS.muted;
  ctx.font = '13px sans-serif';
  const lines = [
    `已通关次数：${state.save.clearedCount}`,
    `最高推理分：${state.save.bestInference} / 100`,
    `最高迷宫分：${state.save.bestMazeScore}`,
    `呼噜印记：${(state.save.buttMarks || []).length} / 4`,
    `迷宫校验：11×9 BFS 可达`,
  ];
  lines.forEach((line, i) => {
    ctx.fillText(line, rx + 16, top + 48 + i * 24);
  });

  btn('quick_maze', rx + 16, top + innerH - 54, Math.min(150, rw - 32), 38, '直达迷宫重玩', COLORS.sky, '#FFFFFF', 13);
}

function renderAvatar(padX, padY) {
  drawTopBar(padX, padY, '1/4 · 自定义见习小助手', true);
  const top = padY + 56;
  const innerH = H - padY - 40 - top;

  const leftW = Math.round((W - padX * 2 - 44) * 0.36);
  const lx = padX + 16;
  roundRect(lx, top, leftW, innerH, 16, COLORS.amberSoft, COLORS.outline, 2.5);
  drawAvatar(lx + leftW / 2, top + innerH * 0.42, Math.min(62, innerH * 0.28), state.avatar.hair, state.avatar.outfit);
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('见习小助手', lx + leftW / 2, top + innerH - 22);

  const rx = lx + leftW + 12;
  const rw = W - padX - 16 - rx;
  roundRect(rx, top, rw, innerH, 16, COLORS.panel, COLORS.outline, 2.5);

  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('选择发型', rx + 16, top + 20);
  const hbw = Math.floor((rw - 32 - 24) / 4);
  HAIR_OPTIONS.forEach((opt, i) => {
    const active = state.avatar.hair === opt.id;
    btn(`hair_${opt.id}`, rx + 16 + i * (hbw + 8), top + 38, hbw, 34, opt.label, active ? COLORS.amber : '#FFFFFF', COLORS.text, 13);
  });

  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('选择制服配色', rx + 16, top + 90);
  const obw = Math.floor((rw - 32 - 24) / 4);
  OUTFIT_OPTIONS.forEach((opt, i) => {
    const active = state.avatar.outfit === opt.id;
    btn(`outfit_${opt.id}`, rx + 16 + i * (obw + 8), top + 108, obw, 34, opt.label, active ? opt.hex : '#FFFFFF', active ? '#FFFFFF' : COLORS.text, 13);
  });

  btn('go_photo', rx + 16, top + innerH - 52, Math.min(200, rw - 32), 40, '出发去面包屋！ ›', COLORS.mint, COLORS.text, 15);
}

function renderPhoto(padX, padY) {
  const foundCount = Object.keys(state.photoFound).length;
  drawTopBar(padX, padY, `2/4 · 面包屋拍照搜证 (${foundCount}/3)`, true);
  const top = padY + 56;
  const innerH = H - padY - 40 - top;

  const sceneW = Math.round((W - padX * 2 - 44) * 0.72);
  const sx = padX + 16;
  photoViewport = { x: sx, y: top, w: sceneW, h: innerH };

  // Bakery background scene
  roundRect(sx, top, sceneW, innerH, 16, '#F7E5C8', COLORS.outline, 2.5);
  // Wall / floor split
  ctx.save();
  roundRect(sx + 2, top + 2, sceneW - 4, innerH - 4, 14, null, null, 0);
  ctx.clip();
  ctx.fillStyle = '#FFECC7';
  ctx.fillRect(sx, top, sceneW, innerH * 0.56);
  ctx.fillStyle = '#E8CFA6';
  ctx.fillRect(sx, top + innerH * 0.56, sceneW, innerH * 0.44);
  // Counter
  roundRect(sx + sceneW * 0.14, top + innerH * 0.36, sceneW * 0.72, innerH * 0.24, 10, '#C99663', COLORS.outline, 2);
  // Shelf oven
  roundRect(sx + sceneW * 0.72, top + innerH * 0.18, sceneW * 0.18, innerH * 0.26, 8, '#A1887F', COLORS.outline, 2);

  // Draw clue / distractor icons
  const threshold = state.mode === 'pure' ? 2 : 3;
  const hintTarget = state.photoMiss >= threshold ? PHOTO_TARGETS.find((t) => t.isClue && !state.photoFound[t.id]) : null;

  for (const t of PHOTO_TARGETS) {
    const px = sx + t.rx * sceneW;
    const py = top + t.ry * innerH;
    const isFound = Boolean(state.photoFound[t.id]);

    if (hintTarget && hintTarget.id === t.id) {
      ctx.beginPath();
      ctx.arc(px, py, 26, 0, Math.PI * 2);
      ctx.strokeStyle = COLORS.mint;
      ctx.lineWidth = 4;
      ctx.stroke();
    }

    if (t.id === 'flour') {
      ctx.fillStyle = '#FFFFFF';
      for (const [dx, dy] of [[-10, 4], [2, -4], [14, 6]]) {
        ctx.beginPath();
        ctx.ellipse(px + dx, py + dy, 8, 5, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (t.id === 'spoon') {
      ctx.strokeStyle = COLORS.outline;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px - 14, py + 8);
      ctx.lineTo(px + 10, py - 8);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(px + 12, py - 10, 7, 0, Math.PI * 2);
      ctx.fillStyle = COLORS.purple;
      ctx.fill();
      ctx.stroke();
    } else if (t.id === 'ribbon') {
      ctx.fillStyle = COLORS.sky;
      roundRect(px - 14, py - 5, 28, 10, 5, COLORS.sky, COLORS.outline, 2);
    } else if (t.id === 'toast') {
      roundRect(px - 16, py - 14, 32, 26, 6, '#6E473B', COLORS.outline, 2);
    }

    if (isFound) {
      ctx.beginPath();
      ctx.arc(px, py, 16, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(88,214,141,0.35)';
      ctx.fill();
      ctx.strokeStyle = '#1E8449';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(isFound ? `✓ ${t.label}` : t.label, px, py + 24);
  }

  // Camera viewfinder corners
  ctx.strokeStyle = 'rgba(61,43,31,0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(sx + 14, top + 14, sceneW - 28, innerH - 28);
  ctx.fillStyle = 'rgba(61,43,31,0.75)';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`取景倍率：${state.zoom.toFixed(1)}×`, sx + 22, top + 30);

  if (state.flashAlpha > 0.02) {
    ctx.fillStyle = `rgba(255,255,255,${state.flashAlpha})`;
    ctx.fillRect(sx, top, sceneW, innerH);
  }
  ctx.restore();

  // Right Controls
  const rx = sx + sceneW + 12;
  const rw = W - padX - 16 - rx;
  roundRect(rx, top, rw, innerH, 16, COLORS.panel, COLORS.outline, 2.5);
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('镜头变焦', rx + 12, top + 18);

  [1.0, 1.4, 1.8].forEach((z, idx) => {
    const active = Math.abs(state.zoom - z) < 0.05;
    btn(`zoom_${z}`, rx + 12, top + 34 + idx * 36, rw - 24, 30, `${z.toFixed(1)}× 变焦`, active ? COLORS.sky : '#FFFFFF', active ? '#FFFFFF' : COLORS.text, 12);
  });

  if (foundCount >= 3) {
    btn('go_sketch', rx + 12, top + innerH - 50, rw - 24, 38, '去拼画像 ›', COLORS.mint, COLORS.text, 14);
  } else {
    ctx.fillStyle = COLORS.muted;
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('放大到 ≥1.4× 后', rx + 12, top + innerH - 36);
    ctx.fillText('点画面里的线索拍照', rx + 12, top + innerH - 20);
  }
}

function renderSketch(padX, padY) {
  drawTopBar(padX, padY, '3/4 · 证词整合与嫌犯拼画像', true);
  const top = padY + 56;
  const innerH = H - padY - 40 - top;
  const boxX = padX + 16;
  const boxW = W - padX * 2 - 32;

  roundRect(boxX, top, boxW, innerH, 16, COLORS.panel, COLORS.outline, 2.5);

  let y = top + 20;
  SKETCH_SLOTS.forEach((slot) => {
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`• ${slot.title}`, boxX + 18, y);
    const optW = Math.floor((boxW - 52) / 2);
    slot.options.forEach((opt, i) => {
      const picked = state.sketchPicked[slot.id] === opt.id;
      const bg = picked ? (opt.correct ? COLORS.mint : COLORS.berrySoft) : '#FFFFFF';
      btn(`sketch_${slot.id}_${opt.id}`, boxX + 18 + i * (optW + 16), y + 14, optW, 34, opt.label, bg, COLORS.text, 13);
    });
    y += 62;
  });

  if (state.mode === 'challenge') {
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`• 挑战暗号锁：${CHALLENGE_LOCK.prompt}`, boxX + 18, y);
    const cw = Math.floor((boxW - 60) / 3);
    CHALLENGE_LOCK.choices.forEach((ch, idx) => {
      const picked = state.lockPicked === idx;
      const bg = picked ? (idx === CHALLENGE_LOCK.answerIdx ? COLORS.mint : COLORS.berrySoft) : COLORS.amberSoft;
      btn(`lock_${idx}`, boxX + 18 + idx * (cw + 12), y + 14, cw, 32, ch, bg, COLORS.text, 13);
    });
  }

  const allSketchOk = SKETCH_SLOTS.every((s) => {
    const pickedId = state.sketchPicked[s.id];
    const opt = s.options.find((o) => o.id === pickedId);
    return opt && opt.correct;
  });
  const lockOk = state.mode !== 'challenge' || state.lockPicked === CHALLENGE_LOCK.answerIdx;

  btn(
    'go_maze',
    boxX + 18,
    top + innerH - 48,
    Math.min(260, boxW - 36),
    38,
    allSketchOk && lockOk ? '画像完成！开始 120s 迷宫追捕 ›' : '完成上方选项后可进入迷宫',
    allSketchOk && lockOk ? COLORS.amber : '#EAECEE',
    COLORS.text,
    13
  );
}

function renderMaze(padX, padY) {
  drawTopBar(padX, padY, `4/4 · 11×9 迷宫 · ${state.timeLeft}s`, true);
  const top = padY + 56;
  const innerH = H - padY - 40 - top;

  const sideW = Math.min(180, Math.round(W * 0.24));
  const availW = W - padX * 2 - 44 - sideW;
  const tile = Math.max(18, Math.floor(Math.min(availW / MAZE_W, innerH / MAZE_H)));
  const gridW = tile * MAZE_W;
  const gridH = tile * MAZE_H;
  const gx = padX + 16 + Math.floor((availW - gridW) / 2);
  const gy = top + Math.floor((innerH - gridH) / 2);
  mazeMetrics = { gx, gy, tile };

  for (let y = 0; y < MAZE_H; y++) {
    for (let x = 0; x < MAZE_W; x++) {
      const ch = MAZE_GRID[y][x];
      const tx = gx + x * tile;
      const ty = gy + y * tile;
      const isWall = ch === '#';
      ctx.fillStyle = isWall ? COLORS.wall : COLORS.floor;
      ctx.fillRect(tx, ty, tile, tile);
      ctx.strokeStyle = 'rgba(61,43,31,0.16)';
      ctx.lineWidth = 1;
      ctx.strokeRect(tx, ty, tile, tile);

      if (ch === 'G') {
        roundRect(tx + 2, ty + 2, tile - 4, tile - 4, 5, COLORS.berry, COLORS.outline, 1.5);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `bold ${Math.max(9, Math.floor(tile * 0.36))}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('盗', tx + tile / 2, ty + tile / 2);
      }
    }
  }

  for (const g of MAZE_GIMMICKS) {
    const tx = gx + g.x * tile;
    const ty = gy + g.y * tile;
    if (g.type === 'gate' && state.gateOpen) continue;
    const color = g.type === 'excavator' ? COLORS.amber : g.type === 'gate' ? '#34495E' : COLORS.sky;
    roundRect(tx + 2, ty + 2, tile - 4, tile - 4, 5, color, COLORS.outline, 1.5);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `bold ${Math.max(8, Math.floor(tile * 0.3))}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(g.label, tx + tile / 2, ty + tile / 2);
  }

  for (const it of MAZE_ITEMS) {
    if (state.itemsTaken[it.id]) continue;
    const cx = gx + (it.x + 0.5) * tile;
    const cy = gy + (it.y + 0.5) * tile;
    ctx.beginPath();
    ctx.arc(cx, cy, tile * 0.28, 0, Math.PI * 2);
    ctx.fillStyle = it.type === 'mark' ? '#FFD54F' : '#BA68C8';
    ctx.fill();
    ctx.strokeStyle = COLORS.outline;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // Player (peach detective icon)
  const px = gx + (state.player.x + 0.5) * tile;
  const py = gy + (state.player.y + 0.5) * tile;
  ctx.beginPath();
  ctx.arc(px, py, tile * 0.36, 0, Math.PI * 2);
  ctx.fillStyle = '#FFCCBC';
  ctx.fill();
  ctx.strokeStyle = COLORS.outline;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = COLORS.text;
  ctx.font = `bold ${Math.max(9, Math.floor(tile * 0.34))}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('探', px, py + 1);

  // Right D-pad & status panel
  const rx = padX + 16 + availW + 12;
  roundRect(rx, top, sideW, innerH, 16, COLORS.panel, COLORS.outline, 2.5);
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`得分：${state.mazeScore}`, rx + 14, top + 20);
  ctx.fillText(`铁门：${state.gateOpen ? '已开启' : '锁定中'}`, rx + 14, top + 40);

  const dSize = Math.min(42, Math.floor((sideW - 36) / 3));
  const dcx = rx + sideW / 2;
  const dcy = top + Math.max(96, innerH * 0.52);
  btn('move_up', dcx - dSize / 2, dcy - dSize - 4, dSize, dSize, '↑', COLORS.skySoft, COLORS.text, 16);
  btn('move_left', dcx - dSize * 1.5 - 4, dcy, dSize, dSize, '←', COLORS.skySoft, COLORS.text, 16);
  btn('move_down', dcx - dSize / 2, dcy + 4, dSize, dSize, '↓', COLORS.skySoft, COLORS.text, 16);
  btn('move_right', dcx + dSize / 2 + 4, dcy, dSize, dSize, '→', COLORS.skySoft, COLORS.text, 16);

  btn('reset_maze', rx + 14, top + innerH - 42, sideW - 28, 30, '复位本屋', '#FFFFFF', COLORS.text, 12);
}

function renderResult(padX, padY) {
  drawTopBar(padX, padY, '第 1 话结算 · 必杀技演出', true);
  const top = padY + 56;
  const innerH = H - padY - 40 - top;
  const boxX = padX + 16;
  const boxW = W - padX * 2 - 32;
  roundRect(boxX, top, boxW, innerH, 16, COLORS.amberSoft, COLORS.outline, 2.5);

  const r = state.result || { inferenceScore: 0, tierLabel: '', mazeScore: 0, rank: 'B', coins: 0, cleared: false };
  ctx.fillStyle = COLORS.text;
  ctx.font = `bold ${W >= 960 ? 24 : 20}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(r.cleared ? `🎉 破案成功！${r.tierLabel}` : '⏰ 时间到啦，再试一次吧！', boxX + boxW / 2, top + 20);

  ctx.font = 'bold 15px sans-serif';
  ctx.fillStyle = COLORS.muted;
  ctx.fillText(`推理分：${r.inferenceScore}/100    迷宫分：${r.mazeScore} (${r.rank} 级)    获得金币：+${r.coins}`, boxX + boxW / 2, top + 66);

  drawAvatar(boxX + boxW / 2, top + innerH * 0.56, 36, state.avatar.hair, state.avatar.outfit);

  btn('replay_maze', boxX + boxW / 2 - 170, top + innerH - 52, 155, 38, '重玩迷宫刷金币', COLORS.sky, '#FFFFFF', 14);
  btn('back_hub', boxX + boxW / 2 + 15, top + innerH - 52, 155, 38, '返回大厅', COLORS.mint, COLORS.text, 14);
}

function render() {
  hitBoxes = [];
  ctx.fillStyle = COLORS.bgCream;
  ctx.fillRect(0, 0, W, H);

  const padX = Math.max(12, Math.round(W * 0.04));
  const padY = Math.max(10, Math.round(H * 0.04));
  roundRect(padX, padY, W - padX * 2, H - padY * 2, 20, COLORS.panel, COLORS.outline, 3);

  if (state.screen === 'hub') renderHub(padX, padY);
  else if (state.screen === 'avatar') renderAvatar(padX, padY);
  else if (state.screen === 'photo') renderPhoto(padX, padY);
  else if (state.screen === 'sketch') renderSketch(padX, padY);
  else if (state.screen === 'maze') renderMaze(padX, padY);
  else if (state.screen === 'result') renderResult(padX, padY);

  // Toast bar
  ctx.fillStyle = COLORS.muted;
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'bottom';
  ctx.fillText(state.toast, padX + 18, H - padY - 10);
}

function moveMaze(dx, dy) {
  const nx = state.player.x + dx;
  const ny = state.player.y + dy;
  if (nx < 0 || ny < 0 || nx >= MAZE_W || ny >= MAZE_H) return;
  if (MAZE_GRID[ny][nx] === '#') {
    state.toast = '哎呀，撞到墙啦！';
    render();
    return;
  }
  const blockingGate = MAZE_GIMMICKS.find((g) => g.type === 'gate' && g.x === nx && g.y === ny && !state.gateOpen);
  if (blockingGate) {
    state.toast = '蓝漆铁门还锁着，先去踩「挖机B」打开它！';
    render();
    return;
  }
  state.player = { x: nx, y: ny };

  for (const g of MAZE_GIMMICKS) {
    if (g.x !== nx || g.y !== ny) continue;
    if (g.type === 'excavator' && !state.gateOpen) {
      state.gateOpen = true;
      state.toast = '轰隆隆！挖掘机 B 已打开蓝漆铁门！';
    } else if (g.type === 'lift') {
      state.player = { x: g.tx, y: g.ty };
      state.toast = `搭乘 ${g.label} 传送成功！`;
    }
  }

  for (const it of MAZE_ITEMS) {
    if (state.itemsTaken[it.id]) continue;
    if (it.x === state.player.x && it.y === state.player.y) {
      state.itemsTaken[it.id] = true;
      state.mazeScore += it.score;
      state.toast = it.type === 'mark' ? `找到呼噜印记！+${it.score} 分` : `捡到紫薯派！+${it.score} 分`;
    }
  }

  if (state.player.x === MAZE_GOAL.x && state.player.y === MAZE_GOAL.y) {
    finishEpisode(true);
    return;
  }
  render();
}

function finishEpisode(cleared) {
  stopMazeTimer();
  const baseInf = SKETCH_SLOTS.filter((s) => {
    const opt = s.options.find((o) => o.id === state.sketchPicked[s.id]);
    return opt && opt.correct;
  }).length;
  const infScore = Math.max(0, Math.min(100, Math.round((baseInf / SKETCH_SLOTS.length) * 100 - state.sketchWrongs * 8)));
  const tierLabel =
    infScore >= 100 ? '完美破案 · 黄金呼噜旋风' :
    infScore >= 70 ? '出色推理 · 经典噗噗一击' :
    infScore >= 40 ? '勉强命中 · 乌龙小噗噗' :
    '搞笑翻车 · 呼噜大打滑';

  const totalMaze = state.mazeScore + (cleared ? 1500 + state.timeLeft * 45 : 0);
  const rank = totalMaze >= 7000 ? 'S' : totalMaze >= 5000 ? 'A' : 'B';

  let coins = MAZE_ITEMS.filter((i) => state.itemsTaken[i.id]).reduce((a, b) => a + b.coins, 0) + (cleared ? 60 : 0);
  if (state.mode === 'challenge') coins = Math.round(coins * 1.25);

  const collectedMarks = MAZE_ITEMS.filter((i) => i.type === 'mark' && state.itemsTaken[i.id]).map((i) => i.id);
  const prevMarks = state.save.buttMarks || [];
  for (const m of collectedMarks) {
    if (!prevMarks.includes(m)) prevMarks.push(m);
  }

  state.save = {
    coins: (state.save.coins || 0) + coins,
    bestInference: Math.max(state.save.bestInference || 0, infScore),
    bestMazeScore: Math.max(state.save.bestMazeScore || 0, totalMaze),
    buttMarks: prevMarks,
    clearedCount: (state.save.clearedCount || 0) + (cleared ? 1 : 0),
  };
  writeSave(state.save);

  state.result = { inferenceScore: infScore, tierLabel, mazeScore: totalMaze, rank, coins, cleared };
  state.screen = 'result';
  state.toast = '成绩与金币已自动保存至本地档案';
  render();
}

function handlePhotoTap(clientX, clientY) {
  if (!photoViewport) return false;
  const { x, y, w, h } = photoViewport;
  if (clientX < x || clientX > x + w || clientY < y || clientY > y + h) return false;
  const rx = (clientX - x) / w;
  const ry = (clientY - y) / h;

  state.flashAlpha = 0.7;
  setTimeout(() => {
    state.flashAlpha = 0;
    render();
  }, 110);

  const hit = PHOTO_TARGETS.find((t) => Math.hypot(rx - t.rx, ry - t.ry) <= t.r);
  if (!hit) {
    state.photoMiss += 1;
    state.toast = '呼噜呼噜，好像没拍到关键东西，换个位置试试吧！';
  } else if (state.zoom < hit.minZoom) {
    state.photoMiss += 1;
    state.toast = `离得有点远，切到 ≥${hit.minZoom.toFixed(1)}× 变焦再拍「${hit.label}」！`;
  } else if (!hit.isClue) {
    state.photoMiss += 1;
    state.toast = hit.msg;
  } else {
    state.photoFound[hit.id] = true;
    state.photoMiss = 0;
    const total = Object.keys(state.photoFound).length;
    state.toast = total >= 3 ? '3 条线索集齐！点击右下角「去拼画像」' : `${hit.msg} (${total}/3)`;
  }
  render();
  return true;
}

wx.onTouchStart((res) => {
  const touch = res.touches && res.touches[0];
  if (!touch) return;
  const { clientX, clientY } = touch;

  for (const b of hitBoxes) {
    if (clientX >= b.x && clientX <= b.x + b.w && clientY >= b.y && clientY <= b.y + b.h) {
      if (b.id === 'toggle_mode') {
        state.mode = state.mode === 'pure' ? 'challenge' : 'pure';
        state.toast = `已切换至：${state.mode === 'pure' ? '纯推理模式 (提示快/可续时)' : '挑战思维模式 (暗号锁/+25%金币)'}`;
      } else if (b.id === 'back_hub') {
        stopMazeTimer();
        state.screen = 'hub';
        state.toast = '已返回大厅';
      } else if (b.id === 'start_ep01') {
        state.screen = 'avatar';
        state.toast = '给见习小助手挑一套造型吧！';
      } else if (b.id === 'quick_maze') {
        startMazeRun();
      } else if (b.id.startsWith('hair_')) {
        state.avatar.hair = b.id.replace('hair_', '');
        state.toast = '发型已更新';
      } else if (b.id.startsWith('outfit_')) {
        state.avatar.outfit = b.id.replace('outfit_', '');
        state.toast = '制服配色已更新';
      } else if (b.id === 'go_photo') {
        state.screen = 'photo';
        state.photoFound = {};
        state.photoMiss = 0;
        state.zoom = 1.0;
        state.toast = '先在右侧选 ≥1.4× 变焦，再点击画面里的 3 条线索';
      } else if (b.id.startsWith('zoom_')) {
        state.zoom = parseFloat(b.id.replace('zoom_', ''));
        state.toast = `取景倍率已切换至 ${state.zoom.toFixed(1)}×`;
      } else if (b.id === 'go_sketch') {
        state.screen = 'sketch';
        state.sketchPicked = {};
        state.lockPicked = -1;
        state.sketchWrongs = 0;
        state.toast = '对照证物，选出嫌犯特征吧！';
      } else if (b.id.startsWith('sketch_')) {
        const parts = b.id.split('_');
        const slotId = parts[1];
        const optId = parts.slice(2).join('_');
        const slot = SKETCH_SLOTS.find((s) => s.id === slotId);
        const opt = slot && slot.options.find((o) => o.id === optId);
        if (opt) {
          state.sketchPicked[slotId] = optId;
          if (opt.correct) {
            state.toast = `好眼力！「${opt.label}」画上去啦！`;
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
        state.toast = idx === CHALLENGE_LOCK.answerIdx ? '暗号锁解开啦！8 - 3 = 5！' : '再算一算：8 个面包剩 3 个哦！';
      } else if (b.id === 'go_maze') {
        const allOk = SKETCH_SLOTS.every((s) => {
          const opt = s.options.find((o) => o.id === state.sketchPicked[s.id]);
          return opt && opt.correct;
        });
        const lockOk = state.mode !== 'challenge' || state.lockPicked === CHALLENGE_LOCK.answerIdx;
        if (allOk && lockOk) {
          startMazeRun();
        } else {
          state.toast = '还有选项没选对呢，再对照证物试试！';
        }
      } else if (b.id === 'move_up') {
        moveMaze(0, -1);
        return;
      } else if (b.id === 'move_down') {
        moveMaze(0, 1);
        return;
      } else if (b.id === 'move_left') {
        moveMaze(-1, 0);
        return;
      } else if (b.id === 'move_right') {
        moveMaze(1, 0);
        return;
      } else if (b.id === 'reset_maze') {
        state.player = { x: MAZE_START.x, y: MAZE_START.y };
        state.gateOpen = false;
        state.toast = '已复位本屋机关位置';
      } else if (b.id === 'replay_maze') {
        startMazeRun();
      }
      render();
      return;
    }
  }

  if (state.screen === 'photo') {
    handlePhotoTap(clientX, clientY);
    return;
  }

  if (state.screen === 'maze' && mazeMetrics) {
    const gx = Math.floor((clientX - mazeMetrics.gx) / mazeMetrics.tile);
    const gy = Math.floor((clientY - mazeMetrics.gy) / mazeMetrics.tile);
    if (Math.abs(gx - state.player.x) + Math.abs(gy - state.player.y) === 1) {
      moveMaze(gx - state.player.x, gy - state.player.y);
    }
  }
});

console.log('[hulu-bao] Episode 1 vertical slice booted:', W, 'x', H, 'dpr:', dpr);
render();
