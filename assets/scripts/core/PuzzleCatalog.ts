// 100-Game Brain-Training Puzzle Engine for 8-12yo Students in 《呼噜宝侦探》
// Supports difficulty Lv.1..Lv.6 scaling across all 100 games (30 core + 70 extended) + procedural 13x11 / 15x11 / 17x13 mazes.
// Pure TypeScript (zero Cocos dependency) — runs identically in Cocos Creator 3.8.3 & Node E2E tests.

import {
  EXTENDED_PUZZLE_CATALOG,
  isExtendedPuzzleType,
  createExtendedPuzzle,
  applyExtendedPuzzleAction,
} from './puzzles/PuzzleCatalogExtended';
import type { ExtendedPuzzleType } from './puzzles/PuzzleCatalogExtended';

export {
  EXTENDED_PUZZLE_CATALOG,
  isExtendedPuzzleType,
  getExtendedPuzzleMeta,
} from './puzzles/PuzzleCatalogExtended';

export type PuzzleCategory =
  | 'observation'
  | 'memory'
  | 'logic'
  | 'spatial'
  | 'math'
  | 'reaction';

export type CorePuzzleType =
  | 'maze' | 'spot_odd' | 'shadow_match' | 'count_clues' | 'whack_thief'
  | 'memory_match' | 'simon_says' | 'flash_grid' | 'missing_item' | 'order_recall'
  | 'code_lock' | 'mini_sudoku' | 'timeline_sort' | 'pattern_seq' | 'truth_liar'
  | 'lights_out' | 'wire_circuit' | 'slide_puzzle' | 'mirror_sym' | 'path_trace'
  | 'quick_math' | 'make_target' | 'balance_scale' | 'number_sort' | 'missing_op'
  | 'color_stroop' | 'odd_category' | 'pair_match' | 'fart_timing' | 'safe_dial';

export type PuzzleType = CorePuzzleType | ExtendedPuzzleType;

export interface PuzzleMeta {
  type: PuzzleType;
  index: number;
  title: string;
  category: PuzzleCategory;
  categoryLabel: string;
  timeLimitSec: number; // base time limit at Lv.1 (0 = move/attempt limited)
  maxMistakes: number;
  ipFlavor: string;
  howToPlay: string;
}

export const PUZZLE_CATEGORIES: { id: PuzzleCategory; label: string; color: string }[] = [
  { id: 'observation', label: '观察专注', color: '#E89B3C' },
  { id: 'memory', label: '超级记忆', color: '#5A9BD5' },
  { id: 'logic', label: '逻辑推理', color: '#8E6BC8' },
  { id: 'spatial', label: '空间机关', color: '#45A879' },
  { id: 'math', label: '趣味数学', color: '#E06B58' },
  { id: 'reaction', label: '分类反应', color: '#D476A3' },
];

const CORE_PUZZLE_CATALOG: PuzzleMeta[] = [
  { type: 'maze', index: 1, title: '迷宫追捕机关', category: 'observation', categoryLabel: '观察专注', timeLimitSec: 75, maxMistakes: 99, ipFlavor: '呼噜宝穿过曲折暗道踩开关开铁门抓真凶', howToPlay: '先踩亮黄色开关开启铁门，限时穿过迷宫抓捕目标！' },
  { type: 'spot_odd', index: 2, title: '放大镜找不同', category: 'observation', categoryLabel: '观察专注', timeLimitSec: 36, maxMistakes: 3, ipFlavor: '呼噜宝举起放大镜排查伪造证物', howToPlay: '在高密度矢量证物阵中找出唯一不同的伪造证物！' },
  { type: 'shadow_match', index: 3, title: '月光黑影配对', category: 'observation', categoryLabel: '观察专注', timeLimitSec: 36, maxMistakes: 3, ipFlavor: '嫌疑人在月光下留下了旋转剪影', howToPlay: '观察旋转后的黑色轮廓，选出完全匹配的证物！' },
  { type: 'count_clues', index: 4, title: '快眼数证物', category: 'observation', categoryLabel: '观察专注', timeLimitSec: 32, maxMistakes: 3, ipFlavor: '帮小熊布朗快速清点案发现场证物数量', howToPlay: '在干扰物件中准确数出指定证物的个数！' },
  { type: 'whack_thief', index: 5, title: '快手抓真凶', category: 'observation', categoryLabel: '观察专注', timeLimitSec: 28, maxMistakes: 3, ipFlavor: '真凶在商业街窗户间高速乱窜', howToPlay: '只点冒出来的怪盗 U，误点伙伴小熊布朗会扣分！' },

  { type: 'memory_match', index: 6, title: '证物翻牌记忆', category: 'memory', categoryLabel: '超级记忆', timeLimitSec: 0, maxMistakes: 14, ipFlavor: '整理呼噜宝事务所的 12 张证物档案卡', howToPlay: '在限定回合内翻开两张相同矢量图标配齐 6 组！' },
  { type: 'simon_says', index: 7, title: '警铃暗号记忆', category: 'memory', categoryLabel: '超级记忆', timeLimitSec: 48, maxMistakes: 3, ipFlavor: '汪汪警官发来加长版彩色警铃暗号', howToPlay: '记住彩色警铃依次亮起的长序列，按原顺序复现！' },
  { type: 'flash_grid', index: 8, title: '深夜脚印闪现', category: 'memory', categoryLabel: '超级记忆', timeLimitSec: 48, maxMistakes: 3, ipFlavor: '夜光脚印只在地板上停留 2.5 秒', howToPlay: '记住亮起的全部脚印位置，消失后精准还原！' },
  { type: 'missing_item', index: 9, title: '失窃证物记忆', category: 'memory', categoryLabel: '超级记忆', timeLimitSec: 42, maxMistakes: 3, ipFlavor: '烟雾散去后桌上少了一件关键证物', howToPlay: '记住桌上的证物，烟雾散去后指出被偷走的那件！' },
  { type: 'order_recall', index: 10, title: '证物顺序回放', category: 'memory', categoryLabel: '超级记忆', timeLimitSec: 45, maxMistakes: 3, ipFlavor: '按案发先后还原小熊布朗记下的证物顺序', howToPlay: '记住证物出现的先后顺序，隐藏后逐一点出！' },

  { type: 'code_lock', index: 11, title: '数字密码锁', category: 'logic', categoryLabel: '逻辑推理', timeLimitSec: 0, maxMistakes: 7, ipFlavor: '破解金库门上的不重复数字逻辑锁', howToPlay: '根据 ●位置数字全对 / ○数字对位置错 推出完整密码！' },
  { type: 'mini_sudoku', index: 12, title: '4×4 证物数独', category: 'logic', categoryLabel: '逻辑推理', timeLimitSec: 85, maxMistakes: 4, ipFlavor: '呼噜宝用数独排除法补全残缺证物表', howToPlay: '每行、每列、每个 2×2 宫格必须凑齐 4 种不同证物！' },
  { type: 'timeline_sort', index: 13, title: '案发时间线还原', category: 'logic', categoryLabel: '逻辑推理', timeLimitSec: 0, maxMistakes: 3, ipFlavor: '理清潜入、调包与逃脱的严密时间链', howToPlay: '按时间先后顺序点击排列 4 张案发事件卡！' },
  { type: 'pattern_seq', index: 14, title: '预告函规律破译', category: 'logic', categoryLabel: '逻辑推理', timeLimitSec: 48, maxMistakes: 3, ipFlavor: '破译高阶等差、二级差与斐波那契加密数列', howToPlay: '找出数字序列隐藏的数学规律，选出问号处答案！' },
  { type: 'truth_liar', index: 15, title: '谁在说谎推理', category: 'logic', categoryLabel: '逻辑推理', timeLimitSec: 65, maxMistakes: 2, ipFlavor: '多位目击者口供冲突，用真假话逻辑反推真相', howToPlay: '严格依据真假话人数条件，推理出唯一正确的结论！' },

  { type: 'lights_out', index: 16, title: '保险柜电灯机关', category: 'spatial', categoryLabel: '空间机关', timeLimitSec: 0, maxMistakes: 14, ipFlavor: '破解胡萝卜金库的 3×3 联动灯控矩阵', howToPlay: '点击一格会翻转十字相邻灯泡，限步内全部点亮！' },
  { type: 'wire_circuit', index: 17, title: '激光电网校准', category: 'spatial', categoryLabel: '空间机关', timeLimitSec: 0, maxMistakes: 28, ipFlavor: '旋转导轨接通警报电网封锁退路', howToPlay: '点击旋转电线，限步内从左上电源连通到右下警铃！' },
  { type: 'slide_puzzle', index: 18, title: '密室滑块华容道', category: 'spatial', categoryLabel: '空间机关', timeLimitSec: 85, maxMistakes: 45, ipFlavor: '推动机关数字砖块打开地下密室', howToPlay: '点击空格旁滑块移动，还原 1~8 顺序解锁！' },
  { type: 'mirror_sym', index: 19, title: '徽章镜面对称', category: 'spatial', categoryLabel: '空间机关', timeLimitSec: 60, maxMistakes: 4, ipFlavor: '修复被撕成两半的侦探徽章对称图案', howToPlay: '对照左侧图案，在右侧点亮左右完全镜面对称的格子！' },
  { type: 'path_trace', index: 20, title: '箭头路线追踪', category: 'spatial', categoryLabel: '空间机关', timeLimitSec: 48, maxMistakes: 3, ipFlavor: '按连续 5~7 步方向暗号心算终点位置', howToPlay: '从起点按上方一串箭头依次心算移动，点出最终落脚格！' },

  { type: 'quick_math', index: 21, title: '账单极速口算', category: 'math', categoryLabel: '趣味数学', timeLimitSec: 40, maxMistakes: 3, ipFlavor: '帮面包屋核对两步混合加减乘除账单', howToPlay: '限时连续答对多道混合运算题，算错扣分！' },
  { type: 'make_target', index: 22, title: '凑数破解暗格', category: 'math', categoryLabel: '趣味数学', timeLimitSec: 45, maxMistakes: 3, ipFlavor: '把两张证物数字筹码相加凑出精确密码', howToPlay: '从 6 张数字卡中选出 2 张，使其和刚好等于目标密码！' },
  { type: 'balance_scale', index: 23, title: '证物天平推理', category: 'math', categoryLabel: '趣味数学', timeLimitSec: 65, maxMistakes: 3, ipFlavor: '用二元/三元等量代换天平算出宝石重量', howToPlay: '根据多组天平等式推导出未知证物的准确克数！' },
  { type: 'number_sort', index: 24, title: '极速档案编号', category: 'math', categoryLabel: '趣味数学', timeLimitSec: 30, maxMistakes: 3, ipFlavor: '把散落的两位数档案编号从小到大飞快归档', howToPlay: '按从小到大顺序飞快点击所有数字卡！' },
  { type: 'missing_op', index: 25, title: '算式符号机关', category: 'math', categoryLabel: '趣味数学', timeLimitSec: 40, maxMistakes: 3, ipFlavor: '补全金库门上被刮掉的 + / - / × / ÷ 符号', howToPlay: '选出能让等式成立的正确运算符号！' },

  { type: 'color_stroop', index: 26, title: '彩虹文字陷阱', category: 'reaction', categoryLabel: '分类反应', timeLimitSec: 30, maxMistakes: 3, ipFlavor: '抵抗变色墨水的视觉干扰测试', howToPlay: '别被字面意思骗了！选出汉字实际涂着的「字体颜色」！' },
  { type: 'odd_category', index: 27, title: '证物分类排除', category: 'reaction', categoryLabel: '分类反应', timeLimitSec: 40, maxMistakes: 3, ipFlavor: '从四项物品中快速筛出逻辑异类', howToPlay: '找出 4 张卡片中唯一不属于同一类的那一项！' },
  { type: 'pair_match', index: 28, title: '侦探道具连连看', category: 'reaction', categoryLabel: '分类反应', timeLimitSec: 42, maxMistakes: 3, ipFlavor: '为呼噜宝与小熊布朗快速配齐办案装备', howToPlay: '先点左侧道具，再点右侧对应功能，配齐全部 4 组！' },
  { type: 'fart_timing', index: 29, title: '呼噜绝技抓拍', category: 'reaction', categoryLabel: '分类反应', timeLimitSec: 28, maxMistakes: 3, ipFlavor: '呼噜宝招牌「呼噜」绝技精准蓄力释放', howToPlay: '等高速摆动指针滑进绿色完美区时按下「呼噜释放」！' },
  { type: 'safe_dial', index: 30, title: '齿轮转盘校准', category: 'reaction', categoryLabel: '分类反应', timeLimitSec: 40, maxMistakes: 3, ipFlavor: '将防盗齿轮转盘拧到精确刻度锁定真凶', howToPlay: '用左转/右转按钮把指针精准拨到绿色目标刻度并锁定！' },
];

export const PUZZLE_CATALOG: PuzzleMeta[] = [
  ...CORE_PUZZLE_CATALOG,
  ...EXTENDED_PUZZLE_CATALOG,
];

export const EPISODE_PUZZLE_POOLS: Record<number, PuzzleType[]> = {
  1: ['maze', 'spot_odd', 'shadow_match', 'count_clues', 'whack_thief'],
  2: ['code_lock', 'mini_sudoku', 'pattern_seq', 'truth_liar', 'quick_math'],
  3: ['lights_out', 'mirror_sym', 'slide_puzzle', 'path_trace', 'safe_dial'],
  4: ['memory_match', 'simon_says', 'flash_grid', 'missing_item', 'order_recall'],
  5: ['timeline_sort', 'make_target', 'balance_scale', 'number_sort', 'missing_op'],
  6: ['wire_circuit', 'color_stroop', 'odd_category', 'pair_match', 'fart_timing'],
};

export function getPuzzleMeta(type: PuzzleType): PuzzleMeta {
  return PUZZLE_CATALOG.find((p) => p.type === type) || PUZZLE_CATALOG[0];
}

export function createRng(seed: number): () => number {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleWithRng<T>(arr: readonly T[], rng: () => number): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function randInt(rng: () => number, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

export type ClueIconId = 'pie' | 'ribbon' | 'magnifier' | 'crown' | 'carrot' | 'key';
export const ALL_ICONS: ClueIconId[] = ['pie', 'ribbon', 'magnifier', 'crown', 'carrot', 'key'];
export const ICON_NAMES: Record<ClueIconId, string> = {
  pie: '红薯派',
  ribbon: '蓝丝带',
  magnifier: '放大镜',
  crown: '皇冠',
  carrot: '胡萝卜',
  key: '金钥匙',
};

export type WireKind = 'straight' | 'corner' | 'tee';
export interface WireCell {
  kind: WireKind;
  rot: number;
  lit: boolean;
}

export function getWirePorts(kind: WireKind, rot: number): number[] {
  const base: Record<WireKind, number[]> = {
    straight: [1, 3],
    corner: [1, 2],
    tee: [0, 1, 2],
  };
  return base[kind].map((d) => (d + rot) % 4);
}

// ============================================================
// Procedural Recursive-Backtracker Maze Generator (13x11 / 15x11 / 17x13)
// Guarantees:
// 1. S -> B reachable while gate D is locked
// 2. S -/-> G blocked while gate D is locked (gate sits directly on unique path to G!)
// 3. B -> D -> G 100% reachable once switch B is stepped on
// ============================================================
function generateProceduralMaze(w: number, h: number, rng: () => number) {
  // Odd dimensions only (e.g., 13x11, 15x11, 17x13)
  const grid: string[][] = Array.from({ length: h }, () => Array(w).fill('#'));

  const carve = (cx: number, cy: number) => {
    grid[cy][cx] = '.';
    const dirs = shuffleWithRng([[0, -2], [0, 2], [-2, 0], [2, 0]], rng);
    for (const [dx, dy] of dirs) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx > 0 && nx < w - 1 && ny > 0 && ny < h - 1 && grid[ny][nx] === '#') {
        grid[cy + dy / 2][cx + dx / 2] = '.';
        carve(nx, ny);
      }
    }
  };
  carve(1, 1);

  // BFS from S=(1,1) to find distances & parent tree (it's a perfect tree, so unique simple paths!)
  const dist = new Map<string, number>();
  const parent = new Map<string, [number, number] | null>();
  const q: [number, number][] = [[1, 1]];
  dist.set('1,1', 0);
  parent.set('1,1', null);
  let farCell: [number, number] = [1, 1];
  let maxDist = 0;

  while (q.length > 0) {
    const [x, y] = q.shift()!;
    const d = dist.get(`${x},${y}`)!;
    if (d > maxDist) {
      maxDist = d;
      farCell = [x, y];
    }
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      const nx = x + dx, ny = y + dy;
      const k = `${nx},${ny}`;
      if (nx > 0 && nx < w - 1 && ny > 0 && ny < h - 1 && grid[ny][nx] === '.' && !dist.has(k)) {
        dist.set(k, d + 1);
        parent.set(k, [x, y]);
        q.push([nx, ny]);
      }
    }
  }

  // Reconstruct unique path S -> G (farCell)
  const pathToG: [number, number][] = [];
  let cur: [number, number] | null = farCell;
  while (cur) {
    pathToG.push(cur);
    cur = parent.get(`${cur[0]},${cur[1]}`) || null;
  }
  pathToG.reverse();

  // Place Gate D right before G (so G is strictly behind D in the tree!)
  const gatePos = pathToG[Math.max(2, pathToG.length - 3)];
  const [dx, dy] = gatePos;
  const [gx, gy] = farCell;

  // Find all cells reachable from S WITHOUT passing through D -> place Switch B at farthest such cell!
  const reachNoGate: [number, number][] = [];
  const vis = new Set<string>(['1,1']);
  const q2: [number, number][] = [[1, 1]];
  let switchPos: [number, number] = [1, 1];
  let bestBScore = -1;
  while (q2.length > 0) {
    const [x, y] = q2.shift()!;
    if (!(x === 1 && y === 1)) {
      reachNoGate.push([x, y]);
      const d = dist.get(`${x},${y}`) || 0;
      if (d > bestBScore) {
        bestBScore = d;
        switchPos = [x, y];
      }
    }
    for (const [mx, my] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      const nx = x + mx, ny = y + my;
      const k = `${nx},${ny}`;
      if (nx > 0 && nx < w - 1 && ny > 0 && ny < h - 1 && grid[ny][nx] === '.' && !(nx === dx && ny === dy) && !vis.has(k)) {
        vis.add(k);
        q2.push([nx, ny]);
      }
    }
  }

  const [bx, by] = switchPos;
  grid[1][1] = 'S';
  grid[by][bx] = 'B';
  grid[dy][dx] = 'D';
  grid[gy][gx] = 'G';

  // Place 3 collectibles (2 P, 1 M) on random free corridor cells
  const freeCells = shuffleWithRng(
    reachNoGate.filter(([x, y]) => !(x === bx && y === by)),
    rng
  );
  if (freeCells[0]) grid[freeCells[0][1]][freeCells[0][0]] = 'P';
  if (freeCells[1]) grid[freeCells[1][1]][freeCells[1][0]] = 'P';
  if (freeCells[2]) grid[freeCells[2][1]][freeCells[2][0]] = 'M';

  return {
    grid: grid.map((r) => r.join('')),
    px: 1, py: 1, startX: 1, startY: 1,
    gx, gy, bx, by, dx, dy,
    cols: w, rows: h,
    gateOpen: false,
    collected: [] as string[],
  };
}

// ============================================================
// Unified Puzzle Instance State (with difficulty 1..6!)
// ============================================================
export interface PuzzleAction {
  kind: string;
  index?: number;
  index2?: number;
  value?: number;
  dx?: number;
  dy?: number;
  str?: string;
}

export interface PuzzleStepResult {
  ok: boolean;
  scoreDelta: number;
  message: string;
  changed: boolean;
}

export interface PuzzleInstance {
  type: PuzzleType;
  meta: PuzzleMeta;
  difficulty: number; // 1..6 (8-12yo progression)
  seed: number;
  status: 'playing' | 'won' | 'lost';
  failReason: string;
  timeLeft: number;
  timeLimit: number;
  mistakes: number;
  maxMistakes: number;
  round: number;
  totalRounds: number;
  phase: 'memorize' | 'play';
  phaseTimer: number;
  data: any;
}

function makeRng(seed: number, salt = 0): () => number {
  return createRng((seed ^ (salt * 2654435761)) >>> 0);
}

// ============================================================
// Scaled Round Builders (8-12yo Difficulty Lv.1 -> Lv.6)
// ============================================================
export type SpotOddVariant = 'missing_detail' | 'mirror' | 'rotate' | 'tint' | 'scale';

function buildSpotOddRound(rng: () => number, diff: number): any {
  const cols = diff >= 3 ? 5 : 4;
  const rows = diff >= 5 ? 5 : 4;
  const total = cols * rows;
  const baseIcon = shuffleWithRng(ALL_ICONS, rng)[0];
  const oddIndex = randInt(rng, 0, total - 1);

  const asymmetricIcons = new Set<ClueIconId>(['key', 'magnifier', 'carrot']);
  const pool: SpotOddVariant[] = asymmetricIcons.has(baseIcon)
    ? ['missing_detail', 'mirror', 'rotate', 'tint', 'scale']
    : ['missing_detail', 'rotate', 'tint', 'scale'];
  const oddVariant: SpotOddVariant =
    diff <= 2
      ? pool[randInt(rng, 0, Math.min(2, pool.length - 1))]
      : pool[randInt(rng, 0, pool.length - 1)];

  const oddAngle = (rng() < 0.5 ? 1 : -1) * (diff >= 5 ? 12 : diff >= 3 ? 16 : 22);
  const oddScale = diff >= 4 ? 0.87 : 0.82;
  const oddTintShift = diff >= 5 ? 24 : diff >= 3 ? 32 : 42;

  const variantLabels: Record<SpotOddVariant, string> = {
    missing_detail: '少了一个小细节',
    mirror: '方向镜像翻转了',
    rotate: '角度微微歪了',
    tint: '颜色深浅略微不同',
    scale: '大小略微不同',
  };

  const cells = Array.from({ length: total }, (_, i) => ({
    icon: baseIcon,
    odd: i === oddIndex,
    variant: i === oddIndex ? oddVariant : undefined,
    angle: i === oddIndex && oddVariant === 'rotate' ? oddAngle : 0,
    scale: i === oddIndex && oddVariant === 'scale' ? oddScale : 1,
    tintShift: i === oddIndex && oddVariant === 'tint' ? oddTintShift : 0,
  }));

  return {
    cols,
    rows,
    baseIcon,
    oddIcon: baseIcon,
    oddIndex,
    oddVariant,
    variantLabel: variantLabels[oddVariant],
    cells,
  };
}

function buildShadowMatchRound(rng: () => number, diff: number): any {
  const choices = shuffleWithRng(ALL_ICONS, rng).slice(0, 4);
  const answerIdx = randInt(rng, 0, 3);
  const rotDeg = diff >= 3 ? [45, 90, 135, 180, 225, 270][randInt(rng, 0, 5)] : [0, 90, 180, 270][randInt(rng, 0, 3)];
  return { targetIcon: choices[answerIdx], rotDeg, choices, answerIdx };
}

function buildCountCluesRound(rng: () => number, diff: number): any {
  const icons = shuffleWithRng(ALL_ICONS, rng).slice(0, 4);
  const targetIcon = icons[0];
  const totalItems = diff >= 4 ? 16 : 12;
  const targetCount = randInt(rng, diff >= 4 ? 5 : 3, diff >= 4 ? 10 : 7);
  const cols = 4;
  const rows = totalItems / 4;
  const slots = shuffleWithRng(
    Array.from({ length: totalItems }, (_, i) => ({ col: i % cols, row: Math.floor(i / cols) })),
    rng
  );
  const items: { icon: ClueIconId; x: number; y: number }[] = [];
  for (let i = 0; i < totalItems; i++) {
    const ic = i < targetCount ? targetIcon : icons[1 + (i % 3)];
    const s = slots[i];
    items.push({
      icon: ic,
      x: -180 + s.col * 120 + randInt(rng, -12, 12),
      y: (rows === 4 ? 86 : 74) - s.row * (rows === 4 ? 56 : 74) + randInt(rng, -8, 8),
    });
  }
  const opts = new Set<number>([targetCount]);
  while (opts.size < 4) opts.add(Math.max(1, targetCount + randInt(rng, -2, 2)));
  const options = shuffleWithRng(Array.from(opts), rng);
  return { targetIcon, targetCount, items, options, answerIdx: options.indexOf(targetCount) };
}

function buildSimonRound(rng: () => number, len: number): any {
  const sequence = Array.from({ length: len }, () => randInt(rng, 0, 3));
  return { sequence, input: [] as number[], showIdx: 0 };
}

function buildFlashGridRound(rng: () => number, size: number, count: number): any {
  const cells = shuffleWithRng(Array.from({ length: size * size }, (_, i) => i), rng).slice(0, count).sort((a, b) => a - b);
  return { size, targets: cells, picked: [] as number[] };
}

function buildMissingItemRound(rng: () => number): any {
  const all = shuffleWithRng(ALL_ICONS, rng);
  const shown = all.slice(0, 5);
  const missingIdx = randInt(rng, 0, 4);
  const missingIcon = shown[missingIdx];
  const remaining = shown.filter((_, i) => i !== missingIdx);
  const distractors = [all[5], remaining[0], remaining[1]];
  const choices = shuffleWithRng([missingIcon, ...distractors], rng);
  return { shown, remaining, missingIcon, choices, answerIdx: choices.indexOf(missingIcon) };
}

function buildOrderRecallRound(rng: () => number): any {
  const sequence = shuffleWithRng(ALL_ICONS, rng).slice(0, 4);
  const choices = shuffleWithRng(sequence, rng);
  return { sequence, choices, picked: [] as ClueIconId[] };
}

function buildPatternSeqRound(rng: () => number, diff: number, roundIdx: number): any {
  const kind = (roundIdx + diff) % 4;
  let seq: string[] = [];
  let ans = 0;
  if (kind === 0) {
    // Second-order arithmetic (+d, +d+1, +d+2, +d+3)
    const start = randInt(rng, 2, 10 + diff * 2);
    const d0 = randInt(rng, 2, 4 + diff);
    const a = [start, start + d0, start + d0 * 2 + 1, start + d0 * 3 + 3];
    ans = a[3] + d0 + 3;
    seq = a.map(String);
  } else if (kind === 1) {
    // Fibonacci-like (a, b, a+b, a+2b, ?)
    const a = randInt(rng, 2, 5 + diff);
    const b = randInt(rng, 3, 6 + diff);
    const c = a + b;
    const d = b + c;
    ans = c + d;
    seq = [a, b, c, d].map(String);
  } else if (kind === 2) {
    // Multiply + offset (x2 + 1) or geometric
    const a = randInt(rng, 2, 5);
    const b = a * 2 + 1;
    const c = b * 2 + 1;
    const d = c * 2 + 1;
    ans = d * 2 + 1;
    seq = [a, b, c, d].map(String);
  } else {
    // Squares or arithmetic step
    const base = randInt(rng, 2, 5 + diff);
    const a = [base * base, (base + 1) ** 2, (base + 2) ** 2, (base + 3) ** 2];
    ans = (base + 4) ** 2;
    seq = a.map(String);
  }
  const set = new Set<number>([ans]);
  while (set.size < 4) set.add(Math.max(1, ans + randInt(rng, -5, 6)));
  const choices = shuffleWithRng(Array.from(set).map(String), rng);
  return { prompt: `加密规律数列：${seq.join(' , ')} , [ ? ]`, choices, answerIdx: choices.indexOf(String(ans)) };
}

function buildTruthLiarRound(rng: () => number): any {
  const pool = [
    {
      prompt: '【只有 1 人说真话】谁拿走了红薯派？',
      clues: ['呼噜宝：不是老板拿的。', '布朗：是怪盗 U 拿的。', '汪汪：布朗在说假话。', '怪盗 U：是汪汪拿的。'],
      choices: ['斗牛犬老板', '怪盗 U', '汪汪警官', '小熊布朗'],
      answer: '斗牛犬老板',
    },
    {
      prompt: '【只有 1 人说假话】密室钥匙藏在哪？',
      clues: ['呼噜宝：不在花盆里。', '布朗：在书柜后。', '汪汪：不在烤炉旁。', '怪盗 U：不在书柜后。'],
      choices: ['书柜后', '花盆里', '烤炉旁', '窗台上'],
      answer: '书柜后',
    },
    {
      prompt: '【4 人都说真话】谁是第 2 快到达现场的？',
      clues: ['怪盗 U 比呼噜宝慢。', '布朗比怪盗 U 慢。', '汪汪比呼噜宝还快。'],
      choices: ['呼噜宝', '汪汪警官', '怪盗 U', '小熊布朗'],
      answer: '呼噜宝',
    },
    {
      prompt: '【只有 1 个盒子写的是真话】宝石在哪个盒子里？',
      clues: ['红盒：宝石在红盒里。', '蓝盒：宝石不在蓝盒里。', '黄盒：宝石不在红盒里。'],
      choices: ['蓝盒', '红盒', '黄盒', '绿盒'],
      answer: '蓝盒',
    },
    {
      prompt: '【只有 1 人说假话】谁打破了花瓶？',
      clues: ['豆豆：不是我。', '红狐：是豆豆。', '狸猫：不是我。', '猫头鹰：红狐和豆豆必有一人说假话。'],
      choices: ['豆豆', '红狐', '狸猫', '猫头鹰'],
      answer: '豆豆',
    },
  ];
  const item = pool[randInt(rng, 0, pool.length - 1)];
  const choices = shuffleWithRng(item.choices, rng);
  return { prompt: `${item.prompt}\n${item.clues.join(' ｜ ')}`, choices, answerIdx: choices.indexOf(item.answer) };
}

function buildPathTraceRound(rng: () => number, diff: number): any {
  const size = 4;
  let x = randInt(rng, 0, size - 1);
  let y = randInt(rng, 0, size - 1);
  const startX = x, startY = y;
  const dirs = [
    { sym: '↑', dx: 0, dy: -1 },
    { sym: '↓', dx: 0, dy: 1 },
    { sym: '←', dx: -1, dy: 0 },
    { sym: '→', dx: 1, dy: 0 },
  ];
  const stepCount = diff >= 5 ? 7 : diff >= 3 ? 6 : 5;
  const steps: string[] = [];
  for (let i = 0; i < stepCount; i++) {
    const valid = dirs.filter((d) => x + d.dx >= 0 && x + d.dx < size && y + d.dy >= 0 && y + d.dy < size);
    const pick = valid[randInt(rng, 0, valid.length - 1)];
    x += pick.dx;
    y += pick.dy;
    steps.push(pick.sym);
  }
  return { size, startIdx: startY * size + startX, endIdx: y * size + x, steps };
}

function buildQuickMathRound(rng: () => number, diff: number): any {
  let ans = 0;
  let expr = '';
  if (diff <= 2) {
    const op = randInt(rng, 0, 2);
    if (op === 0) {
      const a = randInt(rng, 14, 48), b = randInt(rng, 12, 39);
      ans = a + b; expr = `${a} + ${b} = ?`;
    } else if (op === 1) {
      const a = randInt(rng, 35, 85), b = randInt(rng, 12, a - 7);
      ans = a - b; expr = `${a} - ${b} = ?`;
    } else {
      const a = randInt(rng, 4, 12), b = randInt(rng, 3, 9);
      ans = a * b; expr = `${a} × ${b} = ?`;
    }
  } else {
    // Two-step mixed arithmetic for 9-12yo!
    const kind = randInt(rng, 0, 2);
    if (kind === 0) {
      const a = randInt(rng, 4, 9 + diff), b = randInt(rng, 3, 8), c = randInt(rng, 5, 25);
      ans = a * b + c; expr = `${a} × ${b} + ${c} = ?`;
    } else if (kind === 1) {
      const a = randInt(rng, 5, 11), b = randInt(rng, 4, 9), c = randInt(rng, 3, a * b - 5);
      ans = a * b - c; expr = `${a} × ${b} - ${c} = ?`;
    } else {
      const b = randInt(rng, 3, 9), q = randInt(rng, 4, 12), c = randInt(rng, 6, 24);
      const a = b * q;
      ans = q + c; expr = `${a} ÷ ${b} + ${c} = ?`;
    }
  }
  const set = new Set<number>([ans]);
  while (set.size < 4) set.add(Math.max(1, ans + randInt(rng, -8, 8)));
  const choices = shuffleWithRng(Array.from(set).map(String), rng);
  return { prompt: `账单混合速算：${expr}`, choices, answerIdx: choices.indexOf(String(ans)) };
}

function buildMakeTargetRound(rng: () => number, diff: number): any {
  const minV = 6 + diff * 3;
  const maxV = 18 + diff * 6;
  const a = randInt(rng, minV, maxV);
  const b = randInt(rng, minV, maxV);
  const target = a + b;
  const nums = [a, b];
  while (nums.length < 6) {
    const n = randInt(rng, Math.max(2, minV - 4), maxV + 8);
    if (!nums.includes(n) && !nums.some((x) => x + n === target)) nums.push(n);
    else if (nums.length >= 4 && !nums.includes(n)) nums.push(n);
  }
  return { target, cards: shuffleWithRng(nums, rng), selected: [] as number[] };
}

function buildBalanceScaleRound(rng: () => number, diff: number): any {
  const pieW = randInt(rng, 4, 12);
  const carrotW = randInt(rng, 3, 11);
  if (diff >= 4) {
    // 3-variable chained system for 10-12yo!
    const gemW = randInt(rng, 5, 15);
    const prompt = `天平①：2 个红薯派 = ${pieW * 2} 克\n天平②：1 个红薯派 + 1 根胡萝卜 = ${pieW + carrotW} 克\n天平③：1 根胡萝卜 + 1 颗蓝宝石 = ${carrotW + gemW} 克\n问：1 颗蓝宝石重几克？`;
    const set = new Set<number>([gemW]);
    while (set.size < 4) set.add(Math.max(1, gemW + randInt(rng, -4, 4)));
    const choices = shuffleWithRng(Array.from(set).map((n) => `${n} 克`), rng);
    return { prompt, choices, answerIdx: choices.indexOf(`${gemW} 克`) };
  }
  const prompt = `天平①：3 个红薯派 = ${pieW * 3} 克\n天平②：1 个红薯派 + 2 根胡萝卜 = ${pieW + carrotW * 2} 克\n问：1 根胡萝卜重几克？`;
  const set = new Set<number>([carrotW]);
  while (set.size < 4) set.add(Math.max(1, carrotW + randInt(rng, -3, 4)));
  const choices = shuffleWithRng(Array.from(set).map((n) => `${n} 克`), rng);
  return { prompt, choices, answerIdx: choices.indexOf(`${carrotW} 克`) };
}

function buildNumberSortRound(rng: () => number, count: number, diff: number): any {
  const set = new Set<number>();
  const upper = diff >= 3 ? 99 : 40;
  while (set.size < count) set.add(randInt(rng, 10, upper));
  const pool = shuffleWithRng(Array.from(set), rng);
  const sorted = [...pool].sort((a, b) => a - b);
  return { cards: pool, sorted, nextIdx: 0 };
}

function buildMissingOpRound(rng: () => number, diff: number): any {
  const ops = diff >= 3 ? ['+', '-', '×', '÷'] : ['+', '-', '×'];
  const op = ops[randInt(rng, 0, ops.length - 1)];
  let a = 0, b = 0, res = 0;
  if (op === '+') {
    a = randInt(rng, 12, 38); b = randInt(rng, 7, 29); res = a + b;
  } else if (op === '-') {
    a = randInt(rng, 25, 65); b = randInt(rng, 6, a - 5); res = a - b;
  } else if (op === '×') {
    a = randInt(rng, 4, 12); b = randInt(rng, 3, 9); res = a * b;
  } else {
    b = randInt(rng, 3, 9); res = randInt(rng, 4, 12); a = b * res;
  }
  return { prompt: `金库算式：${a}  [ ? ]  ${b}  =  ${res}`, choices: ops, answerIdx: ops.indexOf(op) };
}

function buildStroopRound(rng: () => number): any {
  const palette = [
    { name: '红色', hex: '#E04646' },
    { name: '蓝色', hex: '#3B82D6' },
    { name: '绿色', hex: '#3FA85E' },
    { name: '黄色', hex: '#E6A817' },
  ];
  const wordIdx = randInt(rng, 0, 3);
  let colorIdx = randInt(rng, 0, 3);
  if (colorIdx === wordIdx) colorIdx = (colorIdx + 1) % 4;
  return {
    wordText: palette[wordIdx].name,
    inkName: palette[colorIdx].name,
    inkHex: palette[colorIdx].hex,
    choices: palette.map((p) => p.name),
    choiceHexes: palette.map((p) => p.hex),
    answerIdx: colorIdx,
  };
}

function buildOddCategoryRound(rng: () => number): any {
  const sets = [
    { group: '哺乳动物', same: ['小熊布朗', '斗牛犬老板', '红狐魔术师'], odd: '鹦鹉主持人' },
    { group: '质数编号', same: ['11 号卷宗', '13 号卷宗', '17 号卷宗'], odd: '15 号卷宗' },
    { group: '光学工具', same: ['放大镜', '天文望远镜', '显微镜'], odd: '指南针' },
    { group: '太阳系行星', same: ['火星', '木星', '土星'], odd: '月球' },
    { group: '侦探取证', same: ['指纹粉', '证物袋', '强光手电'], odd: '草莓果酱' },
    { group: '四边形', same: ['正方形', '长方形', '平行四边形'], odd: '三角形' },
  ];
  const s = sets[randInt(rng, 0, sets.length - 1)];
  const choices = shuffleWithRng([...s.same, s.odd], rng);
  return { prompt: '用 8-12 岁科学/逻辑常识找出唯一不同类的一项：', choices, answerIdx: choices.indexOf(s.odd), group: s.group };
}

function buildSafeDialRound(rng: () => number, diff: number): any {
  const steps = diff >= 4 ? 12 : 8;
  const current = randInt(rng, 0, steps - 1);
  let target = randInt(rng, 0, steps - 1);
  if (target === current) target = (target + 3) % steps;
  return { current, target, steps };
}

function recomputeWireLit(cells: WireCell[]): boolean {
  for (const c of cells) c.lit = false;
  if (!getWirePorts(cells[0].kind, cells[0].rot).includes(3)) return false;
  const q: number[] = [0];
  cells[0].lit = true;
  const dirs = [
    { d: 0, opp: 2, dx: 0, dy: -1 },
    { d: 1, opp: 3, dx: 1, dy: 0 },
    { d: 2, opp: 0, dx: 0, dy: 1 },
    { d: 3, opp: 1, dx: -1, dy: 0 },
  ];
  while (q.length > 0) {
    const idx = q.shift()!;
    const cx = idx % 3, cy = Math.floor(idx / 3);
    const ports = getWirePorts(cells[idx].kind, cells[idx].rot);
    for (const dir of dirs) {
      if (!ports.includes(dir.d)) continue;
      const nx = cx + dir.dx, ny = cy + dir.dy;
      if (nx < 0 || nx >= 3 || ny < 0 || ny >= 3) continue;
      const nIdx = ny * 3 + nx;
      if (cells[nIdx].lit) continue;
      if (getWirePorts(cells[nIdx].kind, cells[nIdx].rot).includes(dir.opp)) {
        cells[nIdx].lit = true;
        q.push(nIdx);
      }
    }
  }
  return cells[8].lit && getWirePorts(cells[8].kind, cells[8].rot).includes(1);
}

// ============================================================
// Factory: Create any of the 30 Puzzles at Difficulty Lv.1..Lv.6
// ============================================================
export function createPuzzle(type: PuzzleType, seed: number, difficulty = 1): PuzzleInstance {
  const diff = Math.max(1, Math.min(6, Math.round(difficulty)));
  const meta = getPuzzleMeta(type);
  const rng = makeRng(seed, meta.index * 13 + diff * 7);
  if (isExtendedPuzzleType(type)) {
    return createExtendedPuzzle(type, seed, diff, rng);
  }
  // Tighten timer slightly at higher difficulties (while staying fair for larger mazes)
  const scaledTime =
    meta.timeLimitSec === 0
      ? 0
      : type === 'maze'
        ? 75 + (diff >= 5 ? 20 : diff >= 3 ? 10 : 0)
        : Math.max(18, meta.timeLimitSec - (diff - 1) * 2);

  const base: PuzzleInstance = {
    type,
    meta,
    difficulty: diff,
    seed,
    status: 'playing',
    failReason: '',
    timeLeft: scaledTime,
    timeLimit: scaledTime,
    mistakes: 0,
    maxMistakes: meta.maxMistakes,
    round: 1,
    totalRounds: 1,
    phase: 'play',
    phaseTimer: 0,
    data: {},
  };

  switch (type) {
    case 'maze': {
      // 8-12yo progressive procedural labyrinths: Lv1-2=13x11, Lv3-4=15x11, Lv5-6=17x13!
      const [w, h] = diff >= 5 ? [17, 13] : diff >= 3 ? [15, 11] : [13, 11];
      base.data = generateProceduralMaze(w, h, rng);
      break;
    }
    case 'spot_odd':
      base.totalRounds = diff >= 4 ? 4 : 3;
      base.data = buildSpotOddRound(rng, diff);
      break;
    case 'shadow_match':
      base.totalRounds = diff >= 4 ? 4 : 3;
      base.data = buildShadowMatchRound(rng, diff);
      break;
    case 'count_clues':
      base.totalRounds = diff >= 4 ? 4 : 3;
      base.data = buildCountCluesRound(rng, diff);
      break;
    case 'whack_thief': {
      const thiefIdx = randInt(rng, 0, 8);
      let decoyIdx = randInt(rng, 0, 8);
      if (decoyIdx === thiefIdx) decoyIdx = (thiefIdx + 2) % 9;
      base.data = {
        hits: 0,
        targetHits: 5 + Math.floor(diff / 2),
        thiefIdx,
        decoyIdx,
        spawnInterval: Math.max(0.85, 1.35 - (diff - 1) * 0.09),
        spawnTimer: 1.2,
      };
      break;
    }
    case 'memory_match': {
      const deck = shuffleWithRng([...ALL_ICONS, ...ALL_ICONS], rng).map((icon, i) => ({ id: i, icon, matched: false }));
      const maxTurns = diff >= 5 ? 11 : diff >= 3 ? 13 : 14;
      base.maxMistakes = maxTurns;
      base.data = { cards: deck, flipped: [] as number[], turns: 0, maxTurns };
      break;
    }
    case 'simon_says':
      base.totalRounds = 3;
      base.phase = 'memorize';
      base.phaseTimer = Math.max(2.0, 3.0 - (diff - 1) * 0.15);
      base.data = buildSimonRound(rng, diff >= 4 ? 5 : 4);
      break;
    case 'flash_grid': {
      const size = diff >= 3 ? 4 : 3;
      base.totalRounds = 3;
      base.phase = 'memorize';
      base.phaseTimer = Math.max(2.0, 2.8 - (diff - 1) * 0.12);
      base.data = buildFlashGridRound(rng, size, diff >= 3 ? 4 : 3);
      break;
    }
    case 'missing_item':
      base.totalRounds = diff >= 4 ? 4 : 3;
      base.phase = 'memorize';
      base.phaseTimer = Math.max(2.0, 3.0 - (diff - 1) * 0.18);
      base.data = buildMissingItemRound(rng);
      break;
    case 'order_recall':
      base.totalRounds = diff >= 4 ? 3 : 2;
      base.phase = 'memorize';
      base.phaseTimer = Math.max(2.0, 3.0 - (diff - 1) * 0.18);
      base.data = buildOrderRecallRound(rng);
      break;
    case 'code_lock': {
      const len = diff >= 5 ? 5 : 4;
      const maxAttempts = diff >= 5 ? 8 : 6;
      base.maxMistakes = maxAttempts;
      const secret = shuffleWithRng([1, 2, 3, 4, 5, 6, 7, 8, 9], rng).slice(0, len);
      base.data = { len, secret, input: [] as number[], history: [] as { guess: number[]; bulls: number; cows: number }[], maxAttempts };
      break;
    }
    case 'mini_sudoku': {
      const perm = shuffleWithRng([0, 1, 2, 3], rng);
      const solved = [
        perm[0], perm[1], perm[2], perm[3],
        perm[2], perm[3], perm[0], perm[1],
        perm[1], perm[0], perm[3], perm[2],
        perm[3], perm[2], perm[1], perm[0],
      ];
      const blankCount = diff >= 5 ? 10 : diff >= 3 ? 8 : 6;
      const blanks = shuffleWithRng(Array.from({ length: 16 }, (_, i) => i), rng).slice(0, blankCount);
      const blankSet = new Set(blanks);
      base.data = {
        solved,
        grid: solved.map((v, i) => (blankSet.has(i) ? -1 : v)),
        fixed: solved.map((_, i) => !blankSet.has(i)),
        selectedIcon: 0,
      };
      break;
    }
    case 'timeline_sort': {
      const events = [
        '① 案发前 20 分钟：真凶提前踩点并关闭监控/布设暗手',
        '② 案发整点：趁灯光切换或人群分散时实施调包',
        '③ 案发后 5 分钟：慌忙撤离并在现场遗落关键微小物证',
        '④ 案发后 12 分钟：伪造不在场证明并回到众人视线内',
      ];
      let pool = shuffleWithRng([0, 1, 2, 3], rng);
      if (pool.every((v, i) => v === i)) pool = [2, 0, 3, 1];
      base.data = { events, pool, picked: [] as number[], attempts: 0, maxAttempts: 3 };
      break;
    }
    case 'pattern_seq':
      base.totalRounds = diff >= 4 ? 4 : 3;
      base.data = buildPatternSeqRound(rng, diff, 0);
      break;
    case 'truth_liar':
      base.totalRounds = diff >= 4 ? 3 : 2;
      base.data = buildTruthLiarRound(rng);
      break;
    case 'lights_out': {
      const grid = Array(9).fill(true);
      const clickCount = diff >= 5 ? 5 : diff >= 3 ? 4 : 3;
      const clicks = shuffleWithRng([0, 1, 2, 3, 4, 5, 6, 7, 8], rng).slice(0, clickCount);
      for (const idx of clicks) {
        const cx = idx % 3, cy = Math.floor(idx / 3);
        for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = cx + dx, ny = cy + dy;
          if (nx >= 0 && nx < 3 && ny >= 0 && ny < 3) grid[ny * 3 + nx] = !grid[ny * 3 + nx];
        }
      }
      base.data = { grid, moves: 0, maxMoves: 14, solutionClicks: clicks };
      break;
    }
    case 'wire_circuit': {
      const templates: { kind: WireKind; solvedRot: number }[][] = [
        [
          { kind: 'straight', solvedRot: 0 }, { kind: 'straight', solvedRot: 0 }, { kind: 'corner', solvedRot: 1 },
          { kind: 'corner', solvedRot: 0 }, { kind: 'straight', solvedRot: 1 }, { kind: 'straight', solvedRot: 1 },
          { kind: 'straight', solvedRot: 0 }, { kind: 'corner', solvedRot: 3 }, { kind: 'corner', solvedRot: 3 },
        ],
        [
          { kind: 'corner', solvedRot: 1 }, { kind: 'straight', solvedRot: 0 }, { kind: 'corner', solvedRot: 2 },
          { kind: 'straight', solvedRot: 1 }, { kind: 'corner', solvedRot: 0 }, { kind: 'straight', solvedRot: 1 },
          { kind: 'corner', solvedRot: 3 }, { kind: 'straight', solvedRot: 0 }, { kind: 'straight', solvedRot: 0 },
        ],
      ];
      const tpl = templates[randInt(rng, 0, templates.length - 1)];
      const cells: WireCell[] = tpl.map((c) => ({
        kind: c.kind,
        rot: (c.solvedRot + randInt(rng, 1, 3)) % 4,
        lit: false,
      }));
      if (recomputeWireLit(cells)) {
        cells[0].rot = (cells[0].rot + 1) % 4;
        recomputeWireLit(cells);
      }
      base.data = { cells, solvedRots: tpl.map((t) => t.solvedRot), moves: 0, maxMoves: 28 };
      break;
    }
    case 'slide_puzzle': {
      const tiles = [1, 2, 3, 4, 5, 6, 7, 8, 0];
      let zero = 8, prev = -1;
      const shuffleSteps = diff >= 5 ? 16 : diff >= 3 ? 12 : 9;
      const reverseMoves: number[] = [];
      for (let k = 0; k < shuffleSteps; k++) {
        const zx = zero % 3, zy = Math.floor(zero / 3);
        const neigh: number[] = [];
        for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
          const nx = zx + dx, ny = zy + dy;
          if (nx >= 0 && nx < 3 && ny >= 0 && ny < 3) {
            const ni = ny * 3 + nx;
            if (ni !== prev) neigh.push(ni);
          }
        }
        const pick = neigh[randInt(rng, 0, neigh.length - 1)];
        [tiles[zero], tiles[pick]] = [tiles[pick], tiles[zero]];
        reverseMoves.push(zero);
        prev = zero;
        zero = pick;
      }
      base.data = { tiles, moves: 0, maxMoves: 45, solutionHint: [...reverseMoves].reverse() };
      break;
    }
    case 'mirror_sym': {
      const left = Array(16).fill(false);
      const count = diff >= 5 ? 8 : diff >= 3 ? 7 : 6;
      const picks = shuffleWithRng(Array.from({ length: 16 }, (_, i) => i), rng).slice(0, count);
      for (const p of picks) left[p] = true;
      base.data = { size: 4, left, right: Array(16).fill(false) };
      break;
    }
    case 'path_trace':
      base.totalRounds = diff >= 4 ? 4 : 3;
      base.data = buildPathTraceRound(rng, diff);
      break;
    case 'quick_math':
      base.totalRounds = diff >= 4 ? 6 : 5;
      base.data = buildQuickMathRound(rng, diff);
      break;
    case 'make_target':
      base.totalRounds = diff >= 4 ? 4 : 3;
      base.data = buildMakeTargetRound(rng, diff);
      break;
    case 'balance_scale':
      base.totalRounds = 3;
      base.data = buildBalanceScaleRound(rng, diff);
      break;
    case 'number_sort':
      base.totalRounds = 2;
      base.data = buildNumberSortRound(rng, diff >= 3 ? 8 : 6, diff);
      break;
    case 'missing_op':
      base.totalRounds = diff >= 4 ? 5 : 4;
      base.data = buildMissingOpRound(rng, diff);
      break;
    case 'color_stroop':
      base.totalRounds = diff >= 4 ? 6 : 5;
      base.data = buildStroopRound(rng);
      break;
    case 'odd_category':
      base.totalRounds = diff >= 4 ? 5 : 4;
      base.data = buildOddCategoryRound(rng);
      break;
    case 'pair_match': {
      const pairs = [
        { left: '放大镜', right: '比对微小物证与纤维' },
        { left: '案件笔记本', right: '交叉核对全员时间线' },
        { left: '强光手电', right: '照亮暗道与门缝机关' },
        { left: '警笛哨', right: '呼叫汪汪警官封锁现场' },
      ];
      base.data = {
        leftList: shuffleWithRng(pairs.map((p, i) => ({ id: i, text: p.left, matched: false })), rng),
        rightList: shuffleWithRng(pairs.map((p, i) => ({ id: i, text: p.right, matched: false })), rng),
        selectedLeft: -1,
      };
      break;
    }
    case 'fart_timing': {
      const halfZone = Math.max(0.07, 0.12 - (diff - 1) * 0.01);
      base.data = {
        pos: 0.1,
        dir: 1,
        speed: 0.82 + (diff - 1) * 0.1,
        zoneStart: 0.5 - halfZone,
        zoneEnd: 0.5 + halfZone,
        hits: 0,
        targetHits: diff >= 4 ? 4 : 3,
      };
      break;
    }
    case 'safe_dial':
      base.totalRounds = diff >= 4 ? 4 : 3;
      base.data = buildSafeDialRound(rng, diff);
      break;
  }

  return base;
}

export function tickPuzzle(p: PuzzleInstance, dt: number): { needsRender: boolean; timedOut: boolean } {
  if (p.status !== 'playing') return { needsRender: false, timedOut: false };
  let needsRender = false;

  if (p.phase === 'memorize') {
    p.phaseTimer = Math.max(0, p.phaseTimer - dt);
    if (p.phaseTimer <= 0) {
      p.phase = 'play';
      needsRender = true;
    }
  }

  if (p.timeLimit > 0 && p.phase === 'play') {
    p.timeLeft = Math.max(0, p.timeLeft - dt);
    if (p.timeLeft <= 0) {
      p.status = 'lost';
      p.failReason = `「${p.meta.title} (Lv.${p.difficulty})」倒计时归零，挑战失败！`;
      return { needsRender: true, timedOut: true };
    }
  }

  if (p.type === 'whack_thief') {
    p.data.spawnTimer -= dt;
    if (p.data.spawnTimer <= 0) {
      const rng = makeRng(p.seed, Math.floor((p.timeLimit - p.timeLeft) * 100) + p.data.hits * 17 + 9);
      const nextT = randInt(rng, 0, 8);
      let nextD = randInt(rng, 0, 8);
      if (nextD === nextT) nextD = (nextT + 3) % 9;
      p.data.thiefIdx = nextT;
      p.data.decoyIdx = nextD;
      p.data.spawnTimer = p.data.spawnInterval || 1.1;
      needsRender = true;
    }
  }

  if (p.type === 'fart_timing') {
    p.data.pos += p.data.dir * p.data.speed * dt;
    if (p.data.pos >= 1) { p.data.pos = 1; p.data.dir = -1; }
    else if (p.data.pos <= 0) { p.data.pos = 0; p.data.dir = 1; }
  }

  return { needsRender, timedOut: false };
}

function recordMistake(p: PuzzleInstance, penalty: number, msg: string): PuzzleStepResult {
  p.mistakes += 1;
  if (p.mistakes >= p.maxMistakes) {
    p.status = 'lost';
    p.failReason = `「${p.meta.title}」失误达到上限（${p.mistakes}/${p.maxMistakes}），挑战失败！`;
    return { ok: false, scoreDelta: -penalty, message: p.failReason, changed: true };
  }
  return { ok: false, scoreDelta: -penalty, message: `${msg}（扣 ${penalty} 分，失误 ${p.mistakes}/${p.maxMistakes}）`, changed: true };
}

function advanceRoundOrWin(
  p: PuzzleInstance,
  bonus: number,
  nextBuilder: (rng: () => number) => any,
  nextPhase: 'memorize' | 'play' = 'play'
): PuzzleStepResult {
  if (p.round >= p.totalRounds) {
    p.status = 'won';
    const timeBonus = p.timeLimit > 0 ? Math.min(20, Math.round((p.timeLeft / p.timeLimit) * 20)) : 10;
    return { ok: true, scoreDelta: bonus + timeBonus, message: `太棒了！「${p.meta.title}」全部通关（含速度奖励 +${timeBonus} 分）！`, changed: true };
  }
  p.round += 1;
  p.phase = nextPhase;
  p.phaseTimer = nextPhase === 'memorize' ? 2.5 : 0;
  const rng = makeRng(p.seed, p.meta.index * 31 + p.round * 97 + p.difficulty * 11);
  p.data = nextBuilder(rng);
  return { ok: true, scoreDelta: bonus, message: `答对啦！进入第 ${p.round}/${p.totalRounds} 轮！`, changed: true };
}

export function applyPuzzleAction(p: PuzzleInstance, action: PuzzleAction): PuzzleStepResult {
  if (p.status !== 'playing') return { ok: false, scoreDelta: 0, message: '本局已结束', changed: false };
  if (action.kind === 'ready' && p.phase === 'memorize') {
    p.phase = 'play';
    p.phaseTimer = 0;
    return { ok: true, scoreDelta: 0, message: '记忆完毕，请作答！', changed: true };
  }
  if (p.phase === 'memorize') return { ok: false, scoreDelta: 0, message: '请先记住图案，或点「记住了，开始」', changed: false };
  if (isExtendedPuzzleType(p.type)) {
    return applyExtendedPuzzleAction(p, action, advanceRoundOrWin, recordMistake);
  }

  switch (p.type) {
    case 'maze': {
      if (action.kind === 'reset') {
        p.data.px = p.data.startX; p.data.py = p.data.startY;
        p.data.gateOpen = false; p.data.collected = [];
        return { ok: true, scoreDelta: 0, message: '迷宫已复位！', changed: true };
      }
      const nx = p.data.px + (action.dx || 0);
      const ny = p.data.py + (action.dy || 0);
      const grid: string[] = p.data.grid;
      if (ny < 0 || ny >= grid.length || nx < 0 || nx >= grid[0].length) return { ok: false, scoreDelta: 0, message: '撞到边界！', changed: false };
      const cell = grid[ny][nx];
      if (cell === '#') return { ok: false, scoreDelta: 0, message: '前面是砖墙，绕路走！', changed: false };
      if (cell === 'D' && !p.data.gateOpen) return { ok: false, scoreDelta: 0, message: '铁门紧锁！先找到黄色开关踩亮！', changed: false };
      p.data.px = nx; p.data.py = ny;
      const key = `${nx},${ny}`;
      if (cell === 'B' && !p.data.gateOpen) {
        p.data.gateOpen = true;
        return { ok: true, scoreDelta: 15, message: '踩亮开关！铁门已解锁，快去抓捕！', changed: true };
      }
      if ((cell === 'P' || cell === 'M') && !p.data.collected.includes(key)) {
        p.data.collected.push(key);
        return { ok: true, scoreDelta: 5, message: cell === 'P' ? '收集到红薯派 +5 分！' : '收集到金色皇冠 +5 分！', changed: true };
      }
      if (cell === 'G') {
        p.status = 'won';
        const timeBonus = Math.min(20, Math.round((p.timeLeft / Math.max(1, p.timeLimit)) * 20));
        return { ok: true, scoreDelta: 30 + timeBonus, message: `呼噜宝穿过 ${p.data.cols}×${p.data.rows} 迷宫成功抓获目标（时间奖励 +${timeBonus} 分）！`, changed: true };
      }
      return { ok: true, scoreDelta: 0, message: '继续追捕！', changed: true };
    }

    case 'spot_odd':
      return (action.index ?? -1) === p.data.oddIndex
        ? advanceRoundOrWin(p, 10, (rng) => buildSpotOddRound(rng, p.difficulty))
        : recordMistake(p, 10, `不是这个哦！提示：差异是「${p.data.variantLabel || '细微变化'}」，再仔细比对！`);

    case 'shadow_match':
    case 'count_clues':
    case 'missing_item':
    case 'pattern_seq':
    case 'truth_liar':
    case 'quick_math':
    case 'balance_scale':
    case 'missing_op':
    case 'color_stroop':
    case 'odd_category': {
      if ((action.index ?? -1) === p.data.answerIdx) {
        const nextBuilders: Record<string, (rng: () => number) => any> = {
          shadow_match: (r) => buildShadowMatchRound(r, p.difficulty),
          count_clues: (r) => buildCountCluesRound(r, p.difficulty),
          missing_item: (r) => buildMissingItemRound(r),
          pattern_seq: (r) => buildPatternSeqRound(r, p.difficulty, p.round),
          truth_liar: (r) => buildTruthLiarRound(r),
          quick_math: (r) => buildQuickMathRound(r, p.difficulty),
          balance_scale: (r) => buildBalanceScaleRound(r, p.difficulty),
          missing_op: (r) => buildMissingOpRound(r, p.difficulty),
          color_stroop: (r) => buildStroopRound(r),
          odd_category: (r) => buildOddCategoryRound(r),
        };
        return advanceRoundOrWin(p, 10, nextBuilders[p.type], p.type === 'missing_item' ? 'memorize' : 'play');
      }
      return recordMistake(p, 10, '选错啦，再仔细思考！');
    }

    case 'whack_thief': {
      const idx = action.index ?? -1;
      if (idx === p.data.thiefIdx) {
        p.data.hits += 1;
        if (p.data.hits >= p.data.targetHits) {
          p.status = 'won';
          return { ok: true, scoreDelta: 25, message: '快手出击！目标被当场按住！', changed: true };
        }
        p.data.spawnTimer = 0;
        tickPuzzle(p, 0.01);
        return { ok: true, scoreDelta: 8, message: `抓中怪盗 U（${p.data.hits}/${p.data.targetHits}）！`, changed: true };
      }
      if (idx === p.data.decoyIdx) return recordMistake(p, 10, '误点到自己伙伴小熊布朗啦！');
      return { ok: false, scoreDelta: 0, message: '空窗口，盯紧怪盗 U！', changed: false };
    }

    case 'memory_match': {
      const idx = action.index ?? -1;
      const card = p.data.cards[idx];
      if (p.data.flipped.length === 2) p.data.flipped = [];
      if (!card || card.matched || p.data.flipped.includes(idx)) return { ok: false, scoreDelta: 0, message: '已翻开或已配对', changed: false };
      p.data.flipped.push(idx);
      if (p.data.flipped.length < 2) return { ok: true, scoreDelta: 0, message: '请翻开第二张证物卡', changed: true };
      p.data.turns += 1;
      const [a, b] = p.data.flipped;
      if (p.data.cards[a].icon === p.data.cards[b].icon) {
        p.data.cards[a].matched = true;
        p.data.cards[b].matched = true;
        p.data.flipped = [];
        if (p.data.cards.every((c: any) => c.matched)) {
          p.status = 'won';
          return { ok: true, scoreDelta: 25, message: '6 组证物卡全部配对成功！', changed: true };
        }
        return { ok: true, scoreDelta: 6, message: '配对成功！', changed: true };
      }
      p.mistakes = p.data.turns;
      if (p.data.turns >= p.data.maxTurns) {
        p.status = 'lost';
        p.failReason = `翻牌次数用完（${p.data.maxTurns} 次），挑战失败！`;
        return { ok: false, scoreDelta: -5, message: p.failReason, changed: true };
      }
      return { ok: false, scoreDelta: -3, message: `图案不匹配（剩 ${p.data.maxTurns - p.data.turns} 回合）`, changed: true };
    }

    case 'simon_says': {
      const idx = action.index ?? -1;
      if (idx === p.data.sequence[p.data.input.length]) {
        p.data.input.push(idx);
        if (p.data.input.length === p.data.sequence.length) {
          return advanceRoundOrWin(p, 12, (rng) => buildSimonRound(rng, (p.difficulty >= 4 ? 5 : 4) + p.round), 'memorize');
        }
        return { ok: true, scoreDelta: 2, message: `警铃暗号正确 (${p.data.input.length}/${p.data.sequence.length})`, changed: true };
      }
      p.data.input = [];
      return recordMistake(p, 10, '警铃顺序按错了，重新按这一轮！');
    }

    case 'flash_grid': {
      const idx = action.index ?? -1;
      if (p.data.picked.includes(idx)) return { ok: false, scoreDelta: 0, message: '这格已经点过啦', changed: false };
      if (p.data.targets.includes(idx)) {
        p.data.picked.push(idx);
        if (p.data.picked.length === p.data.targets.length) {
          return advanceRoundOrWin(p, 12, (rng) => buildFlashGridRound(rng, p.data.size, (p.difficulty >= 3 ? 4 : 3) + p.round), 'memorize');
        }
        return { ok: true, scoreDelta: 3, message: `找对脚印 (${p.data.picked.length}/${p.data.targets.length})！`, changed: true };
      }
      return recordMistake(p, 10, '这格没有脚印！');
    }

    case 'order_recall': {
      const idx = action.index ?? -1;
      const chosen = p.data.choices[idx];
      if (chosen === p.data.sequence[p.data.picked.length]) {
        p.data.picked.push(chosen);
        if (p.data.picked.length === p.data.sequence.length) {
          return advanceRoundOrWin(p, 12, (rng) => buildOrderRecallRound(rng), 'memorize');
        }
        return { ok: true, scoreDelta: 3, message: `顺序正确 (${p.data.picked.length}/4)！`, changed: true };
      }
      p.data.picked = [];
      return recordMistake(p, 10, '先后顺序不对，重新按顺序点！');
    }

    case 'code_lock': {
      const len: number = p.data.len || 4;
      if (action.kind === 'clear') { p.data.input = []; return { ok: true, scoreDelta: 0, message: '已清空', changed: true }; }
      if (action.kind === 'digit') {
        const d = action.value ?? 0;
        if (p.data.input.includes(d) || p.data.input.length >= len) return { ok: false, scoreDelta: 0, message: `请输入 ${len} 位不重复数字`, changed: false };
        p.data.input.push(d);
        return { ok: true, scoreDelta: 0, message: `已输入 ${p.data.input.join('')}`, changed: true };
      }
      if (action.kind === 'submit') {
        if (p.data.input.length !== len) return { ok: false, scoreDelta: 0, message: `请先输入完整 ${len} 位数字`, changed: false };
        const guess = [...p.data.input];
        p.data.input = [];
        let bulls = 0, cows = 0;
        for (let i = 0; i < len; i++) {
          if (guess[i] === p.data.secret[i]) bulls++;
          else if (p.data.secret.includes(guess[i])) cows++;
        }
        p.data.history.push({ guess, bulls, cows });
        if (bulls === len) {
          p.status = 'won';
          return { ok: true, scoreDelta: 30, message: `咔哒！${len} 位密码 ${guess.join('')} 解锁成功！`, changed: true };
        }
        p.mistakes = p.data.history.length;
        if (p.data.history.length >= p.data.maxAttempts) {
          p.status = 'lost';
          p.failReason = `密码锁 ${p.data.maxAttempts} 次机会用完（密码为 ${p.data.secret.join('')}），挑战失败！`;
          return { ok: false, scoreDelta: -10, message: p.failReason, changed: true };
        }
        return { ok: false, scoreDelta: -5, message: `${guess.join('')} → ●${bulls} ○${cows}（剩 ${p.data.maxAttempts - p.data.history.length} 次）`, changed: true };
      }
      return { ok: false, scoreDelta: 0, message: '无效操作', changed: false };
    }

    case 'mini_sudoku': {
      if (action.kind === 'select_icon') { p.data.selectedIcon = action.value ?? 0; return { ok: true, scoreDelta: 0, message: `已选 ${ICON_NAMES[ALL_ICONS[p.data.selectedIcon]]}`, changed: true }; }
      const idx = action.index ?? -1;
      if (p.data.fixed[idx]) return { ok: false, scoreDelta: 0, message: '固定证物不能修改', changed: false };
      if (p.data.solved[idx] === p.data.selectedIcon) {
        p.data.grid[idx] = p.data.selectedIcon;
        if (p.data.grid.every((v: number) => v !== -1)) {
          p.status = 'won';
          return { ok: true, scoreDelta: 30, message: '4×4 证物数独全部填对！', changed: true };
        }
        return { ok: true, scoreDelta: 4, message: '填入正确！', changed: true };
      }
      return recordMistake(p, 10, '这一格填这个图标会和同行/同列冲突！');
    }

    case 'timeline_sort': {
      if (action.kind === 'tap') {
        const idx = action.index ?? -1;
        const pos = p.data.picked.indexOf(idx);
        if (pos >= 0) p.data.picked.splice(pos, 1);
        else p.data.picked.push(idx);
        return { ok: true, scoreDelta: 0, message: `已排好 ${p.data.picked.length}/4 步`, changed: true };
      }
      if (action.kind === 'submit') {
        if (p.data.picked.length !== 4) return { ok: false, scoreDelta: 0, message: '请先排满 4 步！', changed: false };
        p.data.attempts += 1;
        if (p.data.picked.every((v: number, i: number) => v === i)) {
          p.status = 'won';
          return { ok: true, scoreDelta: 30, message: '案发时间线严丝合缝，完全还原！', changed: true };
        }
        p.data.picked = [];
        return recordMistake(p, 10, '时间先后顺序不对，已重置排序！');
      }
      return { ok: false, scoreDelta: 0, message: '无效操作', changed: false };
    }

    case 'lights_out': {
      const idx = action.index ?? -1;
      const cx = idx % 3, cy = Math.floor(idx / 3);
      for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx, ny = cy + dy;
        if (nx >= 0 && nx < 3 && ny >= 0 && ny < 3) p.data.grid[ny * 3 + nx] = !p.data.grid[ny * 3 + nx];
      }
      p.data.moves += 1;
      if (p.data.grid.every(Boolean)) {
        p.status = 'won';
        return { ok: true, scoreDelta: 30, message: `仅用 ${p.data.moves} 步点亮全部 9 盏安全灯！`, changed: true };
      }
      if (p.data.moves >= p.data.maxMoves) {
        p.status = 'lost';
        p.failReason = `超过 ${p.data.maxMoves} 步未全亮，保险柜锁定！`;
        return { ok: false, scoreDelta: -10, message: p.failReason, changed: true };
      }
      return { ok: true, scoreDelta: 0, message: `已操作 ${p.data.moves}/${p.data.maxMoves} 步`, changed: true };
    }

    case 'wire_circuit': {
      const idx = action.index ?? -1;
      p.data.cells[idx].rot = (p.data.cells[idx].rot + 1) % 4;
      p.data.moves += 1;
      if (recomputeWireLit(p.data.cells)) {
        p.status = 'won';
        return { ok: true, scoreDelta: 30, message: `激光电网在 ${p.data.moves} 步内接通！`, changed: true };
      }
      if (p.data.moves >= p.data.maxMoves) {
        p.status = 'lost';
        p.failReason = `电网校准超过 ${p.data.maxMoves} 步，挑战失败！`;
        return { ok: false, scoreDelta: -10, message: p.failReason, changed: true };
      }
      return { ok: true, scoreDelta: 0, message: `已旋转 ${p.data.moves}/${p.data.maxMoves} 步`, changed: true };
    }

    case 'slide_puzzle': {
      const idx = action.index ?? -1;
      const zero = p.data.tiles.indexOf(0);
      if (Math.abs((idx % 3) - (zero % 3)) + Math.abs(Math.floor(idx / 3) - Math.floor(zero / 3)) !== 1) {
        return { ok: false, scoreDelta: 0, message: '只能推动空格相邻滑块！', changed: false };
      }
      [p.data.tiles[idx], p.data.tiles[zero]] = [p.data.tiles[zero], p.data.tiles[idx]];
      p.data.moves += 1;
      if (p.data.tiles.every((v: number, i: number) => v === [1, 2, 3, 4, 5, 6, 7, 8, 0][i])) {
        p.status = 'won';
        return { ok: true, scoreDelta: 30, message: `仅用 ${p.data.moves} 步复原华容道！`, changed: true };
      }
      if (p.data.moves >= p.data.maxMoves) {
        p.status = 'lost';
        p.failReason = `超过 ${p.data.maxMoves} 步未复原华容道！`;
        return { ok: false, scoreDelta: -10, message: p.failReason, changed: true };
      }
      return { ok: true, scoreDelta: 0, message: `已移动 ${p.data.moves}/${p.data.maxMoves} 步`, changed: true };
    }

    case 'mirror_sym': {
      const idx = action.index ?? -1;
      const row = Math.floor(idx / 4), col = idx % 4;
      if (p.data.left[row * 4 + (3 - col)]) {
        if (!p.data.right[idx]) {
          p.data.right[idx] = true;
          const allDone = p.data.left.every((v: boolean, i: number) => p.data.right[Math.floor(i / 4) * 4 + (3 - (i % 4))] === v);
          if (allDone) {
            p.status = 'won';
            return { ok: true, scoreDelta: 30, message: '徽章镜面对称修复完成！', changed: true };
          }
          return { ok: true, scoreDelta: 4, message: '对称位置正确！', changed: true };
        }
        return { ok: false, scoreDelta: 0, message: '这格已点亮', changed: false };
      }
      return recordMistake(p, 10, '这格与左侧不对称！');
    }

    case 'path_trace':
      return (action.index ?? -1) === p.data.endIdx
        ? advanceRoundOrWin(p, 12, (rng) => buildPathTraceRound(rng, p.difficulty))
        : recordMistake(p, 10, '终点算偏了，从起点重新按箭头推演！');

    case 'make_target': {
      const idx = action.index ?? -1;
      const sel: number[] = p.data.selected;
      const pos = sel.indexOf(idx);
      if (pos >= 0) { sel.splice(pos, 1); return { ok: true, scoreDelta: 0, message: '已取消选择', changed: true }; }
      sel.push(idx);
      if (sel.length < 2) return { ok: true, scoreDelta: 0, message: '再选 1 张数字卡凑出目标值', changed: true };
      const sum = p.data.cards[sel[0]] + p.data.cards[sel[1]];
      p.data.selected = [];
      return sum === p.data.target
        ? advanceRoundOrWin(p, 12, (rng) => buildMakeTargetRound(rng, p.difficulty))
        : recordMistake(p, 10, `相加等于 ${sum}，不是目标 ${p.data.target}！`);
    }

    case 'number_sort': {
      const idx = action.index ?? -1;
      const expected = p.data.sorted[p.data.nextIdx];
      if (p.data.cards[idx] === expected) {
        p.data.nextIdx += 1;
        if (p.data.nextIdx >= p.data.sorted.length) {
          return advanceRoundOrWin(p, 12, (rng) => buildNumberSortRound(rng, 8, p.difficulty));
        }
        return { ok: true, scoreDelta: 3, message: `归档成功 (${p.data.nextIdx}/${p.data.sorted.length})！`, changed: true };
      }
      return recordMistake(p, 10, `现在应该点最小数字 ${expected}！`);
    }

    case 'pair_match': {
      if (action.kind === 'left') {
        const idx = action.index ?? -1;
        if (p.data.leftList[idx]?.matched) return { ok: false, scoreDelta: 0, message: '该道具已配对', changed: false };
        p.data.selectedLeft = idx;
        return { ok: true, scoreDelta: 0, message: `已选「${p.data.leftList[idx].text}」，点右侧对应功能`, changed: true };
      }
      if (action.kind === 'right') {
        const rIdx = action.index ?? -1;
        if (p.data.selectedLeft < 0) return { ok: false, scoreDelta: 0, message: '请先点左侧道具！', changed: false };
        const lItem = p.data.leftList[p.data.selectedLeft];
        const rItem = p.data.rightList[rIdx];
        if (rItem.matched) return { ok: false, scoreDelta: 0, message: '已配对', changed: false };
        p.data.selectedLeft = -1;
        if (lItem.id === rItem.id) {
          lItem.matched = true; rItem.matched = true;
          if (p.data.leftList.every((x: any) => x.matched)) {
            p.status = 'won';
            return { ok: true, scoreDelta: 25, message: '全部 4 组侦探道具配对完成！', changed: true };
          }
          return { ok: true, scoreDelta: 6, message: `配对成功：${lItem.text}`, changed: true };
        }
        return recordMistake(p, 10, `「${lItem.text}」和「${rItem.text}」不匹配！`);
      }
      return { ok: false, scoreDelta: 0, message: '无效操作', changed: false };
    }

    case 'fart_timing':
      if (action.kind === 'fire') {
        if (p.data.pos >= p.data.zoneStart && p.data.pos <= p.data.zoneEnd) {
          p.data.hits += 1;
          if (p.data.hits >= p.data.targetHits) {
            p.status = 'won';
            return { ok: true, scoreDelta: 30, message: '呼噜——绝技连击命中！目标被彻底熏晕！', changed: true };
          }
          p.data.speed = Math.min(1.5, p.data.speed + 0.15);
          return { ok: true, scoreDelta: 8, message: `完美呼噜命中！（${p.data.hits}/${p.data.targetHits}）`, changed: true };
        }
        return recordMistake(p, 10, '时机偏了！等指针进绿色完美区再放！');
      }
      return { ok: false, scoreDelta: 0, message: '无效操作', changed: false };

    case 'safe_dial':
      if (action.kind === 'turn') {
        const delta = action.value || 1;
        p.data.current = (p.data.current + delta + p.data.steps) % p.data.steps;
        return { ok: true, scoreDelta: 0, message: `当前刻度：${p.data.current + 1} 号位`, changed: true };
      }
      if (action.kind === 'lock') {
        return p.data.current === p.data.target
          ? advanceRoundOrWin(p, 12, (rng) => buildSafeDialRound(rng, p.difficulty))
          : recordMistake(p, 10, `当前 ${p.data.current + 1} 号位，目标是 ${p.data.target + 1} 号位！`);
      }
      return { ok: false, scoreDelta: 0, message: '无效操作', changed: false };
  }
}
