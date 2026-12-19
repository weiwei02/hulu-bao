const { COLORS, roundRect, drawButton, drawSpeechBubble } = require('../ui/draw-utils');
const { drawPupuDetective, drawBrown, drawSuspectSketch } = require('../ui/characters');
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

function drawBakeryBase(ctx, sx, top, sceneW, innerH, state, showLabels) {
  ctx.fillStyle = '#FFECC7';
  ctx.fillRect(sx, top, sceneW, innerH * 0.56);
  ctx.fillStyle = '#E8CFA6';
  ctx.fillRect(sx, top + innerH * 0.56, sceneW, innerH * 0.44);

  // 地板格纹
  ctx.strokeStyle = 'rgba(139,90,60,0.12)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(sx + (sceneW * i) / 6, top + innerH * 0.56);
    ctx.lineTo(sx + (sceneW * i) / 6, top + innerH);
    ctx.stroke();
  }

  // 柜台与烤箱
  roundRect(ctx, sx + sceneW * 0.14, top + innerH * 0.35, sceneW * 0.72, innerH * 0.25, 10, COLORS.wood, COLORS.outline, 2.2);
  roundRect(ctx, sx + sceneW * 0.71, top + innerH * 0.17, sceneW * 0.19, innerH * 0.25, 8, '#A1887F', COLORS.outline, 2);

  // 提示光圈
  const threshold = state.mode === 'pure' ? 2 : 3;
  const hintTarget = state.photoMiss >= threshold ? PHOTO_TARGETS.find((t) => t.isClue && !state.photoFound[t.id]) : null;

  PHOTO_TARGETS.forEach((tg) => {
    const px = sx + tg.rx * sceneW;
    const py = top + tg.ry * innerH;
    const found = Boolean(state.photoFound[tg.id]);

    if (hintTarget && hintTarget.id === tg.id) {
      ctx.beginPath();
      ctx.arc(px, py, 28, 0, Math.PI * 2);
      ctx.strokeStyle = COLORS.mint;
      ctx.lineWidth = 4;
      ctx.stroke();
    }

    if (tg.id === 'flour') {
      ctx.fillStyle = '#FFFFFF';
      for (const [dx, dy] of [[-12, 4], [2, -5], [14, 7]]) {
        ctx.beginPath();
        ctx.ellipse(px + dx, py + dy, 9, 5.5, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (tg.id === 'spoon') {
      ctx.strokeStyle = COLORS.outline;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px - 14, py + 9);
      ctx.lineTo(px + 10, py - 8);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(px + 12, py - 10, 7.5, 0, Math.PI * 2);
      ctx.fillStyle = COLORS.purple;
      ctx.fill();
      ctx.stroke();
    } else if (tg.id === 'ribbon') {
      roundRect(ctx, px - 15, py - 5, 30, 10, 5, COLORS.sky, COLORS.outline, 2);
    } else if (tg.id === 'toast') {
      roundRect(ctx, px - 16, py - 14, 32, 26, 6, '#6E473B', COLORS.outline, 2);
    }

    if (found) {
      ctx.beginPath();
      ctx.arc(px, py, 18, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(88,214,141,0.35)';
      ctx.fill();
      ctx.strokeStyle = '#1E8449';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    if (showLabels) {
      ctx.fillStyle = COLORS.text;
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(found ? `✓ ${tg.label}` : tg.label, px, py + 18);
    }
  });
}

function renderPhoto(ctx, hitBoxes, W, H, padX, padY, state) {
  const foundCount = Object.keys(state.photoFound).length;
  drawTopBar(ctx, hitBoxes, W, padX, padY, state, `3/5 · 面包屋拍照搜证 (${foundCount}/3)`, true);
  const top = padY + 56;
  const innerH = H - padY - 38 - top;

  const sceneW = Math.round((W - padX * 2 - 42) * 0.72);
  const sx = padX + 14;
  const viewport = { x: sx, y: top, w: sceneW, h: innerH };

  roundRect(ctx, sx, top, sceneW, innerH, 16, '#F7E5C8', COLORS.outline, 2.5, 3);
  ctx.save();
  roundRect(ctx, sx + 2, top + 2, sceneW - 4, innerH - 4, 14, null, null, 0);
  ctx.clip();
  drawBakeryBase(ctx, sx, top, sceneW, innerH, state, true);

  // 真实圆形放大镜局部渲染（跟随最近点击点）
  if (state.lensPos && state.zoom > 1.05) {
    const lx = sx + state.lensPos.rx * sceneW;
    const ly = top + state.lensPos.ry * innerH;
    const lensR = Math.min(54, innerH * 0.19);
    ctx.save();
    ctx.beginPath();
    ctx.arc(lx, ly, lensR, 0, Math.PI * 2);
    ctx.clip();
    ctx.translate(lx, ly);
    ctx.scale(state.zoom, state.zoom);
    ctx.translate(-lx, -ly);
    drawBakeryBase(ctx, sx, top, sceneW, innerH, state, false);
    ctx.restore();

    ctx.beginPath();
    ctx.arc(lx, ly, lensR, 0, Math.PI * 2);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.strokeStyle = COLORS.outline;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(61,43,31,0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(sx + 12, top + 12, sceneW - 24, innerH - 24);
  ctx.fillStyle = 'rgba(61,43,31,0.82)';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(`放大镜倍率：${state.zoom.toFixed(1)}×`, sx + 20, top + 20);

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
  ctx.fillText('镜头变焦', rx + 12, top + 16);

  [1.0, 1.4, 1.8].forEach((z, idx) => {
    const active = Math.abs(state.zoom - z) < 0.05;
    drawButton(ctx, hitBoxes, `zoom_${z}`, rx + 12, top + 36 + idx * 36, rw - 24, 30, `${z.toFixed(1)}× 放大`, active ? COLORS.sky : '#FFFFFF', active ? '#FFFFFF' : COLORS.text, 12);
  });

  if (foundCount >= 3) {
    drawButton(ctx, hitBoxes, 'go_contradiction', rx + 12, top + innerH - 50, rw - 24, 38, '去质问证人 ›', COLORS.mint, COLORS.text, 13);
  } else {
    ctx.fillStyle = COLORS.muted;
    ctx.font = '11px sans-serif';
    ctx.fillText('切到 ≥1.4× 后', rx + 12, top + innerH - 36);
    ctx.fillText('点击线索即可拍照', rx + 12, top + innerH - 20);
  }
  return viewport;
}

function renderSketch(ctx, hitBoxes, W, H, padX, padY, state) {
  drawTopBar(ctx, hitBoxes, W, padX, padY, state, '4/5 · 证词整合与嫌犯拼画像', true);
  const top = padY + 56;
  const innerH = H - padY - 38 - top;

  const lx = padX + 14;
  const leftW = Math.round((W - padX * 2 - 42) * 0.34);
  roundRect(ctx, lx, top, leftW, innerH, 16, COLORS.skySoft, COLORS.outline, 2.5, 3);
  drawSuspectSketch(ctx, lx + leftW / 2, top + innerH * 0.45, Math.min(72, innerH * 0.32), state.sketchPicked);
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('实时嫌犯画像', lx + leftW / 2, top + innerH - 22);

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

  const allSketchOk = SKETCH_SLOTS.every((s) => {
    const opt = s.options.find((o) => o.id === state.sketchPicked[s.id]);
    return opt && opt.correct;
  });
  const lockOk = state.mode !== 'challenge' || state.lockPicked === CHALLENGE_LOCK.answerIdx;

  drawButton(
    ctx,
    hitBoxes,
    'go_maze',
    rx + 16,
    top + innerH - 48,
    Math.min(260, rw - 32),
    38,
    allSketchOk && lockOk ? '画像完成！开始 120s 迷宫 ›' : '选完正确特征后出发',
    allSketchOk && lockOk ? COLORS.amber : '#EAECEE',
    COLORS.text,
    13
  );
}

function renderMaze(ctx, hitBoxes, W, H, padX, padY, state, t) {
  drawTopBar(ctx, hitBoxes, W, padX, padY, state, `5/5 · 11×9 迷宫追捕 · ${state.timeLeft}s`, true);
  const top = padY + 56;
  const innerH = H - padY - 38 - top;

  const sideW = Math.min(182, Math.round(W * 0.24));
  const availW = W - padX * 2 - 42 - sideW;
  const tile = Math.max(18, Math.floor(Math.min(availW / MAZE_W, innerH / MAZE_H)));
  const gridW = tile * MAZE_W;
  const gridH = tile * MAZE_H;
  const gx = padX + 14 + Math.floor((availW - gridW) / 2);
  const gy = top + Math.floor((innerH - gridH) / 2);

  for (let y = 0; y < MAZE_H; y++) {
    for (let x = 0; x < MAZE_W; x++) {
      const ch = MAZE_GRID[y][x];
      const tx = gx + x * tile;
      const ty = gy + y * tile;
      if (ch === '#') {
        ctx.fillStyle = COLORS.wall;
        ctx.fillRect(tx, ty, tile, tile);
        ctx.fillStyle = COLORS.wallTop;
        ctx.fillRect(tx + 2, ty + 2, tile - 4, Math.max(4, tile * 0.25));
      } else {
        ctx.fillStyle = (x + y) % 2 === 0 ? COLORS.floor : COLORS.floorAlt;
        ctx.fillRect(tx, ty, tile, tile);
      }
      ctx.strokeStyle = 'rgba(61,43,31,0.12)';
      ctx.lineWidth = 1;
      ctx.strokeRect(tx, ty, tile, tile);

      if (ch === 'G') {
        const pulse = Math.sin(t * 5) * 1.5;
        roundRect(ctx, tx + 2, ty + 2 + pulse, tile - 4, tile - 4, 6, COLORS.berry, COLORS.outline, 1.8);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `bold ${Math.max(10, Math.floor(tile * 0.36))}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('盗', tx + tile / 2, ty + tile / 2 + pulse);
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

  // 呼噜宝玩家棋子
  const px = gx + (state.player.x + 0.5) * tile;
  const py = gy + (state.player.y + 0.5) * tile;
  ctx.beginPath();
  ctx.arc(px, py, tile * 0.37, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.peach;
  ctx.fill();
  ctx.strokeStyle = COLORS.outline;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.fillStyle = COLORS.text;
  ctx.font = `bold ${Math.max(9, Math.floor(tile * 0.34))}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('探', px, py + 0.5);

  // 飘字动画
  state.popups.forEach((p) => {
    ctx.fillStyle = `rgba(214, 137, 16, ${Math.max(0, p.life)})`;
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(p.text, gx + (p.x + 0.5) * tile, gy + p.y * tile - (1 - p.life) * 24);
  });

  // 右侧控制台 + 方向键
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

  const r = state.result || { inferenceScore: 0, tierLabel: '', mazeScore: 0, rank: 'B', coins: 0, cleared: false };
  ctx.fillStyle = COLORS.text;
  ctx.font = `bold ${W >= 960 ? 24 : 19}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(r.cleared ? `🎉 破案成功！${r.tierLabel}` : '⏰ 时间到啦，再试一次吧！', bx + bw / 2, top + 18);

  ctx.font = 'bold 14px sans-serif';
  ctx.fillStyle = COLORS.muted;
  ctx.fillText(`推理分：${r.inferenceScore}/100   迷宫分：${r.mazeScore} (${r.rank} 级)   金币：+${r.coins}`, bx + bw / 2, top + 56);

  // 旋转光环必杀技演出动画
  const cx = bx + bw / 2;
  const cy = top + innerH * 0.56;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(t * 2.2);
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(245,176,65,0.45)' : 'rgba(93,173,226,0.35)';
    ctx.beginPath();
    ctx.ellipse(54, 0, 14, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  drawPupuDetective(ctx, cx - 42, cy, 34, t);
  drawBrown(ctx, cx + 42, cy + 4, 30, t);
  drawSpeechBubble(ctx, bx + 20, top + innerH - 110, Math.min(260, bw - 40), 48, '呼噜宝', '噗噗！真像只有一个！金币已存进手册啦！');

  drawButton(ctx, hitBoxes, 'replay_maze', cx - 166, top + innerH - 48, 152, 36, '重玩迷宫刷金币', COLORS.sky, '#FFFFFF', 13);
  drawButton(ctx, hitBoxes, 'open_notebook', cx + 14, top + innerH - 48, 152, 36, '去手册换图鉴', COLORS.mint, COLORS.text, 13);
}

module.exports = {
  renderPhoto,
  renderSketch,
  renderMaze,
  renderResult,
};
