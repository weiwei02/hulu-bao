import { ComicSceneKey, CharacterSpriteKey } from './ComicAssets';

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
  /** 多圆覆盖判定区域，确保点击丝带尾端、蝴蝶结或面粉袋任意部位都能响应 */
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

// 统一复用与 bakery_scene_comic.jpg 像素严格对齐的多圆热区
const FLOUR_HITBOXES: ClueHitbox[] = [
  { rx: 0.19, ry: 0.79, r: 0.085 }, // 打翻的白面粉袋
  { rx: 0.26, ry: 0.86, r: 0.08 },  // 左侧白面粉脚印
  { rx: 0.36, ry: 0.86, r: 0.075 }, // 右侧白面粉脚印
];

const RIBBON_HITBOXES: ClueHitbox[] = [
  { rx: 0.26, ry: 0.51, r: 0.07 },  // 木桶上方蓝丝带
  { rx: 0.34, ry: 0.52, r: 0.075 }, // 柜台蝴蝶结
  { rx: 0.28, ry: 0.62, r: 0.08 },  // 垂直垂落的蓝丝带中段
  { rx: 0.31, ry: 0.72, r: 0.075 }, // 拖到地板边缘的蓝丝带尾端
];

const SPOON_HITBOXES: ClueHitbox[] = [
  { rx: 0.54, ry: 0.52, r: 0.075 }, // 紫色泥洼区域
  { rx: 0.59, ry: 0.49, r: 0.075 }, // 木勺柄部区域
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
 * 全部 6 话严谨因果逻辑剧本库（图画-证言-物证-质问 100% 一一对应）：
 * - 画面实际存在：打翻的白面粉袋与白面粉脚印、垂落在柜台前方的蓝丝带（礼盒绑带）、沾紫薯泥的木勺
 * - 怪盗 U 立绘实际存在：紫黑礼帽（紫带）、黑眼罩、紫衬披风、白手套托着金黄酥派、沾满白面粉的黑皮鞋
 * - 绝不再出现画面上看不见的虚构设定！
 */
export const EPISODES: EpisodeDef[] = [
  {
    id: 1,
    title: '第 1 话 · 胡萝卜面包屋失窃案',
    shortTitle: '1 · 面包屋失窃',
    hook: '招牌紫薯派不翼而飞，面粉袋被打翻，柜台前还落下一条蓝丝带。',
    mainScene: 'office',
    investigateScene: 'bakery',
    fragment: '预告函碎片 ①：「当胡萝卜」',
    introBeats: [
      { scene: 'office', speaker: '呼噜宝', speakerKey: 'char_pupu', partnerKey: 'char_brown', text: '嗯~呼噜呼噜，胡萝卜面包屋寄来了紧急求助信！' },
      { scene: 'office', speaker: '小熊布朗', speakerKey: 'char_brown', partnerKey: 'char_pupu', text: '刚出炉的招牌紫薯派整盘被偷走，现场只留下几样异常物品！' },
      { scene: 'bakery', speaker: '面包屋老板', speakerKey: 'char_baker', partnerKey: 'char_pupu', text: '我只转身去拿托盘，回来时紫薯派就没了，面粉袋也被打翻在地上！' },
      { scene: 'bakery', speaker: '呼噜宝', speakerKey: 'char_pupu', partnerKey: 'char_baker', text: '先去小镇听 3 位目击者证言，再回屋找出 3 处实证！' },
    ],
    testimonies: [
      { id: 'ep1_t1', npcKey: 'char_baker', npcName: '面包屋老板', coins: 20, statement: '面包屋老板：我本来用一条蓝丝带系好了派盒，转身回来只剩散落的蓝丝带！' },
      { id: 'ep1_t2', npcKey: 'char_brown', npcName: '小熊布朗', coins: 20, statement: '小熊布朗：我看到戴紫黑礼帽、穿黑披风的怪盗 U 溜进后巷，鞋面沾满白面粉！' },
      { id: 'ep1_t3', npcKey: 'char_police', npcName: '汪汪警官', coins: 30, statement: '汪汪警官：怪盗 U 手里还托着刚出炉的酥派，嘴硬说自己根本没进过面包屋！' },
    ],
    clues: [
      { id: 'ep1_boots', label: '白面粉与脚印', detail: '打翻的白面粉袋旁留着清晰的白粉脚印，和怪盗 U 鞋面沾的白面粉吻合！', rx: 0.25, ry: 0.85, r: 0.1, hitboxes: FLOUR_HITBOXES },
      { id: 'ep1_ribbon', label: '散落的蓝丝带', detail: '原本系在紫薯派礼盒上的蓝丝带，被人仓促拆开垂落在柜台前！', rx: 0.3, ry: 0.6, r: 0.1, hitboxes: RIBBON_HITBOXES },
      { id: 'ep1_spoon', label: '紫薯泥木勺', detail: '沾满新鲜紫薯泥的木勺，证明偷派的人在柜台上匆忙动过馅料！', rx: 0.56, ry: 0.51, r: 0.1, hitboxes: SPOON_HITBOXES },
    ],
    culpritName: '怪盗 U',
    culpritKey: 'char_thief',
    suspects: [
      { key: 'char_baker', name: '面包屋老板', trait: '报案受害者 · 系礼盒主人', isCulprit: false, exoneration: '老板是派的主人，且鞋面并没有像怪盗 U 那样沾满打翻的面粉！' },
      { key: 'char_police', name: '汪汪警官', trait: '后巷巡逻目击者', isCulprit: false, exoneration: '警官一直在后巷巡逻，鞋面干干净净也没捧着紫薯派！' },
      { key: 'char_thief', name: '怪盗 U', trait: '鞋面沾满白面粉 · 手托酥派', isCulprit: true, exoneration: '' },
      { key: 'char_brown', name: '小熊布朗', trait: '记录笔记的侦探助手', isCulprit: false, exoneration: '小熊布朗一直和呼噜宝在一起记笔记，有完整不在场证明！' },
    ],
    contraRounds: [
      {
        statement: '「嘻嘻，我一直在屋顶吹风，从没靠近过面粉袋，鞋面干干净净！」',
        evidences: [
          { clueId: 'ep1_spoon', label: '紫薯泥木勺', ok: false, msg: '木勺证明有人碰过紫薯泥，哪个证物能直接戳穿“没靠近面粉袋”？' },
          { clueId: 'ep1_boots', label: '白面粉与脚印', ok: true, msg: '呼噜！等等！地上打翻的白面粉袋和脚印，正好吻合你鞋面上沾满的白面粉！' },
          { clueId: 'ep1_ribbon', label: '散落的蓝丝带', ok: false, msg: '蓝丝带说明礼盒被拆开过，先拿出反驳“没靠近面粉袋”的铁证！' },
        ],
      },
      {
        statement: '「就算我踩了面粉，我可没拆过派盒上的礼带！」',
        evidences: [
          { clueId: 'ep1_boots', label: '白面粉与脚印', ok: false, msg: '面粉已经证明你进过屋啦，现在需要能反驳“没拆派盒礼带”的物证！' },
          { clueId: 'ep1_ribbon', label: '散落的蓝丝带', ok: true, msg: '呼噜！等等！老板系在派盒上的蓝丝带被扯落在柜台前，铁证如山！' },
          { clueId: 'ep1_spoon', label: '紫薯泥木勺', ok: false, msg: '木勺证明动过馅料，但哪件物证直接反驳“没拆礼带”？' },
        ],
      },
    ],
    maze: MAZE_A,
  },
  {
    id: 2,
    title: '第 2 话 · 消失的甜蜜胡萝卜蛋糕',
    shortTitle: '2 · 胡萝卜蛋糕',
    hook: '庆典蛋糕在运送途中失踪，柜台前落着礼盒蓝丝带和带紫薯泥的木勺。',
    mainScene: 'town',
    investigateScene: 'bakery',
    fragment: '预告函碎片 ②：「在钟声」',
    introBeats: [
      { scene: 'town', speaker: '呼噜宝', speakerKey: 'char_pupu', partnerKey: 'char_brown', text: '第 2 话开演！商业街准备庆典用的蛋糕夹心不见了！' },
      { scene: 'town', speaker: '小熊布朗', speakerKey: 'char_brown', partnerKey: 'char_pupu', text: '路边小鸭子似乎看见有人躲进面包屋后仓！' },
      { scene: 'bakery', speaker: '面包屋老板', speakerKey: 'char_baker', partnerKey: 'char_pupu', text: '蛋糕盒子上的蓝丝带被解开，夹心被人挖走了一半！' },
    ],
    testimonies: [
      { id: 'ep2_t1', npcKey: 'char_baker', npcName: '面包屋老板', coins: 25, statement: '面包屋老板：我刚把庆典蛋糕放凉，蓝丝带结解开后夹心就少了一半！' },
      { id: 'ep2_t2', npcKey: 'char_brown', npcName: '小熊布朗', coins: 25, statement: '小熊布朗：见习小助手看见后门闪过戴紫黑礼帽的怪盗 U，鞋上白粉明显！' },
      { id: 'ep2_t3', npcKey: 'char_police', npcName: '汪汪警官', coins: 30, statement: '汪汪警官：怪盗 U 正往地下迷宫方向跑，台面上还丢着一把沾馅的木勺！' },
    ],
    clues: [
      { id: 'ep2_sugar', label: '白粉与脚印', detail: '打翻的白面粉袋旁留着清晰脚印，和怪盗 U 沾粉的鞋面一致！', rx: 0.25, ry: 0.85, r: 0.1, hitboxes: FLOUR_HITBOXES },
      { id: 'ep2_silk', label: '解开的蓝丝带', detail: '庆典蛋糕礼盒上的蓝丝带，被匆忙解开垂落到柜台前！', rx: 0.3, ry: 0.6, r: 0.1, hitboxes: RIBBON_HITBOXES },
      { id: 'ep2_scoop', label: '紫薯泥木勺', detail: '挖走蛋糕夹心后丢在柜台上的木勺，沾着鲜艳的紫薯泥！', rx: 0.56, ry: 0.51, r: 0.1, hitboxes: SPOON_HITBOXES },
    ],
    culpritName: '怪盗 U',
    culpritKey: 'char_thief',
    suspects: [
      { key: 'char_baker', name: '面包屋老板', trait: '接电话的蛋糕师', isCulprit: false, exoneration: '老板当时在柜台接电话，不会偷挖自己做的庆典蛋糕！' },
      { key: 'char_brown', name: '小熊布朗', trait: '查证笔记的小熊', isCulprit: false, exoneration: '布朗戴的是灰蓝格纹报童帽，鞋上也没有沾白粉！' },
      { key: 'char_police', name: '汪汪警官', trait: '追查逃犯的警官', isCulprit: false, exoneration: '警官一直在街口指挥交通，鞋面干干净净！' },
      { key: 'char_thief', name: '怪盗 U', trait: '紫黑礼帽 · 鞋面沾白粉', isCulprit: true, exoneration: '' },
    ],
    contraRounds: [
      {
        statement: '「庆典蛋糕太甜了，我根本没用勺子挖过夹心！」',
        evidences: [
          { clueId: 'ep2_scoop', label: '紫薯泥木勺', ok: true, msg: '呼噜！等等！台面正中这把沾满紫薯泥的木勺，正是偷吃证据！' },
          { clueId: 'ep2_sugar', label: '白粉与脚印', ok: false, msg: '白粉证明进过屋，哪件证物能直接戳穿“没挖过夹心”？' },
          { clueId: 'ep2_silk', label: '解开的蓝丝带', ok: false, msg: '蓝丝带说明礼盒被解开，先选挖夹心的直接工具！' },
        ],
      },
      {
        statement: '「那又怎样？礼盒上的丝带可不是我解开的！」',
        evidences: [
          { clueId: 'ep2_scoop', label: '紫薯泥木勺', ok: false, msg: '木勺证明偷吃，现在要用礼盒蓝丝带反驳他！' },
          { clueId: 'ep2_sugar', label: '白粉与脚印', ok: false, msg: '白粉对应鞋面，哪件证物本来系在礼盒上？' },
          { clueId: 'ep2_silk', label: '解开的蓝丝带', ok: true, msg: '呼噜！等等！这根被扯乱的蓝丝带就挂在柜台边，你的借口破啦！' },
        ],
      },
    ],
    maze: MAZE_B,
  },
  {
    id: 3,
    title: '第 3 话 · 小偷的甜蜜秘密',
    shortTitle: '3 · 甜蜜秘密',
    hook: '街角收到新预告函，现场再次留下打翻的面粉和垂落的蓝丝带！',
    mainScene: 'office',
    investigateScene: 'bakery',
    fragment: '预告函碎片 ③：「敲响七下」',
    introBeats: [
      { scene: 'office', speaker: '小熊布朗', speakerKey: 'char_brown', partnerKey: 'char_pupu', text: '呼噜宝先生，新线索拼出了「在钟声敲响七下」的预告词！' },
      { scene: 'office', speaker: '呼噜宝', speakerKey: 'char_pupu', partnerKey: 'char_brown', text: '对手越来越狡猾了，不过现场物证永远不会说谎！' },
      { scene: 'bakery', speaker: '汪汪警官', speakerKey: 'char_police', partnerKey: 'char_pupu', text: '嫌犯刚逃进里屋，我们必须先找出他的破绽再当面对质！' },
    ],
    testimonies: [
      { id: 'ep3_t1', npcKey: 'char_baker', npcName: '面包屋老板', coins: 25, statement: '面包屋老板：面粉袋被打翻时，我听见急促的皮鞋声奔向后门！' },
      { id: 'ep3_t2', npcKey: 'char_brown', npcName: '小熊布朗', coins: 25, statement: '小熊布朗：我对比过旧案记录，现场又一次留下了蓝丝带礼带！' },
      { id: 'ep3_t3', npcKey: 'char_police', npcName: '汪汪警官', coins: 35, statement: '汪汪警官：门锁没有被撬坏，怪盗 U 鞋面上的白面粉还没拍干净！' },
    ],
    clues: [
      { id: 'ep3_prints', label: '白粉与脚印', detail: '打翻的白面粉和直通出口的脚印，与怪盗 U 鞋面上的白粉完全一致！', rx: 0.25, ry: 0.85, r: 0.1, hitboxes: FLOUR_HITBOXES },
      { id: 'ep3_ribbon', label: '垂落的蓝丝带', detail: '打着蝴蝶结垂在柜台前的蓝丝带，和前两话的拆盒手法如出一辙！', rx: 0.3, ry: 0.6, r: 0.1, hitboxes: RIBBON_HITBOXES },
      { id: 'ep3_spoon', label: '紫薯泥木勺', detail: '沾着紫薯泥馅料的木勺，被匆忙丢在柜台中央！', rx: 0.56, ry: 0.51, r: 0.1, hitboxes: SPOON_HITBOXES },
    ],
    culpritName: '怪盗 U',
    culpritKey: 'char_thief',
    suspects: [
      { key: 'char_police', name: '汪汪警官', trait: '守在正门的警官', isCulprit: false, exoneration: '警官一直守在正门外，鞋面上没有沾面粉！' },
      { key: 'char_thief', name: '怪盗 U', trait: '鞋沾白粉 · 手捧酥派', isCulprit: true, exoneration: '' },
      { key: 'char_baker', name: '面包屋老板', trait: '打理糖罐的老板', isCulprit: false, exoneration: '老板不会拆散自己刚绑好的蓝丝带礼盒！' },
      { key: 'char_brown', name: '小熊布朗', trait: '整理档案的小熊', isCulprit: false, exoneration: '布朗当时和呼噜宝在事务所整理前两话的证物！' },
    ],
    contraRounds: [
      {
        statement: '「这次我只是散步经过，从没踩进打翻的面粉堆！」',
        evidences: [
          { clueId: 'ep3_prints', label: '白粉与脚印', ok: true, msg: '呼噜！等等！地上打翻的白面粉袋与脚印，正好对应你鞋面上的白粉！' },
          { clueId: 'ep3_spoon', label: '紫薯泥木勺', ok: false, msg: '木勺证明碰过紫薯馅，哪件证物能反驳“没踩面粉”？' },
          { clueId: 'ep3_ribbon', label: '垂落的蓝丝带', ok: false, msg: '丝带能印证拆盒手法，反驳踩面粉要靠脚印！' },
        ],
      },
      {
        statement: '「随你怎么说，我才没有动过装点心的蓝丝带礼盒！」',
        evidences: [
          { clueId: 'ep3_prints', label: '白粉与脚印', ok: false, msg: '脚印说明踩过面粉，哪件证物是礼盒上留下的？' },
          { clueId: 'ep3_ribbon', label: '垂落的蓝丝带', ok: true, msg: '呼噜！等等！这根蓝丝带垂在柜台前，你的小秘密露馅啦！' },
          { clueId: 'ep3_spoon', label: '紫薯泥木勺', ok: false, msg: '木勺证明试味，无法反驳动过礼盒！' },
        ],
      },
    ],
    maze: MAZE_C,
  },
  {
    id: 4,
    title: '第 4 话 · 怪盗再度现身！',
    shortTitle: '4 · 怪盗再现',
    hook: '优雅的预告函指明午后两点调包，连现场的木勺都被用来压住假纸条。',
    mainScene: 'town',
    investigateScene: 'bakery',
    fragment: '预告函碎片 ④：「之际，」',
    introBeats: [
      { scene: 'town', speaker: '呼噜宝', speakerKey: 'char_pupu', partnerKey: 'char_brown', text: '第 4 话！预告函碎片已经凑出大半句了！' },
      { scene: 'bakery', speaker: '面包屋老板', speakerKey: 'char_baker', partnerKey: 'char_pupu', text: '他这次根本没偷走全部点心，而是换走了一张藏着配方的旧纸条！' },
      { scene: 'bakery', speaker: '呼噜宝', speakerKey: 'char_pupu', partnerKey: 'char_baker', text: '镇定！再巧妙的调包也会留下无法抹去的破绽！' },
    ],
    testimonies: [
      { id: 'ep4_t1', npcKey: 'char_baker', npcName: '面包屋老板', coins: 30, statement: '面包屋老板：配方被换走后，台面上莫名多出一把沾着紫薯泥的木勺！' },
      { id: 'ep4_t2', npcKey: 'char_brown', npcName: '小熊布朗', coins: 30, statement: '小熊布朗：怪盗为了够到台面，脚踩在了旁边的白面粉袋附近！' },
      { id: 'ep4_t3', npcKey: 'char_police', npcName: '汪汪警官', coins: 35, statement: '汪汪警官：装配方纸的蓝丝带也被解开丢在木桶和柜台边！' },
    ],
    clues: [
      { id: 'ep4_step', label: '白粉与脚印', detail: '面粉袋旁清楚印出白粉脚印，与怪盗 U 鞋面上的粉痕完全一致！', rx: 0.25, ry: 0.85, r: 0.1, hitboxes: FLOUR_HITBOXES },
      { id: 'ep4_fiber', label: '散落的蓝丝带', detail: '系在配方卷上的蓝丝带，被仓促扯落挂在柜台前方！', rx: 0.3, ry: 0.6, r: 0.1, hitboxes: RIBBON_HITBOXES },
      { id: 'ep4_mark', label: '紫薯泥木勺', detail: '沾着紫薯泥的木勺，用来压住被调包的假纸条！', rx: 0.56, ry: 0.51, r: 0.1, hitboxes: SPOON_HITBOXES },
    ],
    culpritName: '怪盗 U',
    culpritKey: 'char_thief',
    suspects: [
      { key: 'char_brown', name: '小熊布朗', trait: '身高矮够不着高柜', isCulprit: false, exoneration: '布朗鞋面干净，也没有机会调包配方纸！' },
      { key: 'char_baker', name: '面包屋老板', trait: '配方原本的主人', isCulprit: false, exoneration: '老板不需要偷走自己的配方！' },
      { key: 'char_police', name: '汪汪警官', trait: '外围巡逻的警官', isCulprit: false, exoneration: '警官一直在门外巡逻，没有碰过柜台木勺！' },
      { key: 'char_thief', name: '怪盗 U', trait: '鞋沾白粉 · 手托酥派', isCulprit: true, exoneration: '' },
    ],
    contraRounds: [
      {
        statement: '「配方纸放在柜台里面，我根本没靠近过面粉袋！」',
        evidences: [
          { clueId: 'ep4_step', label: '白粉与脚印', ok: true, msg: '呼噜！等等！面粉袋旁的白粉脚印就是铁证！' },
          { clueId: 'ep4_fiber', label: '散落的蓝丝带', ok: false, msg: '蓝丝带说明解开过配方卷，先拿出“靠近面粉袋”的铁证！' },
          { clueId: 'ep4_mark', label: '紫薯泥木勺', ok: false, msg: '木勺用来压纸条，无法直接反驳“没靠近面粉袋”！' },
        ],
      },
      {
        statement: '「假纸条是我随手吹的，没用任何东西压过它！」',
        evidences: [
          { clueId: 'ep4_step', label: '白粉与脚印', ok: false, msg: '白粉说明到过现场，哪件证物压住了假纸条？' },
          { clueId: 'ep4_mark', label: '紫薯泥木勺', ok: true, msg: '呼噜！等等！柜台上沾着紫薯泥的木勺，就是你亲手压住假纸条的工具！' },
          { clueId: 'ep4_fiber', label: '散落的蓝丝带', ok: false, msg: '蓝丝带说明拆卷，不能直接反驳“没压过纸条”！' },
        ],
      },
    ],
    maze: MAZE_A,
  },
  {
    id: 5,
    title: '第 5 话 · 失踪的配方地图',
    shortTitle: '5 · 配方地图',
    hook: '旧钟楼下的地图少了一角，留下的粉痕直通烘焙台与地下通道。',
    mainScene: 'office',
    investigateScene: 'bakery',
    fragment: '预告函碎片 ⑤：「请守护」',
    introBeats: [
      { scene: 'office', speaker: '呼噜宝', speakerKey: 'char_pupu', partnerKey: 'char_brown', text: '第 5 话！只要再找回这一角，预告函就快完整了！' },
      { scene: 'office', speaker: '小熊布朗', speakerKey: 'char_brown', partnerKey: 'char_pupu', text: '奇怪，这次现场像是在急着翻找什么重要地图……' },
      { scene: 'bakery', speaker: '呼噜宝', speakerKey: 'char_pupu', partnerKey: 'char_brown', text: '不管原因是什么，先把 3 条实证找出来问个明白！' },
    ],
    testimonies: [
      { id: 'ep5_t1', npcKey: 'char_baker', npcName: '面包屋老板', coins: 30, statement: '面包屋老板：旧地图一直压在木桶旁，今天连蓝丝带都被翻乱了！' },
      { id: 'ep5_t2', npcKey: 'char_brown', npcName: '小熊布朗', coins: 30, statement: '小熊布朗：怪盗好像不是为了卖钱，而是在找某种幸福配方……' },
      { id: 'ep5_t3', npcKey: 'char_police', npcName: '汪汪警官', coins: 40, statement: '汪汪警官：地下出口发现了通往庆典广场的新鲜白粉脚印！' },
    ],
    clues: [
      { id: 'ep5_map_print', label: '白粉与脚印', detail: '从面粉袋一路通向地下通道的白粉脚印，指向全镇庆典广场！', rx: 0.25, ry: 0.85, r: 0.1, hitboxes: FLOUR_HITBOXES },
      { id: 'ep5_ribbon', label: '垂落的蓝丝带', detail: '仓促翻找地图时挂断垂落的蓝丝带！', rx: 0.3, ry: 0.6, r: 0.1, hitboxes: RIBBON_HITBOXES },
      { id: 'ep5_spoon', label: '紫薯泥木勺', detail: '用来拨开烤炉旁旧地图的木勺，勺头还沾着紫薯泥！', rx: 0.56, ry: 0.51, r: 0.1, hitboxes: SPOON_HITBOXES },
    ],
    culpritName: '怪盗 U',
    culpritKey: 'char_thief',
    suspects: [
      { key: 'char_baker', name: '面包屋老板', trait: '一直保管地图', isCulprit: false, exoneration: '老板本就知道地图位置，不会翻乱台面！' },
      { key: 'char_police', name: '汪汪警官', trait: '在地下口发现线索', isCulprit: false, exoneration: '警官鞋面干净，没有踩过白面粉袋！' },
      { key: 'char_thief', name: '怪盗 U', trait: '鞋沾白粉 · 前往广场', isCulprit: true, exoneration: '' },
      { key: 'char_brown', name: '小熊布朗', trait: '协助分析动机', isCulprit: false, exoneration: '布朗和呼噜宝同行抵达现场！' },
    ],
    contraRounds: [
      {
        statement: '「我压根不知道什么地下通道，也没打算去庆典广场！」',
        evidences: [
          { clueId: 'ep5_map_print', label: '白粉与脚印', ok: true, msg: '呼噜！等等！一路通向庆典广场方向的白粉脚印不会说谎！' },
          { clueId: 'ep5_ribbon', label: '垂落的蓝丝带', ok: false, msg: '蓝丝带证明你翻找过，哪条证据指明去向？' },
          { clueId: 'ep5_spoon', label: '紫薯泥木勺', ok: false, msg: '木勺证明翻找地图，先戳穿“不知道地下通道”！' },
        ],
      },
      {
        statement: '「台面上乱糟糟的，我根本没去翻过那张旧地图！」',
        evidences: [
          { clueId: 'ep5_map_print', label: '白粉与脚印', ok: false, msg: '脚印指明去向，哪件物证翻动过地图？' },
          { clueId: 'ep5_spoon', label: '紫薯泥木勺', ok: true, msg: '呼噜！等等！这把被移动过的紫薯泥木勺，就是你拨开旧地图的工具！' },
          { clueId: 'ep5_ribbon', label: '垂落的蓝丝带', ok: false, msg: '蓝丝带说明解绑，无法直接反驳“没用工具翻地图”！' },
        ],
      },
    ],
    maze: MAZE_B,
  },
  {
    id: 6,
    title: '第 6 话 · 守护幸福胡萝卜！（完结篇）',
    shortTitle: '6 · 终极决战',
    hook: '集齐 6 块碎片拼出完整预告函：「当胡萝卜在钟声敲响七下之际，请守护幸福配方！」',
    mainScene: 'town',
    investigateScene: 'bakery',
    fragment: '预告函碎片 ⑥：「幸福配方！」（集齐）',
    introBeats: [
      { scene: 'town', speaker: '呼噜宝', speakerKey: 'char_pupu', partnerKey: 'char_brown', text: '最终话！「当胡萝卜在钟声敲响七下之际，请守护幸福配方！」' },
      { scene: 'town', speaker: '小熊布朗', speakerKey: 'char_brown', partnerKey: 'char_pupu', text: '原来怪盗 U 一路偷走线索，是为了保护大家共同的幸福配方！' },
      { scene: 'bakery', speaker: '呼噜宝', speakerKey: 'char_pupu', partnerKey: 'char_brown', text: '最后一轮推理，用全部 3 条证物解开怪盗的最后谎言吧！' },
    ],
    testimonies: [
      { id: 'ep6_t1', npcKey: 'char_baker', npcName: '面包屋老板', coins: 40, statement: '面包屋老板：原来他留下的蓝丝带结，一直帮我挡住了真正贪心的偷窃者！' },
      { id: 'ep6_t2', npcKey: 'char_brown', npcName: '小熊布朗', coins: 40, statement: '小熊布朗：但怪盗 U 还是喜欢嘴硬，快用证据请他说出全部真相！' },
      { id: 'ep6_t3', npcKey: 'char_police', npcName: '汪汪警官', coins: 50, statement: '汪汪警官：钟声快敲响七下了，最后一场迷宫追捕马上开始！' },
    ],
    clues: [
      { id: 'ep6_prints', label: '白粉与脚印', detail: '贯穿全案的白粉脚印链，证明怪盗 U 一直暗中守护面包屋！', rx: 0.25, ry: 0.85, r: 0.1, hitboxes: FLOUR_HITBOXES },
      { id: 'ep6_ribbon', label: '守护蓝丝带', detail: '系在台面上的蓝丝带蝴蝶结，是怪盗留给全镇的暗号！', rx: 0.3, ry: 0.6, r: 0.1, hitboxes: RIBBON_HITBOXES },
      { id: 'ep6_spoon', label: '紫薯泥木勺', detail: '用来守护紫薯幸福配方的木勺，证明他的初衷从未变过！', rx: 0.56, ry: 0.51, r: 0.1, hitboxes: SPOON_HITBOXES },
    ],
    culpritName: '怪盗 U',
    culpritKey: 'char_thief',
    suspects: [
      { key: 'char_baker', name: '面包屋老板', trait: '幸福配方传承人', isCulprit: false, exoneration: '老板不是怪盗 U，他正等我们揭开真相！' },
      { key: 'char_police', name: '汪汪警官', trait: '全镇守护警官', isCulprit: false, exoneration: '警官一直在配合调查，没有留下丝带暗号！' },
      { key: 'char_brown', name: '小熊布朗', trait: '呼噜宝的好搭档', isCulprit: false, exoneration: '小熊布朗陪你一路破了 6 个案子！' },
      { key: 'char_thief', name: '怪盗 U', trait: '嘴硬的幸福配方守护者', isCulprit: true, exoneration: '' },
    ],
    contraRounds: [
      {
        statement: '「哼，我只是爱捣乱的怪盗，才没有留下什么守护暗号！」',
        evidences: [
          { clueId: 'ep6_prints', label: '白粉与脚印', ok: false, msg: '脚印证明行动轨迹，哪件证物系着祝福暗号？' },
          { clueId: 'ep6_ribbon', label: '守护蓝丝带', ok: true, msg: '呼噜！等等！这根系在柜台上的蓝丝带，早已说出你的温柔暗号！' },
          { clueId: 'ep6_spoon', label: '紫薯泥木勺', ok: false, msg: '木勺代表配方，先戳穿“没有暗号”！' },
        ],
      },
      {
        statement: '「别自作多情了！我才不管什么幸福配方呢！」',
        evidences: [
          { clueId: 'ep6_spoon', label: '紫薯泥木勺', ok: true, msg: '呼噜！等等！这把守着紫薯泥的木勺就是最温暖的铁证！全镇都感谢你！' },
          { clueId: 'ep6_ribbon', label: '守护蓝丝带', ok: false, msg: '丝带是暗号，直接对应配方的物证是？' },
          { clueId: 'ep6_prints', label: '白粉与脚印', ok: false, msg: '脚印证明守护轨迹，哪件证物直接沾着配方？' },
        ],
      },
    ],
    maze: MAZE_C,
  },
];
