// 新增高可玩性场景：引导剧情剧场 + 「呼噜！等等！」指出矛盾 + 案发前后找不同 + 10 篇故事目录
const { COLORS, roundRect, drawButton, drawSpeechBubble } = require('../ui/draw-utils');
const { drawPupuDetective, drawBrown, drawAvatar } = require('../ui/characters');
const {
  SEASON_STORIES,
  EP01_INTRO_DIALOGUES,
  EP01_CONTRADICTION,
  EP01_SPOT_DIFF,
} = require('../data/story-season');
const { drawTopBar } = require('./core-scenes');

function renderStoryIntro(ctx, hitBoxes, W, H, padX, padY, state, t) {
  drawTopBar(ctx, hitBoxes, W, padX, padY, state, '剧情引导 · 开场委托剧场', true);
  const top = padY + 56;
  const innerH = H - padY - 38 - top;
  const bx = padX + 14;
  const bw = W - padX * 2 - 28;

  const line = EP01_INTRO_DIALOGUES[state.dialogueIdx] || EP01_INTRO_DIALOGUES[0];
  const bg = line.scene === 'office' ? '#FFF3D1' : '#FFECC7';
  roundRect(ctx, bx, top, bw, innerH, 18, bg, COLORS.outline, 2.8, 4);

  // 背景氛围装饰
  ctx.fillStyle = line.scene === 'office' ? 'rgba(201,150,99,0.22)' : 'rgba(236,112,99,0.16)';
  ctx.fillRect(bx + 16, top + 16, bw - 32, innerH * 0.44);
  ctx.fillStyle = COLORS.muted;
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(line.scene === 'office' ? '场景：呼噜宝侦探事务所' : '场景：案发·街头面包屋', bx + 28, top + 24);

  // 三主角站位（当前说话者放大高亮）
  const cy = top + innerH * 0.45;
  drawPupuDetective(ctx, bx + bw * 0.25, cy, line.who === 'pupu' ? 46 : 34, t);
  drawBrown(ctx, bx + bw * 0.5, cy + 4, line.who === 'brown' ? 42 : 31, t);
  drawAvatar(ctx, bx + bw * 0.75, cy + 2, 34, state.avatar.hair, state.avatar.outfit, t);

  // 引导对白框
  const dlgY = top + innerH - 118;
  roundRect(ctx, bx + 18, dlgY, bw - 36, 98, 16, '#FFFFFF', COLORS.outline, 2.5, 3);
  ctx.fillStyle = COLORS.amberDark;
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(line.speaker, bx + 34, dlgY + 14);
  ctx.fillStyle = COLORS.text;
  ctx.font = `bold ${W >= 900 ? 16 : 14}px sans-serif`;
  ctx.fillText(line.text, bx + 34, dlgY + 38);
  ctx.fillStyle = COLORS.muted;
  ctx.font = '12px sans-serif';
  ctx.fillText(`引导提示：${line.hint}（${state.dialogueIdx + 1}/${EP01_INTRO_DIALOGUES.length}）`, bx + 34, dlgY + 68);

  const isLast = state.dialogueIdx >= EP01_INTRO_DIALOGUES.length - 1;
  drawButton(ctx, hitBoxes, 'story_next', bx + bw - 196, dlgY + 52, 160, 36, isLast ? '去小镇探索 ›' : '继续对话 ›', COLORS.mint, COLORS.text, 13);
}

function renderContradiction(ctx, hitBoxes, W, H, padX, padY, state, t) {
  drawTopBar(ctx, hitBoxes, W, padX, padY, state, '新玩法 · 「呼噜！等等！」指出矛盾', true);
  const top = padY + 56;
  const innerH = H - padY - 38 - top;
  const bx = padX + 14;
  const bw = W - padX * 2 - 28;

  roundRect(ctx, bx, top, bw, innerH, 16, COLORS.berrySoft, COLORS.outline, 2.5, 3);

  // 证人发言气泡
  drawSpeechBubble(ctx, bx + 20, top + 18, bw - 140, 62, EP01_CONTRADICTION.witnessName, EP01_CONTRADICTION.statement);
  drawPupuDetective(ctx, bx + bw - 68, top + 52, 28, t);

  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(EP01_CONTRADICTION.prompt, bx + 20, top + 96);

  // 证物袋选项卡片
  const gap = 12;
  const cw = Math.floor((bw - 40 - gap * 2) / 3);
  const cy = top + 124;
  EP01_CONTRADICTION.evidences.forEach((ev, i) => {
    const picked = state.contraPicked === ev.id;
    const bg = picked ? (ev.correct ? COLORS.mint : COLORS.amberSoft) : '#FFFFFF';
    drawButton(ctx, hitBoxes, `contra_${ev.id}`, bx + 20 + i * (cw + gap), cy, cw, 48, `证物：${ev.label}`, bg, COLORS.text, 13);
  });

  if (state.contraSolved) {
    roundRect(ctx, bx + 20, top + 188, bw - 40, 44, 12, COLORS.mintSoft, '#1E8449', 2);
    ctx.fillStyle = '#1E8449';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('🎉 反驳成功！他慌张承认去过面包屋后门，还说看见“三个地方被调包了”！', bx + 34, top + 203);
    drawButton(ctx, hitBoxes, 'go_spot_diff', bx + bw - 210, top + innerH - 48, 190, 36, '去玩「案发前后找不同」›', COLORS.amber, COLORS.text, 13);
  }
}

function renderSpotDiff(ctx, hitBoxes, W, H, padX, padY, state) {
  const foundCount = Object.keys(state.spotFound).length;
  drawTopBar(ctx, hitBoxes, W, padX, padY, state, `新玩法 · 案发前后找不同 (${foundCount}/3)`, true);
  const top = padY + 56;
  const innerH = H - padY - 38 - top;
  const bx = padX + 14;
  const bw = W - padX * 2 - 28;
  const gap = 14;
  const pw = Math.floor((bw - gap) / 2);
  const ph = innerH - 58;

  // 左图：案发前拍立得（安静参考图）
  roundRect(ctx, bx, top, pw, ph, 14, '#FFECC7', COLORS.outline, 2.5);
  ctx.fillStyle = COLORS.muted;
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('案发前拍立得（参考）', bx + 12, top + 10);
  // 整齐挂牌、完整面包、干净地板
  roundRect(ctx, bx + pw * 0.16, top + ph * 0.22, pw * 0.22, 20, 4, COLORS.skySoft, COLORS.outline, 1.8);
  roundRect(ctx, bx + pw * 0.42, top + ph * 0.48, pw * 0.34, 24, 6, '#F5B041', COLORS.outline, 1.8);
  roundRect(ctx, bx + pw * 0.68, top + ph * 0.66, pw * 0.22, 22, 4, '#F5E4C3', 'rgba(61,43,31,0.25)', 1.5);

  // 右图：现在现场（可点击圈出 3 处不同）
  const rx = bx + pw + gap;
  roundRect(ctx, rx, top, pw, ph, 14, '#FFF3D1', COLORS.outline, 2.5);
  ctx.fillStyle = COLORS.berryDark;
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('现在现场（点击 3 处不同）', rx + 12, top + 10);

  // 差异 1：挂牌歪了
  ctx.save();
  ctx.translate(rx + pw * 0.25, top + ph * 0.28);
  ctx.rotate(0.28);
  roundRect(ctx, -pw * 0.11, -10, pw * 0.22, 20, 4, COLORS.skySoft, COLORS.outline, 1.8);
  ctx.restore();
  // 差异 2：面包少了一排
  roundRect(ctx, rx + pw * 0.42, top + ph * 0.48, pw * 0.18, 24, 6, '#F5B041', COLORS.outline, 1.8);
  // 差异 3：多了预告纸片
  roundRect(ctx, rx + pw * 0.72, top + ph * 0.66, pw * 0.16, 22, 4, '#FFFFFF', COLORS.berry, 2);
  ctx.fillStyle = COLORS.berryDark;
  ctx.font = 'bold 10px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('预告', rx + pw * 0.8, top + ph * 0.66 + 6);

  EP01_SPOT_DIFF.diffs.forEach((d) => {
    if (!state.spotFound[d.id]) return;
    const cx = rx + pw * d.rx;
    const cy = top + ph * d.ry;
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.strokeStyle = '#1E8449';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.fillStyle = '#1E8449';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(`✓ ${d.label}`, cx, cy + 26);
  });

  if (foundCount >= 3) {
    drawButton(ctx, hitBoxes, 'go_sketch', bx + bw - 190, top + innerH - 42, 180, 36, '全部找到！去拼画像 ›', COLORS.mint, COLORS.text, 13);
  } else {
    ctx.fillStyle = COLORS.muted;
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('提示：仔细对比右侧的「挂牌」「面包排」「右下角地板」', bx + 8, top + innerH - 30);
  }

  return { x: rx, y: top, w: pw, h: ph };
}

function renderStoryList(ctx, hitBoxes, W, H, padX, padY, state) {
  drawTopBar(ctx, hitBoxes, W, padX, padY, state, '第一季 10 篇剧情与谜题地图（6 主线 + 4 番外）', true);
  const top = padY + 56;
  const innerH = H - padY - 38 - top;
  const bx = padX + 14;
  const bw = W - padX * 2 - 28;
  roundRect(ctx, bx, top, bw, innerH, 16, COLORS.panel, COLORS.outline, 2.5, 3);

  const page = state.storyPage || 0;
  const perPage = 4;
  const slice = SEASON_STORIES.slice(page * perPage, page * perPage + perPage);
  const rowH = Math.floor((innerH - 64) / perPage);

  slice.forEach((st, i) => {
    const y = top + 14 + i * rowH;
    const isEp1 = st.id === 'ep01';
    roundRect(ctx, bx + 14, y, bw - 28, rowH - 8, 12, isEp1 ? COLORS.amberSoft : (st.type === '番外' ? COLORS.purpleSoft : COLORS.skySoft), COLORS.outline, 2);
    ctx.fillStyle = isEp1 ? COLORS.amberDark : COLORS.text;
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`[${st.type}] ${st.title}`, bx + 26, y + 8);
    ctx.fillStyle = COLORS.muted;
    ctx.font = '11px sans-serif';
    ctx.fillText(`${st.hook} ｜ 谜题：${st.puzzles.join(' / ')}`, bx + 26, y + 28);
    if (isEp1) {
      drawButton(ctx, hitBoxes, 'start_ep01', bx + bw - 122, y + 10, 96, rowH - 28, '立即游玩', COLORS.mint, COLORS.text, 12);
    }
  });

  const maxPage = Math.ceil(SEASON_STORIES.length / perPage) - 1;
  drawButton(ctx, hitBoxes, 'story_prev_page', bx + 16, top + innerH - 42, 92, 30, '‹ 上一页', page > 0 ? '#FFFFFF' : '#EAECEE', COLORS.text, 12);
  drawButton(ctx, hitBoxes, 'story_next_page', bx + bw - 108, top + innerH - 42, 92, 30, '下一页 ›', page < maxPage ? '#FFFFFF' : '#EAECEE', COLORS.text, 12);
  ctx.fillStyle = COLORS.muted;
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`第 ${page + 1} / ${maxPage + 1} 页`, bx + bw / 2, top + innerH - 31);
}

module.exports = {
  renderStoryIntro,
  renderContradiction,
  renderSpotDiff,
  renderStoryList,
};
