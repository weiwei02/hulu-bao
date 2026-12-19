// 统一配色、字号与圆角卡片绘制工具（Q 版扁平卡通风，深棕 3px 描边 #3D2B1F）

const COLORS = {
  bgCream: '#FFF8E8',
  panel: '#FFFDF7',
  outline: '#3D2B1F',
  shadow: 'rgba(61, 43, 31, 0.14)',
  amber: '#F5B041',
  amberDark: '#D68910',
  amberSoft: '#FFF3D1',
  sky: '#5DADE2',
  skyDark: '#2E86C1',
  skySoft: '#EBF6FD',
  mint: '#58D68D',
  mintDark: '#28B463',
  mintSoft: '#EEFFF4',
  berry: '#EC7063',
  berryDark: '#CB4335',
  berrySoft: '#FDEDEC',
  purple: '#9B59B6',
  purpleSoft: '#F4ECF7',
  text: '#3D2B1F',
  muted: '#7D6654',
  wall: '#8D6E63',
  wallTop: '#A1887F',
  floor: '#FBEED7',
  floorAlt: '#F5E4C3',
  wood: '#C99663',
  woodDark: '#9C6B3B',
  peach: '#FFD6BA',
  brownFur: '#6E473B',
  denim: '#4B79A1',
};

function roundRect(ctx, x, y, w, h, r, fill, stroke, lw = 2.5, shadowOffset = 0) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  if (shadowOffset > 0) {
    ctx.beginPath();
    ctx.moveTo(x + rad, y + shadowOffset);
    ctx.lineTo(x + w - rad, y + shadowOffset);
    ctx.quadraticCurveTo(x + w, y + shadowOffset, x + w, y + rad + shadowOffset);
    ctx.lineTo(x + w, y + h - rad + shadowOffset);
    ctx.quadraticCurveTo(x + w, y + h + shadowOffset, x + w - rad, y + h + shadowOffset);
    ctx.lineTo(x + rad, y + h + shadowOffset);
    ctx.quadraticCurveTo(x, y + h + shadowOffset, x, y + h - rad + shadowOffset);
    ctx.lineTo(x, y + rad + shadowOffset);
    ctx.quadraticCurveTo(x, y + shadowOffset, x + rad, y + shadowOffset);
    ctx.closePath();
    ctx.fillStyle = COLORS.shadow;
    ctx.fill();
  }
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

function drawButton(ctx, hitBoxes, id, x, y, w, h, label, bg, fg = COLORS.text, fontSize = 14) {
  roundRect(ctx, x, y, w, h, Math.min(13, h / 2), bg, COLORS.outline, 2.5, 3);
  ctx.fillStyle = fg;
  ctx.font = `bold ${fontSize}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 0.5);
  hitBoxes.push({ id, x, y, w, h });
}

function drawSpeechBubble(ctx, x, y, w, h, speaker, text) {
  roundRect(ctx, x, y, w, h, 14, '#FFFFFF', COLORS.outline, 2.2, 2);
  ctx.fillStyle = COLORS.amberDark;
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(speaker, x + 12, y + 8);
  ctx.fillStyle = COLORS.text;
  ctx.font = '12px sans-serif';
  ctx.fillText(text, x + 12, y + 25);
}

function vibrate(type = 'light') {
  try {
    if (typeof wx !== 'undefined' && typeof wx.vibrateShort === 'function') {
      wx.vibrateShort({ type });
    }
  } catch (_e) {}
}

module.exports = {
  COLORS,
  roundRect,
  drawButton,
  drawSpeechBubble,
  vibrate,
};
