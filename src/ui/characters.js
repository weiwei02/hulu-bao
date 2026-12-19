// Q 版核心角色绘制（呼噜宝侦探 / 直立助手布朗 / 见习小助手 / 怪盗布噜 / 嫌犯拼画像）
const { COLORS, roundRect } = require('./draw-utils');

const OUTFIT_MAP = {
  sky: '#5DADE2',
  mint: '#58D68D',
  amber: '#F5B041',
  berry: '#EC7063',
};

/**
 * 屁屁脸侦探（呼噜宝）：标志性桃子/屁屁轮廓头部 + 格纹猎鹿帽 + 芥末黄衬衫 + 放大镜
 */
function drawPupuDetective(ctx, cx, cy, s, time = 0) {
  const bob = Math.sin(time * 3.2) * s * 0.04;
  ctx.save();
  ctx.translate(cx, cy + bob);

  // 披风 & 芥末黄衬衫身体
  roundRect(ctx, -s * 0.38, s * 0.22, s * 0.76, s * 0.62, s * 0.22, '#E5B24C', COLORS.outline, 2.5);
  // 棕色领结
  ctx.fillStyle = '#6E473B';
  ctx.beginPath();
  ctx.moveTo(0, s * 0.3);
  ctx.lineTo(-s * 0.14, s * 0.24);
  ctx.lineTo(-s * 0.14, s * 0.36);
  ctx.closePath();
  ctx.moveTo(0, s * 0.3);
  ctx.lineTo(s * 0.14, s * 0.24);
  ctx.lineTo(s * 0.14, s * 0.36);
  ctx.closePath();
  ctx.fill();

  // 标志性桃子/屁屁轮廓脸（双瓣圆弧）
  ctx.fillStyle = COLORS.peach;
  ctx.strokeStyle = COLORS.outline;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(-s * 0.18, -s * 0.06, s * 0.28, Math.PI * 0.55, Math.PI * 1.92);
  ctx.arc(s * 0.18, -s * 0.06, s * 0.28, Math.PI * 1.08, Math.PI * 0.45);
  ctx.quadraticCurveTo(0, s * 0.24, -s * 0.18, s * 0.21);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 桃子中线浅槽（一眼认出屁屁脸！）
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.28);
  ctx.quadraticCurveTo(s * 0.02, -s * 0.05, 0, s * 0.04);
  ctx.strokeStyle = 'rgba(139, 90, 60, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 格纹猎鹿帽
  ctx.fillStyle = '#B8895A';
  ctx.strokeStyle = COLORS.outline;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(0, -s * 0.34, s * 0.46, s * 0.12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  roundRect(ctx, -s * 0.34, -s * 0.56, s * 0.68, s * 0.26, s * 0.14, '#C69663', COLORS.outline, 2.4);
  // 格子纹
  ctx.strokeStyle = 'rgba(61,43,31,0.35)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-s * 0.14, -s * 0.56); ctx.lineTo(-s * 0.14, -s * 0.3);
  ctx.moveTo(s * 0.14, -s * 0.56); ctx.lineTo(s * 0.14, -s * 0.3);
  ctx.moveTo(-s * 0.34, -s * 0.43); ctx.lineTo(s * 0.34, -s * 0.43);
  ctx.stroke();

  // 冷静自信的豆豆眼 + 小嘴
  ctx.fillStyle = COLORS.outline;
  ctx.beginPath();
  ctx.arc(-s * 0.18, -s * 0.02, s * 0.045, 0, Math.PI * 2);
  ctx.arc(s * 0.18, -s * 0.02, s * 0.045, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLORS.outline;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, s * 0.08, s * 0.08, 0.2, Math.PI - 0.2);
  ctx.stroke();

  // 手持放大镜
  ctx.strokeStyle = COLORS.outline;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(s * 0.36, s * 0.46);
  ctx.lineTo(s * 0.56, s * 0.24);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(s * 0.62, s * 0.16, s * 0.16, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(133, 210, 255, 0.55)';
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 * 助手·布朗：直立行走的深棕小熊/助手风格，蓝灰格纹报童帽 + 白衬衫 + 蓝牛仔背带裤
 */
function drawBrown(ctx, cx, cy, s, time = 0) {
  const bob = Math.sin(time * 3.8 + 1.2) * s * 0.04;
  ctx.save();
  ctx.translate(cx, cy + bob);

  // 白衬衫上身
  roundRect(ctx, -s * 0.34, s * 0.2, s * 0.68, s * 0.6, s * 0.2, '#FFFFFF', COLORS.outline, 2.4);
  // 蓝色牛仔背带裤
  roundRect(ctx, -s * 0.34, s * 0.42, s * 0.68, s * 0.38, s * 0.12, COLORS.denim, COLORS.outline, 2.2);
  ctx.fillStyle = COLORS.denim;
  ctx.fillRect(-s * 0.24, s * 0.22, s * 0.11, s * 0.26);
  ctx.fillRect(s * 0.13, s * 0.22, s * 0.11, s * 0.26);
  ctx.fillStyle = '#FFE066';
  ctx.beginPath();
  ctx.arc(-s * 0.18, s * 0.44, s * 0.04, 0, Math.PI * 2);
  ctx.arc(s * 0.18, s * 0.44, s * 0.04, 0, Math.PI * 2);
  ctx.fill();

  // 小圆耳
  ctx.fillStyle = COLORS.brownFur;
  ctx.strokeStyle = COLORS.outline;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(-s * 0.34, -s * 0.3, s * 0.13, 0, Math.PI * 2);
  ctx.arc(s * 0.34, -s * 0.3, s * 0.13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 深棕色圆头
  ctx.beginPath();
  ctx.arc(0, -s * 0.06, s * 0.38, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.brownFur;
  ctx.fill();
  ctx.stroke();

  // 浅奶油嘴部
  ctx.beginPath();
  ctx.ellipse(0, s * 0.07, s * 0.16, s * 0.12, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#F3DFC8';
  ctx.fill();

  // 蓝灰格纹报童帽
  roundRect(ctx, -s * 0.36, -s * 0.48, s * 0.72, s * 0.22, s * 0.12, '#607D8B', COLORS.outline, 2.2);
  ctx.beginPath();
  ctx.ellipse(s * 0.22, -s * 0.28, s * 0.28, s * 0.08, 0.1, 0, Math.PI * 2);
  ctx.fillStyle = '#546E7A';
  ctx.fill();
  ctx.stroke();

  // 眼睛 & 鼻子
  ctx.fillStyle = '#1B140E';
  ctx.beginPath();
  ctx.arc(-s * 0.14, -s * 0.05, s * 0.045, 0, Math.PI * 2);
  ctx.arc(s * 0.14, -s * 0.05, s * 0.045, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, s * 0.03, s * 0.06, s * 0.04, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * 见习小助手（玩家自定义角色）
 */
function drawAvatar(ctx, cx, cy, s, hair, outfitId, time = 0) {
  const bob = Math.sin(time * 3.5 + 2.4) * s * 0.035;
  const outfit = OUTFIT_MAP[outfitId] || OUTFIT_MAP.sky;
  ctx.save();
  ctx.translate(cx, cy + bob);

  roundRect(ctx, -s * 0.4, s * 0.24, s * 0.8, s * 0.62, s * 0.22, outfit, COLORS.outline, 2.5);
  ctx.beginPath();
  ctx.arc(s * 0.16, s * 0.46, s * 0.095, 0, Math.PI * 2);
  ctx.fillStyle = '#FFE066';
  ctx.fill();
  ctx.strokeStyle = COLORS.outline;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, -s * 0.08, s * 0.4, 0, Math.PI * 2);
  ctx.fillStyle = '#FFE0C4';
  ctx.fill();
  ctx.strokeStyle = COLORS.outline;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = '#5C4033';
  if (hair === 'cap') {
    roundRect(ctx, -s * 0.42, -s * 0.54, s * 0.84, s * 0.26, s * 0.14, '#4A6FA5', COLORS.outline, 2.2);
    ctx.beginPath();
    ctx.ellipse(s * 0.24, -s * 0.3, s * 0.3, s * 0.08, 0.08, 0, Math.PI * 2);
    ctx.fillStyle = '#4A6FA5';
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(0, -s * 0.16, s * 0.4, Math.PI, Math.PI * 2);
    ctx.fill();
    if (hair === 'ponytail') {
      ctx.beginPath();
      ctx.ellipse(s * 0.45, -s * 0.14, s * 0.15, s * 0.22, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (hair === 'curly') {
      for (const ox of [-0.26, 0, 0.26]) {
        ctx.beginPath();
        ctx.arc(s * ox, -s * 0.44, s * 0.14, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  ctx.fillStyle = COLORS.outline;
  ctx.beginPath();
  ctx.arc(-s * 0.14, -s * 0.04, s * 0.045, 0, Math.PI * 2);
  ctx.arc(s * 0.14, -s * 0.04, s * 0.045, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, s * 0.06, s * 0.095, 0.15, Math.PI - 0.15);
  ctx.stroke();

  ctx.restore();
}

/**
 * 实时嫌犯拼画像（选什么特征就立刻画到嫌犯剪影上）
 */
function drawSuspectSketch(ctx, cx, cy, s, picked) {
  ctx.save();
  ctx.translate(cx, cy);
  roundRect(ctx, -s * 0.68, -s * 0.78, s * 1.36, s * 1.56, 14, '#FFFFFF', COLORS.outline, 2.2, 2);

  // 基础剪影
  roundRect(ctx, -s * 0.34, s * 0.16, s * 0.68, s * 0.5, s * 0.18, '#CFD8DC', COLORS.outline, 2);
  ctx.beginPath();
  ctx.arc(0, -s * 0.12, s * 0.28, 0, Math.PI * 2);
  ctx.fillStyle = '#ECEFF1';
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = COLORS.muted;
  ctx.font = `bold ${Math.round(s * 0.24)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('?', 0, -s * 0.11);

  // 帽子槽
  if (picked.headwear === 'blue_hat') {
    ctx.fillStyle = '#5DADE2';
    ctx.strokeStyle = COLORS.outline;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.34, s * 0.38, s * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, -s * 0.22, -s * 0.6, s * 0.44, s * 0.28, 6, '#34495E', COLORS.outline, 2);
    ctx.fillStyle = COLORS.sky;
    ctx.fillRect(-s * 0.22, -s * 0.41, s * 0.44, s * 0.08);
  } else if (picked.headwear === 'chef_hat') {
    roundRect(ctx, -s * 0.24, -s * 0.66, s * 0.48, s * 0.34, 10, '#FFFFFF', COLORS.outline, 2);
  }

  // 随身物品槽
  if (picked.bag === 'paper_bag') {
    roundRect(ctx, s * 0.18, s * 0.18, s * 0.38, s * 0.44, 5, '#D4A373', COLORS.outline, 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(s * 0.34, s * 0.44, s * 0.07, 0, Math.PI * 2);
    ctx.arc(s * 0.44, s * 0.32, s * 0.05, 0, Math.PI * 2);
    ctx.fill();
  } else if (picked.bag === 'empty_box') {
    roundRect(ctx, s * 0.18, s * 0.24, s * 0.38, s * 0.32, 4, '#B0BEC5', COLORS.outline, 2);
  }

  ctx.restore();
}

module.exports = {
  OUTFIT_MAP,
  drawPupuDetective,
  drawBrown,
  drawAvatar,
  drawSuspectSketch,
};
