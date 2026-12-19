import type { ComicSceneKey, CharacterSpriteKey } from './ComicAssets';
import type { PuzzleType, TimelineEventItem } from './PuzzleCatalog';

export interface EpisodeDialogueBeat {
  scene: ComicSceneKey;
  speaker: string;
  speakerKey: CharacterSpriteKey;
  partnerKey: CharacterSpriteKey;
  text: string;
}

export interface EpisodeNpcTestimony {
  id: string;
  npcKey: CharacterSpriteKey;
  npcName: string;
  coins: number;
  statement: string;
}

export interface ClueHitbox {
  rx: number;
  ry: number;
  r: number;
}

export interface EpisodeClue {
  id: string;
  label: string;
  detail: string;
  /** 视觉中心点（用于已发现绿圈和提示黄圈绘制） */
  rx: number;
  ry: number;
  r: number;
  /** 多圆覆盖判定区域，确保点击物证任意可见部位都能响应 */
  hitboxes: ClueHitbox[];
}

export interface EpisodeSuspect {
  key: CharacterSpriteKey;
  name: string;
  trait: string;
  isCulprit: boolean;
  exoneration: string;
}

export interface EpisodeDeductionOption {
  id: string;
  text: string;
  ok: boolean;
  msg: string;
}

export interface EpisodeDeduction {
  question: string;
  options: EpisodeDeductionOption[];
}

export interface EpisodeContraEvidence {
  clueId: string;
  label: string;
  ok: boolean;
  msg: string;
}

export interface EpisodeContraRound {
  statement: string;
  evidences: EpisodeContraEvidence[];
}

export interface EpisodeMaze {
  grid: string[];
  width: number;
  height: number;
  start: { x: number; y: number };
  goal: { x: number; y: number };
  switchPos: { x: number; y: number };
  gatePos: { x: number; y: number };
  switchLabel: string;
}

export interface EpisodeDef {
  id: number;
  title: string;
  shortTitle: string;
  hook: string;
  mainScene: ComicSceneKey;
  investigateScene: ComicSceneKey;
  introBeats: EpisodeDialogueBeat[];
  testimonies: EpisodeNpcTestimony[];
  clues: EpisodeClue[];
  suspects: EpisodeSuspect[];
  culpritName: string;
  culpritKey: CharacterSpriteKey;
  deduction: EpisodeDeduction;
  continuityTease: string;
  contraRounds: EpisodeContraRound[];
  puzzleType: PuzzleType;
  puzzleTitle: string;
  timelineEvents?: TimelineEventItem[];
  maze: EpisodeMaze;
  fragment: string;
}

// ===== 1. 面包屋场景（bakery_scene_comic.jpg）像素级多圆热区 =====
const BAKERY_FLOUR_PAW_HITBOXES: ClueHitbox[] = [
  { rx: 0.19, ry: 0.79, r: 0.085 }, // 打翻的白面粉袋与卡片位置
  { rx: 0.13, ry: 0.91, r: 0.085 }, // 左下角四趾白爪印
  { rx: 0.27, ry: 0.89, r: 0.085 }, // 中左四趾白爪印
  { rx: 0.37, ry: 0.89, r: 0.075 }, // 右侧四趾白爪印
];

const BAKERY_RIBBON_HITBOXES: ClueHitbox[] = [
  { rx: 0.26, ry: 0.51, r: 0.07 },  // 木桶旁蓝丝带
  { rx: 0.34, ry: 0.52, r: 0.075 }, // 柜台蝴蝶结
  { rx: 0.28, ry: 0.62, r: 0.08 },  // 垂落中段
  { rx: 0.31, ry: 0.72, r: 0.075 }, // 底部尾端
];

const BAKERY_SPOON_HITBOXES: ClueHitbox[] = [
  { rx: 0.55, ry: 0.52, r: 0.06 },  // 紫色泥洼
  { rx: 0.60, ry: 0.49, r: 0.055 }, // 木勺柄部
];

const BAKERY_DOME_HITBOXES: ClueHitbox[] = [
  { rx: 0.39, ry: 0.39, r: 0.075 }, // 左侧透明蛋糕罩
  { rx: 0.47, ry: 0.43, r: 0.06 },  // 翻倒的玻璃蛋糕罩
];

// ===== 2. 小镇商业街（town_street_comic.jpg）像素级多圆热区 =====
const TOWN_MAILBOX_HITBOXES: ClueHitbox[] = [
  { rx: 0.83, ry: 0.68, r: 0.085 }, // 蓝色大邮筒上部与投递口
  { rx: 0.83, ry: 0.77, r: 0.08 },  // 蓝色大邮筒下部
];

const TOWN_BIKE_HITBOXES: ClueHitbox[] = [
  { rx: 0.60, ry: 0.69, r: 0.08 },  // 自行车前轮与车把
  { rx: 0.64, ry: 0.69, r: 0.075 }, // 自行车后轮
];

const TOWN_DUCK_HITBOXES: ClueHitbox[] = [
  { rx: 0.93, ry: 0.71, r: 0.075 }, // 花盆里探头的小黄鸭
  { rx: 0.95, ry: 0.75, r: 0.07 },  // 花盆边缘
];

const TOWN_WINDOW_HITBOXES: ClueHitbox[] = [
  { rx: 0.16, ry: 0.60, r: 0.095 }, // 面包店左侧橱窗
  { rx: 0.25, ry: 0.61, r: 0.085 }, // 面包店右侧橱窗
];

// ===== 3. 侦探事务所（office_comic.jpg）像素级多圆热区 =====
const OFFICE_ARCHIVE_HITBOXES: ClueHitbox[] = [
  { rx: 0.82, ry: 0.09, r: 0.075 }, // 书架顶层棕色档案箱左侧（避开右上金币栏）
  { rx: 0.86, ry: 0.12, r: 0.065 }, // 档案箱下沿
];

const OFFICE_CLOCK_HITBOXES: ClueHitbox[] = [
  { rx: 0.85, ry: 0.60, r: 0.075 }, // 书架下层圆形小闹钟
  { rx: 0.84, ry: 0.65, r: 0.07 },  // 钟下书堆
];

const OFFICE_BOTTLES_HITBOXES: ClueHitbox[] = [
  { rx: 0.83, ry: 0.26, r: 0.08 },  // 书架上层玻璃瓶组
  { rx: 0.88, ry: 0.26, r: 0.07 },  // 小药瓶侧边
];

const OFFICE_PLANT_HITBOXES: ClueHitbox[] = [
  { rx: 0.45, ry: 0.74, r: 0.09 },  // 窗边绿叶盆栽叶片
  { rx: 0.46, ry: 0.84, r: 0.08 },  // 陶土花盆
];

const MAZE_A: EpisodeMaze = {
  grid: [
    '###########',
    '#S..#P....#',
    '#.#.#.###.#',
    '#.#B..#...#',
    '#.###.#.#D#',
    '#..M..#.#.#',
    '###.###.#.#',
    '#P..#...#G#',
    '###########',
  ],
  width: 11,
  height: 9,
  start: { x: 1, y: 1 },
  goal: { x: 9, y: 7 },
  switchPos: { x: 3, y: 3 },
  gatePos: { x: 9, y: 4 },
  switchLabel: '挖机B',
};

const MAZE_B: EpisodeMaze = {
  grid: [
    '###########',
    '#S...P#...#',
    '#.###.#.#.#',
    '#.#B....#.#',
    '#.#.###.#D#',
    '#....M..#.#',
    '###.#.###.#',
    '#P..#...#G#',
    '###########',
  ],
  width: 11,
  height: 9,
  start: { x: 1, y: 1 },
  goal: { x: 9, y: 7 },
  switchPos: { x: 3, y: 3 },
  gatePos: { x: 9, y: 4 },
  switchLabel: '开关B',
};

const MAZE_C: EpisodeMaze = {
  grid: [
    '###########',
    '#S.#P.....#',
    '#..#.####.#',
    '#.#B.#....#',
    '#.##.#.##D#',
    '#..M.#.#..#',
    '##.#...#.##',
    '#P.#...#.G#',
    '###########',
  ],
  width: 11,
  height: 9,
  start: { x: 1, y: 1 },
  goal: { x: 9, y: 7 },
  switchPos: { x: 3, y: 3 },
  gatePos: { x: 9, y: 4 },
  switchLabel: '闸机B',
};

/**
 * 全部 6 话 100% 铁证如山、图文完全吻合的严谨推理剧本库：
 * 1. 每轮对质都满足严格演绎闭环：要么是“非公开现场信息说漏嘴”，要么是“唯一归属当事人的专属物理标识物 / 密室物理排除法”。
 * 2. 所有非原背景画面的关卡专属道具（U字紫卡、绿星演练稿、撕页铅笔便条、紫火漆信封、U字闹钟贴纸等）均在 HuluBaoApp.ts 对应话次真实渲染在场景画面中。
 * 3. 严格按每个角色立绘真实像素（光脚爪 vs 系带皮鞋 vs 短靴 vs 沾白粉黑皮鞋、白手套归属、毛色、配饰）写证言与排除法。
 */
export const EPISODES: EpisodeDef[] = [
  {
    id: 1,
    title: '第 1 话 · 胡萝卜面包屋失窃案',
    shortTitle: '1 · 面包屋失窃',
    hook: '招牌紫薯派不翼而飞，面粉袋被打翻，柜台前还落着礼盒蓝丝带。',
    mainScene: 'office',
    investigateScene: 'bakery',
    fragment: '预告函碎片 ①：「当胡萝卜」',
    introBeats: [
      { scene: 'office', speaker: '呼噜宝', speakerKey: 'char_pupu', partnerKey: 'char_brown', text: '嗯~呼噜呼噜，胡萝卜面包屋寄来了紧急求助信！' },
      { scene: 'office', speaker: '小熊布朗', speakerKey: 'char_brown', partnerKey: 'char_pupu', text: '老板说招牌派被整只偷走了，但求助信里连派是什么馅、系什么丝带都没对外公开！' },
      { scene: 'bakery', speaker: '面包屋老板', speakerKey: 'char_baker', partnerKey: 'char_pupu', text: '我刚转身拿托盘，派就没了！我光着脚踩过打翻的面粉追出门，也没追上！' },
      { scene: 'bakery', speaker: '呼噜宝', speakerKey: 'char_pupu', partnerKey: 'char_baker', text: '先去小镇听 3 位证言，再进屋找 3 件能直接锁定真凶的铁证！' },
    ],
    testimonies: [
      { id: 'ep1_t1', npcKey: 'char_baker', npcName: '面包屋老板', coins: 20, statement: '面包屋老板：地上爪印是我光脚追出去踩的！而且我从未对外公开失窃的是紫薯馅，也没提过派盒系着蓝丝带！' },
      { id: 'ep1_t2', npcKey: 'char_brown', npcName: '小熊布朗', coins: 20, statement: '小熊布朗：我一直陪呼噜宝在事务所；刚才看见穿黑皮鞋的怪盗 U 从后巷溜走，鞋面沾满白面粉！' },
      { id: 'ep1_t3', npcKey: 'char_police', npcName: '汪汪警官', coins: 30, statement: '汪汪警官：我一直在街口巡逻，深棕皮鞋干干净净；拦下怪盗 U 时，他手里正托着一只金黄酥派！' },
    ],
    clues: [
      { id: 'ep1_card', label: '面粉里的「U」字紫卡', detail: '打翻的白面粉堆里掉着一张印有「U」字的紫色预告卡，正是怪盗 U 逃跑撞翻面粉袋时遗落的！', rx: 0.21, ry: 0.81, r: 0.1, hitboxes: BAKERY_FLOUR_PAW_HITBOXES },
      { id: 'ep1_ribbon', label: '扯散的礼盒蓝丝带', detail: '原本系在紫薯派礼盒上的蓝丝带，被人仓促拆开垂落在柜台前——老板从未对外提过蓝丝带！', rx: 0.30, ry: 0.60, r: 0.1, hitboxes: BAKERY_RIBBON_HITBOXES },
      { id: 'ep1_spoon', label: '紫薯泥木勺', detail: '柜台中央沾满新鲜紫薯泥的木勺——派的外皮是金黄色，没进过屋绝不会知道里面是紫薯馅！', rx: 0.56, ry: 0.51, r: 0.1, hitboxes: BAKERY_SPOON_HITBOXES },
    ],
    culpritName: '怪盗 U',
    culpritKey: 'char_thief',
    suspects: [
      { key: 'char_baker', name: '面包屋老板', trait: '光脚大爪 · 报案受害者', isCulprit: false, exoneration: '老板是光脚大爪，地上的爪印正是他追出去踩的，也不会在自家面粉里掉「U」字紫卡！' },
      { key: 'char_police', name: '汪汪警官', trait: '深棕系带皮鞋 · 街口巡逻', isCulprit: false, exoneration: '警官穿的是干干净净的深棕系带皮鞋，两手空空且一直在街口巡逻！' },
      { key: 'char_thief', name: '怪盗 U', trait: '黑皮鞋沾白面粉 · 手托酥派', isCulprit: true, exoneration: '' },
      { key: 'char_brown', name: '小熊布朗', trait: '光脚小熊爪 · 随行助手', isCulprit: false, exoneration: '小熊布朗一直和呼噜宝在事务所记笔记，有完整不在场证明！' },
    ],
    deduction: {
      question: '综合 3 条证言与 3 件现场物证，哪条推理链能无懈可击地指向唯一真凶？',
      options: [
        {
          id: 'ep1_d1',
          text: '地上有白色四趾动物爪印，所以一定是光脚动物进屋偷走了紫薯派。',
          ok: false,
          msg: '推理有误（-15 推理分）：爪印只是打翻面粉后的旧痕迹，真正关键的是面粉里的「U」字紫卡和未公开细节说漏嘴！',
        },
        {
          id: 'ep1_d2',
          text: '老板从未公开「紫薯馅」和「蓝丝带」，但有人证言说漏了这两项，且面粉里掉了专属「U」字紫卡！',
          ok: true,
          msg: '推理成立（+25 推理分）！只有亲手拆盒偷派的怪盗 U 才知道未公开内馅与丝带，还遗落了紫卡！',
        },
        {
          id: 'ep1_d3',
          text: '因为面包屋老板最早到店，所以他最有作案时间，属于监守自盗。',
          ok: false,
          msg: '推理有误（-15 推理分）：老板是报案受害者且面粉袋旁留的是「U」字紫卡，不能单凭到店时间乱猜！',
        },
      ],
    },
    continuityTease: '下话衔接：怪盗 U 被夺回紫薯派后扬言还会再来，次日清晨小镇邮筒竟真的出现了署名「U」的匿名预告函……',
    contraRounds: [
      {
        statement: '「嘻嘻，我根本没进过面包屋，你们丢了什么我一无所知！再说紫薯泥馅太甜了，我才不稀罕！」',
        evidences: [
          { clueId: 'ep1_spoon', label: '紫薯泥木勺', ok: true, msg: '呼噜！等等！老板从未公开失窃的是什么馅，派外皮也是金黄色的！你若没进屋见过「紫薯泥木勺」，怎么知道里面是紫薯馅？！' },
          { clueId: 'ep1_card', label: '面粉里的「U」字紫卡', ok: false, msg: '紫卡能证明你碰翻过面粉袋，但哪件物证直接戳穿他说漏嘴知道“紫薯泥馅”？' },
          { clueId: 'ep1_ribbon', label: '扯散的礼盒蓝丝带', ok: false, msg: '蓝丝带关乎派盒包装，先抓住他说漏嘴的“紫薯泥馅”！' },
        ],
      },
      {
        statement: '「切，我只是在窗外闻到香味猜的！我绝对没踏进屋里碰翻面粉袋，鞋上白灰是路边蹭的！」',
        evidences: [
          { clueId: 'ep1_spoon', label: '紫薯泥木勺', ok: false, msg: '木勺已经戳穿他知道紫薯馅了，现在要用直指他本人进屋碰翻面粉袋的物理铁证！' },
          { clueId: 'ep1_card', label: '面粉里的「U」字紫卡', ok: true, msg: '呼噜！等等！你撞翻面粉袋时把印着「U」字的紫色预告卡掉进了白面粉里，加上你黑皮鞋鞋面沾的白面粉，铁证如山！' },
          { clueId: 'ep1_ribbon', label: '扯散的礼盒蓝丝带', ok: false, msg: '蓝丝带没有署名，哪件在白面粉堆里发现的物证直接指向怪盗 U 本人？' },
        ],
      },
      {
        statement: '「好吧，就算名片是从窗外吹进去的，我手里这只金黄派是我自己买的——我可没拆过什么系着蓝丝带的礼盒！」',
        evidences: [
          { clueId: 'ep1_spoon', label: '紫薯泥木勺', ok: false, msg: '木勺证明的是紫薯馅，这次他自己说漏嘴提到了“蓝丝带”！' },
          { clueId: 'ep1_card', label: '面粉里的「U」字紫卡', ok: false, msg: '紫卡已经钉死他进过屋，现在要用他刚说漏嘴的礼盒包装物证一锤定音！' },
          { clueId: 'ep1_ribbon', label: '扯散的礼盒蓝丝带', ok: true, msg: '呼噜！等等！老板同样从未对外说过礼盒系着蓝丝带！柜台上被仓促拆散的正是这根「蓝丝带」，没亲手拆盒你怎会脱口说出？！' },
        ],
      },
    ],
    puzzleType: 'maze',
    puzzleTitle: '11×9 迷宫追捕',
    maze: MAZE_A,
  },
  {
    id: 2,
    title: '第 2 话 · 商业街匿名预告函',
    shortTitle: '2 · 匿名预告函',
    hook: '商业街蓝色邮筒里突然冒出一张匿名预告函，还夹着一张带绿星标记的纸条！',
    mainScene: 'town',
    investigateScene: 'town',
    fragment: '预告函碎片 ②：「在钟声」',
    introBeats: [
      { scene: 'town', speaker: '呼噜宝', speakerKey: 'char_pupu', partnerKey: 'char_brown', text: '第 2 话！商业街的蓝色邮筒里竟然出现了一张神秘预告函！' },
      { scene: 'town', speaker: '小熊布朗', speakerKey: 'char_brown', partnerKey: 'char_pupu', text: '信封上写着「在钟声」，但字迹稚嫩，而且纸角印着一颗绿色小星星，不像怪盗 U！' },
      { scene: 'town', speaker: '汪汪警官', speakerKey: 'char_police', partnerKey: 'char_pupu', text: '我封锁了邮筒周边，请呼噜宝先听证言，再在商业街现场找出 3 处铁证！' },
    ],
    testimonies: [
      { id: 'ep2_t1', npcKey: 'char_baker', npcName: '面包屋老板', coins: 25, statement: '面包屋老板：我一直在店内烤面包，隔窗看见有人骑蓝灰自行车停在邮筒对面，还往邮筒塞了带绿星印记的纸条！' },
      { id: 'ep2_t2', npcKey: 'char_brown', npcName: '小熊布朗', coins: 25, statement: '小熊布朗：花盆里的小黄鸭告诉我，投信的人戴棕色贝雷帽、系浅蓝领巾，胸前还挂着复古相机！' },
      { id: 'ep2_t3', npcKey: 'char_police', npcName: '汪汪警官', coins: 30, statement: '汪汪警官：全镇只有见习小助手的斗篷领扣和随身物品全用「绿星标志」，而且他最爱随身带着相机！' },
    ],
    clues: [
      { id: 'ep2_mailbox', label: '邮筒里的绿星演练稿', detail: '蓝色邮筒投递口夹着半张盖有见习小助手专属「绿星印章」的草稿纸，写着「给呼噜宝前辈的实战演练」！', rx: 0.83, ry: 0.71, r: 0.1, hitboxes: TOWN_MAILBOX_HITBOXES },
      { id: 'ep2_bike', label: '自行车上的绿星挂牌', detail: '停在蓝色建筑台阶旁的蓝灰自行车车把上，挂着印有见习小助手专属绿星标志与相机编号的挂牌！', rx: 0.62, ry: 0.68, r: 0.1, hitboxes: TOWN_BIKE_HITBOXES },
      { id: 'ep2_duck', label: '花盆里的小黄鸭', detail: '紧挨蓝色邮筒的花盆小黄鸭全程目击：投信人戴棕色贝雷帽、系浅蓝领巾，还举着复古相机给邮筒拍照！', rx: 0.93, ry: 0.72, r: 0.09, hitboxes: TOWN_DUCK_HITBOXES },
    ],
    culpritName: '见习小助手',
    culpritKey: 'char_apprentice',
    suspects: [
      { key: 'char_baker', name: '面包屋老板', trait: '白厨师帽 · 棕色围裙', isCulprit: false, exoneration: '老板戴白厨师帽、一直在店里烤面包，没有浅蓝领巾、相机和绿星标志！' },
      { key: 'char_police', name: '汪汪警官', trait: '深蓝警帽 · 银色口哨', isCulprit: false, exoneration: '警官穿深蓝制服戴警帽，胸前是口哨不是相机，也没有绿星标志！' },
      { key: 'char_brown', name: '小熊布朗', trait: '灰蓝格纹帽 · 笔记本', isCulprit: false, exoneration: '布朗戴灰蓝格纹帽、拿笔记本而非复古相机，也没有绿星斗篷扣！' },
      { key: 'char_apprentice', name: '见习小助手', trait: '棕色贝雷帽 · 浅蓝领巾 · 相机 · 绿星扣', isCulprit: true, exoneration: '' },
    ],
    deduction: {
      question: '为什么这封匿名预告函不是怪盗 U 所写，而是另有其人？',
      options: [
        {
          id: 'ep2_d1',
          text: '因为信封上写着「U」，所以一定是怪盗 U 昨晚偷偷来过商业街。',
          ok: false,
          msg: '推理有误（-15 推理分）：单凭信封署名会中圈套！请核对小黄鸭目击的衣着、车把挂牌和邮筒草稿！',
        },
        {
          id: 'ep2_d2',
          text: '小黄鸭目击棕色贝雷帽与相机，车把绿星挂牌与邮筒内带绿星印章的「实战演练稿」三证合一！',
          ok: true,
          msg: '推理成立（+25 推理分）！衣着目击 + 专属绿星挂牌 + 署名演练稿，直接锁定见习小助手！',
        },
        {
          id: 'ep2_d3',
          text: '汪汪警官一直在邮筒旁巡逻，所以一定顺手把预告函塞进了邮筒。',
          ok: false,
          msg: '推理有误（-15 推理分）：警官穿深蓝警服且没有相机和绿星挂牌，与目击和物证完全不符！',
        },
      ],
    },
    continuityTease: '下话衔接：演练风波刚平息，助手提醒「真怪盗 U 随时可能潜入事务所」，紧张的布朗当晚悄悄动了保险柜钥匙……',
    contraRounds: [
      {
        statement: '「呼噜宝前辈，我今天一直在广场练摄影，根本没来过商业街，更没靠近过蓝色邮筒！」',
        evidences: [
          { clueId: 'ep2_duck', label: '花盆里的小黄鸭', ok: true, msg: '呼噜！等等！紧挨邮筒的小黄鸭亲眼看见戴棕色贝雷帽、系浅蓝领巾还拿复古相机的人在邮筒边拍照——全镇只有你这一身装扮！' },
          { clueId: 'ep2_bike', label: '自行车上的绿星挂牌', ok: false, msg: '自行车证明车停在对面，哪条目击直接看到你本人站在邮筒前？' },
          { clueId: 'ep2_mailbox', label: '邮筒里的绿星演练稿', ok: false, msg: '演练稿证明是你写的，先用直接目击证词戳穿“没靠近过邮筒”！' },
        ],
      },
      {
        statement: '「呃……那可能是和我穿得像的路人！我今天是走路出门的，根本没骑自行车来商业街！」',
        evidences: [
          { clueId: 'ep2_duck', label: '花盆里的小黄鸭', ok: false, msg: '小黄鸭证明你人到过邮筒，现在要戳穿“没骑自行车来”！' },
          { clueId: 'ep2_bike', label: '自行车上的绿星挂牌', ok: true, msg: '呼噜！等等！邮筒对面台阶旁的蓝灰自行车车把上，正挂着印有你专属绿星标志与相机编号的挂牌！' },
          { clueId: 'ep2_mailbox', label: '邮筒里的绿星演练稿', ok: false, msg: '演练稿在邮筒里，哪件物证直接挂在自行车车把上？' },
        ],
      },
      {
        statement: '「好吧我确实骑车路过拍了照，但邮筒里那张匿名预告函绝对不是我写、也不是我投的！」',
        evidences: [
          { clueId: 'ep2_duck', label: '花盆里的小黄鸭', ok: false, msg: '小黄鸭已经证明你在邮筒旁，现在要拿出证明“信是你写的”的署名铁证！' },
          { clueId: 'ep2_bike', label: '自行车上的绿星挂牌', ok: false, msg: '挂牌证明自行车是你的，哪件在邮筒里发现的物证直接盖着你的绿星印章？' },
          { clueId: 'ep2_mailbox', label: '邮筒里的绿星演练稿', ok: true, msg: '呼噜！等等！邮筒口夹着的草稿纸上盖着你专属的绿星印章，白纸黑字写着「给呼噜宝前辈的实战演练」——原来你想帮前辈练手呀！' },
        ],
      },
    ],
    puzzleType: 'code_lock',
    puzzleTitle: '4 位数字密码锁破解',
    maze: MAZE_B,
  },
  {
    id: 3,
    title: '第 3 话 · 事务所七点钟谜案',
    shortTitle: '3 · 七点钟谜案',
    hook: '事务所顶层档案箱里的庆典备用钥匙不翼而飞，门锁完好无损，唯有书架被动过！',
    mainScene: 'office',
    investigateScene: 'office',
    fragment: '预告函碎片 ③：「敲响七下」',
    introBeats: [
      { scene: 'office', speaker: '呼噜宝', speakerKey: 'char_pupu', partnerKey: 'char_brown', text: '第 3 话！我放在书架顶层档案箱里的庆典备用钥匙不见了！' },
      { scene: 'office', speaker: '汪汪警官', speakerKey: 'char_police', partnerKey: 'char_pupu', text: '门窗完全没有撬痕，说明拿走钥匙的一定是能自由进出事务所的熟人！' },
      { scene: 'office', speaker: '呼噜宝', speakerKey: 'char_pupu', partnerKey: 'char_police', text: '先听完 3 位证言，再仔细搜查事务所书架上的 3 处铁证，真相马上水落石出！' },
    ],
    testimonies: [
      { id: 'ep3_t1', npcKey: 'char_baker', npcName: '面包屋老板', coins: 25, statement: '面包屋老板：我一整天都在面包屋看火，压根没踏进过事务所，而且我是浅米色毛的斗牛犬！' },
      { id: 'ep3_t2', npcKey: 'char_brown', npcName: '小熊布朗', coins: 25, statement: '小熊布朗：呃……早上七点我确实在事务所，但我一直坐在窗边看书，根本没靠近过书架！' },
      { id: 'ep3_t3', npcKey: 'char_police', npcName: '汪汪警官', coins: 35, statement: '汪汪警官：早上七点我巡逻经过窗外，看见书架前有人拿着黄色铅笔在随身笔记本上写便条，还把小闹钟碰停在七点了！' },
    ],
    clues: [
      { id: 'ep3_archive', label: '顶层旧档案箱', detail: '书架最顶层的棕色档案箱盖子微微掀开，门窗无撬痕，庆典备用钥匙正是从这里被熟人取走的！', rx: 0.84, ry: 0.10, r: 0.1, hitboxes: OFFICE_ARCHIVE_HITBOXES },
      { id: 'ep3_clock', label: '停在七点的小圆钟', detail: '书架下层停在七点整的圆形小闹钟旁，粘着一撮深棕色熊毛——全员只有小熊布朗是深棕色熊！', rx: 0.85, ry: 0.61, r: 0.09, hitboxes: OFFICE_CLOCK_HITBOXES },
      { id: 'ep3_bottles', label: '撕页铅笔便条', detail: '玻璃瓶旁压着一张铅笔便条「防怪盗，先转移钥匙」，撕口锯齿与小熊布朗手里笔记本的缺页完全吻合！', rx: 0.84, ry: 0.26, r: 0.09, hitboxes: OFFICE_BOTTLES_HITBOXES },
    ],
    culpritName: '小熊布朗',
    culpritKey: 'char_brown',
    suspects: [
      { key: 'char_baker', name: '面包屋老板', trait: '浅米色毛 · 守在烤炉旁', isCulprit: false, exoneration: '老板是浅米色斗牛犬且一整天都在面包屋看火，没带铅笔笔记本！' },
      { key: 'char_police', name: '汪汪警官', trait: '窗外巡逻的柴犬警官', isCulprit: false, exoneration: '警官一直戴白手套在窗外巡逻，不是深棕色熊毛，也没带笔记本！' },
      { key: 'char_apprentice', name: '见习小助手', trait: '背相机的人类少年', isCulprit: false, exoneration: '见习小助手没有深棕色熊毛，也没有进过清晨七点的事务所！' },
      { key: 'char_brown', name: '小熊布朗', trait: '深棕熊毛 · 手持笔记本与铅笔', isCulprit: true, exoneration: '' },
    ],
    deduction: {
      question: '事务所保险柜钥匙不翼而飞，3 件物证共同指向谁在早 7 点动过钥匙？',
      options: [
        {
          id: 'ep3_d1',
          text: '早 7 点停摆闹钟旁留着深棕色熊毛，且「防怪盗先转移钥匙」便条的撕口与随身笔记本缺页严丝合缝！',
          ok: true,
          msg: '推理成立（+25 推理分）！深棕熊毛排除其他角色，撕页缺口物理吻合，精准锁定小熊布朗！',
        },
        {
          id: 'ep3_d2',
          text: '因为书架玻璃瓶没碎，说明是身手矫健的怪盗 U 飞檐走壁偷走了钥匙。',
          ok: false,
          msg: '推理有误（-15 推理分）：怪盗 U 不会留下深棕色熊毛，更不会写「防怪盗，先转移钥匙」的铅笔便条！',
        },
        {
          id: 'ep3_d3',
          text: '档案柜的锁没被撬坏，说明钥匙根本没丢，只是呼噜宝自己记错了。',
          ok: false,
          msg: '推理有误（-15 推理分）：闹钟停在 7 点、熊毛和撕页便条都证明有人在早 7 点主动转移了钥匙！',
        },
      ],
    },
    continuityTease: '下话衔接：保险柜钥匙物归原主后，面包屋老板为答谢侦探通宵赶工，次日反锁的面包屋竟再度离奇丢派……',
    contraRounds: [
      {
        statement: '「呼噜宝先生，我早上七点只是在窗边看书，根本没靠近过书架，也没碰过上面的东西！」',
        evidences: [
          { clueId: 'ep3_clock', label: '停在七点的小圆钟', ok: true, msg: '呼噜！等等！书架下层停在七点整的小圆钟旁，粘着一撮深棕色熊毛——浅米色老板和柴犬警官都不是深棕熊毛，正是你碰停了闹钟！' },
          { clueId: 'ep3_archive', label: '顶层旧档案箱', ok: false, msg: '档案箱说明钥匙丢了，哪件物证同时指向“早上七点”与你的“深棕熊毛”？' },
          { clueId: 'ep3_bottles', label: '撕页铅笔便条', ok: false, msg: '便条证明转移钥匙，先用七点小圆钟的深棕熊毛戳穿你“没碰书架”！' },
        ],
      },
      {
        statement: '「呜……就算我不小心碰停了闹钟，我也绝对没拿走档案箱里的庆典钥匙！」',
        evidences: [
          { clueId: 'ep3_clock', label: '停在七点的小圆钟', ok: false, msg: '小圆钟已经证明你碰过书架，现在要拿出证明你“转移钥匙”的物理铁证！' },
          { clueId: 'ep3_bottles', label: '撕页铅笔便条', ok: true, msg: '呼噜！等等！玻璃瓶旁这张写着「防怪盗，先转移钥匙」的铅笔便条，撕口锯齿和你手里笔记本的缺页完全吻合！原来你是怕怪盗偷走呀，哈哈！' },
          { clueId: 'ep3_archive', label: '顶层旧档案箱', ok: false, msg: '档案箱只是空了，哪件物证和你的随身笔记本缺页完全吻合？' },
        ],
      },
    ],
    puzzleType: 'lights_out',
    puzzleTitle: '3×3 保险柜电灯机关',
    maze: MAZE_C,
  },
  {
    id: 4,
    title: '第 4 话 · 深夜爪印的真相！',
    shortTitle: '4 · 深夜爪印之谜',
    hook: '打烊反锁后面包屋的玻璃罩被掀翻、紫薯泥被吃空，地板上竟全是光脚四趾爪印！',
    mainScene: 'bakery',
    investigateScene: 'bakery',
    fragment: '预告函碎片 ④：「之际，」',
    introBeats: [
      { scene: 'bakery', speaker: '面包屋老板', speakerKey: 'char_baker', partnerKey: 'char_pupu', text: '呼噜宝快救命！昨晚我从里面反锁好门，今早发现玻璃罩被掀翻，试吃紫薯派全没了！' },
      { scene: 'bakery', speaker: '汪汪警官', speakerKey: 'char_police', partnerKey: 'char_pupu', text: '门窗毫无撬痕，而且呼噜宝你看地板——怎么全是大号光脚四趾爪印？！' },
      { scene: 'bakery', speaker: '呼噜宝', speakerKey: 'char_pupu', partnerKey: 'char_baker', text: '有意思！穿皮鞋的人绝不可能踩出光脚四趾爪印！立刻听证言并搜查面包屋 3 处物证！' },
    ],
    testimonies: [
      { id: 'ep4_t1', npcKey: 'char_baker', npcName: '面包屋老板', coins: 30, statement: '面包屋老板：昨晚打烊前我把台面擦干净，只盖好一盘试吃派、放了把全新干净木勺，就从里面反锁门睡了，肯定是穿黑皮鞋的怪盗偷吃的！' },
      { id: 'ep4_t2', npcKey: 'char_brown', npcName: '小熊布朗', coins: 30, statement: '小熊布朗：我昨晚一直睡在事务所，而且地板上这些大号四趾爪印比我的小熊爪足足大了一圈！' },
      { id: 'ep4_t3', npcKey: 'char_police', npcName: '汪汪警官', coins: 35, statement: '汪汪警官：所有门窗都是从屋内反锁的，毫无撬痕；穿皮鞋的怪盗 U、穿皮鞋的我和穿短靴的小助手都进不来也踩不出光脚爪印！' },
    ],
    clues: [
      { id: 'ep4_paw', label: '地板白色四趾爪印', detail: '从面粉袋直通柜台的大号光脚四趾爪印——门从内反锁，全程没有任何皮鞋或短靴印！', rx: 0.21, ry: 0.84, r: 0.1, hitboxes: BAKERY_FLOUR_PAW_HITBOXES },
      { id: 'ep4_dome', label: '翻倒蛋糕罩与空瓷盘', detail: '打烊前扣严实的玻璃蛋糕罩被掀在一旁，瓷盘里的试吃派被吃得干干净净，只剩碎屑！', rx: 0.48, ry: 0.44, r: 0.1, hitboxes: BAKERY_DOME_HITBOXES },
      { id: 'ep4_spoon', label: '沾爪印粉痕的紫薯泥木勺', detail: '打烊前原本全新干净的木勺，今早沾满新鲜紫薯泥，勺柄还印着大号肉垫沾白面粉抓握的清晰粉印！', rx: 0.56, ry: 0.51, r: 0.1, hitboxes: BAKERY_SPOON_HITBOXES },
    ],
    culpritName: '面包屋老板',
    culpritKey: 'char_baker',
    suspects: [
      { key: 'char_thief', name: '怪盗 U', trait: '穿黑皮鞋 · 室外活动', isCulprit: false, exoneration: '怪盗 U 穿的是黑皮鞋，绝对踩不出大号光脚四趾爪印，而且门是从里面反锁的！' },
      { key: 'char_police', name: '汪汪警官', trait: '穿深棕系带皮鞋', isCulprit: false, exoneration: '警官穿深棕系带皮鞋，不可能留下光脚四趾爪印！' },
      { key: 'char_apprentice', name: '见习小助手', trait: '穿棕色系带短靴', isCulprit: false, exoneration: '见习小助手穿棕色短靴，同样不可能留下光脚爪印！' },
      { key: 'char_baker', name: '面包屋老板', trait: '反锁屋内 · 光脚大圆爪', isCulprit: true, exoneration: '' },
    ],
    deduction: {
      question: '门窗从内反锁且毫无撬痕，为什么只有一人可能制造了深夜面包屋的脚印与木勺痕迹？',
      options: [
        {
          id: 'ep4_d1',
          text: '反锁密室排除了所有外人，地板大型赤脚四趾爪印与洗净新木勺上的大爪垫粉痕，只能是屋内独居者梦游所留！',
          ok: true,
          msg: '推理成立（+25 推理分）！密室物理封闭 + 排除穿鞋者与小爪布朗 + 崭新木勺上的大爪垫粉痕，直指面包屋老板！',
        },
        {
          id: 'ep4_d2',
          text: '因为第 1 话是怪盗 U 偷的紫薯派，所以这次肯定还是怪盗 U 翻窗进来偷的。',
          ok: false,
          msg: '推理有误（-15 推理分）：不能靠惯性思维猜！门窗从内反锁无撬痕，且怪盗 U 穿黑皮鞋不可能留下大型赤脚爪印！',
        },
        {
          id: 'ep4_d3',
          text: '小熊布朗也是光脚动物，所以一定是布朗半夜溜进面包屋偷吃了紫薯派。',
          ok: false,
          msg: '推理有误（-15 推理分）：布朗整晚在事务所睡觉，且门窗从内反锁他根本进不去面包屋！',
        },
      ],
    },
    continuityTease: '下话衔接：排除了演练和梦游两场乌龙后，真正的紫色火漆「U」字预告函终于现身商业街邮筒，怪盗 U 正式宣战！',
    contraRounds: [
      {
        statement: '「不可能！我一觉睡到天亮，肯定是穿黑皮鞋的怪盗 U 溜进来偷吃的！」',
        evidences: [
          { clueId: 'ep4_paw', label: '地板白色四趾爪印', ok: true, msg: '呼噜！等等！门窗从里面反锁毫无撬痕，地上全程全是大号光脚四趾爪印——穿黑皮鞋的怪盗根本踩不出来，反锁屋里唯一的超大号光脚爪就是您自己！' },
          { clueId: 'ep4_dome', label: '翻倒蛋糕罩与空瓷盘', ok: false, msg: '空瓷盘只能证明派被吃了，哪件物证能彻底排除穿皮鞋的怪盗？' },
          { clueId: 'ep4_spoon', label: '沾爪印粉痕的紫薯泥木勺', ok: false, msg: '木勺证明有人舀着吃了，先用地板上的足迹戳穿“穿黑皮鞋的怪盗”之说！' },
        ],
      },
      {
        statement: '「哎呀……就算我半夜迷糊走过厨房踩了面粉，我肯定没动过玻璃罩里的紫薯泥派呀！」',
        evidences: [
          { clueId: 'ep4_paw', label: '地板白色四趾爪印', ok: false, msg: '爪印证明您走过厨房，哪件原本全新干净的物证证明您亲手舀了紫薯泥？' },
          { clueId: 'ep4_spoon', label: '沾爪印粉痕的紫薯泥木勺', ok: true, msg: '呼噜！等等！您自己说打烊前放的是全新干净木勺，可今早它沾满新鲜紫薯泥，勺柄上还印着大号肉垫抓握的白面粉印——您昨晚梦游试吃新配方太投入啦！' },
          { clueId: 'ep4_dome', label: '翻倒蛋糕罩与空瓷盘', ok: false, msg: '蛋糕罩被掀开了，但哪件全新工具直接留下了肉垫粉印和新鲜紫薯泥？' },
        ],
      },
    ],
    puzzleType: 'memory_match',
    puzzleTitle: '4×3 线索翻牌记忆矩阵',
    maze: MAZE_A,
  },
  {
    id: 5,
    title: '第 5 话 · 真正的怪盗预告函',
    shortTitle: '5 · 真正预告函',
    hook: '商业街邮筒再次出现紫色「U」字火漆预告函，面包店橱窗外还蹭上了紫色火漆碎屑！',
    mainScene: 'town',
    investigateScene: 'town',
    fragment: '预告函碎片 ⑤：「请守护」',
    introBeats: [
      { scene: 'town', speaker: '呼噜宝', speakerKey: 'char_pupu', partnerKey: 'char_brown', text: '第 5 话！这次不是小助手的演练，蓝色邮筒里出现了盖着紫色「U」字火漆的真预告函！' },
      { scene: 'town', speaker: '小熊布朗', speakerKey: 'char_brown', partnerKey: 'char_pupu', text: '碎片已经拼到「当胡萝卜在钟声敲响七下之际，请守护……」！' },
      { scene: 'town', speaker: '呼噜宝', speakerKey: 'char_pupu', partnerKey: 'char_brown', text: '快听完证言并在商业街找出 3 处实证，用交叉铁证锁定真正的投信人！' },
    ],
    testimonies: [
      { id: 'ep5_t1', npcKey: 'char_baker', npcName: '面包屋老板', coins: 30, statement: '面包屋老板：刚才有个戴紫黑礼帽、黑眼罩、披紫衬黑披风的人贴在橱窗外张望了很久，还抬手按了玻璃！' },
      { id: 'ep5_t2', npcKey: 'char_brown', npcName: '小熊布朗', coins: 30, statement: '小熊布朗：花盆里的小黄鸭也看见那位紫黑礼帽、紫衬披风的身影往邮筒投完紫火漆信就闪进了小巷！' },
      { id: 'ep5_t3', npcKey: 'char_police', npcName: '汪汪警官', coins: 40, statement: '汪汪警官：我虽也戴白手套但一直在街口值守没碰过橱窗；邮筒里的信盖着怪盗 U 专属紫色火漆印，刚封好的火漆极易掉落紫色碎屑！' },
    ],
    clues: [
      { id: 'ep5_mailbox', label: '紫色「U」字火漆邮筒', detail: '蓝色大邮筒投递口露出盖有紫色「U」字火漆印的正式预告函，火漆边缘还带着刚封好的紫屑！', rx: 0.83, ry: 0.71, r: 0.1, hitboxes: TOWN_MAILBOX_HITBOXES },
      { id: 'ep5_window', label: '沾紫火漆屑的面包店橱窗', detail: '胡萝卜面包店玻璃橱窗外留着白手套按痕，更关键的是沾着与预告函同款的紫色火漆碎屑！', rx: 0.20, ry: 0.60, r: 0.1, hitboxes: TOWN_WINDOW_HITBOXES },
      { id: 'ep5_duck', label: '目击小黄鸭', detail: '花盆里的小黄鸭清晰目击：戴紫黑礼帽、黑眼罩、穿紫衬黑披风的身影刚从邮筒旁闪进小巷！', rx: 0.93, ry: 0.72, r: 0.09, hitboxes: TOWN_DUCK_HITBOXES },
    ],
    culpritName: '怪盗 U',
    culpritKey: 'char_thief',
    suspects: [
      { key: 'char_baker', name: '面包屋老板', trait: '在橱窗内看店 · 无手套', isCulprit: false, exoneration: '老板一直在橱窗里面，没戴白手套、没戴紫黑礼帽，也没有紫色火漆！' },
      { key: 'char_brown', name: '小熊布朗', trait: '随行整理线索 · 无披风', isCulprit: false, exoneration: '布朗没有白手套、没有紫衬披风，也没有紫色火漆！' },
      { key: 'char_thief', name: '怪盗 U', trait: '紫黑礼帽 · 紫衬披风 · 紫色火漆', isCulprit: true, exoneration: '' },
      { key: 'char_apprentice', name: '见习小助手', trait: '浅绿斗篷 · 光手拿相机', isCulprit: false, exoneration: '见习小助手穿浅绿斗篷且光手拿相机，既无白手套也无紫色火漆！' },
    ],
    deduction: {
      question: '汪汪警官和怪盗 U 都戴白手套，哪项物理证据能彻底排除警官、锁定真正的预告函投递者？',
      options: [
        {
          id: 'ep5_d1',
          text: '橱窗上有白手套印，所以凡是戴白手套的人都有嫌疑，只能二选一碰运气。',
          ok: false,
          msg: '推理有误（-15 推理分）：侦探绝不靠猜！仔细看橱窗白手套印旁边还粘着什么特殊残留物！',
        },
        {
          id: 'ep5_d2',
          text: '小黄鸭目击紫黑高帽披风，且橱窗白手套印旁粘着与邮筒预告函同源的「紫色火漆屑」，彻底排除不用紫火漆的警官！',
          ok: true,
          msg: '推理成立（+25 推理分）！装束目击 + 紫火漆屑成分交叉印证，铁证锁定怪盗 U！',
        },
        {
          id: 'ep5_d3',
          text: '见习小助手第 2 话搞过一次演练，所以这次邮筒里的预告函肯定还是他写的。',
          ok: false,
          msg: '推理有误（-15 推理分）：助手第 2 话用的是绿星印章草稿，不会使用紫色火漆，更没有紫黑高帽与披风！',
        },
      ],
    },
    continuityTease: '下话衔接：第 5 话截住的只是怪盗 U 留下的诱饵线索，他趁夜潜入事务所留下防盗提醒信，终极对决即将打响！',
    contraRounds: [
      {
        statement: '「嘻嘻，那封信说不定又是见习小助手恶作剧，我根本没来过商业街！」',
        evidences: [
          { clueId: 'ep5_duck', label: '目击小黄鸭', ok: true, msg: '呼噜！等等！花盆里的小黄鸭亲眼看见你戴着紫黑礼帽、黑眼罩、披着紫衬黑披风从邮筒旁闪进小巷——全镇只有你这一身装扮！' },
          { clueId: 'ep5_window', label: '沾紫火漆屑的面包店橱窗', ok: false, msg: '橱窗上有火漆碎屑，先用直接目击证词戳穿你“没来过商业街”！' },
          { clueId: 'ep5_mailbox', label: '紫色「U」字火漆邮筒', ok: false, msg: '邮筒里有火漆信，但哪条目击直接看到你本人出现在邮筒旁？' },
        ],
      },
      {
        statement: '「就算我路过商业街，我也没寄紫火漆信，更没偷看面包店橱窗！白手套指印可能是汪汪警官留的！」',
        evidences: [
          { clueId: 'ep5_duck', label: '目击小黄鸭', ok: false, msg: '小黄鸭证明你来过街上，哪件物证同时把“偷看橱窗”和“封紫色火漆信”钉死在你身上？' },
          { clueId: 'ep5_window', label: '沾紫火漆屑的面包店橱窗', ok: true, msg: '呼噜！等等！面包店橱窗玻璃上除了白手套按痕，还沾着与邮筒预告函同款的紫色火漆碎屑！汪汪警官从不用紫火漆且一直在街口值守，唯独刚封完信的你才会蹭上去！' },
          { clueId: 'ep5_mailbox', label: '紫色「U」字火漆邮筒', ok: false, msg: '邮筒里是预告函本体，哪件橱窗物证直接打脸“白手套印是警官留的”？' },
        ],
      },
    ],
    puzzleType: 'timeline_sort',
    puzzleTitle: '4 步案发时间线还原',
    timelineEvents: [
      { id: 't1', order: 0, text: '怪盗 U 趁夜将带「U」字紫火漆印的预告函投进商业街蓝色邮筒' },
      { id: 't2', order: 1, text: '随后他贴近面包屋橱窗踩点，白手套在玻璃上留下沾紫火漆屑的手印' },
      { id: 't3', order: 2, text: '花盆里的小黄鸭目击紫黑高帽披风身影掠过街角' },
      { id: 't4', order: 3, text: '怪盗 U 趁街角执勤的汪汪警官转身巡逻时迅速撤离现场' },
    ],
    maze: MAZE_B,
  },
  {
    id: 6,
    title: '第 6 话 · 守护幸福胡萝卜！（完结篇）',
    shortTitle: '6 · 终极决战',
    hook: '六块碎片拼成完整预告函：「当胡萝卜在钟声敲响七下之际，请守护幸福配方！」',
    mainScene: 'office',
    investigateScene: 'office',
    fragment: '预告函碎片 ⑥：「幸福配方！」（集齐）',
    introBeats: [
      { scene: 'office', speaker: '呼噜宝', speakerKey: 'char_pupu', partnerKey: 'char_brown', text: '最终话！预告函只差最后一块碎片，怪盗 U 竟把终极暗号留在了事务所！' },
      { scene: 'office', speaker: '小熊布朗', speakerKey: 'char_brown', partnerKey: 'char_pupu', text: '而且老板刚发现，第 1 话丢的紫薯派礼盒已经完好无损地放回后门了！' },
      { scene: 'office', speaker: '呼噜宝', speakerKey: 'char_pupu', partnerKey: 'char_brown', text: '找出事务所里怪盗 U 亲手留下的最后 3 处「U」字暗号，当面揭开他嘴硬背后的真心吧！' },
    ],
    testimonies: [
      { id: 'ep6_t1', npcKey: 'char_baker', npcName: '面包屋老板', coins: 40, statement: '面包屋老板：第 1 话被拿走的派盒竟然完好无损地送回了后门，旁边还发现后门插销松了——怪盗 U 根本没想破坏它！' },
      { id: 'ep6_t2', npcKey: 'char_brown', npcName: '小熊布朗', coins: 40, statement: '小熊布朗：我们把前 5 块碎片拼齐了，最后一块就藏在事务所书架和窗边盆栽里！' },
      { id: 'ep6_t3', npcKey: 'char_police', npcName: '汪汪警官', coins: 50, statement: '汪汪警官：全镇只有怪盗 U 会用紫金「U」字贴纸与火漆封缄，七点钟声快响了，快找齐暗号抓住他！' },
    ],
    clues: [
      { id: 'ep6_clock', label: '贴「U」字的七点闹钟', detail: '书架下层小圆钟被重新拧到七点整，钟面上贴着怪盗 U 专属紫金「U」字贴纸，呼应「钟声敲响七下」！', rx: 0.85, ry: 0.61, r: 0.09, hitboxes: OFFICE_CLOCK_HITBOXES },
      { id: 'ep6_bottles', label: '瓶底第⑥块紫金碎片', detail: '书架上层玻璃瓶底压着印有怪盗暗纹的第⑥块碎片：「幸福配方！」', rx: 0.84, ry: 0.26, r: 0.09, hitboxes: OFFICE_BOTTLES_HITBOXES },
      { id: 'ep6_plant', label: '盆栽「U」字火漆提醒信', detail: '窗边绿叶盆栽里插着盖有「U」字紫色火漆印的折信：逐条指出后门插销松动等 3 处漏洞，提醒守护幸福配方！', rx: 0.45, ry: 0.78, r: 0.1, hitboxes: OFFICE_PLANT_HITBOXES },
    ],
    culpritName: '怪盗 U',
    culpritKey: 'char_thief',
    suspects: [
      { key: 'char_baker', name: '面包屋老板', trait: '幸福配方传承人', isCulprit: false, exoneration: '老板是被提醒加固安保的人，没有紫金「U」字贴纸与火漆！' },
      { key: 'char_police', name: '汪汪警官', trait: '小镇守护警官', isCulprit: false, exoneration: '警官一直在追捕怪盗，不会把「U」字碎片藏在玻璃瓶底！' },
      { key: 'char_brown', name: '小熊布朗', trait: '呼噜宝的好搭档', isCulprit: false, exoneration: '布朗陪你一路侦破 6 个案件，一直在你身边！' },
      { key: 'char_thief', name: '怪盗 U', trait: '嘴硬心软 · 紫金「U」字火漆', isCulprit: true, exoneration: '' },
    ],
    deduction: {
      question: '第 6 话终极谜案中，事务所闹钟再次停在 7 点，凭什么能断定这次不是布朗而是怪盗 U？',
      options: [
        {
          id: 'ep6_d1',
          text: '因为第 3 话闹钟停在 7 点是布朗干的，所以这次一定还是布朗在藏东西。',
          ok: false,
          msg: '推理有误（-15 推理分）：看清闹钟表面的紫金「U」字贴纸和盆栽里的紫火漆信！这次和第 3 话完全不同！',
        },
        {
          id: 'ep6_d2',
          text: '闹钟贴有紫金「U」字贴纸，盆栽藏有「U」字紫火漆防盗提醒信并点出后门插销松动，正是怪盗 U 的华丽挑战！',
          ok: true,
          msg: '推理成立（+25 推理分）！专属「U」字贴纸 + 紫火漆防盗信，完美揭开终极篇真相！',
        },
        {
          id: 'ep6_d3',
          text: '窗边玻璃罐碎了一角，说明是风把窗户吹开导致的意外，根本没有人潜入。',
          ok: false,
          msg: '推理有误（-15 推理分）：风不可能把闹钟调回 7 点贴上「U」字贴纸，更不可能在盆栽里放紫火漆信！',
        },
      ],
    },
    continuityTease: '第一季圆满收官：6 块「幸福胡萝卜」碎片全部集齐，小镇安防全面升级，呼噜宝与怪盗 U 约定下一季再战！',
    contraRounds: [
      {
        statement: '「哼，我只是爱捣乱的怪盗，才没有和你们定什么七点钟的约定！」',
        evidences: [
          { clueId: 'ep6_clock', label: '贴「U」字的七点闹钟', ok: true, msg: '呼噜！等等！书架下层被重新拧到七点整的小圆钟上，正贴着你专属的紫金「U」字贴纸，和预告函「钟声敲响七下」分秒不差！' },
          { clueId: 'ep6_bottles', label: '瓶底第⑥块紫金碎片', ok: false, msg: '玻璃瓶底是最后一块碎片，哪件物证直接贴着「U」字并指向「七点钟」？' },
          { clueId: 'ep6_plant', label: '盆栽「U」字火漆提醒信', ok: false, msg: '提醒信证明你的好意，先戳穿“没有七点约定”！' },
        ],
      },
      {
        statement: '「别自作多情了！我才不管什么面包屋后门插销和幸福配方呢！」',
        evidences: [
          { clueId: 'ep6_clock', label: '贴「U」字的七点闹钟', ok: false, msg: '小圆钟证明约定时间，哪件盖着你「U」字火漆的物证写着提醒修后门？' },
          { clueId: 'ep6_plant', label: '盆栽「U」字火漆提醒信', ok: true, msg: '呼噜！等等！窗边盆栽里这封盖着你「U」字紫色火漆印的信已经说出全部真心——谢谢你暗中帮小镇守住幸福配方！' },
          { clueId: 'ep6_bottles', label: '瓶底第⑥块紫金碎片', ok: false, msg: '碎片只写了四个字，哪封带「U」字火漆的信详细写了修后门插销？' },
        ],
      },
    ],
    puzzleType: 'wire_circuit',
    puzzleTitle: '3×3 防盗激光电网校准',
    maze: MAZE_C,
  },
];
