const { COLORS, roundRect, drawButton, drawSpeechBubble } = require('../ui/draw-utils');
const { drawPupuDetective, drawBrown } = require('../ui/characters');
const { drawComicCover, drawCharacter } = require('../ui/comic-loader');
const {
  PHOTO_TARGETS,
  SKETCH_SLOTS,
  CHALLENGE_LOCK,
  MAZE_GRID,
  MAZE_W,
  MAZE_H,
  MAZE_GIMMICKS,
  MAZE_ITEMS,
} = require('../data/ep01');
const { drawTopBar } = require('./core-scenes');

function drawBakeryComic(ctx, sx, top, sceneW, innerH, state, showMarkers) {
  const drawn = drawComicCover(ctx, 'bakery', sx, top, sceneW, innerH);
  if (!drawn) {
    ctx.fillStyle = '#FFECC7';
    ctx.fillRect(sx, top, sceneW, innerH);
  }

  const threshold = state.mode === 'pure' ? 2 : 3;
  const hintTarget = state.photoMiss >= threshold ? PHOTO_TARGETS.find((t) => t.isClue && !state.photoFound[t.id]) : null;

  if (!showMarkers) return;
  PHOTO_TARGETS.forEach((tg) => {
    const px = sx + tg.rx * sceneW;
    const py = top + tg.ry * innerH;
    const found = Boolean(state.photoFound[tg.id]);

    // 没找到时给轻微的闪光引导点（提升搜证交互乐趣，而非盲点）
    if (tg.isClue && !found) {
      ctx.beginPath();
      ctx.arc(px, py, 7, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 240, 120, 0.55)';
      ctx.fill();
    }

    if (hintTarget && hintTarget.id === tg.id) {
      ctx.beginPath();
      ctx.arc(px, py, 32, 0, Math.PI * 2);
      ctx.strokeStyle = COLORS.mint;
      ctx.lineWidth = 4;
      ctx.stroke();
    }

    if (found) {
      ctx.beginPath();
      ctx.arc(px, py, 20, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(88,214,141,0.42)';
      ctx.fill();
      ctx.strokeStyle = '#1E8449';
      ctx.lineWidth = 3;
      ctx.stroke();
      roundRect(ctx, px - 38, py + 16, 76, 20, 10, '#1E8449', '#FFFFFF', 1.5);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`✓ ${tg.label}`, px, py + 26);
    }
  });
}

function renderPhoto(ctx, hitBoxes, W, H, padX, padY, state) {
  const foundCount = Object.keys(state.photoFound).length;
  drawTopBar(ctx, hitBoxes, W, padX, padY, state, `3/5 · 放大镜拖动搜证 (${foundCount}/3)`, true);
  const top = padY + 56;
  const innerH = H - padY - 38 - top;

  const sceneW = Math.round((W - padX * 2 - 42) * 0.74);
  const sx = padX + 14;
  const viewport = { x: sx, y: top, w: sceneW, h: innerH };

  roundRect(ctx, sx, top, sceneW, innerH, 16, '#F7E5C8', COLORS.outline, 2.5, 3);
  ctx.save();
  roundRect(ctx, sx + 2, top + 2, sceneW - 4, innerH - 4, 14, null, null, 0);
  ctx.clip();
  drawBakeryComic(ctx, sx, top, sceneW, innerH, state, true);

  // 真实可拖动圆形放大镜（支持 onTouchMove 实时跟手取景！）
  if (state.lensPos && state.zoom > 1.05) {
    const lx = sx + state.lensPos.rx * sceneW;
    const ly = top + state.lensPos.ry * innerH;
    const lensR = Math.min(60, innerH * 0.22);
    ctx.save();
    ctx.beginPath();
    ctx.arc(lx, ly, lensR, 0, Math.PI * 2);
    ctx.clip();
    ctx.translate(lx, ly);
    ctx.scale(state.zoom, state.zoom);
    ctx.translate(-lx, -ly);
    drawBakeryComic(ctx, sx, top, sceneW, innerH, state, false);
    ctx.restore();

    ctx.beginPath();
    ctx.arc(lx, ly, lensR, 0, Math.PI * 2);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.strokeStyle = COLORS.outline;
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }

  // 右下角探头陪你找线索的呼噜宝屁屁脸！
  drawCharacter(ctx, 'char_pupu', sx + sceneW - 46, top + innerH + 6, Math.min(110, innerH * 0.4), { shadow: false });

  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 2;
  ctx.strokeRect(sx + 12, top + 12, sceneW - 24, innerH - 24);
  roundRect(ctx, sx + 18, top + 18, 142, 24, 12, 'rgba(61,43,31,0.75)', null, 0);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`放大镜：${state.zoom.toFixed(1)}×（可拖动）`, sx + 89, top + 30);

  if (state.flashAlpha > 0.02) {
    ctx.fillStyle = `rgba(255,255,255,${state.flashAlpha})`;
    ctx.fillRect(sx, top, sceneW, innerH);
  }
  ctx.restore();

  const rx = sx + sceneW + 14;
  const rw = W - padX - 14 - rx;
  roundRect(ctx, rx, top, rw, innerH, 16, COLORS.panel, COLORS.outline, 2.5, 3);
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('镜头倍率', rx + 12, top + 16);

  [1.0, 1.4, 1.8].forEach((z, idx) => {
    const active = Math.abs(state.zoom - z) < 0.05;
    drawButton(ctx, hitBoxes, `zoom_${z}`, rx + 12, top + 36 + idx * 36, rw - 24, 30, `${z.toFixed(1)}× 放大`, active ? COLORS.sky : '#FFFFFF', active ? '#FFFFFF' : COLORS.text, 12);
  });

  ctx.fillStyle = COLORS.muted;
  ctx.font = '11px sans-serif';
  ctx.fillText('证物清单：', rx + 12, top + 158);
  ctx.fillText(`${state.photoFound.flour ? '✓' : '•'} 白面粉脚印`, rx + 12, top + 176);
  ctx.fillText(`${state.photoFound.ribbon ? '✓' : '•'} 蓝丝带`, rx + 12, top + 194);
  ctx.fillText(`${state.photoFound.spoon ? '✓' : '•'} 紫薯泥木勺`, rx + 12, top + 212);

  if (foundCount >= 3) {
    drawButton(ctx, hitBoxes, 'go_contradiction', rx + 12, top + innerH - 50, rw - 24, 38, '去对质证人 ›', COLORS.mint, COLORS.text, 13);
  }
  return viewport;
}

function renderSketch(ctx, hitBoxes, W, H, padX, padY, state) {
  drawTopBar(ctx, hitBoxes, W, padX, padY, state, '4/5 · 嫌犯画像与真凶指认', true);
  const top = padY + 56;
  const innerH = H - padY - 38 - top;

  const lx = padX + 14;
  const leftW = Math.round((W - padX * 2 - 42) * 0.36);
  roundRect(ctx, lx, top, leftW, innerH, 16, COLORS.skySoft, COLORS.outline, 2.5, 3);

  // 左侧直接展示真凶（怪盗U）逐渐显影的真实立绘！
  const okCount = SKETCH_SLOTS.filter((s) => {
    const opt = s.options.find((o) => o.id === state.sketchPicked[s.id]);
    return opt && opt.correct;
  }).length;
  const revealAlpha = okCount === 0 ? 0.25 : okCount === 1 ? 0.6 : 1.0;

  drawCharacter(ctx, 'char_thief', lx + leftW / 2, top + innerH - 46, Math.min(innerH * 0.66, 175), {
    alpha: revealAlpha, highlight: okCount >= 2,
  });
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(okCount >= 2 ? '锁定嫌犯：怪盗 U！' : `线索显影中 (${okCount}/2)`, lx + leftW / 2, top + innerH - 22);

  const rx = lx + leftW + 14;
  const rw = W - padX - 14 - rx;
  roundRect(ctx, rx, top, rw, innerH, 16, COLORS.panel, COLORS.outline, 2.5, 3);

  let y = top + 18;
  SKETCH_SLOTS.forEach((slot) => {
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`• ${slot.title}`, rx + 16, y);
    const optW = Math.floor((rw - 44) / 2);
    slot.options.forEach((opt, i) => {
      const picked = state.sketchPicked[slot.id] === opt.id;
      const bg = picked ? (opt.correct ? COLORS.mint : COLORS.berrySoft) : '#FFFFFF';
      drawButton(ctx, hitBoxes, `sketch_${slot.id}_${opt.id}`, rx + 16 + i * (optW + 12), y + 14, optW, 34, opt.label, bg, COLORS.text, 12);
    });
    y += 58;
  });

  if (state.mode === 'challenge') {
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`• 挑战暗号：${CHALLENGE_LOCK.prompt}`, rx + 16, y);
    const cw = Math.floor((rw - 52) / 3);
    CHALLENGE_LOCK.choices.forEach((ch, idx) => {
      const picked = state.lockPicked === idx;
      const bg = picked ? (idx === CHALLENGE_LOCK.answerIdx ? COLORS.mint : COLORS.berrySoft) : COLORS.amberSoft;
      drawButton(ctx, hitBoxes, `lock_${idx}`, rx + 16 + idx * (cw + 10), y + 16, cw, 32, ch, bg, COLORS.text, 12);
    });
  }

  const allSketchOk = okCount === SKETCH_SLOTS.length;
  const lockOk = state.mode !== 'challenge' || state.lockPicked === CHALLENGE_LOCK.answerIdx;

  drawButton(
    ctx,
    hitBoxes,
    'go_maze',
    rx + 16,
    top + innerH - 48,
    Math.min(260, rw - 32),
    38,
    allSketchOk && lockOk ? '真凶锁定！开始追捕 ›' : '选完正确特征后出发',
    allSketchOk && lockOk ? COLORS.amber : '#EAECEE',
    COLORS.text,
    13
  );
}

function renderMaze(ctx, hitBoxes, W, H, padX, padY, state, t) {
  drawTopBar(ctx, hitBoxes, W, padX, padY, state, `5/5 · 迷宫追捕 · ${state.timeLeft}s`, true);
  const top = padY + 56;
  const innerH = H - padY - 38 - top;

  const sideW = Math.min(182, Math.round(W * 0.24));
  const availW = W - padX * 2 - 42 - sideW;
  const tile = Math.max(18, Math.floor(Math.min(availW / MAZE_W, innerH / MAZE_H)));
  const gridW = tile * MAZE_W;
  const gridH = tile * MAZE_H;
  const gx = padX + 14 + Math.floor((availW - gridW) / 2);
  const gy = top + Math.floor((innerH - gridH) / 2);

  // 背景铺一层追捕漫画氛围图
  ctx.save();
  roundRect(ctx, padX + 14, top, availW, innerH, 14, '#F5E4C3', COLORS.outline, 2);
  ctx.clip();
  drawComicCover(ctx, 'maze', padX + 14, top, availW, innerH);
  ctx.fillStyle = 'rgba(255,248,232,0.52)';
  ctx.fillRect(padX + 14, top, availW, innerH);
  ctx.restore();

  for (let y = 0; y < MAZE_H; y++) {
    for (let x = 0; x < MAZE_W; x++) {
      const ch = MAZE_GRID[y][x];
      const tx = gx + x * tile;
      const ty = gy + y * tile;
      if (ch === '#') {
        ctx.fillStyle = 'rgba(141,110,99,0.92)';
        ctx.fillRect(tx, ty, tile, tile);
        ctx.fillStyle = COLORS.wallTop;
        ctx.fillRect(tx + 2, ty + 2, tile - 4, Math.max(4, tile * 0.24));
      } else {
        ctx.fillStyle = (x + y) % 2 === 0 ? 'rgba(251,238,215,0.88)' : 'rgba(245,228,195,0.88)';
        ctx.fillRect(tx, ty, tile, tile);
      }
      ctx.strokeStyle = 'rgba(61,43,31,0.12)';
      ctx.lineWidth = 1;
      ctx.strokeRect(tx, ty, tile, tile);

      if (ch === 'G') {
        // 真实怪盗 U 小精灵在终点摇手挑衅！
        const drawnThief = drawCharacter(ctx, 'char_thief', tx + tile / 2, ty + tile - 1, tile * 1.12, {
          time: t, phase: 1.2, shadow: false,
        });
        if (!drawnThief) {
          roundRect(ctx, tx + 2, ty + 2, tile - 4, tile - 4, 6, COLORS.berry, COLORS.outline, 1.8);
        }
      }
    }
  }

  MAZE_GIMMICKS.forEach((g) => {
    const tx = gx + g.x * tile;
    const ty = gy + g.y * tile;
    if (g.type === 'gate' && state.gateOpen) return;
    const color = g.type === 'excavator' ? COLORS.amber : g.type === 'gate' ? '#34495E' : COLORS.sky;
    roundRect(ctx, tx + 2, ty + 2, tile - 4, tile - 4, 6, color, COLORS.outline, 1.6);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `bold ${Math.max(8, Math.floor(tile * 0.28))}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(g.label, tx + tile / 2, ty + tile / 2);
  });

  MAZE_ITEMS.forEach((it) => {
    if (state.itemsTaken[it.id]) return;
    const cx = gx + (it.x + 0.5) * tile;
    const cy = gy + (it.y + 0.5) * tile + Math.sin(t * 4 + it.x) * 1.8;
    ctx.beginPath();
    ctx.arc(cx, cy, tile * 0.28, 0, Math.PI * 2);
    ctx.fillStyle = it.type === 'mark' ? '#FFD54F' : '#BA68C8';
    ctx.fill();
    ctx.strokeStyle = COLORS.outline;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `bold ${Math.max(8, Math.floor(tile * 0.26))}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(it.label, cx, cy + 0.5);
  });

  // 真实屁屁脸侦探小精灵在迷宫中奔跑！
  const px = gx + (state.player.x + 0.5) * tile;
  const pFoot = gy + (state.player.y + 1) * tile - 1;
  const drawnHero = drawCharacter(ctx, 'char_pupu', px, pFoot, tile * 1.18, { time: t, phase: 0, shadow: false });
  if (!drawnHero) {
    ctx.beginPath();
    ctx.arc(px, gy + (state.player.y + 0.5) * tile, tile * 0.37, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.peach;
    ctx.fill();
  }

  state.popups.forEach((p) => {
    ctx.fillStyle = `rgba(214, 137, 16, ${Math.max(0, p.life)})`;
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(p.text, gx + (p.x + 0.5) * tile, gy + p.y * tile - (1 - p.life) * 24);
  });

  const rx = padX + 14 + availW + 14;
  roundRect(ctx, rx, top, sideW, innerH, 16, COLORS.panel, COLORS.outline, 2.5, 3);
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`得分：${state.mazeScore}`, rx + 14, top + 18);
  ctx.fillText(`铁门：${state.gateOpen ? '已开启 ✓' : '锁定中'}`, rx + 14, top + 38);

  const dSize = Math.min(42, Math.floor((sideW - 36) / 3));
  const dcx = rx + sideW / 2;
  const dcy = top + Math.max(96, innerH * 0.52);
  drawButton(ctx, hitBoxes, 'move_up', dcx - dSize / 2, dcy - dSize - 4, dSize, dSize, '↑', COLORS.skySoft, COLORS.text, 16);
  drawButton(ctx, hitBoxes, 'move_left', dcx - dSize * 1.5 - 4, dcy, dSize, dSize, '←', COLORS.skySoft, COLORS.text, 16);
  drawButton(ctx, hitBoxes, 'move_down', dcx - dSize / 2, dcy + 4, dSize, dSize, '↓', COLORS.skySoft, COLORS.text, 16);
  drawButton(ctx, hitBoxes, 'move_right', dcx + dSize / 2 + 4, dcy, dSize, dSize, '→', COLORS.skySoft, COLORS.text, 16);

  drawButton(ctx, hitBoxes, 'reset_maze', rx + 14, top + innerH - 42, sideW - 28, 30, '复位本屋', '#FFFFFF', COLORS.text, 12);
  return { gx, gy, tile };
}

function renderResult(ctx, hitBoxes, W, H, padX, padY, state, t) {
  drawTopBar(ctx, hitBoxes, W, padX, padY, state, '第 1 话结算 · 四档必杀技演出', true);
  const top = padY + 56;
  const innerH = H - padY - 38 - top;
  const bx = padX + 14;
  const bw = W - padX * 2 - 28;

  roundRect(ctx, bx, top, bw, innerH, 16, COLORS.amberSoft, COLORS.outline, 2.8, 4);
  ctx.save();
  roundRect(ctx, bx + 2, top + 2, bw - 4, innerH - 4, 14, null, null, 0);
  ctx.clip();
  drawComicCover(ctx, 'maze', bx, top, bw, innerH);
  ctx.fillStyle = 'rgba(255,248,232,0.58)';
  ctx.fillRect(bx, top, bw, innerH);
  ctx.restore();

  const r = state.result || { inferenceScore: 0, tierLabel: '', mazeScore: 0, rank: 'B', coins: 0, cleared: false };
  ctx.fillStyle = COLORS.text;
  ctx.font = `bold ${W >= 960 ? 24 : 18}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(r.cleared ? `🎉 破案成功！${r.tierLabel}` : '⏰ 时间到啦，再试一次吧！', bx + bw / 2, top + 16);

  ctx.font = 'bold 13px sans-serif';
  ctx.fillStyle = COLORS.muted;
  ctx.fillText(`推理分：${r.inferenceScore}/100   迷宫分：${r.mazeScore} (${r.rank} 级)   金币：+${r.coins}`, bx + bw / 2, top + 50);

  const cx = bx + bw / 2;
  const footY = top + innerH - 58;
  const heroH = Math.min(innerH * 0.56, 155);

  // 必杀技旋风气流特效！
  ctx.save();
  ctx.translate(cx, footY - heroH * 0.5);
  ctx.rotate(t * 2.5);
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(245,176,65,0.55)' : 'rgba(93,173,226,0.4)';
    ctx.beginPath();
    ctx.ellipse(heroH * 0.55, 0, 18, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 全员同框谢幕：呼噜宝 C 位必杀 + 布朗欢呼 + 怪盗 U 被抓住晕倒
  const pDrawn = drawCharacter(ctx, 'char_pupu', cx - 10, footY, heroH, { time: t, highlight: true, bounce: true });
  drawCharacter(ctx, 'char_brown', cx - 100, footY, heroH * 0.78, { time: t, phase: 1.1 });
  drawCharacter(ctx, 'char_thief', cx + 104, footY, heroH * 0.76, { time: t, phase: 2.0, rot: 0.22, alpha: 0.9 });
  if (!pDrawn) {
    drawPupuDetective(ctx, cx - 32, footY - 40, 34, t);
    drawBrown(ctx, cx + 32, footY - 34, 30, t);
  }

  drawSpeechBubble(ctx, bx + 18, top + innerH - 104, Math.min(248, bw - 36), 44, '呼噜宝', '失礼了！掉落碎片①「当胡萝卜」');

  drawButton(ctx, hitBoxes, 'replay_maze', cx - 166, top + innerH - 46, 152, 36, '重玩迷宫刷金币', COLORS.sky, '#FFFFFF', 13);
  drawButton(ctx, hitBoxes, 'open_notebook', cx + 14, top + innerH - 46, 152, 36, '去手册换图鉴', COLORS.mint, COLORS.text, 13);
}

module.exports = {
  renderPhoto,
  renderSketch,
  renderMaze,
  renderResult,
};
