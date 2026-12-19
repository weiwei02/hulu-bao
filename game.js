// 呼噜宝微信小游戏 · 调试预览入口（无 Cocos Creator 编译产物时用于微信开发者工具 MCP 联调）
// 正式工程源码位于 assets/ 目录，Cocos Creator 3.8.3 构建后以 build/wechatgame/ 为准。

const canvas = wx.createCanvas();
const ctx = canvas.getContext('2d');

let W = 844;
let H = 390;
let dpr = 2;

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

const COLORS = {
  bgCream: '#FFF8E8',
  panel: '#FFFDF7',
  outline: '#3D2B1F',
  amber: '#F5B041',
  amberDark: '#D68910',
  sky: '#5DADE2',
  mint: '#58D68D',
  text: '#3D2B1F',
  muted: '#7D6654',
};

const state = {
  screen: 'hub', // 'hub' | 'ep01'
  mode: 'pure',  // 'pure' | 'challenge'
  cluesFound: 0,
  toast: '点击「开始第 1 话」进入调试预览',
};

const hitBoxes = [];

function roundRect(x, y, w, h, r, fill, stroke, lineWidth = 3) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function addButton(id, x, y, w, h, label, bg, fg = COLORS.text) {
  roundRect(x, y, w, h, 14, bg, COLORS.outline, 3);
  ctx.fillStyle = fg;
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2);
  hitBoxes.push({ id, x, y, w, h });
}

function render() {
  hitBoxes.length = 0;

  // 背景
  ctx.fillStyle = COLORS.bgCream;
  ctx.fillRect(0, 0, W, H);

  // 安全区边框（仅调试可见）
  const padX = Math.max(16, Math.round(W * 0.05));
  const padY = Math.max(12, Math.round(H * 0.06));
  roundRect(padX, padY, W - padX * 2, H - padY * 2, 22, COLORS.panel, COLORS.outline, 3);

  // 顶部标题栏
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('呼噜宝 · hulu-bao 微信小游戏大厅', padX + 24, padY + 18);

  const modeLabel = state.mode === 'pure' ? '纯推理模式 (4–7岁)' : '挑战思维模式 (6–10岁)';
  addButton('toggle_mode', W - padX - 210, padY + 14, 190, 38, modeLabel, state.mode === 'pure' ? COLORS.mint : COLORS.amber);

  if (state.screen === 'hub') {
    const cardW = Math.min(340, W - padX * 2 - 48);
    const cardH = Math.min(190, H - padY * 2 - 120);
    const cardX = padX + 24;
    const cardY = padY + 72;
    roundRect(cardX, cardY, cardW, cardH, 18, '#FFF3D1', COLORS.outline, 3);

    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('《呼噜宝侦探》', cardX + 20, cardY + 20);

    ctx.fillStyle = COLORS.muted;
    ctx.font = '14px sans-serif';
    ctx.fillText('第 1 话 · 未来名侦探登场！', cardX + 20, cardY + 52);
    ctx.fillText('6 话波浪难度 · 11×9 迷宫 · 139 项收集', cardX + 20, cardY + 78);

    addButton('start_ep01', cardX + 20, cardY + cardH - 58, 170, 42, '开始第 1 话', COLORS.amber);

    // 右侧分包状态卡
    const infoX = cardX + cardW + 20;
    const infoW = W - padX - 24 - infoX;
    if (infoW > 140) {
      roundRect(infoX, cardY, infoW, cardH, 18, '#F2FAFF', COLORS.outline, 2.5);
      ctx.fillStyle = COLORS.text;
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText('分包与调试状态', infoX + 18, cardY + 22);
      ctx.fillStyle = COLORS.muted;
      ctx.font = '13px sans-serif';
      ctx.fillText('主包预算: ≤ 3.2 MB', infoX + 18, cardY + 56);
      ctx.fillText('侦探核心包: pupu-detective-core', infoX + 18, cardY + 82);
      ctx.fillText('第 1 话迷宫: 11×9 BFS 通过', infoX + 18, cardY + 108);
      ctx.fillText('后续章节: ep02–ep06 占位就绪', infoX + 18, cardY + 134);
    }
  } else {
    // 第 1 话简洁互动调试页
    const boxX = padX + 24;
    const boxY = padY + 74;
    const boxW = W - padX * 2 - 48;
    const boxH = H - padY * 2 - 140;
    roundRect(boxX, boxY, boxW, boxH, 18, '#F5FFF8', COLORS.outline, 3);

    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`第 1 话 · 面包屋拍照搜证 (${state.cluesFound}/3)`, boxX + 20, boxY + 22);

    ctx.fillStyle = COLORS.muted;
    ctx.font = '14px sans-serif';
    const hintRule = state.mode === 'pure' ? '答错 2 次提示 / 迷宫可续时 30s' : '答错 3 次提示 / 挑战 +25% 金币';
    ctx.fillText(`当前模式规则：${hintRule}`, boxX + 20, boxY + 54);

    addButton('find_clue', boxX + 20, boxY + 94, 180, 44, '模拟拍到线索 +1', COLORS.sky, '#FFFFFF');
    addButton('back_hub', boxX + 220, boxY + 94, 130, 44, '返回大厅', '#FFFFFF');
  }

  // 底部状态提示
  ctx.fillStyle = COLORS.muted;
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'bottom';
  ctx.fillText(state.toast, padX + 24, H - padY - 14);
}

wx.onTouchStart((res) => {
  const touch = res.touches && res.touches[0];
  if (!touch) return;
  const { clientX, clientY } = touch;
  for (const btn of hitBoxes) {
    if (clientX >= btn.x && clientX <= btn.x + btn.w && clientY >= btn.y && clientY <= btn.y + btn.h) {
      if (btn.id === 'toggle_mode') {
        state.mode = state.mode === 'pure' ? 'challenge' : 'pure';
        state.toast = `已切换至：${state.mode === 'pure' ? '纯推理模式' : '挑战思维模式'}`;
      } else if (btn.id === 'start_ep01') {
        state.screen = 'ep01';
        state.toast = '已进入第 1 话「呼噜宝·未来名侦探登场！」调试视图';
      } else if (btn.id === 'find_clue') {
        state.cluesFound = Math.min(3, state.cluesFound + 1);
        state.toast = state.cluesFound >= 3 ? '3 个关键线索已集齐！可进入拼画像环节' : `咔嚓！已找到 ${state.cluesFound}/3 个线索`;
      } else if (btn.id === 'back_hub') {
        state.screen = 'hub';
        state.toast = '已返回大厅';
      }
      render();
      break;
    }
  }
});

console.log('[hulu-bao] Mini Game preview booted:', W, 'x', H, 'dpr:', dpr);
render();
