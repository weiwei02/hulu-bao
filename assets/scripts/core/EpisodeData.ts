import type { ComicSceneKey, CharacterSpriteKey } from './ComicAssets';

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
  contraRounds: EpisodeContraRound[];
  maze: EpisodeMaze;
  fragment: string;
}

// ===== 1. 面包屋场景（bakery_scene_comic.jpg）像素级多圆热区 =====
const BAKERY_FLOUR_PAW_HITBOXES: ClueHitbox[] = [
  { rx: 0.19, ry: 0.79, r: 0.085 }, // 打翻的白面粉袋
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
  { rx: 0.83, ry: 0.68, r: 0.085 }, // 蓝色大邮筒上部
  { rx: 0.83, ry: 0.77, r: 0.08 },  // 蓝色大邮筒下部
];

const TOWN_BIKE_HITBOXES: ClueHitbox[] = [
  { rx: 0.60, ry: 0.69, r: 0.08 },  // 自行车前轮与车架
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
 * 全部 6 话 100% 图文吻合的严谨推理剧本库：
 * - 严格按每个角色立绘真实像素（光脚爪 vs 系带皮鞋 vs 短靴 vs 沾白粉黑皮鞋）写证言与排除法
 * - 3 张不同场景（面包屋 / 商业街 / 事务所）轮换搜证，每话都有独立动机与真凶/当事人
 * - 绝不把面包屋地板上的四趾动物爪印胡扯成人类皮鞋印！
 */
export const EPISODES: EpisodeDef[] = [
  {
    id: 1,
    title: '第 1 话 · 胡萝卜面包屋失窃案',
    shortTitle: '1 · 面包屋失窃',
    hook: '招牌紫薯派不翼而飞，面粉袋被打翻，地板留着动物爪印，柜台前还落着礼盒蓝丝带。',
    mainScene: 'office',
    investigateScene: 'bakery',
    fragment: '预告函碎片 ①：「当胡萝卜」',
    introBeats: [
      { scene: 'office', speaker: '呼噜宝', speakerKey: 'char_pupu', partnerKey: 'char_brown', text: '嗯~呼噜呼噜，胡萝卜面包屋寄来了紧急求助信！' },
      { scene: 'office', speaker: '小熊布朗', speakerKey: 'char_brown', partnerKey: 'char_pupu', text: '老板说招牌派被整只偷走了，但求助信里连派是什么馅都没对外公开！' },
      { scene: 'bakery', speaker: '面包屋老板', speakerKey: 'char_baker', partnerKey: 'char_pupu', text: '我刚转身拿托盘，派就没了！我光着脚踩过打翻的面粉追出门，也没追上！' },
      { scene: 'bakery', speaker: '呼噜宝', speakerKey: 'char_pupu', partnerKey: 'char_baker', text: '先去小镇听 3 位证言，再进屋找 3 件能直接锁定真凶的铁证！' },
    ],
    testimonies: [
      { id: 'ep1_t1', npcKey: 'char_baker', npcName: '面包屋老板', coins: 20, statement: '面包屋老板：地上爪印是我光脚追出去踩的！而且我没对外说过失窃的是紫薯馅，也没说派盒系着蓝丝带！' },
      { id: 'ep1_t2', npcKey: 'char_brown', npcName: '小熊布朗', coins: 20, statement: '小熊布朗：我一直陪呼噜宝在事务所；刚才看见穿黑皮鞋的怪盗 U 从后巷溜走，鞋面沾满白面粉！' },
      { id: 'ep1_t3', npcKey: 'char_police', npcName: '汪汪警官', coins: 30, statement: '汪汪警官：我一直在街口巡逻，深棕皮鞋干干净净；拦下怪盗 U 时，他手里正托着一只金黄酥派！' },
    ],
    clues: [
      { id: 'ep1_card', label: '面粉里的「U」字紫卡', detail: '打翻的白面粉堆里掉着一张印有「U」字的紫色预告卡，正是怪盗 U 逃跑撞翻面粉袋时遗落的！', rx: 0.21, ry: 0.81, r: 0.1, hitboxes: BAKERY_FLOUR_PAW_HITBOXES },
      { id: 'ep1_ribbon', label: '扯散的礼盒蓝丝带', detail: '原本系在紫薯派礼盒上的蓝丝带，被人仓促拆开垂落在柜台前！', rx: 0.30, ry: 0.60, r: 0.1, hitboxes: BAKERY_RIBBON_HITBOXES },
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
    contraRounds: [
      {
        statement: '「嘻嘻，我根本没进过面包屋，你们丢了什么我一无所知！再说紫薯泥馅太甜了，我才不稀罕！」',
        evidences: [
          { clueId: 'ep1_spoon', label: '紫薯泥木勺', ok: true, msg: '呼噜！等等！老板根本没公开过失窃的是什么馅，派外皮也是金黄色的！你若没进屋见过这把「紫薯泥木勺」，怎么知道里面是紫薯馅？！' },
          { clueId: 'ep1_card', label: '面粉里的「U」字紫卡', ok: false, msg: '紫卡能证明你碰翻过面粉袋，但哪件物证直接戳穿他说漏嘴知道“紫薯泥馅”？' },
          { clueId: 'ep1_ribbon', label: '扯散的礼盒蓝丝带', ok: false, msg: '蓝丝带说明礼盒被拆开，先抓住他说漏嘴的“紫薯泥馅”！' },
        ],
      },
      {
        statement: '「切，我只是在窗外闻到香味猜的！我绝对没踏进屋里碰翻面粉袋，鞋上白灰是路边蹭的！」',
        evidences: [
          { clueId: 'ep1_spoon', label: '紫薯泥木勺', ok: false, msg: '木勺已经戳穿他知道紫薯馅了，现在要用直指他本人进过屋的物理铁证！' },
          { clueId: 'ep1_card', label: '面粉里的「U」字紫卡', ok: true, msg: '呼噜！等等！你撞翻面粉袋时把印着「U」字的紫色预告卡掉进了白面粉里，加上你黑皮鞋鞋面沾的白面粉，铁证如山！' },
          { clueId: 'ep1_ribbon', label: '扯散的礼盒蓝丝带', ok: false, msg: '蓝丝带本身没有署名，哪件在面粉里发现的物证直接指向怪盗 U 本人？' },
        ],
      },
    ],
    maze: MAZE_A,
  },
  {
    id: 2,
    title: '第 2 话 · 商业街匿名预告函',
    shortTitle: '2 · 匿名预告函',
    hook: '商业街蓝色邮筒里突然冒出一张匿名预告函，究竟是谁偷偷投进去的？',
    mainScene: 'town',
    investigateScene: 'town',
    fragment: '预告函碎片 ②：「在钟声」',
    introBeats: [
      { scene: 'town', speaker: '呼噜宝', speakerKey: 'char_pupu', partnerKey: 'char_brown', text: '第 2 话！商业街的蓝色邮筒里竟然出现了一张神秘预告函！' },
      { scene: 'town', speaker: '小熊布朗', speakerKey: 'char_brown', partnerKey: 'char_pupu', text: '信封上写着「在钟声」，但字迹稚嫩，好像不是怪盗 U 的笔迹！' },
      { scene: 'town', speaker: '汪汪警官', speakerKey: 'char_police', partnerKey: 'char_pupu', text: '我封锁了邮筒周边，请呼噜宝在商业街现场找出 3 处线索查明投信人！' },
    ],
    testimonies: [
      { id: 'ep2_t1', npcKey: 'char_baker', npcName: '面包屋老板', coins: 25, statement: '面包屋老板：我一直在店内烤面包，只看见有人推着蓝灰自行车在蓝色邮筒边鬼鬼祟祟！' },
      { id: 'ep2_t2', npcKey: 'char_brown', npcName: '小熊布朗', coins: 25, statement: '小熊布朗：我听花盆边的小黄鸭嘎嘎叫，说投信的人系着浅蓝领巾、胸前还挂着相机！' },
      { id: 'ep2_t3', npcKey: 'char_police', npcName: '汪汪警官', coins: 30, statement: '汪汪警官：投信人还顺手给邮筒拍了照，明显是个爱记录的熟人！' },
    ],
    clues: [
      { id: 'ep2_mailbox', label: '蓝色大邮筒', detail: '邮筒投递口夹着半张写着「实战演练」的草稿纸，墨迹还没干！', rx: 0.83, ry: 0.72, r: 0.1, hitboxes: TOWN_MAILBOX_HITBOXES },
      { id: 'ep2_bike', label: '台阶旁的自行车', detail: '停在蓝色建筑门口的蓝灰自行车，车筐里放着一张棕色贝雷帽同色系的速写地图！', rx: 0.62, ry: 0.69, r: 0.1, hitboxes: TOWN_BIKE_HITBOXES },
      { id: 'ep2_duck', label: '花盆里的小黄鸭', detail: '花盆里探头的小黄鸭全程目击：投信人戴棕色贝雷帽、系浅蓝领巾，还举着相机拍照！', rx: 0.93, ry: 0.72, r: 0.09, hitboxes: TOWN_DUCK_HITBOXES },
    ],
    culpritName: '见习小助手',
    culpritKey: 'char_apprentice',
    suspects: [
      { key: 'char_baker', name: '面包屋老板', trait: '白厨师帽 · 棕色围裙', isCulprit: false, exoneration: '老板戴白厨师帽、没系浅蓝领巾，也没有相机！' },
      { key: 'char_police', name: '汪汪警官', trait: '深蓝警帽 · 银色口哨', isCulprit: false, exoneration: '警官穿深蓝制服戴警帽，胸前是口哨不是相机！' },
      { key: 'char_brown', name: '小熊布朗', trait: '灰蓝格纹帽 · 笔记本', isCulprit: false, exoneration: '布朗戴灰蓝格纹报童帽、拿笔记本而非相机！' },
      { key: 'char_apprentice', name: '见习小助手', trait: '棕色贝雷帽 · 浅蓝领巾 · 相机', isCulprit: true, exoneration: '' },
    ],
    contraRounds: [
      {
        statement: '「呼噜宝前辈，我只是路过买面包，根本没靠近过那个蓝色邮筒！」',
        evidences: [
          { clueId: 'ep2_duck', label: '花盆里的小黄鸭', ok: true, msg: '呼噜！等等！花盆里的小黄鸭亲眼看见戴棕色贝雷帽、系浅蓝领巾还拿相机的人在邮筒边拍照！' },
          { clueId: 'ep2_bike', label: '台阶旁的自行车', ok: false, msg: '自行车说明你停在街边，哪条线索直接证明你靠近过邮筒？' },
          { clueId: 'ep2_mailbox', label: '蓝色大邮筒', ok: false, msg: '邮筒里有草稿纸，但哪条目击线索直接锁定你的人特征？' },
        ],
      },
      {
        statement: '「好吧我路过邮筒了，但那张预告函绝对不是我写的恶作剧！」',
        evidences: [
          { clueId: 'ep2_duck', label: '花盆里的小黄鸭', ok: false, msg: '小黄鸭已经证明你在邮筒旁，现在要戳穿“不是我写的”！' },
          { clueId: 'ep2_mailbox', label: '蓝色大邮筒', ok: true, msg: '呼噜！等等！邮筒口夹着半张写着「实战演练」的草稿纸，原来你想给侦探出题呀！' },
          { clueId: 'ep2_bike', label: '台阶旁的自行车', ok: false, msg: '自行车证明你骑车来过，哪件物证直接写着「实战演练」？' },
        ],
      },
    ],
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
      { scene: 'office', speaker: '呼噜宝', speakerKey: 'char_pupu', partnerKey: 'char_police', text: '别急，仔细搜查事务所书架上的 3 处线索，真相马上水落石出！' },
    ],
    testimonies: [
      { id: 'ep3_t1', npcKey: 'char_baker', npcName: '面包屋老板', coins: 25, statement: '面包屋老板：我一整天都在面包屋看火，压根没踏进过侦探事务所！' },
      { id: 'ep3_t2', npcKey: 'char_brown', npcName: '小熊布朗', coins: 25, statement: '小熊布朗：呃……早上七点我确实在事务所整理笔记，但、但我什么也没碰！' },
      { id: 'ep3_t3', npcKey: 'char_police', npcName: '汪汪警官', coins: 35, statement: '汪汪警官：我早上路过窗外时，看见有人在书架前拿着铅笔写便条，把小闹钟碰停在七点了！' },
    ],
    clues: [
      { id: 'ep3_archive', label: '顶层旧档案箱', detail: '书架最顶层的棕色档案箱盖子微微掀开，庆典备用钥匙原本就锁在里面！', rx: 0.88, ry: 0.08, r: 0.1, hitboxes: OFFICE_ARCHIVE_HITBOXES },
      { id: 'ep3_clock', label: '停在七点的小圆钟', detail: '书架下层书堆上的圆形小闹钟停在七点整，背后粘着几根深棕色熊毛！', rx: 0.85, ry: 0.61, r: 0.09, hitboxes: OFFICE_CLOCK_HITBOXES },
      { id: 'ep3_bottles', label: '上层玻璃瓶与便条', detail: '玻璃瓶旁压着一张铅笔速写便条：「防怪盗，先转移钥匙」，笔迹工整！', rx: 0.84, ry: 0.26, r: 0.09, hitboxes: OFFICE_BOTTLES_HITBOXES },
    ],
    culpritName: '小熊布朗',
    culpritKey: 'char_brown',
    suspects: [
      { key: 'char_baker', name: '面包屋老板', trait: '一直守在烤炉旁', isCulprit: false, exoneration: '老板一整天都在面包屋看火，且手里端的是派盘而非铅笔！' },
      { key: 'char_police', name: '汪汪警官', trait: '窗外巡逻的柴犬警官', isCulprit: false, exoneration: '警官一直戴白手套在窗外巡逻，没有在书架旁留铅笔便条！' },
      { key: 'char_apprentice', name: '见习小助手', trait: '背相机的少年', isCulprit: false, exoneration: '见习小助手没有深棕色熊毛，也没在早上七点进过事务所！' },
      { key: 'char_brown', name: '小熊布朗', trait: '深棕熊毛 · 手持笔记本铅笔', isCulprit: true, exoneration: '' },
    ],
    contraRounds: [
      {
        statement: '「呼噜宝先生，我早上七点只是在窗边看书，根本没碰过书架上的东西！」',
        evidences: [
          { clueId: 'ep3_clock', label: '停在七点的小圆钟', ok: true, msg: '呼噜！等等！书架下层停在七点整的小圆钟背后，粘着你的深棕色熊毛！' },
          { clueId: 'ep3_archive', label: '顶层旧档案箱', ok: false, msg: '档案箱说明钥匙丢了，哪件物证直接关联早上七点与熊毛？' },
          { clueId: 'ep3_bottles', label: '上层玻璃瓶与便条', ok: false, msg: '便条说明动机，先用七点小圆钟戳穿他没碰书架！' },
        ],
      },
      {
        statement: '「呜……就算我不小心碰到了闹钟，我也绝对没拿走档案箱里的钥匙！」',
        evidences: [
          { clueId: 'ep3_clock', label: '停在七点的小圆钟', ok: false, msg: '小圆钟证明时间，现在要拿出证明你“转移钥匙”的铁证！' },
          { clueId: 'ep3_bottles', label: '上层玻璃瓶与便条', ok: true, msg: '呼噜！等等！玻璃瓶旁你用铅笔写的「防怪盗，先转移钥匙」便条都在这儿啦！原来你是怕怪盗偷走，哈哈！' },
          { clueId: 'ep3_archive', label: '顶层旧档案箱', ok: false, msg: '档案箱只是空了，哪件物证直接写着你把钥匙转移了？' },
        ],
      },
    ],
    maze: MAZE_C,
  },
  {
    id: 4,
    title: '第 4 话 · 深夜爪印的真相！',
    shortTitle: '4 · 深夜爪印之谜',
    hook: '打烊后面包屋的玻璃罩被掀翻、紫薯泥被吃空，大家直呼怪盗来了，但地板上竟全是光脚爪印！',
    mainScene: 'bakery',
    investigateScene: 'bakery',
    fragment: '预告函碎片 ④：「之际，」',
    introBeats: [
      { scene: 'bakery', speaker: '面包屋老板', speakerKey: 'char_baker', partnerKey: 'char_pupu', text: '呼噜宝快救命！昨晚锁好门，今早发现玻璃蛋糕罩被掀翻，紫薯泥全没了！' },
      { scene: 'bakery', speaker: '汪汪警官', speakerKey: 'char_police', partnerKey: 'char_pupu', text: '大家都在怀疑怪盗 U，可是呼噜宝你看地板——怎么全是圆圆的四趾爪印？！' },
      { scene: 'bakery', speaker: '呼噜宝', speakerKey: 'char_pupu', partnerKey: 'char_baker', text: '有意思！穿皮鞋的人绝不可能踩出光脚四趾爪印！立刻搜查面包屋 3 处物证！' },
    ],
    testimonies: [
      { id: 'ep4_t1', npcKey: 'char_baker', npcName: '面包屋老板', coins: 30, statement: '面包屋老板：我昨晚试做新配方困得睁不开眼，一觉睡到天亮，肯定是穿黑皮鞋的怪盗偷吃的！' },
      { id: 'ep4_t2', npcKey: 'char_brown', npcName: '小熊布朗', coins: 30, statement: '小熊布朗：我昨晚一直睡在事务所，而且地板上这些大号四趾爪印比我的小熊爪大多了！' },
      { id: 'ep4_t3', npcKey: 'char_police', npcName: '汪汪警官', coins: 35, statement: '汪汪警官：门窗从里面反锁得严严实实，穿皮鞋的怪盗 U 和穿短靴的小助手根本进不来！' },
    ],
    clues: [
      { id: 'ep4_paw', label: '地板白色四趾爪印', detail: '从面粉袋直通柜台的大号光脚四趾爪印——全程没有任何皮鞋或短靴印！', rx: 0.21, ry: 0.84, r: 0.1, hitboxes: BAKERY_FLOUR_PAW_HITBOXES },
      { id: 'ep4_dome', label: '翻倒蛋糕罩与空瓷盘', detail: '玻璃蛋糕罩被掀在一旁，瓷盘里的试吃派被吃得干干净净，只剩碎屑！', rx: 0.48, ry: 0.44, r: 0.1, hitboxes: BAKERY_DOME_HITBOXES },
      { id: 'ep4_spoon', label: '紫薯泥木勺', detail: '柜台正中沾满紫薯泥的木勺，勺柄还留着面粉围裙蹭上的白粉！', rx: 0.56, ry: 0.51, r: 0.1, hitboxes: BAKERY_SPOON_HITBOXES },
    ],
    culpritName: '面包屋老板',
    culpritKey: 'char_baker',
    suspects: [
      { key: 'char_thief', name: '怪盗 U', trait: '穿黑皮鞋 · 室外活动', isCulprit: false, exoneration: '怪盗 U 穿的是黑皮鞋，绝对踩不出光脚大号四趾爪印，而且门是从里面反锁的！' },
      { key: 'char_police', name: '汪汪警官', trait: '穿深棕系带皮鞋', isCulprit: false, exoneration: '警官穿系带皮鞋，不可能留下光脚四趾爪印！' },
      { key: 'char_apprentice', name: '见习小助手', trait: '穿棕色系带短靴', isCulprit: false, exoneration: '见习小助手穿棕色短靴，同样不可能留下光脚爪印！' },
      { key: 'char_baker', name: '面包屋老板', trait: '光脚大圆爪 · 围裙沾白粉', isCulprit: true, exoneration: '' },
    ],
    contraRounds: [
      {
        statement: '「不可能！我一觉睡到天亮，肯定是穿黑皮鞋的怪盗 U 溜进来偷吃的！」',
        evidences: [
          { clueId: 'ep4_paw', label: '地板白色四趾爪印', ok: true, msg: '呼噜！等等！地上清清楚楚全是大号光脚四趾爪印，穿黑皮鞋的怪盗根本踩不出来，这正是您自己的大脚爪！' },
          { clueId: 'ep4_dome', label: '翻倒蛋糕罩与空瓷盘', ok: false, msg: '空瓷盘证明派被吃了，哪件物证能证明不是穿皮鞋的怪盗干的？' },
          { clueId: 'ep4_spoon', label: '紫薯泥木勺', ok: false, msg: '木勺证明有人试吃，先用脚印戳穿“穿皮鞋的怪盗”之说！' },
        ],
      },
      {
        statement: '「哎呀……就算我半夜迷糊走过厨房，我肯定没动过紫薯泥呀！」',
        evidences: [
          { clueId: 'ep4_paw', label: '地板白色四趾爪印', ok: false, msg: '爪印证明您走过厨房，哪件物证证明您亲手舀了紫薯泥？' },
          { clueId: 'ep4_spoon', label: '紫薯泥木勺', ok: true, msg: '呼噜！等等！木勺柄上沾着您围裙蹭下的白面粉，您昨晚梦游试吃新配方太投入啦！' },
          { clueId: 'ep4_dome', label: '翻倒蛋糕罩与空瓷盘', ok: false, msg: '蛋糕罩被掀开了，但哪件工具直接用来舀紫薯泥？' },
        ],
      },
    ],
    maze: MAZE_A,
  },
  {
    id: 5,
    title: '第 5 话 · 真正的怪盗预告函',
    shortTitle: '5 · 真正预告函',
    hook: '商业街邮筒再次出现紫色火漆预告函，这次面包店橱窗外留下了白手套指印！',
    mainScene: 'town',
    investigateScene: 'town',
    fragment: '预告函碎片 ⑤：「请守护」',
    introBeats: [
      { scene: 'town', speaker: '呼噜宝', speakerKey: 'char_pupu', partnerKey: 'char_brown', text: '第 5 话！这次不是小助手的演练，蓝色邮筒里出现了带紫色火漆的真预告函！' },
      { scene: 'town', speaker: '小熊布朗', speakerKey: 'char_brown', partnerKey: 'char_pupu', text: '碎片已经拼到「当胡萝卜在钟声敲响七下之际，请守护……」！' },
      { scene: 'town', speaker: '呼噜宝', speakerKey: 'char_pupu', partnerKey: 'char_brown', text: '快在商业街找出 3 处实证，锁定真正留下预告函的人！' },
    ],
    testimonies: [
      { id: 'ep5_t1', npcKey: 'char_baker', npcName: '面包屋老板', coins: 30, statement: '面包屋老板：刚才有个戴黑眼罩和紫黑礼帽的人在橱窗外站了很久，还戴着白手套！' },
      { id: 'ep5_t2', npcKey: 'char_brown', npcName: '小熊布朗', coins: 30, statement: '小熊布朗：花盆里的小黄鸭看到那人披着紫衬黑披风，往小巷深处闪去！' },
      { id: 'ep5_t3', npcKey: 'char_police', npcName: '汪汪警官', coins: 40, statement: '汪汪警官：蓝色邮筒里的预告函盖着紫色火漆印，这绝对是怪盗 U 本尊！' },
    ],
    clues: [
      { id: 'ep5_mailbox', label: '紫色火漆邮筒', detail: '蓝色大邮筒里静静躺着盖有紫色火漆印的正式预告函！', rx: 0.83, ry: 0.72, r: 0.1, hitboxes: TOWN_MAILBOX_HITBOXES },
      { id: 'ep5_window', label: '面包店橱窗', detail: '胡萝卜面包店玻璃橱窗外留着白手套贴近张望的轻浅指印！', rx: 0.20, ry: 0.60, r: 0.1, hitboxes: TOWN_WINDOW_HITBOXES },
      { id: 'ep5_duck', label: '目击小黄鸭', detail: '花盆里的小黄鸭清晰目击：戴紫黑礼帽、穿紫衬披风的身影刚从邮筒旁闪进小巷！', rx: 0.93, ry: 0.72, r: 0.09, hitboxes: TOWN_DUCK_HITBOXES },
    ],
    culpritName: '怪盗 U',
    culpritKey: 'char_thief',
    suspects: [
      { key: 'char_baker', name: '面包屋老板', trait: '在橱窗内看店', isCulprit: false, exoneration: '老板一直在橱窗里面，没戴白手套也没戴紫黑礼帽！' },
      { key: 'char_brown', name: '小熊布朗', trait: '随行整理线索', isCulprit: false, exoneration: '布朗没有白手套，也没有紫衬披风！' },
      { key: 'char_thief', name: '怪盗 U', trait: '紫黑礼帽 · 紫衬披风 · 白手套', isCulprit: true, exoneration: '' },
      { key: 'char_apprentice', name: '见习小助手', trait: '浅绿斗篷 · 没戴手套', isCulprit: false, exoneration: '见习小助手穿浅绿斗篷且光手拿相机，不是紫衬披风和白手套！' },
    ],
    contraRounds: [
      {
        statement: '「嘻嘻，那封信也许又是小助手的恶作剧，我根本没来过商业街！」',
        evidences: [
          { clueId: 'ep5_duck', label: '目击小黄鸭', ok: true, msg: '呼噜！等等！花盆里的小黄鸭亲眼看见你戴着紫黑礼帽、披着紫衬披风从邮筒旁闪进小巷！' },
          { clueId: 'ep5_window', label: '面包店橱窗', ok: false, msg: '橱窗指印证明有人戴白手套张望，先用直接目击证词戳穿“没来过商业街”！' },
          { clueId: 'ep5_mailbox', label: '紫色火漆邮筒', ok: false, msg: '火漆印是你的标志，哪条目击直接看到你出现在街上？' },
        ],
      },
      {
        statement: '「就算我路过商业街，我也没偷看过面包店橱窗！」',
        evidences: [
          { clueId: 'ep5_duck', label: '目击小黄鸭', ok: false, msg: '小黄鸭证明你来过街上，哪件物证在面包店橱窗上？' },
          { clueId: 'ep5_window', label: '面包店橱窗', ok: true, msg: '呼噜！等等！面包店橱窗外白手套的轻浅指印，正是你贴窗查看安保时留下的！' },
          { clueId: 'ep5_mailbox', label: '紫色火漆邮筒', ok: false, msg: '邮筒里是预告函，不能直接反驳“没看过橱窗”！' },
        ],
      },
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
      { scene: 'office', speaker: '呼噜宝', speakerKey: 'char_pupu', partnerKey: 'char_brown', text: '最终话！预告函只差最后一块碎片，怪盗 U 竟把终极谜题留在了事务所！' },
      { scene: 'office', speaker: '小熊布朗', speakerKey: 'char_brown', partnerKey: 'char_pupu', text: '原来从第 1 话到现在，他好像一直在帮我们检验小镇的安保漏洞！' },
      { scene: 'office', speaker: '呼噜宝', speakerKey: 'char_pupu', partnerKey: 'char_brown', text: '找出事务所里怪盗留下的最后 3 处暗号，当面揭开他嘴硬背后的真心吧！' },
    ],
    testimonies: [
      { id: 'ep6_t1', npcKey: 'char_baker', npcName: '面包屋老板', coins: 40, statement: '面包屋老板：仔细想想，第 1 话被拿走的派盒其实完好无损地送回了后门！' },
      { id: 'ep6_t2', npcKey: 'char_brown', npcName: '小熊布朗', coins: 40, statement: '小熊布朗：怪盗 U 把最后一块碎片藏在了事务所书架和窗边盆栽里！' },
      { id: 'ep6_t3', npcKey: 'char_police', npcName: '汪汪警官', coins: 50, statement: '汪汪警官：七点钟声快敲响了，解开最后谜题就能在迷宫里正式抓到他！' },
    ],
    clues: [
      { id: 'ep6_clock', label: '七点整小圆钟', detail: '书架下层的小圆钟被刻意调到七点整，呼应预告函「钟声敲响七下」！', rx: 0.85, ry: 0.61, r: 0.09, hitboxes: OFFICE_CLOCK_HITBOXES },
      { id: 'ep6_bottles', label: '玻璃瓶底最后碎片', detail: '书架上层玻璃瓶底压着最后一块碎片：「幸福配方！」', rx: 0.84, ry: 0.26, r: 0.09, hitboxes: OFFICE_BOTTLES_HITBOXES },
      { id: 'ep6_plant', label: '窗边盆栽感谢信', detail: '窗边绿叶盆栽泥土旁插着折好的便条：提醒老板修好后门插销，守护全镇幸福配方！', rx: 0.45, ry: 0.78, r: 0.1, hitboxes: OFFICE_PLANT_HITBOXES },
    ],
    culpritName: '怪盗 U',
    culpritKey: 'char_thief',
    suspects: [
      { key: 'char_baker', name: '面包屋老板', trait: '幸福配方传承人', isCulprit: false, exoneration: '老板是被提醒加固安保的人，不是留下预告函的怪盗！' },
      { key: 'char_police', name: '汪汪警官', trait: '小镇守护警官', isCulprit: false, exoneration: '警官一直在追捕怪盗，不会把碎片藏在玻璃瓶底！' },
      { key: 'char_brown', name: '小熊布朗', trait: '呼噜宝的好搭档', isCulprit: false, exoneration: '布朗陪你一路侦破 6 个案件，一直在你身边！' },
      { key: 'char_thief', name: '怪盗 U', trait: '嘴硬心软的神秘怪盗', isCulprit: true, exoneration: '' },
    ],
    contraRounds: [
      {
        statement: '「哼，我只是爱捣乱的怪盗，才没有定什么七点钟的约定！」',
        evidences: [
          { clueId: 'ep6_clock', label: '七点整小圆钟', ok: true, msg: '呼噜！等等！书架下层被调到七点整的小圆钟，和预告函「钟声敲响七下」分秒不差！' },
          { clueId: 'ep6_bottles', label: '玻璃瓶底最后碎片', ok: false, msg: '玻璃瓶底是最后一块碎片，哪件物证直接指向「七点钟」？' },
          { clueId: 'ep6_plant', label: '窗边盆栽感谢信', ok: false, msg: '感谢信证明你的好意，先戳穿“没有七点约定”！' },
        ],
      },
      {
        statement: '「别自作多情了！我才不管什么面包屋后门安保和幸福配方呢！」',
        evidences: [
          { clueId: 'ep6_clock', label: '七点整小圆钟', ok: false, msg: '小圆钟证明约定时间，哪件物证写着提醒修好后门？' },
          { clueId: 'ep6_plant', label: '窗边盆栽感谢信', ok: true, msg: '呼噜！等等！窗边盆栽里你留下的便条已经说出全部真心——谢谢你暗中守护幸福配方！' },
          { clueId: 'ep6_bottles', label: '玻璃瓶底最后碎片', ok: false, msg: '碎片只写了四个字，哪件物证详细写了提醒修后门？' },
        ],
      },
    ],
    maze: MAZE_C,
  },
];
