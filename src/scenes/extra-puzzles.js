// 漫画剧场场景：全幅插画 + 双角色同框演绎 + 面对面质问矛盾 + 找不同
const { COLORS, roundRect, drawButton } = require('../ui/draw-utils');
const { drawComicCover, drawCharacter } = require('../ui/comic-loader');
const {
  SEASON_STORIES,
  EP01_INTRO_DIALOGUES,
  EP01_CONTRADICTION,
  EP01_SPOT_DIFF,
} = require('../data/story-season');
const { drawTopBar } = require('./core-scenes');

function speakerToChar(speaker) {
  if (!speaker) return 'char_pupu';
  if (speaker.includes('呼噜')) return 'char_pupu';
  if (speaker.includes('布朗')) return 'char_brown';
  if (speaker.includes('老板') || speaker.includes('面包')) return 'char_baker';
  if (speaker.includes('怪盗') || speaker.includes('U')) return 'char_thief';
  if (speaker.includes('警')) return 'char_police';
  return 'char_apprentice';
}

function renderStoryIntro(ctx, hitBoxes, W, H, padX, padY, state, t) {
  drawTopBar(ctx, hitBoxes, W, padX, padY, state, '开场漫画剧场 · 第 1 话', true);
  const top = padY + 56;
  const innerH = H - padY - 38 - top;
  const bx = padX + 14;
  const bw = W - padX * 2 - 28;

  const line = EP01_INTRO_DIALOGUES[state.dialogueIdx] || EP01_INTRO_DIALOGUES[0];
  const sceneKey = line.scene === 'office' ? 'office' : 'bakery';

  roundRect(ctx, bx, top, bw, innerH, 18, COLORS.amberSoft, COLORS.outline, 2.8, 4);
  ctx.save();
  roundRect(ctx, bx + 2, top + 2, bw - 4, innerH - 4, 16, null, null, 0);
  ctx.clip();
  drawComicCover(ctx, sceneKey, bx, top, bw, innerH);
  ctx.restore();

  // 双角色同框演出：左侧固定呼噜宝（屁屁脸侦探），右侧根据幕次切换对手/搭档
  const speakerKey = speakerToChar(line.speaker);
  const leftKey = 'char_pupu';
  const rightKey = sceneKey === 'office' ? 'char_brown' : 'char_baker';
  const footY = top + innerH - 64;
  const stageH = Math.min(innerH * 0.68, 210);

  drawCharacter(ctx, leftKey, bx + bw * 0.24, footY, stageH, {
    time: t, phase: 0, alpha: speakerKey === leftKey ? 1 : 0.72, highlight: speakerKey === leftKey,
    bounce: speakerKey === leftKey,
  });
  drawCharacter(ctx, rightKey, bx + bw * 0.76, footY, stageH * 0.9, {
    time: t, phase: 1.5, flipX: true, alpha: speakerKey === rightKey ? 1 : 0.72, highlight: speakerKey === rightKey,
    bounce: speakerKey === rightKey,
  });

  // 轻量化页码角标
  roundRect(ctx, bx + bw - 92, top + 12, 78, 24, 12, 'rgba(255,253,247,0.92)', COLORS.outline, 1.8);
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`第 ${state.dialogueIdx + 1} / ${EP01_INTRO_DIALOGUES.length} 幕`, bx + bw - 53, top + 24);

  // 底部简洁漫画台词框（点一下继续）
  const dlgH = 74;
  const dlgY = top + innerH - dlgH - 10;
  roundRect(ctx, bx + 14, dlgY, bw - 28, dlgH, 16, 'rgba(255,253,247,0.95)', COLORS.outline, 2.5, 3);
  ctx.fillStyle = COLORS.amberDark;
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(line.speaker, bx + 28, dlgY + 10);
  ctx.fillStyle = COLORS.text;
  ctx.font = `bold ${W >= 900 ? 15 : 13}px sans-serif`;
  ctx.fillText(line.text, bx + 28, dlgY + 31);

  const isLast = state.dialogueIdx >= EP01_INTRO_DIALOGUES.length - 1;
  drawButton(ctx, hitBoxes, 'story_next', bx + bw - 178, dlgY + 19, 150, 36, isLast ? '去小镇找线索 ›' : '下一幕 ›', COLORS.mint, COLORS.text, 13);
}

function renderContradiction(ctx, hitBoxes, W, H, padX, padY, state, t) {
  drawTopBar(ctx, hitBoxes, W, padX, padY, state, '「呼噜！等等！」当面对质', true);
  const top = padY + 56;
  const innerH = H - padY - 38 - top;
  const bx = padX + 14;
  const bw = W - padX * 2 - 28;

  roundRect(ctx, bx, top, bw, innerH, 16, COLORS.berrySoft, COLORS.outline, 2.5, 3);
  ctx.save();
  roundRect(ctx, bx + 2, top + 2, bw - 4, innerH - 4, 14, null, null, 0);
  ctx.clip();
  drawComicCover(ctx, 'bakery', bx, top, bw, innerH);
  ctx.fillStyle = state.contraSolved ? 'rgba(255,248,220,0.45)' : 'rgba(255,248,232,0.68)';
  ctx.fillRect(bx, top, bw, innerH);
  ctx.restore();

  // 对质舞台：呼噜宝屁屁脸 vs 面包屋老板（反驳成功后老板吓跳 + 中间炸出“呼噜！等等！”）
  const footY = top + innerH - 72;
  const chH = Math.min(innerH * 0.62, 180);
  drawCharacter(ctx, 'char_pupu', bx + bw * 0.2, footY, chH, {
    time: t, phase: 0, highlight: true, bounce: state.contraSolved,
  });
  drawCharacter(ctx, 'char_baker', bx + bw * 0.8, footY, chH * 0.92, {
    time: t, phase: 1.4, flipX: true, rot: state.contraSolved ? 0.14 : 0,
  });

  // 中间证言气泡
  roundRect(ctx, bx + bw * 0.3, top + 14, bw * 0.42, 68, 14, 'rgba(255,253,247,0.96)', COLORS.outline, 2.4);
  ctx.fillStyle = COLORS.amberDark;
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(EP01_CONTRADICTION.witnessName, bx + bw * 0.51, top + 22);
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText(EP01_CONTRADICTION.statement.slice(0, 18), bx + bw * 0.51, top + 40);
  ctx.fillText(EP01_CONTRADICTION.statement.slice(18), bx + bw * 0.51, top + 58);

  if (state.contraSolved) {
    // 漫画冲击爆炸条！
    const burstScale = 1 + Math.sin(t * 8) * 0.05;
    ctx.save();
    ctx.translate(bx + bw * 0.5, top + innerH * 0.44);
    ctx.scale(burstScale, burstScale);
    roundRect(ctx, -84, -22, 168, 44, 22, '#FF5252', COLORS.outline, 3, 3);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 19px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('呼噜！等等！', 0, 1);
    ctx.restore();
  }

  // 底部 3 个证物卡片（直接举证砸矛盾！）
  const gap = 10;
  const cw = Math.floor((bw * 0.64 - gap * 2) / 3);
  const startX = bx + (bw - (cw * 3 + gap * 2)) / 2;
  EP01_CONTRADICTION.evidences.forEach((ev, i) => {
    const picked = state.contraPicked === ev.id;
    const bg = picked ? (ev.correct ? COLORS.mint : COLORS.amberSoft) : '#FFFFFF';
    drawButton(ctx, hitBoxes, `contra_${ev.id}`, startX + i * (cw + gap), top + innerH - 54, cw, 40, ev.label, bg, COLORS.text, 12);
  });

  if (state.contraSolved) {
    drawButton(ctx, hitBoxes, 'go_spot_diff', bx + bw - 180, top + 14, 164, 34, '去玩「找不同」›', COLORS.amber, COLORS.text, 13);
  }
}

function renderSpotDiff(ctx, hitBoxes, W, H, padX, padY, state) {
  const foundCount = Object.keys(state.spotFound).length;
  drawTopBar(ctx, hitBoxes, W, padX, padY, state, `案发前后找不同 (${foundCount}/3)`, true);
  const top = padY + 56;
  const innerH = H - padY - 38 - top;
  const bx = padX + 14;
  const bw = W - padX * 2 - 28;
  const gap = 14;
  const pw = Math.floor((bw - gap) / 2);
  const ph = innerH - 54;

  // 左图：案发前拍立得
  roundRect(ctx, bx, top, pw, ph, 14, '#FFECC7', COLORS.outline, 2.5);
  ctx.save();
  roundRect(ctx, bx + 2, top + 2, pw - 4, ph - 4, 12, null, null, 0);
  ctx.clip();
  drawComicCover(ctx, 'bakery', bx, top, pw, ph);
  ctx.restore();
  roundRect(ctx, bx + 10, top + 10, 118, 24, 10, 'rgba(255,253,247,0.92)', COLORS.outline, 1.8);
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('案发前拍立得', bx + 69, top + 22);

  // 右图：案发后现场（3 处明显可点差异）
  const rx = bx + pw + gap;
  roundRect(ctx, rx, top, pw, ph, 14, '#FFF3D1', COLORS.outline, 2.5);
  ctx.save();
  roundRect(ctx, rx + 2, top + 2, pw - 4, ph - 4, 12, null, null, 0);
  ctx.clip();
  drawComicCover(ctx, 'bakery', rx, top, pw, ph);
  // 差异 1：左上挂歪的贴纸
  ctx.save();
  ctx.translate(rx + pw * 0.25, top + ph * 0.28);
  ctx.rotate(0.28);
  roundRect(ctx, -20, -10, 40, 20, 4, COLORS.skySoft, COLORS.berry, 2);
  ctx.restore();
  // 差异 2：中景紫星印记
  ctx.beginPath();
  ctx.arc(rx + pw * 0.56, top + ph * 0.54, 13, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(155,89,182,0.88)';
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2;
  ctx.stroke();
  // 差异 3：右下怪盗预告函
  roundRect(ctx, rx + pw * 0.72, top + ph * 0.65, 38, 26, 4, '#FFFFFF', COLORS.berry, 2);
  ctx.fillStyle = COLORS.berryDark;
  ctx.font = 'bold 10px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('预告', rx + pw * 0.72 + 19, top + ph * 0.65 + 14);
  ctx.restore();

  roundRect(ctx, rx + 10, top + 10, 142, 24, 10, 'rgba(253,237,236,0.94)', COLORS.berry, 1.8);
  ctx.fillStyle = COLORS.berryDark;
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('现在现场（点 3 处）', rx + 81, top + 22);

  EP01_SPOT_DIFF.diffs.forEach((d) => {
    if (!state.spotFound[d.id]) return;
    const cx = rx + pw * d.rx;
    const cy = top + ph * d.ry;
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.strokeStyle = '#1E8449';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.fillStyle = '#1E8449';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(`✓ ${d.label}`, cx, cy + 28);
  });

  // 左下角布朗加油打气！
  drawCharacter(ctx, 'char_brown', bx + 44, top + innerH - 4, 66, { shadow: false });

  if (foundCount >= 3) {
    drawButton(ctx, hitBoxes, 'go_sketch', bx + bw - 190, top + innerH - 42, 180, 36, '全部找到！指认嫌疑人 ›', COLORS.mint, COLORS.text, 13);
  }
  return { x: rx, y: top, w: pw, h: ph };
}

function renderStoryList(ctx, hitBoxes, W, H, padX, padY, state) {
  drawTopBar(ctx, hitBoxes, W, padX, padY, state, '第一季 10 篇剧情地图（6 主线 + 4 番外）', true);
  const top = padY + 56;
  const innerH = H - padY - 38 - top;
  const bx = padX + 14;
  const bw = W - padX * 2 - 28;
  roundRect(ctx, bx, top, bw, innerH, 16, COLORS.panel, COLORS.outline, 2.5, 3);

  const page = state.storyPage || 0;
  const perPage = 4;
  const slice = SEASON_STORIES.slice(page * perPage, page * perPage + perPage);
  const rowH = Math.floor((innerH - 64) / perPage);
  const castKeys = ['char_pupu', 'char_baker', 'char_thief', 'char_police', 'char_brown', 'char_apprentice'];

  slice.forEach((st, i) => {
    const y = top + 14 + i * rowH;
    const isEp1 = st.id === 'ep01';
    roundRect(ctx, bx + 14, y, bw - 28, rowH - 8, 12, isEp1 ? COLORS.amberSoft : (st.type === '番外' ? COLORS.purpleSoft : COLORS.skySoft), COLORS.outline, 2);

    // 缩略角色立绘
    drawCharacter(ctx, castKeys[(page * perPage + i) % castKeys.length], bx + 42, y + rowH - 12, rowH - 18, { shadow: false });

    ctx.fillStyle = isEp1 ? COLORS.amberDark : COLORS.text;
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`[${st.type}] ${st.title}`, bx + 74, y + 8);
    ctx.fillStyle = COLORS.muted;
    ctx.font = '11px sans-serif';
    ctx.fillText(`${st.hook} ｜ 谜题：${st.puzzles.join(' / ')}`, bx + 74, y + 28);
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
