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

export interface EpisodeClue {
  id: string;
  label: string;
  detail: string;
  rx: number;
  ry: number;
  r: number;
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
 * 全部 6 话严谨因果逻辑剧本库：
 * 严格遵循「接案 → 开场剧场 → 小镇走访埋线索 → 开放无剧透搜证 → 指认嫌疑人 → 两轮当面对质真凶 → 11×9 迷宫追捕 → 结算/进入下一话」
 * 绝不出现「质问受害者老板」、「抓完真凶再问谁是真凶」、「通用脚印强行关联怪盗」等逻辑漏洞！
 */
export const EPISODES: EpisodeDef[] = [
  {
    id: 1,
    title: '第 1 话 · 胡萝卜面包屋失窃案',
    shortTitle: '1 · 面包屋失窃',
    hook: '招牌紫薯派不翼而飞，门口只留下一串奇怪的菱格靴印与丝带。',
    mainScene: 'office',
    investigateScene: 'bakery',
    fragment: '预告函碎片 ①：「当胡萝卜」',
    introBeats: [
      { scene: 'office', speaker: '呼噜宝', speakerKey: 'char_pupu', partnerKey: 'char_brown', text: '嗯~呼噜呼噜，胡萝卜面包屋寄来了紧急求助信！' },
      { scene: 'office', speaker: '小熊布朗', speakerKey: 'char_brown', partnerKey: 'char_pupu', text: '刚出炉的招牌紫薯派整盘被偷走，现场没人看见正脸！' },
      { scene: 'bakery', speaker: '面包屋老板', speakerKey: 'char_baker', partnerKey: 'char_pupu', text: '我只转身去拿托盘，回来时紫薯派就没了，还打翻了面粉袋！' },
      { scene: 'bakery', speaker: '呼噜宝', speakerKey: 'char_pupu', partnerKey: 'char_baker', text: '先去小镇听 3 位目击者证言，再回屋找 3 件能锁定真凶的物证！' },
    ],
    testimonies: [
      { id: 'ep1_t1', npcKey: 'char_baker', npcName: '面包屋老板', coins: 20, statement: '面包屋老板：失窃前我一直站在烤炉旁，只有戴紫黑披风的怪客从后窗探过头！' },
      { id: 'ep1_t2', npcKey: 'char_brown', npcName: '小熊布朗', coins: 20, statement: '小熊布朗：我看到那位怪客的披风系着蓝丝带，鞋底是特殊的菱格花纹！' },
      { id: 'ep1_t3', npcKey: 'char_police', npcName: '汪汪警官', coins: 30, statement: '汪汪警官：怪盗 U 刚才从后巷溜过，他的短靴边缘还沾着白白的面粉呢！' },
    ],
    clues: [
      { id: 'ep1_boots', label: '菱格面粉靴印', detail: '从打翻的面粉袋直通后门，花纹正是怪盗 U 的菱格短靴！', rx: 0.22, ry: 0.87, r: 0.11 },
      { id: 'ep1_ribbon', label: '撕破的蓝丝带', detail: '钩在桌角上的丝带碎片，与目击者所说怪客披风配饰一致！', rx: 0.28, ry: 0.56, r: 0.1 },
      { id: 'ep1_spoon', label: '紫薯泥木勺', detail: '沾满新鲜紫薯泥的木勺，证明小偷慌忙中用它试吃过派馅！', rx: 0.56, ry: 0.51, r: 0.1 },
    ],
    culpritName: '怪盗 U',
    culpritKey: 'char_thief',
    suspects: [
      { key: 'char_baker', name: '面包屋老板', trait: '烤炉旁受害者', isCulprit: false, exoneration: '老板是受害者且穿圆底拖鞋，和「菱格面粉靴印」不符！' },
      { key: 'char_police', name: '汪汪警官', trait: '后巷巡逻目击者', isCulprit: false, exoneration: '警官穿的是平底皮靴，也没有蓝色披风丝带！' },
      { key: 'char_thief', name: '怪盗 U', trait: '菱格短靴 · 蓝丝带披风', isCulprit: true, exoneration: '' },
      { key: 'char_brown', name: '小熊布朗', trait: '记录笔记的侦探助手', isCulprit: false, exoneration: '小熊布朗一直和呼噜宝在一起记笔记，有完整不在场证明！' },
    ],
    contraRounds: [
      {
        statement: '「我一直在屋顶吹风，从没靠近过面粉袋，脚底干干净净！」',
        evidences: [
          { clueId: 'ep1_spoon', label: '紫薯泥木勺', ok: false, msg: '木勺证明有人尝过派馅，哪个证物能直接戳穿“没靠近面粉袋”？' },
          { clueId: 'ep1_boots', label: '菱格面粉靴印', ok: true, msg: '呼噜！等等！地上通往后门的菱格面粉靴印，正好吻合你靴底的花纹和白面粉！' },
          { clueId: 'ep1_ribbon', label: '撕破的蓝丝带', ok: false, msg: '蓝丝带说明你碰过桌角，先拿出反驳“脚底干净”的靴印铁证！' },
        ],
      },
      {
        statement: '「就算路过门口，我可没碰过柜台里面，更没戴什么丝带！」',
        evidences: [
          { clueId: 'ep1_boots', label: '菱格面粉靴印', ok: false, msg: '靴印已经证明你进过屋啦，现在需要能证明你“戴着丝带擦过柜台”的物证！' },
          { clueId: 'ep1_ribbon', label: '撕破的蓝丝带', ok: true, msg: '呼噜！等等！桌角钩住的正是你披风上撕破的蓝丝带，铁证如山！' },
          { clueId: 'ep1_spoon', label: '紫薯泥木勺', ok: false, msg: '木勺证明吃过派馅，但哪件物证直接反驳“没戴丝带”？' },
        ],
      },
    ],
    maze: MAZE_A,
  },
  {
    id: 2,
    title: '第 2 话 · 消失的甜蜜胡萝卜蛋糕',
    shortTitle: '2 · 胡萝卜蛋糕',
    hook: '庆典蛋糕在运送途中失踪，现场只有甜丝丝的面粉痕和被扯断的缎带。',
    mainScene: 'town',
    investigateScene: 'bakery',
    fragment: '预告函碎片 ②：「在钟声」',
    introBeats: [
      { scene: 'town', speaker: '呼噜宝', speakerKey: 'char_pupu', partnerKey: 'char_brown', text: '第 2 话开演！商业街准备庆典用的胡萝卜蛋糕不见了！' },
      { scene: 'town', speaker: '小熊布朗', speakerKey: 'char_brown', partnerKey: 'char_pupu', text: '7 只巡逻的小鸭子似乎看见有人躲进面包屋后仓！' },
      { scene: 'bakery', speaker: '面包屋老板', speakerKey: 'char_baker', partnerKey: 'char_pupu', text: '蛋糕盒子还在桌上，但里面的奶油夹心被人挖走了一半！' },
    ],
    testimonies: [
      { id: 'ep2_t1', npcKey: 'char_baker', npcName: '面包屋老板', coins: 25, statement: '面包屋老板：我刚把庆典蛋糕放凉，转身接个电话就发现少了一角！' },
      { id: 'ep2_t2', npcKey: 'char_brown', npcName: '小熊布朗', coins: 25, statement: '小熊布朗：见习小助手拍到后门闪过一个戴紫黑礼帽、系蓝丝带的身影！' },
      { id: 'ep2_t3', npcKey: 'char_police', npcName: '汪汪警官', coins: 30, statement: '汪汪警官：嫌犯逃跑时靴子上粘了白霜糖粉，正往地下迷宫方向跑！' },
    ],
    clues: [
      { id: 'ep2_sugar', label: '糖霜短靴印', detail: '短靴印沿着蛋糕台直指后门，印记里混着白色糖霜！', rx: 0.22, ry: 0.87, r: 0.11 },
      { id: 'ep2_silk', label: '礼帽蓝缎带', detail: '细长的蓝色丝缎，是怪盗礼帽内衬常见的装饰！', rx: 0.28, ry: 0.56, r: 0.1 },
      { id: 'ep2_scoop', label: '紫薯奶油勺', detail: '挖走蛋糕夹心后丢下的小木勺，沾着淡淡甜香！', rx: 0.56, ry: 0.51, r: 0.1 },
    ],
    culpritName: '怪盗 U',
    culpritKey: 'char_thief',
    suspects: [
      { key: 'char_baker', name: '面包屋老板', trait: '接电话的蛋糕师', isCulprit: false, exoneration: '老板当时在柜台接电话，且没戴礼帽蓝缎带！' },
      { key: 'char_brown', name: '小熊布朗', trait: '查证笔记的小熊', isCulprit: false, exoneration: '布朗戴的是灰蓝格纹报童帽，不是紫黑礼帽！' },
      { key: 'char_police', name: '汪汪警官', trait: '追查逃犯的警官', isCulprit: false, exoneration: '警官靴底没有糖霜，一直在街口指挥交通！' },
      { key: 'char_thief', name: '怪盗 U', trait: '紫黑礼帽 · 糖霜靴印', isCulprit: true, exoneration: '' },
    ],
    contraRounds: [
      {
        statement: '「庆典蛋糕太甜了，我根本没用勺子挖过夹心！」',
        evidences: [
          { clueId: 'ep2_scoop', label: '紫薯奶油勺', ok: true, msg: '呼噜！等等！台面正中这把沾满奶油夹心的木勺，正是偷吃证据！' },
          { clueId: 'ep2_sugar', label: '糖霜短靴印', ok: false, msg: '靴印证明进过屋，哪件证物能直接戳穿“没挖过夹心”？' },
          { clueId: 'ep2_silk', label: '礼帽蓝缎带', ok: false, msg: '蓝缎带说明礼帽擦过桌角，先选挖夹心的直接工具！' },
        ],
      },
      {
        statement: '「那又怎样？我的帽子从没在现场掉下过任何东西！」',
        evidences: [
          { clueId: 'ep2_scoop', label: '紫薯奶油勺', ok: false, msg: '木勺证明偷吃，现在要用帽子上的物证反驳他！' },
          { clueId: 'ep2_sugar', label: '糖霜短靴印', ok: false, msg: '短靴印对应鞋子，哪件证物来自他的礼帽？' },
          { clueId: 'ep2_silk', label: '礼帽蓝缎带', ok: true, msg: '呼噜！等等！这根礼帽蓝缎带就是从你帽檐扯下来的！' },
        ],
      },
    ],
    maze: MAZE_B,
  },
  {
    id: 3,
    title: '第 3 话 · 小偷的甜蜜秘密',
    shortTitle: '3 · 甜蜜秘密',
    hook: '街角糖果屋收到第二张预告函，这次嫌犯留下了刻意打乱的假脚印！',
    mainScene: 'office',
    investigateScene: 'bakery',
    fragment: '预告函碎片 ③：「敲响七下」',
    introBeats: [
      { scene: 'office', speaker: '小熊布朗', speakerKey: 'char_brown', partnerKey: 'char_pupu', text: '呼噜宝先生，新线索拼出了「在钟声敲响七下」的预告词！' },
      { scene: 'office', speaker: '呼噜宝', speakerKey: 'char_pupu', partnerKey: 'char_brown', text: '对手越来越狡猾了，不过糖分和丝带永远会暴露习惯！' },
      { scene: 'bakery', speaker: '汪汪警官', speakerKey: 'char_police', partnerKey: 'char_pupu', text: '嫌犯刚逃进里屋，我们必须先找出他的破绽再当面对质！' },
    ],
    testimonies: [
      { id: 'ep3_t1', npcKey: 'char_baker', npcName: '面包屋老板', coins: 25, statement: '面包屋老板：糖罐被打翻时，我听见一声急促的皮靴声奔向后门！' },
      { id: 'ep3_t2', npcKey: 'char_brown', npcName: '小熊布朗', coins: 25, statement: '小熊布朗：我对比过旧案记录，怪盗 U 总爱留蓝丝带当记号！' },
      { id: 'ep3_t3', npcKey: 'char_police', npcName: '汪汪警官', coins: 35, statement: '汪汪警官：门锁没有被撬坏，说明他熟悉面粉仓和木勺摆放位置！' },
    ],
    clues: [
      { id: 'ep3_prints', label: '急促皮靴白印', detail: '跨步很大、直奔后门的白粉靴印，和前两话步幅完全一致！', rx: 0.22, ry: 0.87, r: 0.11 },
      { id: 'ep3_ribbon', label: '签名蓝丝带', detail: '打了特殊双结的蓝丝带，正是怪盗 U 的习惯系法！', rx: 0.28, ry: 0.56, r: 0.1 },
      { id: 'ep3_spoon', label: '试味甜木勺', detail: '沾着特调糖浆的木勺，留有明显的匆忙刮痕！', rx: 0.56, ry: 0.51, r: 0.1 },
    ],
    culpritName: '怪盗 U',
    culpritKey: 'char_thief',
    suspects: [
      { key: 'char_police', name: '汪汪警官', trait: '守在正门的警官', isCulprit: false, exoneration: '警官一直守在正门外，没有机会打双结蓝丝带！' },
      { key: 'char_thief', name: '怪盗 U', trait: '双结蓝丝带 · 大步靴印', isCulprit: true, exoneration: '' },
      { key: 'char_baker', name: '面包屋老板', trait: '打理糖罐的老板', isCulprit: false, exoneration: '老板的鞋步幅很小，且不会留怪盗双结丝带！' },
      { key: 'char_brown', name: '小熊布朗', trait: '整理档案的小熊', isCulprit: false, exoneration: '布朗当时和呼噜宝在事务所整理前两话的证物！' },
    ],
    contraRounds: [
      {
        statement: '「这次我只是散步经过，步子慢悠悠的，根本没跑！」',
        evidences: [
          { clueId: 'ep3_prints', label: '急促皮靴白印', ok: true, msg: '呼噜！等等！步幅这么大的急促白粉靴印，分明是夺门而逃！' },
          { clueId: 'ep3_spoon', label: '试味甜木勺', ok: false, msg: '木勺证明碰过糖浆，哪件证物能反驳“没跑”？' },
          { clueId: 'ep3_ribbon', label: '签名蓝丝带', ok: false, msg: '丝带能认人，但反驳跑动速度得靠脚印！' },
        ],
      },
      {
        statement: '「随你怎么说，我才没有什么打结留记号的习惯！」',
        evidences: [
          { clueId: 'ep3_prints', label: '急促皮靴白印', ok: false, msg: '脚印说明逃跑，哪件证物专门打怪盗的双结？' },
          { clueId: 'ep3_ribbon', label: '签名蓝丝带', ok: true, msg: '呼噜！等等！这根特殊双结蓝丝带和前两话一模一样，你的小秘密露馅啦！' },
          { clueId: 'ep3_spoon', label: '试味甜木勺', ok: false, msg: '木勺证明试味，无法反驳打结习惯！' },
        ],
      },
    ],
    maze: MAZE_C,
  },
  {
    id: 4,
    title: '第 4 话 · 怪盗再度现身！',
    shortTitle: '4 · 怪盗再现',
    hook: '优雅的预告函指明午后两点调包，连现场布置都像是故意设计的陷阱。',
    mainScene: 'town',
    investigateScene: 'bakery',
    fragment: '预告函碎片 ④：「之际，」',
    introBeats: [
      { scene: 'town', speaker: '呼噜宝', speakerKey: 'char_pupu', partnerKey: 'char_brown', text: '第 4 话！预告函碎片已经凑出大半句了！' },
      { scene: 'bakery', speaker: '面包屋老板', speakerKey: 'char_baker', partnerKey: 'char_pupu', text: '他这次根本没偷面包，而是换走了一张藏着配方的旧纸条！' },
      { scene: 'bakery', speaker: '呼噜宝', speakerKey: 'char_pupu', partnerKey: 'char_baker', text: '镇定！再巧妙的调包也会留下无法抹去的破绽！' },
    ],
    testimonies: [
      { id: 'ep4_t1', npcKey: 'char_baker', npcName: '面包屋老板', coins: 30, statement: '面包屋老板：配方被换走后，台面上莫名多出一把带紫薯痕迹的木勺！' },
      { id: 'ep4_t2', npcKey: 'char_brown', npcName: '小熊布朗', coins: 30, statement: '小熊布朗：怪盗为了调包必须踩上台面前的面粉袋垫脚！' },
      { id: 'ep4_t3', npcKey: 'char_police', npcName: '汪汪警官', coins: 35, statement: '汪汪警官：刚刚在展柜外围捡到一丝亮蓝色披风纤维！' },
    ],
    clues: [
      { id: 'ep4_step', label: '垫脚面粉靴印', detail: '面粉袋旁清楚印出短靴踏痕，证明有人垫脚够过高处配方！', rx: 0.22, ry: 0.87, r: 0.11 },
      { id: 'ep4_fiber', label: '披风蓝丝带', detail: '亮蓝色丝带纤维，和警官报告的怪盗披风完全一致！', rx: 0.28, ry: 0.56, r: 0.1 },
      { id: 'ep4_mark', label: '调包压痕木勺', detail: '木勺柄端沾着紫薯印泥，用来压住被调包的假纸条！', rx: 0.56, ry: 0.51, r: 0.1 },
    ],
    culpritName: '怪盗 U',
    culpritKey: 'char_thief',
    suspects: [
      { key: 'char_brown', name: '小熊布朗', trait: '身高矮够不着高柜', isCulprit: false, exoneration: '布朗从不穿披风，也没有蓝丝带纤维！' },
      { key: 'char_baker', name: '面包屋老板', trait: '配方原本的主人', isCulprit: false, exoneration: '老板不需要偷走自己的配方！' },
      { key: 'char_police', name: '汪汪警官', trait: '外围巡逻的警官', isCulprit: false, exoneration: '警官穿深蓝制服而非亮蓝丝带披风！' },
      { key: 'char_thief', name: '怪盗 U', trait: '亮蓝丝带 · 垫脚短靴', isCulprit: true, exoneration: '' },
    ],
    contraRounds: [
      {
        statement: '「配方纸放在高处，我根本没踩任何东西上去拿！」',
        evidences: [
          { clueId: 'ep4_step', label: '垫脚面粉靴印', ok: true, msg: '呼噜！等等！面粉袋旁的短靴垫脚印就是铁证！' },
          { clueId: 'ep4_fiber', label: '披风蓝丝带', ok: false, msg: '丝带能证明披风，先拿出证明“踩过垫脚”的脚印！' },
          { clueId: 'ep4_mark', label: '调包压痕木勺', ok: false, msg: '木勺用来压纸条，无法直接反驳“没垫脚”！' },
        ],
      },
      {
        statement: '「假纸条是我随手吹的，没用任何东西压过它！」',
        evidences: [
          { clueId: 'ep4_step', label: '垫脚面粉靴印', ok: false, msg: '脚印说明垫脚，哪件证物压住了假纸条？' },
          { clueId: 'ep4_mark', label: '调包压痕木勺', ok: true, msg: '呼噜！等等！勺柄留下的紫薯印泥，证明你亲手用木勺压过假纸条！' },
          { clueId: 'ep4_fiber', label: '披风蓝丝带', ok: false, msg: '丝带证明身份，不能直接反驳“没压过纸条”！' },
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
      { scene: 'office', speaker: '小熊布朗', speakerKey: 'char_brown', partnerKey: 'char_pupu', text: '奇怪，这次现场没有损失点心，反而像在急着找什么东西……' },
      { scene: 'bakery', speaker: '呼噜宝', speakerKey: 'char_pupu', partnerKey: 'char_brown', text: '不管原因是什么，先把 3 条实证找出来问个明白！' },
    ],
    testimonies: [
      { id: 'ep5_t1', npcKey: 'char_baker', npcName: '面包屋老板', coins: 30, statement: '面包屋老板：旧地图一直压在烤箱旁，今天被翻得乱七八糟！' },
      { id: 'ep5_t2', npcKey: 'char_brown', npcName: '小熊布朗', coins: 30, statement: '小熊布朗：怪盗好像不是为了卖钱，而是在找某种幸福配方……' },
      { id: 'ep5_t3', npcKey: 'char_police', npcName: '汪汪警官', coins: 40, statement: '汪汪警官：地下出口发现了通往庆典广场的新鲜白粉脚印！' },
    ],
    clues: [
      { id: 'ep5_map_print', label: '通道白粉脚印', detail: '直通地下通道的菱格短靴印，方向指向全镇庆典广场！', rx: 0.22, ry: 0.87, r: 0.11 },
      { id: 'ep5_ribbon', label: '遗落蓝丝带', detail: '仓促翻找地图时挂断的蓝丝带！', rx: 0.28, ry: 0.56, r: 0.1 },
      { id: 'ep5_spoon', label: '沾灰旧木勺', detail: '用来拨开烤炉旁旧地图的木勺，留有灰尘印记！', rx: 0.56, ry: 0.51, r: 0.1 },
    ],
    culpritName: '怪盗 U',
    culpritKey: 'char_thief',
    suspects: [
      { key: 'char_baker', name: '面包屋老板', trait: '一直保管地图', isCulprit: false, exoneration: '老板本就知道地图位置，不会翻乱台面！' },
      { key: 'char_police', name: '汪汪警官', trait: '在地下口发现线索', isCulprit: false, exoneration: '警官没戴蓝丝带，也不是菱格短靴！' },
      { key: 'char_thief', name: '怪盗 U', trait: '急着前往庆典广场', isCulprit: true, exoneration: '' },
      { key: 'char_brown', name: '小熊布朗', trait: '协助分析动机', isCulprit: false, exoneration: '布朗和呼噜宝同行抵达现场！' },
    ],
    contraRounds: [
      {
        statement: '「我压根不知道什么地下通道，也没打算去庆典广场！」',
        evidences: [
          { clueId: 'ep5_map_print', label: '通道白粉脚印', ok: true, msg: '呼噜！等等！一路通向庆典广场方向的短靴白粉脚印不会说谎！' },
          { clueId: 'ep5_ribbon', label: '遗落蓝丝带', ok: false, msg: '丝带证明你来过，但哪条证据指明去向？' },
          { clueId: 'ep5_spoon', label: '沾灰旧木勺', ok: false, msg: '木勺证明翻找地图，先戳穿“不知道地下通道”！' },
        ],
      },
      {
        statement: '「烤炉旁积满灰尘，我根本没去翻过那张旧地图！」',
        evidences: [
          { clueId: 'ep5_map_print', label: '通道白粉脚印', ok: false, msg: '脚印指明去向，哪件物证翻动过地图？' },
          { clueId: 'ep5_spoon', label: '沾灰旧木勺', ok: true, msg: '呼噜！等等！这把沾满炉灰的木勺，就是你拨开旧地图的工具！' },
          { clueId: 'ep5_ribbon', label: '遗落蓝丝带', ok: false, msg: '丝带说明身份，无法反驳“没翻灰尘”！' },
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
      { id: 'ep6_t1', npcKey: 'char_baker', npcName: '面包屋老板', coins: 40, statement: '面包屋老板：原来他留下的蓝丝带，一直帮我挡住了真正贪心的偷窃者！' },
      { id: 'ep6_t2', npcKey: 'char_brown', npcName: '小熊布朗', coins: 40, statement: '小熊布朗：但怪盗 U 还是喜欢嘴硬，快用证据请他说出全部真相！' },
      { id: 'ep6_t3', npcKey: 'char_police', npcName: '汪汪警官', coins: 50, statement: '汪汪警官：钟声快敲响七下了，最后一场迷宫追捕马上开始！' },
    ],
    clues: [
      { id: 'ep6_prints', label: '完整菱格脚印链', detail: '贯穿全部 6 话的短靴印记，证明怪盗 U 一直暗中守护面包屋！', rx: 0.22, ry: 0.87, r: 0.11 },
      { id: 'ep6_ribbon', label: '守护蓝丝带', detail: '系着庆典祝福结的蓝丝带，是怪盗留给全镇的暗号！', rx: 0.28, ry: 0.56, r: 0.1 },
      { id: 'ep6_spoon', label: '幸福配方木勺', detail: '勺底刻着「幸福配方」四个字，证明他的初衷从未变过！', rx: 0.56, ry: 0.51, r: 0.1 },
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
          { clueId: 'ep6_prints', label: '完整菱格脚印链', ok: false, msg: '脚印证明行动轨迹，哪件证物带着祝福结暗号？' },
          { clueId: 'ep6_ribbon', label: '守护蓝丝带', ok: true, msg: '呼噜！等等！这根系着祝福结的蓝丝带，早已说出你的温柔暗号！' },
          { clueId: 'ep6_spoon', label: '幸福配方木勺', ok: false, msg: '木勺刻着配方，先戳穿“没有暗号”！' },
        ],
      },
      {
        statement: '「别自作多情了！我才不管什么幸福配方呢！」',
        evidences: [
          { clueId: 'ep6_spoon', label: '幸福配方木勺', ok: true, msg: '呼噜！等等！木勺底部刻着的「幸福配方」就是最温暖的铁证！全镇都感谢你！' },
          { clueId: 'ep6_ribbon', label: '守护蓝丝带', ok: false, msg: '丝带是暗号，直接对应配方的物证是？' },
          { clueId: 'ep6_prints', label: '完整菱格脚印链', ok: false, msg: '脚印证明守护轨迹，哪件证物直接刻着配方？' },
        ],
      },
    ],
    maze: MAZE_C,
  },
];
