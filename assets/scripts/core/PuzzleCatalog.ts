// 30-Game Children's Brain-Training Puzzle Engine for 《呼噜宝侦探》
// Pure TypeScript (zero Cocos dependency) — runs identically in Cocos Creator 3.8.3 & Node E2E tests.

export type PuzzleCategory =
  | 'observation'
  | 'memory'
  | 'logic'
  | 'spatial'
  | 'math'
  | 'reaction';

export type PuzzleType =
  // 1. 观察与专注力 (5)
  | 'maze'
  | 'spot_odd'
  | 'shadow_match'
  | 'count_clues'
  | 'whack_thief'
  // 2. 记忆力训练 (5)
  | 'memory_match'
  | 'simon_says'
  | 'flash_grid'
  | 'missing_item'
  | 'order_recall'
  // 3. 逻辑与推理 (5)
  | 'code_lock'
  | 'mini_sudoku'
  | 'timeline_sort'
  | 'pattern_seq'
  | 'truth_liar'
  // 4. 空间与机关 (5)
  | 'lights_out'
  | 'wire_circuit'
  | 'slide_puzzle'
  | 'mirror_sym'
  | 'path_trace'
  // 5. 数学与速算 (5)
  | 'quick_math'
  | 'make_target'
  | 'balance_scale'
  | 'number_sort'
  | 'missing_op'
  // 6. 分类与趣味反应 (5)
  | 'color_stroop'
  | 'odd_category'
  | 'pair_match'
  | 'fart_timing'
  | 'safe_dial';

export interface PuzzleMeta {
  type: PuzzleType;
  index: number; // 1..30
  title: string;
  category: PuzzleCategory;
  categoryLabel: string;
  timeLimitSec: number; // 0 = move/attempt limited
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

export const PUZZLE_CATALOG: PuzzleMeta[] = [
  // 1. 观察与专注力
  { type: 'maze', index: 1, title: '迷宫追捕怪盗', category: 'observation', categoryLabel: '观察专注', timeLimitSec: 65, maxMistakes: 99, ipFlavor: '呼噜宝穿过面包屋暗道追捕怪盗 U', howToPlay: '踩亮开关打开铁门，限时追上怪盗 U！' },
  { type: 'spot_odd', index: 2, title: '放大镜找不同', category: 'observation', categoryLabel: '观察专注', timeLimitSec: 35, maxMistakes: 3, ipFlavor: '呼噜宝举起放大镜排查伪造证物', howToPlay: '在 4×4 图标阵中找出唯一不同的伪造证物（共 3 轮）！' },
  { type: 'shadow_match', index: 3, title: '月光黑影配对', category: 'observation', categoryLabel: '观察专注', timeLimitSec: 35, maxMistakes: 3, ipFlavor: '怪盗 U 在月光下留下了神秘剪影', howToPlay: '观察上方黑色轮廓，选出完全匹配的证物（共 3 轮）！' },
  { type: 'count_clues', index: 4, title: '快眼数证物', category: 'observation', categoryLabel: '观察专注', timeLimitSec: 30, maxMistakes: 3, ipFlavor: '帮小熊布朗快速清点案发现场证物', howToPlay: '数出画板中指定证物的准确个数（共 3 轮）！' },
  { type: 'whack_thief', index: 5, title: '快手抓怪盗 U', category: 'observation', categoryLabel: '观察专注', timeLimitSec: 28, maxMistakes: 3, ipFlavor: '怪盗 U 在商业街窗户间到处乱窜', howToPlay: '只点冒出来的怪盗 U（抓满 5 次过关），误点伙伴会扣分！' },

  // 2. 记忆力训练
  { type: 'memory_match', index: 6, title: '证物翻牌记忆', category: 'memory', categoryLabel: '超级记忆', timeLimitSec: 0, maxMistakes: 14, ipFlavor: '整理呼噜宝事务所的 12 张证物档案卡', howToPlay: '翻开两张相同矢量图标配对，14 回合内配齐 6 组！' },
  { type: 'simon_says', index: 7, title: '警铃暗号记忆', category: 'memory', categoryLabel: '超级记忆', timeLimitSec: 45, maxMistakes: 3, ipFlavor: '汪汪警官发来紧急彩色警铃暗号', howToPlay: '记住彩色警铃亮起顺序，按原顺序点击复现（共 3 轮）！' },
  { type: 'flash_grid', index: 8, title: '深夜脚印闪现', category: 'memory', categoryLabel: '超级记忆', timeLimitSec: 45, maxMistakes: 3, ipFlavor: '怪盗 U 的夜光脚印只停留 3 秒', howToPlay: '记住亮起的脚印位置，消失后全部点出来（共 3 轮）！' },
  { type: 'missing_item', index: 9, title: '失窃证物记忆', category: 'memory', categoryLabel: '超级记忆', timeLimitSec: 40, maxMistakes: 3, ipFlavor: '怪盗 U 施放烟雾偷走了桌上一件证物', howToPlay: '记住桌上的证物，烟雾散去后指出被偷走的那件（共 3 轮）！' },
  { type: 'order_recall', index: 10, title: '证物顺序回放', category: 'memory', categoryLabel: '超级记忆', timeLimitSec: 45, maxMistakes: 3, ipFlavor: '按案发先后还原小熊布朗记下的证物顺序', howToPlay: '记住 4 件证物出现的顺序，隐藏后按顺序依次点出（共 2 轮）！' },

  // 3. 逻辑与推理
  { type: 'code_lock', index: 11, title: '4位数字密码锁', category: 'logic', categoryLabel: '逻辑推理', timeLimitSec: 0, maxMistakes: 6, ipFlavor: '破解怪盗 U 留在金库门上的数字密码锁', howToPlay: '6 次内猜出 4 位不重复密码：●位置数字全对，○数字对位置错！' },
  { type: 'mini_sudoku', index: 12, title: '4×4 证物数独', category: 'logic', categoryLabel: '逻辑推理', timeLimitSec: 90, maxMistakes: 4, ipFlavor: '呼噜宝用数独规律补全残缺的证物表', howToPlay: '选下方证物填入空格，使每行、每列、每 2×2 宫格 4 种不重复！' },
  { type: 'timeline_sort', index: 13, title: '案发时间线还原', category: 'logic', categoryLabel: '逻辑推理', timeLimitSec: 0, maxMistakes: 3, ipFlavor: '理清怪盗 U 潜入与调包的先后顺序', howToPlay: '按时间先后顺序点击排列 4 张案发事件卡（3 次提交机会）！' },
  { type: 'pattern_seq', index: 14, title: '预告函规律破译', category: 'logic', categoryLabel: '逻辑推理', timeLimitSec: 45, maxMistakes: 3, ipFlavor: '破译怪盗 U 预告函上的加密数列与图形规律', howToPlay: '找出序列规律，选出问号处的正确答案（共 3 轮）！' },
  { type: 'truth_liar', index: 15, title: '谁在说谎推理', category: 'logic', categoryLabel: '逻辑推理', timeLimitSec: 60, maxMistakes: 2, ipFlavor: '四位目击者中有人说了假话，呼噜宝来拆穿', howToPlay: '根据真假话条件推理，找出真正的答案（共 2 轮）！' },

  // 4. 空间与机关
  { type: 'lights_out', index: 16, title: '保险柜电灯机关', category: 'spatial', categoryLabel: '空间机关', timeLimitSec: 0, maxMistakes: 12, ipFlavor: '破解胡萝卜金库的 3×3 联动灯控锁', howToPlay: '点击一格会翻转十字相邻灯泡，12 步内全部点亮！' },
  { type: 'wire_circuit', index: 17, title: '激光电网校准', category: 'spatial', categoryLabel: '空间机关', timeLimitSec: 0, maxMistakes: 22, ipFlavor: '接通警报电网，把怪盗 U 困在展厅里', howToPlay: '点击旋转电线，22 步内从左上电源连通到右下警铃！' },
  { type: 'slide_puzzle', index: 18, title: '密室滑块华容道', category: 'spatial', categoryLabel: '空间机关', timeLimitSec: 75, maxMistakes: 40, ipFlavor: '推动地板机关砖块打开秘密通道', howToPlay: '点击空格旁的数字滑块移动，还原 1~8 顺序解锁！' },
  { type: 'mirror_sym', index: 19, title: '徽章镜面对称', category: 'spatial', categoryLabel: '空间机关', timeLimitSec: 60, maxMistakes: 5, ipFlavor: '修复被撕成两半的侦探徽章图案', howToPlay: '看左侧图案，在右侧画板点击补全左右镜面对称的另一半！' },
  { type: 'path_trace', index: 20, title: '箭头路线追踪', category: 'spatial', categoryLabel: '空间机关', timeLimitSec: 45, maxMistakes: 3, ipFlavor: '沿着怪盗 U 留下的方向暗号推算藏宝点', howToPlay: '从呼噜宝起点按上方箭头依次移动，点出最终落脚格（共 3 轮）！' },

  // 5. 数学与速算
  { type: 'quick_math', index: 21, title: '面包屋红薯派速算', category: 'math', categoryLabel: '趣味数学', timeLimitSec: 35, maxMistakes: 3, ipFlavor: '帮面包屋老板核对失窃红薯派账目', howToPlay: '限时算对 5 道趣味加减乘算式，算错会扣分！' },
  { type: 'make_target', index: 22, title: '凑数破解保险箱', category: 'math', categoryLabel: '趣味数学', timeLimitSec: 45, maxMistakes: 3, ipFlavor: '把证物筹码凑成密码数字打开暗格', howToPlay: '从 6 张数字卡中选出 2 张，使其相加等于目标密码（共 3 轮）！' },
  { type: 'balance_scale', index: 23, title: '红薯派天平推理', category: 'math', categoryLabel: '趣味数学', timeLimitSec: 60, maxMistakes: 3, ipFlavor: '用天平称出金库宝石与红薯派的重量', howToPlay: '根据天平等式算出未知证物的重量（共 3 轮）！' },
  { type: 'number_sort', index: 24, title: '极速线索编号', category: 'math', categoryLabel: '趣味数学', timeLimitSec: 28, maxMistakes: 3, ipFlavor: '把散落一地的档案编号从小到大快速归档', howToPlay: '按从小到大顺序飞快点击所有数字卡（共 2 轮）！' },
  { type: 'missing_op', index: 25, title: '算式符号机关', category: 'math', categoryLabel: '趣味数学', timeLimitSec: 40, maxMistakes: 3, ipFlavor: '补全金库门上被刮掉的运算符号', howToPlay: '选出能让等式成立的运算符号 + / - / ×（共 4 轮）！' },

  // 6. 分类与趣味反应
  { type: 'color_stroop', index: 26, title: '彩虹文字陷阱', category: 'reaction', categoryLabel: '分类反应', timeLimitSec: 30, maxMistakes: 3, ipFlavor: '怪盗 U 用变色墨水制造视觉干扰', howToPlay: '别被字面骗了！选出汉字实际涂着的「字体颜色」（共 5 轮）！' },
  { type: 'odd_category', index: 27, title: '证物分类排除', category: 'reaction', categoryLabel: '分类反应', timeLimitSec: 40, maxMistakes: 3, ipFlavor: '帮呼噜宝筛出混在案卷里的无关物品', howToPlay: '从 4 张卡片中找出唯一不属于同一类的项（共 4 轮）！' },
  { type: 'pair_match', index: 28, title: '侦探道具连连看', category: 'reaction', categoryLabel: '分类反应', timeLimitSec: 45, maxMistakes: 3, ipFlavor: '为呼噜宝和小熊布朗配齐办案装备', howToPlay: '先点左侧道具，再点右侧对应功能，配齐 4 组过关！' },
  { type: 'fart_timing', index: 29, title: '噗噗绝技抓拍', category: 'reaction', categoryLabel: '分类反应', timeLimitSec: 30, maxMistakes: 3, ipFlavor: '呼噜宝招牌「噗噗」绝技！看准时机熏晕怪盗 U', howToPlay: '等蓄力指针滑进绿色完美区时按下「噗噗释放」，命中 3 次过关！' },
  { type: 'safe_dial', index: 30, title: '齿轮转盘校准', category: 'reaction', categoryLabel: '分类反应', timeLimitSec: 40, maxMistakes: 3, ipFlavor: '把博物馆防盗转盘拧到正确刻度锁定怪盗 U', howToPlay: '用左转/右转按钮把指针拨到绿色目标刻度并锁定（共 3 轮）！' },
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

// ============================================================
// Seeded PRNG (Mulberry32)
// ============================================================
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

// ============================================================
// Shared Icon & Wire helpers
// ============================================================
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
  rot: number; // 0, 1, 2, 3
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

// 3 curated 11x9 mazes (guaranteed BFS solvable S->B then B->D->G)
const MAZE_TEMPLATES: string[][] = [
  [
    '###########',
    '#S..#.P...#',
    '#.#.#.#.#.#',
    '#.#B#...#.#',
    '#.#.###.#D#',
    '#..M..#...#',
    '#.###.###.#',
    '#P......G.#',
    '###########',
  ],
  [
    '###########',
    '#S..#..P..#',
    '#.#.###.#.#',
    '#.#..B..#.#',
    '#.###.#.#D#',
    '#M..#.#...#',
    '#.#.#.###.#',
    '#P....#G..#',
    '###########',
  ],
  [
    '###########',
    '#S...#..P.#',
    '#.###.#.#.#',
    '#...B...#.#',
    '#.#.###.#D#',
    '#.#..M#...#',
    '#.##.##.#.#',
    '#P......G.#',
    '###########',
  ],
];

// ============================================================
// Unified Puzzle Instance State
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
  seed: number;
  status: 'playing' | 'won' | 'lost';
  failReason: string;
  timeLeft: number; // seconds, 0 if untimed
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
// Per-game round builders (for multi-round puzzles)
// ============================================================
function buildSpotOddRound(rng: () => number): any {
  const icons = shuffleWithRng(ALL_ICONS, rng);
  const baseIcon = icons[0];
  const oddIcon = icons[1];
  const oddIndex = randInt(rng, 0, 15);
  const cells = Array.from({ length: 16 }, (_, i) => ({
    icon: i === oddIndex ? oddIcon : baseIcon,
    odd: i === oddIndex,
  }));
  return { baseIcon, oddIcon, oddIndex, cells };
}

function buildShadowMatchRound(rng: () => number): any {
  const choices = shuffleWithRng(ALL_ICONS, rng).slice(0, 4);
  const answerIdx = randInt(rng, 0, 3);
  const rotDeg = [0, 90, 180, 270][randInt(rng, 0, 3)];
  return { targetIcon: choices[answerIdx], rotDeg, choices, answerIdx };
}

function buildCountCluesRound(rng: () => number): any {
  const icons = shuffleWithRng(ALL_ICONS, rng).slice(0, 4);
  const targetIcon = icons[0];
  const targetCount = randInt(rng, 3, 7);
  const items: { icon: ClueIconId; x: number; y: number }[] = [];
  // 4x3 grid of jittered slots so zero overlap
  const slots = shuffleWithRng(
    Array.from({ length: 12 }, (_, i) => ({ col: i % 4, row: Math.floor(i / 4) })),
    rng
  );
  for (let i = 0; i < 12; i++) {
    const ic = i < targetCount ? targetIcon : icons[1 + (i % 3)];
    const s = slots[i];
    items.push({
      icon: ic,
      x: -180 + s.col * 120 + randInt(rng, -14, 14),
      y: 78 - s.row * 78 + randInt(rng, -10, 10),
    });
  }
  const opts = new Set<number>([targetCount]);
  while (opts.size < 4) {
    const c = Math.max(1, Math.min(10, targetCount + randInt(rng, -3, 3)));
    opts.add(c);
  }
  const options = shuffleWithRng(Array.from(opts), rng);
  return { targetIcon, targetCount, items, options, answerIdx: options.indexOf(targetCount) };
}

function buildSimonRound(rng: () => number, len: number): any {
  const sequence = Array.from({ length: len }, () => randInt(rng, 0, 3));
  return { sequence, input: [] as number[], showIdx: 0 };
}

function buildFlashGridRound(rng: () => number, count: number): any {
  const size = 3;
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

function buildPatternSeqRound(rng: () => number, roundIdx: number): any {
  const kind = (roundIdx + randInt(rng, 0, 2)) % 3;
  let seq: string[] = [];
  let ans = '';
  let distractors: string[] = [];
  if (kind === 0) {
    // Arithmetic progression
    const start = randInt(rng, 2, 12);
    const step = randInt(rng, 2, 6);
    seq = [0, 1, 2, 3].map((k) => String(start + k * step));
    const v = start + 4 * step;
    ans = String(v);
    distractors = [String(v + 1), String(v - step + 1), String(v + step)];
  } else if (kind === 1) {
    // Doubling or +1, +2, +3, +4
    const start = randInt(rng, 1, 5);
    const a = [start, start + 1, start + 3, start + 6];
    seq = a.map(String);
    const v = start + 10;
    ans = String(v);
    distractors = [String(v - 1), String(v + 2), String(v + 4)];
  } else {
    // Alternating A B A B ?
    const a = randInt(rng, 2, 9);
    const b = a + randInt(rng, 2, 5);
    seq = [String(a), String(b), String(a), String(b)];
    ans = String(a);
    distractors = [String(b), String(a + 1), String(b + 1)];
  }
  const choices = shuffleWithRng(Array.from(new Set([ans, ...distractors])).slice(0, 4), rng);
  while (choices.length < 4) choices.push(String(Number(ans) + choices.length + 3));
  return { prompt: `规律数列：${seq.join(' , ')} , [ ? ]`, choices, answerIdx: choices.indexOf(ans), answerText: ans };
}

function buildTruthLiarRound(rng: () => number): any {
  const pool = [
    {
      prompt: '只有 1 人说真话！谁拿走了红薯派？',
      clues: [
        '呼噜宝：不是面包屋老板拿的。',
        '小熊布朗：是怪盗 U 拿的。',
        '汪汪警官：小熊布朗在说假话。',
        '怪盗 U：是汪汪警官拿的。',
      ],
      choices: ['面包屋老板', '怪盗 U', '汪汪警官', '小熊布朗'],
      answer: '面包屋老板',
    },
    {
      prompt: '只有 1 人说假话！密室钥匙藏在哪？',
      clues: [
        '呼噜宝：钥匙不在花盆里。',
        '小熊布朗：钥匙在书柜后。',
        '汪汪警官：钥匙不在面包炉旁。',
        '怪盗 U：钥匙不在书柜后。',
      ],
      choices: ['书柜后', '花盆里', '面包炉旁', '窗台上'],
      answer: '书柜后',
    },
    {
      prompt: '三人都说真话！谁跑得最快？',
      clues: [
        '小熊布朗比面包屋老板跑得快。',
        '呼噜宝比小熊布朗跑得快。',
        '怪盗 U 比呼噜宝还快一步。',
      ],
      choices: ['怪盗 U', '呼噜宝', '小熊布朗', '面包屋老板'],
      answer: '怪盗 U',
    },
    {
      prompt: '只有 1 个盒子写的是真话！宝石在哪？',
      clues: [
        '红盒：宝石在红盒里。',
        '蓝盒：宝石不在蓝盒里。',
        '黄盒：宝石不在红盒里。',
      ],
      choices: ['蓝盒', '红盒', '黄盒', '绿盒'],
      answer: '蓝盒',
    },
  ];
  const item = pool[randInt(rng, 0, pool.length - 1)];
  const choices = shuffleWithRng(item.choices, rng);
  return {
    prompt: `${item.prompt}\n${item.clues.join(' ｜ ')}`,
    choices,
    answerIdx: choices.indexOf(item.answer),
  };
}

function buildPathTraceRound(rng: () => number): any {
  const size = 4;
  let x = randInt(rng, 0, size - 1);
  let y = randInt(rng, 0, size - 1);
  const startX = x;
  const startY = y;
  const dirs: { sym: string; dx: number; dy: number }[] = [
    { sym: '↑', dx: 0, dy: -1 },
    { sym: '↓', dx: 0, dy: 1 },
    { sym: '←', dx: -1, dy: 0 },
    { sym: '→', dx: 1, dy: 0 },
  ];
  const steps: string[] = [];
  for (let i = 0; i < 4; i++) {
    const valid = dirs.filter((d) => x + d.dx >= 0 && x + d.dx < size && y + d.dy >= 0 && y + d.dy < size);
    const pick = valid[randInt(rng, 0, valid.length - 1)];
    x += pick.dx;
    y += pick.dy;
    steps.push(pick.sym);
  }
  return { size, startIdx: startY * size + startX, endIdx: y * size + x, steps };
}

function buildQuickMathRound(rng: () => number): any {
  const opIdx = randInt(rng, 0, 2);
  let a = 0;
  let b = 0;
  let ans = 0;
  let expr = '';
  if (opIdx === 0) {
    a = randInt(rng, 6, 25);
    b = randInt(rng, 4, 20);
    ans = a + b;
    expr = `${a} + ${b} = ?`;
  } else if (opIdx === 1) {
    a = randInt(rng, 15, 35);
    b = randInt(rng, 4, a - 2);
    ans = a - b;
    expr = `${a} - ${b} = ?`;
  } else {
    a = randInt(rng, 2, 9);
    b = randInt(rng, 2, 9);
    ans = a * b;
    expr = `${a} × ${b} = ?`;
  }
  const set = new Set<number>([ans]);
  while (set.size < 4) {
    const c = Math.max(1, ans + randInt(rng, -6, 6));
    set.add(c);
  }
  const choices = shuffleWithRng(Array.from(set).map(String), rng);
  return { prompt: `红薯派账单速算：${expr}`, choices, answerIdx: choices.indexOf(String(ans)) };
}

function buildMakeTargetRound(rng: () => number): any {
  const a = randInt(rng, 3, 12);
  const b = randInt(rng, 4, 14);
  const target = a + b;
  const nums = [a, b];
  while (nums.length < 6) {
    const n = randInt(rng, 1, 18);
    if (!nums.includes(n) && !nums.some((x) => x + n === target)) {
      nums.push(n);
    } else if (nums.length >= 4 && !nums.includes(n)) {
      nums.push(n);
    }
  }
  const cards = shuffleWithRng(nums, rng);
  return { target, cards, selected: [] as number[] };
}

function buildBalanceScaleRound(rng: () => number): any {
  const pieW = randInt(rng, 3, 8);
  const carrotW = randInt(rng, 2, 7);
  const prompt = `天平①：2 个红薯派 = ${pieW * 2} 克\n天平②：1 个红薯派 + 1 根胡萝卜 = ${pieW + carrotW} 克\n问：1 根胡萝卜重几克？`;
  const set = new Set<number>([carrotW]);
  while (set.size < 4) set.add(Math.max(1, carrotW + randInt(rng, -3, 4)));
  const choices = shuffleWithRng(Array.from(set).map((n) => `${n} 克`), rng);
  return { prompt, choices, answerIdx: choices.indexOf(`${carrotW} 克`) };
}

function buildNumberSortRound(rng: () => number, count: number): any {
  const pool = shuffleWithRng([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], rng).slice(0, count);
  const sorted = [...pool].sort((a, b) => a - b);
  return { cards: pool, sorted, nextIdx: 0 };
}

function buildMissingOpRound(rng: () => number): any {
  const op = ['+', '-', '×'][randInt(rng, 0, 2)];
  let a = 0;
  let b = 0;
  let res = 0;
  if (op === '+') {
    a = randInt(rng, 3, 15);
    b = randInt(rng, 2, 12);
    // avoid a+b === a*b (2+2)
    if (a === 2 && b === 2) a = 5;
    res = a + b;
  } else if (op === '-') {
    a = randInt(rng, 8, 22);
    b = randInt(rng, 2, a - 1);
    res = a - b;
  } else {
    a = randInt(rng, 3, 9);
    b = randInt(rng, 2, 8);
    res = a * b;
  }
  const choices = ['+', '-', '×'];
  return { prompt: `金库算式：${a}  [ ? ]  ${b}  =  ${res}`, choices, answerIdx: choices.indexOf(op) };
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
    { group: '点心食物', same: ['红薯派', '胡萝卜蛋糕', '奶油面包'], odd: '放大镜' },
    { group: '侦探工具', same: ['放大镜', '案情笔记本', '手电筒'], odd: '草莓果酱' },
    { group: '交通工具', same: ['巡逻警车', '侦探自行车', '蒸汽小火车'], odd: '蓝丝带' },
    { group: '四季天气', same: ['晴天太阳', '绵绵细雨', '冬日雪花'], odd: '密码锁' },
    { group: '动物伙伴', same: ['小熊布朗', '汪汪警官', '面包屋斗牛犬'], odd: '怪盗礼帽' },
    { group: '文具用品', same: ['铅笔', '橡皮擦', '尺子'], odd: '红薯派' },
  ];
  const s = sets[randInt(rng, 0, sets.length - 1)];
  const choices = shuffleWithRng([...s.same, s.odd], rng);
  return { prompt: '找出唯一不属于同一类的项：', choices, answerIdx: choices.indexOf(s.odd), group: s.group };
}

function buildSafeDialRound(rng: () => number): any {
  const current = randInt(rng, 0, 7);
  let target = randInt(rng, 0, 7);
  if (target === current) target = (target + 3) % 8;
  return { current, target, steps: 8 };
}

// ============================================================
// Wire Circuit BFS Connectivity
// ============================================================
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
    const cx = idx % 3;
    const cy = Math.floor(idx / 3);
    const ports = getWirePorts(cells[idx].kind, cells[idx].rot);
    for (const dir of dirs) {
      if (!ports.includes(dir.d)) continue;
      const nx = cx + dir.dx;
      const ny = cy + dir.dy;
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
// Factory: Create any of the 30 Puzzles
// ============================================================
export function createPuzzle(type: PuzzleType, seed: number): PuzzleInstance {
  const meta = getPuzzleMeta(type);
  const rng = makeRng(seed, meta.index);
  const base: PuzzleInstance = {
    type,
    meta,
    seed,
    status: 'playing',
    failReason: '',
    timeLeft: meta.timeLimitSec,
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
      const tpl = MAZE_TEMPLATES[randInt(rng, 0, MAZE_TEMPLATES.length - 1)];
      const grid = tpl.map((r) => r.split(''));
      let px = 1, py = 1, gx = 8, gy = 7, bx = 3, by = 3, dx = 9, dy = 4;
      const empties: { x: number; y: number }[] = [];
      for (let y = 0; y < grid.length; y++) {
        for (let x = 0; x < grid[y].length; x++) {
          const ch = grid[y][x];
          if (ch === 'S') { px = x; py = y; }
          else if (ch === 'G') { gx = x; gy = y; }
          else if (ch === 'B') { bx = x; by = y; }
          else if (ch === 'D') { dx = x; dy = y; }
          else if (ch === 'P' || ch === 'M') { grid[y][x] = '.'; empties.push({ x, y }); }
          else if (ch === '.') { empties.push({ x, y }); }
        }
      }
      const picks = shuffleWithRng(empties, rng).slice(0, 3);
      if (picks[0]) grid[picks[0].y][picks[0].x] = 'P';
      if (picks[1]) grid[picks[1].y][picks[1].x] = 'P';
      if (picks[2]) grid[picks[2].y][picks[2].x] = 'M';
      base.data = {
        grid: grid.map((r) => r.join('')),
        px, py, startX: px, startY: py, gx, gy, bx, by, dx, dy,
        gateOpen: false,
        collected: [] as string[],
      };
      break;
    }

    case 'spot_odd': {
      base.totalRounds = 3;
      base.data = buildSpotOddRound(rng);
      break;
    }

    case 'shadow_match': {
      base.totalRounds = 3;
      base.data = buildShadowMatchRound(rng);
      break;
    }

    case 'count_clues': {
      base.totalRounds = 3;
      base.data = buildCountCluesRound(rng);
      break;
    }

    case 'whack_thief': {
      const thiefIdx = randInt(rng, 0, 8);
      let decoyIdx = randInt(rng, 0, 8);
      if (decoyIdx === thiefIdx) decoyIdx = (thiefIdx + 2) % 9;
      base.data = {
        hits: 0,
        targetHits: 5,
        thiefIdx,
        decoyIdx,
        spawnTimer: 1.35,
      };
      break;
    }

    case 'memory_match': {
      const deck = shuffleWithRng([...ALL_ICONS, ...ALL_ICONS], rng).map((icon, i) => ({
        id: i, icon, matched: false,
      }));
      base.data = { cards: deck, flipped: [] as number[], turns: 0, maxTurns: 14 };
      break;
    }

    case 'simon_says': {
      base.totalRounds = 3;
      base.phase = 'memorize';
      base.phaseTimer = 2.8;
      base.data = buildSimonRound(rng, 3);
      break;
    }

    case 'flash_grid': {
      base.totalRounds = 3;
      base.phase = 'memorize';
      base.phaseTimer = 2.8;
      base.data = buildFlashGridRound(rng, 3);
      break;
    }

    case 'missing_item': {
      base.totalRounds = 3;
      base.phase = 'memorize';
      base.phaseTimer = 3.0;
      base.data = buildMissingItemRound(rng);
      break;
    }

    case 'order_recall': {
      base.totalRounds = 2;
      base.phase = 'memorize';
      base.phaseTimer = 3.0;
      base.data = buildOrderRecallRound(rng);
      break;
    }

    case 'code_lock': {
      const secret = shuffleWithRng([1, 2, 3, 4, 5, 6, 7, 8, 9], rng).slice(0, 4);
      base.data = { secret, input: [] as number[], history: [] as { guess: number[]; bulls: number; cows: number }[], maxAttempts: 6 };
      break;
    }

    case 'mini_sudoku': {
      // Valid 4x4 Latin + 2x2 subgrid solution (0..3 -> 4 icons)
      const perm = shuffleWithRng([0, 1, 2, 3], rng);
      const solved = [
        perm[0], perm[1], perm[2], perm[3],
        perm[2], perm[3], perm[0], perm[1],
        perm[1], perm[0], perm[3], perm[2],
        perm[3], perm[2], perm[1], perm[0],
      ];
      // Leave 6 blanks (guaranteed unique & kid-friendly)
      const blanks = shuffleWithRng([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], rng).slice(0, 6);
      const blankSet = new Set(blanks);
      const grid = solved.map((v, i) => (blankSet.has(i) ? -1 : v));
      const fixed = solved.map((_, i) => !blankSet.has(i));
      base.data = { solved, grid, fixed, selectedIcon: 0 };
      break;
    }

    case 'timeline_sort': {
      const events = [
        '① 18:40 怪盗 U 提前把假预告函塞进报箱',
        '② 19:00 趁众人围观停电，溜进红薯派展柜',
        '③ 19:08 扯断蓝丝带并打翻墙角面粉袋',
        '④ 19:15 带着红薯派从通风井逃向屋顶',
      ];
      const order = [0, 1, 2, 3];
      let pool = shuffleWithRng(order, rng);
      if (pool.every((v, i) => v === i)) pool = [2, 0, 3, 1];
      base.data = { events, pool, picked: [] as number[], attempts: 0, maxAttempts: 3 };
      break;
    }

    case 'pattern_seq': {
      base.totalRounds = 3;
      base.data = buildPatternSeqRound(rng, 0);
      break;
    }

    case 'truth_liar': {
      base.totalRounds = 2;
      base.data = buildTruthLiarRound(rng);
      break;
    }

    case 'lights_out': {
      const grid = Array(9).fill(true);
      const clicks = shuffleWithRng([0, 1, 2, 3, 4, 5, 6, 7, 8], rng).slice(0, 3);
      for (const idx of clicks) {
        const cx = idx % 3, cy = Math.floor(idx / 3);
        for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = cx + dx, ny = cy + dy;
          if (nx >= 0 && nx < 3 && ny >= 0 && ny < 3) grid[ny * 3 + nx] = !grid[ny * 3 + nx];
        }
      }
      base.data = { grid, moves: 0, maxMoves: 12, solutionClicks: clicks };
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
      base.data = { cells, solvedRots: tpl.map((t) => t.solvedRot), moves: 0, maxMoves: 22 };
      break;
    }

    case 'slide_puzzle': {
      // Solved: [1,2,3,4,5,6,7,8,0] — reverse-walk 8 valid steps so 100% solvable & kid-friendly!
      const tiles = [1, 2, 3, 4, 5, 6, 7, 8, 0];
      let zero = 8;
      let prev = -1;
      const reverseMoves: number[] = [];
      for (let k = 0; k < 8; k++) {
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
      base.data = { tiles, moves: 0, maxMoves: 40, solutionHint: [...reverseMoves].reverse() };
      break;
    }

    case 'mirror_sym': {
      // 4x4 left pattern (5 lit cells), player must mirror on right 4x4
      const left = Array(16).fill(false);
      const picks = shuffleWithRng(Array.from({ length: 16 }, (_, i) => i), rng).slice(0, 5);
      for (const p of picks) left[p] = true;
      const right = Array(16).fill(false);
      base.data = { size: 4, left, right };
      break;
    }

    case 'path_trace': {
      base.totalRounds = 3;
      base.data = buildPathTraceRound(rng);
      break;
    }

    case 'quick_math': {
      base.totalRounds = 5;
      base.data = buildQuickMathRound(rng);
      break;
    }

    case 'make_target': {
      base.totalRounds = 3;
      base.data = buildMakeTargetRound(rng);
      break;
    }

    case 'balance_scale': {
      base.totalRounds = 3;
      base.data = buildBalanceScaleRound(rng);
      break;
    }

    case 'number_sort': {
      base.totalRounds = 2;
      base.data = buildNumberSortRound(rng, 6);
      break;
    }

    case 'missing_op': {
      base.totalRounds = 4;
      base.data = buildMissingOpRound(rng);
      break;
    }

    case 'color_stroop': {
      base.totalRounds = 5;
      base.data = buildStroopRound(rng);
      break;
    }

    case 'odd_category': {
      base.totalRounds = 4;
      base.data = buildOddCategoryRound(rng);
      break;
    }

    case 'pair_match': {
      const pairs = [
        { left: '放大镜', right: '查看微小物证' },
        { left: '笔记本', right: '记录证人证言' },
        { left: '手电筒', right: '照亮深夜暗道' },
        { left: '警笛哨', right: '呼叫汪汪警官' },
      ];
      const leftList = shuffleWithRng(pairs.map((p, i) => ({ id: i, text: p.left, matched: false })), rng);
      const rightList = shuffleWithRng(pairs.map((p, i) => ({ id: i, text: p.right, matched: false })), rng);
      base.data = { leftList, rightList, selectedLeft: -1 };
      break;
    }

    case 'fart_timing': {
      base.data = {
        pos: 0.1, // 0..1
        dir: 1,
        speed: 0.72,
        zoneStart: 0.38,
        zoneEnd: 0.62,
        hits: 0,
        targetHits: 3,
      };
      break;
    }

    case 'safe_dial': {
      base.totalRounds = 3;
      base.data = buildSafeDialRound(rng);
      break;
    }
  }

  return base;
}

// ============================================================
// Real-time Tick (Timer, Memorize Phase, Whack-a-Thief, Fart Needle)
// ============================================================
export function tickPuzzle(p: PuzzleInstance, dt: number): { needsRender: boolean; timedOut: boolean } {
  if (p.status !== 'playing') return { needsRender: false, timedOut: false };
  let needsRender = false;

  // 1. Memorize -> Play countdown
  if (p.phase === 'memorize') {
    p.phaseTimer = Math.max(0, p.phaseTimer - dt);
    if (p.phaseTimer <= 0) {
      p.phase = 'play';
      needsRender = true;
    }
  }

  // 2. Countdown timer (only counts down during active play)
  if (p.meta.timeLimitSec > 0 && p.phase === 'play') {
    p.timeLeft = Math.max(0, p.timeLeft - dt);
    if (p.timeLeft <= 0) {
      p.status = 'lost';
      p.failReason = `「${p.meta.title}」倒计时归零，挑战失败！`;
      return { needsRender: true, timedOut: true };
    }
  }

  // 3. Whack-a-Thief periodic respawn
  if (p.type === 'whack_thief') {
    p.data.spawnTimer -= dt;
    if (p.data.spawnTimer <= 0) {
      const rng = makeRng(p.seed, Math.floor((p.meta.timeLimitSec - p.timeLeft) * 100) + p.data.hits * 17 + 9);
      const nextT = randInt(rng, 0, 8);
      let nextD = randInt(rng, 0, 8);
      if (nextD === nextT) nextD = (nextT + 3) % 9;
      p.data.thiefIdx = nextT;
      p.data.decoyIdx = nextD;
      p.data.spawnTimer = 1.35;
      needsRender = true;
    }
  }

  // 4. Fart-timing needle oscillation (rendered smoothly without full scene rebuild)
  if (p.type === 'fart_timing') {
    p.data.pos += p.data.dir * p.data.speed * dt;
    if (p.data.pos >= 1) {
      p.data.pos = 1;
      p.data.dir = -1;
    } else if (p.data.pos <= 0) {
      p.data.pos = 0;
      p.data.dir = 1;
    }
  }

  return { needsRender, timedOut: false };
}

// ============================================================
// Helper: Advance multi-round puzzles or finish win/lose
// ============================================================
function recordMistake(p: PuzzleInstance, penalty: number, msg: string): PuzzleStepResult {
  p.mistakes += 1;
  if (p.mistakes >= p.maxMistakes) {
    p.status = 'lost';
    p.failReason = `「${p.meta.title}」失误达到上限（${p.mistakes}/${p.maxMistakes}），挑战失败！`;
    return { ok: false, scoreDelta: -penalty, message: p.failReason, changed: true };
  }
  return { ok: false, scoreDelta: -penalty, message: `${msg}（扣 ${penalty} 分，失误 ${p.mistakes}/${p.maxMistakes}）`, changed: true };
}

function advanceRoundOrWin(p: PuzzleInstance, bonus: number, nextBuilder: (rng: () => number) => any, nextPhase: 'memorize' | 'play' = 'play'): PuzzleStepResult {
  if (p.round >= p.totalRounds) {
    p.status = 'won';
    return { ok: true, scoreDelta: bonus, message: `太棒了！「${p.meta.title}」全部通关！`, changed: true };
  }
  p.round += 1;
  p.phase = nextPhase;
  p.phaseTimer = nextPhase === 'memorize' ? 2.8 : 0;
  const rng = makeRng(p.seed, p.meta.index * 31 + p.round * 97);
  p.data = nextBuilder(rng);
  return { ok: true, scoreDelta: bonus, message: `答对啦！进入第 ${p.round}/${p.totalRounds} 轮！`, changed: true };
}

// ============================================================
// Player Action Dispatcher for All 30 Games
// ============================================================
export function applyPuzzleAction(p: PuzzleInstance, action: PuzzleAction): PuzzleStepResult {
  if (p.status !== 'playing') {
    return { ok: false, scoreDelta: 0, message: '本局已结束', changed: false };
  }

  // Allow skipping memorize countdown immediately
  if (action.kind === 'ready' && p.phase === 'memorize') {
    p.phase = 'play';
    p.phaseTimer = 0;
    return { ok: true, scoreDelta: 0, message: '记忆完毕，请作答！', changed: true };
  }

  if (p.phase === 'memorize') {
    return { ok: false, scoreDelta: 0, message: '请先记住图案，或点「记住了，开始作答」', changed: false };
  }

  switch (p.type) {
    case 'maze': {
      if (action.kind === 'reset') {
        p.data.px = p.data.startX;
        p.data.py = p.data.startY;
        p.data.gateOpen = false;
        p.data.collected = [];
        return { ok: true, scoreDelta: 0, message: '迷宫已复位，重新出发！', changed: true };
      }
      const dx = action.dx || 0;
      const dy = action.dy || 0;
      const nx = p.data.px + dx;
      const ny = p.data.py + dy;
      const grid: string[] = p.data.grid;
      if (ny < 0 || ny >= grid.length || nx < 0 || nx >= grid[0].length) {
        return { ok: false, scoreDelta: 0, message: '撞到边界啦！', changed: false };
      }
      const cell = grid[ny][nx];
      if (cell === '#') return { ok: false, scoreDelta: 0, message: '前面是砖墙，换条路！', changed: false };
      if (cell === 'D' && !p.data.gateOpen) return { ok: false, scoreDelta: 0, message: '铁门紧锁！先去踩亮黄色开关！', changed: false };
      p.data.px = nx;
      p.data.py = ny;
      const key = `${nx},${ny}`;
      if (cell === 'B' && !p.data.gateOpen) {
        p.data.gateOpen = true;
        return { ok: true, scoreDelta: 10, message: '踩亮开关！铁门已打开！', changed: true };
      }
      if ((cell === 'P' || cell === 'M') && !p.data.collected.includes(key)) {
        p.data.collected.push(key);
        return { ok: true, scoreDelta: 5, message: cell === 'P' ? '收集到红薯派 +5 分！' : '收集到金色星印 +5 分！', changed: true };
      }
      if (cell === 'G') {
        p.status = 'won';
        return { ok: true, scoreDelta: 25, message: '呼噜宝在迷宫里成功抓获怪盗 U！', changed: true };
      }
      return { ok: true, scoreDelta: 0, message: '继续追捕怪盗 U！', changed: true };
    }

    case 'spot_odd': {
      const idx = action.index ?? -1;
      if (idx === p.data.oddIndex) {
        return advanceRoundOrWin(p, 10, (rng) => buildSpotOddRound(rng));
      }
      return recordMistake(p, 10, '这个是正常证物，再仔细看！');
    }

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
      const idx = action.index ?? -1;
      if (idx === p.data.answerIdx) {
        const nextBuilders: Record<string, (rng: () => number) => any> = {
          shadow_match: (r) => buildShadowMatchRound(r),
          count_clues: (r) => buildCountCluesRound(r),
          missing_item: (r) => buildMissingItemRound(r),
          pattern_seq: (r) => buildPatternSeqRound(r, p.round),
          truth_liar: (r) => buildTruthLiarRound(r),
          quick_math: (r) => buildQuickMathRound(r),
          balance_scale: (r) => buildBalanceScaleRound(r),
          missing_op: (r) => buildMissingOpRound(r),
          color_stroop: (r) => buildStroopRound(r),
          odd_category: (r) => buildOddCategoryRound(r),
        };
        const nextPhase = p.type === 'missing_item' ? 'memorize' : 'play';
        return advanceRoundOrWin(p, 8, nextBuilders[p.type], nextPhase);
      }
      return recordMistake(p, 10, '选错啦，再仔细想想！');
    }

    case 'whack_thief': {
      const idx = action.index ?? -1;
      if (idx === p.data.thiefIdx) {
        p.data.hits += 1;
        if (p.data.hits >= p.data.targetHits) {
          p.status = 'won';
          return { ok: true, scoreDelta: 20, message: '快手出击！怪盗 U 被当场按住！', changed: true };
        }
        p.data.spawnTimer = 0; // immediately respawn
        tickPuzzle(p, 0.01);
        return { ok: true, scoreDelta: 8, message: `抓中怪盗 U（${p.data.hits}/${p.data.targetHits}）！`, changed: true };
      }
      if (idx === p.data.decoyIdx) {
        return recordMistake(p, 10, '哎呀，误点到自己伙伴啦！');
      }
      return { ok: false, scoreDelta: 0, message: '空窗口，盯紧怪盗 U！', changed: false };
    }

    case 'memory_match': {
      const idx = action.index ?? -1;
      const card = p.data.cards[idx];
      if (p.data.flipped.length === 2) p.data.flipped = [];
      if (!card || card.matched || p.data.flipped.includes(idx)) {
        return { ok: false, scoreDelta: 0, message: '这张牌已翻开或已配对', changed: false };
      }
      p.data.flipped.push(idx);
      if (p.data.flipped.length < 2) {
        return { ok: true, scoreDelta: 0, message: '请翻开第二张证物卡', changed: true };
      }
      p.data.turns += 1;
      const [a, b] = p.data.flipped;
      if (p.data.cards[a].icon === p.data.cards[b].icon) {
        p.data.cards[a].matched = true;
        p.data.cards[b].matched = true;
        p.data.flipped = [];
        if (p.data.cards.every((c: any) => c.matched)) {
          p.status = 'won';
          return { ok: true, scoreDelta: 20, message: '6 组证物卡全部配对成功！', changed: true };
        }
        return { ok: true, scoreDelta: 6, message: '配对成功！继续翻牌！', changed: true };
      }
      p.mistakes = p.data.turns;
      if (p.data.turns >= p.data.maxTurns) {
        p.status = 'lost';
        p.failReason = `翻牌次数已用完（${p.data.maxTurns} 次），挑战失败！`;
        return { ok: false, scoreDelta: -5, message: p.failReason, changed: true };
      }
      return { ok: false, scoreDelta: -3, message: `图案不匹配（剩 ${p.data.maxTurns - p.data.turns} 回合）`, changed: true };
    }

    case 'simon_says': {
      const idx = action.index ?? -1;
      const expected = p.data.sequence[p.data.input.length];
      if (idx === expected) {
        p.data.input.push(idx);
        if (p.data.input.length === p.data.sequence.length) {
          return advanceRoundOrWin(p, 10, (rng) => buildSimonRound(rng, 3 + p.round), 'memorize');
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
          return advanceRoundOrWin(p, 10, (rng) => buildFlashGridRound(rng, 3 + p.round), 'memorize');
        }
        return { ok: true, scoreDelta: 3, message: `找对脚印 (${p.data.picked.length}/${p.data.targets.length})！`, changed: true };
      }
      return recordMistake(p, 10, '这格没有脚印！');
    }

    case 'order_recall': {
      const idx = action.index ?? -1;
      const chosen = p.data.choices[idx];
      const expected = p.data.sequence[p.data.picked.length];
      if (chosen === expected) {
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
      if (action.kind === 'clear') {
        p.data.input = [];
        return { ok: true, scoreDelta: 0, message: '已清空密码输入', changed: true };
      }
      if (action.kind === 'digit') {
        const d = action.value ?? 0;
        if (p.data.input.includes(d) || p.data.input.length >= 4) {
          return { ok: false, scoreDelta: 0, message: '请输入 4 位不重复数字 (1-9)', changed: false };
        }
        p.data.input.push(d);
        return { ok: true, scoreDelta: 0, message: `已输入 ${p.data.input.join('')}`, changed: true };
      }
      if (action.kind === 'submit') {
        if (p.data.input.length !== 4) return { ok: false, scoreDelta: 0, message: '请先输入完整 4 位数字', changed: false };
        const guess = [...p.data.input];
        p.data.input = [];
        let bulls = 0, cows = 0;
        for (let i = 0; i < 4; i++) {
          if (guess[i] === p.data.secret[i]) bulls++;
          else if (p.data.secret.includes(guess[i])) cows++;
        }
        p.data.history.push({ guess, bulls, cows });
        if (bulls === 4) {
          p.status = 'won';
          return { ok: true, scoreDelta: 25, message: `咔哒！4 位密码 ${guess.join('')} 解锁成功！`, changed: true };
        }
        p.mistakes = p.data.history.length;
        if (p.data.history.length >= p.data.maxAttempts) {
          p.status = 'lost';
          p.failReason = `密码锁 6 次机会用完（密码为 ${p.data.secret.join('')}），挑战失败！`;
          return { ok: false, scoreDelta: -10, message: p.failReason, changed: true };
        }
        return { ok: false, scoreDelta: -5, message: `${guess.join('')} → ●${bulls} ○${cows}（剩 ${p.data.maxAttempts - p.data.history.length} 次）`, changed: true };
      }
      return { ok: false, scoreDelta: 0, message: '无效操作', changed: false };
    }

    case 'mini_sudoku': {
      if (action.kind === 'select_icon') {
        p.data.selectedIcon = action.value ?? 0;
        return { ok: true, scoreDelta: 0, message: `已选择 ${ICON_NAMES[ALL_ICONS[p.data.selectedIcon]]}`, changed: true };
      }
      const idx = action.index ?? -1;
      if (p.data.fixed[idx]) return { ok: false, scoreDelta: 0, message: '固定证物不能修改', changed: false };
      const val = p.data.selectedIcon;
      if (p.data.solved[idx] === val) {
        p.data.grid[idx] = val;
        if (p.data.grid.every((v: number) => v !== -1)) {
          p.status = 'won';
          return { ok: true, scoreDelta: 25, message: '4×4 证物数独全部填对！', changed: true };
        }
        return { ok: true, scoreDelta: 4, message: '填入正确！继续补全空格！', changed: true };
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
        if (p.data.picked.length !== 4) return { ok: false, scoreDelta: 0, message: '请先排满 4 步再验证！', changed: false };
        p.data.attempts += 1;
        if (p.data.picked.every((v: number, i: number) => v === i)) {
          p.status = 'won';
          return { ok: true, scoreDelta: 25, message: '案发时间线严丝合缝，完全还原！', changed: true };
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
        return { ok: true, scoreDelta: 25, message: `仅用 ${p.data.moves} 步点亮全部 9 盏安全灯！`, changed: true };
      }
      if (p.data.moves >= p.data.maxMoves) {
        p.status = 'lost';
        p.failReason = `保险柜电灯超过 ${p.data.maxMoves} 步未全亮，警报锁定！`;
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
        return { ok: true, scoreDelta: 25, message: `激光电网在 ${p.data.moves} 步内成功接通！`, changed: true };
      }
      if (p.data.moves >= p.data.maxMoves) {
        p.status = 'lost';
        p.failReason = `电网校准超过 ${p.data.maxMoves} 步，怪盗 U 趁机溜走了！`;
        return { ok: false, scoreDelta: -10, message: p.failReason, changed: true };
      }
      return { ok: true, scoreDelta: 0, message: `已旋转 ${p.data.moves}/${p.data.maxMoves} 步`, changed: true };
    }

    case 'slide_puzzle': {
      const idx = action.index ?? -1;
      const zero = p.data.tiles.indexOf(0);
      const ax = idx % 3, ay = Math.floor(idx / 3);
      const zx = zero % 3, zy = Math.floor(zero / 3);
      if (Math.abs(ax - zx) + Math.abs(ay - zy) !== 1) {
        return { ok: false, scoreDelta: 0, message: '只能推动与空格相邻的滑块！', changed: false };
      }
      [p.data.tiles[idx], p.data.tiles[zero]] = [p.data.tiles[zero], p.data.tiles[idx]];
      p.data.moves += 1;
      const solved = [1, 2, 3, 4, 5, 6, 7, 8, 0];
      if (p.data.tiles.every((v: number, i: number) => v === solved[i])) {
        p.status = 'won';
        return { ok: true, scoreDelta: 25, message: `仅用 ${p.data.moves} 步复原华容道机关！`, changed: true };
      }
      if (p.data.moves >= p.data.maxMoves) {
        p.status = 'lost';
        p.failReason = `超过 ${p.data.maxMoves} 步未复原华容道，机关关闭！`;
        return { ok: false, scoreDelta: -10, message: p.failReason, changed: true };
      }
      return { ok: true, scoreDelta: 0, message: `已移动 ${p.data.moves}/${p.data.maxMoves} 步`, changed: true };
    }

    case 'mirror_sym': {
      const idx = action.index ?? -1;
      const row = Math.floor(idx / 4);
      const col = idx % 4;
      const mirrorLeftIdx = row * 4 + (3 - col);
      if (p.data.left[mirrorLeftIdx]) {
        if (!p.data.right[idx]) {
          p.data.right[idx] = true;
          const allDone = p.data.left.every((v: boolean, i: number) => {
            const r = Math.floor(i / 4), c = i % 4;
            return p.data.right[r * 4 + (3 - c)] === v;
          });
          if (allDone) {
            p.status = 'won';
            return { ok: true, scoreDelta: 25, message: '侦探徽章镜面对称修复完成！', changed: true };
          }
          return { ok: true, scoreDelta: 4, message: '对称位置正确！', changed: true };
        }
        return { ok: false, scoreDelta: 0, message: '这格已经点亮啦', changed: false };
      }
      return recordMistake(p, 10, '这格和左侧不对称，看清镜面位置！');
    }

    case 'path_trace': {
      const idx = action.index ?? -1;
      if (idx === p.data.endIdx) {
        return advanceRoundOrWin(p, 10, (rng) => buildPathTraceRound(rng));
      }
      return recordMistake(p, 10, '终点算偏了，从起点按箭头再走一遍！');
    }

    case 'make_target': {
      const idx = action.index ?? -1;
      const sel: number[] = p.data.selected;
      const pos = sel.indexOf(idx);
      if (pos >= 0) {
        sel.splice(pos, 1);
        return { ok: true, scoreDelta: 0, message: '已取消选择', changed: true };
      }
      sel.push(idx);
      if (sel.length < 2) return { ok: true, scoreDelta: 0, message: '再选 1 张数字卡凑出目标值', changed: true };
      const sum = p.data.cards[sel[0]] + p.data.cards[sel[1]];
      p.data.selected = [];
      if (sum === p.data.target) {
        return advanceRoundOrWin(p, 10, (rng) => buildMakeTargetRound(rng));
      }
      return recordMistake(p, 10, `相加等于 ${sum}，不是目标 ${p.data.target}！`);
    }

    case 'number_sort': {
      const idx = action.index ?? -1;
      const val = p.data.cards[idx];
      const expected = p.data.sorted[p.data.nextIdx];
      if (val === expected) {
        p.data.nextIdx += 1;
        if (p.data.nextIdx >= p.data.sorted.length) {
          return advanceRoundOrWin(p, 12, (rng) => buildNumberSortRound(rng, 8));
        }
        return { ok: true, scoreDelta: 3, message: `归档成功 (${p.data.nextIdx}/${p.data.sorted.length})！`, changed: true };
      }
      return recordMistake(p, 10, `现在应该找最小的数字 ${expected}！`);
    }

    case 'pair_match': {
      if (action.kind === 'left') {
        const idx = action.index ?? -1;
        if (p.data.leftList[idx]?.matched) return { ok: false, scoreDelta: 0, message: '该道具已配对', changed: false };
        p.data.selectedLeft = idx;
        return { ok: true, scoreDelta: 0, message: `已选「${p.data.leftList[idx].text}」，请点右侧对应功能`, changed: true };
      }
      if (action.kind === 'right') {
        const rIdx = action.index ?? -1;
        if (p.data.selectedLeft < 0) return { ok: false, scoreDelta: 0, message: '请先点左侧侦探道具！', changed: false };
        const lItem = p.data.leftList[p.data.selectedLeft];
        const rItem = p.data.rightList[rIdx];
        if (rItem.matched) return { ok: false, scoreDelta: 0, message: '该功能已配对', changed: false };
        p.data.selectedLeft = -1;
        if (lItem.id === rItem.id) {
          lItem.matched = true;
          rItem.matched = true;
          if (p.data.leftList.every((x: any) => x.matched)) {
            p.status = 'won';
            return { ok: true, scoreDelta: 25, message: '全部 4 组侦探道具配对完成！', changed: true };
          }
          return { ok: true, scoreDelta: 5, message: `配对成功：${lItem.text} → ${rItem.text}`, changed: true };
        }
        return recordMistake(p, 10, `「${lItem.text}」和「${rItem.text}」不匹配！`);
      }
      return { ok: false, scoreDelta: 0, message: '无效操作', changed: false };
    }

    case 'fart_timing': {
      if (action.kind === 'fire') {
        if (p.data.pos >= p.data.zoneStart && p.data.pos <= p.data.zoneEnd) {
          p.data.hits += 1;
          if (p.data.hits >= p.data.targetHits) {
            p.status = 'won';
            return { ok: true, scoreDelta: 25, message: '噗噗——绝技三连击！怪盗 U 被熏晕啦！', changed: true };
          }
          p.data.speed = Math.min(1.25, p.data.speed + 0.16);
          return { ok: true, scoreDelta: 8, message: `完美噗噗命中！（${p.data.hits}/${p.data.targetHits}）`, changed: true };
        }
        return recordMistake(p, 10, '时机偏了！等指针进绿色完美区再放！');
      }
      return { ok: false, scoreDelta: 0, message: '无效操作', changed: false };
    }

    case 'safe_dial': {
      if (action.kind === 'turn') {
        const delta = action.value || 1;
        p.data.current = (p.data.current + delta + p.data.steps) % p.data.steps;
        return { ok: true, scoreDelta: 0, message: `当前刻度：${p.data.current + 1} 号位`, changed: true };
      }
      if (action.kind === 'lock') {
        if (p.data.current === p.data.target) {
          return advanceRoundOrWin(p, 10, (rng) => buildSafeDialRound(rng));
        }
        return recordMistake(p, 10, `当前是 ${p.data.current + 1} 号位，目标是 ${p.data.target + 1} 号位！`);
      }
      return { ok: false, scoreDelta: 0, message: '无效操作', changed: false };
    }
  }
}
