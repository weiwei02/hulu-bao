import {
  Node,
  Color,
  Graphics,
  Label,
  Sprite,
  SpriteFrame,
  UITransform,
  Input,
  Vec3,
  Layers,
} from 'cc';
import {
  PuzzleInstance,
  PuzzleAction,
  ClueIconId,
  ALL_ICONS,
  ICON_NAMES,
  getWirePorts,
  isExtendedPuzzleType,
  getExtendedPuzzleMeta,
} from './core/PuzzleCatalog';

export interface PuzzleRenderContext {
  root: Node;
  frames: Record<string, SpriteFrame>;
  isStoryMode: boolean;
  onAction: (action: PuzzleAction) => void;
  onReroll?: () => void;
  onBoost?: () => void;
  boostUsed?: boolean;
  addButton: (
    parent: Node,
    text: string,
    x: number,
    y: number,
    w: number,
    h: number,
    fillHex: string,
    textHex: string,
    onClick: () => void,
    fontSize?: number
  ) => Node;
  drawRoundedPanel: (
    parent: Node,
    name: string,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    fill: Color,
    stroke: Color,
    lineW?: number
  ) => Node;
  createLabel: (
    parent: Node,
    name: string,
    text: string,
    x: number,
    y: number,
    w: number,
    h: number,
    size: number,
    color: Color,
    bold?: boolean
  ) => Label;
}

export interface PuzzleLiveRefs {
  timerLabel: Label | null;
  phaseLabel: Label | null;
  fartNeedle: Node | null;
  fartBarX: number;
  fartBarW: number;
}

function createUINode(name: string, parent: Node, w = 0, h = 0): Node {
  const n = new Node(name);
  n.layer = Layers.Enum.UI_2D;
  n.setParent(parent);
  const ut = n.addComponent(UITransform);
  if (w > 0 && h > 0) ut.setContentSize(w, h);
  return n;
}

function createOverlayGraphics(parent: Node, name = 'OverlayGfx'): Graphics {
  const n = createUINode(name, parent);
  return n.addComponent(Graphics);
}

export function drawClueIcon(
  g: Graphics,
  icon: ClueIconId,
  cx: number,
  cy: number,
  s = 1,
  silhouette = false,
  opts?: { missingDetail?: boolean; mirror?: boolean; tintShift?: number }
): void {
  const shift = opts?.tintShift || 0;
  const missing = Boolean(opts?.missingDetail);
  const dir = opts?.mirror ? -1 : 1;

  const adjust = (c: Color): Color => {
    if (!shift) return c;
    return new Color(
      Math.max(0, Math.min(255, c.r - shift)),
      Math.max(0, Math.min(255, c.g + Math.round(shift * 0.35))),
      Math.max(0, Math.min(255, c.b + Math.round(shift * 0.55))),
      c.a
    );
  };
  const fillOrSil = (c: Color) => (silhouette ? new Color(28, 30, 38, 255) : adjust(c));
  const strokeOrSil = (c: Color) => (silhouette ? new Color(28, 30, 38, 255) : adjust(c));

  if (icon === 'pie') {
    g.fillColor = fillOrSil(new Color(235, 170, 72, 255));
    g.circle(cx, cy, 17 * s);
    g.fill();
    g.fillColor = fillOrSil(new Color(148, 72, 182, 255));
    g.circle(cx, cy, 11 * s);
    g.fill();
    if (!silhouette) {
      g.strokeColor = adjust(new Color(255, 224, 150, 255));
      g.lineWidth = 2;
      g.moveTo(cx - 8 * s, cy);
      g.lineTo(cx + 8 * s, cy);
      if (!missing) {
        g.moveTo(cx, cy - 8 * s);
        g.lineTo(cx, cy + 8 * s);
      }
      g.stroke();
    }
  } else if (icon === 'ribbon') {
    g.fillColor = fillOrSil(new Color(74, 150, 232, 255));
    g.moveTo(cx, cy);
    g.lineTo(cx - 17 * s, cy + 10 * s);
    g.lineTo(cx - 17 * s, cy - 10 * s);
    g.close();
    g.fill();
    g.moveTo(cx, cy);
    g.lineTo(cx + 17 * s, cy + 10 * s);
    g.lineTo(cx + 17 * s, cy - 10 * s);
    g.close();
    g.fill();
    if (!missing || silhouette) {
      g.fillColor = fillOrSil(new Color(44, 108, 194, 255));
      g.circle(cx, cy, 5.5 * s);
      g.fill();
    }
  } else if (icon === 'magnifier') {
    g.strokeColor = strokeOrSil(new Color(112, 74, 42, 255));
    g.lineWidth = 5 * s;
    g.moveTo(cx + dir * 5 * s, cy - 5 * s);
    g.lineTo(cx + dir * 15 * s, cy - 15 * s);
    g.stroke();
    g.fillColor = fillOrSil(new Color(180, 228, 250, 255));
    g.strokeColor = strokeOrSil(new Color(92, 62, 34, 255));
    g.lineWidth = 3.5 * s;
    g.circle(cx - dir * 3 * s, cy + 3 * s, 11 * s);
    g.fill();
    g.stroke();
    if (!silhouette && !missing) {
      g.strokeColor = adjust(new Color(255, 255, 255, 235));
      g.lineWidth = 2.2 * s;
      g.moveTo(cx - dir * 7 * s, cy + 6 * s);
      g.lineTo(cx - dir * 3 * s, cy + 9 * s);
      g.stroke();
    }
  } else if (icon === 'crown') {
    g.fillColor = fillOrSil(new Color(246, 198, 58, 255));
    g.moveTo(cx - 15 * s, cy - 9 * s);
    g.lineTo(cx - 15 * s, cy + 8 * s);
    g.lineTo(cx - 6 * s, cy + 1 * s);
    g.lineTo(cx, cy + 12 * s);
    g.lineTo(cx + 6 * s, cy + 1 * s);
    g.lineTo(cx + 15 * s, cy + 8 * s);
    g.lineTo(cx + 15 * s, cy - 9 * s);
    g.close();
    g.fill();
    if (!silhouette && !missing) {
      g.fillColor = adjust(new Color(224, 68, 88, 255));
      g.circle(cx, cy - 2 * s, 3 * s);
      g.fill();
    }
  } else if (icon === 'carrot') {
    g.fillColor = fillOrSil(new Color(242, 134, 44, 255));
    g.moveTo(cx - 11 * s, cy + 10 * s);
    g.lineTo(cx + 11 * s, cy + 10 * s);
    g.lineTo(cx + dir * 2 * s, cy - 16 * s);
    g.close();
    g.fill();
    g.fillColor = fillOrSil(new Color(74, 178, 86, 255));
    g.circle(cx - dir * 5 * s, cy + 13 * s, 5 * s);
    if (!missing || silhouette) {
      g.circle(cx + dir * 5 * s, cy + 13 * s, 5 * s);
    }
    g.fill();
  } else {
    // key
    g.strokeColor = strokeOrSil(new Color(224, 168, 42, 255));
    g.lineWidth = 4 * s;
    g.circle(cx - dir * 8 * s, cy, 7 * s);
    g.stroke();
    g.moveTo(cx - dir * 1 * s, cy);
    g.lineTo(cx + dir * 16 * s, cy);
    g.moveTo(cx + dir * 10 * s, cy);
    g.lineTo(cx + dir * 10 * s, cy - 7 * s);
    if (!missing || silhouette) {
      g.moveTo(cx + dir * 15 * s, cy);
      g.lineTo(cx + dir * 15 * s, cy - 5 * s);
    }
    g.stroke();
  }
}

export function renderPuzzleUI(p: PuzzleInstance, ctx: PuzzleRenderContext): PuzzleLiveRefs {
  const refs: PuzzleLiveRefs = {
    timerLabel: null,
    phaseLabel: null,
    fartNeedle: null,
    fartBarX: 120,
    fartBarW: 580,
  };

  // Top status bar for all 30 games (y = 228, clears Top HUD & FPS)
  ctx.drawRoundedPanel(
    ctx.root,
    'PuzzleStatusBar',
    120,
    228,
    780,
    46,
    18,
    new Color(255, 250, 236, 245),
    new Color(88, 62, 42, 255),
    2.5
  );

  const timeStr =
    p.meta.timeLimitSec > 0
      ? `⏱ ${Math.ceil(p.timeLeft)}s`
      : `🎯 机会 ${p.mistakes}/${p.maxMistakes}`;
  const roundStr = p.totalRounds > 1 ? ` ｜ 第 ${p.round}/${p.totalRounds} 轮` : '';
  const errStr =
    p.meta.timeLimitSec > 0 && p.maxMistakes < 50
      ? ` ｜ 失误 ${p.mistakes}/${p.maxMistakes}`
      : '';
  refs.timerLabel = ctx.createLabel(
    ctx.root,
    'PuzzleTimerLbl',
    `#${p.meta.index} ${p.meta.title} (Lv.${p.difficulty})   ${timeStr}${roundStr}${errStr}`,
    16,
    228,
    530,
    36,
    17,
    p.meta.timeLimitSec > 0 && p.timeLeft <= 10 ? new Color(210, 44, 44, 255) : new Color(58, 40, 26, 255),
    true
  );

  if (ctx.onBoost) {
    const boostLabel = ctx.boostUsed
      ? '✓ 已生效'
      : p.meta.timeLimitSec > 0
        ? '⏳+15s(30币)'
        : '🛡️护盾(30币)';
    ctx.addButton(
      ctx.root,
      boostLabel,
      338,
      228,
      112,
      34,
      ctx.boostUsed ? '#A9DFBF' : '#F5B041',
      ctx.boostUsed ? '#1E6B3A' : '#3A2414',
      ctx.onBoost,
      13
    );
  }

  if (ctx.onReroll) {
    const rerollLabel = ctx.isStoryMode ? '换题(15币)' : '换一题 🎲';
    ctx.addButton(ctx.root, rerollLabel, 454, 228, 104, 34, '#6EC4E8', '#FFFFFF', ctx.onReroll, 14);
  }

  // Memorize-phase banner with instant-ready button
  if (p.phase === 'memorize') {
    ctx.drawRoundedPanel(
      ctx.root,
      'MemBanner',
      120,
      174,
      620,
      44,
      16,
      new Color(255, 240, 188, 250),
      new Color(188, 128, 34, 255),
      2.5
    );
    refs.phaseLabel = ctx.createLabel(
      ctx.root,
      'MemLbl',
      `快记住下方图案！（${p.phaseTimer.toFixed(1)} 秒后自动隐藏）`,
      36,
      174,
      420,
      34,
      18,
      new Color(110, 62, 16, 255),
      true
    );
    ctx.addButton(
      ctx.root,
      '记住了，开始 ›',
      336,
      174,
      162,
      36,
      '#5CC87A',
      '#FFFFFF',
      () => ctx.onAction({ kind: 'ready' }),
      16
    );
  }

  // Dispatch to bespoke renderer by puzzle type
  switch (p.type) {
    case 'maze':
      renderMazeBoard(p, ctx);
      break;
    case 'spot_odd':
      renderSpotOdd(p, ctx);
      break;
    case 'shadow_match':
      renderShadowMatch(p, ctx);
      break;
    case 'count_clues':
      renderCountClues(p, ctx);
      break;
    case 'whack_thief':
      renderWhackThief(p, ctx);
      break;
    case 'memory_match':
      renderMemoryMatch(p, ctx);
      break;
    case 'simon_says':
      renderSimonSays(p, ctx);
      break;
    case 'flash_grid':
      renderFlashGrid(p, ctx);
      break;
    case 'missing_item':
      renderMissingItem(p, ctx);
      break;
    case 'order_recall':
      renderOrderRecall(p, ctx);
      break;
    case 'code_lock':
      renderCodeLock(p, ctx);
      break;
    case 'mini_sudoku':
      renderMiniSudoku(p, ctx);
      break;
    case 'timeline_sort':
      renderTimelineSort(p, ctx);
      break;
    case 'lights_out':
      renderLightsOut(p, ctx);
      break;
    case 'wire_circuit':
      renderWireCircuit(p, ctx);
      break;
    case 'slide_puzzle':
      renderSlidePuzzle(p, ctx);
      break;
    case 'mirror_sym':
      renderMirrorSym(p, ctx);
      break;
    case 'path_trace':
      renderPathTrace(p, ctx);
      break;
    case 'make_target':
      renderMakeTarget(p, ctx);
      break;
    case 'number_sort':
      renderNumberSort(p, ctx);
      break;
    case 'pair_match':
      renderPairMatch(p, ctx);
      break;
    case 'fart_timing':
      renderFartTiming(p, ctx, refs);
      break;
    case 'safe_dial':
      renderSafeDial(p, ctx);
      break;
    case 'color_stroop':
      renderColorStroop(p, ctx);
      break;
    default:
      if (isExtendedPuzzleType(p.type)) {
        const ext = getExtendedPuzzleMeta(p.type);
        if (ext?.archetype === 'pair_match') renderPairMatch(p, ctx);
        else if (ext?.archetype === 'sequence_order') renderTimelineSort(p, ctx);
        else if (ext?.archetype === 'path_grid') renderPathTrace(p, ctx);
        else if (ext?.archetype === 'toggle_matrix') renderToggleMatrix(p, ctx);
        else if (ext?.archetype === 'water_jug') renderWaterJug(p, ctx);
        else if (ext?.archetype === 'hanoi_tower') renderHanoiTower(p, ctx);
        else if (ext?.archetype === 'one_stroke') renderOneStroke(p, ctx);
        else if (ext?.archetype === 'nonogram') renderNonogram(p, ctx);
        else if (ext?.archetype === 'lights_out') renderExtLightsOut(p, ctx);
        else if (ext?.archetype === 'sliding_puzzle') renderExtSlidingPuzzle(p, ctx);
        else if (ext?.archetype === 'visual_board_pick') renderVisualBoardPick(p, ctx);
        else if (ext?.archetype === 'tally_counter') renderTallyCounter(p, ctx);
        else if (ext?.archetype === 'keypad_solve') renderKeypadSolve(p, ctx);
        else if (ext?.archetype === 'coin_builder') renderCoinBuilder(p, ctx);
        else if (ext?.archetype === 'bubble_pop') renderBubblePop(p, ctx);
        else if (ext?.archetype === 'operator_slots') renderOperatorSlots(p, ctx);
        else if (ext?.archetype === 'memory_spot') renderMemorySpot(p, ctx);
        else if (ext?.archetype === 'spatial_interactive') renderSpatialInteractive(p, ctx);
        else renderChoiceQuiz(p, ctx);
      } else {
        // pattern_seq, truth_liar, quick_math, balance_scale, missing_op, odd_category
        renderChoiceQuiz(p, ctx);
      }
      break;
  }

  return refs;
}

// ============================================================
// 1. Maze (11x9 vector brick maze, ZERO Chinese text on tiles)
// ============================================================
function renderMazeBoard(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  const grid: string[] = p.data.grid;
  const cols = grid[0].length;
  const rows = grid.length;
  const tile = Math.min(44, Math.floor(650 / cols), Math.floor(430 / rows));
  const startX = -tile * cols / 2 - 20;
  const startY = tile * rows / 2 - 26;

  const board = createUINode('MazeBoard', ctx.root);
  const g = board.addComponent(Graphics);

  // Outer frame
  g.fillColor = new Color(62, 46, 36, 255);
  g.roundRect(startX - 8, startY - rows * tile - 8, cols * tile + 16, rows * tile + 16, 12);
  g.fill();

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const ch = grid[y][x];
      const tx = startX + x * tile;
      const ty = startY - (y + 1) * tile;
      const cx = tx + tile / 2;
      const cy = ty + tile / 2;

      if (ch === '#') {
        g.fillColor = new Color(118, 86, 66, 255);
        g.rect(tx + 1, ty + 1, tile - 2, tile - 2);
        g.fill();
        g.fillColor = new Color(142, 106, 82, 255);
        g.rect(tx + 4, ty + tile / 2 + 1, tile - 8, tile / 2 - 5);
        g.fill();
      } else {
        g.fillColor = (x + y) % 2 === 0 ? new Color(246, 236, 212, 255) : new Color(238, 226, 198, 255);
        g.rect(tx + 1, ty + 1, tile - 2, tile - 2);
        g.fill();
      }

      const key = `${x},${y}`;
      if (ch === 'B') {
        g.fillColor = p.data.gateOpen ? new Color(84, 196, 104, 255) : new Color(246, 184, 48, 255);
        g.circle(cx, cy, 14);
        g.fill();
        g.fillColor = new Color(255, 250, 224, 255);
        g.circle(cx, cy, 6);
        g.fill();
      } else if (ch === 'D' && !p.data.gateOpen) {
        g.fillColor = new Color(62, 74, 88, 255);
        g.roundRect(tx + 6, ty + 6, tile - 12, tile - 12, 6);
        g.fill();
        g.strokeColor = new Color(195, 208, 222, 255);
        g.lineWidth = 3;
        for (const dx of [-8, 0, 8]) {
          g.moveTo(cx + dx, ty + 9);
          g.lineTo(cx + dx, ty + tile - 9);
        }
        g.stroke();
      } else if (ch === 'P' && !p.data.collected.includes(key)) {
        drawClueIcon(g, 'pie', cx, cy, 0.8);
      } else if (ch === 'M' && !p.data.collected.includes(key)) {
        drawClueIcon(g, 'crown', cx, cy, 0.8);
      }
    }
  }

  // Spawn Pupu & Thief sprites (with UI_2D layer + vector fallback)
  const spawnActor = (key: string, gx: number, gy: number) => {
    const px = startX + (gx + 0.5) * tile;
    const py = startY - (gy + 0.5) * tile;
    const sf = ctx.frames[key];
    if (sf) {
      const actorSize = tile * 0.9;
      const n = createUINode(`Maze_${key}`, ctx.root, actorSize, actorSize);
      const sp = n.addComponent(Sprite);
      sp.sizeMode = Sprite.SizeMode.CUSTOM;
      sp.trim = false;
      sp.spriteFrame = sf;
      // In Cocos Creator 3.8, assigning spriteFrame resets UITransform size — ALWAYS re-apply after!
      const ut = n.getComponent(UITransform)!;
      const orig = sf.originalSize;
      const aspect = orig.width > 0 && orig.height > 0 ? orig.width / orig.height : 1;
      const w = aspect >= 1 ? actorSize : actorSize * aspect;
      const h = aspect >= 1 ? actorSize / aspect : actorSize;
      ut.setContentSize(w, h);
      n.setPosition(px, py, 0);
    } else {
      const n = createUINode(`Maze_${key}`, ctx.root, tile * 0.85, tile * 0.85);
      n.setPosition(px, py, 0);
      const mg = n.addComponent(Graphics);
      mg.fillColor = key === 'char_pupu' ? new Color(245, 176, 65, 255) : new Color(142, 68, 173, 255);
      mg.circle(0, 0, tile * 0.36);
      mg.fill();
      mg.strokeColor = new Color(61, 43, 31, 255);
      mg.lineWidth = 2.5;
      mg.circle(0, 0, tile * 0.36);
      mg.stroke();
    }
  };
  spawnActor('char_pupu', p.data.px, p.data.py);
  spawnActor('char_thief', p.data.gx, p.data.gy);

  // D-pad on right
  const dcx = 445;
  const dcy = 20;
  ctx.addButton(ctx.root, '↑', dcx, dcy + 68, 66, 56, '#DCEEFF', '#2D2016', () => ctx.onAction({ kind: 'move', dx: 0, dy: -1 }), 26);
  ctx.addButton(ctx.root, '←', dcx - 72, dcy, 66, 56, '#DCEEFF', '#2D2016', () => ctx.onAction({ kind: 'move', dx: -1, dy: 0 }), 26);
  ctx.addButton(ctx.root, '→', dcx + 72, dcy, 66, 56, '#DCEEFF', '#2D2016', () => ctx.onAction({ kind: 'move', dx: 1, dy: 0 }), 26);
  ctx.addButton(ctx.root, '↓', dcx, dcy - 68, 66, 56, '#DCEEFF', '#2D2016', () => ctx.onAction({ kind: 'move', dx: 0, dy: 1 }), 26);
  ctx.addButton(ctx.root, '复位迷宫', dcx, dcy - 150, 152, 42, '#FFF5E2', '#4E3524', () => ctx.onAction({ kind: 'reset' }), 17);
}

// ============================================================
// 2. Spot Odd (4x4 vector icon matrix)
// ============================================================
function renderSpotOdd(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  const cols: number = p.data.cols || 4;
  const rows: number = p.data.rows || 4;
  const baseIcon: ClueIconId = p.data.baseIcon;
  const stepX = cols >= 5 ? 88 : 102;
  const stepY = rows >= 5 ? 74 : 88;
  const cellW = cols >= 5 ? 78 : 88;
  const cellH = rows >= 5 ? 64 : 76;
  const boardX = 120;
  const boardW = cols * stepX + 34;
  const boardH = rows * stepY + 34;
  const startX = boardX - ((cols - 1) * stepX) / 2;
  const startY = 114;
  const boardCenterY = startY - ((rows - 1) * stepY) / 2;

  // Subtle cream tray behind the matrix so icons never clash with busy maze artwork or Pupu
  ctx.drawRoundedPanel(
    ctx.root,
    'SpotOddBoard',
    boardX,
    boardCenterY,
    boardW,
    boardH,
    18,
    new Color(246, 234, 206, 236),
    new Color(92, 66, 44, 255),
    2.5
  );
  ctx.createLabel(
    ctx.root,
    'SpotOddTip',
    `全是「${ICON_NAMES[baseIcon]}」——找出唯一有细微差异的那一个！`,
    boardX,
    176,
    540,
    28,
    16,
    new Color(88, 56, 28, 255),
    true
  );

  for (let i = 0; i < p.data.cells.length; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cx = startX + col * stepX;
    const cy = startY - row * stepY;
    const cData = p.data.cells[i];
    const cell = ctx.drawRoundedPanel(
      ctx.root,
      `Odd_${i}`,
      cx,
      cy,
      cellW,
      cellH,
      12,
      new Color(255, 250, 236, 255),
      new Color(92, 66, 44, 255),
      2.2
    );
    const iconHolder = createUINode(`OddIcon_${i}`, cell);
    if (cData.angle) {
      iconHolder.setRotationFromEuler(0, 0, cData.angle);
    }
    const g = iconHolder.addComponent(Graphics);
    const baseScale = (cols >= 5 ? 1.02 : 1.24) * (cData.scale || 1);
    drawClueIcon(g, cData.icon, 0, 0, baseScale, false, {
      missingDetail: cData.variant === 'missing_detail',
      mirror: cData.variant === 'mirror',
      tintShift: cData.tintShift || 0,
    });
    cell.on(Input.EventType.TOUCH_END, () => ctx.onAction({ kind: 'pick', index: i }));
  }
}

// ============================================================
// 3. Shadow Match (Silhouette top + 4 color icons bottom)
// ============================================================
function renderShadowMatch(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  const topCard = ctx.drawRoundedPanel(
    ctx.root,
    'ShadowCard',
    120,
    78,
    240,
    180,
    20,
    new Color(235, 240, 252, 255),
    new Color(62, 68, 96, 255),
    3
  );
  const silNode = createUINode('SilIcon', topCard);
  silNode.setRotationFromEuler(0, 0, p.data.rotDeg);
  const sg = silNode.addComponent(Graphics);
  drawClueIcon(sg, p.data.targetIcon, 0, 0, 2.5, true);

  for (let i = 0; i < 4; i++) {
    const cx = -120 + i * 160;
    const card = ctx.drawRoundedPanel(
      ctx.root,
      `ShChoice_${i}`,
      cx,
      -120,
      138,
      126,
      16,
      new Color(255, 250, 236, 255),
      new Color(92, 66, 44, 255),
      2.5
    );
    const g = createOverlayGraphics(card);
    drawClueIcon(g, p.data.choices[i], 0, 10, 1.6, false);
    ctx.createLabel(card, 'Lbl', ICON_NAMES[p.data.choices[i] as ClueIconId], 0, -42, 120, 28, 17, new Color(62, 42, 26, 255), true);
    card.on(Input.EventType.TOUCH_END, () => ctx.onAction({ kind: 'pick', index: i }));
  }
}

// ============================================================
// 4. Count Clues (Scattered icons + 4 number buttons)
// ============================================================
function renderCountClues(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  const board = ctx.drawRoundedPanel(
    ctx.root,
    'CountBoard',
    120,
    60,
    560,
    240,
    18,
    new Color(255, 248, 232, 255),
    new Color(96, 68, 44, 255),
    3
  );
  const g = createOverlayGraphics(board);
  for (const it of p.data.items) {
    drawClueIcon(g, it.icon, it.x, it.y, 1.1);
  }
  ctx.createLabel(
    ctx.root,
    'CountAsk',
    `请数出画板里有几个「${ICON_NAMES[p.data.targetIcon as ClueIconId]}」？`,
    120,
    -96,
    520,
    36,
    21,
    new Color(62, 40, 22, 255),
    true
  );
  for (let i = 0; i < 4; i++) {
    ctx.addButton(
      ctx.root,
      `${p.data.options[i]} 个`,
      -120 + i * 160,
      -164,
      136,
      54,
      '#FFDF96',
      '#3B2514',
      () => ctx.onAction({ kind: 'pick', index: i }),
      22
    );
  }
}

// ============================================================
// 5. Whack-a-Thief (3x3 windows, live popups)
// ============================================================
function renderWhackThief(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  ctx.createLabel(
    ctx.root,
    'WhackProg',
    `已抓到怪盗 U：${p.data.hits} / ${p.data.targetHits} 次（只点怪盗 U，别点小熊布朗！）`,
    120,
    172,
    680,
    34,
    20,
    new Color(64, 42, 24, 255),
    true
  );
  for (let i = 0; i < 9; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const cx = -30 + col * 150;
    const cy = 96 - row * 116;
    const isThief = i === p.data.thiefIdx;
    const isDecoy = i === p.data.decoyIdx;
    const bg = isThief
      ? new Color(238, 210, 255, 255)
      : isDecoy
        ? new Color(220, 244, 214, 255)
        : new Color(242, 232, 212, 255);
    const cell = ctx.drawRoundedPanel(ctx.root, `Whack_${i}`, cx, cy, 132, 100, 16, bg, new Color(86, 62, 42, 255), 3);

    const sfKey = isThief ? 'char_thief' : isDecoy ? 'char_brown' : '';
    if (sfKey && ctx.frames[sfKey]) {
      const spN = createUINode('PopActor', cell, 82, 82);
      const sp = spN.addComponent(Sprite);
      sp.spriteFrame = ctx.frames[sfKey];
      sp.sizeMode = Sprite.SizeMode.CUSTOM;
    }
    cell.on(Input.EventType.TOUCH_END, () => ctx.onAction({ kind: 'whack', index: i }));
  }
}

// ============================================================
// 6. Memory Match (4x3 vector icon cards)
// ============================================================
function renderMemoryMatch(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  for (let i = 0; i < 12; i++) {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const cx = -90 + col * 140;
    const cy = 112 - row * 114;
    const card = p.data.cards[i];
    const show = card.matched || p.data.flipped.includes(i);
    const fill = card.matched
      ? new Color(204, 246, 210, 255)
      : show
        ? new Color(255, 248, 224, 255)
        : new Color(84, 128, 198, 255);
    const node = ctx.drawRoundedPanel(ctx.root, `MemCard_${i}`, cx, cy, 122, 98, 14, fill, new Color(64, 46, 32, 255), 2.5);
    if (show) {
      const g = createOverlayGraphics(node);
      drawClueIcon(g, card.icon, 0, 0, 1.35);
    } else {
      ctx.createLabel(node, 'Q', '?', 0, 0, 80, 54, 34, new Color(255, 255, 255, 255), true);
    }
    node.on(Input.EventType.TOUCH_END, () => ctx.onAction({ kind: 'flip', index: i }));
  }
}

// ============================================================
// 7. Simon Says (4 color alarm bells)
// ============================================================
function renderSimonSays(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  const bells = [
    { name: '红警铃', hex: '#E85C5C' },
    { name: '蓝警铃', hex: '#4D94E8' },
    { name: '绿警铃', hex: '#52B86A' },
    { name: '黄警铃', hex: '#F0B830' },
  ];

  if (p.phase === 'memorize') {
    const seqNames = p.data.sequence.map((id: number, idx: number) => `${idx + 1}.${bells[id].name}`).join('  →  ');
    ctx.drawRoundedPanel(ctx.root, 'SimonSeqBox', 120, 96, 680, 68, 16, new Color(255, 252, 240, 255), new Color(88, 62, 42, 255), 3);
    ctx.createLabel(ctx.root, 'SimonSeqLbl', `暗号顺序：${seqNames}`, 120, 96, 640, 50, 21, new Color(56, 36, 20, 255), true);
  } else {
    ctx.createLabel(
      ctx.root,
      'SimonInputLbl',
      `请按记忆顺序点击警铃（已输入 ${p.data.input.length} / ${p.data.sequence.length}）`,
      120,
      110,
      620,
      36,
      20,
      new Color(56, 36, 20, 255),
      true
    );
  }

  for (let i = 0; i < 4; i++) {
    ctx.addButton(
      ctx.root,
      bells[i].name,
      -120 + i * 160,
      -44,
      142,
      116,
      bells[i].hex,
      '#FFFFFF',
      () => ctx.onAction({ kind: 'bell', index: i }),
      22
    );
  }
}

// ============================================================
// 8. Flash Grid (3x3 footprint memory)
// ============================================================
function renderFlashGrid(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  const sz: number = p.data.size || 3;
  const step = sz === 4 ? 92 : 130;
  const cw = sz === 4 ? 80 : 114;
  const ch = sz === 4 ? 72 : 96;
  const sx = 120 - ((sz - 1) * step) / 2;
  const sy = sz === 4 ? 102 : 76;
  for (let i = 0; i < sz * sz; i++) {
    const col = i % sz;
    const row = Math.floor(i / sz);
    const cx = sx + col * step;
    const cy = sy - row * (sz === 4 ? 82 : 112);
    const showTarget = p.phase === 'memorize' && p.data.targets.includes(i);
    const picked = p.data.picked.includes(i);
    const fill = showTarget
      ? new Color(255, 216, 86, 255)
      : picked
        ? new Color(132, 224, 150, 255)
        : new Color(246, 238, 220, 255);
    const cell = ctx.drawRoundedPanel(ctx.root, `Flash_${i}`, cx, cy, cw, ch, 12, fill, new Color(86, 62, 42, 255), 3);
    if (showTarget || picked) {
      const g = createOverlayGraphics(cell);
      g.fillColor = new Color(116, 74, 42, 255);
      g.circle(0, -6, 14);
      g.circle(-14, 12, 6);
      g.circle(0, 17, 6);
      g.circle(14, 12, 6);
      g.fill();
    }
    cell.on(Input.EventType.TOUCH_END, () => ctx.onAction({ kind: 'tap', index: i }));
  }
}

// ============================================================
// 9. Missing Item (5 desk items -> 1 stolen -> 4 choices)
// ============================================================
function renderMissingItem(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  const desk = ctx.drawRoundedPanel(ctx.root, 'DeskBox', 120, 62, 680, 146, 18, new Color(255, 248, 232, 255), new Color(92, 66, 44, 255), 3);
  const g = createOverlayGraphics(desk);
  const list: ClueIconId[] = p.phase === 'memorize' ? p.data.shown : p.data.remaining;
  const startX = -((list.length - 1) * 124) / 2;
  list.forEach((ic, i) => {
    drawClueIcon(g, ic, startX + i * 124, 8, 1.5);
  });

  if (p.phase === 'play') {
    ctx.createLabel(ctx.root, 'MissAsk', '怪盗 U 偷走了桌上的哪一件证物？', 120, -48, 520, 34, 20, new Color(62, 40, 22, 255), true);
    for (let i = 0; i < 4; i++) {
      const cx = -120 + i * 160;
      const card = ctx.drawRoundedPanel(ctx.root, `MissOpt_${i}`, cx, -138, 138, 108, 16, new Color(255, 246, 224, 255), new Color(88, 62, 42, 255), 2.5);
      const cg = createOverlayGraphics(card);
      drawClueIcon(cg, p.data.choices[i], 0, 12, 1.35);
      ctx.createLabel(card, 'Lbl', ICON_NAMES[p.data.choices[i] as ClueIconId], 0, -34, 120, 26, 16, new Color(58, 38, 22, 255), true);
      card.on(Input.EventType.TOUCH_END, () => ctx.onAction({ kind: 'pick', index: i }));
    }
  }
}

// ============================================================
// 10. Order Recall (4 items in order)
// ============================================================
function renderOrderRecall(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  const topBox = ctx.drawRoundedPanel(ctx.root, 'OrderTop', 120, 62, 680, 146, 18, new Color(255, 248, 232, 255), new Color(92, 66, 44, 255), 3);
  const g = createOverlayGraphics(topBox);
  for (let i = 0; i < 4; i++) {
    const ox = -210 + i * 140;
    ctx.createLabel(topBox, `OrdNum_${i}`, `第 ${i + 1} 个`, ox, 46, 100, 26, 16, new Color(110, 72, 36, 255), true);
    if (p.phase === 'memorize') {
      drawClueIcon(g, p.data.sequence[i], ox, -12, 1.4);
    } else if (p.data.picked[i]) {
      drawClueIcon(g, p.data.picked[i], ox, -12, 1.4);
    } else {
      ctx.createLabel(topBox, `OrdQ_${i}`, '?', ox, -12, 60, 40, 28, new Color(160, 130, 100, 255), true);
    }
  }

  if (p.phase === 'play') {
    ctx.createLabel(ctx.root, 'OrdAsk', '请按刚才出现的先后顺序依次点击：', 120, -48, 520, 34, 20, new Color(62, 40, 22, 255), true);
    for (let i = 0; i < 4; i++) {
      const cx = -120 + i * 160;
      const ic: ClueIconId = p.data.choices[i];
      const used = p.data.picked.includes(ic);
      const card = ctx.drawRoundedPanel(
        ctx.root,
        `OrdOpt_${i}`,
        cx,
        -138,
        138,
        108,
        16,
        used ? new Color(210, 244, 212, 255) : new Color(255, 248, 232, 255),
        new Color(88, 62, 42, 255),
        2.5
      );
      const cg = createOverlayGraphics(card);
      drawClueIcon(cg, ic, 0, 12, 1.35);
      ctx.createLabel(card, 'Lbl', ICON_NAMES[ic], 0, -34, 120, 26, 16, new Color(58, 38, 22, 255), true);
      card.on(Input.EventType.TOUCH_END, () => ctx.onAction({ kind: 'pick', index: i }));
    }
  }
}

// ============================================================
// 11. Code Lock (4-digit Bulls & Cows)
// ============================================================
function renderCodeLock(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  ctx.drawRoundedPanel(ctx.root, 'LockLeft', -60, -10, 370, 340, 18, new Color(255, 250, 238, 255), new Color(88, 62, 42, 255), 3);
  const len = p.data.len || 4;
  const display = Array.from({ length: len }, (_, i) => (p.data.input[i] !== undefined ? String(p.data.input[i]) : '_')).join('  ');
  ctx.drawRoundedPanel(ctx.root, 'LockLCD', -60, 114, 310, 56, 12, new Color(36, 48, 62, 255), new Color(220, 184, 96, 255), 2.5);
  ctx.createLabel(ctx.root, 'LockLCDLbl', display, -60, 114, 290, 44, 30, new Color(128, 245, 168, 255), true);

  const hist = p.data.history.length
    ? p.data.history.map((h: any, idx: number) => `#${idx + 1}  ${h.guess.join('')}   ●${h.bulls}  ○${h.cows}`).join('\n')
    : '输入 4 位不重复数字 (1-9)\n● 位置与数字全对\n○ 数字对但位置错';
  ctx.createLabel(ctx.root, 'LockHist', hist, -60, -28, 330, 188, 18, new Color(64, 46, 32, 255), false);

  // Keypad on right
  for (let d = 1; d <= 9; d++) {
    const col = (d - 1) % 3;
    const row = Math.floor((d - 1) / 3);
    ctx.addButton(
      ctx.root,
      String(d),
      210 + col * 92,
      104 - row * 72,
      80,
      60,
      '#FFF6E4',
      '#3A2618',
      () => ctx.onAction({ kind: 'digit', value: d }),
      24
    );
  }
  ctx.addButton(ctx.root, '清空', 240, -118, 128, 48, '#F2B8B5', '#5C1E1E', () => ctx.onAction({ kind: 'clear' }), 19);
  ctx.addButton(ctx.root, '开锁 ›', 382, -118, 138, 48, '#5CC87A', '#FFFFFF', () => ctx.onAction({ kind: 'submit' }), 20);
}

// ============================================================
// 12. Mini Sudoku (4x4 vector icons + 4 icon selector buttons)
// ============================================================
function renderMiniSudoku(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  const startX = -150;
  const startY = 128;
  for (let i = 0; i < 16; i++) {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const gapX = col >= 2 ? 12 : 0;
    const gapY = row >= 2 ? 12 : 0;
    const cx = startX + col * 86 + gapX;
    const cy = startY - row * 82 - gapY;
    const val: number = p.data.grid[i];
    const fixed: boolean = p.data.fixed[i];
    const fill = fixed ? new Color(235, 224, 200, 255) : new Color(255, 252, 242, 255);
    const cell = ctx.drawRoundedPanel(ctx.root, `Sud_${i}`, cx, cy, 78, 74, 12, fill, new Color(86, 62, 42, 255), 2.5);
    if (val >= 0) {
      const g = createOverlayGraphics(cell);
      drawClueIcon(g, ALL_ICONS[val], 0, 0, 1.15);
    }
    cell.on(Input.EventType.TOUCH_END, () => ctx.onAction({ kind: 'fill', index: i }));
  }

  // Right icon palette (0..3)
  ctx.createLabel(ctx.root, 'SudPickLbl', '先选证物图标，再点空格填入：', 360, 146, 260, 32, 17, new Color(62, 42, 26, 255), true);
  for (let k = 0; k < 4; k++) {
    const sel = p.data.selectedIcon === k;
    const btn = ctx.drawRoundedPanel(
      ctx.root,
      `SudPal_${k}`,
      360,
      82 - k * 74,
      210,
      62,
      14,
      sel ? new Color(255, 226, 126, 255) : new Color(255, 250, 238, 255),
      sel ? new Color(204, 118, 24, 255) : new Color(92, 66, 44, 255),
      sel ? 3.5 : 2
    );
    const g = createOverlayGraphics(btn);
    drawClueIcon(g, ALL_ICONS[k], -62, 0, 1.0);
    ctx.createLabel(btn, 'Lbl', ICON_NAMES[ALL_ICONS[k]], 24, 0, 120, 30, 18, new Color(56, 36, 20, 255), true);
    btn.on(Input.EventType.TOUCH_END, () => ctx.onAction({ kind: 'select_icon', value: k }));
  }
}

// ============================================================
// 13. Timeline Sort (4 event cards)
// ============================================================
function renderTimelineSort(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  p.data.pool.forEach((evIdx: number, slot: number) => {
    const orderPos = p.data.picked.indexOf(evIdx);
    const badge = orderPos >= 0 ? `【第 ${orderPos + 1} 步】 ` : '【点我排序】 ';
    const fill = orderPos >= 0 ? '#D8F5DC' : '#FFF7E4';
    ctx.addButton(
      ctx.root,
      `${badge}${p.data.events[evIdx]}`,
      120,
      124 - slot * 72,
      680,
      58,
      fill,
      '#3A2414',
      () => ctx.onAction({ kind: 'tap', index: evIdx }),
      18
    );
  });
  ctx.addButton(ctx.root, '提交验证时间线 ›', 120, -170, 240, 50, '#5CC87A', '#FFFFFF', () => ctx.onAction({ kind: 'submit' }), 20);
}

// ============================================================
// 14. Lights Out (3x3 vector lightbulbs)
// ============================================================
function renderLightsOut(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  for (let i = 0; i < 9; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const cx = -10 + col * 130;
    const cy = 92 - row * 112;
    const lit: boolean = p.data.grid[i];
    const cell = ctx.drawRoundedPanel(
      ctx.root,
      `Light_${i}`,
      cx,
      cy,
      114,
      98,
      16,
      lit ? new Color(255, 232, 122, 255) : new Color(68, 76, 94, 255),
      new Color(52, 38, 28, 255),
      3
    );
    const g = createOverlayGraphics(cell);
    g.fillColor = lit ? new Color(255, 252, 214, 255) : new Color(118, 126, 144, 255);
    g.circle(0, 8, 20);
    g.fill();
    g.fillColor = new Color(92, 98, 112, 255);
    g.roundRect(-10, -24, 20, 14, 4);
    g.fill();
    cell.on(Input.EventType.TOUCH_END, () => ctx.onAction({ kind: 'toggle', index: i }));
  }
}

// ============================================================
// 15. Wire Circuit (3x3 rotatable wires)
// ============================================================
function renderWireCircuit(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  ctx.createLabel(ctx.root, 'WireIn', '⚡ 电源 →', -154, 92, 120, 36, 18, new Color(214, 134, 18, 255), true);
  ctx.createLabel(ctx.root, 'WireOut', '→ 🔔 警铃', 396, -132, 120, 36, 18, new Color(46, 152, 78, 255), true);
  for (let i = 0; i < 9; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const cx = -10 + col * 130;
    const cy = 92 - row * 112;
    const wc = p.data.cells[i];
    const cell = ctx.drawRoundedPanel(
      ctx.root,
      `Wire_${i}`,
      cx,
      cy,
      114,
      98,
      14,
      wc.lit ? new Color(224, 252, 232, 255) : new Color(246, 240, 226, 255),
      new Color(74, 56, 42, 255),
      3
    );
    const g = createOverlayGraphics(cell);
    const ports = getWirePorts(wc.kind, wc.rot);
    g.strokeColor = wc.lit ? new Color(42, 186, 94, 255) : new Color(118, 128, 144, 255);
    g.lineWidth = 10;
    for (const d of ports) {
      g.moveTo(0, 0);
      if (d === 0) g.lineTo(0, 46);
      if (d === 1) g.lineTo(54, 0);
      if (d === 2) g.lineTo(0, -46);
      if (d === 3) g.lineTo(-54, 0);
    }
    g.stroke();
    g.fillColor = wc.lit ? new Color(255, 206, 48, 255) : new Color(92, 102, 118, 255);
    g.circle(0, 0, 9);
    g.fill();
    cell.on(Input.EventType.TOUCH_END, () => ctx.onAction({ kind: 'rotate', index: i }));
  }
}

// ============================================================
// 16. Slide Puzzle (3x3 8-puzzle)
// ============================================================
function renderSlidePuzzle(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  for (let i = 0; i < 9; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const cx = -10 + col * 130;
    const cy = 92 - row * 112;
    const val: number = p.data.tiles[i];
    if (val === 0) {
      ctx.drawRoundedPanel(ctx.root, `SlideEmpty_${i}`, cx, cy, 114, 98, 14, new Color(216, 206, 188, 180), new Color(150, 134, 114, 255), 2);
      continue;
    }
    const rightPos = val === i + 1;
    ctx.addButton(
      ctx.root,
      String(val),
      cx,
      cy,
      114,
      98,
      rightPos ? '#C8F2CE' : '#FFE4A8',
      '#3A2414',
      () => ctx.onAction({ kind: 'slide', index: i }),
      34
    );
  }
}

// ============================================================
// 17. Mirror Symmetry (Left 4x4 + Mirror Line + Right 4x4)
// ============================================================
function renderMirrorSym(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  ctx.createLabel(ctx.root, 'MirL', '参考图案（左）', -78, 166, 180, 30, 18, new Color(64, 44, 28, 255), true);
  ctx.createLabel(ctx.root, 'MirR', '点右侧补全镜面对称', 318, 166, 220, 30, 18, new Color(46, 128, 72, 255), true);

  // Center mirror axis
  const axis = createUINode('MirrorAxis', ctx.root);
  const ag = axis.addComponent(Graphics);
  ag.strokeColor = new Color(224, 152, 34, 255);
  ag.lineWidth = 4;
  ag.moveTo(120, 145);
  ag.lineTo(120, -175);
  ag.stroke();

  for (let i = 0; i < 16; i++) {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const lx = -190 + col * 74;
    const ly = 110 - row * 74;
    ctx.drawRoundedPanel(
      ctx.root,
      `MirL_${i}`,
      lx,
      ly,
      64,
      64,
      10,
      p.data.left[i] ? new Color(242, 168, 52, 255) : new Color(246, 238, 222, 255),
      new Color(92, 66, 44, 255),
      2
    );

    const rx = 204 + col * 74;
    const ry = 110 - row * 74;
    const rCell = ctx.drawRoundedPanel(
      ctx.root,
      `MirR_${i}`,
      rx,
      ry,
      64,
      64,
      10,
      p.data.right[i] ? new Color(92, 206, 124, 255) : new Color(255, 252, 244, 255),
      new Color(92, 66, 44, 255),
      2.5
    );
    rCell.on(Input.EventType.TOUCH_END, () => ctx.onAction({ kind: 'mirror', index: i }));
  }
}

// ============================================================
// 18. Path Trace (Arrow sequence + 4x4 grid)
// ============================================================
function renderPathTrace(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  ctx.drawRoundedPanel(ctx.root, 'ArrowBar', 120, 154, 480, 52, 16, new Color(255, 246, 214, 255), new Color(188, 124, 32, 255), 2.5);
  ctx.createLabel(ctx.root, 'ArrowLbl', `路线暗号：${p.data.steps.join('   ')}`, 120, 154, 440, 40, 26, new Color(58, 36, 18, 255), true);

  for (let i = 0; i < 16; i++) {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const cx = -30 + col * 98;
    const cy = 78 - row * 78;
    const isStart = i === p.data.startIdx;
    const cell = ctx.drawRoundedPanel(
      ctx.root,
      `Path_${i}`,
      cx,
      cy,
      86,
      68,
      12,
      isStart ? new Color(255, 224, 114, 255) : new Color(255, 250, 238, 255),
      new Color(88, 62, 42, 255),
      2.5
    );
    if (isStart) {
      ctx.createLabel(cell, 'Start', '起点', 0, 0, 74, 34, 18, new Color(142, 62, 12, 255), true);
    }
    cell.on(Input.EventType.TOUCH_END, () => ctx.onAction({ kind: 'pick', index: i }));
  }
}

// ============================================================
// 19. Make Target (Target number + 6 cards)
// ============================================================
function renderMakeTarget(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  ctx.drawRoundedPanel(ctx.root, 'TargetCard', 120, 118, 420, 74, 18, new Color(255, 238, 178, 255), new Color(184, 118, 28, 255), 3);
  ctx.createLabel(ctx.root, 'TargetLbl', `目标密码：${p.data.target}（选 2 张相加）`, 120, 118, 390, 48, 24, new Color(64, 36, 14, 255), true);

  for (let i = 0; i < 6; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const sel = p.data.selected.includes(i);
    ctx.addButton(
      ctx.root,
      String(p.data.cards[i]),
      -40 + col * 160,
      -4 - row * 94,
      138,
      74,
      sel ? '#8CE09E' : '#FFF7E4',
      '#3A2414',
      () => ctx.onAction({ kind: 'pick', index: i }),
      30
    );
  }
}

// ============================================================
// 20. Number Sort (6 or 8 cards in ascending order)
// ============================================================
function renderNumberSort(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  ctx.createLabel(
    ctx.root,
    'SortHint',
    `按「从小到大」顺序依次点击（已完成 ${p.data.nextIdx}/${p.data.sorted.length}）`,
    120,
    144,
    600,
    36,
    20,
    new Color(62, 40, 22, 255),
    true
  );
  const cols = p.data.cards.length > 6 ? 4 : 3;
  const startX = cols === 4 ? -90 : -40;
  for (let i = 0; i < p.data.cards.length; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const val = p.data.cards[i];
    const done = p.data.sorted.indexOf(val) < p.data.nextIdx;
    ctx.addButton(
      ctx.root,
      String(val),
      startX + col * 140,
      46 - row * 104,
      118,
      82,
      done ? '#B6EFC0' : '#FFE4A6',
      done ? '#2A6E38' : '#3A2414',
      () => ctx.onAction({ kind: 'pick', index: i }),
      30
    );
  }
}

// ============================================================
// 21. Pair Match (Left 4 tools <-> Right 4 functions)
// ============================================================
function renderPairMatch(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  for (let i = 0; i < 4; i++) {
    const l = p.data.leftList[i];
    const r = p.data.rightList[i];
    const lFill = l.matched ? '#C4F0CC' : p.data.selectedLeft === i ? '#FFD97A' : '#FFF7E4';
    const rFill = r.matched ? '#C4F0CC' : '#EEF6FF';
    ctx.addButton(ctx.root, l.text, -60, 114 - i * 78, 220, 58, lFill, '#3A2414', () => ctx.onAction({ kind: 'left', index: i }), 20);
    ctx.addButton(ctx.root, r.text, 280, 114 - i * 78, 270, 58, rFill, '#2A3B52', () => ctx.onAction({ kind: 'right', index: i }), 19);
  }
}

// ============================================================
// 22. Fart Timing (呼噜宝呼噜绝技抓拍 — 60fps needle!)
// ============================================================
function renderFartTiming(p: PuzzleInstance, ctx: PuzzleRenderContext, refs: PuzzleLiveRefs): void {
  ctx.createLabel(
    ctx.root,
    'FartProg',
    `呼噜宝蓄力中！已命中怪盗 U：${p.data.hits} / ${p.data.targetHits} 次`,
    120,
    136,
    580,
    36,
    22,
    new Color(62, 40, 22, 255),
    true
  );

  const barX = 120;
  const barY = 38;
  const barW = 580;
  const barH = 54;
  refs.fartBarX = barX;
  refs.fartBarW = barW;

  ctx.drawRoundedPanel(ctx.root, 'FartBarBg', barX, barY, barW, barH, 16, new Color(240, 228, 206, 255), new Color(84, 58, 38, 255), 3);

  // Green sweet spot
  const zw = (p.data.zoneEnd - p.data.zoneStart) * barW;
  const zc = barX - barW / 2 + ((p.data.zoneStart + p.data.zoneEnd) / 2) * barW;
  ctx.drawRoundedPanel(ctx.root, 'FartSweetZone', zc, barY, zw, barH - 8, 10, new Color(92, 214, 122, 255), new Color(36, 134, 62, 255), 2);

  // Moving red needle (updated smoothly every frame in HuluBaoApp.update)
  const needle = createUINode('FartNeedle', ctx.root);
  const ng = needle.addComponent(Graphics);
  ng.fillColor = new Color(232, 56, 56, 255);
  ng.roundRect(-6, -36, 12, 72, 5);
  ng.fill();
  needle.setPosition(barX - barW / 2 + p.data.pos * barW, barY, 0);
  refs.fartNeedle = needle;

  ctx.addButton(ctx.root, '💨 呼噜释放！', 120, -106, 260, 72, '#F7A83B', '#FFFFFF', () => ctx.onAction({ kind: 'fire' }), 26);
}

// ============================================================
// 23. Safe Dial (Circular 8-tick dial)
// ============================================================
function renderSafeDial(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  const cx = 120;
  const cy = 36;
  const radius = 104;
  const dial = createUINode('SafeDial', ctx.root);
  dial.setPosition(cx, cy, 0);
  const g = dial.addComponent(Graphics);

  g.fillColor = new Color(252, 246, 232, 255);
  g.strokeColor = new Color(86, 62, 42, 255);
  g.lineWidth = 4;
  g.circle(0, 0, radius);
  g.fill();
  g.stroke();

  const steps = p.data.steps || 8;
  for (let i = 0; i < steps; i++) {
    const ang = Math.PI / 2 - (i * Math.PI * 2) / steps;
    const tx = Math.cos(ang) * (radius - 22);
    const ty = Math.sin(ang) * (radius - 22);
    if (i === p.data.target) {
      g.fillColor = new Color(86, 206, 114, 255);
      g.circle(tx, ty, 18);
      g.fill();
    }
    ctx.createLabel(dial, `Tick_${i}`, String(i + 1), tx, ty, 32, 28, 18, i === p.data.target ? new Color(255, 255, 255, 255) : new Color(62, 42, 26, 255), true);
  }

  // Current pointer arrow
  const curAng = Math.PI / 2 - (p.data.current * Math.PI * 2) / steps;
  g.strokeColor = new Color(224, 62, 58, 255);
  g.lineWidth = 6;
  g.moveTo(0, 0);
  g.lineTo(Math.cos(curAng) * (radius - 36), Math.sin(curAng) * (radius - 36));
  g.stroke();
  g.fillColor = new Color(64, 46, 32, 255);
  g.circle(0, 0, 10);
  g.fill();

  ctx.addButton(ctx.root, '↶ 左转', -60, -138, 148, 52, '#DCEEFF', '#2D2016', () => ctx.onAction({ kind: 'turn', value: -1 }), 20);
  ctx.addButton(ctx.root, '🔒 锁定刻度', 120, -138, 176, 52, '#5CC87A', '#FFFFFF', () => ctx.onAction({ kind: 'lock' }), 20);
  ctx.addButton(ctx.root, '右转 ↷', 300, -138, 148, 52, '#DCEEFF', '#2D2016', () => ctx.onAction({ kind: 'turn', value: 1 }), 20);
}

// ============================================================
// 24. Color Stroop (Colored word trap)
// ============================================================
function renderColorStroop(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  ctx.drawRoundedPanel(ctx.root, 'StroopCard', 120, 74, 480, 144, 20, new Color(255, 252, 244, 255), new Color(86, 62, 42, 255), 3);
  const ink = new Color().fromHEX(p.data.inkHex);
  ctx.createLabel(ctx.root, 'StroopWord', p.data.wordText, 120, 88, 300, 76, 54, ink, true);
  ctx.createLabel(ctx.root, 'StroopTip', '选出上面汉字实际涂着的「字体颜色」！', 120, 26, 440, 32, 17, new Color(86, 62, 42, 255), false);

  for (let i = 0; i < 4; i++) {
    ctx.addButton(
      ctx.root,
      p.data.choices[i],
      -120 + i * 160,
      -96,
      142,
      62,
      '#FFF7E4',
      '#3A2414',
      () => ctx.onAction({ kind: 'pick', index: i }),
      22
    );
  }
}

// ============================================================
// 25. General Choice Quiz (pattern_seq, truth_liar, quick_math, balance_scale, missing_op, odd_category)
// ============================================================
function renderChoiceQuiz(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  ctx.drawRoundedPanel(ctx.root, 'QuizCard', 120, 74, 720, 164, 18, new Color(255, 250, 238, 255), new Color(88, 62, 42, 255), 3);
  ctx.createLabel(ctx.root, 'QuizPrompt', p.data.prompt || p.meta.howToPlay, 120, 74, 670, 142, 21, new Color(54, 34, 20, 255), true);

  const choices: string[] = p.data.choices || [];
  const count = choices.length;
  const btnW = count === 3 ? 210 : 168;
  const gap = count === 3 ? 236 : 186;
  const startX = 120 - ((count - 1) * gap) / 2;
  for (let i = 0; i < count; i++) {
    ctx.addButton(
      ctx.root,
      choices[i],
      startX + i * gap,
      -96,
      btnW,
      66,
      '#FFE4A8',
      '#3A2414',
      () => ctx.onAction({ kind: 'pick', index: i }),
      count === 3 ? 26 : 19
    );
  }
}

// ============================================================
// 26. Extended Toggle Matrix (4x4 switch/grid activation)
// ============================================================
function renderToggleMatrix(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  const size: number = p.data.size || 4;
  const targets: number[] = p.data.targets || [];
  const picked: number[] = p.data.picked || [];
  const hint: string = p.data.hint || '点亮所有目标开关格子！';

  ctx.drawRoundedPanel(
    ctx.root,
    'ToggleHintBar',
    120,
    162,
    580,
    46,
    14,
    new Color(255, 246, 214, 255),
    new Color(188, 124, 32, 255),
    2.5
  );
  ctx.createLabel(
    ctx.root,
    'ToggleHintLbl',
    `${hint}（已选 ${picked.length}/${targets.length}）`,
    120,
    162,
    540,
    34,
    19,
    new Color(58, 36, 18, 255),
    true
  );

  const step = size >= 4 ? 90 : 116;
  const cw = size >= 4 ? 78 : 100;
  const ch = size >= 4 ? 68 : 88;
  const sx = 120 - ((size - 1) * step) / 2;
  const sy = size >= 4 ? 86 : 64;

  for (let i = 0; i < size * size; i++) {
    const col = i % size;
    const row = Math.floor(i / size);
    const cx = sx + col * step;
    const cy = sy - row * (size >= 4 ? 78 : 98);
    const isTarget = targets.includes(i);
    const isPicked = picked.includes(i);
    const fill = isPicked
      ? new Color(110, 218, 138, 255)
      : isTarget
        ? new Color(255, 224, 126, 255)
        : new Color(246, 238, 220, 255);
    const stroke = isPicked
      ? new Color(36, 134, 62, 255)
      : isTarget
        ? new Color(196, 128, 24, 255)
        : new Color(88, 62, 42, 255);
    const cell = ctx.drawRoundedPanel(ctx.root, `TogMat_${i}`, cx, cy, cw, ch, 12, fill, stroke, 2.5);
    ctx.createLabel(
      cell,
      `TogLbl_${i}`,
      isPicked ? '✓' : isTarget ? '★' : String(i + 1),
      0,
      0,
      cw - 12,
      36,
      isPicked || isTarget ? 26 : 18,
      isPicked ? new Color(255, 255, 255, 255) : isTarget ? new Color(156, 78, 12, 255) : new Color(92, 68, 48, 255),
      true
    );
    cell.on(Input.EventType.TOUCH_END, () => ctx.onAction({ kind: 'toggle', index: i }));
  }
}

// ============================================================
// Extended Classic Brain-Teaser: Water Jug Measuring (量杯倒水谜)
// ============================================================
function renderWaterJug(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  const caps: number[] = p.data.caps || [5, 3];
  const cur: number[] = p.data.cur || [0, 0];
  const target: number = p.data.target || 4;
  const steps: number = p.data.steps || 0;

  ctx.drawRoundedPanel(
    ctx.root,
    'WaterJugBanner',
    120,
    162,
    580,
    54,
    14,
    new Color(255, 246, 214, 248),
    new Color(188, 124, 32, 255),
    2.5
  );
  ctx.createLabel(
    ctx.root,
    'WaterJugGoal',
    `🎯 目标：量出恰好 ${target}L（已操作 ${steps} 步）`,
    120,
    162,
    540,
    34,
    20,
    new Color(58, 36, 18, 255),
    true
  );

  const jugX = [-30, 270];
  const jugBaseY = -56;
  const jugW = 148;
  const maxH = 180;
  const maxCap = Math.max(caps[0], caps[1], 1);

  for (let i = 0; i < 2; i++) {
    const cap = caps[i];
    const amt = cur[i];
    const h = Math.round((cap / maxCap) * maxH);
    const fillH = Math.round((amt / maxCap) * maxH);
    const cx = jugX[i];

    const g = createOverlayGraphics(ctx.root, `WaterJugGfx_${i}`);
    // Glass body
    g.fillColor = new Color(240, 248, 255, 230);
    g.roundRect(cx - jugW / 2, jugBaseY, jugW, h, 10);
    g.fill();
    // Water fill
    if (fillH > 0) {
      g.fillColor = amt === target
        ? new Color(82, 196, 120, 230)
        : new Color(84, 172, 238, 225);
      g.roundRect(cx - jugW / 2 + 4, jugBaseY + 4, jugW - 8, Math.max(8, fillH - 8), 8);
      g.fill();
    }
    // Scale ticks
    g.strokeColor = new Color(92, 120, 148, 170);
    g.lineWidth = 1.6;
    for (let t = 1; t < cap; t++) {
      const ty = jugBaseY + (t / maxCap) * maxH;
      g.moveTo(cx - jugW / 2 + 6, ty);
      g.lineTo(cx - jugW / 2 + 22, ty);
    }
    g.stroke();
    // Outline
    g.strokeColor = new Color(62, 86, 112, 255);
    g.lineWidth = 3.5;
    g.roundRect(cx - jugW / 2, jugBaseY, jugW, h, 10);
    g.stroke();

    ctx.createLabel(
      ctx.root,
      `JugCap_${i}`,
      `${amt} / ${cap} L`,
      cx,
      jugBaseY + h / 2,
      jugW - 12,
      36,
      24,
      new Color(32, 52, 74, 255),
      true
    );

    // Action buttons below each jug
    ctx.addButton(ctx.root, '装满', cx - 44, -104, 80, 42, '#3498db', '#ffffff', () => {
      ctx.onAction({ kind: 'fill', index: i });
    }, 16);
    ctx.addButton(ctx.root, '倒空', cx + 44, -104, 80, 42, '#e67e22', '#ffffff', () => {
      ctx.onAction({ kind: 'empty', index: i });
    }, 16);
    const pourLabel = i === 0 ? '倒入右杯 ›' : '‹ 倒入左杯';
    ctx.addButton(ctx.root, pourLabel, cx, -158, 168, 44, '#27ae60', '#ffffff', () => {
      ctx.onAction({ kind: 'pour', index: i });
    }, 16);
  }
}

// ============================================================
// Extended Classic Brain-Teaser: Hanoi Tower (汉诺塔移盘)
// ============================================================
function renderHanoiTower(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  const pegs: number[][] = p.data.pegs || [[], [], []];
  const selectedPeg: number = p.data.selectedPeg ?? -1;
  const steps: number = p.data.steps || 0;
  const minSteps: number = p.data.minSteps || 7;
  const diskColors = [
    new Color(231, 76, 60, 255),
    new Color(243, 156, 18, 255),
    new Color(46, 204, 113, 255),
    new Color(52, 152, 219, 255),
  ];

  ctx.drawRoundedPanel(ctx.root, 'HanoiBanner', 120, 162, 580, 52, 14,
    new Color(255, 246, 214, 248), new Color(188, 124, 32, 255), 2.5);
  ctx.createLabel(ctx.root, 'HanoiGoal',
    `🎯 把全部圆盘移到右柱（已走 ${steps} 步 / 最少 ${minSteps} 步）`,
    120, 162, 540, 32, 19, new Color(58, 36, 18, 255), true);

  const pegXs = [-110, 120, 350];
  const baseY = -100;

  for (let i = 0; i < 3; i++) {
    const px = pegXs[i];
    const isSel = selectedPeg === i;
    const g = createOverlayGraphics(ctx.root, `HanoiPeg_${i}`);
    // Base & rod
    g.fillColor = isSel ? new Color(214, 120, 18, 255) : new Color(110, 78, 52, 255);
    g.roundRect(px - 88, baseY - 14, 176, 18, 8);
    g.fill();
    g.roundRect(px - 8, baseY, 16, 180, 6);
    g.fill();

    // Disks
    const stack = pegs[i];
    for (let k = 0; k < stack.length; k++) {
      const sz = stack[k];
      const dw = 54 + sz * 28;
      const dh = 30;
      const lift = isSel && k === stack.length - 1 ? 26 : 0;
      const dy = baseY + 8 + k * (dh + 4) + lift;
      g.fillColor = diskColors[(sz - 1) % diskColors.length];
      g.roundRect(px - dw / 2, dy, dw, dh, 9);
      g.fill();
      g.strokeColor = new Color(48, 32, 20, 255);
      g.lineWidth = 2.2;
      g.roundRect(px - dw / 2, dy, dw, dh, 9);
      g.stroke();
    }

    const hit = createUINode(`HanoiHit_${i}`, ctx.root, 186, 220);
    hit.setPosition(px, baseY + 86, 0);
    hit.on(Input.EventType.TOUCH_END, () => ctx.onAction({ kind: 'peg', index: i }));

    ctx.createLabel(ctx.root, `HanoiLbl_${i}`,
      i === 2 ? '目标柱 (3)' : `柱 ${i + 1}`,
      px, baseY - 38, 120, 26, 16, new Color(58, 36, 18, 255), true);
  }
}

// ============================================================
// Extended Classic Brain-Teaser: One-Stroke Euler Trail (一笔画连线)
// ============================================================
function renderOneStroke(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  const nodes: { x: number; y: number }[] = p.data.nodes || [];
  const edges: [number, number][] = p.data.edges || [];
  const usedEdges: number[] = p.data.usedEdges || [];
  const curNode: number = p.data.curNode ?? 0;

  ctx.drawRoundedPanel(ctx.root, 'StrokeBanner', 120, 162, 580, 52, 14,
    new Color(255, 246, 214, 248), new Color(188, 124, 32, 255), 2.5);
  ctx.createLabel(ctx.root, 'StrokeGoal',
    `✏️ 一笔画完所有连线（已完成 ${usedEdges.length}/${edges.length}）`,
    120, 162, 540, 32, 19, new Color(58, 36, 18, 255), true);

  const g = createOverlayGraphics(ctx.root, 'OneStrokeGfx');
  const cx = 120;
  const cy = -18;
  const sx = 175;
  const sy = 125;
  const pt = (i: number) => ({ x: cx + nodes[i].x * sx, y: cy + nodes[i].y * sy });

  edges.forEach((e, idx) => {
    const a = pt(e[0]);
    const b = pt(e[1]);
    const done = usedEdges.includes(idx);
    g.strokeColor = done ? new Color(46, 204, 113, 255) : new Color(150, 134, 116, 220);
    g.lineWidth = done ? 10 : 6;
    g.moveTo(a.x, a.y);
    g.lineTo(b.x, b.y);
    g.stroke();
  });

  nodes.forEach((_, idx) => {
    const pos = pt(idx);
    const isCur = idx === curNode;
    const nd = createUINode(`StrokeNode_${idx}`, ctx.root, 60, 60);
    nd.setPosition(pos.x, pos.y, 0);
    const ng = nd.addComponent(Graphics);
    ng.fillColor = isCur ? new Color(241, 196, 15, 255) : new Color(255, 252, 244, 255);
    ng.circle(0, 0, isCur ? 24 : 20);
    ng.fill();
    ng.strokeColor = isCur ? new Color(183, 110, 11, 255) : new Color(61, 43, 31, 255);
    ng.lineWidth = isCur ? 4 : 3;
    ng.circle(0, 0, isCur ? 24 : 20);
    ng.stroke();
    ctx.createLabel(nd, `SNLbl_${idx}`, String(idx + 1), 0, 0, 36, 30, 18, new Color(56, 38, 24, 255), true);
    nd.on(Input.EventType.TOUCH_END, () => ctx.onAction({ kind: 'node', index: idx }));
  });

  ctx.addButton(ctx.root, '重置起点 ↺', 120, -166, 168, 42, '#e67e22', '#ffffff', () => {
    ctx.onAction({ kind: 'reset' });
  }, 16);
}

// ============================================================
// Extended Classic Brain-Teaser: Nonogram (数织剪影谜)
// ============================================================
function renderNonogram(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  const size: number = p.data.size || 3;
  const grid: number[][] = p.data.grid || [];
  const rowHints: number[][] = p.data.rowHints || [];
  const colHints: number[][] = p.data.colHints || [];

  ctx.drawRoundedPanel(ctx.root, 'NonoBanner', 120, 162, 580, 52, 14,
    new Color(255, 246, 214, 248), new Color(188, 124, 32, 255), 2.5);
  ctx.createLabel(ctx.root, 'NonoGoal',
    '🧩 点击格子填色，让每行每列连续黑格数匹配提示！',
    120, 162, 540, 32, 18, new Color(58, 36, 18, 255), true);

  const cellSz = size >= 4 ? 58 : 74;
  const gap = 6;
  const step = cellSz + gap;
  const startX = 150 - ((size - 1) * step) / 2;
  const startY = 42 + ((size - 1) * step) / 2 - 48;

  for (let c = 0; c < size; c++) {
    ctx.createLabel(ctx.root, `NonoCol_${c}`, (colHints[c] || [0]).join(' '),
      startX + c * step, startY + cellSz / 2 + 28, cellSz + 10, 26, 17,
      new Color(36, 113, 163, 255), true);
  }
  for (let r = 0; r < size; r++) {
    ctx.createLabel(ctx.root, `NonoRow_${r}`, (rowHints[r] || [0]).join(' '),
      startX - cellSz / 2 - 44, startY - r * step, 74, 26, 17,
      new Color(183, 110, 11, 255), true);
    for (let c = 0; c < size; c++) {
      const filled = (grid[r]?.[c] || 0) === 1;
      const box = ctx.drawRoundedPanel(
        ctx.root, `Nono_${r}_${c}`,
        startX + c * step, startY - r * step, cellSz, cellSz, 10,
        filled ? new Color(56, 72, 92, 255) : new Color(255, 253, 246, 255),
        filled ? new Color(32, 42, 56, 255) : new Color(150, 132, 112, 255),
        2.5
      );
      box.on(Input.EventType.TOUCH_END, () => ctx.onAction({ kind: 'cell', index: r * size + c }));
    }
  }
}

// ============================================================
// Extended Classic Brain-Teaser: Lights Out (信号灯连动)
// ============================================================
function renderExtLightsOut(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  const grid: boolean[] = p.data.grid || [];
  const litCount = grid.filter(Boolean).length;
  ctx.drawRoundedPanel(ctx.root, 'ExtLightsBanner', 120, 162, 580, 52, 14,
    new Color(255, 246, 214, 248), new Color(188, 124, 32, 255), 2.5);
  ctx.createLabel(ctx.root, 'ExtLightsGoal',
    `💡 点一盏翻转十字相邻灯，全部变绿通关（${litCount}/9）`,
    120, 162, 540, 32, 18, new Color(58, 36, 18, 255), true);

  for (let i = 0; i < 9; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const cx = -10 + col * 130;
    const cy = 76 - row * 108;
    const lit = Boolean(grid[i]);
    const cell = ctx.drawRoundedPanel(
      ctx.root, `ExtLamp_${i}`, cx, cy, 114, 94, 16,
      lit ? new Color(88, 214, 141, 255) : new Color(68, 76, 94, 255),
      new Color(52, 38, 28, 255), 3
    );
    ctx.createLabel(cell, `ExtLampLbl_${i}`, lit ? 'ON' : 'OFF', 0, 0, 96, 36, 24,
      lit ? new Color(24, 78, 42, 255) : new Color(220, 226, 236, 255), true);
    cell.on(Input.EventType.TOUCH_END, () => ctx.onAction({ kind: 'lamp', index: i }));
  }
}

// ============================================================
// Extended Classic Brain-Teaser: Sliding Number Puzzle (数字华容道)
// ============================================================
function renderExtSlidingPuzzle(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  const tiles: number[] = p.data.tiles || [];
  ctx.drawRoundedPanel(ctx.root, 'ExtSlideBanner', 120, 162, 580, 52, 14,
    new Color(255, 246, 214, 248), new Color(188, 124, 32, 255), 2.5);
  ctx.createLabel(ctx.root, 'ExtSlideGoal',
    '🔢 点击空格旁数字块，把 1~8 按顺序归位！',
    120, 162, 540, 32, 19, new Color(58, 36, 18, 255), true);

  for (let i = 0; i < 9; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const cx = -10 + col * 130;
    const cy = 76 - row * 108;
    const val = tiles[i] ?? 0;
    if (val === 0) {
      ctx.drawRoundedPanel(ctx.root, `ExtSlideEmpty_${i}`, cx, cy, 114, 94, 14,
        new Color(216, 206, 188, 180), new Color(150, 134, 114, 255), 2);
      continue;
    }
    const rightPos = val === i + 1;
    ctx.addButton(ctx.root, String(val), cx, cy, 114, 94,
      rightPos ? '#C8F2CE' : '#FFE4A8', '#3A2414',
      () => ctx.onAction({ kind: 'slide', index: i }), 34);
  }
}

// ============================================================
// Extended Archetype: Visual Board Pick (8 interactive visual boards)
// ============================================================
function drawMiniClock(g: Graphics, cx: number, cy: number, r: number, h: number, m: number): void {
  g.fillColor = new Color(255, 253, 246, 255);
  g.strokeColor = new Color(74, 54, 38, 255);
  g.lineWidth = 3;
  g.circle(cx, cy, r);
  g.fill();
  g.stroke();
  for (let t = 0; t < 12; t++) {
    const a = Math.PI / 2 - (t * Math.PI * 2) / 12;
    g.moveTo(cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6));
    g.lineTo(cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2));
  }
  g.stroke();
  const mAng = Math.PI / 2 - (m / 60) * Math.PI * 2;
  const hAng = Math.PI / 2 - (((h % 12) + m / 60) / 12) * Math.PI * 2;
  g.strokeColor = new Color(42, 48, 62, 255);
  g.lineWidth = 4;
  g.moveTo(cx, cy);
  g.lineTo(cx + Math.cos(hAng) * (r * 0.52), cy + Math.sin(hAng) * (r * 0.52));
  g.stroke();
  g.strokeColor = new Color(214, 62, 52, 255);
  g.lineWidth = 2.6;
  g.moveTo(cx, cy);
  g.lineTo(cx + Math.cos(mAng) * (r * 0.76), cy + Math.sin(mAng) * (r * 0.76));
  g.stroke();
}

function drawPatchPattern(g: Graphics, x: number, y: number, w: number, h: number, p: { c1: string; c2: string; style: string }): void {
  const c1 = new Color().fromHEX(p.c1);
  const c2 = new Color().fromHEX(p.c2);
  g.fillColor = c2;
  g.rect(x, y, w, h);
  g.fill();
  g.fillColor = c1;
  if (p.style === 'vstripe') {
    for (let sx = x + 6; sx < x + w - 4; sx += 16) { g.rect(sx, y, 7, h); g.fill(); }
  } else if (p.style === 'hstripe') {
    for (let sy = y + 6; sy < y + h - 4; sy += 16) { g.rect(x, sy, w, 7); g.fill(); }
  } else if (p.style === 'check') {
    const cs = 16;
    for (let r = 0; r * cs < h; r++) {
      for (let c = 0; c * cs < w; c++) {
        if ((r + c) % 2 === 0) { g.rect(x + c * cs, y + r * cs, Math.min(cs, w - c * cs), Math.min(cs, h - r * cs)); g.fill(); }
      }
    }
  } else {
    for (let sy = y + 12; sy < y + h - 6; sy += 18) {
      for (let sx = x + 12; sx < x + w - 6; sx += 18) { g.circle(sx, sy, 4.5); g.fill(); }
    }
  }
}

function renderVisualBoardPick(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  const d = p.data;
  ctx.drawRoundedPanel(ctx.root, 'VBPBanner', 120, 166, 680, 46, 14,
    new Color(255, 246, 214, 248), new Color(188, 124, 32, 255), 2.5);
  ctx.createLabel(ctx.root, 'VBPPrompt', d.prompt || p.meta.howToPlay, 120, 166, 640, 32, 18, new Color(58, 36, 18, 255), true);

  if (d.mode === 'pixel_zoom') {
    const frame = ctx.drawRoundedPanel(ctx.root, 'PixFrame', 120, 48, 168, 168, 16,
      new Color(255, 252, 244, 255), new Color(86, 62, 42, 255), 3);
    const g = createOverlayGraphics(frame);
    for (let i = 0; i < 9; i++) {
      const c = i % 3; const r = Math.floor(i / 3);
      g.fillColor = new Color().fromHEX(d.pixels[i]);
      g.rect(-66 + c * 44, 22 - r * 44, 42, 42);
      g.fill();
    }
    d.tiles.forEach((t: any, i: number) => {
      const card = ctx.drawRoundedPanel(ctx.root, `PixOpt_${i}`, -120 + i * 160, -118, 140, 114, 14,
        new Color(255, 248, 232, 255), new Color(88, 62, 42, 255), 2.5);
      const cg = createOverlayGraphics(card);
      drawClueIcon(cg, t.icon as ClueIconId, 0, 14, 1.45);
      ctx.createLabel(card, 'Lbl', t.label, 0, -34, 124, 26, 16, new Color(58, 38, 22, 255), true);
      card.on(Input.EventType.TOUCH_END, () => ctx.onAction({ kind: 'pick', index: i }));
    });
  } else if (d.mode === 'rotated_twin') {
    const topCard = ctx.drawRoundedPanel(ctx.root, 'RotBase', 120, 56, 160, 140, 16,
      new Color(235, 244, 255, 255), new Color(64, 92, 142, 255), 3);
    const holder = createUINode('RotBaseIcon', topCard);
    holder.setRotationFromEuler(0, 0, d.baseRot || 0);
    drawClueIcon(holder.addComponent(Graphics), d.baseIcon as ClueIconId, 0, 0, 1.9);
    d.cards.forEach((c: any, i: number) => {
      const card = ctx.drawRoundedPanel(ctx.root, `RotOpt_${i}`, -120 + i * 160, -112, 140, 118, 14,
        new Color(255, 250, 236, 255), new Color(88, 62, 42, 255), 2.5);
      const ih = createUINode('RotIcon', card);
      ih.setRotationFromEuler(0, 0, c.rot || 0);
      drawClueIcon(ih.addComponent(Graphics), c.icon as ClueIconId, 0, 0, 1.55, false, { mirror: Boolean(c.mirror) });
      card.on(Input.EventType.TOUCH_END, () => ctx.onAction({ kind: 'pick', index: i }));
    });
  } else if (d.mode === 'missing_patch') {
    const top = ctx.drawRoundedPanel(ctx.root, 'PatchBoard', 120, 56, 230, 140, 14,
      new Color(255, 252, 244, 255), new Color(86, 62, 42, 255), 3);
    const g = createOverlayGraphics(top);
    drawPatchPattern(g, -102, -58, 204, 116, d.targetPatch);
    g.fillColor = new Color(255, 248, 232, 255);
    g.strokeColor = new Color(214, 112, 32, 255);
    g.lineWidth = 3;
    g.rect(-32, -26, 64, 52);
    g.fill();
    g.stroke();
    ctx.createLabel(top, 'PatchQ', '?', 0, 0, 40, 36, 28, new Color(188, 96, 22, 255), true);
    d.tiles.forEach((t: any, i: number) => {
      const card = ctx.drawRoundedPanel(ctx.root, `PatchOpt_${i}`, -120 + i * 160, -112, 140, 104, 14,
        new Color(255, 250, 236, 255), new Color(88, 62, 42, 255), 2.5);
      const cg = createOverlayGraphics(card);
      drawPatchPattern(cg, -54, -22, 108, 56, t);
      ctx.createLabel(card, 'Lbl', t.name, 0, -36, 126, 24, 15, new Color(58, 38, 22, 255), true);
      card.on(Input.EventType.TOUCH_END, () => ctx.onAction({ kind: 'pick', index: i }));
    });
  } else if (d.mode === 'camo_grid' || d.mode === 'word_grid') {
    const cols: number = d.cols || 4;
    const cells: string[] = d.cells || [];
    const rows = Math.ceil(cells.length / cols);
    const cw = cols === 3 ? 168 : 112;
    const ch = cols === 3 ? 78 : 66;
    const gapX = cw + 16;
    const gapY = ch + 14;
    const sx = 120 - ((cols - 1) * gapX) / 2;
    const sy = rows >= 4 ? 92 : 68;
    cells.forEach((txt, i) => {
      const col = i % cols; const row = Math.floor(i / cols);
      ctx.addButton(ctx.root, txt, sx + col * gapX, sy - row * gapY, cw, ch,
        d.mode === 'camo_grid' ? '#EFE8D8' : '#FFF6E0', '#3A2414',
        () => ctx.onAction({ kind: 'pick', index: i }), cols === 3 ? 22 : 24);
    });
  } else if (d.mode === 'analog_clocks') {
    (d.clocks || []).forEach((cl: any, i: number) => {
      const col = i % 3; const row = Math.floor(i / 3);
      const card = ctx.drawRoundedPanel(ctx.root, `Clk_${i}`, -40 + col * 160, 46 - row * 144, 138, 124, 16,
        new Color(255, 250, 236, 255), new Color(88, 62, 42, 255), 2.5);
      drawMiniClock(createOverlayGraphics(card), 0, 4, 46, cl.h, cl.m);
      card.on(Input.EventType.TOUCH_END, () => ctx.onAction({ kind: 'pick', index: i }));
    });
  } else if (d.mode === 'dot_trays') {
    (d.trays || []).forEach((tr: any, i: number) => {
      const col = i % 2; const row = Math.floor(i / 2);
      const card = ctx.drawRoundedPanel(ctx.root, `DotTray_${i}`, -10 + col * 260, 46 - row * 140, 230, 118, 16,
        new Color(255, 250, 236, 255), new Color(88, 62, 42, 255), 2.5);
      const g = createOverlayGraphics(card);
      g.fillColor = new Color(62, 116, 198, 255);
      for (const pt of tr.dots) { g.circle(pt.x * 1.6, pt.y * 1.4, 7.5); g.fill(); }
      card.on(Input.EventType.TOUCH_END, () => ctx.onAction({ kind: 'pick', index: i }));
    });
  } else if (d.mode === 'shape_switch') {
    (d.cards || []).forEach((sh: any, i: number) => {
      const card = ctx.drawRoundedPanel(ctx.root, `ShSw_${i}`, -120 + i * 160, -24, 140, 146, 16,
        new Color(255, 252, 244, 255), new Color(88, 62, 42, 255), 2.5);
      const g = createOverlayGraphics(card);
      g.fillColor = new Color().fromHEX(sh.hex);
      if (sh.shape === 'circle') {
        g.circle(0, 6, 36); g.fill();
      } else if (sh.shape === 'square') {
        g.roundRect(-34, -28, 68, 68, 6); g.fill();
      } else if (sh.shape === 'triangle') {
        g.moveTo(0, 42); g.lineTo(-38, -26); g.lineTo(38, -26); g.close(); g.fill();
      } else {
        for (let k = 0; k < 5; k++) {
          const a = Math.PI / 2 + (k * Math.PI * 2) / 5;
          const px = Math.cos(a) * 38; const py = Math.sin(a) * 38 + 4;
          if (k === 0) g.moveTo(px, py); else g.lineTo(px, py);
        }
        g.close(); g.fill();
      }
      card.on(Input.EventType.TOUCH_END, () => ctx.onAction({ kind: 'pick', index: i }));
    });
  }
}

// ============================================================
// Extended Archetype: Tally Counter (拨动计数器 + 实景画板)
// ============================================================
function renderTallyCounter(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  const d = p.data;
  ctx.drawRoundedPanel(ctx.root, 'TallyBanner', 120, 166, 680, 46, 14,
    new Color(255, 246, 214, 248), new Color(188, 124, 32, 255), 2.5);
  ctx.createLabel(ctx.root, 'TallyPrompt', d.prompt || p.meta.howToPlay, 120, 166, 640, 32, 18, new Color(58, 36, 18, 255), true);

  const board = ctx.drawRoundedPanel(ctx.root, 'TallyBoard', 120, 46, 620, 166, 16,
    new Color(255, 252, 242, 255), new Color(88, 62, 42, 255), 2.5);
  if (d.mode === 'symbol_tally') {
    ctx.createLabel(board, 'SymLines', (d.visualLines || []).join('\n'), 0, 0, 560, 144, 26, new Color(54, 38, 24, 255), true);
  } else if (d.mode === 'lamp_strip') {
    const g = createOverlayGraphics(board);
    const lamps: string[] = d.lamps || [];
    const sx = -((lamps.length - 1) * 44) / 2;
    lamps.forEach((col, i) => {
      g.fillColor = col === 'blue' ? new Color(52, 152, 219, 255) : new Color(241, 196, 15, 255);
      g.circle(sx + i * 44, 0, 16);
      g.fill();
      g.strokeColor = new Color(62, 44, 28, 255);
      g.lineWidth = 2;
      g.circle(sx + i * 44, 0, 16);
      g.stroke();
    });
  } else if (d.mode === 'dual_clocks') {
    const g = createOverlayGraphics(board);
    drawMiniClock(g, -130, 0, 56, d.startClock.h, d.startClock.m);
    drawMiniClock(g, 130, 0, 56, d.endClock.h, d.endClock.m);
    ctx.createLabel(board, 'ClkArr', '━━▶', 0, 0, 90, 36, 26, new Color(188, 112, 24, 255), true);
  } else if (d.mode === 'pasture_rect') {
    const g = createOverlayGraphics(board);
    g.fillColor = new Color(198, 238, 178, 255);
    g.strokeColor = new Color(126, 82, 42, 255);
    g.lineWidth = 5;
    g.roundRect(-120, -44, 240, 88, 6);
    g.fill();
    g.stroke();
    ctx.createLabel(board, 'RectW', `长 ${d.rectW} 米`, 0, 62, 160, 26, 19, new Color(58, 38, 20, 255), true);
    ctx.createLabel(board, 'RectH', `宽 ${d.rectH} 米`, 176, 0, 110, 26, 19, new Color(58, 38, 20, 255), true);
  } else if (d.mode === 'balance_bars') {
    const g = createOverlayGraphics(board);
    const bars: number[] = d.bars || [4, 6, 8];
    const maxV = Math.max(...bars, 1);
    bars.forEach((v, i) => {
      const bh = Math.round((v / maxV) * 100);
      const bx = -140 + i * 140;
      g.fillColor = new Color(235, 168, 68, 255);
      g.roundRect(bx - 32, -56, 64, bh, 8);
      g.fill();
      ctx.createLabel(board, `BarV_${i}`, String(v), bx, -56 + bh + 18, 60, 24, 18, new Color(62, 40, 20, 255), true);
    });
  } else if (d.mode === 'paper_fold') {
    const g = createOverlayGraphics(board);
    g.fillColor = new Color(238, 246, 255, 255);
    g.strokeColor = new Color(74, 120, 182, 255);
    g.lineWidth = 3;
    g.roundRect(-64, -52, 128, 104, 8);
    g.fill();
    g.stroke();
    g.fillColor = new Color(52, 74, 108, 255);
    for (let h = 0; h < (d.holes || 1); h++) { g.circle(-18 + h * 36, 0, 12); g.fill(); }
    ctx.createLabel(board, 'FoldInfo', `对折 ${d.folds} 次 · 打 ${d.holes} 孔`, 0, -68, 260, 24, 17, new Color(58, 38, 20, 255), true);
  } else {
    const lineA = '🥁 '.repeat(d.beatsA || 3);
    const lineB = '🪘 '.repeat(d.beatsB || 3);
    ctx.createLabel(board, 'DrumTxt', `第一段：${lineA}\n第二段：${lineB}`, 0, 0, 560, 110, 22, new Color(58, 38, 20, 255), true);
  }

  const sb = d.stepBig || 3;
  const ss = d.stepSmall || 1;
  ctx.addButton(ctx.root, `-${sb}`, -130, -96, 82, 52, '#F5CBA7', '#4A2610', () => ctx.onAction({ kind: 'delta', value: -sb }), 20);
  ctx.addButton(ctx.root, `-${ss}`, -36, -96, 82, 52, '#FDEBD0', '#4A2610', () => ctx.onAction({ kind: 'delta', value: -ss }), 20);
  ctx.drawRoundedPanel(ctx.root, 'TallyLCD', 120, -96, 198, 56, 12, new Color(36, 48, 62, 255), new Color(220, 184, 96, 255), 2.5);
  ctx.createLabel(ctx.root, 'TallyVal', `${d.current} ${d.unit}`, 120, -96, 184, 38, 24, new Color(128, 245, 168, 255), true);
  ctx.addButton(ctx.root, `+${ss}`, 276, -96, 82, 52, '#D5F5E3', '#18542C', () => ctx.onAction({ kind: 'delta', value: ss }), 20);
  ctx.addButton(ctx.root, `+${sb}`, 370, -96, 82, 52, '#ABEBC6', '#18542C', () => ctx.onAction({ kind: 'delta', value: sb }), 20);
  ctx.addButton(ctx.root, '确认提交 ›', 120, -166, 210, 48, '#5CC87A', '#FFFFFF', () => ctx.onAction({ kind: 'submit' }), 20);
}

// ============================================================
// Extended Archetype: Keypad Solve (数字密码键盘输入)
// ============================================================
function renderKeypadSolve(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  const d = p.data;
  ctx.drawRoundedPanel(ctx.root, 'KpLeft', -64, 4, 380, 324, 18,
    new Color(255, 250, 238, 255), new Color(88, 62, 42, 255), 3);
  if (d.mode === 'pyramid') {
    ctx.createLabel(ctx.root, 'PyrTip', '每块砖 = 下面两块之和', -64, 128, 340, 28, 17, new Color(110, 68, 26, 255), true);
    ctx.drawRoundedPanel(ctx.root, 'PyrTop', -64, 68, 86, 46, 10, new Color(255, 224, 122, 255), new Color(188, 112, 24, 255), 2.5);
    ctx.createLabel(ctx.root, 'PyrTopL', '?', -64, 68, 70, 32, 24, new Color(156, 62, 16, 255), true);
    for (let i = 0; i < 2; i++) {
      ctx.drawRoundedPanel(ctx.root, `PyrM_${i}`, -112 + i * 96, 8, 86, 46, 10, new Color(244, 236, 218, 255), new Color(92, 66, 44, 255), 2);
      ctx.createLabel(ctx.root, `PyrML_${i}`, String(d.mid[i]), -112 + i * 96, 8, 70, 32, 22, new Color(56, 38, 22, 255), true);
    }
    for (let i = 0; i < 3; i++) {
      ctx.drawRoundedPanel(ctx.root, `PyrB_${i}`, -160 + i * 96, -52, 86, 46, 10, new Color(235, 244, 255, 255), new Color(74, 108, 152, 255), 2);
      ctx.createLabel(ctx.root, `PyrBL_${i}`, String(d.bottom[i]), -160 + i * 96, -52, 70, 32, 22, new Color(42, 62, 92, 255), true);
    }
  } else {
    ctx.createLabel(ctx.root, 'KpPrompt', d.prompt || p.meta.howToPlay, -64, 48, 340, 170, 21, new Color(56, 36, 20, 255), true);
  }
  ctx.drawRoundedPanel(ctx.root, 'KpLCD', -64, -112, 310, 54, 12, new Color(36, 48, 62, 255), new Color(220, 184, 96, 255), 2.5);
  ctx.createLabel(ctx.root, 'KpLCDLbl', d.input || '请输入答案...', -64, -112, 290, 38, 26,
    d.input ? new Color(128, 245, 168, 255) : new Color(150, 166, 180, 255), true);

  const keys = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
  keys.forEach((num, idx) => {
    const col = idx < 9 ? idx % 3 : 1;
    const row = idx < 9 ? Math.floor(idx / 3) : 3;
    ctx.addButton(ctx.root, String(num), 210 + col * 92, 118 - row * 68, 80, 56, '#FFF6E4', '#3A2618',
      () => ctx.onAction({ kind: 'digit', value: num }), 24);
  });
  ctx.addButton(ctx.root, '⌫', 210, -86, 80, 56, '#F2B8B5', '#5C1E1E', () => ctx.onAction({ kind: 'clear' }), 22);
  ctx.addButton(ctx.root, '确定', 394, -86, 80, 56, '#5CC87A', '#FFFFFF', () => ctx.onAction({ kind: 'submit' }), 20);
}

// ============================================================
// Extended Archetype: Coin Builder (零钱托盘凑整)
// ============================================================
function renderCoinBuilder(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  const d = p.data;
  const sum = (d.tray || []).reduce((s: number, v: number) => s + v, 0);
  ctx.drawRoundedPanel(ctx.root, 'CoinBanner', 120, 162, 620, 50, 14,
    new Color(255, 246, 214, 248), new Color(188, 124, 32, 255), 2.5);
  ctx.createLabel(ctx.root, 'CoinGoal', `🪙 目标：用最少枚硬币凑出 ${d.target} 元（当前 ${sum} 元 / ${d.tray.length} 枚）`,
    120, 162, 580, 32, 19, new Color(58, 36, 18, 255), true);

  const tray = ctx.drawRoundedPanel(ctx.root, 'CoinTray', 120, 48, 600, 134, 18,
    new Color(255, 252, 242, 255), new Color(92, 66, 44, 255), 3);
  if (d.tray.length === 0) {
    ctx.createLabel(tray, 'TrayEmpty', '点击下方硬币放入找零托盘', 0, 0, 420, 34, 19, new Color(150, 130, 108, 255), false);
  } else {
    const sx = -((d.tray.length - 1) * 52) / 2;
    d.tray.forEach((v: number, i: number) => {
      const g = createOverlayGraphics(tray, `Coin_${i}`);
      g.fillColor = v === 5 ? new Color(246, 198, 58, 255) : v === 2 ? new Color(192, 206, 224, 255) : new Color(222, 164, 114, 255);
      g.circle(sx + i * 52, 0, 22); g.fill();
      ctx.createLabel(tray, `CL_${i}`, `${v}元`, sx + i * 52, 0, 44, 26, 14, new Color(54, 36, 18, 255), true);
    });
  }

  ctx.addButton(ctx.root, '+ 5元 硬币', -60, -76, 148, 58, '#F6C63A', '#3A2414', () => ctx.onAction({ kind: 'coin', value: 5 }), 20);
  ctx.addButton(ctx.root, '+ 2元 硬币', 120, -76, 148, 58, '#CFDCEB', '#2A3648', () => ctx.onAction({ kind: 'coin', value: 2 }), 20);
  ctx.addButton(ctx.root, '+ 1元 硬币', 300, -76, 148, 58, '#E6B48A', '#3A2414', () => ctx.onAction({ kind: 'coin', value: 1 }), 20);
  ctx.addButton(ctx.root, '撤回一枚 ↺', 20, -156, 164, 48, '#F2B8B5', '#5C1E1E', () => ctx.onAction({ kind: 'clear' }), 18);
  ctx.addButton(ctx.root, '确认找零 ›', 220, -156, 180, 48, '#5CC87A', '#FFFFFF', () => ctx.onAction({ kind: 'submit' }), 19);
}

// ============================================================
// Extended Archetype: Bubble Pop (3x3 泡泡墙戳破)
// ============================================================
function renderBubblePop(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  const d = p.data;
  ctx.drawRoundedPanel(ctx.root, 'BubBanner', 120, 166, 660, 46, 14,
    new Color(255, 246, 214, 248), new Color(188, 124, 32, 255), 2.5);
  ctx.createLabel(ctx.root, 'BubPrompt', `${d.prompt}（已戳破 ${d.popped.length}/${d.targets.length}）`,
    120, 166, 620, 32, 18, new Color(58, 36, 18, 255), true);

  (d.bubbles || []).forEach((txt: string, i: number) => {
    const col = i % 3; const row = Math.floor(i / 3);
    const cx = -40 + col * 160; const cy = 74 - row * 108;
    const popped = d.popped.includes(i);
    const nd = createUINode(`Bub_${i}`, ctx.root, 124, 92);
    nd.setPosition(cx, cy, 0);
    const g = nd.addComponent(Graphics);
    g.fillColor = popped ? new Color(180, 240, 194, 210) : new Color(196, 232, 255, 250);
    g.strokeColor = popped ? new Color(46, 168, 86, 255) : new Color(68, 142, 214, 255);
    g.lineWidth = 3.5;
    g.circle(0, 0, 42);
    g.fill();
    g.stroke();
    ctx.createLabel(nd, `BubL_${i}`, popped ? '✓' : txt, 0, 0, 76, 38, 26,
      popped ? new Color(32, 126, 62, 255) : new Color(34, 62, 102, 255), true);
    nd.on(Input.EventType.TOUCH_END, () => ctx.onAction({ kind: 'pop', index: i }));
  });
}

// ============================================================
// Extended Archetype: Operator Slots (火柴改算式 / 符号搭算桥)
// ============================================================
function renderOperatorSlots(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  const d = p.data;
  ctx.drawRoundedPanel(ctx.root, 'OpBanner', 120, 164, 680, 46, 14,
    new Color(255, 246, 214, 248), new Color(188, 124, 32, 255), 2.5);
  ctx.createLabel(ctx.root, 'OpPrompt', d.prompt || p.meta.howToPlay, 120, 164, 640, 32, 18, new Color(58, 36, 18, 255), true);

  if (d.mode === 'matchstick') {
    ctx.addButton(ctx.root, d.slots[0], -100, 32, 104, 88, '#FFE08A', '#3A2414', () => ctx.onAction({ kind: 'cycle_slot', index: 0 }), 38);
    ctx.addButton(ctx.root, d.slots[1], 24, 32, 92, 88, '#D6EAF8', '#1B4F72', () => ctx.onAction({ kind: 'cycle_slot', index: 1 }), 38);
    ctx.createLabel(ctx.root, 'MatchRest', `${d.rhs}  =  ${d.result}`, 210, 32, 240, 60, 38, new Color(58, 36, 18, 255), true);
    ctx.addButton(ctx.root, '验证火柴等式 ›', 120, -114, 230, 56, '#5CC87A', '#FFFFFF', () => ctx.onAction({ kind: 'submit' }), 20);
  } else {
    const [a, b, c] = d.nums;
    ctx.createLabel(ctx.root, 'OpA', String(a), -150, 56, 70, 50, 34, new Color(58, 36, 18, 255), true);
    ctx.addButton(ctx.root, d.slots[0], -56, 56, 84, 74, d.activeSlot === 0 ? '#FFD97A' : '#FFF7E4', '#3A2414',
      () => ctx.onAction({ kind: 'select_slot', index: 0 }), 32);
    ctx.createLabel(ctx.root, 'OpB', String(b), 38, 56, 70, 50, 34, new Color(58, 36, 18, 255), true);
    ctx.addButton(ctx.root, d.slots[1], 132, 56, 84, 74, d.activeSlot === 1 ? '#FFD97A' : '#FFF7E4', '#3A2414',
      () => ctx.onAction({ kind: 'select_slot', index: 1 }), 32);
    ctx.createLabel(ctx.root, 'OpC', `${c}  =  ${d.result}`, 296, 56, 210, 50, 34, new Color(58, 36, 18, 255), true);
    (d.palette || ['+', '-', '×']).forEach((op: string, i: number) => {
      ctx.addButton(ctx.root, op, -40 + i * 160, -58, 124, 58, '#DCEEFF', '#1B4F72',
        () => ctx.onAction({ kind: 'set_op', index: i }), 30);
    });
    ctx.addButton(ctx.root, '提交算式 ›', 120, -148, 220, 50, '#5CC87A', '#FFFFFF', () => ctx.onAction({ kind: 'submit' }), 20);
  }
}

// ============================================================
// Extended Archetype: Memory Spot (货架速记 / 魔术木杯 / 书桌与合影找不同)
// ============================================================
function renderMemorySpot(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  const d = p.data;
  ctx.drawRoundedPanel(ctx.root, 'MemSpotBanner', 120, 158, 690, 62, 14,
    new Color(255, 246, 214, 248), new Color(188, 124, 32, 255), 2.5);
  ctx.createLabel(ctx.root, 'MemSpotPrompt', d.prompt || p.meta.howToPlay, 120, 158, 650, 54, 17, new Color(58, 36, 18, 255), true);

  if (d.mode === 'cup_shuffle') {
    (d.labels || []).forEach((lbl: string, i: number) => {
      const card = ctx.drawRoundedPanel(ctx.root, `Cup_${i}`, -80 + i * 200, -40, 162, 156, 18,
        new Color(242, 212, 168, 255), new Color(118, 72, 36, 255), 3);
      const g = createOverlayGraphics(card);
      g.fillColor = new Color(168, 102, 52, 255);
      g.moveTo(-42, -26); g.lineTo(42, -26); g.lineTo(28, 42); g.lineTo(-28, 42); g.close(); g.fill();
      ctx.createLabel(card, 'Lbl', lbl, 0, -52, 140, 26, 17, new Color(58, 36, 18, 255), true);
      card.on(Input.EventType.TOUCH_END, () => ctx.onAction({ kind: 'pick', index: i }));
    });
  } else if (d.mode === 'basket_pick') {
    (d.shelf || []).forEach((item: string, i: number) => {
      const col = i % 3; const row = Math.floor(i / 3);
      const picked = d.picked.includes(i);
      ctx.addButton(ctx.root, picked ? `✓ ${item}` : item, -60 + col * 180, 24 - row * 106, 156, 78,
        picked ? '#B6EFC0' : '#FFF7E4', '#3A2414',
        () => ctx.onAction({ kind: 'pick', index: i }), 21);
    });
  } else if (d.mode === 'desk_diff') {
    ctx.createLabel(ctx.root, 'DeskBeforeL', '之前：', -236, 48, 80, 28, 17, new Color(92, 62, 34, 255), true);
    (d.before || []).forEach((ic: string, i: number) => {
      const box = ctx.drawRoundedPanel(ctx.root, `DB_${i}`, -100 + i * 148, 48, 122, 86, 12,
        new Color(242, 236, 224, 255), new Color(120, 96, 72, 255), 2);
      drawClueIcon(createOverlayGraphics(box), ic as ClueIconId, 0, 0, 1.3);
    });
    ctx.createLabel(ctx.root, 'DeskAfterL', '现在(点)：', -236, -86, 100, 28, 17, new Color(188, 72, 28, 255), true);
    (d.after || []).forEach((ic: string, i: number) => {
      const box = ctx.drawRoundedPanel(ctx.root, `DA_${i}`, -100 + i * 148, -86, 122, 94, 12,
        new Color(255, 250, 236, 255), new Color(88, 62, 42, 255), 2.5);
      drawClueIcon(createOverlayGraphics(box), ic as ClueIconId, 0, 0, 1.35);
      box.on(Input.EventType.TOUCH_END, () => ctx.onAction({ kind: 'pick', index: i }));
    });
  } else {
    ctx.createLabel(ctx.root, 'FaceBeforeL', '之前：', -236, 48, 80, 28, 17, new Color(92, 62, 34, 255), true);
    (d.before || []).forEach((it: any, i: number) => {
      const box = ctx.drawRoundedPanel(ctx.root, `FB_${i}`, -100 + i * 148, 48, 126, 86, 12,
        new Color(242, 236, 224, 255), new Color(120, 96, 72, 255), 2);
      ctx.createLabel(box, 'L', `${it.face}\n${it.name}`, 0, 0, 114, 70, 20, new Color(56, 38, 22, 255), true);
    });
    ctx.createLabel(ctx.root, 'FaceAfterL', '现在(点)：', -236, -86, 100, 28, 17, new Color(188, 72, 28, 255), true);
    (d.after || []).forEach((it: any, i: number) => {
      ctx.addButton(ctx.root, `${it.face} ${it.name}`, -100 + i * 148, -86, 126, 92, '#FFF7E4', '#3A2414',
        () => ctx.onAction({ kind: 'pick', index: i }), 19);
    });
  }
}

// ============================================================
// Extended Archetype: Spatial Interactive (齿轮/展开图/分数条/拼盒/罗盘/对质/快判)
// ============================================================
function renderSpatialInteractive(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  const d = p.data;
  ctx.drawRoundedPanel(ctx.root, 'SpIntBanner', 120, 166, 690, 48, 14,
    new Color(255, 246, 214, 248), new Color(188, 124, 32, 255), 2.5);
  ctx.createLabel(ctx.root, 'SpIntPrompt', d.prompt || p.meta.howToPlay, 120, 166, 650, 36, 18, new Color(58, 36, 18, 255), true);

  if (d.mode === 'gear_chain') {
    const n: number = d.gearCount || 3;
    const sx = 120 - ((n - 1) * 96) / 2;
    const g = createOverlayGraphics(ctx.root, 'GearChainGfx');
    for (let i = 0; i < n; i++) {
      const gx = sx + i * 96; const gy = 40;
      g.fillColor = i === 0 ? new Color(246, 198, 58, 255) : i === n - 1 ? new Color(110, 214, 142, 255) : new Color(214, 224, 236, 255);
      g.strokeColor = new Color(68, 54, 42, 255); g.lineWidth = 3;
      g.circle(gx, gy, 40); g.fill(); g.stroke();
      ctx.createLabel(ctx.root, `GearL_${i}`, i === 0 ? '1↻' : i === n - 1 ? `${i + 1}?` : String(i + 1), gx, gy, 60, 32, 22, new Color(48, 32, 18, 255), true);
    }
    ctx.addButton(ctx.root, '↻ 顺时针转动', -20, -96, 210, 66, '#FFE08A', '#3A2414', () => ctx.onAction({ kind: 'gear', value: 1 }), 22);
    ctx.addButton(ctx.root, '↺ 逆时针转动', 260, -96, 210, 66, '#DCEEFF', '#1B4F72', () => ctx.onAction({ kind: 'gear', value: -1 }), 22);
  } else if (d.mode === 'cube_net') {
    const coords = [[0, 1], [-1, 0], [0, 0], [1, 0], [0, -1], [0, -2]];
    const labels = ['上', '左', '中', '右', '下', '底'];
    coords.forEach(([cx, cy], i) => {
      const isHi = i === d.highlightIdx;
      ctx.addButton(ctx.root, isHi ? '★' : labels[i], 120 + cx * 84, 34 + cy * 74, 74, 66,
        isHi ? '#F6C63A' : '#FFF7E4', '#3A2414',
        () => ctx.onAction({ kind: 'pick', index: i }), 24);
    });
  } else if (d.mode === 'polyomino_fill') {
    for (let i = 0; i < 9; i++) {
      const col = i % 3; const row = Math.floor(i / 3);
      const pre = d.prefilled.includes(i); const done = d.filled.includes(i);
      const cell = ctx.drawRoundedPanel(ctx.root, `Poly_${i}`, 20 + col * 100, 74 - row * 94, 88, 82, 12,
        pre ? new Color(120, 146, 178, 255) : done ? new Color(102, 214, 134, 255) : new Color(255, 252, 242, 255),
        new Color(74, 54, 38, 255), 2.5);
      ctx.createLabel(cell, 'L', pre ? '■' : done ? '✓' : '+', 0, 0, 60, 34, 24,
        pre || done ? new Color(255, 255, 255, 255) : new Color(168, 142, 114, 255), true);
      cell.on(Input.EventType.TOUCH_END, () => ctx.onAction({ kind: 'fill', index: i }));
    }
  } else if (d.mode === 'fraction_shade') {
    const barW = 540;
    const topUnitW = barW / d.baseDen;
    for (let i = 0; i < d.baseDen; i++) {
      ctx.drawRoundedPanel(ctx.root, `FracTop_${i}`, 120 - barW / 2 + (i + 0.5) * topUnitW, 74, topUnitW - 6, 56, 8,
        i < d.baseNum ? new Color(242, 168, 52, 255) : new Color(246, 238, 222, 255), new Color(88, 62, 42, 255), 2);
    }
    const botUnitW = barW / d.targetDen;
    for (let i = 0; i < d.targetDen; i++) {
      const sh = Boolean(d.shaded[i]);
      const cell = ctx.drawRoundedPanel(ctx.root, `FracBot_${i}`, 120 - barW / 2 + (i + 0.5) * botUnitW, -28, botUnitW - 6, 68, 8,
        sh ? new Color(92, 206, 124, 255) : new Color(255, 252, 244, 255), new Color(88, 62, 42, 255), 2.5);
      cell.on(Input.EventType.TOUCH_END, () => ctx.onAction({ kind: 'shade', index: i }));
    }
    ctx.addButton(ctx.root, '确认等值分数 ›', 120, -138, 220, 52, '#5CC87A', '#FFFFFF', () => ctx.onAction({ kind: 'submit' }), 20);
  } else if (d.mode === 'shadow_compass' || d.mode === 'reverse_dpad') {
    const labels = d.mode === 'shadow_compass' ? ['北 (N)', '东 (E)', '南 (S)', '西 (W)'] : ['↑ 上', '→ 右', '↓ 下', '← 左'];
    ctx.addButton(ctx.root, labels[0], 120, 74, 132, 58, '#FFE4A8', '#3A2414', () => ctx.onAction({ kind: 'pick', index: 0 }), 22);
    ctx.addButton(ctx.root, labels[3], -64, -14, 132, 58, '#FFE4A8', '#3A2414', () => ctx.onAction({ kind: 'pick', index: 3 }), 22);
    ctx.addButton(ctx.root, labels[1], 304, -14, 132, 58, '#FFE4A8', '#3A2414', () => ctx.onAction({ kind: 'pick', index: 1 }), 22);
    ctx.addButton(ctx.root, labels[2], 120, -102, 132, 58, '#FFE4A8', '#3A2414', () => ctx.onAction({ kind: 'pick', index: 2 }), 22);
  } else if (d.mode === 'alibi_stamp') {
    ctx.drawRoundedPanel(ctx.root, 'AlibiEv', 120, 96, 680, 56, 12,
      new Color(235, 245, 255, 255), new Color(64, 108, 168, 255), 2.5);
    ctx.createLabel(ctx.root, 'AlibiEvL', d.evidence, 120, 96, 640, 44, 17, new Color(34, 58, 94, 255), true);
    (d.statements || []).forEach((st: string, i: number) => {
      ctx.addButton(ctx.root, `【证言 ${i + 1}】${st}`, 120, 8 - i * 74, 680, 58, '#FFF7E4', '#3A2414',
        () => ctx.onAction({ kind: 'pick', index: i }), 17);
    });
  } else if (d.mode === 'blueprint_pick') {
    (d.views || []).forEach((vw: string, i: number) => {
      const card = ctx.drawRoundedPanel(ctx.root, `BP_${i}`, -120 + i * 160, -20, 140, 136, 16,
        new Color(230, 242, 255, 255), new Color(52, 92, 148, 255), 2.5);
      const g = createOverlayGraphics(card);
      g.fillColor = new Color(64, 128, 212, 255);
      if (vw === 'circle') { g.circle(0, 0, 34); g.fill(); }
      else if (vw === 'square') { g.rect(-32, -32, 64, 64); g.fill(); }
      else if (vw === 'triangle') { g.moveTo(0, 36); g.lineTo(-34, -28); g.lineTo(34, -28); g.close(); g.fill(); }
      else { g.rect(-32, -32, 26, 64); g.rect(-32, -32, 64, 26); g.fill(); }
      card.on(Input.EventType.TOUCH_END, () => ctx.onAction({ kind: 'pick', index: i }));
    });
  } else {
    ctx.drawRoundedPanel(ctx.root, 'TFCard', 120, 56, 660, 112, 18,
      new Color(255, 252, 244, 255), new Color(88, 62, 42, 255), 3);
    ctx.createLabel(ctx.root, 'TFLbl', d.prompt, 120, 56, 620, 90, 23, new Color(54, 34, 20, 255), true);
    ctx.addButton(ctx.root, '✓ 正确', -30, -96, 220, 72, '#5CC87A', '#FFFFFF', () => ctx.onAction({ kind: 'pick', index: 0 }), 26);
    ctx.addButton(ctx.root, '✕ 错误', 270, -96, 220, 72, '#E85C5C', '#FFFFFF', () => ctx.onAction({ kind: 'pick', index: 1 }), 26);
  }
}
