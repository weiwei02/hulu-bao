const { COLORS, roundRect, drawButton, drawSpeechBubble } = require('../ui/draw-utils');
const { drawPupuDetective, drawBrown, drawAvatar } = require('../ui/characters');
const { HAIR_OPTIONS, OUTFIT_OPTIONS, SIDE_CLIENTS, NOTEBOOK_SHOP } = require('../data/ep01');

function drawTopBar(ctx, hitBoxes, W, padX, padY, state, titleText, showBack) {
  let titleX = padX + 16;
  if (showBack) {
    drawButton(ctx, hitBoxes, 'back_hub', padX + 12, padY + 10, 68, 32, '‹ 大厅', '#FFFFFF', COLORS.text, 13);
    titleX = padX + 90;
  }
  ctx.fillStyle = COLORS.text;
  ctx.font = `bold ${W >= 960 ? 20 : 16}px sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(titleText, titleX, padY + 26);

  const modeW = W >= 960 ? 186 : 154;
  const modeLabel = state.mode === 'pure' ? '纯推理 (4–7岁)' : '挑战思维 (6–10岁)';
  drawButton(ctx, hitBoxes, 'toggle_mode', W - padX - modeW - 12, padY + 9, modeW, 34, modeLabel, state.mode === 'pure' ? COLORS.mint : COLORS.amber, COLORS.text, 12);

  ctx.fillStyle = COLORS.amberDark;
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`💰 ${state.save.coins}`, W - padX - modeW - 22, padY + 26);
}

function renderHub(ctx, hitBoxes, W, H, padX, padY, state, t) {
  drawTopBar(ctx, hitBoxes, W, padX, padY, state, '呼噜宝 · hulu-bao', false);
  const top = padY + 56;
  const innerH = H - padY - 38 - top;
  const leftW = Math.round((W - padX * 2 - 42) * 0.56);
  const lx = padX + 14;

  // 主卡片：呼噜宝侦探
  roundRect(ctx, lx, top, leftW, innerH, 18, COLORS.amberSoft, COLORS.outline, 2.8, 4);
  ctx.fillStyle = COLORS.text;
  ctx.font = `bold ${W >= 960 ? 24 : 19}px sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('《呼噜宝侦探》', lx + 18, top + 16);
  ctx.fillStyle = COLORS.muted;
  ctx.font = '13px sans-serif';
  ctx.fillText('第 1 话 · 呼噜宝·未来名侦探登场！', lx + 18, top + 48);

  // 双主角 Q 版动态立绘（呼噜宝 + 直立布朗）
  const charScale = W >= 960 ? 48 : 34;
  drawPupuDetective(ctx, lx + leftW * 0.62, top + innerH * 0.52, charScale, t);
  drawBrown(ctx, lx + leftW * 0.84, top + innerH * 0.56, charScale * 0.88, t);

  // 底部按钮
  drawButton(ctx, hitBoxes, 'start_ep01', lx + 18, top + innerH - 54, Math.min(156, leftW - 36), 40, '开始第 1 话', COLORS.amber, COLORS.text, 14);
  if (leftW > 300) {
    drawButton(ctx, hitBoxes, 'open_stories', lx + 184, top + innerH - 54, 126, 40, '10 篇剧情图', COLORS.purpleSoft, COLORS.text, 13);
  }

  // 右侧：秘密侦探手册进度卡片
  const rx = lx + leftW + 14;
  const rw = W - padX - 14 - rx;
  roundRect(ctx, rx, top, rw, innerH, 18, COLORS.skySoft, COLORS.outline, 2.8, 4);
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('秘密侦探手册', rx + 16, top + 16);

  const unlockedCount = (state.save.unlockedShop || []).length;
  ctx.fillStyle = COLORS.muted;
  ctx.font = '13px sans-serif';
  const lines = [
    `通关次数：${state.save.clearedCount || 0}`,
    `最高推理：${state.save.bestInference || 0} / 100`,
    `最高迷宫：${state.save.bestMazeScore || 0}`,
    `呼噜印记：${(state.save.buttMarks || []).length} / 4`,
    `迷路小鸭：${state.save.duckFound ? 1 : 0} / 1`,
    `已购图鉴：${unlockedCount} / ${NOTEBOOK_SHOP.length}`,
  ];
  lines.forEach((line, i) => {
    ctx.fillText(line, rx + 16, top + 46 + i * 22);
  });

  drawButton(ctx, hitBoxes, 'open_notebook', rx + 16, top + innerH - 54, Math.floor((rw - 40) / 2), 38, '打开手册', COLORS.purpleSoft, COLORS.text, 13);
  drawButton(ctx, hitBoxes, 'quick_maze', rx + 24 + Math.floor((rw - 40) / 2), top + innerH - 54, Math.floor((rw - 40) / 2), 38, '刷迷宫', COLORS.sky, '#FFFFFF', 13);
}

function renderAvatar(ctx, hitBoxes, W, H, padX, padY, state, t) {
  drawTopBar(ctx, hitBoxes, W, padX, padY, state, '1/5 · 委托开场与定制小助手', true);
  const top = padY + 56;
  const innerH = H - padY - 38 - top;

  const lx = padX + 14;
  const leftW = Math.round((W - padX * 2 - 42) * 0.4);
  roundRect(ctx, lx, top, leftW, innerH, 16, COLORS.amberSoft, COLORS.outline, 2.5, 3);
  drawAvatar(ctx, lx + leftW / 2, top + innerH * 0.42, Math.min(58, innerH * 0.25), state.avatar.hair, state.avatar.outfit, t);
  drawPupuDetective(ctx, lx + leftW * 0.2, top + innerH * 0.54, 24, t);
  drawBrown(ctx, lx + leftW * 0.8, top + innerH * 0.56, 22, t);
  drawSpeechBubble(ctx, lx + 12, top + innerH - 64, leftW - 24, 50, '呼噜宝', '欢迎加入！面包店刚丢了宝贝，快出发吧！');

  const rx = lx + leftW + 14;
  const rw = W - padX - 14 - rx;
  roundRect(ctx, rx, top, rw, innerH, 16, COLORS.panel, COLORS.outline, 2.5, 3);

  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('选择发型', rx + 16, top + 18);
  const hbw = Math.floor((rw - 32 - 24) / 4);
  HAIR_OPTIONS.forEach((opt, i) => {
    const active = state.avatar.hair === opt.id;
    drawButton(ctx, hitBoxes, `hair_${opt.id}`, rx + 16 + i * (hbw + 8), top + 38, hbw, 34, opt.label, active ? COLORS.amber : '#FFFFFF', COLORS.text, 13);
  });

  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('选择制服配色', rx + 16, top + 88);
  const obw = Math.floor((rw - 32 - 24) / 4);
  OUTFIT_OPTIONS.forEach((opt, i) => {
    const active = state.avatar.outfit === opt.id;
    drawButton(ctx, hitBoxes, `outfit_${opt.id}`, rx + 16 + i * (obw + 8), top + 108, obw, 34, opt.label, active ? opt.hex : '#FFFFFF', active ? '#FFFFFF' : COLORS.text, 13);
  });

  drawButton(ctx, hitBoxes, 'go_story', rx + 16, top + innerH - 52, Math.min(220, rw - 32), 40, '听委托开场剧情 ›', COLORS.mint, COLORS.text, 15);
}

function renderExplore(ctx, hitBoxes, W, H, padX, padY, state, t) {
  const doneCount = Object.keys(state.sideDone).length;
  drawTopBar(ctx, hitBoxes, W, padX, padY, state, `2/5 · 小镇探索 (${doneCount}/3 委托)`, true);
  const top = padY + 56;
  const innerH = H - padY - 38 - top;
  const bx = padX + 14;
  const bw = W - padX * 2 - 28;

  // 天空 + 草地街道场景
  roundRect(ctx, bx, top, bw, innerH, 16, '#D6EAF8', COLORS.outline, 2.5, 3);
  ctx.save();
  roundRect(ctx, bx + 2, top + 2, bw - 4, innerH - 4, 14, null, null, 0);
  ctx.clip();
  ctx.fillStyle = '#E8F6F3';
  ctx.fillRect(bx, top + innerH * 0.44, bw, innerH * 0.56);
  ctx.fillStyle = '#F5E4C3';
  ctx.fillRect(bx, top + innerH * 0.68, bw, innerH * 0.32);

  // 小脚印导航线（引导玩家去面包店）
  if (state.showGuide) {
    ctx.fillStyle = 'rgba(214,137,16,0.55)';
    for (let i = 0; i < 8; i++) {
      const fx = bx + bw * 0.14 + i * (bw * 0.085);
      const fy = top + innerH * 0.8 + (i % 2 === 0 ? -4 : 4);
      ctx.beginPath();
      ctx.ellipse(fx, fy, 6, 3.5, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 建筑色块
  const blds = [
    { x: 0.08, w: 0.22, color: '#FDEBD0', roof: '#E67E22', name: '幸运猫咖啡馆' },
    { x: 0.38, w: 0.24, color: '#FFF3D1', roof: '#D35400', name: '案发·面包屋' },
    { x: 0.70, w: 0.22, color: '#EBF5FB', roof: '#2E86C1', name: '街角邮筒区' },
  ];
  blds.forEach((b) => {
    const x = bx + bw * b.x;
    const w = bw * b.w;
    const h = innerH * 0.34;
    const y = top + innerH * 0.24;
    roundRect(ctx, x, y, w, h, 8, b.color, COLORS.outline, 2);
    roundRect(ctx, x - 6, y - 14, w + 12, 20, 6, b.roof, COLORS.outline, 2);
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.name, x + w / 2, y + 20);
  });

  // 3 位支线委托人按钮
  SIDE_CLIENTS.forEach((c) => {
    const done = Boolean(state.sideDone[c.id]);
    const cx = bx + bw * c.rx;
    const cy = top + innerH * c.ry;
    drawButton(
      ctx,
      hitBoxes,
      `side_${c.id}`,
      cx - 66,
      cy - 18,
      132,
      36,
      done ? `✓ ${c.icon} 已完成` : `${c.icon} 委托 (+${c.coins})`,
      done ? COLORS.mintSoft : '#FFFFFF',
      COLORS.text,
      12
    );
  });

  // 彩蛋：迷路小鸭子
  if (!state.save.duckFound) {
    const dx = bx + bw * 0.9;
    const dy = top + innerH * 0.8 + Math.sin(t * 5) * 3;
    drawButton(ctx, hitBoxes, 'found_duck', dx - 34, dy - 16, 68, 32, '🐥 小鸭', '#FFF59D', COLORS.text, 12);
  }

  // 主角团站在路边
  drawPupuDetective(ctx, bx + 48, top + innerH * 0.78, 22, t);
  drawBrown(ctx, bx + 84, top + innerH * 0.8, 20, t);

  ctx.restore();

  // 底部按钮：小脚印导航 + 进入面包屋拍照
  drawButton(ctx, hitBoxes, 'toggle_guide', bx + 16, top + innerH - 46, 134, 34, state.showGuide ? '隐藏小脚印' : '小脚印导航', COLORS.amberSoft, COLORS.text, 12);
  drawButton(ctx, hitBoxes, 'go_photo', bx + bw - 196, top + innerH - 46, 180, 36, '进入面包屋搜证 ›', COLORS.mint, COLORS.text, 14);
}

function renderNotebook(ctx, hitBoxes, W, H, padX, padY, state) {
  drawTopBar(ctx, hitBoxes, W, padX, padY, state, '秘密侦探手册 · 图鉴与商店', true);
  const top = padY + 56;
  const innerH = H - padY - 38 - top;
  const bx = padX + 14;
  const bw = W - padX * 2 - 28;
  roundRect(ctx, bx, top, bw, innerH, 16, COLORS.panel, COLORS.outline, 2.5, 3);

  const unlocked = state.save.unlockedShop || [];
  const cols = W >= 900 ? 3 : 2;
  const gap = 12;
  const cardW = Math.floor((bw - 32 - gap * (cols - 1)) / cols);
  const cardH = Math.min(82, Math.floor((innerH - 56) / Math.ceil(NOTEBOOK_SHOP.length / cols)));

  NOTEBOOK_SHOP.forEach((item, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = bx + 16 + col * (cardW + gap);
    const y = top + 16 + row * (cardH + gap);
    const owned = unlocked.includes(item.id);
    roundRect(ctx, x, y, cardW, cardH, 12, owned ? COLORS.mintSoft : COLORS.amberSoft, COLORS.outline, 2);
    ctx.fillStyle = COLORS.amberDark;
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(item.cat, x + 12, y + 10);
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(item.name, x + 12, y + 26);

    drawButton(
      ctx,
      hitBoxes,
      `buy_${item.id}`,
      x + 12,
      y + cardH - 34,
      cardW - 24,
      26,
      owned ? '✓ 已收录' : `兑换 💰${item.cost}`,
      owned ? COLORS.mint : '#FFFFFF',
      COLORS.text,
      11
    );
  });
}

module.exports = {
  drawTopBar,
  renderHub,
  renderAvatar,
  renderExplore,
  renderNotebook,
};
