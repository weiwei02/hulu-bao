// 微信小游戏漫画场景与透明角色立绘加载器（零外部依赖，支持 cover 裁剪、ground-shadow 锚点绘制、水平翻转与呼吸动效）

const ASSETS = {
  office: 'assets/images/office_comic.jpg',
  town: 'assets/images/town_street_comic.jpg',
  bakery: 'assets/images/bakery_scene_comic.jpg',
  maze: 'assets/images/maze_chase_comic.jpg',
  char_pupu: 'assets/images/char_pupu.png',
  char_brown: 'assets/images/char_brown.png',
  char_baker: 'assets/images/char_baker.png',
  char_thief: 'assets/images/char_thief.png',
  char_apprentice: 'assets/images/char_apprentice.png',
  char_police: 'assets/images/char_police.png',
};

const cache = {};
const ready = {};

function preloadComics() {
  if (typeof wx === 'undefined' || typeof wx.createImage !== 'function') return;
  Object.keys(ASSETS).forEach((key) => {
    if (cache[key]) return;
    const img = wx.createImage();
    img.onload = () => {
      ready[key] = true;
    };
    img.onerror = () => {
      ready[key] = false;
    };
    img.src = ASSETS[key];
    cache[key] = img;
  });
}

function getComic(key) {
  return ready[key] ? cache[key] : null;
}

function drawComicCover(ctx, key, x, y, w, h) {
  const img = getComic(key);
  if (!img || !img.width || !img.height) return false;
  const srcRatio = img.width / img.height;
  const dstRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;
  if (srcRatio > dstRatio) {
    sw = img.height * dstRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / dstRatio;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  return true;
}

/**
 * 在场景里以“脚底中心 (cx, footY)”为锚点绘制完整 Q 版角色立绘
 * opts: { flipX, time, bounce, alpha, highlight, shadow, phase, rot }
 */
function drawCharacter(ctx, key, cx, footY, height, opts = {}) {
  const img = getComic(key);
  const t = opts.time || 0;
  const phase = opts.phase || 0;
  const breathe = Math.sin(t * 3.1 + phase) * 0.025;
  const bounceY = opts.bounce ? -Math.abs(Math.sin(t * 10)) * 8 : 0;

  if (!img || !img.width || !img.height) return false;

  const drawH = height * (1 + breathe);
  const drawW = drawH * (img.width / img.height);

  ctx.save();
  ctx.translate(cx, footY);

  // 柔和地面接触阴影
  if (opts.shadow !== false) {
    ctx.beginPath();
    ctx.ellipse(0, 0, drawW * 0.34, Math.max(4, height * 0.055), 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(61, 43, 31, 0.24)';
    ctx.fill();
  }

  // 高亮光环（用于可点击/说话角色）
  if (opts.highlight) {
    ctx.beginPath();
    ctx.ellipse(0, -drawH * 0.48, drawW * 0.48, drawH * 0.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 224, 102, 0.28)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(245, 176, 65, 0.9)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  if (typeof opts.alpha === 'number') ctx.globalAlpha = opts.alpha;
  ctx.translate(0, bounceY);
  if (opts.rot) ctx.rotate(opts.rot);
  if (opts.flipX) ctx.scale(-1, 1);

  ctx.drawImage(img, -drawW / 2, -drawH, drawW, drawH);
  ctx.restore();

  return { x: cx - drawW / 2, y: footY - drawH + bounceY, w: drawW, h: drawH };
}

module.exports = {
  preloadComics,
  getComic,
  drawComicCover,
  drawCharacter,
};
