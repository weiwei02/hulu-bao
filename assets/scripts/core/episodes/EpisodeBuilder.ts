// Modular Episode Builder for 《呼噜宝侦探》 S07..S30 (EP61..EP300)
// Pure TypeScript (zero Cocos dependency). Matches exact EpisodeData.ts interfaces.

import type {
  EpisodeDef,
  EpisodeDialogueBeat,
  EpisodeNpcTestimony,
  EpisodeClue,
  EpisodeSuspect,
  EpisodeEliminationStep,
  EpisodeContraRound,
  MissionArchetype,
} from '../EpisodeData';
import type { CharacterSpriteKey, ComicSceneKey } from '../ComicAssets';
import type { PuzzleType } from '../PuzzleCatalog';
import { CHARACTER_CATALOG } from '../CharacterCatalog';
import type { CharacterProfile } from '../CharacterCatalog';
import { EXTENDED_SEASONS } from './ExtendedSeasons';

export interface EpisodeBlueprint {
  id: number;
  season: number;
  title: string;
  trick: string;
  flaw: string;
  culpritName: string;
  puzzleName: string;
}

const PUZZLE_NAME_TO_TYPE: Record<string, PuzzleType> = {
  '迷宫追捕机关': 'maze',
  '放大镜找不同': 'spot_odd',
  '月光黑影配对': 'shadow_match',
  '快眼数证物': 'count_clues',
  '快手抓真凶': 'whack_thief',
  '证物翻牌记忆': 'memory_match',
  '警铃暗号记忆': 'simon_says',
  '深夜脚印闪现': 'flash_grid',
  '失窃证物记忆': 'missing_item',
  '证物顺序回放': 'order_recall',
  '数字密码锁': 'code_lock',
  '证物数独机关': 'mini_sudoku',
  '案发时间线还原': 'timeline_sort',
  '保险柜电灯机关': 'lights_out',
  '激光电网校准': 'wire_circuit',
  '密室滑块华容道': 'slide_puzzle',
  '徽章镜面对称': 'mirror_sym',
  '箭头路线追踪': 'path_trace',
  '凑数破解暗格': 'make_target',
  '极速档案编号': 'number_sort',
  '侦探道具连连看': 'pair_match',
  '噗噗绝技抓拍': 'fart_timing',
  '齿轮转盘校准': 'safe_dial',
  '彩虹文字陷阱': 'color_stroop',
  '预告函规律破译': 'pattern_seq',
  '谁在说谎推理': 'truth_liar',
  '账单极速口算': 'quick_math',
  '证物天平推理': 'balance_scale',
  '算式符号机关': 'missing_op',
  '证物分类排除': 'odd_category',
};

const SEASON_LOCATIONS: Record<number, { location: string; main: ComicSceneKey; inv: ComicSceneKey }> = {
  7: { location: '竹林茶庄与古镇夜市', main: 'town', inv: 'bakery_clean' },
  8: { location: '星空电影片场', main: 'town', inv: 'office' },
  9: { location: '雪山冰雕节木屋', main: 'town', inv: 'bakery' },
  10: { location: '地下地铁与隧道迷城', main: 'office', inv: 'town' },
  11: { location: '热带玻璃植物园', main: 'bakery_clean', inv: 'town' },
  12: { location: '海洋科考船甲板', main: 'town', inv: 'office' },
  13: { location: '机器人创客科技馆', main: 'office', inv: 'bakery_clean' },
  14: { location: '风车牧场与四季农庄', main: 'town', inv: 'bakery' },
  15: { location: '百年书院与古籍修复室', main: 'office', inv: 'bakery_clean' },
  16: { location: '沙漠绿洲与商队遗迹', main: 'town', inv: 'office' },
  17: { location: '赛车嘉年华维修站', main: 'town', inv: 'office' },
  18: { location: '交响音乐村与乐器坊', main: 'bakery_clean', inv: 'office' },
  19: { location: '云端气象站', main: 'office', inv: 'town' },
  20: { location: '非遗木作坊与风筝街', main: 'bakery', inv: 'town' },
  21: { location: '极光灯塔岛与渔港', main: 'town', inv: 'office' },
  22: { location: '地下钟乳洞与探矿营', main: 'office', inv: 'town' },
  23: { location: '童话邮局总局展厅', main: 'office', inv: 'bakery_clean' },
  24: { location: '古城墙元宵灯会', main: 'town', inv: 'bakery' },
  25: { location: '未来生态园垂直农场', main: 'bakery_clean', inv: 'office' },
  26: { location: '货运码头与远洋货轮', main: 'town', inv: 'office' },
  27: { location: '动物园兽医保育站', main: 'bakery_clean', inv: 'town' },
  28: { location: '奇幻马戏团大帐篷', main: 'town', inv: 'bakery' },
  29: { location: '高山天文台二期', main: 'office', inv: 'town' },
  30: { location: '绿叶镇百案纪念馆', main: 'town', inv: 'office' },
};

const SAFE_SPRITES = new Set<CharacterSpriteKey>([
  'char_pupu',
  'char_brown',
  'char_police',
  'char_thief',
  'char_baker',
  'char_apprentice',
]);

function safeSprite(key: string): CharacterSpriteKey {
  return SAFE_SPRITES.has(key as CharacterSpriteKey) ? (key as CharacterSpriteKey) : 'char_brown';
}

function findCharByName(name: string): CharacterProfile {
  return (
    CHARACTER_CATALOG.find((c) => c.name === name) ||
    CHARACTER_CATALOG.find((c) => name.includes(c.name) || c.name.includes(name)) ||
    CHARACTER_CATALOG[3] // fallback: 怪盗 U
  );
}

function getSeasonTier(seasonId: number): number {
  return EXTENDED_SEASONS.find((s) => s.id === seasonId)?.tier ?? 3;
}

function pickInnocentSuspects(epId: number, culprit: CharacterProfile): CharacterProfile[] {
  const pool = CHARACTER_CATALOG.filter(
    (c) =>
      c.id !== culprit.id &&
      c.id !== 'char_pupu' &&
      c.id !== 'char_brown' &&
      c.id !== 'char_police'
  );
  const picked: CharacterProfile[] = [];
  let cursor = (epId * 7) % pool.length;
  while (picked.length < 3 && picked.length < pool.length) {
    const candidate = pool[cursor % pool.length];
    if (!picked.some((p) => p.id === candidate.id)) {
      picked.push(candidate);
    }
    cursor += 5;
  }
  return picked;
}

const DISTRACTOR_TEMPLATES: Array<{ label: string; note: string; hint: string }> = [
  { label: '落在地上的树叶', note: '普通的风吹落叶，与作案工具无关。', hint: '先看看角落地面。' },
  { label: '游客遗落的空杯', note: '早先访客留下的饮料纸杯，时间不符。', hint: '桌面边缘有个纸杯。' },
  { label: '松动的一块地砖', note: '老旧建筑常见磨损，并非新鲜撬痕。', hint: '靠近门口的砖块。' },
  { label: '未盖紧的便签盒', note: '里面只有日常备忘录，没有案件暗号。', hint: '柜台侧边有个小盒。' },
  { label: '沾灰的旧扫把', note: '保洁日常工具，没有沾染异常物证。', hint: '墙角靠着长柄工具。' },
  { label: '半卷普通透明胶', note: '常见文具胶带，断口与现场材质不符。', hint: '抽屉旁边滚落的小卷。' },
];

// Surface-aware non-overlapping slots: separate elevated surfaces (tables/benches/ledges)
// from ground slots (footprints/spills/leaves/brooms) so paper & handheld props never sit on empty floors.
const SURFACE_SLOTS: Array<{ rx: number; ry: number; r: number }> = [
  { rx: 0.26, ry: 0.66, r: 0.08 },
  { rx: 0.42, ry: 0.68, r: 0.08 },
  { rx: 0.56, ry: 0.67, r: 0.08 },
  { rx: 0.70, ry: 0.69, r: 0.08 },
  { rx: 0.34, ry: 0.71, r: 0.08 },
  { rx: 0.49, ry: 0.70, r: 0.08 },
  { rx: 0.63, ry: 0.66, r: 0.08 },
  { rx: 0.19, ry: 0.68, r: 0.08 },
];

const FLOOR_SLOTS: Array<{ rx: number; ry: number; r: number }> = [
  { rx: 0.28, ry: 0.82, r: 0.08 },
  { rx: 0.44, ry: 0.84, r: 0.08 },
  { rx: 0.60, ry: 0.83, r: 0.08 },
  { rx: 0.72, ry: 0.79, r: 0.08 },
];

function pickSlotForClue(label: string, idx: number): { rx: number; ry: number; r: number } {
  const isFloorItem = /树叶|落叶|地砖|脚印|爪印|鞋印|泥印|水渍|油渍|油滴|扫把|扫帚|拖把|粉印|轮印|碎屑|木屑/.test(label);
  return isFloorItem
    ? FLOOR_SLOTS[idx % FLOOR_SLOTS.length]
    : SURFACE_SLOTS[idx % SURFACE_SLOTS.length];
}

function splitClueLabel(text: string, fallback: string): string {
  const cleaned = text.replace(/[。！；]/g, '').trim();
  if (!cleaned) return fallback;
  return cleaned.length > 14 ? cleaned.slice(0, 14) : cleaned;
}

export function buildExtendedEpisodes(blueprints: EpisodeBlueprint[]): EpisodeDef[] {
  return blueprints.map((bp) => {
    const culprit = findCharByName(bp.culpritName);
    const innocents = pickInnocentSuspects(bp.id, culprit);
    const loc = SEASON_LOCATIONS[bp.season] || {
      location: '绿叶镇现场',
      main: 'town' as ComicSceneKey,
      inv: 'office' as ComicSceneKey,
    };
    const tier = getSeasonTier(bp.season);
    const puzzleType: PuzzleType = PUZZLE_NAME_TO_TYPE[bp.puzzleName] || 'pattern_seq';
    const shortTitle =
      bp.title.length > 10 ? bp.title.replace(/^【[^】]+】/, '').slice(0, 10) : bp.title;

    // 4 true clues + 4 distractor clues = 8 clues total
    const parts = bp.flaw.split(/[+、，]/).map((s) => s.trim()).filter(Boolean);
    const trueLabels = [
      splitClueLabel(bp.trick, '核心手法痕迹'),
      splitClueLabel(parts[0] || bp.flaw, '关键物理破绽'),
      splitClueLabel(parts[1] || `现场记录与${bp.culpritName}相符`, '时间与物证比对'),
      splitClueLabel(`${loc.location}异常读数`, '现场复测数据'),
    ];

    const clues: EpisodeClue[] = [
      {
        id: `ep${bp.id}_c1`,
        label: trueLabels[0],
        note: `现场发现「${bp.trick}」留下的直接痕迹，说明这不是普通意外。`,
        hint: '检查事件发生最核心的位置。',
        isDistractor: false,
        hitboxes: [pickSlotForClue(trueLabels[0], 0)],
      },
      {
        id: `ep${bp.id}_c2`,
        label: trueLabels[1],
        note: `科学检测确认关键破绽：${bp.flaw}。`,
        hint: '留意与正常状态明显不同的物理细节。',
        isDistractor: false,
        hitboxes: [pickSlotForClue(trueLabels[1], 1)],
      },
      {
        id: `ep${bp.id}_c3`,
        label: trueLabels[2],
        note: `复核「${bp.title}」时间线与工具接触记录，可用来排除无关嫌疑人。`,
        hint: '核对谁在关键时段动过现场设备。',
        isDistractor: false,
        hitboxes: [pickSlotForClue(trueLabels[2], 2)],
      },
      {
        id: `ep${bp.id}_c4`,
        label: trueLabels[3],
        note: `在${loc.location}复测数据后，彻底戳穿了「${bp.trick}」的假象。`,
        hint: '对比现场读数与正常基准值。',
        isDistractor: false,
        hitboxes: [pickSlotForClue(trueLabels[3], 3)],
      },
    ];

    for (let d = 0; d < 4; d++) {
      const tpl = DISTRACTOR_TEMPLATES[(bp.id + d) % DISTRACTOR_TEMPLATES.length];
      clues.push({
        id: `ep${bp.id}_d${d + 1}`,
        label: tpl.label,
        note: tpl.note,
        hint: tpl.hint,
        isDistractor: true,
        hitboxes: [pickSlotForClue(tpl.label, 4 + d)],
      });
    }

    // 4 suspects (3 innocent + 1 culprit), ordered deterministically so culprit is not always last
    const allChars = [...innocents, culprit];
    const rot = bp.id % allChars.length;
    const rotated = [...allChars.slice(rot), ...allChars.slice(0, rot)];
    const suspects: EpisodeSuspect[] = rotated.map((ch) => {
      const isCulprit = ch.id === culprit.id;
      return {
        id: `s_${bp.id}_${ch.id}`,
        key: safeSprite(ch.sprite),
        name: ch.name,
        role: ch.role,
        badgeColor: ch.badge,
        trait: ch.trait,
        isCulprit,
        exoneration: isCulprit
          ? ''
          : `核对「${trueLabels[1]}」与时间线后，${ch.name}不在关键操作现场，已排除嫌疑。`,
      };
    });

    const culpritSuspect = suspects.find((s) => s.isCulprit)!;
    const innocentSuspects = suspects.filter((s) => !s.isCulprit);

    // 3 elimination steps covering all 3 innocent suspects
    const eliminationSteps: EpisodeEliminationStep[] = innocentSuspects.map((s, idx) => ({
      prompt: `第 ${idx + 1} 轮排除：结合「${trueLabels[idx]}」，哪位嫌疑人与破绽不符、可以先行排除？`,
      targetSuspectId: s.id,
      successFeedback: `判断准确！${s.exoneration}`,
      wrongHint: `再核对一下证物特征与「${s.name}」的现场位置吧。`,
    }));

    // 3 intro beats (anti-spoiler: never name culprit or final trick)
    const introBeats: EpisodeDialogueBeat[] = [
      {
        speaker: '呼噜宝侦探',
        key: 'char_pupu',
        text: `第 ${bp.id} 话「${bp.title}」开工！地点在${loc.location}。`,
      },
      {
        speaker: '小熊布朗',
        key: 'char_brown',
        text: `我已经打开案件笔记本，这次现场异常好像藏着科学小原理。`,
      },
      {
        speaker: '汪汪警官',
        key: 'char_police',
        text: `现场已封锁，请呼噜宝先听证言、勘察证物，找出真正的破绽！`,
      },
    ];

    // 4 testimonies covering 100% of suspects (anti-spoiler, npcKey strictly matches suspect.id)
    const testimonies: EpisodeNpcTestimony[] = suspects.map((s, sIdx) => ({
      id: `t_${bp.id}_${sIdx + 1}`,
      npcKey: s.id,
      spriteKey: s.key,
      speaker: s.name,
      role: s.role,
      badgeColor: s.badgeColor,
      quote: s.isCulprit
        ? `这应该只是普通的小意外吧，根本没必要这么大动干戈去检测。`
        : sIdx % 2 === 0
          ? `我刚才一直在${loc.location}外围忙自己的事，只觉得今天情况有点反常。`
          : `我靠近检查时没敢乱动，不过确实注意到一些不太合常理的细节。`,
      followUp: s.isCulprit ? undefined : '时间记录和周围同伴可以作证。',
      isBystander: false,
    }));

    // 3 single-evidence contraRounds (UI prepends culpritName, so omit redundant name prefix here)
    const contraRounds: EpisodeContraRound[] = [
      {
        lie: `「现场没有任何人为动手脚的痕迹！」`,
        winText: `第一击成立！「${trueLabels[0]}」直接证明了「${bp.trick}」是人为制造的。`,
        evidences: [
          { clueId: clues[0].id, label: clues[0].label, ok: true },
          { clueId: clues[4].id, label: clues[4].label, ok: false },
          { clueId: clues[5].id, label: clues[5].label, ok: false },
        ],
      },
      {
        lie: `「就算有异常，那也只是自然现象而已！」`,
        winText: `第二击成立！「${trueLabels[1]}」揭示了科学破绽：${bp.flaw}。`,
        evidences: [
          { clueId: clues[6].id, label: clues[6].label, ok: false },
          { clueId: clues[1].id, label: clues[1].label, ok: true },
          { clueId: clues[7].id, label: clues[7].label, ok: false },
        ],
      },
      {
        lie: `「你拿什么证明整件事跟我有关？」`,
        winText: `最后一击！「${trueLabels[3]}」与全部证言形成闭环，真相大白！`,
        evidences: [
          { clueId: clues[4].id, label: clues[4].label, ok: false },
          { clueId: clues[6].id, label: clues[6].label, ok: false },
          { clueId: clues[3].id, label: clues[3].label, ok: true },
        ],
      },
    ];

    return {
      id: bp.id,
      season: bp.season,
      difficulty: tier,
      title: bp.title,
      shortTitle,
      location: loc.location,
      hook: `在${loc.location}发生的「${bp.title}」，究竟隐藏着怎样的科学真相？`,
      mainScene: loc.main,
      investigateScene: loc.inv,
      introBeats,
      testimonies,
      clues,
      suspects,
      culpritId: culpritSuspect.id,
      culpritName: culprit.name,
      culpritKey: safeSprite(culprit.sprite),
      neutralInvestigation: true,
      eliminationSteps,
      deduction: {
        question: `综合科学破绽与现场证物，「${bp.title}」背后的真实手法是什么？`,
        options: [
          {
            id: `opt_${bp.id}_a`,
            text: `纯粹是风吹日晒导致的随机巧合`,
            ok: false,
            feedback: `不对哦，现场留有明确的人为破绽：${bp.flaw}。`,
          },
          {
            id: `opt_${bp.id}_b`,
            text: `利用「${bp.trick}」掩盖真相`,
            ok: true,
            feedback: `推理正确！「${bp.flaw}」正是识破「${bp.trick}」的关键。`,
          },
          {
            id: `opt_${bp.id}_c`,
            text: `是路边游客随手丢下的干扰物引起`,
            ok: false,
            feedback: '干扰物只是烟雾弹，再对比关键检测数据吧。',
          },
        ],
      },
      continuityTease:
        bp.id < 300
          ? `案件档案第 ${bp.id} 号已归档，下一话新的谜题正在绿叶镇等待呼噜宝！`
          : '300 话大圆满！34 位伙伴共同举起了永恒的胡萝卜侦探勋章！',
      contraRounds,
      puzzleType,
      puzzleTitle: `${bp.puzzleName} (Lv.${tier})`,
      missionArchetype: (['STD_CASE', 'TOWN_HUNT', 'DUAL_TIMELINE', 'HIDDEN_BOOK', 'STEALTH_TRAIL', 'RELAY_CHAIN', 'LAB_VERIFY'] as MissionArchetype[])[(bp.id - 1) % 7],
    };
  });
}
