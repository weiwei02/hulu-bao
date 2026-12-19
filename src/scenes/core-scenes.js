const { COLORS, roundRect, drawButton, drawSpeechBubble } = require('../ui/draw-utils');
const { drawPupuDetective, drawBrown, drawAvatar } = require('../ui/characters');
const { drawComicCover, drawCharacter } = require('../ui/comic-loader');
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
  drawTopBar(ctx, hitBoxes, W, padX, padY, state, '呼噜宝 · 未来名侦探', false);
  const top = padY + 56;
  const innerH = H - padY - 38 - top;
  const leftW = Math.round((W - padX * 2 - 42) * 0.66);
  const lx = padX + 14;

  // 全幅小镇漫画场景 + 完整 Q 版主角团登场（呼噜宝屁屁脸 + 布朗 + 见习小助手）
  roundRect(ctx, lx, top, leftW, innerH, 18, COLORS.amberSoft, COLORS.outline, 2.8, 4);
  ctx.save();
  roundRect(ctx, lx + 2, top + 2, leftW - 4, innerH - 4, 16, null, null, 0);
  ctx.clip();
  drawComicCover(ctx, 'town', lx, top, leftW, innerH);
  const grad = ctx.createLinearGradient(0, top + innerH - 96, 0, top + innerH);
  grad.addColorStop(0, 'rgba(61,43,31,0)');
  grad.addColorStop(1, 'rgba(61,43,31,0.58)');
  ctx.fillStyle = grad;
  ctx.fillRect(lx, top + innerH - 96, leftW, 96);
  ctx.restore();

  const groundY = top + innerH - 58;
  const pupuH = Math.min(innerH * 0.66, 210);
  const brownH = pupuH * 0.78;
  const appH = pupuH * 0.76;

  // 怪盗 U 躲在远景右上屋檐边微笑窥视
  drawCharacter(ctx, 'char_thief', lx + leftW * 0.86, top + innerH * 0.52, pupuH * 0.44, {
    time: t, phase: 2.1, alpha: 0.92, flipX: true, shadow: false,
  });

  // 见习小助手（左侧可点击互动）
  const appBox = drawCharacter(ctx, 'char_apprentice', lx + leftW * 0.2, groundY, appH, {
    time: t, phase: 1.0, bounce: state.bounceChar === 'apprentice',
  });
  if (appBox) hitBoxes.push({ id: 'poke_apprentice', ...appBox });

  // 呼噜宝屁屁脸侦探（C 位主角！可点击互动）
  const pupuBox = drawCharacter(ctx, 'char_pupu', lx + leftW * 0.48, groundY + 6, pupuH, {
    time: t, phase: 0, highlight: true, bounce: state.bounceChar === 'pupu',
  });
  if (pupuBox) hitBoxes.push({ id: 'poke_pupu', ...pupuBox });
  else drawPupuDetective(ctx, lx + leftW * 0.48, groundY - pupuH * 0.4, 42, t);

  // 布朗（右侧助手！可点击互动）
  const brownBox = drawCharacter(ctx, 'char_brown', lx + leftW * 0.74, groundY + 2, brownH, {
    time: t, phase: 1.7, flipX: true, bounce: state.bounceChar === 'brown',
  });
  if (brownBox) hitBoxes.push({ id: 'poke_brown', ...brownBox });
  else drawBrown(ctx, lx + leftW * 0.74, groundY - brownH * 0.4, 34, t);

  // 呼噜宝头顶简洁漫画徽标气泡
  roundRect(ctx, lx + 14, top + 12, Math.min(220, leftW - 28), 46, 14, 'rgba(255,253,247,0.94)', COLORS.outline, 2.2);
  ctx.fillStyle = COLORS.text;
  ctx.font = `bold ${W >= 960 ? 17 : 15}px sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('《呼噜宝侦探》第 1 话', lx + 26, top + 19);
  ctx.fillStyle = COLORS.muted;
  ctx.font = '11px sans-serif';
  ctx.fillText('点角色打招呼 · 屁屁脸侦探登场！', lx + 26, top + 39);

  drawButton(ctx, hitBoxes, 'start_ep01', lx + 16, top + innerH - 50, Math.min(168, leftW - 32), 40, '开始破案', COLORS.amber, COLORS.text, 15);
  if (leftW > 320) {
    drawButton(ctx, hitBoxes, 'open_stories', lx + 196, top + innerH - 50, 124, 40, '10 篇剧情', '#FFFFFF', COLORS.text, 13);
  }

  // 右侧：秘密侦探手册进度卡片
  const rx = lx + leftW + 14;
  const rw = W - padX - 14 - rx;
  roundRect(ctx, rx, top, rw, innerH, 18, COLORS.skySoft, COLORS.outline, 2.8, 4);
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('秘密手册', rx + 14, top + 16);

  const unlockedCount = (state.save.unlockedShop || []).length;
  ctx.fillStyle = COLORS.muted;
  ctx.font = '12px sans-serif';
  const lines = [
    `通关：${state.save.clearedCount || 0} 次`,
    `推理：${state.save.bestInference || 0} 分`,
    `迷宫：${state.save.bestMazeScore || 0}`,
    `印记：${(state.save.buttMarks || []).length} / 4`,
    `小鸭：${state.save.duckFound ? 1 : 0} / 1`,
    `图鉴：${unlockedCount} / ${NOTEBOOK_SHOP.length}`,
  ];
  lines.forEach((line, i) => {
    ctx.fillText(line, rx + 14, top + 44 + i * 22);
  });

  drawButton(ctx, hitBoxes, 'open_notebook', rx + 12, top + innerH - 50, Math.floor((rw - 32) / 2), 38, '图鉴', COLORS.purpleSoft, COLORS.text, 13);
  drawButton(ctx, hitBoxes, 'quick_maze', rx + 20 + Math.floor((rw - 32) / 2), top + innerH - 50, Math.floor((rw - 32) / 2), 38, '刷迷宫', COLORS.sky, '#FFFFFF', 13);
}

function renderAvatar(ctx, hitBoxes, W, H, padX, padY, state, t) {
  drawTopBar(ctx, hitBoxes, W, padX, padY, state, '1/5 · 侦探事务所报到', true);
  const top = padY + 56;
  const innerH = H - padY - 38 - top;

  const lx = padX + 14;
  const leftW = Math.round((W - padX * 2 - 42) * 0.48);
  roundRect(ctx, lx, top, leftW, innerH, 16, COLORS.amberSoft, COLORS.outline, 2.5, 3);
  ctx.save();
  roundRect(ctx, lx + 2, top + 2, leftW - 4, innerH - 4, 14, null, null, 0);
  ctx.clip();
  drawComicCover(ctx, 'office', lx, top, leftW, innerH);
  ctx.fillStyle = 'rgba(255,248,232,0.32)';
  ctx.fillRect(lx, top, leftW, innerH);
  ctx.restore();

  const groundY = top + innerH - 64;
  const charH = Math.min(innerH * 0.62, 185);
  // 事务所里呼噜宝 + 见习小助手 + 布朗 全员到齐！
  drawCharacter(ctx, 'char_pupu', lx + leftW * 0.24, groundY, charH * 0.92, { time: t, phase: 0 });
  const drawnApp = drawCharacter(ctx, 'char_apprentice', lx + leftW * 0.56, groundY + 4, charH, {
    time: t, phase: 0.9, highlight: true,
  });
  if (!drawnApp) {
    drawAvatar(ctx, lx + leftW * 0.56, groundY - charH * 0.4, 48, state.avatar.hair, state.avatar.outfit, t);
  }
  drawCharacter(ctx, 'char_brown', lx + leftW * 0.84, groundY, charH * 0.78, { time: t, phase: 1.8, flipX: true });

  // 在见习小助手胸前叠加上玩家挑选的配色徽章
  const outfitObj = OUTFIT_OPTIONS.find((o) => o.id === state.avatar.outfit) || OUTFIT_OPTIONS[0];
  roundRect(ctx, lx + leftW * 0.56 - 26, top + 12, 52, 22, 11, outfitObj.hex, COLORS.outline, 1.8);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 10px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(outfitObj.label, lx + leftW * 0.56, top + 23);

  drawSpeechBubble(ctx, lx + 12, top + innerH - 54, leftW - 24, 44, '呼噜宝', '欢迎加入事务所！点右侧挑徽章吧！');

  const rx = lx + leftW + 14;
  const rw = W - padX - 14 - rx;
  roundRect(ctx, rx, top, rw, innerH, 16, COLORS.panel, COLORS.outline, 2.5, 3);

  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('选择头饰风格', rx + 16, top + 20);
  const hbw = Math.floor((rw - 32 - 24) / 4);
  HAIR_OPTIONS.forEach((opt, i) => {
    const active = state.avatar.hair === opt.id;
    drawButton(ctx, hitBoxes, `hair_${opt.id}`, rx + 16 + i * (hbw + 8), top + 40, hbw, 36, opt.label, active ? COLORS.amber : '#FFFFFF', COLORS.text, 12);
  });

  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('选择小助手披风徽章', rx + 16, top + 92);
  const obw = Math.floor((rw - 32 - 24) / 4);
  OUTFIT_OPTIONS.forEach((opt, i) => {
    const active = state.avatar.outfit === opt.id;
    drawButton(ctx, hitBoxes, `outfit_${opt.id}`, rx + 16 + i * (obw + 8), top + 112, obw, 36, opt.label, active ? opt.hex : '#FFFFFF', active ? '#FFFFFF' : COLORS.text, 12);
  });

  drawButton(ctx, hitBoxes, 'go_story', rx + 16, top + innerH - 52, Math.min(220, rw - 32), 42, '开始漫画剧情 ›', COLORS.mint, COLORS.text, 15);
}

function renderExplore(ctx, hitBoxes, W, H, padX, padY, state, t) {
  const doneCount = Object.keys(state.sideDone).length;
  drawTopBar(ctx, hitBoxes, W, padX, padY, state, `2/5 · 点角色交互 (${doneCount}/3 委托)`, true);
  const top = padY + 56;
  const innerH = H - padY - 38 - top;
  const bx = padX + 14;
  const bw = W - padX * 2 - 28;

  roundRect(ctx, bx, top, bw, innerH, 16, '#D6EAF8', COLORS.outline, 2.5, 3);
  ctx.save();
  roundRect(ctx, bx + 2, top + 2, bw - 4, innerH - 4, 14, null, null, 0);
  ctx.clip();
  drawComicCover(ctx, 'town', bx, top, bw, innerH);

  // 小脚印导航线（引导玩家从呼噜宝走向面包屋老板！）
  if (state.showGuide) {
    ctx.fillStyle = 'rgba(255,224,102,0.92)';
    ctx.strokeStyle = COLORS.outline;
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 8; i++) {
      const fx = bx + bw * 0.2 + i * (bw * 0.068);
      const fy = top + innerH * 0.84 + (i % 2 === 0 ? -4 : 4);
      ctx.beginPath();
      ctx.ellipse(fx, fy, 6, 3.5, 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();

  const chH = Math.min(innerH * 0.48, 138);
  // 呼噜宝在左前带队
  drawCharacter(ctx, 'char_pupu', bx + bw * 0.12, top + innerH * 0.86, chH * 1.08, { time: t, phase: 0 });

  // 把 3 个支线委托直接绑定在站在小镇里的完整角色立绘上！
  const npcMap = [
    { key: 'char_baker', client: SIDE_CLIENTS[0], rx: 0.34, ry: 0.82 },
    { key: 'char_brown', client: SIDE_CLIENTS[1], rx: 0.56, ry: 0.8 },
    { key: 'char_police', client: SIDE_CLIENTS[2], rx: 0.78, ry: 0.82 },
  ];

  npcMap.forEach(({ key, client, rx, ry }, idx) => {
    const done = Boolean(state.sideDone[client.id]);
    const cx = bx + bw * rx;
    const fy = top + innerH * ry;
    const box = drawCharacter(ctx, key, cx, fy, chH, {
      time: t, phase: idx * 1.1, highlight: !done, flipX: idx === 2,
    });
    if (box) hitBoxes.push({ id: `side_${client.id}`, ...box });
    // 头顶简洁任务气泡（点角色即可完成）
    drawButton(
      ctx,
      hitBoxes,
      `side_${client.id}`,
      cx - 46,
      fy - chH - 26,
      92,
      24,
      done ? '✓ 已帮忙' : `${client.icon} +${client.coins}`,
      done ? COLORS.mintSoft : '#FFFDE7',
      COLORS.text,
      11
    );
  });

  // 彩蛋小黄鸭
  if (!state.save.duckFound) {
    const dx = bx + bw * 0.93;
    const dy = top + innerH * 0.76 + Math.sin(t * 5) * 2.5;
    drawButton(ctx, hitBoxes, 'found_duck', dx - 30, dy - 14, 60, 28, '🐥 小鸭', '#FFF59D', COLORS.text, 11);
  }

  drawButton(ctx, hitBoxes, 'toggle_guide', bx + 14, top + innerH - 44, 116, 32, state.showGuide ? '隐藏脚印' : '小脚印', 'rgba(255,243,209,0.94)', COLORS.text, 12);
  drawButton(ctx, hitBoxes, 'go_photo', bx + bw - 190, top + innerH - 44, 176, 34, '进面包屋搜证 ›', COLORS.mint, COLORS.text, 14);
}

function renderNotebook(ctx, hitBoxes, W, H, padX, padY, state) {
  drawTopBar(ctx, hitBoxes, W, padX, padY, state, '秘密侦探手册 · 角色图鉴与商店', true);
  const top = padY + 56;
  const innerH = H - padY - 38 - top;
  const bx = padX + 14;
  const bw = W - padX * 2 - 28;
  roundRect(ctx, bx, top, bw, innerH, 16, COLORS.panel, COLORS.outline, 2.5, 3);

  const unlocked = state.save.unlockedShop || [];
  const charKeys = ['char_pupu', 'char_brown', 'char_baker', 'char_thief', 'char_police', 'char_apprentice'];
  const cols = W >= 900 ? 3 : 2;
  const gap = 12;
  const cardW = Math.floor((bw - 32 - gap * (cols - 1)) / cols);
  const cardH = Math.min(92, Math.floor((innerH - 52) / Math.ceil(NOTEBOOK_SHOP.length / cols)));

  NOTEBOOK_SHOP.forEach((item, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = bx + 16 + col * (cardW + gap);
    const y = top + 14 + row * (cardH + gap);
    const owned = unlocked.includes(item.id);
    roundRect(ctx, x, y, cardW, cardH, 12, owned ? COLORS.mintSoft : COLORS.amberSoft, COLORS.outline, 2);

    // 卡片左侧嵌入真实角色立绘预览
    drawCharacter(ctx, charKeys[idx % charKeys.length], x + 32, y + cardH - 8, cardH - 18, { shadow: false });

    ctx.fillStyle = COLORS.amberDark;
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(item.cat, x + 64, y + 10);
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(item.name, x + 64, y + 26);

    drawButton(
      ctx,
      hitBoxes,
      `buy_${item.id}`,
      x + 64,
      y + cardH - 34,
      cardW - 76,
      26,
      owned ? '✓ 已收录' : `💰 ${item.cost}`,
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
