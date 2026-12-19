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
} from 'cc';
import {
  PuzzleInstance,
  PuzzleAction,
  ClueIconId,
  ALL_ICONS,
  ICON_NAMES,
  getWirePorts,
} from './PuzzleCatalog';

export interface PuzzleRenderContext {
  root: Node;
  frames: Record<string, SpriteFrame>;
  isStoryMode: boolean;
  onAction: (action: PuzzleAction) => void;
  onReroll?: () => void;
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

export function drawClueIcon(
  g: Graphics,
  icon: ClueIconId,
  cx: number,
  cy: number,
  s = 1,
  silhouette = false
): void {
  const fillOrSil = (c: Color) => (silhouette ? new Color(28, 30, 38, 255) : c);
  const strokeOrSil = (c: Color) => (silhouette ? new Color(28, 30, 38, 255) : c);

  if (icon === 'pie') {
    g.fillColor = fillOrSil(new Color(235, 170, 72, 255));
    g.circle(cx, cy, 17 * s);
    g.fill();
    g.fillColor = fillOrSil(new Color(148, 72, 182, 255));
    g.circle(cx, cy, 11 * s);
    g.fill();
    if (!silhouette) {
      g.strokeColor = new Color(255, 224, 150, 255);
      g.lineWidth = 2;
      g.moveTo(cx - 8 * s, cy);
      g.lineTo(cx + 8 * s, cy);
      g.moveTo(cx, cy - 8 * s);
      g.lineTo(cx, cy + 8 * s);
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
    g.fillColor = fillOrSil(new Color(44, 108, 194, 255));
    g.circle(cx, cy, 5.5 * s);
    g.fill();
  } else if (icon === 'magnifier') {
    g.strokeColor = strokeOrSil(new Color(112, 74, 42, 255));
    g.lineWidth = 5 * s;
    g.moveTo(cx + 5 * s, cy - 5 * s);
    g.lineTo(cx + 15 * s, cy - 15 * s);
    g.stroke();
    g.fillColor = fillOrSil(new Color(180, 228, 250, 255));
    g.strokeColor = strokeOrSil(new Color(92, 62, 34, 255));
    g.lineWidth = 3.5 * s;
    g.circle(cx - 3 * s, cy + 3 * s, 11 * s);
    g.fill();
    g.stroke();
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
    if (!silhouette) {
      g.fillColor = new Color(224, 68, 88, 255);
      g.circle(cx, cy - 2 * s, 3 * s);
      g.fill();
    }
  } else if (icon === 'carrot') {
    g.fillColor = fillOrSil(new Color(242, 134, 44, 255));
    g.moveTo(cx - 11 * s, cy + 10 * s);
    g.lineTo(cx + 11 * s, cy + 10 * s);
    g.lineTo(cx, cy - 16 * s);
    g.close();
    g.fill();
    g.fillColor = fillOrSil(new Color(74, 178, 86, 255));
    g.circle(cx - 5 * s, cy + 13 * s, 5 * s);
    g.circle(cx + 5 * s, cy + 13 * s, 5 * s);
    g.fill();
  } else {
    // key
    g.strokeColor = strokeOrSil(new Color(224, 168, 42, 255));
    g.lineWidth = 4 * s;
    g.circle(cx - 8 * s, cy, 7 * s);
    g.stroke();
    g.moveTo(cx - 1 * s, cy);
    g.lineTo(cx + 16 * s, cy);
    g.moveTo(cx + 10 * s, cy);
    g.lineTo(cx + 10 * s, cy - 7 * s);
    g.moveTo(cx + 15 * s, cy);
    g.lineTo(cx + 15 * s, cy - 5 * s);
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
    90,
    228,
    680,
    36,
    18,
    p.meta.timeLimitSec > 0 && p.timeLeft <= 10 ? new Color(210, 44, 44, 255) : new Color(58, 40, 26, 255),
    true
  );

  if (ctx.onReroll) {
    ctx.addButton(ctx.root, '换一题 🎲', 452, 228, 108, 34, '#6EC4E8', '#FFFFFF', ctx.onReroll, 15);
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
      // pattern_seq, truth_liar, quick_math, balance_scale, missing_op, odd_category
      renderChoiceQuiz(p, ctx);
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
  const startX = -tile * cols / 2 + 24;
  const startY = tile * rows / 2 - 26;

  const board = new Node('MazeBoard');
  board.setParent(ctx.root);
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

  // Spawn Pupu & Thief sprites
  const spawnActor = (key: string, gx: number, gy: number) => {
    const sf = ctx.frames[key];
    if (!sf) return;
    const n = new Node(`Maze_${key}`);
    n.setParent(ctx.root);
    const ui = n.addComponent(UITransform);
    ui.setContentSize(tile * 0.92, tile * 0.92);
    const sp = n.addComponent(Sprite);
    sp.spriteFrame = sf;
    sp.sizeMode = Sprite.SizeMode.CUSTOM;
    n.setPosition(startX + (gx + 0.5) * tile, startY - (gy + 0.5) * tile, 0);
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
  const stepX = cols >= 5 ? 92 : 104;
  const stepY = rows >= 5 ? 76 : 92;
  const cellW = cols >= 5 ? 80 : 90;
  const cellH = rows >= 5 ? 66 : 80;
  const startX = 120 - ((cols - 1) * stepX) / 2;
  const startY = 136;
  for (let i = 0; i < p.data.cells.length; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cx = startX + col * stepX;
    const cy = startY - row * stepY;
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
      2.5
    );
    const g = cell.addComponent(Graphics);
    drawClueIcon(g, p.data.cells[i].icon, 0, 0, cols >= 5 ? 1.05 : 1.3);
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
  const silNode = new Node('SilIcon');
  silNode.setParent(topCard);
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
    const g = card.addComponent(Graphics);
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
  const g = board.addComponent(Graphics);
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
      const spN = new Node('PopActor');
      spN.setParent(cell);
      const ui = spN.addComponent(UITransform);
      ui.setContentSize(82, 82);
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
      const g = node.addComponent(Graphics);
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
      const g = cell.addComponent(Graphics);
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
  const g = desk.addComponent(Graphics);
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
      const cg = card.addComponent(Graphics);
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
  const g = topBox.addComponent(Graphics);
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
      const cg = card.addComponent(Graphics);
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
      const g = cell.addComponent(Graphics);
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
    const g = btn.addComponent(Graphics);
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
    const g = cell.addComponent(Graphics);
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
    const g = cell.addComponent(Graphics);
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
  const axis = new Node('MirrorAxis');
  axis.setParent(ctx.root);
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
// 22. Fart Timing (呼噜宝噗噗绝技抓拍 — 60fps needle!)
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
  const needle = new Node('FartNeedle');
  needle.setParent(ctx.root);
  const ng = needle.addComponent(Graphics);
  ng.fillColor = new Color(232, 56, 56, 255);
  ng.roundRect(-6, -36, 12, 72, 5);
  ng.fill();
  needle.setPosition(barX - barW / 2 + p.data.pos * barW, barY, 0);
  refs.fartNeedle = needle;

  ctx.addButton(ctx.root, '💨 噗噗释放！', 120, -106, 260, 72, '#F7A83B', '#FFFFFF', () => ctx.onAction({ kind: 'fire' }), 26);
}

// ============================================================
// 23. Safe Dial (Circular 8-tick dial)
// ============================================================
function renderSafeDial(p: PuzzleInstance, ctx: PuzzleRenderContext): void {
  const cx = 120;
  const cy = 36;
  const radius = 104;
  const dial = new Node('SafeDial');
  dial.setParent(ctx.root);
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
