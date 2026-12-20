import type { ComicSceneKey, CharacterSpriteKey } from './ComicAssets';
import type { PuzzleType } from './PuzzleCatalog';
import { EXTENDED_SEASONS } from './episodes/ExtendedSeasons';
import { buildExtendedEpisodes } from './episodes/EpisodeBuilder';
import { BLUEPRINTS_S07_S18 } from './episodes/EpisodesS07S18';
import { BLUEPRINTS_S19_S30 } from './episodes/EpisodesS19S30';

export interface EpisodeDialogueBeat {
  speaker: string;
  key: CharacterSpriteKey;
  text: string;
}

export interface EpisodeNpcTestimony {
  id: string;
  npcKey: string;
  spriteKey: CharacterSpriteKey;
  speaker: string;
  role: string;
  badgeColor: string;
  quote: string;
  followUp?: string;
  isBystander?: boolean;
}

export interface ClueHitbox {
  rx: number;
  ry: number;
  r: number;
}

export interface EpisodeClue {
  id: string;
  label: string;
  note: string;
  hint: string;
  isDistractor: boolean;
  hitboxes: ClueHitbox[];
}

export interface EpisodeSuspect {
  id: string;
  key: CharacterSpriteKey;
  name: string;
  role: string;
  badgeColor: string;
  trait: string;
  isCulprit: boolean;
  exoneration: string;
}

export interface EpisodeDeductionOption {
  id: string;
  text: string;
  ok: boolean;
  feedback: string;
}

export interface EpisodeDeduction {
  question: string;
  options: EpisodeDeductionOption[];
}

export interface EpisodeContraEvidence {
  clueId: string;
  label: string;
  ok: boolean;
}

export interface EpisodeContraRound {
  lie: string;
  winText: string;
  evidences: EpisodeContraEvidence[];
}

export interface SeasonInfo {
  id: number;
  name: string;
  tier: number;
  desc: string;
}

export interface EpisodeEliminationStep {
  prompt: string;
  targetSuspectId: string;
  successFeedback: string;
  wrongHint: string;
}

export type MissionArchetype =
  | 'STD_CASE'
  | 'TOWN_HUNT'
  | 'DUAL_TIMELINE'
  | 'HIDDEN_BOOK'
  | 'STEALTH_TRAIL'
  | 'RELAY_CHAIN'
  | 'LAB_VERIFY';

export interface EpisodeDef {
  id: number;
  season: number;
  difficulty: number;
  title: string;
  shortTitle: string;
  location: string;
  hook: string;
  mainScene: ComicSceneKey;
  investigateScene: ComicSceneKey;
  introBeats: EpisodeDialogueBeat[];
  testimonies: EpisodeNpcTestimony[];
  clues: EpisodeClue[];
  suspects: EpisodeSuspect[];
  culpritId: string;
  culpritName: string;
  culpritKey: CharacterSpriteKey;
  deduction: EpisodeDeduction;
  neutralInvestigation?: boolean;
  eliminationSteps?: EpisodeEliminationStep[];
  continuityTease: string;
  contraRounds: EpisodeContraRound[];
  puzzleType: PuzzleType;
  puzzleTitle: string;
  missionArchetype?: MissionArchetype;
}

export const SEASONS: SeasonInfo[] = [
  {
    "id": 1,
    "name": "第 1 季 · 绿叶小镇萌芽案",
    "tier": 1,
    "desc": "入门推理：4名嫌疑人全员取证 + 3件真证物 + 1件干扰项 + 基础益智机关"
  },
  {
    "id": 2,
    "name": "第 2 季 · 商业街与学校奇案",
    "tier": 2,
    "desc": "进阶推理：时间差核对 + 4名嫌疑人交叉口供 + 干扰证物识别 + 进阶机关"
  },
  {
    "id": 3,
    "name": "第 3 季 · 博物馆与奇妙旅馆",
    "tier": 3,
    "desc": "中级推理：4–5名嫌疑人 + 密室/调包诡计 + 2件干扰项 + 3轮深度对质"
  },
  {
    "id": 4,
    "name": "第 4 季 · 游乐园与海风港口",
    "tier": 4,
    "desc": "高阶推理：5名嫌疑人互相佐证 + 多点时间线 + 高难度空间/逻辑机关"
  },
  {
    "id": 5,
    "name": "第 5 季 · 彩虹列车与天文古堡",
    "tier": 5,
    "desc": "精英推理：5名嫌疑人双层诡计 + 伪造不在场证明 + 5件现场物证筛选"
  },
  {
    "id": 6,
    "name": "第 6 季 · 怪盗 U 终极连环篇",
    "tier": 6,
    "desc": "大师推理：5–6名嫌疑人 + 全季伏笔回收 + 终极连环高难益智挑战"
  },
  ...EXTENDED_SEASONS
];

export const EPISODES: EpisodeDef[] = [

  {
    "id": 1,
    "season": 1,
    "difficulty": 1,
    "title": "第 1 话 · 胡萝卜面包屋的五分钟失窃案",
    "shortTitle": "第 1 话 · 面包屋五分钟失窃",
    "location": "胡萝卜面包屋",
    "hook": "镇长七十大寿的招牌紫薯派在 6:10–6:15 凭空消失，木地板上留下一整串宽大的白色面粉爪印！",
    "mainScene": "bakery",
    "investigateScene": "bakery",
    "neutralInvestigation": true,
    "introBeats": [
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "清晨 6:28 的热红茶配黄金红薯派，真是美好的早晨——不过，好像有紧急委托找上门了！"
      },
      {
        "speaker": "斗牛犬老板",
        "key": "char_baker",
        "text": "呼噜宝侦探快帮帮我！我为镇长七十大寿烤的招牌紫薯派，在 6:10 到 6:15 这五分钟里凭空不见了！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "这案子一目了然！木地板上印着一整串宽大的白色面粉大爪印，八成是哪只贪吃的大毛球溜进来叼走了！"
      },
      {
        "speaker": "斗牛犬老板",
        "key": "char_baker",
        "text": "可台面上的玻璃罩还好好摆在那里没摔碎呀！6:10 电话铃响我进后屋接了五分钟电话，6:15 出来派就没了！"
      },
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "嗯~呼噜呼噜，案发前后有四位嫌疑人都在面包屋附近活动，还有一位早起送货的企鹅邮差。"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "先别急着下结论！我们逐一找所有人面对面聊清楚，再去仔细勘查面包屋里的每一个角落！"
      }
    ],
    "testimonies": [
      {
        "id": "ep1_t1",
        "npcKey": "char_baker",
        "spriteKey": "char_baker",
        "speaker": "斗牛犬老板",
        "role": "面包屋店主",
        "badgeColor": "#E67E22",
        "quote": "6:10 我刚把热腾腾的紫薯派装进白瓷盘、盖上大玻璃罩，后屋电话就响了，对方一直放音乐不说话。",
        "followUp": "我 6:15 挂断电话冲回前厅时，紫薯派已经没了！地板上那个面粉袋是我昨晚搬货时不小心弄倒的，早上一直没来得及扫。"
      },
      {
        "id": "ep1_t2",
        "npcKey": "char_apprentice",
        "spriteKey": "char_apprentice",
        "speaker": "见习助手豆豆",
        "role": "校园摄影记者",
        "badgeColor": "#3498DB",
        "quote": "我 6:05 确实在面包屋外面拍过橱窗照片，但我 6:08 就往校车站跑了，根本没进屋！",
        "followUp": "不信你看我的相机回放：6:12 整我在 500 米外的校车站拍了三张早班校车连拍，带时间水印呢！"
      },
      {
        "id": "ep1_t3",
        "npcKey": "npc_rabbit",
        "spriteKey": "char_brown",
        "speaker": "垂耳兔甜点师",
        "role": "隔壁糖果工坊主厨",
        "badgeColor": "#2ECC71",
        "quote": "虽然上周甜点大赛我只输给老板一分，但我今天 6:02 给老板送完一罐糖粉后就离开面包屋了！",
        "followUp": "6:10 到 6:14 我一直在街角帮企鹅邮差搬运三大箱糖粉，他手里的签收单上有时间，可以替我作证！"
      },
      {
        "id": "ep1_t4",
        "npcKey": "npc_postman",
        "spriteKey": "char_police",
        "speaker": "企鹅邮差",
        "role": "小镇快递员",
        "badgeColor": "#16A085",
        "quote": "我能作证！6:10 到 6:14 垂耳兔甜点师全程都在街角帮我搬糖粉，签收单时间戳是 6:12。",
        "followUp": "另外我 6:08 路过面包屋门口时，看到一位戴礼帽、穿披风的绅士在门外张望；6:15 经过时又看见斗牛犬老板正从后屋急匆匆跑出来！"
      },
      {
        "id": "ep1_t5",
        "npcKey": "char_thief",
        "spriteKey": "char_thief",
        "speaker": "怪盗 U",
        "role": "神秘绅士魔术师",
        "badgeColor": "#8E44AD",
        "quote": "哎呀，大侦探怀疑我？我 6:08 只是路过闻一闻烤面包的香味，6:10 到 6:15 我一直独自在街上散步呢。",
        "followUp": "至于谁拿走了紫薯派，木地板上不是印着一大串动物爪印吗？肯定是哪只大毛球自己扑上台面叼走的吧！"
      }
    ],
    "clues": [
      {
        "id": "ep1_c4",
        "label": "木地板上的宽大面粉爪印",
        "note": "木地板上印着一整串从面粉袋延伸出来的宽大白色爪印，但撒满白色面粉的木台面上却一个爪印都没有！说明根本没有动物扑上台面，地板爪印很可能是人为踩面粉伪装的。",
        "hint": "仔细看看木地板下方的白色大爪印，再对比台面上撒着面粉的地方有没有爪印。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.06,
            "ry": 0.92,
            "r": 0.068
          },
          {
            "rx": 0.15,
            "ry": 0.91,
            "r": 0.068
          },
          {
            "rx": 0.24,
            "ry": 0.89,
            "r": 0.068
          },
          {
            "rx": 0.33,
            "ry": 0.9,
            "r": 0.068
          }
        ]
      },
      {
        "id": "ep1_c1",
        "label": "完好歪倒的玻璃甜品罩与空盘",
        "note": "台面左侧带底座的玻璃甜品罩完好正立着，旁边的另一只玻璃罩与圆盖分离、完好地侧翻在桌上，没有一丝碎裂，白瓷盘里只剩碎屑。如果是动物扑上来抢食，沉重的玻璃罩早就摔碎在地上，说明是有人用双手稳稳掀开的！",
        "hint": "看看木台面中央歪倒的透明玻璃甜品罩和旁边的空瓷盘。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.4,
            "ry": 0.4,
            "r": 0.078
          },
          {
            "rx": 0.49,
            "ry": 0.44,
            "r": 0.082
          },
          {
            "rx": 0.65,
            "ry": 0.52,
            "r": 0.058
          }
        ]
      },
      {
        "id": "ep1_c2",
        "label": "沾着湿润紫薯泥的木勺",
        "note": "空瓷盘旁边躺着一把木勺，勺头和台面上沾着一滩还没风干的湿润紫薯泥。紫薯派 6:10 刚烤好，说明窃贼就是在 6:10–6:15 之间现挖品尝后才搬走了整块派！",
        "hint": "看看台面中间空瓷盘左侧那摊紫色糊状物和木勺。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.555,
            "ry": 0.51,
            "r": 0.058
          }
        ]
      },
      {
        "id": "ep1_c3",
        "label": "倒地的粗布面粉袋",
        "note": "地板左侧倒着一袋粗布面粉，袋口撒出一摊白面粉，地板上那串宽大爪印正是从这摊面粉边延伸出去的。老板说昨晚不小心碰倒后还没来得及清扫。",
        "hint": "看看画面左下方倒在木地板上的粗布面粉袋。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.2,
            "ry": 0.71,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep1_d1",
        "label": "台面左侧垂落的蓝丝带与小藤篮",
        "note": "木台面左端有一只倒下的小藤篮，一条蓝色宽丝带从篮边自然垂落到地板上，丝带干净完整，没有被剪断或撕破的痕迹。",
        "hint": "看看木台面最左侧倒下的小藤篮和垂下来的蓝色丝带。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.32,
            "ry": 0.44,
            "r": 0.075
          },
          {
            "rx": 0.3,
            "ry": 0.6,
            "r": 0.075
          }
        ]
      },
      {
        "id": "ep1_d2",
        "label": "右侧完好的空玻璃罩",
        "note": "台面右侧一只空的玻璃罩完好无损地直接扣在木台面上，没有底座，里面也没有面包或食物残渣。",
        "hint": "看看台面右侧稳稳扣在木桌上的那只空玻璃罩。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.75,
            "ry": 0.51,
            "r": 0.072
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "char_thief",
        "key": "char_thief",
        "name": "怪盗 U",
        "role": "神秘绅士魔术师",
        "badgeColor": "#8E44AD",
        "trait": "6:08 曾出现在面包屋门外；6:10–6:15 独自行动无旁证",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_rabbit",
        "key": "char_brown",
        "name": "垂耳兔甜点师",
        "role": "隔壁糖果工坊主厨",
        "badgeColor": "#2ECC71",
        "trait": "6:02 来送过糖粉；6:10–6:14 在街角帮邮差搬糖粉",
        "isCulprit": false,
        "exoneration": "企鹅邮差的 6:12 签收单证明她 6:10–6:14 一直在街角搬糖粉，不可能在 6:10–6:15 偷走紫薯派！"
      },
      {
        "id": "char_apprentice",
        "key": "char_apprentice",
        "name": "见习助手豆豆",
        "role": "校园摄影记者",
        "badgeColor": "#3498DB",
        "trait": "6:05 在门外拍橱窗；6:12 在 500 米外校车站连拍",
        "isCulprit": false,
        "exoneration": "豆豆相机里 6:12 在 500 米外校车站的时间戳照片证明他案发时根本不在面包屋！"
      },
      {
        "id": "char_baker",
        "key": "char_baker",
        "name": "斗牛犬老板",
        "role": "面包屋店主",
        "badgeColor": "#E67E22",
        "trait": "6:10–6:15 在后屋接神秘电话，6:15 被邮差看到从后屋跑出",
        "isCulprit": false,
        "exoneration": "企鹅邮差 6:15 亲眼见他从后屋跑回前厅，且他毫无理由偷走自己为镇长烤的招牌紫薯派！"
      }
    ],
    "culpritId": "char_thief",
    "culpritName": "怪盗 U",
    "culpritKey": "char_thief",
    "eliminationSteps": [
      {
        "prompt": "【排除步骤 1/3 · 邮差时间证言】沾着湿润紫薯泥的木勺锁定案发时间在 6:10–6:15。哪位嫌疑人有企鹅邮差 6:12 签收单作证，全程在街角搬糖粉？点击排除！",
        "targetSuspectId": "npc_rabbit",
        "successFeedback": "排除正确！企鹅邮差证实垂耳兔甜点师 6:10–6:14 一直在街角搬糖粉，拥有完美不在场证明！",
        "wrongHint": "再核对一下企鹅邮差的证言，6:10–6:14 帮他搬糖粉的是哪位邻居？"
      },
      {
        "prompt": "【排除步骤 2/3 · 校车时间戳】还有哪位嫌疑人拿出了 6:12 在 500 米外校车站拍摄的带时间水印照片，案发时根本不在现场？点击排除！",
        "targetSuspectId": "char_apprentice",
        "successFeedback": "排除正确！见习助手豆豆 6:12 人在 500 米外的校车站，不可能在五分钟内折返作案！",
        "wrongHint": "想想谁随身带着相机，拍下了 6:12 校车站的连拍照片？"
      },
      {
        "prompt": "【排除步骤 3/3 · 后屋目击与动机】剩下两位中，谁在 6:15 被企鹅邮差亲眼看到从后屋接完电话跑出来，且根本没有动机偷自己给镇长准备的招牌派？点击排除！",
        "targetSuspectId": "char_baker",
        "successFeedback": "排除完成！三位清白嫌疑人已全部排除，剩下唯一没有 6:10–6:15 不在场证明的人就在眼前——进入下一步亲自指认吧！",
        "wrongHint": "核对企鹅邮差的追问证言：6:15 从后屋冲回前厅的店主是谁？"
      }
    ],
    "deduction": {
      "question": "结合全员证言与现场勘查记录，逐步排除三位清白嫌疑人！",
      "options": [
        {
          "id": "d1",
          "text": "通过时间线与现场物证排除三位清白嫌疑人，锁定唯一没有不在场证明的对象",
          "ok": true,
          "feedback": "推理严谨！所有不在场证明与现场物证全部闭合！"
        },
        {
          "id": "d2",
          "text": "大毛球野兽自己扑上台面撞翻玻璃罩叼走了紫薯派",
          "ok": false,
          "feedback": "不对！玻璃罩完好无碎裂，且台面面粉上一个爪印都没有！"
        }
      ]
    },
    "continuityTease": "怪盗 U 被拆穿后微笑着掏出一张紫色预告函：「下一次，我会去小镇的彩虹图书馆拿走《黄金甜点食谱》！」",
    "contraRounds": [
      {
        "lie": "「木地板上印着一大串动物大爪印，肯定是贪吃的大毛球自己扑上台面叼走了紫薯派！」",
        "winText": "呼噜！不对！台面面粉上一个爪印都没有，地板上那串大爪印根本不是扑上台面的动物留下的！",
        "evidences": [
          {
            "clueId": "ep1_c4",
            "label": "木地板上的宽大面粉爪印",
            "ok": true
          },
          {
            "clueId": "ep1_d1",
            "label": "左侧垂落的蓝丝带与小藤篮",
            "ok": false
          },
          {
            "clueId": "ep1_d2",
            "label": "右侧完好盖着的玻璃罩",
            "ok": false
          }
        ]
      },
      {
        "lie": "「就算没跳上台面，说不定是大动物在台边一爪子把玻璃罩掀翻了呢？」",
        "winText": "呼噜！看看台面中央！厚重的玻璃甜品罩和盖子都完好无损地斜放着，毫无碎裂——只有人用双手稳稳掀开才做得到！",
        "evidences": [
          {
            "clueId": "ep1_c1",
            "label": "完好歪倒的玻璃甜品罩与空盘",
            "ok": true
          },
          {
            "clueId": "ep1_c3",
            "label": "倒地的粗布面粉袋",
            "ok": false
          },
          {
            "clueId": "ep1_d2",
            "label": "右侧完好盖着的玻璃罩",
            "ok": false
          }
        ]
      },
      {
        "lie": "「我 6:08 路过门外后就走了，紫薯派说不定是更早或更晚丢的，跟我无关！」",
        "winText": "呼噜！紫薯派 6:10 刚烤好，空盘旁的木勺上还沾着未干的湿润紫薯泥！6:10–6:15 只有你没有不在场证明！",
        "evidences": [
          {
            "clueId": "ep1_c2",
            "label": "沾着湿润紫薯泥的木勺",
            "ok": true
          },
          {
            "clueId": "ep1_c3",
            "label": "倒地的粗布面粉袋",
            "ok": false
          },
          {
            "clueId": "ep1_d1",
            "label": "左侧垂落的蓝丝带与小藤篮",
            "ok": false
          }
        ]
      }
    ],
    "puzzleType": "maze",
    "puzzleTitle": "迷宫追捕机关"
  },
  {
    "id": 2,
    "season": 1,
    "difficulty": 1,
    "title": "第 2 话 · 蓝色邮筒里的“双胞胎”预告函",
    "shortTitle": "第 2 话 · 双胞胎预告函",
    "location": "绿叶商业街",
    "hook": "蓝色邮筒惊现歪扭字迹的“怪盗 U 预告函”，连怪盗 U 本尊都气急败坏冲到现场喊冤！",
    "mainScene": "town",
    "investigateScene": "town",
    "introBeats": [
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "全镇一级戒备！9:00 企鹅邮差打开蓝色邮筒，发现怪盗 U 的最新预告函：中午十二点拿走玩具店黄金发条熊！"
      },
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "怪盗 U 昨天刚偷完紫薯派，今天就盯上玩具店了？！这也太嚣张了吧！"
      },
      {
        "speaker": "怪盗 U",
        "key": "char_thief",
        "text": "胡说八道！！三块钱廉价紫马克笔、没金边水印、字母 U 像被踩扁的香蕉——谁敢冒充本大爷发这么丑的预告函？！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "怪、怪盗 U？！你居然敢自投罗网？！快举起手来！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜……没有紫罗兰香水味与火漆蜡封，只有酒精油性笔味。怪盗 U 这次好像真被冤枉了！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "镇上出现了“冒牌怪盗”！先逐一询问商业街 5 位相关人员并深入追问，把时间线与破绽全理清楚！"
      }
    ],
    "testimonies": [
      {
        "id": "ep2_t1",
        "npcKey": "npc_penguin",
        "spriteKey": "char_police",
        "speaker": "企鹅邮差",
        "role": "小镇快递员",
        "badgeColor": "#2980B9",
        "quote": "我 8:00 开蓝色邮筒时还是空的，9:00 再开箱底就躺着这封紫信，投信时间绝对在 8:00 到 9:00 之间！",
        "followUp": "呜……其实 8:45 我路过面包屋嘴馋买蛋挞耽误了五分钟，9:05 才到邮筒，怕扣工资才说成 9:00 整的！"
      },
      {
        "id": "ep2_t2",
        "npcKey": "npc_fox",
        "spriteKey": "char_thief",
        "speaker": "红狐魔术师",
        "role": "街头魔术师",
        "badgeColor": "#D35400",
        "quote": "8:25 到 8:55 我一直坐在对面长椅练扑克，压根没过马路！8:40 邮筒那边响了一声“咔嚓”，闪过一道绿色影子。",
        "followUp": "我包里那支紫马克笔是写大字的 6mm 宽扁斜头笔！上周借发条熊被拒我也没报复，熊老板能作证我没离开长椅！"
      },
      {
        "id": "ep2_t3",
        "npcKey": "npc_bear",
        "spriteKey": "char_brown",
        "speaker": "玩具店熊老板",
        "role": "玩具店主（关键旁证）",
        "badgeColor": "#8D6E63",
        "quote": "我能给红狐作证！8:25 到 8:55 我一直在擦橱窗玻璃，红狐就坐在我店正对面长椅练牌，连身都没起过！",
        "followUp": "至于怪盗 U，他 8:15 确实在街角买过冰美式，但 8:20 就往北边公园走了，压根没靠近过蓝色邮筒。",
        "isBystander": true
      },
      {
        "id": "ep2_t4",
        "npcKey": "char_thief",
        "spriteKey": "char_thief",
        "speaker": "怪盗 U",
        "role": "神秘绅士怪盗（左撇子）",
        "badgeColor": "#8E44AD",
        "quote": "8:15 我确实路过商业街买咖啡顺便踩点，但本大爷只会用定制烫金信纸、左撇子花体钢笔加紫色火漆！",
        "followUp": "你仔细看假信上字母 U 的收笔方向——那根本不是左撇子写的，别拿咖啡小票随便冤枉本大爷！"
      },
      {
        "id": "ep2_t5",
        "npcKey": "char_apprentice",
        "spriteKey": "char_apprentice",
        "speaker": "见习助手豆豆",
        "role": "校园摄影记者（右撇子）",
        "badgeColor": "#27AE60",
        "quote": "8:30 到 8:55 我一直在两百米外的街尾小巷拍流浪橘猫，连蓝色邮筒十米以内都没靠近过！",
        "followUp": "（听见“8:40 咔嚓声与绿影”时下意识把小相机往背后藏，镜头前端空荡荡地少了镜头盖……）"
      }
    ],
    "clues": [
      {
        "id": "ep2_c1",
        "label": "邮筒缝37mm豆字镜头盖",
        "note": "邮筒底座石缝里的迷你 37mm 镜头盖，内侧贴着磨花的“豆”字姓名贴——而豆豆的相机正缺镜头盖！",
        "hint": "低头看看画面右下方蓝色邮筒底座阴影里的石缝！",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.26,
            "ry": 0.66,
            "r": 0.048
          }
        ]
      },
      {
        "id": "ep2_c2",
        "label": "右撇子圆头笔迹与草绿水彩蹭痕",
        "note": "1.5mm 圆头细笔右撇子收笔（排红狐与左撇子怪盗 U），右下角蹭有豆豆右手小指画校报沾的草绿水彩！",
        "hint": "检查画面右侧展示台上的紫色假预告函信封与字迹。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.66,
            "ry": 0.75,
            "r": 0.05
          }
        ]
      },
      {
        "id": "ep2_c3",
        "label": "75cm处绿色童车漆擦痕",
        "note": "邮筒离地 75cm 处留有新鲜草绿色金属刮痕，正合绿色折叠童车车把高度——投信人踩车垫脚塞信！",
        "hint": "仔细看邮筒下方蓝漆表面那道新鲜的绿色刮痕。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.6,
            "ry": 0.74,
            "r": 0.048
          }
        ]
      },
      {
        "id": "ep2_c4",
        "label": "8:41:12橱窗反光误拍",
        "note": "豆豆相机存储卡 8:41:12 误触快门的歪斜照，对面擦亮的玩具店玻璃橱窗清清楚楚倒映出他垫脚塞紫信！",
        "hint": "看看画面左上方玩具店擦得锃亮的玻璃橱窗反光区域！",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.18,
            "ry": 0.74,
            "r": 0.05
          }
        ]
      },
      {
        "id": "ep2_d1",
        "label": "红狐6mm宽扁斜头紫笔",
        "note": "干扰项！笔头宽 6mm 画不出假信 1.5mm 细圆字迹，且熊老板作证 8:25–8:55 红狐全程未离开长椅。",
        "hint": "",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.36,
            "ry": 0.67,
            "r": 0.048
          }
        ]
      },
      {
        "id": "ep2_d2",
        "label": "怪盗U 8:15咖啡馆小票",
        "note": "干扰项！虽证明怪盗 U 8:15 在街角，但他是左撇子，写不出右撇子字迹也不会蹭上右手草绿水彩。",
        "hint": "",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.52,
            "ry": 0.66,
            "r": 0.048
          }
        ]
      },
      {
        "id": "ep2_d3",
        "label": "撕碎的玩具店打折传单",
        "note": "干扰项！背面沾着扫帚灰尘，只是清晨 7:30 清洁工扫街遗留的普通周年展宣传单。",
        "hint": "",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.44,
            "ry": 0.72,
            "r": 0.052
          }
        ]
      },
      {
        "id": "ep2_d4",
        "label": "邮筒顶积灰旧橡皮鸭",
        "note": "干扰项！表面落满厚灰，是前几天小朋友弄丢后好心路人放在邮筒顶等失主的。",
        "hint": "",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.42,
            "ry": 0.84,
            "r": 0.048
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_penguin",
        "key": "char_police",
        "name": "企鹅邮差",
        "role": "小镇快递员",
        "badgeColor": "#2980B9",
        "trait": "8:45 偷买蛋挞迟到 5 分钟；无童车与草绿水彩",
        "isCulprit": false,
        "exoneration": "我只是嘴馋买了两块蛋挞迟到五分钟，既没骑绿色童车也没沾草绿水彩呀！"
      },
      {
        "id": "npc_fox",
        "key": "char_thief",
        "name": "红狐魔术师",
        "role": "街头魔术师",
        "badgeColor": "#D35400",
        "trait": "包里有 6mm 宽扁头紫笔；熊老板证实 8:25–8:55 未过马路",
        "isCulprit": false,
        "exoneration": "我的宽扁头笔写不出细圆字，熊老板擦玻璃全程看着我坐在对面长椅没起身呢！"
      },
      {
        "id": "char_thief",
        "key": "char_thief",
        "name": "怪盗 U",
        "role": "神秘绅士怪盗",
        "badgeColor": "#8E44AD",
        "trait": "左撇子；8:15 在街角买咖啡；惯用烫金纸与紫火漆",
        "isCulprit": false,
        "exoneration": "本大爷是左撇子！假信是右撇子细圆笔迹还蹭了右手草绿水彩，怎么可能是我写的！"
      },
      {
        "id": "char_apprentice",
        "key": "char_apprentice",
        "name": "见习助手豆豆",
        "role": "校园摄影记者",
        "badgeColor": "#27AE60",
        "trait": "右撇子；骑绿色折叠童车；缺 37mm 镜头盖；右手沾草绿水彩",
        "isCulprit": true,
        "exoneration": ""
      }
    ],
    "culpritId": "char_apprentice",
    "culpritName": "见习助手豆豆",
    "culpritKey": "char_apprentice",
    "deduction": {
      "question": "结合全员口供与现场物证，通过三步排除法锁死投递假信的真正对象！",
      "options": [
        {
          "id": "d1",
          "text": "用笔头、惯用手、时间线与蛋挞不在场证明逐一排除三位清白嫌疑人",
          "ok": true,
          "feedback": "逻辑严密！排除三位后，只有唯一一位嫌疑人与镜头盖、车漆和水彩印全部吻合。"
        },
        {
          "id": "d2",
          "text": "包里有紫色马克笔的人一定就是投信人",
          "ok": false,
          "feedback": "不够严谨！必须核对笔头粗细和熊老板的不在场证言。"
        }
      ]
    },
    "continuityTease": "怪盗 U 临走笑着放话：「多谢还我清白，下一次我会送你一道真正值得思考的时间谜题！」事务所橡木壁钟正滴答作响……",
    "contraRounds": [
      {
        "lie": "前辈你搞错啦！我 8:30 到 8:55 一直在街尾拍流浪橘猫，连蓝色邮筒十米以内都没靠近过！",
        "winText": "呼噜！等等！你相机镜头上空荡荡的 37mm 镜头盖就躺在邮筒石缝里，内侧还贴着“豆”字姓名贴！",
        "evidences": [
          {
            "clueId": "ep2_c1",
            "label": "邮筒缝37mm豆字镜头盖",
            "ok": true
          },
          {
            "clueId": "ep2_c2",
            "label": "右撇子圆头笔迹与草绿水彩蹭痕",
            "ok": false
          },
          {
            "clueId": "ep2_c3",
            "label": "75cm处绿色童车漆擦痕",
            "ok": false
          },
          {
            "clueId": "ep2_c4",
            "label": "8:41:12橱窗反光误拍",
            "ok": false
          }
        ]
      },
      {
        "lie": "那是我昨天路过磕掉的！再说了我只有相机和采访本，红狐包里才装着紫马克笔，干嘛不查他？！",
        "winText": "红狐是宽扁斜头笔且全程没过马路！伸出你右手小指看看——假信右下角蹭着和你一模一样的草绿水彩！",
        "evidences": [
          {
            "clueId": "ep2_c1",
            "label": "邮筒缝37mm豆字镜头盖",
            "ok": false
          },
          {
            "clueId": "ep2_c2",
            "label": "右撇子圆头笔迹与草绿水彩蹭痕",
            "ok": true
          },
          {
            "clueId": "ep2_c3",
            "label": "75cm处绿色童车漆擦痕",
            "ok": false
          },
          {
            "clueId": "ep2_c4",
            "label": "8:41:12橱窗反光误拍",
            "ok": false
          }
        ]
      },
      {
        "lie": "我早上帮邮差扶信箱不小心蹭到水彩不行吗？反正 8:40 根本没人亲眼看见我投信！",
        "winText": "你胸前的小相机看见了！8:40 误触快门拍下的 8:41:12 歪斜照里，玩具店玻璃橱窗清清楚楚倒映出你垫脚塞紫信！",
        "evidences": [
          {
            "clueId": "ep2_c1",
            "label": "邮筒缝37mm豆字镜头盖",
            "ok": false
          },
          {
            "clueId": "ep2_c2",
            "label": "右撇子圆头笔迹与草绿水彩蹭痕",
            "ok": false
          },
          {
            "clueId": "ep2_c3",
            "label": "75cm处绿色童车漆擦痕",
            "ok": false
          },
          {
            "clueId": "ep2_c4",
            "label": "8:41:12橱窗反光误拍",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "spot_odd",
    "puzzleTitle": "放大镜找不同 (Lv.1)",
    "neutralInvestigation": true,
    "eliminationSteps": [
      {
        "prompt": "【排除步骤 1/3 · 笔头粗细与熊老板证言】假信是 1.5mm 细圆头笔迹，谁包里只有 6mm 宽扁斜头笔，且 8:25–8:55 被熊老板证实没离开过长椅？点击排除！",
        "targetSuspectId": "npc_fox",
        "successFeedback": "排除正确！红狐魔术师的宽扁头紫笔写不出细圆字，而且熊老板证实他没过马路靠近邮筒！",
        "wrongHint": "核对一下谁的笔头是 6mm 宽扁斜头，且熊老板证实一直在长椅边。"
      },
      {
        "prompt": "【排除步骤 2/3 · 惯用手与时间证言】假信是右撇子写成的，哪位嫌疑人是左撇子且 8:15 在街角买咖啡后 8:20 就去了北边公园？点击排除！",
        "targetSuspectId": "char_thief",
        "successFeedback": "排除正确！怪盗 U 是左撇子，不可能在信纸右下角蹭上右撇子水彩印，8:20 后也不在现场！",
        "wrongHint": "看看谁的咖啡小票时间是 8:15，而且本人强调自己是左撇子。"
      },
      {
        "prompt": "【排除步骤 3/3 · 迟到真相】剩下两位中，谁只是 8:45 偷买蛋挞迟到了五分钟，身上既没有绿色折叠童车也没有 37mm 镜头盖？点击排除！",
        "targetSuspectId": "npc_penguin",
        "successFeedback": "排除正确！企鹅邮差只是偷买蛋挞怕扣工资才瞒报时间，和假信及车漆无关！准备指认最后一位嫌疑人吧。",
        "wrongHint": "听听哪位证人在追问中承认自己 8:45 是去买蛋挞了。"
      }
    ]
  },
  {
    "id": 3,
    "season": 1,
    "difficulty": 1,
    "title": "第 3 话 · 事务所七点钟谜案",
    "shortTitle": "第 3 话 · 事务所七点钟谜案",
    "location": "呼噜宝事务所",
    "hook": "呼噜宝珍藏的「黄金红薯徽章」不见了，壁钟却停在 7 点整！",
    "mainScene": "office",
    "investigateScene": "office",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 3 话新委托来啦！地点在「呼噜宝事务所」：呼噜宝珍藏的「黄金红薯徽章」不见了，壁钟却停在 7 点整！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 4 位：小熊布朗、考拉管理员、松鼠钟表匠、企鹅邮差。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep3_t1",
        "npcKey": "char_brown",
        "spriteKey": "char_brown",
        "speaker": "小熊布朗",
        "role": "侦探助手",
        "badgeColor": "#9C6B3B",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「呼噜宝事务所」的事实！",
        "followUp": "我 6:50 到 7:15 一直坐在书桌前整理昨天借阅的案卷，没碰过挂钟也没带螺丝刀！"
      },
      {
        "id": "ep3_t2",
        "npcKey": "npc_koala",
        "spriteKey": "char_brown",
        "speaker": "考拉管理员",
        "role": "小镇图书馆馆员",
        "badgeColor": "#7D8C78",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「齿轮润滑油滴」和「迷你十字螺丝」里！",
        "followUp": "我 6:55 在前台核对借书卡登记本，全程都有时间戳记录，而且我连挂钟后盖怎么开都不知道。"
      },
      {
        "id": "ep3_t3",
        "npcKey": "npc_squirrel",
        "spriteKey": "char_brown",
        "speaker": "松鼠钟表匠",
        "role": "老街钟表店主",
        "badgeColor": "#B86B2B",
        "quote": "我只是路过门口打个招呼，从来没碰过事务所里的钟和书柜！（我发誓自己有不在场证明！）",
        "followUp": "我只是路过事务所门口看了一眼，才没动过什么齿轮和螺丝呢……不过我刚才好像把手帕落在门边了。"
      },
      {
        "id": "ep3_t4",
        "npcKey": "npc_penguin",
        "spriteKey": "char_police",
        "speaker": "企鹅邮差",
        "role": "小镇快递员",
        "badgeColor": "#3B92B8",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「齿轮润滑油滴」有关的异常动静！",
        "followUp": "我 7:00 整在楼下投递早报，7:05 才上楼敲门，手里只有一摞信件和签收单，没机会拨动挂钟。"
      }
    ],
    "clues": [
      {
        "id": "ep3_c1",
        "label": "齿轮润滑油滴",
        "note": "壁钟发条口渗出新鲜的精密钟表油，散发松鼠钟表店特有的松木味。",
        "hint": "检查书架旁的挂钟下方。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.34,
            "ry": 0.68,
            "r": 0.048
          }
        ]
      },
      {
        "id": "ep3_c2",
        "label": "迷你十字螺丝",
        "note": "徽章展示盒铰链处落下一颗 2 毫米表匠专用螺丝。",
        "hint": "看看书柜中层展盒附近。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.28,
            "ry": 0.65,
            "r": 0.045
          }
        ]
      },
      {
        "id": "ep3_c3",
        "label": "拨慢的时针痕",
        "note": "玻璃表盘内侧有镊子划痕，有人故意把 6:30 拨到了 7:00 制造时间差。",
        "hint": "留意高处玻璃瓶与钟面反光。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.28,
            "ry": 0.82,
            "r": 0.05
          }
        ]
      },
      {
        "id": "ep3_d1",
        "label": "散落的旧报纸",
        "note": "【干扰项】这是上周的绿叶镇周报，上面没有任何指纹。",
        "hint": "旧报纸属于无关干扰物证。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.29,
            "ry": 0.86,
            "r": 0.054
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "char_brown",
        "key": "char_brown",
        "name": "小熊布朗",
        "role": "侦探助手",
        "badgeColor": "#9C6B3B",
        "trait": "随身带案件笔记本、负责记录证言与时间线",
        "isCulprit": false,
        "exoneration": "小熊布朗的时间线已由现场记录与目击者交叉核实，且与关键物证「齿轮润滑油滴」完全无关。"
      },
      {
        "id": "npc_koala",
        "key": "char_brown",
        "name": "考拉管理员",
        "role": "小镇图书馆馆员",
        "badgeColor": "#7D8C78",
        "trait": "说话轻声细语、对借书卡登记时间一清二楚",
        "isCulprit": false,
        "exoneration": "考拉管理员案发时段有确凿不在场证明，身上也没有「齿轮润滑油滴」或「迷你十字螺丝」的相关痕迹。"
      },
      {
        "id": "npc_squirrel",
        "key": "char_brown",
        "name": "松鼠钟表匠",
        "role": "老街钟表店主",
        "badgeColor": "#B86B2B",
        "trait": "手指灵巧、常携带精密螺丝刀与齿轮润滑油",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_penguin",
        "key": "char_police",
        "name": "企鹅邮差",
        "role": "小镇快递员",
        "badgeColor": "#3B92B8",
        "trait": "走起路来摇摇摆摆、记得每家每户的投递时刻",
        "isCulprit": false,
        "exoneration": "企鹅邮差的时间线已由现场记录与目击者交叉核实，且与关键物证「齿轮润滑油滴」完全无关。"
      }
    ],
    "culpritId": "npc_squirrel",
    "culpritName": "松鼠钟表匠",
    "culpritKey": "char_brown",
    "deduction": {
      "question": "结合 4 位证人的追问与现场线索，排除三位拥有时间记录的清白者！",
      "options": [
        {
          "id": "d1",
          "text": "核对整理案卷、前台登记与楼下投递三条时间线，排除三位清白嫌疑人",
          "ok": true,
          "feedback": "漂亮！只有最后一位嫌疑人携带精密工具，能留下油滴与十字螺丝。"
        },
        {
          "id": "d2",
          "text": "因为现场有旧报纸就直接猜是送信人干的",
          "ok": false,
          "feedback": "不能只看单一物品，要核对时间记录与工具特征。"
        }
      ]
    },
    "continuityTease": "第 3 话结案！下一话预告：第 4 话《深夜面粉爪印真相》等待解锁！",
    "contraRounds": [
      {
        "lie": "松鼠钟表匠：「我只是路过门口打个招呼，从来没碰过事务所里的钟和书柜！」",
        "winText": "呼噜！等等！物证「齿轮润滑油滴」直接证明你在说谎：壁钟发条口渗出新鲜的精密钟表油，散发松鼠钟表店特有的松木味。",
        "evidences": [
          {
            "clueId": "ep3_c1",
            "label": "齿轮润滑油滴",
            "ok": true
          },
          {
            "clueId": "ep3_c2",
            "label": "迷你十字螺丝",
            "ok": false
          },
          {
            "clueId": "ep3_c3",
            "label": "拨慢的时针痕",
            "ok": false
          }
        ]
      },
      {
        "lie": "松鼠钟表匠：「我身上只有修表用的小镊子，绝不会留下任何油污！」",
        "winText": "铁证如山！「迷你十字螺丝」彻底粉碎了你的狡辩：徽章展示盒铰链处落下一颗 2 毫米表匠专用螺丝。",
        "evidences": [
          {
            "clueId": "ep3_c1",
            "label": "齿轮润滑油滴",
            "ok": false
          },
          {
            "clueId": "ep3_c2",
            "label": "迷你十字螺丝",
            "ok": true
          },
          {
            "clueId": "ep3_c3",
            "label": "拨慢的时针痕",
            "ok": false
          }
        ]
      }
    ],
    "puzzleType": "shadow_match",
    "puzzleTitle": "月光黑影配对 (Lv.1)",
    "neutralInvestigation": true,
    "eliminationSteps": [
      {
        "prompt": "【排除步骤 1/3 · 案卷时间线】6:50–7:15 一直在书桌前整理案卷、手里只有笔记本没有工具的是谁？点击排除！",
        "targetSuspectId": "char_brown",
        "successFeedback": "排除正确！小熊布朗全程整理案卷，没有机会也不携带精密钟表工具！",
        "wrongHint": "核对一下谁在 6:50–7:15 一直留在书桌前整理案卷。"
      },
      {
        "prompt": "【排除步骤 2/3 · 登记时间戳】6:55 在前台登记借书卡、全程有时间记录且不会拆挂钟的是谁？点击排除！",
        "targetSuspectId": "npc_koala",
        "successFeedback": "排除正确！考拉管理员全程在前台登记借书卡，与油滴和十字螺丝毫无关联！",
        "wrongHint": "看看谁的追问里提到了前台借书卡登记本。"
      },
      {
        "prompt": "【排除步骤 3/3 · 投递路线】7:00 整在楼下投递早报、7:05 才上楼敲门的是谁？点击排除！",
        "targetSuspectId": "npc_penguin",
        "successFeedback": "排除正确！企鹅邮差 7:00 在楼下送信，根本没接触过挂钟！去指认最后一位嫌疑人吧。",
        "wrongHint": "确认一下哪位证人 7:00 正在楼下投递早报。"
      }
    ]
  },
  {
    "id": 4,
    "season": 1,
    "difficulty": 1,
    "title": "第 4 话 · 深夜面粉爪印真相",
    "shortTitle": "第 4 话 · 深夜面粉爪印真相",
    "location": "胡萝卜面包屋后厨",
    "hook": "面包屋半夜响起偷吃声，地板上留下一串圆滚滚的动物爪印！",
    "mainScene": "bakery_clean",
    "investigateScene": "bakery_clean",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 4 话新委托来啦！地点在「胡萝卜面包屋后厨」：面包屋半夜响起偷吃声，地板上留下一串圆滚滚的动物爪印！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 4 位：斗牛犬老板、熊猫大厨、浣熊夜班保安、垂耳兔甜点师。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep4_t1",
        "npcKey": "char_baker",
        "spriteKey": "char_baker",
        "speaker": "斗牛犬老板",
        "role": "胡萝卜面包屋店主",
        "badgeColor": "#C87D44",
        "quote": "我昨晚九点就锁门回楼上睡觉了，半夜绝对没下过厨房！（我发誓自己有不在场证明！）",
        "followUp": "昨晚我确实在后厨泡了杯蜂蜜茶，可、可我后来回前厅锁门了，围裙上的纽扣哪时候掉的我也不知道……"
      },
      {
        "id": "ep4_t2",
        "npcKey": "npc_panda",
        "spriteKey": "char_baker",
        "speaker": "熊猫大厨",
        "role": "温泉旅馆主厨",
        "badgeColor": "#454A52",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「胡萝卜面包屋后厨」附近！",
        "followUp": "我昨晚 10 点就收拾完竹筒灶台回宿舍休息了，我腰间别的是竹制调味勺，围裙纽扣也一颗不少！"
      },
      {
        "id": "ep4_t3",
        "npcKey": "npc_raccoon",
        "spriteKey": "char_police",
        "speaker": "浣熊夜班保安",
        "role": "商场与博物馆保安",
        "badgeColor": "#5D6670",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「围裙纽扣」有关的异常动静！",
        "followUp": "我 10:15 巡逻到面包屋后巷时手电筒一直开着，我只喝热可可不喝蜂蜜茶，门外还有监控打卡记录。"
      },
      {
        "id": "ep4_t4",
        "npcKey": "npc_rabbit",
        "spriteKey": "char_apprentice",
        "speaker": "垂耳兔甜点师",
        "role": "糖果工坊主厨",
        "badgeColor": "#E88AA8",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「大号肉垫粉印」的痕迹！",
        "followUp": "我 9:30 就结束裱花工作回家了，随身只带草莓香精小瓶，而且我的兔脚印又窄又小，绝对不是大号肉垫！"
      }
    ],
    "clues": [
      {
        "id": "ep4_c1",
        "label": "围裙纽扣",
        "note": "烤炉门把手上挂着一颗棕色格子围裙纽扣，正好是老板身上缺的那颗。",
        "hint": "检查右侧砖砌烤炉门附近。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.36,
            "ry": 0.62,
            "r": 0.046
          }
        ]
      },
      {
        "id": "ep4_c2",
        "label": "大号肉垫粉印",
        "note": "地上的面粉爪印宽大圆润，和斗牛犬老板的脚掌尺寸完全一致。",
        "hint": "查看左下角地面的面粉印。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.5,
            "ry": 0.67,
            "r": 0.054
          }
        ]
      },
      {
        "id": "ep4_c3",
        "label": "温热蜂蜜茶杯",
        "note": "柜台边放着还冒热气的蜂蜜茶，只有老板习惯半夜配派喝。",
        "hint": "查看台面上的盘子与勺子旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.64,
            "ry": 0.69,
            "r": 0.054
          }
        ]
      },
      {
        "id": "ep4_d1",
        "label": "玻璃防尘罩",
        "note": "【干扰项】防尘罩是老板自己掀开晾凉面包用的，没有强行撬痕。",
        "hint": "防尘罩并无破坏痕迹。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.28,
            "ry": 0.82,
            "r": 0.058
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "char_baker",
        "key": "char_baker",
        "name": "斗牛犬老板",
        "role": "胡萝卜面包屋店主",
        "badgeColor": "#C87D44",
        "trait": "烘焙高手、围裙常沾面粉、极其珍惜招牌红薯派",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_panda",
        "key": "char_baker",
        "name": "熊猫大厨",
        "role": "温泉旅馆主厨",
        "badgeColor": "#454A52",
        "trait": "擅长竹筒饭与热汤、腰间别着竹制调味勺",
        "isCulprit": false,
        "exoneration": "熊猫大厨的证言与其他证人完全吻合，已被物证「围裙纽扣」和「大号肉垫粉印」逻辑排除。"
      },
      {
        "id": "npc_raccoon",
        "key": "char_police",
        "name": "浣熊夜班保安",
        "role": "商场与博物馆保安",
        "badgeColor": "#5D6670",
        "trait": "负责夜班巡逻、手电筒不离身、爱喝热可可",
        "isCulprit": false,
        "exoneration": "浣熊夜班保安的时间线已由现场记录与目击者交叉核实，且与关键物证「围裙纽扣」完全无关。"
      },
      {
        "id": "npc_rabbit",
        "key": "char_apprentice",
        "name": "垂耳兔甜点师",
        "role": "糖果工坊主厨",
        "badgeColor": "#E88AA8",
        "trait": "擅长裱花与水果塔、随身带草莓香精小瓶",
        "isCulprit": false,
        "exoneration": "垂耳兔甜点师案发时段有确凿不在场证明，身上也没有「围裙纽扣」或「大号肉垫粉印」的相关痕迹。"
      }
    ],
    "culpritId": "char_baker",
    "culpritName": "斗牛犬老板",
    "culpritKey": "char_baker",
    "deduction": {
      "question": "结合脚印特征、饮品习惯与围裙状态，逐一排除三位清白嫌疑人！",
      "options": [
        {
          "id": "d1",
          "text": "用脚印大小、打卡记录和围裙纽扣完整性依次排除三位清白者",
          "ok": true,
          "feedback": "严谨！纽扣、大号肉垫与温热蜂蜜茶正好指向同一位对象。"
        },
        {
          "id": "d2",
          "text": "只看台面上有玻璃防尘罩就随便猜一个人",
          "ok": false,
          "feedback": "玻璃防尘罩是厨房常规物品，不能单独作为定案依据。"
        }
      ]
    },
    "continuityTease": "第 4 话结案！下一话预告：第 5 话《向日葵花店枯萎事件》等待解锁！",
    "contraRounds": [
      {
        "lie": "斗牛犬老板：「我昨晚九点就锁门回楼上睡觉了，半夜绝对没下过厨房！」",
        "winText": "呼噜！等等！物证「围裙纽扣」直接证明你在说谎：烤炉门把手上挂着一颗棕色格子围裙纽扣，正好是老板身上缺的那颗。",
        "evidences": [
          {
            "clueId": "ep4_c1",
            "label": "围裙纽扣",
            "ok": true
          },
          {
            "clueId": "ep4_c2",
            "label": "大号肉垫粉印",
            "ok": false
          },
          {
            "clueId": "ep4_c3",
            "label": "温热蜂蜜茶杯",
            "ok": false
          }
        ]
      },
      {
        "lie": "斗牛犬老板：「烤盘里的红薯派一定是外面的野猫溜进来偷吃的！」",
        "winText": "铁证如山！「大号肉垫粉印」彻底粉碎了你的狡辩：地上的面粉爪印宽大圆润，和斗牛犬老板的脚掌尺寸完全一致。",
        "evidences": [
          {
            "clueId": "ep4_c1",
            "label": "围裙纽扣",
            "ok": false
          },
          {
            "clueId": "ep4_c2",
            "label": "大号肉垫粉印",
            "ok": true
          },
          {
            "clueId": "ep4_c3",
            "label": "温热蜂蜜茶杯",
            "ok": false
          }
        ]
      }
    ],
    "puzzleType": "count_clues",
    "puzzleTitle": "快眼数证物 (Lv.1)",
    "neutralInvestigation": true,
    "eliminationSteps": [
      {
        "prompt": "【排除步骤 1/3 · 脚印大小与下班时间】谁 9:30 就回家了，而且脚印又窄又小，不可能留下大号肉垫粉印？点击排除！",
        "targetSuspectId": "npc_rabbit",
        "successFeedback": "排除正确！垂耳兔甜点师下班最早且爪印窄小，与现场大号肉垫粉印明显不符！",
        "wrongHint": "核对一下谁提到了自己的脚印又窄又小且 9:30 回家。"
      },
      {
        "prompt": "【排除步骤 2/3 · 打卡与饮品习惯】谁 10:15 巡逻有打卡记录，且平时只喝热可可不喝蜂蜜茶？点击排除！",
        "targetSuspectId": "npc_raccoon",
        "successFeedback": "排除正确！浣熊夜班保安在后巷有打卡记录，也不喝温热蜂蜜茶！",
        "wrongHint": "看看哪位证人在追问里说了自己只喝热可可。"
      },
      {
        "prompt": "【排除步骤 3/3 · 围裙检查】剩下两位中，谁 10 点就回宿舍且围裙纽扣一颗没少？点击排除！",
        "targetSuspectId": "npc_panda",
        "successFeedback": "排除正确！熊猫大厨的围裙完好无损，10 点也已离开后厨！准备指认最后一位吧。",
        "wrongHint": "听听哪位厨师说自己围裙纽扣一颗不少。"
      }
    ]
  },
  {
    "id": 5,
    "season": 1,
    "difficulty": 1,
    "title": "第 5 话 · 向日葵花店枯萎事件",
    "shortTitle": "第 5 话 · 向日葵花店枯萎事",
    "location": "绿叶商业街花铺",
    "hook": "花店准备参加镇长寿宴的金色向日葵一夜之间全部垂头丧气！",
    "mainScene": "town",
    "investigateScene": "town",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 5 话新委托来啦！地点在「绿叶商业街花铺」：花店准备参加镇长寿宴的金色向日葵一夜之间全部垂头丧气！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 4 位：刺猬花艺师、红狐魔术师、梅花鹿画家、垂耳兔甜点师。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep5_t1",
        "npcKey": "npc_hedgehog",
        "spriteKey": "char_apprentice",
        "speaker": "刺猬花艺师",
        "role": "向日葵花店主",
        "badgeColor": "#599E52",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「绿叶商业街花铺」附近！",
        "followUp": "向日葵都是我亲手种的，我哪会用盐水伤害它们！上午我一直在花棚后头修剪枯叶，邻居可以作证。"
      },
      {
        "id": "ep5_t2",
        "npcKey": "npc_fox",
        "spriteKey": "char_thief",
        "speaker": "红狐魔术师",
        "role": "街头魔术演员",
        "badgeColor": "#D45D3A",
        "quote": "我只是路过买束满天星，连花盆的喷壶都没摸过！（我发誓自己有不在场证明！）",
        "followUp": "上午我只是在花铺旁练了会儿丝巾魔术……诶？地上这些金色亮片可不是我故意撒进去的呀！"
      },
      {
        "id": "ep5_t3",
        "npcKey": "npc_deer",
        "spriteKey": "char_apprentice",
        "speaker": "梅花鹿画家",
        "role": "美术馆驻场画家",
        "badgeColor": "#C68B59",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「金色闪光纸屑」的痕迹！",
        "followUp": "我整个上午都在广场长椅那边写生，画布上的水彩还没干呢，我背包里只有颜料盒没有喷壶。"
      },
      {
        "id": "ep5_t4",
        "npcKey": "npc_rabbit",
        "spriteKey": "char_apprentice",
        "speaker": "垂耳兔甜点师",
        "role": "糖果工坊主厨",
        "badgeColor": "#E88AA8",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「绿叶商业街花铺」的事实！",
        "followUp": "我 10 点送完马卡龙就回甜品屋了，带的是草莓香精，从来不碰盐水瓶和亮片。"
      }
    ],
    "clues": [
      {
        "id": "ep5_c1",
        "label": "盐水魔术瓶",
        "note": "花坛角落藏着一个贴着「舞台造雪盐水」的魔术暗瓶。",
        "hint": "检查街角花盆后方。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.17,
            "ry": 0.62,
            "r": 0.05
          }
        ]
      },
      {
        "id": "ep5_c2",
        "label": "金色闪光纸屑",
        "note": "向日葵泥土里混进了红狐魔术师袖口特有的星形亮片。",
        "hint": "观察花盆土壤表面。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.64,
            "ry": 0.79,
            "r": 0.048
          }
        ]
      },
      {
        "id": "ep5_c3",
        "label": "被调换的喷壶",
        "note": "原装清水喷壶被塞进了自行车篮里，换成了盐水壶。",
        "hint": "检查街边自行车车篮。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.47,
            "ry": 0.79,
            "r": 0.052
          }
        ]
      },
      {
        "id": "ep5_d1",
        "label": "落叶扫帚",
        "note": "【干扰项】扫帚上是干树叶，与向日葵根部盐渍无关。",
        "hint": "扫帚只是日常清扫工具。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.3,
            "ry": 0.79,
            "r": 0.056
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_hedgehog",
        "key": "char_apprentice",
        "name": "刺猬花艺师",
        "role": "向日葵花店主",
        "badgeColor": "#599E52",
        "trait": "衣服常沾花粉与湿润泥土、熟悉各类植物花期",
        "isCulprit": false,
        "exoneration": "刺猬花艺师的证言与其他证人完全吻合，已被物证「盐水魔术瓶」和「金色闪光纸屑」逻辑排除。"
      },
      {
        "id": "npc_fox",
        "key": "char_thief",
        "name": "红狐魔术师",
        "role": "街头魔术演员",
        "badgeColor": "#D45D3A",
        "trait": "擅长障眼法与丝巾魔术、袖口常藏闪光纸屑",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_deer",
        "key": "char_apprentice",
        "name": "梅花鹿画家",
        "role": "美术馆驻场画家",
        "badgeColor": "#C68B59",
        "trait": "指尖常沾水彩颜料、背着木制写生画板",
        "isCulprit": false,
        "exoneration": "梅花鹿画家案发时段有确凿不在场证明，身上也没有「盐水魔术瓶」或「金色闪光纸屑」的相关痕迹。"
      },
      {
        "id": "npc_rabbit",
        "key": "char_apprentice",
        "name": "垂耳兔甜点师",
        "role": "糖果工坊主厨",
        "badgeColor": "#E88AA8",
        "trait": "擅长裱花与水果塔、随身带草莓香精小瓶",
        "isCulprit": false,
        "exoneration": "垂耳兔甜点师的证言与其他证人完全吻合，已被物证「盐水魔术瓶」和「金色闪光纸屑」逻辑排除。"
      }
    ],
    "culpritId": "npc_fox",
    "culpritName": "红狐魔术师",
    "culpritKey": "char_thief",
    "deduction": {
      "question": "结合写生、送货路线与护理证言，逐一排除三位清白嫌疑人！",
      "options": [
        {
          "id": "d1",
          "text": "排除送完点心离开的、广场写生的以及有邻居作证的花艺师",
          "ok": true,
          "feedback": "太棒了！剩下的唯一一位与金色闪光纸屑、盐水魔术瓶完全吻合。"
        },
        {
          "id": "d2",
          "text": "花铺里有落叶扫帚，一定是负责扫地的人干的",
          "ok": false,
          "feedback": "扫帚是正常清洁工具，不能跳过核对人证与关键痕证。"
        }
      ]
    },
    "continuityTease": "第 5 话结案！下一话预告：第 6 话《图书馆消失的童话书》等待解锁！",
    "contraRounds": [
      {
        "lie": "红狐魔术师：「我只是路过买束满天星，连花盆的喷壶都没摸过！」",
        "winText": "呼噜！等等！物证「盐水魔术瓶」直接证明你在说谎：花坛角落藏着一个贴着「舞台造雪盐水」的魔术暗瓶。",
        "evidences": [
          {
            "clueId": "ep5_c1",
            "label": "盐水魔术瓶",
            "ok": true
          },
          {
            "clueId": "ep5_c2",
            "label": "金色闪光纸屑",
            "ok": false
          },
          {
            "clueId": "ep5_c3",
            "label": "被调换的喷壶",
            "ok": false
          }
        ]
      },
      {
        "lie": "红狐魔术师：「我的魔术道具都是干爽的丝巾，怎么可能弄坏花朵？」",
        "winText": "铁证如山！「金色闪光纸屑」彻底粉碎了你的狡辩：向日葵泥土里混进了红狐魔术师袖口特有的星形亮片。",
        "evidences": [
          {
            "clueId": "ep5_c1",
            "label": "盐水魔术瓶",
            "ok": false
          },
          {
            "clueId": "ep5_c2",
            "label": "金色闪光纸屑",
            "ok": true
          },
          {
            "clueId": "ep5_c3",
            "label": "被调换的喷壶",
            "ok": false
          }
        ]
      }
    ],
    "puzzleType": "whack_thief",
    "puzzleTitle": "快手抓真凶 (Lv.1)",
    "neutralInvestigation": true,
    "eliminationSteps": [
      {
        "prompt": "【排除步骤 1/3 · 送货路线】10 点送完马卡龙就回甜品屋、只带草莓香精不碰亮片的是谁？点击排除！",
        "targetSuspectId": "npc_rabbit",
        "successFeedback": "排除正确！垂耳兔甜点师送完点心就离开了，没有接触盐水瓶和闪光纸屑！",
        "wrongHint": "核对一下谁 10 点送完马卡龙就回了甜品屋。"
      },
      {
        "prompt": "【排除步骤 2/3 · 写生不在场证明】整个上午都在广场长椅写生、背包里只有水彩颜料的是谁？点击排除！",
        "targetSuspectId": "npc_deer",
        "successFeedback": "排除正确！梅花鹿画家一直在广场写生，没有机会调换喷壶！",
        "wrongHint": "看看哪位证人在广场长椅写生且画布还没干。"
      },
      {
        "prompt": "【排除步骤 3/3 · 护理记录与动机】剩下两位中，谁亲手种了向日葵且在花棚后修剪枯叶、有邻居作证？点击排除！",
        "targetSuspectId": "npc_hedgehog",
        "successFeedback": "排除正确！刺猬花艺师一直在花棚后修剪枯叶，没有动机毁掉心爱的向日葵！去指认最后一位吧。",
        "wrongHint": "确认一下哪位花艺师是向日葵的主人且有邻居作证。"
      }
    ]
  },
  {
    "id": 6,
    "season": 1,
    "difficulty": 1,
    "title": "第 6 话 · 图书馆消失的童话书",
    "shortTitle": "第 6 话 · 图书馆消失的童话",
    "location": "绿叶图书馆阅览室",
    "hook": "镇上唯一的《黄金胡萝卜传说》孤本在闭馆前十分钟凭空消失！",
    "mainScene": "office",
    "investigateScene": "office",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 6 话新委托来啦！地点在「绿叶图书馆阅览室」：镇上唯一的《黄金胡萝卜传说》孤本在闭馆前十分钟凭空消失！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 4 位：考拉管理员、山羊老教授、乌龟古董商、见习助手豆豆。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep6_t1",
        "npcKey": "npc_koala",
        "spriteKey": "char_brown",
        "speaker": "考拉管理员",
        "role": "小镇图书馆馆员",
        "badgeColor": "#7D8C78",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「绒布手套纤维」有关的异常动静！",
        "followUp": "我 2 点到 3 点一直守在总台盖借书章，手上沾的是蓝印泥，根本没有戴过绒布手套！"
      },
      {
        "id": "ep6_t2",
        "npcKey": "npc_goat",
        "spriteKey": "char_brown",
        "speaker": "山羊老教授",
        "role": "天文台与历史学者",
        "badgeColor": "#8E8B7A",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「借阅卡涂改痕」的痕迹！",
        "followUp": "我一直在二楼古籍区研究星图，楼梯口登记本写得清清楚楚，没下楼碰过童话书架。"
      },
      {
        "id": "ep6_t3",
        "npcKey": "npc_turtle",
        "spriteKey": "char_brown",
        "speaker": "乌龟古董商",
        "role": "老街藏品收藏家",
        "badgeColor": "#5A8A68",
        "quote": "我一直在角落看《古董鉴赏》，根本没走到高架孤本区！（我发誓自己有不在场证明！）",
        "followUp": "我、我只是想借那本初版童话书看看品相……戴绒布手套是为了不弄脏纸页嘛，涂改借阅卡可不是我干的！"
      },
      {
        "id": "ep6_t4",
        "npcKey": "char_apprentice",
        "spriteKey": "char_apprentice",
        "speaker": "见习助手豆豆",
        "role": "摄影小记者",
        "badgeColor": "#5CA86E",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「绒布手套纤维」和「借阅卡涂改痕」里！",
        "followUp": "我下午在操场拍社团活动，刚刚才跑进图书馆避风，相机时间戳能证明我 3 点前根本没进馆！"
      }
    ],
    "clues": [
      {
        "id": "ep6_c1",
        "label": "绒布手套纤维",
        "note": "孤本展示架玻璃锁上粘着墨绿色古董绒布纤维。",
        "hint": "检查书架高层展柜。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.58,
            "ry": 0.61,
            "r": 0.048
          }
        ]
      },
      {
        "id": "ep6_c2",
        "label": "借阅卡涂改痕",
        "note": "登记簿上乌龟古董商的离馆时间被改成了 16:40，墨水未干。",
        "hint": "查看书桌上的登记簿。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.67,
            "ry": 0.6,
            "r": 0.048
          }
        ]
      },
      {
        "id": "ep6_c3",
        "label": "宽大书衣折痕",
        "note": "桌子边遗落着一张印有古董店徽章的防尘书衣。",
        "hint": "留意右侧书柜下方。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.76,
            "ry": 0.61,
            "r": 0.054
          }
        ]
      },
      {
        "id": "ep6_d1",
        "label": "断掉的铅笔芯",
        "note": "【干扰项】这是小学生写作业弄断的普通 HB 铅笔。",
        "hint": "普通铅笔芯是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.62,
            "ry": 0.64,
            "r": 0.048
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_koala",
        "key": "char_brown",
        "name": "考拉管理员",
        "role": "小镇图书馆馆员",
        "badgeColor": "#7D8C78",
        "trait": "说话轻声细语、对借书卡登记时间一清二楚",
        "isCulprit": false,
        "exoneration": "考拉管理员的时间线已由现场记录与目击者交叉核实，且与关键物证「绒布手套纤维」完全无关。"
      },
      {
        "id": "npc_goat",
        "key": "char_brown",
        "name": "山羊老教授",
        "role": "天文台与历史学者",
        "badgeColor": "#8E8B7A",
        "trait": "蓄着白胡子、喜欢用放大镜研究星图与古籍",
        "isCulprit": false,
        "exoneration": "山羊老教授案发时段有确凿不在场证明，身上也没有「绒布手套纤维」或「借阅卡涂改痕」的相关痕迹。"
      },
      {
        "id": "npc_turtle",
        "key": "char_brown",
        "name": "乌龟古董商",
        "role": "老街藏品收藏家",
        "badgeColor": "#5A8A68",
        "trait": "行动稳重、随身带着绒布手套与古董放大镜",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "char_apprentice",
        "key": "char_apprentice",
        "name": "见习助手豆豆",
        "role": "摄影小记者",
        "badgeColor": "#5CA86E",
        "trait": "背着小相机四处抓拍、偶尔粗心弄乱现场",
        "isCulprit": false,
        "exoneration": "见习助手豆豆的时间线已由现场记录与目击者交叉核实，且与关键物证「绒布手套纤维」完全无关。"
      }
    ],
    "culpritId": "npc_turtle",
    "culpritName": "乌龟古董商",
    "culpritKey": "char_brown",
    "deduction": {
      "question": "结合入馆时间、楼层登记与总台岗位记录，逐一排除三位清白嫌疑人！",
      "options": [
        {
          "id": "d1",
          "text": "用相机时间戳、二楼登记本和总台盖章记录逐一排除三位清白者",
          "ok": true,
          "feedback": "完美推理！绒布手套纤维与借阅卡涂改痕精准锁定了唯一目标。"
        },
        {
          "id": "d2",
          "text": "桌上有断掉的铅笔芯，随便挑一位学生就行",
          "ok": false,
          "feedback": "断铅笔芯无法证明谁接触了童话书，必须回到证据链本身。"
        }
      ]
    },
    "continuityTease": "第 6 话结案！下一话预告：第 7 话《糖果工坊草莓酱失踪》等待解锁！",
    "contraRounds": [
      {
        "lie": "乌龟古董商：「我一直在角落看《古董鉴赏》，根本没走到高架孤本区！」",
        "winText": "呼噜！等等！物证「绒布手套纤维」直接证明你在说谎：孤本展示架玻璃锁上粘着墨绿色古董绒布纤维。",
        "evidences": [
          {
            "clueId": "ep6_c1",
            "label": "绒布手套纤维",
            "ok": true
          },
          {
            "clueId": "ep6_c2",
            "label": "借阅卡涂改痕",
            "ok": false
          },
          {
            "clueId": "ep6_c3",
            "label": "宽大书衣折痕",
            "ok": false
          }
        ]
      },
      {
        "lie": "乌龟古董商：「我的公文包那么小，根本装不下厚重的精装童话书！」",
        "winText": "铁证如山！「借阅卡涂改痕」彻底粉碎了你的狡辩：登记簿上乌龟古董商的离馆时间被改成了 16:40，墨水未干。",
        "evidences": [
          {
            "clueId": "ep6_c1",
            "label": "绒布手套纤维",
            "ok": false
          },
          {
            "clueId": "ep6_c2",
            "label": "借阅卡涂改痕",
            "ok": true
          },
          {
            "clueId": "ep6_c3",
            "label": "宽大书衣折痕",
            "ok": false
          }
        ]
      }
    ],
    "puzzleType": "memory_match",
    "puzzleTitle": "证物翻牌记忆 (Lv.1)",
    "neutralInvestigation": true,
    "eliminationSteps": [
      {
        "prompt": "【排除步骤 1/3 · 入馆时间戳】下午一直在操场拍社团活动、相机时间证明 3 点前没进馆的是谁？点击排除！",
        "targetSuspectId": "char_apprentice",
        "successFeedback": "排除正确！见习助手豆豆 3 点前根本不在图书馆里！",
        "wrongHint": "核对一下谁有操场拍摄的相机时间戳。"
      },
      {
        "prompt": "【排除步骤 2/3 · 楼层登记本】一直在二楼古籍区研究星图、登记本证实没下楼的是谁？点击排除！",
        "targetSuspectId": "npc_goat",
        "successFeedback": "排除正确！山羊老教授全程在二楼古籍区，没有接触童话书架！",
        "wrongHint": "看看哪位教授一直在二楼研究星图。"
      },
      {
        "prompt": "【排除步骤 3/3 · 盖章岗位】剩下两位中，谁 2 点到 3 点一直守在总台盖蓝印泥借书章、没戴过绒布手套？点击排除！",
        "targetSuspectId": "npc_koala",
        "successFeedback": "排除正确！考拉管理员一直在总台盖章，不戴绒布手套！准备指认最后一位吧。",
        "wrongHint": "听听哪位管理员手上沾的是蓝印泥。"
      }
    ]
  },
  {
    "id": 7,
    "season": 1,
    "difficulty": 1,
    "title": "第 7 话 · 糖果工坊草莓酱失踪",
    "shortTitle": "第 7 话 · 糖果工坊草莓酱失",
    "location": "糖果工坊厨房",
    "hook": "垂耳兔甜点师熬了三小时的特级草莓酱罐子不翼而飞！",
    "mainScene": "bakery_clean",
    "investigateScene": "bakery_clean",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 7 话新委托来啦！地点在「糖果工坊厨房」：垂耳兔甜点师熬了三小时的特级草莓酱罐子不翼而飞！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 4 位：垂耳兔甜点师、熊猫大厨、鹦鹉主持人、斗牛犬老板。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep7_t1",
        "npcKey": "npc_rabbit",
        "spriteKey": "char_apprentice",
        "speaker": "垂耳兔甜点师",
        "role": "糖果工坊主厨",
        "badgeColor": "#E88AA8",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「果酱爪印谱纸」的痕迹！"
      },
      {
        "id": "ep7_t2",
        "npcKey": "npc_panda",
        "spriteKey": "char_baker",
        "speaker": "熊猫大厨",
        "role": "温泉旅馆主厨",
        "badgeColor": "#454A52",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「糖果工坊厨房」的事实！"
      },
      {
        "id": "ep7_t3",
        "npcKey": "npc_parrot",
        "spriteKey": "char_apprentice",
        "speaker": "鹦鹉主持人",
        "role": "小镇舞台司仪",
        "badgeColor": "#D84E5A",
        "quote": "我在外面广场背台词呢，嗓子哑了怎么会来偷吃甜腻的果酱？（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep7_t4",
        "npcKey": "char_baker",
        "spriteKey": "char_baker",
        "speaker": "斗牛犬老板",
        "role": "胡萝卜面包屋店主",
        "badgeColor": "#C87D44",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「糖果工坊厨房」附近！"
      }
    ],
    "clues": [
      {
        "id": "ep7_c1",
        "label": "红绿尾羽",
        "note": "高窗窗台勾住一根鲜艳的红绿色鹦鹉尾羽。",
        "hint": "检查右侧高处窗户边缘。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.28,
            "ry": 0.82,
            "r": 0.085
          },
          {
            "rx": 0.13,
            "ry": 0.9,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep7_c2",
        "label": "果酱爪印谱纸",
        "note": "柜台边遗落半张主持手卡，角落沾着新鲜草莓果酱。",
        "hint": "查看台面中央盘子旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.5,
            "ry": 0.85,
            "r": 0.085
          },
          {
            "rx": 0.31,
            "ry": 0.68,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep7_c3",
        "label": "木勺刮痕",
        "note": "罐盖掉在柜台左侧，内壁留有尖喙啄过的三角形凹痕。",
        "hint": "查看柜台左侧丝带附近。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.83,
            "r": 0.085
          },
          {
            "rx": 0.64,
            "ry": 0.61,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep7_d1",
        "label": "空面粉罐",
        "note": "【干扰项】面粉罐密封完好，表面落着一层薄灰。",
        "hint": "未开封的面粉罐是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.36,
            "ry": 0.62,
            "r": 0.056
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_rabbit",
        "key": "char_apprentice",
        "name": "垂耳兔甜点师",
        "role": "糖果工坊主厨",
        "badgeColor": "#E88AA8",
        "trait": "擅长裱花与水果塔、随身带草莓香精小瓶",
        "isCulprit": false,
        "exoneration": "垂耳兔甜点师案发时段有确凿不在场证明，身上也没有「红绿尾羽」或「果酱爪印谱纸」的相关痕迹。"
      },
      {
        "id": "npc_panda",
        "key": "char_baker",
        "name": "熊猫大厨",
        "role": "温泉旅馆主厨",
        "badgeColor": "#454A52",
        "trait": "擅长竹筒饭与热汤、腰间别着竹制调味勺",
        "isCulprit": false,
        "exoneration": "熊猫大厨的证言与其他证人完全吻合，已被物证「红绿尾羽」和「果酱爪印谱纸」逻辑排除。"
      },
      {
        "id": "npc_parrot",
        "key": "char_apprentice",
        "name": "鹦鹉主持人",
        "role": "小镇舞台司仪",
        "badgeColor": "#D84E5A",
        "trait": "嗓门洪亮、羽毛鲜艳、总爱在后台彩排台词",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "char_baker",
        "key": "char_baker",
        "name": "斗牛犬老板",
        "role": "胡萝卜面包屋店主",
        "badgeColor": "#C87D44",
        "trait": "烘焙高手、围裙常沾面粉、极其珍惜招牌红薯派",
        "isCulprit": false,
        "exoneration": "斗牛犬老板案发时段有确凿不在场证明，身上也没有「红绿尾羽」或「果酱爪印谱纸」的相关痕迹。"
      }
    ],
    "culpritId": "npc_parrot",
    "culpritName": "鹦鹉主持人",
    "culpritKey": "char_apprentice",
    "deduction": {
      "question": "结合全部 4 位嫌疑人的口供与关键物证「红绿尾羽」「果酱爪印谱纸」「木勺刮痕」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep7_ded_ok",
          "text": "「红绿尾羽」与「果酱爪印谱纸」直接戳穿了鹦鹉主持人的不在场谎言，再结合「木勺刮痕」形成完整铁证链，真凶必是鹦鹉主持人！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定鹦鹉主持人的双重矛盾！"
        },
        {
          "id": "ep7_ded_w1",
          "text": "仅凭干扰项「空面粉罐」就能断定是垂耳兔甜点师干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「空面粉罐」只是现场干扰项，且垂耳兔甜点师有明确不在场证明！"
        },
        {
          "id": "ep7_ded_w2",
          "text": "因为熊猫大厨当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 7 话结案！下一话预告：第 8 话《绿叶小学奖杯调包案》等待解锁！",
    "contraRounds": [
      {
        "lie": "鹦鹉主持人：「我在外面广场背台词呢，嗓子哑了怎么会来偷吃甜腻的果酱？」",
        "winText": "呼噜！等等！物证「红绿尾羽」直接证明你在说谎：高窗窗台勾住一根鲜艳的红绿色鹦鹉尾羽。",
        "evidences": [
          {
            "clueId": "ep7_c1",
            "label": "红绿尾羽",
            "ok": true
          },
          {
            "clueId": "ep7_c2",
            "label": "果酱爪印谱纸",
            "ok": false
          },
          {
            "clueId": "ep7_c3",
            "label": "木勺刮痕",
            "ok": false
          }
        ]
      },
      {
        "lie": "鹦鹉主持人：「厨房窗户那么高，我又没带梯子根本爬不上去！」",
        "winText": "铁证如山！「果酱爪印谱纸」彻底粉碎了你的狡辩：柜台边遗落半张主持手卡，角落沾着新鲜草莓果酱。",
        "evidences": [
          {
            "clueId": "ep7_c1",
            "label": "红绿尾羽",
            "ok": false
          },
          {
            "clueId": "ep7_c2",
            "label": "果酱爪印谱纸",
            "ok": true
          },
          {
            "clueId": "ep7_c3",
            "label": "木勺刮痕",
            "ok": false
          }
        ]
      }
    ],
    "puzzleType": "simon_says",
    "puzzleTitle": "警铃暗号记忆 (Lv.1)"
  },
  {
    "id": 8,
    "season": 1,
    "difficulty": 1,
    "title": "第 8 话 · 绿叶小学奖杯调包案",
    "shortTitle": "第 8 话 · 绿叶小学奖杯调包",
    "location": "绿叶小学荣誉室",
    "hook": "运动会冠军金杯变成了一个涂了金漆的塑料杯！",
    "mainScene": "office",
    "investigateScene": "office",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 8 话新委托来啦！地点在「绿叶小学荣誉室」：运动会冠军金杯变成了一个涂了金漆的塑料杯！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 4 位：柴犬体育老师、梅花鹿画家、狸猫道具师、见习助手豆豆。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep8_t1",
        "npcKey": "npc_shiba",
        "spriteKey": "char_police",
        "speaker": "柴犬体育老师",
        "role": "绿叶小学老师",
        "badgeColor": "#D48B36",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「绿叶小学荣誉室」的事实！"
      },
      {
        "id": "ep8_t2",
        "npcKey": "npc_deer",
        "spriteKey": "char_apprentice",
        "speaker": "梅花鹿画家",
        "role": "美术馆驻场画家",
        "badgeColor": "#C68B59",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「弹簧假底机关」和「金漆指纹手套」里！"
      },
      {
        "id": "ep8_t3",
        "npcKey": "npc_tanuki",
        "spriteKey": "char_thief",
        "speaker": "狸猫道具师",
        "role": "马戏团机关设计师",
        "badgeColor": "#8C6239",
        "quote": "我只是帮学校修舞台幕布，荣誉室的门锁着我进不去！（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep8_t4",
        "npcKey": "char_apprentice",
        "spriteKey": "char_apprentice",
        "speaker": "见习助手豆豆",
        "role": "摄影小记者",
        "badgeColor": "#5CA86E",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「弹簧假底机关」有关的异常动静！"
      }
    ],
    "clues": [
      {
        "id": "ep8_c1",
        "label": "弹簧假底机关",
        "note": "塑料假杯底座装有狸猫道具师惯用的微型配重弹簧。",
        "hint": "检查中央展示台附近。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.28,
            "ry": 0.82,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep8_c2",
        "label": "金漆指纹手套",
        "note": "荣誉室门框缝里夹着一块沾满未干金漆的帆布碎块。",
        "hint": "查看右侧书柜旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.42,
            "ry": 0.84,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep8_c3",
        "label": "备用钥匙拓泥",
        "note": "窗台角落留着一小块印有钥匙齿痕的橡皮泥。",
        "hint": "检查左侧窗台边。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.85,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep8_d1",
        "label": "运动口哨绳",
        "note": "【干扰项】这是柴犬老师昨天开会遗忘的备用挂绳，并无金漆。",
        "hint": "口哨绳是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.22,
            "ry": 0.66,
            "r": 0.085
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_shiba",
        "key": "char_police",
        "name": "柴犬体育老师",
        "role": "绿叶小学老师",
        "badgeColor": "#D48B36",
        "trait": "脖挂银色口哨、穿运动鞋、熟悉操场每个角落",
        "isCulprit": false,
        "exoneration": "柴犬体育老师的证言与其他证人完全吻合，已被物证「弹簧假底机关」和「金漆指纹手套」逻辑排除。"
      },
      {
        "id": "npc_deer",
        "key": "char_apprentice",
        "name": "梅花鹿画家",
        "role": "美术馆驻场画家",
        "badgeColor": "#C68B59",
        "trait": "指尖常沾水彩颜料、背着木制写生画板",
        "isCulprit": false,
        "exoneration": "梅花鹿画家的时间线已由现场记录与目击者交叉核实，且与关键物证「弹簧假底机关」完全无关。"
      },
      {
        "id": "npc_tanuki",
        "key": "char_thief",
        "name": "狸猫道具师",
        "role": "马戏团机关设计师",
        "badgeColor": "#8C6239",
        "trait": "擅长制作假箱子、弹簧机关和舞台烟雾弹",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "char_apprentice",
        "key": "char_apprentice",
        "name": "见习助手豆豆",
        "role": "摄影小记者",
        "badgeColor": "#5CA86E",
        "trait": "背着小相机四处抓拍、偶尔粗心弄乱现场",
        "isCulprit": false,
        "exoneration": "见习助手豆豆的证言与其他证人完全吻合，已被物证「弹簧假底机关」和「金漆指纹手套」逻辑排除。"
      }
    ],
    "culpritId": "npc_tanuki",
    "culpritName": "狸猫道具师",
    "culpritKey": "char_thief",
    "deduction": {
      "question": "结合全部 4 位嫌疑人的口供与关键物证「弹簧假底机关」「金漆指纹手套」「备用钥匙拓泥」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep8_ded_ok",
          "text": "「弹簧假底机关」与「金漆指纹手套」直接戳穿了狸猫道具师的不在场谎言，再结合「备用钥匙拓泥」形成完整铁证链，真凶必是狸猫道具师！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定狸猫道具师的双重矛盾！"
        },
        {
          "id": "ep8_ded_w1",
          "text": "仅凭干扰项「运动口哨绳」就能断定是柴犬体育老师干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「运动口哨绳」只是现场干扰项，且柴犬体育老师有明确不在场证明！"
        },
        {
          "id": "ep8_ded_w2",
          "text": "因为梅花鹿画家当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 8 话结案！下一话预告：第 9 话《邮局错投的神秘包裹》等待解锁！",
    "contraRounds": [
      {
        "lie": "狸猫道具师：「我只是帮学校修舞台幕布，荣誉室的门锁着我进不去！」",
        "winText": "呼噜！等等！物证「弹簧假底机关」直接证明你在说谎：塑料假杯底座装有狸猫道具师惯用的微型配重弹簧。",
        "evidences": [
          {
            "clueId": "ep8_c1",
            "label": "弹簧假底机关",
            "ok": true
          },
          {
            "clueId": "ep8_c2",
            "label": "金漆指纹手套",
            "ok": false
          },
          {
            "clueId": "ep8_c3",
            "label": "备用钥匙拓泥",
            "ok": false
          }
        ]
      },
      {
        "lie": "狸猫道具师：「我手里只有木工胶，哪来的金色喷漆做假奖杯？」",
        "winText": "铁证如山！「金漆指纹手套」彻底粉碎了你的狡辩：荣誉室门框缝里夹着一块沾满未干金漆的帆布碎块。",
        "evidences": [
          {
            "clueId": "ep8_c1",
            "label": "弹簧假底机关",
            "ok": false
          },
          {
            "clueId": "ep8_c2",
            "label": "金漆指纹手套",
            "ok": true
          },
          {
            "clueId": "ep8_c3",
            "label": "备用钥匙拓泥",
            "ok": false
          }
        ]
      }
    ],
    "puzzleType": "flash_grid",
    "puzzleTitle": "深夜脚印闪现 (Lv.1)"
  },
  {
    "id": 9,
    "season": 1,
    "difficulty": 1,
    "title": "第 9 话 · 邮局错投的神秘包裹",
    "shortTitle": "第 9 话 · 邮局错投的神秘包",
    "location": "绿叶小镇邮局街口",
    "hook": "镇长定制的生日礼盒被人悄悄换了快递单，差点寄往荒岛！",
    "mainScene": "town",
    "investigateScene": "town",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 9 话新委托来啦！地点在「绿叶小镇邮局街口」：镇长定制的生日礼盒被人悄悄换了快递单，差点寄往荒岛！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 4 位：企鹅邮差、水獭船长、松鼠钟表匠、怪盗 U。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep9_t1",
        "npcKey": "npc_penguin",
        "spriteKey": "char_police",
        "speaker": "企鹅邮差",
        "role": "小镇快递员",
        "badgeColor": "#3B92B8",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「潮湿海沙脚印」和「船用防水标签」里！"
      },
      {
        "id": "ep9_t2",
        "npcKey": "npc_otter",
        "spriteKey": "char_baker",
        "speaker": "水獭船长",
        "role": "海风港口渡轮船长",
        "badgeColor": "#3C8DAD",
        "quote": "我的渡轮还没靠岸呢，今天压根没来过商业街邮局！（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep9_t3",
        "npcKey": "npc_squirrel",
        "spriteKey": "char_brown",
        "speaker": "松鼠钟表匠",
        "role": "老街钟表店主",
        "badgeColor": "#B86B2B",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「潮湿海沙脚印」有关的异常动静！"
      },
      {
        "id": "ep9_t4",
        "npcKey": "char_thief",
        "spriteKey": "char_thief",
        "speaker": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「船用防水标签」的痕迹！"
      }
    ],
    "clues": [
      {
        "id": "ep9_c1",
        "label": "潮湿海沙脚印",
        "note": "邮筒前的干石板地上留着几粒带咸味的细海沙和贝壳屑。",
        "hint": "检查蓝色邮筒底部地面。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.36,
            "ry": 0.85,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep9_c2",
        "label": "船用防水标签",
        "note": "被撕下的旧快递单背面粘着港口专用防水胶带。",
        "hint": "查看邮筒投递口。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.37,
            "ry": 0.73,
            "r": 0.056
          }
        ]
      },
      {
        "id": "ep9_c3",
        "label": "渡轮时刻表",
        "note": "自行车旁掉出一张折成纸飞机的 10:15 靠岸船票。",
        "hint": "留意街道中央自行车旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.7,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep9_d1",
        "label": "褪色旧邮票",
        "note": "【干扰项】这是去年作废的纪念邮票，黏胶早已失效。",
        "hint": "旧邮票属于干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.26,
            "ry": 0.66,
            "r": 0.085
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_penguin",
        "key": "char_police",
        "name": "企鹅邮差",
        "role": "小镇快递员",
        "badgeColor": "#3B92B8",
        "trait": "走起路来摇摇摆摆、记得每家每户的投递时刻",
        "isCulprit": false,
        "exoneration": "企鹅邮差的时间线已由现场记录与目击者交叉核实，且与关键物证「潮湿海沙脚印」完全无关。"
      },
      {
        "id": "npc_otter",
        "key": "char_baker",
        "name": "水獭船长",
        "role": "海风港口渡轮船长",
        "badgeColor": "#3C8DAD",
        "trait": "常年戴水手帽、鞋底总沾着细海沙与贝壳碎",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_squirrel",
        "key": "char_brown",
        "name": "松鼠钟表匠",
        "role": "老街钟表店主",
        "badgeColor": "#B86B2B",
        "trait": "手指灵巧、常携带精密螺丝刀与齿轮润滑油",
        "isCulprit": false,
        "exoneration": "松鼠钟表匠的证言与其他证人完全吻合，已被物证「潮湿海沙脚印」和「船用防水标签」逻辑排除。"
      },
      {
        "id": "char_thief",
        "key": "char_thief",
        "name": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "trait": "戴礼帽穿紫披风、擅长变装与预告函、总爱炫耀技巧",
        "isCulprit": false,
        "exoneration": "怪盗 U的时间线已由现场记录与目击者交叉核实，且与关键物证「潮湿海沙脚印」完全无关。"
      }
    ],
    "culpritId": "npc_otter",
    "culpritName": "水獭船长",
    "culpritKey": "char_baker",
    "deduction": {
      "question": "结合全部 4 位嫌疑人的口供与关键物证「潮湿海沙脚印」「船用防水标签」「渡轮时刻表」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep9_ded_ok",
          "text": "「潮湿海沙脚印」与「船用防水标签」直接戳穿了水獭船长的不在场谎言，再结合「渡轮时刻表」形成完整铁证链，真凶必是水獭船长！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定水獭船长的双重矛盾！"
        },
        {
          "id": "ep9_ded_w1",
          "text": "仅凭干扰项「褪色旧邮票」就能断定是企鹅邮差干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「褪色旧邮票」只是现场干扰项，且企鹅邮差有明确不在场证明！"
        },
        {
          "id": "ep9_ded_w2",
          "text": "因为松鼠钟表匠当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 9 话结案！下一话预告：第 10 话《第一季终篇·双面预告函》等待解锁！",
    "contraRounds": [
      {
        "lie": "水獭船长：「我的渡轮还没靠岸呢，今天压根没来过商业街邮局！」",
        "winText": "呼噜！等等！物证「潮湿海沙脚印」直接证明你在说谎：邮筒前的干石板地上留着几粒带咸味的细海沙和贝壳屑。",
        "evidences": [
          {
            "clueId": "ep9_c1",
            "label": "潮湿海沙脚印",
            "ok": true
          },
          {
            "clueId": "ep9_c2",
            "label": "船用防水标签",
            "ok": false
          },
          {
            "clueId": "ep9_c3",
            "label": "渡轮时刻表",
            "ok": false
          }
        ]
      },
      {
        "lie": "水獭船长：「我连快递单长什么样都不知道，怎么会改收件地址？」",
        "winText": "铁证如山！「船用防水标签」彻底粉碎了你的狡辩：被撕下的旧快递单背面粘着港口专用防水胶带。",
        "evidences": [
          {
            "clueId": "ep9_c1",
            "label": "潮湿海沙脚印",
            "ok": false
          },
          {
            "clueId": "ep9_c2",
            "label": "船用防水标签",
            "ok": true
          },
          {
            "clueId": "ep9_c3",
            "label": "渡轮时刻表",
            "ok": false
          }
        ]
      }
    ],
    "puzzleType": "missing_item",
    "puzzleTitle": "失窃证物记忆 (Lv.1)"
  },
  {
    "id": 10,
    "season": 1,
    "difficulty": 1,
    "title": "第 10 话 · 第一季终篇·双面预告函",
    "shortTitle": "第 10 话 · 第一季终篇·双面",
    "location": "绿叶钟楼广场",
    "hook": "怪盗 U 宣告在钟声敲响时盗走「幸福胡萝卜雕像」，但现场竟出现两个怪盗！",
    "mainScene": "town",
    "investigateScene": "town",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 10 话新委托来啦！地点在「绿叶钟楼广场」：怪盗 U 宣告在钟声敲响时盗走「幸福胡萝卜雕像」，但现场竟出现两个怪盗！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 4 位：怪盗 U、红狐魔术师、狸猫道具师、浣熊夜班保安。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep10_t1",
        "npcKey": "char_thief",
        "spriteKey": "char_thief",
        "speaker": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "quote": "哈哈哈，我今晚一直在广场钟楼下和大家一起看魔术，分身乏术呀！（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep10_t2",
        "npcKey": "npc_fox",
        "spriteKey": "char_thief",
        "speaker": "红狐魔术师",
        "role": "街头魔术演员",
        "badgeColor": "#D45D3A",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「反光镜面机关」有关的异常动静！"
      },
      {
        "id": "ep10_t3",
        "npcKey": "npc_tanuki",
        "spriteKey": "char_thief",
        "speaker": "狸猫道具师",
        "role": "马戏团机关设计师",
        "badgeColor": "#8C6239",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「紫绒礼帽徽章」的痕迹！"
      },
      {
        "id": "ep10_t4",
        "npcKey": "npc_raccoon",
        "spriteKey": "char_police",
        "speaker": "浣熊夜班保安",
        "role": "商场与博物馆保安",
        "badgeColor": "#5D6670",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「绿叶钟楼广场」的事实！"
      }
    ],
    "clues": [
      {
        "id": "ep10_c1",
        "label": "反光镜面机关",
        "note": "雕像底座下藏着一块倾斜 45° 的镜板，用来制造「雕像还在」的错觉。",
        "hint": "检查右侧展示台下方。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.74,
            "ry": 0.75,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep10_c2",
        "label": "紫绒礼帽徽章",
        "note": "钟楼绳索扣上卡着怪盗 U 专属的 U 字形银色帽徽。",
        "hint": "查看左侧路灯绳索处。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.18,
            "ry": 0.73,
            "r": 0.056
          }
        ]
      },
      {
        "id": "ep10_c3",
        "label": "定时烟雾胶囊",
        "note": "人群后方的邮筒顶藏着延时 3 分钟起爆的紫色烟雾弹壳。",
        "hint": "检查蓝色邮筒顶部。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.7,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep10_d1",
        "label": "魔术师红丝巾",
        "note": "【干扰项】红狐魔术师演出时滑落的道具丝巾，与镜面机关无关。",
        "hint": "红丝巾是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.26,
            "ry": 0.66,
            "r": 0.085
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "char_thief",
        "key": "char_thief",
        "name": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "trait": "戴礼帽穿紫披风、擅长变装与预告函、总爱炫耀技巧",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_fox",
        "key": "char_thief",
        "name": "红狐魔术师",
        "role": "街头魔术演员",
        "badgeColor": "#D45D3A",
        "trait": "擅长障眼法与丝巾魔术、袖口常藏闪光纸屑",
        "isCulprit": false,
        "exoneration": "红狐魔术师的证言与其他证人完全吻合，已被物证「反光镜面机关」和「紫绒礼帽徽章」逻辑排除。"
      },
      {
        "id": "npc_tanuki",
        "key": "char_thief",
        "name": "狸猫道具师",
        "role": "马戏团机关设计师",
        "badgeColor": "#8C6239",
        "trait": "擅长制作假箱子、弹簧机关和舞台烟雾弹",
        "isCulprit": false,
        "exoneration": "狸猫道具师的时间线已由现场记录与目击者交叉核实，且与关键物证「反光镜面机关」完全无关。"
      },
      {
        "id": "npc_raccoon",
        "key": "char_police",
        "name": "浣熊夜班保安",
        "role": "商场与博物馆保安",
        "badgeColor": "#5D6670",
        "trait": "负责夜班巡逻、手电筒不离身、爱喝热可可",
        "isCulprit": false,
        "exoneration": "浣熊夜班保安案发时段有确凿不在场证明，身上也没有「反光镜面机关」或「紫绒礼帽徽章」的相关痕迹。"
      }
    ],
    "culpritId": "char_thief",
    "culpritName": "怪盗 U",
    "culpritKey": "char_thief",
    "deduction": {
      "question": "结合全部 4 位嫌疑人的口供与关键物证「反光镜面机关」「紫绒礼帽徽章」「定时烟雾胶囊」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep10_ded_ok",
          "text": "「反光镜面机关」与「紫绒礼帽徽章」直接戳穿了怪盗 U的不在场谎言，再结合「定时烟雾胶囊」形成完整铁证链，真凶必是怪盗 U！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定怪盗 U的双重矛盾！"
        },
        {
          "id": "ep10_ded_w1",
          "text": "仅凭干扰项「魔术师红丝巾」就能断定是红狐魔术师干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「魔术师红丝巾」只是现场干扰项，且红狐魔术师有明确不在场证明！"
        },
        {
          "id": "ep10_ded_w2",
          "text": "因为狸猫道具师当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 10 话结案！下一话预告：第 11 话《美术馆消失的星空画》等待解锁！",
    "contraRounds": [
      {
        "lie": "怪盗 U：「哈哈哈，我今晚一直在广场钟楼下和大家一起看魔术，分身乏术呀！」",
        "winText": "呼噜！等等！物证「反光镜面机关」直接证明你在说谎：雕像底座下藏着一块倾斜 45° 的镜板，用来制造「雕像还在」的错觉。",
        "evidences": [
          {
            "clueId": "ep10_c1",
            "label": "反光镜面机关",
            "ok": true
          },
          {
            "clueId": "ep10_c2",
            "label": "紫绒礼帽徽章",
            "ok": false
          },
          {
            "clueId": "ep10_c3",
            "label": "定时烟雾胶囊",
            "ok": false
          }
        ]
      },
      {
        "lie": "怪盗 U：「雕像罩子完好无损，我根本没带任何切割工具！」",
        "winText": "铁证如山！「紫绒礼帽徽章」彻底粉碎了你的狡辩：钟楼绳索扣上卡着怪盗 U 专属的 U 字形银色帽徽。",
        "evidences": [
          {
            "clueId": "ep10_c1",
            "label": "反光镜面机关",
            "ok": false
          },
          {
            "clueId": "ep10_c2",
            "label": "紫绒礼帽徽章",
            "ok": true
          },
          {
            "clueId": "ep10_c3",
            "label": "定时烟雾胶囊",
            "ok": false
          }
        ]
      }
    ],
    "puzzleType": "order_recall",
    "puzzleTitle": "证物顺序回放 (Lv.1)"
  },
  {
    "id": 11,
    "season": 2,
    "difficulty": 2,
    "title": "第 11 话 · 美术馆消失的星空画",
    "shortTitle": "第 11 话 · 美术馆消失的星空",
    "location": "绿叶美术馆",
    "hook": "梅花鹿画家刚完成的《星空胡萝卜》在午休后只剩下一个空画框！",
    "mainScene": "office",
    "investigateScene": "office",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 11 话新委托来啦！地点在「绿叶美术馆」：梅花鹿画家刚完成的《星空胡萝卜》在午休后只剩下一个空画框！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 4 位：梅花鹿画家、乌龟古董商、猫头鹰馆长、雪貂音乐家。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep11_t1",
        "npcKey": "npc_deer",
        "spriteKey": "char_apprentice",
        "speaker": "梅花鹿画家",
        "role": "美术馆驻场画家",
        "badgeColor": "#C68B59",
        "quote": "我中午一直在咖啡厅画草图，怎么可能自己把画藏起来？（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep11_t2",
        "npcKey": "npc_turtle",
        "spriteKey": "char_brown",
        "speaker": "乌龟古董商",
        "role": "老街藏品收藏家",
        "badgeColor": "#5A8A68",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「隐藏画筒夹层」的痕迹！"
      },
      {
        "id": "ep11_t3",
        "npcKey": "npc_owl",
        "spriteKey": "char_baker",
        "speaker": "猫头鹰馆长",
        "role": "绿叶博物馆馆长",
        "badgeColor": "#5E6B8A",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「绿叶美术馆」的事实！"
      },
      {
        "id": "ep11_t4",
        "npcKey": "npc_ferret",
        "spriteKey": "char_apprentice",
        "speaker": "雪貂音乐家",
        "role": "交响乐团小提琴手",
        "badgeColor": "#7B68AE",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「未干钴蓝颜料」和「隐藏画筒夹层」里！"
      }
    ],
    "clues": [
      {
        "id": "ep11_c1",
        "label": "未干钴蓝颜料",
        "note": "画框背板留着新鲜的钴蓝色指印，正是梅花鹿刚才调的新色。",
        "hint": "检查右侧书架与画框旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.3,
            "ry": 0.8,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep11_c2",
        "label": "隐藏画筒夹层",
        "note": "窗台花盆后藏着卷好的真画，外层裹着梅花鹿签名画布袋。",
        "hint": "检查左侧窗台花盆后。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.46,
            "ry": 0.69,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep11_c3",
        "label": "自导自演草稿",
        "note": "桌角压着一张写着「制造失窃话题提升画展人气」的便签。",
        "hint": "查看中央桌面文件。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.54,
            "ry": 0.69,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep11_d1",
        "label": "古董放大镜",
        "note": "【干扰项】乌龟古董商借来欣赏笔触的放大镜，干干净净。",
        "hint": "放大镜只是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.15,
            "ry": 0.65,
            "r": 0.085
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_deer",
        "key": "char_apprentice",
        "name": "梅花鹿画家",
        "role": "美术馆驻场画家",
        "badgeColor": "#C68B59",
        "trait": "指尖常沾水彩颜料、背着木制写生画板",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_turtle",
        "key": "char_brown",
        "name": "乌龟古董商",
        "role": "老街藏品收藏家",
        "badgeColor": "#5A8A68",
        "trait": "行动稳重、随身带着绒布手套与古董放大镜",
        "isCulprit": false,
        "exoneration": "乌龟古董商的时间线已由现场记录与目击者交叉核实，且与关键物证「未干钴蓝颜料」完全无关。"
      },
      {
        "id": "npc_owl",
        "key": "char_baker",
        "name": "猫头鹰馆长",
        "role": "绿叶博物馆馆长",
        "badgeColor": "#5E6B8A",
        "trait": "戴圆框眼镜、对文物年代和展柜钥匙极为熟悉",
        "isCulprit": false,
        "exoneration": "猫头鹰馆长案发时段有确凿不在场证明，身上也没有「未干钴蓝颜料」或「隐藏画筒夹层」的相关痕迹。"
      },
      {
        "id": "npc_ferret",
        "key": "char_apprentice",
        "name": "雪貂音乐家",
        "role": "交响乐团小提琴手",
        "badgeColor": "#7B68AE",
        "trait": "常带松香粉与乐谱夹、听觉极其敏锐",
        "isCulprit": false,
        "exoneration": "雪貂音乐家的证言与其他证人完全吻合，已被物证「未干钴蓝颜料」和「隐藏画筒夹层」逻辑排除。"
      }
    ],
    "culpritId": "npc_deer",
    "culpritName": "梅花鹿画家",
    "culpritKey": "char_apprentice",
    "deduction": {
      "question": "结合全部 4 位嫌疑人的口供与关键物证「未干钴蓝颜料」「隐藏画筒夹层」「自导自演草稿」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep11_ded_ok",
          "text": "「未干钴蓝颜料」与「隐藏画筒夹层」直接戳穿了梅花鹿画家的不在场谎言，再结合「自导自演草稿」形成完整铁证链，真凶必是梅花鹿画家！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定梅花鹿画家的双重矛盾！"
        },
        {
          "id": "ep11_ded_w1",
          "text": "仅凭干扰项「古董放大镜」就能断定是乌龟古董商干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「古董放大镜」只是现场干扰项，且乌龟古董商有明确不在场证明！"
        },
        {
          "id": "ep11_ded_w2",
          "text": "因为猫头鹰馆长当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 11 话结案！下一话预告：第 12 话《音乐厅断裂的琴弦》等待解锁！",
    "contraRounds": [
      {
        "lie": "梅花鹿画家：「我中午一直在咖啡厅画草图，怎么可能自己把画藏起来？」",
        "winText": "呼噜！等等！物证「未干钴蓝颜料」直接证明你在说谎：画框背板留着新鲜的钴蓝色指印，正是梅花鹿刚才调的新色。",
        "evidences": [
          {
            "clueId": "ep11_c1",
            "label": "未干钴蓝颜料",
            "ok": true
          },
          {
            "clueId": "ep11_c2",
            "label": "隐藏画筒夹层",
            "ok": false
          },
          {
            "clueId": "ep11_c3",
            "label": "自导自演草稿",
            "ok": false
          }
        ]
      },
      {
        "lie": "梅花鹿画家：「画布是被人用小刀整齐割走的，我身上只有软毛画笔！」",
        "winText": "铁证如山！「隐藏画筒夹层」彻底粉碎了你的狡辩：窗台花盆后藏着卷好的真画，外层裹着梅花鹿签名画布袋。",
        "evidences": [
          {
            "clueId": "ep11_c1",
            "label": "未干钴蓝颜料",
            "ok": false
          },
          {
            "clueId": "ep11_c2",
            "label": "隐藏画筒夹层",
            "ok": true
          },
          {
            "clueId": "ep11_c3",
            "label": "自导自演草稿",
            "ok": false
          }
        ]
      }
    ],
    "puzzleType": "code_lock",
    "puzzleTitle": "数字密码锁 (Lv.2)"
  },
  {
    "id": 12,
    "season": 2,
    "difficulty": 2,
    "title": "第 12 话 · 音乐厅断裂的琴弦",
    "shortTitle": "第 12 话 · 音乐厅断裂的琴弦",
    "location": "绿叶音乐厅后台",
    "hook": "开演前 15 分钟，首席小提琴的四根琴弦竟然全部绷断！",
    "mainScene": "office",
    "investigateScene": "office",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 12 话新委托来啦！地点在「绿叶音乐厅后台」：开演前 15 分钟，首席小提琴的四根琴弦竟然全部绷断！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 4 位：雪貂音乐家、鹦鹉主持人、松鼠钟表匠、考拉管理员。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep12_t1",
        "npcKey": "npc_ferret",
        "spriteKey": "char_apprentice",
        "speaker": "雪貂音乐家",
        "role": "交响乐团小提琴手",
        "badgeColor": "#7B68AE",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「金属钳斜切口」的痕迹！"
      },
      {
        "id": "ep12_t2",
        "npcKey": "npc_parrot",
        "spriteKey": "char_apprentice",
        "speaker": "鹦鹉主持人",
        "role": "小镇舞台司仪",
        "badgeColor": "#D84E5A",
        "quote": "我只是在后台试麦克风，连雪貂的琴盒都没打开过！（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep12_t3",
        "npcKey": "npc_squirrel",
        "spriteKey": "char_brown",
        "speaker": "松鼠钟表匠",
        "role": "老街钟表店主",
        "badgeColor": "#B86B2B",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「松香粉脚印」和「金属钳斜切口」里！"
      },
      {
        "id": "ep12_t4",
        "npcKey": "npc_koala",
        "spriteKey": "char_brown",
        "speaker": "考拉管理员",
        "role": "小镇图书馆馆员",
        "badgeColor": "#7D8C78",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「绿叶音乐厅后台」附近！"
      }
    ],
    "clues": [
      {
        "id": "ep12_c1",
        "label": "松香粉脚印",
        "note": "琴盒周围撒了一圈白色松香粉，上面印着清晰的鸟爪三趾印。",
        "hint": "检查中央桌下地面。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.36,
            "ry": 0.85,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep12_c2",
        "label": "金属钳斜切口",
        "note": "断弦切口呈 45° 整齐斜面，绝非自然绷断。",
        "hint": "查看右侧琴盒位置。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.42,
            "ry": 0.84,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep12_c3",
        "label": "后台调音单",
        "note": "鹦鹉主持人想把独奏改成自己的脱口秀，提前改写了节目单。",
        "hint": "检查左侧节目单架。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.57,
            "ry": 0.55,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep12_d1",
        "label": "旧乐谱夹",
        "note": "【干扰项】这是上个月演出留下的旧曲谱，与今晚事故无关。",
        "hint": "旧乐谱是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.22,
            "ry": 0.66,
            "r": 0.085
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_ferret",
        "key": "char_apprentice",
        "name": "雪貂音乐家",
        "role": "交响乐团小提琴手",
        "badgeColor": "#7B68AE",
        "trait": "常带松香粉与乐谱夹、听觉极其敏锐",
        "isCulprit": false,
        "exoneration": "雪貂音乐家的时间线已由现场记录与目击者交叉核实，且与关键物证「松香粉脚印」完全无关。"
      },
      {
        "id": "npc_parrot",
        "key": "char_apprentice",
        "name": "鹦鹉主持人",
        "role": "小镇舞台司仪",
        "badgeColor": "#D84E5A",
        "trait": "嗓门洪亮、羽毛鲜艳、总爱在后台彩排台词",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_squirrel",
        "key": "char_brown",
        "name": "松鼠钟表匠",
        "role": "老街钟表店主",
        "badgeColor": "#B86B2B",
        "trait": "手指灵巧、常携带精密螺丝刀与齿轮润滑油",
        "isCulprit": false,
        "exoneration": "松鼠钟表匠的证言与其他证人完全吻合，已被物证「松香粉脚印」和「金属钳斜切口」逻辑排除。"
      },
      {
        "id": "npc_koala",
        "key": "char_brown",
        "name": "考拉管理员",
        "role": "小镇图书馆馆员",
        "badgeColor": "#7D8C78",
        "trait": "说话轻声细语、对借书卡登记时间一清二楚",
        "isCulprit": false,
        "exoneration": "考拉管理员的时间线已由现场记录与目击者交叉核实，且与关键物证「松香粉脚印」完全无关。"
      }
    ],
    "culpritId": "npc_parrot",
    "culpritName": "鹦鹉主持人",
    "culpritKey": "char_apprentice",
    "deduction": {
      "question": "结合全部 4 位嫌疑人的口供与关键物证「松香粉脚印」「金属钳斜切口」「后台调音单」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep12_ded_ok",
          "text": "「松香粉脚印」与「金属钳斜切口」直接戳穿了鹦鹉主持人的不在场谎言，再结合「后台调音单」形成完整铁证链，真凶必是鹦鹉主持人！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定鹦鹉主持人的双重矛盾！"
        },
        {
          "id": "ep12_ded_w1",
          "text": "仅凭干扰项「旧乐谱夹」就能断定是雪貂音乐家干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「旧乐谱夹」只是现场干扰项，且雪貂音乐家有明确不在场证明！"
        },
        {
          "id": "ep12_ded_w2",
          "text": "因为松鼠钟表匠当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 12 话结案！下一话预告：第 13 话《钟表店停摆的百年挂钟》等待解锁！",
    "contraRounds": [
      {
        "lie": "鹦鹉主持人：「我只是在后台试麦克风，连雪貂的琴盒都没打开过！」",
        "winText": "呼噜！等等！物证「松香粉脚印」直接证明你在说谎：琴盒周围撒了一圈白色松香粉，上面印着清晰的鸟爪三趾印。",
        "evidences": [
          {
            "clueId": "ep12_c1",
            "label": "松香粉脚印",
            "ok": true
          },
          {
            "clueId": "ep12_c2",
            "label": "金属钳斜切口",
            "ok": false
          },
          {
            "clueId": "ep12_c3",
            "label": "后台调音单",
            "ok": false
          }
        ]
      },
      {
        "lie": "鹦鹉主持人：「琴弦一定是太旧自己断的，现场根本没有剪刀！」",
        "winText": "铁证如山！「金属钳斜切口」彻底粉碎了你的狡辩：断弦切口呈 45° 整齐斜面，绝非自然绷断。",
        "evidences": [
          {
            "clueId": "ep12_c1",
            "label": "松香粉脚印",
            "ok": false
          },
          {
            "clueId": "ep12_c2",
            "label": "金属钳斜切口",
            "ok": true
          },
          {
            "clueId": "ep12_c3",
            "label": "后台调音单",
            "ok": false
          }
        ]
      }
    ],
    "puzzleType": "mini_sudoku",
    "puzzleTitle": "证物数独机关 (Lv.2)"
  },
  {
    "id": 13,
    "season": 2,
    "difficulty": 2,
    "title": "第 13 话 · 钟表店停摆的百年挂钟",
    "shortTitle": "第 13 话 · 钟表店停摆的百年",
    "location": "老街钟表铺",
    "hook": "镇上最准的百年布谷鸟挂钟在午后 3 点突然哑火，核心红宝石轴承失踪！",
    "mainScene": "office",
    "investigateScene": "office",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 13 话新委托来啦！地点在「老街钟表铺」：镇上最准的百年布谷鸟挂钟在午后 3 点突然哑火，核心红宝石轴承失踪！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 4 位：松鼠钟表匠、乌龟古董商、猫头鹰馆长、怪盗 U。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep13_t1",
        "npcKey": "npc_squirrel",
        "spriteKey": "char_brown",
        "speaker": "松鼠钟表匠",
        "role": "老街钟表店主",
        "badgeColor": "#B86B2B",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「老街钟表铺」的事实！"
      },
      {
        "id": "ep13_t2",
        "npcKey": "npc_turtle",
        "spriteKey": "char_brown",
        "speaker": "乌龟古董商",
        "role": "老街藏品收藏家",
        "badgeColor": "#5A8A68",
        "quote": "我眼神不好，连挂钟这么高的地方都够不到，怎么拿轴承？（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep13_t3",
        "npcKey": "npc_owl",
        "spriteKey": "char_baker",
        "speaker": "猫头鹰馆长",
        "role": "绿叶博物馆馆长",
        "badgeColor": "#5E6B8A",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「老街钟表铺」附近！"
      },
      {
        "id": "ep13_t4",
        "npcKey": "char_thief",
        "spriteKey": "char_thief",
        "speaker": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「伸缩抓物夹」有关的异常动静！"
      }
    ],
    "clues": [
      {
        "id": "ep13_c1",
        "label": "伸缩抓物夹",
        "note": "柜子后面藏着一根带橡胶吸盘的伸缩长杆，正好够到挂钟。",
        "hint": "检查右侧书架后方。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.28,
            "ry": 0.82,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep13_c2",
        "label": "3点15分收据",
        "note": "桌边掉着乌龟古董商 3:15 才在隔壁买茶的小票，拆穿了 3 点离开的谎言。",
        "hint": "查看中央书桌边缘。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.42,
            "ry": 0.71,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep13_c3",
        "label": "红宝石绒布袋",
        "note": "钟摆箱底层卡着一只绣着「龟壳商行」暗纹的小绒袋。",
        "hint": "检查挂钟下方。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.83,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep13_d1",
        "label": "生锈旧发条",
        "note": "【干扰项】这是废品箱里早已淘汰的旧零件。",
        "hint": "旧发条是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.22,
            "ry": 0.66,
            "r": 0.085
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_squirrel",
        "key": "char_brown",
        "name": "松鼠钟表匠",
        "role": "老街钟表店主",
        "badgeColor": "#B86B2B",
        "trait": "手指灵巧、常携带精密螺丝刀与齿轮润滑油",
        "isCulprit": false,
        "exoneration": "松鼠钟表匠案发时段有确凿不在场证明，身上也没有「伸缩抓物夹」或「3点15分收据」的相关痕迹。"
      },
      {
        "id": "npc_turtle",
        "key": "char_brown",
        "name": "乌龟古董商",
        "role": "老街藏品收藏家",
        "badgeColor": "#5A8A68",
        "trait": "行动稳重、随身带着绒布手套与古董放大镜",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_owl",
        "key": "char_baker",
        "name": "猫头鹰馆长",
        "role": "绿叶博物馆馆长",
        "badgeColor": "#5E6B8A",
        "trait": "戴圆框眼镜、对文物年代和展柜钥匙极为熟悉",
        "isCulprit": false,
        "exoneration": "猫头鹰馆长的时间线已由现场记录与目击者交叉核实，且与关键物证「伸缩抓物夹」完全无关。"
      },
      {
        "id": "char_thief",
        "key": "char_thief",
        "name": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "trait": "戴礼帽穿紫披风、擅长变装与预告函、总爱炫耀技巧",
        "isCulprit": false,
        "exoneration": "怪盗 U案发时段有确凿不在场证明，身上也没有「伸缩抓物夹」或「3点15分收据」的相关痕迹。"
      }
    ],
    "culpritId": "npc_turtle",
    "culpritName": "乌龟古董商",
    "culpritKey": "char_brown",
    "deduction": {
      "question": "结合全部 4 位嫌疑人的口供与关键物证「伸缩抓物夹」「3点15分收据」「红宝石绒布袋」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep13_ded_ok",
          "text": "「伸缩抓物夹」与「3点15分收据」直接戳穿了乌龟古董商的不在场谎言，再结合「红宝石绒布袋」形成完整铁证链，真凶必是乌龟古董商！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定乌龟古董商的双重矛盾！"
        },
        {
          "id": "ep13_ded_w1",
          "text": "仅凭干扰项「生锈旧发条」就能断定是松鼠钟表匠干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「生锈旧发条」只是现场干扰项，且松鼠钟表匠有明确不在场证明！"
        },
        {
          "id": "ep13_ded_w2",
          "text": "因为猫头鹰馆长当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 13 话结案！下一话预告：第 14 话《甜品大赛变咸的奶油》等待解锁！",
    "contraRounds": [
      {
        "lie": "乌龟古董商：「我眼神不好，连挂钟这么高的地方都够不到，怎么拿轴承？」",
        "winText": "呼噜！等等！物证「伸缩抓物夹」直接证明你在说谎：柜子后面藏着一根带橡胶吸盘的伸缩长杆，正好够到挂钟。",
        "evidences": [
          {
            "clueId": "ep13_c1",
            "label": "伸缩抓物夹",
            "ok": true
          },
          {
            "clueId": "ep13_c2",
            "label": "3点15分收据",
            "ok": false
          },
          {
            "clueId": "ep13_c3",
            "label": "红宝石绒布袋",
            "ok": false
          }
        ]
      },
      {
        "lie": "乌龟古董商：「我来钟表店只是修我的怀表，三点整我就离开回家了！」",
        "winText": "铁证如山！「3点15分收据」彻底粉碎了你的狡辩：桌边掉着乌龟古董商 3:15 才在隔壁买茶的小票，拆穿了 3 点离开的谎言。",
        "evidences": [
          {
            "clueId": "ep13_c1",
            "label": "伸缩抓物夹",
            "ok": false
          },
          {
            "clueId": "ep13_c2",
            "label": "3点15分收据",
            "ok": true
          },
          {
            "clueId": "ep13_c3",
            "label": "红宝石绒布袋",
            "ok": false
          }
        ]
      }
    ],
    "puzzleType": "timeline_sort",
    "puzzleTitle": "案发时间线还原 (Lv.2)"
  },
  {
    "id": 14,
    "season": 2,
    "difficulty": 2,
    "title": "第 14 话 · 甜品大赛变咸的奶油",
    "shortTitle": "第 14 话 · 甜品大赛变咸的奶",
    "location": "商业街甜品广场",
    "hook": "决赛评委咬下冠军蛋糕却咸得皱眉——砂糖罐被换成了海盐！",
    "mainScene": "bakery_clean",
    "investigateScene": "bakery_clean",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 14 话新委托来啦！地点在「商业街甜品广场」：决赛评委咬下冠军蛋糕却咸得皱眉——砂糖罐被换成了海盐！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 4 位：垂耳兔甜点师、斗牛犬老板、熊猫大厨、红狐魔术师。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep14_t1",
        "npcKey": "npc_rabbit",
        "spriteKey": "char_apprentice",
        "speaker": "垂耳兔甜点师",
        "role": "糖果工坊主厨",
        "badgeColor": "#E88AA8",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「竹勺海盐结晶」和「竹叶清香残片」里！"
      },
      {
        "id": "ep14_t2",
        "npcKey": "char_baker",
        "spriteKey": "char_baker",
        "speaker": "斗牛犬老板",
        "role": "胡萝卜面包屋店主",
        "badgeColor": "#C87D44",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「商业街甜品广场」附近！"
      },
      {
        "id": "ep14_t3",
        "npcKey": "npc_panda",
        "spriteKey": "char_baker",
        "speaker": "熊猫大厨",
        "role": "温泉旅馆主厨",
        "badgeColor": "#454A52",
        "quote": "我是做中式竹筒饭的评委嘉宾，碰都没碰过西点台的砂糖罐！（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep14_t4",
        "npcKey": "npc_fox",
        "spriteKey": "char_thief",
        "speaker": "红狐魔术师",
        "role": "街头魔术演员",
        "badgeColor": "#D45D3A",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「竹叶清香残片」的痕迹！"
      }
    ],
    "clues": [
      {
        "id": "ep14_c1",
        "label": "竹勺海盐结晶",
        "note": "砂糖罐边落着一小撮粗粒海盐，和熊猫大厨熬汤用的海盐一模一样。",
        "hint": "检查中央台面盘子旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.22,
            "ry": 0.6,
            "r": 0.085
          },
          {
            "rx": 0.22,
            "ry": 0.6,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep14_c2",
        "label": "竹叶清香残片",
        "note": "操作台下方粘着一片新鲜的蒸饭竹叶。",
        "hint": "检查柜台左下角地面。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.42,
            "ry": 0.84,
            "r": 0.085
          },
          {
            "rx": 0.31,
            "ry": 0.68,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep14_c3",
        "label": "调换纸袋",
        "note": "烤炉旁垃圾筐里塞着写有「温泉旅馆粗海盐」的空纸袋。",
        "hint": "检查右侧烤炉旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.83,
            "r": 0.085
          },
          {
            "rx": 0.64,
            "ry": 0.61,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep14_d1",
        "label": "蓝色裱花嘴",
        "note": "【干扰项】这是垂耳兔甜点师洗净晾干的普通裱花工具。",
        "hint": "裱花嘴是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.36,
            "ry": 0.62,
            "r": 0.056
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_rabbit",
        "key": "char_apprentice",
        "name": "垂耳兔甜点师",
        "role": "糖果工坊主厨",
        "badgeColor": "#E88AA8",
        "trait": "擅长裱花与水果塔、随身带草莓香精小瓶",
        "isCulprit": false,
        "exoneration": "垂耳兔甜点师的证言与其他证人完全吻合，已被物证「竹勺海盐结晶」和「竹叶清香残片」逻辑排除。"
      },
      {
        "id": "char_baker",
        "key": "char_baker",
        "name": "斗牛犬老板",
        "role": "胡萝卜面包屋店主",
        "badgeColor": "#C87D44",
        "trait": "烘焙高手、围裙常沾面粉、极其珍惜招牌红薯派",
        "isCulprit": false,
        "exoneration": "斗牛犬老板的时间线已由现场记录与目击者交叉核实，且与关键物证「竹勺海盐结晶」完全无关。"
      },
      {
        "id": "npc_panda",
        "key": "char_baker",
        "name": "熊猫大厨",
        "role": "温泉旅馆主厨",
        "badgeColor": "#454A52",
        "trait": "擅长竹筒饭与热汤、腰间别着竹制调味勺",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_fox",
        "key": "char_thief",
        "name": "红狐魔术师",
        "role": "街头魔术演员",
        "badgeColor": "#D45D3A",
        "trait": "擅长障眼法与丝巾魔术、袖口常藏闪光纸屑",
        "isCulprit": false,
        "exoneration": "红狐魔术师的证言与其他证人完全吻合，已被物证「竹勺海盐结晶」和「竹叶清香残片」逻辑排除。"
      }
    ],
    "culpritId": "npc_panda",
    "culpritName": "熊猫大厨",
    "culpritKey": "char_baker",
    "deduction": {
      "question": "结合全部 4 位嫌疑人的口供与关键物证「竹勺海盐结晶」「竹叶清香残片」「调换纸袋」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep14_ded_ok",
          "text": "「竹勺海盐结晶」与「竹叶清香残片」直接戳穿了熊猫大厨的不在场谎言，再结合「调换纸袋」形成完整铁证链，真凶必是熊猫大厨！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定熊猫大厨的双重矛盾！"
        },
        {
          "id": "ep14_ded_w1",
          "text": "仅凭干扰项「蓝色裱花嘴」就能断定是垂耳兔甜点师干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「蓝色裱花嘴」只是现场干扰项，且垂耳兔甜点师有明确不在场证明！"
        },
        {
          "id": "ep14_ded_w2",
          "text": "因为斗牛犬老板当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 14 话结案！下一话预告：第 15 话《操场沙坑里的神秘铁盒》等待解锁！",
    "contraRounds": [
      {
        "lie": "熊猫大厨：「我是做中式竹筒饭的评委嘉宾，碰都没碰过西点台的砂糖罐！」",
        "winText": "呼噜！等等！物证「竹勺海盐结晶」直接证明你在说谎：砂糖罐边落着一小撮粗粒海盐，和熊猫大厨熬汤用的海盐一模一样。",
        "evidences": [
          {
            "clueId": "ep14_c1",
            "label": "竹勺海盐结晶",
            "ok": true
          },
          {
            "clueId": "ep14_c2",
            "label": "竹叶清香残片",
            "ok": false
          },
          {
            "clueId": "ep14_c3",
            "label": "调换纸袋",
            "ok": false
          }
        ]
      },
      {
        "lie": "熊猫大厨：「我腰间只别着竹勺，根本没带任何调味袋进烘焙区！」",
        "winText": "铁证如山！「竹叶清香残片」彻底粉碎了你的狡辩：操作台下方粘着一片新鲜的蒸饭竹叶。",
        "evidences": [
          {
            "clueId": "ep14_c1",
            "label": "竹勺海盐结晶",
            "ok": false
          },
          {
            "clueId": "ep14_c2",
            "label": "竹叶清香残片",
            "ok": true
          },
          {
            "clueId": "ep14_c3",
            "label": "调换纸袋",
            "ok": false
          }
        ]
      }
    ],
    "puzzleType": "pattern_seq",
    "puzzleTitle": "预告函规律破译 (Lv.2)"
  },
  {
    "id": 15,
    "season": 2,
    "difficulty": 2,
    "title": "第 15 话 · 操场沙坑里的神秘铁盒",
    "shortTitle": "第 15 话 · 操场沙坑里的神秘",
    "location": "绿叶小学操场",
    "hook": "体育课挖沙坑挖出一个锁着的时间胶囊，里面的班费却不翼而飞！",
    "mainScene": "town",
    "investigateScene": "town",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 15 话新委托来啦！地点在「绿叶小学操场」：体育课挖沙坑挖出一个锁着的时间胶囊，里面的班费却不翼而飞！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 4 位：柴犬体育老师、见习助手豆豆、浣熊夜班保安、松鼠钟表匠。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep15_t1",
        "npcKey": "npc_shiba",
        "spriteKey": "char_police",
        "speaker": "柴犬体育老师",
        "role": "绿叶小学老师",
        "badgeColor": "#D48B36",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「绿叶小学操场」附近！"
      },
      {
        "id": "ep15_t2",
        "npcKey": "char_apprentice",
        "spriteKey": "char_apprentice",
        "speaker": "见习助手豆豆",
        "role": "摄影小记者",
        "badgeColor": "#5CA86E",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「手电筒电池盖」有关的异常动静！"
      },
      {
        "id": "ep15_t3",
        "npcKey": "npc_raccoon",
        "spriteKey": "char_police",
        "speaker": "浣熊夜班保安",
        "role": "商场与博物馆保安",
        "badgeColor": "#5D6670",
        "quote": "我昨晚只是绕操场巡逻了一圈，沙坑黑漆漆的我根本没走进去！（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep15_t4",
        "npcKey": "npc_squirrel",
        "spriteKey": "char_brown",
        "speaker": "松鼠钟表匠",
        "role": "老街钟表店主",
        "badgeColor": "#B86B2B",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「绿叶小学操场」的事实！"
      }
    ],
    "clues": [
      {
        "id": "ep15_c1",
        "label": "手电筒电池盖",
        "note": "沙坑边缘埋着一枚印有「夜班保安」字样的黑色电池盖。",
        "hint": "检查右侧沙地边缘。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.74,
            "ry": 0.75,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep15_c2",
        "label": "热可可纸杯渍",
        "note": "铁盒盖子上滴了两滴温热的可可奶渍，和浣熊保温杯里的一样。",
        "hint": "检查蓝色箱子顶部。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.79,
            "ry": 0.7,
            "r": 0.056
          }
        ]
      },
      {
        "id": "ep15_c3",
        "label": "撬锁扁头痕",
        "note": "锁孔并非钥匙开启，而是被保安常用的扁口撬棒强行别开。",
        "hint": "检查自行车旁地面。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.7,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep15_d1",
        "label": "运动鞋泥印",
        "note": "【干扰项】这是昨天下午全班上体育课留下的几十个重叠鞋印。",
        "hint": "普通运动鞋印是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.36,
            "ry": 0.85,
            "r": 0.085
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_shiba",
        "key": "char_police",
        "name": "柴犬体育老师",
        "role": "绿叶小学老师",
        "badgeColor": "#D48B36",
        "trait": "脖挂银色口哨、穿运动鞋、熟悉操场每个角落",
        "isCulprit": false,
        "exoneration": "柴犬体育老师的时间线已由现场记录与目击者交叉核实，且与关键物证「手电筒电池盖」完全无关。"
      },
      {
        "id": "char_apprentice",
        "key": "char_apprentice",
        "name": "见习助手豆豆",
        "role": "摄影小记者",
        "badgeColor": "#5CA86E",
        "trait": "背着小相机四处抓拍、偶尔粗心弄乱现场",
        "isCulprit": false,
        "exoneration": "见习助手豆豆案发时段有确凿不在场证明，身上也没有「手电筒电池盖」或「热可可纸杯渍」的相关痕迹。"
      },
      {
        "id": "npc_raccoon",
        "key": "char_police",
        "name": "浣熊夜班保安",
        "role": "商场与博物馆保安",
        "badgeColor": "#5D6670",
        "trait": "负责夜班巡逻、手电筒不离身、爱喝热可可",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_squirrel",
        "key": "char_brown",
        "name": "松鼠钟表匠",
        "role": "老街钟表店主",
        "badgeColor": "#B86B2B",
        "trait": "手指灵巧、常携带精密螺丝刀与齿轮润滑油",
        "isCulprit": false,
        "exoneration": "松鼠钟表匠的时间线已由现场记录与目击者交叉核实，且与关键物证「手电筒电池盖」完全无关。"
      }
    ],
    "culpritId": "npc_raccoon",
    "culpritName": "浣熊夜班保安",
    "culpritKey": "char_police",
    "deduction": {
      "question": "结合全部 4 位嫌疑人的口供与关键物证「手电筒电池盖」「热可可纸杯渍」「撬锁扁头痕」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep15_ded_ok",
          "text": "「手电筒电池盖」与「热可可纸杯渍」直接戳穿了浣熊夜班保安的不在场谎言，再结合「撬锁扁头痕」形成完整铁证链，真凶必是浣熊夜班保安！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定浣熊夜班保安的双重矛盾！"
        },
        {
          "id": "ep15_ded_w1",
          "text": "仅凭干扰项「运动鞋泥印」就能断定是柴犬体育老师干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「运动鞋泥印」只是现场干扰项，且柴犬体育老师有明确不在场证明！"
        },
        {
          "id": "ep15_ded_w2",
          "text": "因为见习助手豆豆当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 15 话结案！下一话预告：第 16 话《雨夜失窃的黄金雨伞》等待解锁！",
    "contraRounds": [
      {
        "lie": "浣熊夜班保安：「我昨晚只是绕操场巡逻了一圈，沙坑黑漆漆的我根本没走进去！」",
        "winText": "呼噜！等等！物证「手电筒电池盖」直接证明你在说谎：沙坑边缘埋着一枚印有「夜班保安」字样的黑色电池盖。",
        "evidences": [
          {
            "clueId": "ep15_c1",
            "label": "手电筒电池盖",
            "ok": true
          },
          {
            "clueId": "ep15_c2",
            "label": "热可可纸杯渍",
            "ok": false
          },
          {
            "clueId": "ep15_c3",
            "label": "撬锁扁头痕",
            "ok": false
          }
        ]
      },
      {
        "lie": "浣熊夜班保安：「铁盒是用钥匙打开的，我连班费盒子的钥匙都没见过！」",
        "winText": "铁证如山！「热可可纸杯渍」彻底粉碎了你的狡辩：铁盒盖子上滴了两滴温热的可可奶渍，和浣熊保温杯里的一样。",
        "evidences": [
          {
            "clueId": "ep15_c1",
            "label": "手电筒电池盖",
            "ok": false
          },
          {
            "clueId": "ep15_c2",
            "label": "热可可纸杯渍",
            "ok": true
          },
          {
            "clueId": "ep15_c3",
            "label": "撬锁扁头痕",
            "ok": false
          }
        ]
      }
    ],
    "puzzleType": "truth_liar",
    "puzzleTitle": "谁在说谎推理 (Lv.2)"
  },
  {
    "id": 16,
    "season": 2,
    "difficulty": 2,
    "title": "第 16 话 · 雨夜失窃的黄金雨伞",
    "shortTitle": "第 16 话 · 雨夜失窃的黄金雨",
    "location": "商业街百货廊",
    "hook": "百货店镇店之宝「黄金胡萝卜伞」在雷雨停电的 3 分钟里失踪！",
    "mainScene": "town",
    "investigateScene": "town",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 16 话新委托来啦！地点在「商业街百货廊」：百货店镇店之宝「黄金胡萝卜伞」在雷雨停电的 3 分钟里失踪！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 4 位：企鹅邮差、斑马检票员、水獭船长、怪盗 U。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep16_t1",
        "npcKey": "npc_penguin",
        "spriteKey": "char_police",
        "speaker": "企鹅邮差",
        "role": "小镇快递员",
        "badgeColor": "#3B92B8",
        "quote": "下大雨我一直躲在邮局屋檐下，一滴雨都没淋到！（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep16_t2",
        "npcKey": "npc_zebra",
        "spriteKey": "char_police",
        "speaker": "斑马检票员",
        "role": "游乐园入口检票员",
        "badgeColor": "#4E5460",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「长条快递筒」的痕迹！"
      },
      {
        "id": "ep16_t3",
        "npcKey": "npc_otter",
        "spriteKey": "char_baker",
        "speaker": "水獭船长",
        "role": "海风港口渡轮船长",
        "badgeColor": "#3C8DAD",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「商业街百货廊」的事实！"
      },
      {
        "id": "ep16_t4",
        "npcKey": "char_thief",
        "spriteKey": "char_thief",
        "speaker": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「湿透的邮差帽徽」和「长条快递筒」里！"
      }
    ],
    "clues": [
      {
        "id": "ep16_c1",
        "label": "湿透的邮差帽徽",
        "note": "百货廊电闸箱旁掉着一枚滴水的蓝白邮差帽徽。",
        "hint": "检查右侧电闸/邮筒旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.74,
            "ry": 0.75,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep16_c2",
        "label": "长条快递筒",
        "note": "门外邮车架上多出一个 1.2 米长的加固圆筒，刚好装下长柄伞。",
        "hint": "检查中央自行车架。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.3,
            "ry": 0.79,
            "r": 0.056
          }
        ]
      },
      {
        "id": "ep16_c3",
        "label": "干爽的鹅卵石",
        "note": "百货店门口湿漉漉，唯独电闸下方留着企鹅蹼足的干水印。",
        "hint": "检查左下角地面。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.7,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep16_d1",
        "label": "透明塑料伞",
        "note": "【干扰项】这是顾客忘在门口伞架上的普通雨伞。",
        "hint": "普通塑料伞是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.26,
            "ry": 0.66,
            "r": 0.085
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_penguin",
        "key": "char_police",
        "name": "企鹅邮差",
        "role": "小镇快递员",
        "badgeColor": "#3B92B8",
        "trait": "走起路来摇摇摆摆、记得每家每户的投递时刻",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_zebra",
        "key": "char_police",
        "name": "斑马检票员",
        "role": "游乐园入口检票员",
        "badgeColor": "#4E5460",
        "trait": "目光犀利、能记住每位入园游客的手环颜色",
        "isCulprit": false,
        "exoneration": "斑马检票员的证言与其他证人完全吻合，已被物证「湿透的邮差帽徽」和「长条快递筒」逻辑排除。"
      },
      {
        "id": "npc_otter",
        "key": "char_baker",
        "name": "水獭船长",
        "role": "海风港口渡轮船长",
        "badgeColor": "#3C8DAD",
        "trait": "常年戴水手帽、鞋底总沾着细海沙与贝壳碎",
        "isCulprit": false,
        "exoneration": "水獭船长的时间线已由现场记录与目击者交叉核实，且与关键物证「湿透的邮差帽徽」完全无关。"
      },
      {
        "id": "char_thief",
        "key": "char_thief",
        "name": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "trait": "戴礼帽穿紫披风、擅长变装与预告函、总爱炫耀技巧",
        "isCulprit": false,
        "exoneration": "怪盗 U案发时段有确凿不在场证明，身上也没有「湿透的邮差帽徽」或「长条快递筒」的相关痕迹。"
      }
    ],
    "culpritId": "npc_penguin",
    "culpritName": "企鹅邮差",
    "culpritKey": "char_police",
    "deduction": {
      "question": "结合全部 4 位嫌疑人的口供与关键物证「湿透的邮差帽徽」「长条快递筒」「干爽的鹅卵石」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep16_ded_ok",
          "text": "「湿透的邮差帽徽」与「长条快递筒」直接戳穿了企鹅邮差的不在场谎言，再结合「干爽的鹅卵石」形成完整铁证链，真凶必是企鹅邮差！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定企鹅邮差的双重矛盾！"
        },
        {
          "id": "ep16_ded_w1",
          "text": "仅凭干扰项「透明塑料伞」就能断定是斑马检票员干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「透明塑料伞」只是现场干扰项，且斑马检票员有明确不在场证明！"
        },
        {
          "id": "ep16_ded_w2",
          "text": "因为水獭船长当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 16 话结案！下一话预告：第 17 话《书店错印的绝版漫画》等待解锁！",
    "contraRounds": [
      {
        "lie": "企鹅邮差：「下大雨我一直躲在邮局屋檐下，一滴雨都没淋到！」",
        "winText": "呼噜！等等！物证「湿透的邮差帽徽」直接证明你在说谎：百货廊电闸箱旁掉着一枚滴水的蓝白邮差帽徽。",
        "evidences": [
          {
            "clueId": "ep16_c1",
            "label": "湿透的邮差帽徽",
            "ok": true
          },
          {
            "clueId": "ep16_c2",
            "label": "长条快递筒",
            "ok": false
          },
          {
            "clueId": "ep16_c3",
            "label": "干爽的鹅卵石",
            "ok": false
          }
        ]
      },
      {
        "lie": "企鹅邮差：「黄金伞那么长，我骑小邮车根本藏不住！」",
        "winText": "铁证如山！「长条快递筒」彻底粉碎了你的狡辩：门外邮车架上多出一个 1.2 米长的加固圆筒，刚好装下长柄伞。",
        "evidences": [
          {
            "clueId": "ep16_c1",
            "label": "湿透的邮差帽徽",
            "ok": false
          },
          {
            "clueId": "ep16_c2",
            "label": "长条快递筒",
            "ok": true
          },
          {
            "clueId": "ep16_c3",
            "label": "干爽的鹅卵石",
            "ok": false
          }
        ]
      }
    ],
    "puzzleType": "lights_out",
    "puzzleTitle": "保险柜电灯机关 (Lv.2)"
  },
  {
    "id": 17,
    "season": 2,
    "difficulty": 2,
    "title": "第 17 话 · 书店错印的绝版漫画",
    "shortTitle": "第 17 话 · 书店错印的绝版漫",
    "location": "绿叶老街书屋",
    "hook": "限量首发的《呼噜宝大冒险》漫画第 1 册里，关键结局页全变成白纸！",
    "mainScene": "office",
    "investigateScene": "office",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 17 话新委托来啦！地点在「绿叶老街书屋」：限量首发的《呼噜宝大冒险》漫画第 1 册里，关键结局页全变成白纸！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 4 位：考拉管理员、梅花鹿画家、狸猫道具师、见习助手豆豆。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep17_t1",
        "npcKey": "npc_koala",
        "spriteKey": "char_brown",
        "speaker": "考拉管理员",
        "role": "小镇图书馆馆员",
        "badgeColor": "#7D8C78",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「裁纸刀碎屑」的痕迹！"
      },
      {
        "id": "ep17_t2",
        "npcKey": "npc_deer",
        "spriteKey": "char_apprentice",
        "speaker": "梅花鹿画家",
        "role": "美术馆驻场画家",
        "badgeColor": "#C68B59",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「绿叶老街书屋」的事实！"
      },
      {
        "id": "ep17_t3",
        "npcKey": "npc_tanuki",
        "spriteKey": "char_thief",
        "speaker": "狸猫道具师",
        "role": "马戏团机关设计师",
        "badgeColor": "#8C6239",
        "quote": "我来书屋只是买手工折纸书，根本没碰过漫画展台！（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep17_t4",
        "npcKey": "char_apprentice",
        "spriteKey": "char_apprentice",
        "speaker": "见习助手豆豆",
        "role": "摄影小记者",
        "badgeColor": "#5CA86E",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「绿叶老街书屋」附近！"
      }
    ],
    "clues": [
      {
        "id": "ep17_c1",
        "label": "显影柠檬水瓶",
        "note": "展台下滚出一小瓶「隐形消字魔术液」，是狸猫道具师的配方。",
        "hint": "检查中央桌下。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.62,
            "ry": 0.61,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep17_c2",
        "label": "裁纸刀碎屑",
        "note": "书脊内侧留有手工重新装订的胶水痕，并非印刷厂机器装订。",
        "hint": "检查右侧书柜中层。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.42,
            "ry": 0.84,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep17_c3",
        "label": "藏匿的真结局页",
        "note": "盆栽花盆底压着一整叠被悄悄拆下来的彩色结局页。",
        "hint": "检查左侧窗台。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.83,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep17_d1",
        "label": "书签丝带",
        "note": "【干扰项】这是书店免费赠送的普通纸书签。",
        "hint": "普通书签是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.22,
            "ry": 0.66,
            "r": 0.085
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_koala",
        "key": "char_brown",
        "name": "考拉管理员",
        "role": "小镇图书馆馆员",
        "badgeColor": "#7D8C78",
        "trait": "说话轻声细语、对借书卡登记时间一清二楚",
        "isCulprit": false,
        "exoneration": "考拉管理员的证言与其他证人完全吻合，已被物证「显影柠檬水瓶」和「裁纸刀碎屑」逻辑排除。"
      },
      {
        "id": "npc_deer",
        "key": "char_apprentice",
        "name": "梅花鹿画家",
        "role": "美术馆驻场画家",
        "badgeColor": "#C68B59",
        "trait": "指尖常沾水彩颜料、背着木制写生画板",
        "isCulprit": false,
        "exoneration": "梅花鹿画家的时间线已由现场记录与目击者交叉核实，且与关键物证「显影柠檬水瓶」完全无关。"
      },
      {
        "id": "npc_tanuki",
        "key": "char_thief",
        "name": "狸猫道具师",
        "role": "马戏团机关设计师",
        "badgeColor": "#8C6239",
        "trait": "擅长制作假箱子、弹簧机关和舞台烟雾弹",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "char_apprentice",
        "key": "char_apprentice",
        "name": "见习助手豆豆",
        "role": "摄影小记者",
        "badgeColor": "#5CA86E",
        "trait": "背着小相机四处抓拍、偶尔粗心弄乱现场",
        "isCulprit": false,
        "exoneration": "见习助手豆豆的证言与其他证人完全吻合，已被物证「显影柠檬水瓶」和「裁纸刀碎屑」逻辑排除。"
      }
    ],
    "culpritId": "npc_tanuki",
    "culpritName": "狸猫道具师",
    "culpritKey": "char_thief",
    "deduction": {
      "question": "结合全部 4 位嫌疑人的口供与关键物证「显影柠檬水瓶」「裁纸刀碎屑」「藏匿的真结局页」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep17_ded_ok",
          "text": "「显影柠檬水瓶」与「裁纸刀碎屑」直接戳穿了狸猫道具师的不在场谎言，再结合「藏匿的真结局页」形成完整铁证链，真凶必是狸猫道具师！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定狸猫道具师的双重矛盾！"
        },
        {
          "id": "ep17_ded_w1",
          "text": "仅凭干扰项「书签丝带」就能断定是考拉管理员干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「书签丝带」只是现场干扰项，且考拉管理员有明确不在场证明！"
        },
        {
          "id": "ep17_ded_w2",
          "text": "因为梅花鹿画家当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 17 话结案！下一话预告：第 18 话《咖啡馆消失的配方本》等待解锁！",
    "contraRounds": [
      {
        "lie": "狸猫道具师：「我来书屋只是买手工折纸书，根本没碰过漫画展台！」",
        "winText": "呼噜！等等！物证「显影柠檬水瓶」直接证明你在说谎：展台下滚出一小瓶「隐形消字魔术液」，是狸猫道具师的配方。",
        "evidences": [
          {
            "clueId": "ep17_c1",
            "label": "显影柠檬水瓶",
            "ok": true
          },
          {
            "clueId": "ep17_c2",
            "label": "裁纸刀碎屑",
            "ok": false
          },
          {
            "clueId": "ep17_c3",
            "label": "藏匿的真结局页",
            "ok": false
          }
        ]
      },
      {
        "lie": "狸猫道具师：「白纸肯定是印刷厂漏印了，和我有什么关系？」",
        "winText": "铁证如山！「裁纸刀碎屑」彻底粉碎了你的狡辩：书脊内侧留有手工重新装订的胶水痕，并非印刷厂机器装订。",
        "evidences": [
          {
            "clueId": "ep17_c1",
            "label": "显影柠檬水瓶",
            "ok": false
          },
          {
            "clueId": "ep17_c2",
            "label": "裁纸刀碎屑",
            "ok": true
          },
          {
            "clueId": "ep17_c3",
            "label": "藏匿的真结局页",
            "ok": false
          }
        ]
      }
    ],
    "puzzleType": "wire_circuit",
    "puzzleTitle": "激光电网校准 (Lv.2)"
  },
  {
    "id": 18,
    "season": 2,
    "difficulty": 2,
    "title": "第 18 话 · 咖啡馆消失的配方本",
    "shortTitle": "第 18 话 · 咖啡馆消失的配方",
    "location": "胡萝卜甜品屋",
    "hook": "祖传秘制红薯拿铁配方本从柜台抽屉里不翼而飞！",
    "mainScene": "bakery_clean",
    "investigateScene": "bakery_clean",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 18 话新委托来啦！地点在「胡萝卜甜品屋」：祖传秘制红薯拿铁配方本从柜台抽屉里不翼而飞！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 4 位：斗牛犬老板、垂耳兔甜点师、熊猫大厨、刺猬花艺师。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep18_t1",
        "npcKey": "char_baker",
        "spriteKey": "char_baker",
        "speaker": "斗牛犬老板",
        "role": "胡萝卜面包屋店主",
        "badgeColor": "#C87D44",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「胡萝卜甜品屋」的事实！"
      },
      {
        "id": "ep18_t2",
        "npcKey": "npc_rabbit",
        "spriteKey": "char_apprentice",
        "speaker": "垂耳兔甜点师",
        "role": "糖果工坊主厨",
        "badgeColor": "#E88AA8",
        "quote": "我今天一整天都在自己工坊烤饼干，根本没进过胡萝卜甜品屋！（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep18_t3",
        "npcKey": "npc_panda",
        "spriteKey": "char_baker",
        "speaker": "熊猫大厨",
        "role": "温泉旅馆主厨",
        "badgeColor": "#454A52",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「胡萝卜甜品屋」附近！"
      },
      {
        "id": "ep18_t4",
        "npcKey": "npc_hedgehog",
        "spriteKey": "char_apprentice",
        "speaker": "刺猬花艺师",
        "role": "向日葵花店主",
        "badgeColor": "#599E52",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「草莓香精滴痕」有关的异常动静！"
      }
    ],
    "clues": [
      {
        "id": "ep18_c1",
        "label": "草莓香精滴痕",
        "note": "柜台抽屉把手上残留着浓郁的草莓香精，全镇只有垂耳兔用这种香精。",
        "hint": "检查柜台左侧丝带处。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.28,
            "ry": 0.82,
            "r": 0.085
          },
          {
            "rx": 0.13,
            "ry": 0.9,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep18_c2",
        "label": "粉色兔毛发夹",
        "note": "抽屉缝隙里卡着一只沾着糖霜的粉色小发夹。",
        "hint": "检查柜台中央盘子旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.42,
            "ry": 0.84,
            "r": 0.085
          },
          {
            "rx": 0.31,
            "ry": 0.68,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep18_c3",
        "label": "新品宣传草图",
        "note": "门口风吹落一张写着「明日推出独家红薯草莓拿铁」的草稿纸。",
        "hint": "检查左下角地面。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.83,
            "r": 0.085
          },
          {
            "rx": 0.64,
            "ry": 0.61,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep18_d1",
        "label": "咖啡滤纸",
        "note": "【干扰项】这是老板早上冲咖啡用完的普通滤纸。",
        "hint": "滤纸是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.62,
            "ry": 0.55,
            "r": 0.056
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "char_baker",
        "key": "char_baker",
        "name": "斗牛犬老板",
        "role": "胡萝卜面包屋店主",
        "badgeColor": "#C87D44",
        "trait": "烘焙高手、围裙常沾面粉、极其珍惜招牌红薯派",
        "isCulprit": false,
        "exoneration": "斗牛犬老板的时间线已由现场记录与目击者交叉核实，且与关键物证「草莓香精滴痕」完全无关。"
      },
      {
        "id": "npc_rabbit",
        "key": "char_apprentice",
        "name": "垂耳兔甜点师",
        "role": "糖果工坊主厨",
        "badgeColor": "#E88AA8",
        "trait": "擅长裱花与水果塔、随身带草莓香精小瓶",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_panda",
        "key": "char_baker",
        "name": "熊猫大厨",
        "role": "温泉旅馆主厨",
        "badgeColor": "#454A52",
        "trait": "擅长竹筒饭与热汤、腰间别着竹制调味勺",
        "isCulprit": false,
        "exoneration": "熊猫大厨的证言与其他证人完全吻合，已被物证「草莓香精滴痕」和「粉色兔毛发夹」逻辑排除。"
      },
      {
        "id": "npc_hedgehog",
        "key": "char_apprentice",
        "name": "刺猬花艺师",
        "role": "向日葵花店主",
        "badgeColor": "#599E52",
        "trait": "衣服常沾花粉与湿润泥土、熟悉各类植物花期",
        "isCulprit": false,
        "exoneration": "刺猬花艺师的时间线已由现场记录与目击者交叉核实，且与关键物证「草莓香精滴痕」完全无关。"
      }
    ],
    "culpritId": "npc_rabbit",
    "culpritName": "垂耳兔甜点师",
    "culpritKey": "char_apprentice",
    "deduction": {
      "question": "结合全部 4 位嫌疑人的口供与关键物证「草莓香精滴痕」「粉色兔毛发夹」「新品宣传草图」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep18_ded_ok",
          "text": "「草莓香精滴痕」与「粉色兔毛发夹」直接戳穿了垂耳兔甜点师的不在场谎言，再结合「新品宣传草图」形成完整铁证链，真凶必是垂耳兔甜点师！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定垂耳兔甜点师的双重矛盾！"
        },
        {
          "id": "ep18_ded_w1",
          "text": "仅凭干扰项「咖啡滤纸」就能断定是斗牛犬老板干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「咖啡滤纸」只是现场干扰项，且斗牛犬老板有明确不在场证明！"
        },
        {
          "id": "ep18_ded_w2",
          "text": "因为熊猫大厨当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 18 话结案！下一话预告：第 19 话《广场喷泉变色之谜》等待解锁！",
    "contraRounds": [
      {
        "lie": "垂耳兔甜点师：「我今天一整天都在自己工坊烤饼干，根本没进过胡萝卜甜品屋！」",
        "winText": "呼噜！等等！物证「草莓香精滴痕」直接证明你在说谎：柜台抽屉把手上残留着浓郁的草莓香精，全镇只有垂耳兔用这种香精。",
        "evidences": [
          {
            "clueId": "ep18_c1",
            "label": "草莓香精滴痕",
            "ok": true
          },
          {
            "clueId": "ep18_c2",
            "label": "粉色兔毛发夹",
            "ok": false
          },
          {
            "clueId": "ep18_c3",
            "label": "新品宣传草图",
            "ok": false
          }
        ]
      },
      {
        "lie": "垂耳兔甜点师：「我做的是草莓糖果，要红薯拿铁配方有什么用？」",
        "winText": "铁证如山！「粉色兔毛发夹」彻底粉碎了你的狡辩：抽屉缝隙里卡着一只沾着糖霜的粉色小发夹。",
        "evidences": [
          {
            "clueId": "ep18_c1",
            "label": "草莓香精滴痕",
            "ok": false
          },
          {
            "clueId": "ep18_c2",
            "label": "粉色兔毛发夹",
            "ok": true
          },
          {
            "clueId": "ep18_c3",
            "label": "新品宣传草图",
            "ok": false
          }
        ]
      }
    ],
    "puzzleType": "slide_puzzle",
    "puzzleTitle": "密室滑块华容道 (Lv.2)"
  },
  {
    "id": 19,
    "season": 2,
    "difficulty": 2,
    "title": "第 19 话 · 广场喷泉变色之谜",
    "shortTitle": "第 19 话 · 广场喷泉变色之谜",
    "location": "绿叶中心广场",
    "hook": "镇中心清澈的喷泉水突然变成了荧光紫色，游客们惊慌失措！",
    "mainScene": "town",
    "investigateScene": "town",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 19 话新委托来啦！地点在「绿叶中心广场」：镇中心清澈的喷泉水突然变成了荧光紫色，游客们惊慌失措！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 4 位：梅花鹿画家、红狐魔术师、刺猬花艺师、柴犬体育老师。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep19_t1",
        "npcKey": "npc_deer",
        "spriteKey": "char_apprentice",
        "speaker": "梅花鹿画家",
        "role": "美术馆驻场画家",
        "badgeColor": "#C68B59",
        "quote": "我今天画的是绿色草原风景，调色盘里压根没有紫色颜料！（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep19_t2",
        "npcKey": "npc_fox",
        "spriteKey": "char_thief",
        "speaker": "红狐魔术师",
        "role": "街头魔术演员",
        "badgeColor": "#D45D3A",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「绿叶中心广场」附近！"
      },
      {
        "id": "ep19_t3",
        "npcKey": "npc_hedgehog",
        "spriteKey": "char_apprentice",
        "speaker": "刺猬花艺师",
        "role": "向日葵花店主",
        "badgeColor": "#599E52",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「荧光紫颜料管」有关的异常动静！"
      },
      {
        "id": "ep19_t4",
        "npcKey": "npc_shiba",
        "spriteKey": "char_police",
        "speaker": "柴犬体育老师",
        "role": "绿叶小学老师",
        "badgeColor": "#D48B36",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「木制画架腿印」的痕迹！"
      }
    ],
    "clues": [
      {
        "id": "ep19_c1",
        "label": "荧光紫颜料管",
        "note": "喷泉排水口卡着一只挤扁的「可水洗荧光紫」画材软管。",
        "hint": "检查右侧蓝箱旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.74,
            "ry": 0.75,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep19_c2",
        "label": "木制画架腿印",
        "note": "喷泉池石沿上留着三脚木画架压出的新鲜凹痕。",
        "hint": "检查中央自行车旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.3,
            "ry": 0.79,
            "r": 0.056
          }
        ]
      },
      {
        "id": "ep19_c3",
        "label": "洗笔水桶",
        "note": "树丛后藏着沾满荧光紫水渍的写生折迭水桶。",
        "hint": "检查左侧店铺门口。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.7,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep19_d1",
        "label": "花瓣漂浮物",
        "note": "【干扰项】这是风吹进喷泉的普通紫色紫罗兰花瓣，不会让整池水发光。",
        "hint": "普通花瓣是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.26,
            "ry": 0.66,
            "r": 0.085
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_deer",
        "key": "char_apprentice",
        "name": "梅花鹿画家",
        "role": "美术馆驻场画家",
        "badgeColor": "#C68B59",
        "trait": "指尖常沾水彩颜料、背着木制写生画板",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_fox",
        "key": "char_thief",
        "name": "红狐魔术师",
        "role": "街头魔术演员",
        "badgeColor": "#D45D3A",
        "trait": "擅长障眼法与丝巾魔术、袖口常藏闪光纸屑",
        "isCulprit": false,
        "exoneration": "红狐魔术师的证言与其他证人完全吻合，已被物证「荧光紫颜料管」和「木制画架腿印」逻辑排除。"
      },
      {
        "id": "npc_hedgehog",
        "key": "char_apprentice",
        "name": "刺猬花艺师",
        "role": "向日葵花店主",
        "badgeColor": "#599E52",
        "trait": "衣服常沾花粉与湿润泥土、熟悉各类植物花期",
        "isCulprit": false,
        "exoneration": "刺猬花艺师的时间线已由现场记录与目击者交叉核实，且与关键物证「荧光紫颜料管」完全无关。"
      },
      {
        "id": "npc_shiba",
        "key": "char_police",
        "name": "柴犬体育老师",
        "role": "绿叶小学老师",
        "badgeColor": "#D48B36",
        "trait": "脖挂银色口哨、穿运动鞋、熟悉操场每个角落",
        "isCulprit": false,
        "exoneration": "柴犬体育老师案发时段有确凿不在场证明，身上也没有「荧光紫颜料管」或「木制画架腿印」的相关痕迹。"
      }
    ],
    "culpritId": "npc_deer",
    "culpritName": "梅花鹿画家",
    "culpritKey": "char_apprentice",
    "deduction": {
      "question": "结合全部 4 位嫌疑人的口供与关键物证「荧光紫颜料管」「木制画架腿印」「洗笔水桶」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep19_ded_ok",
          "text": "「荧光紫颜料管」与「木制画架腿印」直接戳穿了梅花鹿画家的不在场谎言，再结合「洗笔水桶」形成完整铁证链，真凶必是梅花鹿画家！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定梅花鹿画家的双重矛盾！"
        },
        {
          "id": "ep19_ded_w1",
          "text": "仅凭干扰项「花瓣漂浮物」就能断定是红狐魔术师干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「花瓣漂浮物」只是现场干扰项，且红狐魔术师有明确不在场证明！"
        },
        {
          "id": "ep19_ded_w2",
          "text": "因为刺猬花艺师当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 19 话结案！下一话预告：第 20 话《第二季终篇·校园钟声陷阱》等待解锁！",
    "contraRounds": [
      {
        "lie": "梅花鹿画家：「我今天画的是绿色草原风景，调色盘里压根没有紫色颜料！」",
        "winText": "呼噜！等等！物证「荧光紫颜料管」直接证明你在说谎：喷泉排水口卡着一只挤扁的「可水洗荧光紫」画材软管。",
        "evidences": [
          {
            "clueId": "ep19_c1",
            "label": "荧光紫颜料管",
            "ok": true
          },
          {
            "clueId": "ep19_c2",
            "label": "木制画架腿印",
            "ok": false
          },
          {
            "clueId": "ep19_c3",
            "label": "洗笔水桶",
            "ok": false
          }
        ]
      },
      {
        "lie": "梅花鹿画家：「我坐在长椅上写生，离喷泉池至少有十米远！」",
        "winText": "铁证如山！「木制画架腿印」彻底粉碎了你的狡辩：喷泉池石沿上留着三脚木画架压出的新鲜凹痕。",
        "evidences": [
          {
            "clueId": "ep19_c1",
            "label": "荧光紫颜料管",
            "ok": false
          },
          {
            "clueId": "ep19_c2",
            "label": "木制画架腿印",
            "ok": true
          },
          {
            "clueId": "ep19_c3",
            "label": "洗笔水桶",
            "ok": false
          }
        ]
      }
    ],
    "puzzleType": "mirror_sym",
    "puzzleTitle": "徽章镜面对称 (Lv.2)"
  },
  {
    "id": 20,
    "season": 2,
    "difficulty": 2,
    "title": "第 20 话 · 第二季终篇·校园钟声陷阱",
    "shortTitle": "第 20 话 · 第二季终篇·校园",
    "location": "绿叶小学教学楼",
    "hook": "全校考试铃提前 20 分钟响起，校长室的「荣誉金胡萝卜」趁乱失窃！",
    "mainScene": "office",
    "investigateScene": "office",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 20 话新委托来啦！地点在「绿叶小学教学楼」：全校考试铃提前 20 分钟响起，校长室的「荣誉金胡萝卜」趁乱失窃！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 4 位：柴犬体育老师、松鼠钟表匠、怪盗 U、考拉管理员。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep20_t1",
        "npcKey": "npc_shiba",
        "spriteKey": "char_police",
        "speaker": "柴犬体育老师",
        "role": "绿叶小学老师",
        "badgeColor": "#D48B36",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「绿叶小学教学楼」附近！"
      },
      {
        "id": "ep20_t2",
        "npcKey": "npc_squirrel",
        "spriteKey": "char_brown",
        "speaker": "松鼠钟表匠",
        "role": "老街钟表店主",
        "badgeColor": "#B86B2B",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「定时电磁推杆」有关的异常动静！"
      },
      {
        "id": "ep20_t3",
        "npcKey": "char_thief",
        "spriteKey": "char_thief",
        "speaker": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "quote": "广播室和校长室在楼栋两端，我一个人怎么可能同时按铃又行窃？（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep20_t4",
        "npcKey": "npc_koala",
        "spriteKey": "char_brown",
        "speaker": "考拉管理员",
        "role": "小镇图书馆馆员",
        "badgeColor": "#7D8C78",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「绿叶小学教学楼」的事实！"
      }
    ],
    "clues": [
      {
        "id": "ep20_c1",
        "label": "定时电磁推杆",
        "note": "广播室电铃按钮上贴着怪盗 U 的微型定时触发器，20 分钟前就装好了。",
        "hint": "检查中央时钟附近。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.51,
            "ry": 0.71,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep20_c2",
        "label": "滑翔风筝线轴",
        "note": "校长室窗框外挂着一根承重尼龙线，直通校外大树，无需走校门！",
        "hint": "检查左侧窗台。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.31,
            "ry": 0.81,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep20_c3",
        "label": "紫色预告卡片",
        "note": "空展柜底部压着一张写着「第 3 季博物馆见」的 U 字金边卡。",
        "hint": "检查右侧书架展柜。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.78,
            "ry": 0.6,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep20_d1",
        "label": "粉笔灰脚印",
        "note": "【干扰项】这是值日生倒黑板擦时洒下的普通粉笔灰。",
        "hint": "粉笔灰是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.48,
            "ry": 0.85,
            "r": 0.085
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_shiba",
        "key": "char_police",
        "name": "柴犬体育老师",
        "role": "绿叶小学老师",
        "badgeColor": "#D48B36",
        "trait": "脖挂银色口哨、穿运动鞋、熟悉操场每个角落",
        "isCulprit": false,
        "exoneration": "柴犬体育老师的证言与其他证人完全吻合，已被物证「定时电磁推杆」和「滑翔风筝线轴」逻辑排除。"
      },
      {
        "id": "npc_squirrel",
        "key": "char_brown",
        "name": "松鼠钟表匠",
        "role": "老街钟表店主",
        "badgeColor": "#B86B2B",
        "trait": "手指灵巧、常携带精密螺丝刀与齿轮润滑油",
        "isCulprit": false,
        "exoneration": "松鼠钟表匠的时间线已由现场记录与目击者交叉核实，且与关键物证「定时电磁推杆」完全无关。"
      },
      {
        "id": "char_thief",
        "key": "char_thief",
        "name": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "trait": "戴礼帽穿紫披风、擅长变装与预告函、总爱炫耀技巧",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_koala",
        "key": "char_brown",
        "name": "考拉管理员",
        "role": "小镇图书馆馆员",
        "badgeColor": "#7D8C78",
        "trait": "说话轻声细语、对借书卡登记时间一清二楚",
        "isCulprit": false,
        "exoneration": "考拉管理员的证言与其他证人完全吻合，已被物证「定时电磁推杆」和「滑翔风筝线轴」逻辑排除。"
      }
    ],
    "culpritId": "char_thief",
    "culpritName": "怪盗 U",
    "culpritKey": "char_thief",
    "deduction": {
      "question": "结合全部 4 位嫌疑人的口供与关键物证「定时电磁推杆」「滑翔风筝线轴」「紫色预告卡片」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep20_ded_ok",
          "text": "「定时电磁推杆」与「滑翔风筝线轴」直接戳穿了怪盗 U的不在场谎言，再结合「紫色预告卡片」形成完整铁证链，真凶必是怪盗 U！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定怪盗 U的双重矛盾！"
        },
        {
          "id": "ep20_ded_w1",
          "text": "仅凭干扰项「粉笔灰脚印」就能断定是柴犬体育老师干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「粉笔灰脚印」只是现场干扰项，且柴犬体育老师有明确不在场证明！"
        },
        {
          "id": "ep20_ded_w2",
          "text": "因为松鼠钟表匠当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 20 话结案！下一话预告：第 21 话《博物馆法老金面具失窃》等待解锁！",
    "contraRounds": [
      {
        "lie": "怪盗 U：「广播室和校长室在楼栋两端，我一个人怎么可能同时按铃又行窃？」",
        "winText": "呼噜！等等！物证「定时电磁推杆」直接证明你在说谎：广播室电铃按钮上贴着怪盗 U 的微型定时触发器，20 分钟前就装好了。",
        "evidences": [
          {
            "clueId": "ep20_c1",
            "label": "定时电磁推杆",
            "ok": true
          },
          {
            "clueId": "ep20_c2",
            "label": "滑翔风筝线轴",
            "ok": false
          },
          {
            "clueId": "ep20_c3",
            "label": "紫色预告卡片",
            "ok": false
          }
        ]
      },
      {
        "lie": "怪盗 U：「校门保安一直盯着，我根本没背任何包离开校园！」",
        "winText": "铁证如山！「滑翔风筝线轴」彻底粉碎了你的狡辩：校长室窗框外挂着一根承重尼龙线，直通校外大树，无需走校门！",
        "evidences": [
          {
            "clueId": "ep20_c1",
            "label": "定时电磁推杆",
            "ok": false
          },
          {
            "clueId": "ep20_c2",
            "label": "滑翔风筝线轴",
            "ok": true
          },
          {
            "clueId": "ep20_c3",
            "label": "紫色预告卡片",
            "ok": false
          }
        ]
      }
    ],
    "puzzleType": "path_trace",
    "puzzleTitle": "箭头路线追踪 (Lv.2)"
  },
  {
    "id": 21,
    "season": 3,
    "difficulty": 3,
    "title": "第 21 话 · 博物馆法老金面具失窃",
    "shortTitle": "第 21 话 · 博物馆法老金面具",
    "location": "绿叶博物馆展厅",
    "hook": "红外线警报一次没响，玻璃罩里的法老金面具却变成了一张笑脸纸！",
    "mainScene": "office",
    "investigateScene": "office",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 21 话新委托来啦！地点在「绿叶博物馆展厅」：红外线警报一次没响，玻璃罩里的法老金面具却变成了一张笑脸纸！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 5 位：猫头鹰馆长、浣熊夜班保安、乌龟古董商、怪盗 U、松鼠钟表匠。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep21_t1",
        "npcKey": "npc_owl",
        "spriteKey": "char_baker",
        "speaker": "猫头鹰馆长",
        "role": "绿叶博物馆馆长",
        "badgeColor": "#5E6B8A",
        "quote": "红外线全天开启，除了怪盗 U 这种大盗谁能无声无息穿过激光？（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep21_t2",
        "npcKey": "npc_raccoon",
        "spriteKey": "char_police",
        "speaker": "浣熊夜班保安",
        "role": "商场与博物馆保安",
        "badgeColor": "#5D6670",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「眼镜布纤维」的痕迹！"
      },
      {
        "id": "ep21_t3",
        "npcKey": "npc_turtle",
        "spriteKey": "char_brown",
        "speaker": "乌龟古董商",
        "role": "老街藏品收藏家",
        "badgeColor": "#5A8A68",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「绿叶博物馆展厅」的事实！"
      },
      {
        "id": "ep21_t4",
        "npcKey": "char_thief",
        "spriteKey": "char_thief",
        "speaker": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「后台关闭日志」和「眼镜布纤维」里！"
      },
      {
        "id": "ep21_t5",
        "npcKey": "npc_squirrel",
        "spriteKey": "char_brown",
        "speaker": "松鼠钟表匠",
        "role": "老街钟表店主",
        "badgeColor": "#B86B2B",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「绿叶博物馆展厅」附近！"
      }
    ],
    "clues": [
      {
        "id": "ep21_c1",
        "label": "后台关闭日志",
        "note": "保安电脑显示 21:05 有人用馆长专属指纹暂时关闭了红外线 90 秒。",
        "hint": "检查中央桌面记录。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.12,
            "ry": 0.64,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep21_c2",
        "label": "眼镜布纤维",
        "note": "展柜内壁留着一块沾有金粉的馆长专用细绒眼镜布碎屑。",
        "hint": "检查右侧展柜玻璃。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.3,
            "ry": 0.64,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep21_c3",
        "label": "债务催款单",
        "note": "书柜缝里塞着博物馆修缮缺口账单，馆长想先典当再赎回。",
        "hint": "检查左侧书柜底层。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.7,
            "ry": 0.64,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep21_d1",
        "label": "伪造的 U 字纸条",
        "note": "【干扰项】字迹颤抖歪斜，明显是有人刻意模仿怪盗 U 嫁祸！",
        "hint": "假预告纸条是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.22,
            "ry": 0.66,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep21_d2",
        "label": "保安巡逻签字笔",
        "note": "【干扰项】这是浣熊保安 20:30 巡逻时遗落的普通圆珠笔。",
        "hint": "签字笔是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.86,
            "ry": 0.64,
            "r": 0.085
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_owl",
        "key": "char_baker",
        "name": "猫头鹰馆长",
        "role": "绿叶博物馆馆长",
        "badgeColor": "#5E6B8A",
        "trait": "戴圆框眼镜、对文物年代和展柜钥匙极为熟悉",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_raccoon",
        "key": "char_police",
        "name": "浣熊夜班保安",
        "role": "商场与博物馆保安",
        "badgeColor": "#5D6670",
        "trait": "负责夜班巡逻、手电筒不离身、爱喝热可可",
        "isCulprit": false,
        "exoneration": "浣熊夜班保安案发时段有确凿不在场证明，身上也没有「后台关闭日志」或「眼镜布纤维」的相关痕迹。"
      },
      {
        "id": "npc_turtle",
        "key": "char_brown",
        "name": "乌龟古董商",
        "role": "老街藏品收藏家",
        "badgeColor": "#5A8A68",
        "trait": "行动稳重、随身带着绒布手套与古董放大镜",
        "isCulprit": false,
        "exoneration": "乌龟古董商的证言与其他证人完全吻合，已被物证「后台关闭日志」和「眼镜布纤维」逻辑排除。"
      },
      {
        "id": "char_thief",
        "key": "char_thief",
        "name": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "trait": "戴礼帽穿紫披风、擅长变装与预告函、总爱炫耀技巧",
        "isCulprit": false,
        "exoneration": "怪盗 U的时间线已由现场记录与目击者交叉核实，且与关键物证「后台关闭日志」完全无关。"
      },
      {
        "id": "npc_squirrel",
        "key": "char_brown",
        "name": "松鼠钟表匠",
        "role": "老街钟表店主",
        "badgeColor": "#B86B2B",
        "trait": "手指灵巧、常携带精密螺丝刀与齿轮润滑油",
        "isCulprit": false,
        "exoneration": "松鼠钟表匠案发时段有确凿不在场证明，身上也没有「后台关闭日志」或「眼镜布纤维」的相关痕迹。"
      }
    ],
    "culpritId": "npc_owl",
    "culpritName": "猫头鹰馆长",
    "culpritKey": "char_baker",
    "deduction": {
      "question": "结合全部 5 位嫌疑人的口供与关键物证「后台关闭日志」「眼镜布纤维」「债务催款单」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep21_ded_ok",
          "text": "「后台关闭日志」与「眼镜布纤维」直接戳穿了猫头鹰馆长的不在场谎言，再结合「债务催款单」形成完整铁证链，真凶必是猫头鹰馆长！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定猫头鹰馆长的双重矛盾！"
        },
        {
          "id": "ep21_ded_w1",
          "text": "仅凭干扰项「伪造的 U 字纸条」就能断定是浣熊夜班保安干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「伪造的 U 字纸条」只是现场干扰项，且浣熊夜班保安有明确不在场证明！"
        },
        {
          "id": "ep21_ded_w2",
          "text": "因为乌龟古董商当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 21 话结案！下一话预告：第 22 话《温泉旅馆失踪的黄金钥匙》等待解锁！",
    "contraRounds": [
      {
        "lie": "猫头鹰馆长：「红外线全天开启，除了怪盗 U 这种大盗谁能无声无息穿过激光？」",
        "winText": "呼噜！等等！物证「后台关闭日志」直接证明你在说谎：保安电脑显示 21:05 有人用馆长专属指纹暂时关闭了红外线 90 秒。",
        "evidences": [
          {
            "clueId": "ep21_c1",
            "label": "后台关闭日志",
            "ok": true
          },
          {
            "clueId": "ep21_c2",
            "label": "眼镜布纤维",
            "ok": false
          },
          {
            "clueId": "ep21_c3",
            "label": "债务催款单",
            "ok": false
          }
        ]
      },
      {
        "lie": "猫头鹰馆长：「我整晚都在办公室整理文物清单，密码钥匙一直锁在保险箱里！」",
        "winText": "铁证如山！「眼镜布纤维」彻底粉碎了你的狡辩：展柜内壁留着一块沾有金粉的馆长专用细绒眼镜布碎屑。",
        "evidences": [
          {
            "clueId": "ep21_c1",
            "label": "后台关闭日志",
            "ok": false
          },
          {
            "clueId": "ep21_c2",
            "label": "眼镜布纤维",
            "ok": true
          },
          {
            "clueId": "ep21_c3",
            "label": "债务催款单",
            "ok": false
          }
        ]
      },
      {
        "lie": "猫头鹰馆长：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「债务催款单」还原了全部真相：书柜缝里塞着博物馆修缮缺口账单，馆长想先典当再赎回。",
        "evidences": [
          {
            "clueId": "ep21_c1",
            "label": "后台关闭日志",
            "ok": false
          },
          {
            "clueId": "ep21_c2",
            "label": "眼镜布纤维",
            "ok": false
          },
          {
            "clueId": "ep21_c3",
            "label": "债务催款单",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "quick_math",
    "puzzleTitle": "账单极速口算 (Lv.3)"
  },
  {
    "id": 22,
    "season": 3,
    "difficulty": 3,
    "title": "第 22 话 · 温泉旅馆失踪的黄金钥匙",
    "shortTitle": "第 22 话 · 温泉旅馆失踪的黄",
    "location": "山谷温泉旅馆厨房",
    "hook": "旅馆地下温泉总阀的黄金钥匙不见了，再不找到全馆温泉就要停水！",
    "mainScene": "bakery_clean",
    "investigateScene": "bakery_clean",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 22 话新委托来啦！地点在「山谷温泉旅馆厨房」：旅馆地下温泉总阀的黄金钥匙不见了，再不找到全馆温泉就要停水！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 5 位：熊猫大厨、水獭船长、雪貂音乐家、刺猬花艺师、小熊布朗。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep22_t1",
        "npcKey": "npc_panda",
        "spriteKey": "char_baker",
        "speaker": "熊猫大厨",
        "role": "温泉旅馆主厨",
        "badgeColor": "#454A52",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「隔音投诉信」的痕迹！"
      },
      {
        "id": "ep22_t2",
        "npcKey": "npc_otter",
        "spriteKey": "char_baker",
        "speaker": "水獭船长",
        "role": "海风港口渡轮船长",
        "badgeColor": "#3C8DAD",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「山谷温泉旅馆厨房」的事实！"
      },
      {
        "id": "ep22_t3",
        "npcKey": "npc_ferret",
        "spriteKey": "char_apprentice",
        "speaker": "雪貂音乐家",
        "role": "交响乐团小提琴手",
        "badgeColor": "#7B68AE",
        "quote": "我只在二楼客房练小提琴，连一楼厨房的门朝哪开都不知道！（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep22_t4",
        "npcKey": "npc_hedgehog",
        "spriteKey": "char_apprentice",
        "speaker": "刺猬花艺师",
        "role": "向日葵花店主",
        "badgeColor": "#599E52",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「山谷温泉旅馆厨房」附近！"
      },
      {
        "id": "ep22_t5",
        "npcKey": "char_brown",
        "spriteKey": "char_brown",
        "speaker": "小熊布朗",
        "role": "侦探助手",
        "badgeColor": "#9C6B3B",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「白色松香粉末」有关的异常动静！"
      }
    ],
    "clues": [
      {
        "id": "ep22_c1",
        "label": "白色松香粉末",
        "note": "总阀钥匙挂钩下方撒着细微的琴弓松香粉。",
        "hint": "检查柜台左侧挂钩处。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.28,
            "ry": 0.82,
            "r": 0.085
          },
          {
            "rx": 0.13,
            "ry": 0.9,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep22_c2",
        "label": "隔音投诉信",
        "note": "厨房桌上压着雪貂写的纸条：嫌温泉水泵轰鸣声吵到她录唱片。",
        "hint": "检查中央台面。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.42,
            "ry": 0.84,
            "r": 0.085
          },
          {
            "rx": 0.31,
            "ry": 0.68,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep22_c3",
        "label": "琴盒钥匙压痕",
        "note": "温热蒸汽在柜台留下一道提琴盒底座的半圆形水渍。",
        "hint": "检查右侧烤炉旁台面。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.83,
            "r": 0.085
          },
          {
            "rx": 0.64,
            "ry": 0.61,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep22_d1",
        "label": "竹筒饭蒸笼",
        "note": "【干扰项】熊猫大厨正在准备晚餐的普通竹笼，没有任何异常。",
        "hint": "竹笼是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.36,
            "ry": 0.62,
            "r": 0.056
          }
        ]
      },
      {
        "id": "ep22_d2",
        "label": "湿海草鞋印",
        "note": "【干扰项】水獭船长刚泡完温泉路过走廊留下的水渍，未进厨房。",
        "hint": "走廊水渍是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.46,
            "ry": 0.85,
            "r": 0.056
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_panda",
        "key": "char_baker",
        "name": "熊猫大厨",
        "role": "温泉旅馆主厨",
        "badgeColor": "#454A52",
        "trait": "擅长竹筒饭与热汤、腰间别着竹制调味勺",
        "isCulprit": false,
        "exoneration": "熊猫大厨案发时段有确凿不在场证明，身上也没有「白色松香粉末」或「隔音投诉信」的相关痕迹。"
      },
      {
        "id": "npc_otter",
        "key": "char_baker",
        "name": "水獭船长",
        "role": "海风港口渡轮船长",
        "badgeColor": "#3C8DAD",
        "trait": "常年戴水手帽、鞋底总沾着细海沙与贝壳碎",
        "isCulprit": false,
        "exoneration": "水獭船长的证言与其他证人完全吻合，已被物证「白色松香粉末」和「隔音投诉信」逻辑排除。"
      },
      {
        "id": "npc_ferret",
        "key": "char_apprentice",
        "name": "雪貂音乐家",
        "role": "交响乐团小提琴手",
        "badgeColor": "#7B68AE",
        "trait": "常带松香粉与乐谱夹、听觉极其敏锐",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_hedgehog",
        "key": "char_apprentice",
        "name": "刺猬花艺师",
        "role": "向日葵花店主",
        "badgeColor": "#599E52",
        "trait": "衣服常沾花粉与湿润泥土、熟悉各类植物花期",
        "isCulprit": false,
        "exoneration": "刺猬花艺师案发时段有确凿不在场证明，身上也没有「白色松香粉末」或「隔音投诉信」的相关痕迹。"
      },
      {
        "id": "char_brown",
        "key": "char_brown",
        "name": "小熊布朗",
        "role": "侦探助手",
        "badgeColor": "#9C6B3B",
        "trait": "随身带案件笔记本、负责记录证言与时间线",
        "isCulprit": false,
        "exoneration": "小熊布朗的证言与其他证人完全吻合，已被物证「白色松香粉末」和「隔音投诉信」逻辑排除。"
      }
    ],
    "culpritId": "npc_ferret",
    "culpritName": "雪貂音乐家",
    "culpritKey": "char_apprentice",
    "deduction": {
      "question": "结合全部 5 位嫌疑人的口供与关键物证「白色松香粉末」「隔音投诉信」「琴盒钥匙压痕」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep22_ded_ok",
          "text": "「白色松香粉末」与「隔音投诉信」直接戳穿了雪貂音乐家的不在场谎言，再结合「琴盒钥匙压痕」形成完整铁证链，真凶必是雪貂音乐家！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定雪貂音乐家的双重矛盾！"
        },
        {
          "id": "ep22_ded_w1",
          "text": "仅凭干扰项「竹筒饭蒸笼」就能断定是熊猫大厨干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「竹筒饭蒸笼」只是现场干扰项，且熊猫大厨有明确不在场证明！"
        },
        {
          "id": "ep22_ded_w2",
          "text": "因为水獭船长当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 22 话结案！下一话预告：第 23 话《古董瓷瓶裂痕栽赃案》等待解锁！",
    "contraRounds": [
      {
        "lie": "雪貂音乐家：「我只在二楼客房练小提琴，连一楼厨房的门朝哪开都不知道！」",
        "winText": "呼噜！等等！物证「白色松香粉末」直接证明你在说谎：总阀钥匙挂钩下方撒着细微的琴弓松香粉。",
        "evidences": [
          {
            "clueId": "ep22_c1",
            "label": "白色松香粉末",
            "ok": true
          },
          {
            "clueId": "ep22_c2",
            "label": "隔音投诉信",
            "ok": false
          },
          {
            "clueId": "ep22_c3",
            "label": "琴盒钥匙压痕",
            "ok": false
          }
        ]
      },
      {
        "lie": "雪貂音乐家：「温泉停不停水和我的演出又没关系，我拿钥匙干什么？」",
        "winText": "铁证如山！「隔音投诉信」彻底粉碎了你的狡辩：厨房桌上压着雪貂写的纸条：嫌温泉水泵轰鸣声吵到她录唱片。",
        "evidences": [
          {
            "clueId": "ep22_c1",
            "label": "白色松香粉末",
            "ok": false
          },
          {
            "clueId": "ep22_c2",
            "label": "隔音投诉信",
            "ok": true
          },
          {
            "clueId": "ep22_c3",
            "label": "琴盒钥匙压痕",
            "ok": false
          }
        ]
      },
      {
        "lie": "雪貂音乐家：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「琴盒钥匙压痕」还原了全部真相：温热蒸汽在柜台留下一道提琴盒底座的半圆形水渍。",
        "evidences": [
          {
            "clueId": "ep22_c1",
            "label": "白色松香粉末",
            "ok": false
          },
          {
            "clueId": "ep22_c2",
            "label": "隔音投诉信",
            "ok": false
          },
          {
            "clueId": "ep22_c3",
            "label": "琴盒钥匙压痕",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "make_target",
    "puzzleTitle": "凑数破解暗格 (Lv.3)"
  },
  {
    "id": 23,
    "season": 3,
    "difficulty": 3,
    "title": "第 23 话 · 古董瓷瓶裂痕栽赃案",
    "shortTitle": "第 23 话 · 古董瓷瓶裂痕栽赃",
    "location": "博物馆修复室",
    "hook": "明代青花瓷瓶出现一条大裂缝，现场矛头直指粗心的小助手豆豆！",
    "mainScene": "office",
    "investigateScene": "office",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 23 话新委托来啦！地点在「博物馆修复室」：明代青花瓷瓶出现一条大裂缝，现场矛头直指粗心的小助手豆豆！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 5 位：见习助手豆豆、乌龟古董商、猫头鹰馆长、梅花鹿画家、考拉管理员。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep23_t1",
        "npcKey": "char_apprentice",
        "spriteKey": "char_apprentice",
        "speaker": "见习助手豆豆",
        "role": "摄影小记者",
        "badgeColor": "#5CA86E",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「博物馆修复室」的事实！"
      },
      {
        "id": "ep23_t2",
        "npcKey": "npc_turtle",
        "spriteKey": "char_brown",
        "speaker": "乌龟古董商",
        "role": "老街藏品收藏家",
        "badgeColor": "#5A8A68",
        "quote": "我戴着软绒手套轻轻看了一眼，怎么可能把瓷瓶磕出裂缝？（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep23_t3",
        "npcKey": "npc_owl",
        "spriteKey": "char_baker",
        "speaker": "猫头鹰馆长",
        "role": "绿叶博物馆馆长",
        "badgeColor": "#5E6B8A",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「博物馆修复室」附近！"
      },
      {
        "id": "ep23_t4",
        "npcKey": "npc_deer",
        "spriteKey": "char_apprentice",
        "speaker": "梅花鹿画家",
        "role": "美术馆驻场画家",
        "badgeColor": "#C68B59",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「陈旧灰尘缝隙」有关的异常动静！"
      },
      {
        "id": "ep23_t5",
        "npcKey": "npc_koala",
        "spriteKey": "char_brown",
        "speaker": "考拉管理员",
        "role": "小镇图书馆馆员",
        "badgeColor": "#7D8C78",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「伪造修补蜡」的痕迹！"
      }
    ],
    "clues": [
      {
        "id": "ep23_c1",
        "label": "陈旧灰尘缝隙",
        "note": "放大镜下裂缝内部积着陈年灰尘，说明瓷瓶送来前早就裂了！",
        "hint": "检查右侧展柜瓷瓶。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.28,
            "ry": 0.82,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep23_c2",
        "label": "伪造修补蜡",
        "note": "瓷瓶内壁刮出新鲜透明蜡——乌龟商故意用蜡掩盖旧裂痕来骗高价！",
        "hint": "检查中央桌上的工具。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.42,
            "ry": 0.84,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep23_c3",
        "label": "高价鉴定合约",
        "note": "文件夹里夹着「若在馆内损坏须全额赔付」的霸王条款。",
        "hint": "检查左侧书架文件。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.58,
            "ry": 0.76,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep23_d1",
        "label": "豆豆的相机带",
        "note": "【干扰项】豆豆确实碰了桌角，但桌角垫着厚海绵根本没震动瓷瓶。",
        "hint": "相机带是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.22,
            "ry": 0.66,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep23_d2",
        "label": "水彩调色碟",
        "note": "【干扰项】梅花鹿画家借来临摹青花纹样的普通调色碟。",
        "hint": "调色碟是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.42,
            "ry": 0.76,
            "r": 0.085
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "char_apprentice",
        "key": "char_apprentice",
        "name": "见习助手豆豆",
        "role": "摄影小记者",
        "badgeColor": "#5CA86E",
        "trait": "背着小相机四处抓拍、偶尔粗心弄乱现场",
        "isCulprit": false,
        "exoneration": "见习助手豆豆的证言与其他证人完全吻合，已被物证「陈旧灰尘缝隙」和「伪造修补蜡」逻辑排除。"
      },
      {
        "id": "npc_turtle",
        "key": "char_brown",
        "name": "乌龟古董商",
        "role": "老街藏品收藏家",
        "badgeColor": "#5A8A68",
        "trait": "行动稳重、随身带着绒布手套与古董放大镜",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_owl",
        "key": "char_baker",
        "name": "猫头鹰馆长",
        "role": "绿叶博物馆馆长",
        "badgeColor": "#5E6B8A",
        "trait": "戴圆框眼镜、对文物年代和展柜钥匙极为熟悉",
        "isCulprit": false,
        "exoneration": "猫头鹰馆长案发时段有确凿不在场证明，身上也没有「陈旧灰尘缝隙」或「伪造修补蜡」的相关痕迹。"
      },
      {
        "id": "npc_deer",
        "key": "char_apprentice",
        "name": "梅花鹿画家",
        "role": "美术馆驻场画家",
        "badgeColor": "#C68B59",
        "trait": "指尖常沾水彩颜料、背着木制写生画板",
        "isCulprit": false,
        "exoneration": "梅花鹿画家的证言与其他证人完全吻合，已被物证「陈旧灰尘缝隙」和「伪造修补蜡」逻辑排除。"
      },
      {
        "id": "npc_koala",
        "key": "char_brown",
        "name": "考拉管理员",
        "role": "小镇图书馆馆员",
        "badgeColor": "#7D8C78",
        "trait": "说话轻声细语、对借书卡登记时间一清二楚",
        "isCulprit": false,
        "exoneration": "考拉管理员的时间线已由现场记录与目击者交叉核实，且与关键物证「陈旧灰尘缝隙」完全无关。"
      }
    ],
    "culpritId": "npc_turtle",
    "culpritName": "乌龟古董商",
    "culpritKey": "char_brown",
    "deduction": {
      "question": "结合全部 5 位嫌疑人的口供与关键物证「陈旧灰尘缝隙」「伪造修补蜡」「高价鉴定合约」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep23_ded_ok",
          "text": "「陈旧灰尘缝隙」与「伪造修补蜡」直接戳穿了乌龟古董商的不在场谎言，再结合「高价鉴定合约」形成完整铁证链，真凶必是乌龟古董商！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定乌龟古董商的双重矛盾！"
        },
        {
          "id": "ep23_ded_w1",
          "text": "仅凭干扰项「豆豆的相机带」就能断定是见习助手豆豆干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「豆豆的相机带」只是现场干扰项，且见习助手豆豆有明确不在场证明！"
        },
        {
          "id": "ep23_ded_w2",
          "text": "因为猫头鹰馆长当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 23 话结案！下一话预告：第 24 话《旅馆阁楼的幽灵脚步声》等待解锁！",
    "contraRounds": [
      {
        "lie": "乌龟古董商：「我戴着软绒手套轻轻看了一眼，怎么可能把瓷瓶磕出裂缝？」",
        "winText": "呼噜！等等！物证「陈旧灰尘缝隙」直接证明你在说谎：放大镜下裂缝内部积着陈年灰尘，说明瓷瓶送来前早就裂了！",
        "evidences": [
          {
            "clueId": "ep23_c1",
            "label": "陈旧灰尘缝隙",
            "ok": true
          },
          {
            "clueId": "ep23_c2",
            "label": "伪造修补蜡",
            "ok": false
          },
          {
            "clueId": "ep23_c3",
            "label": "高价鉴定合约",
            "ok": false
          }
        ]
      },
      {
        "lie": "乌龟古董商：「裂痕是刚才豆豆撞到桌子才出现的，之前它完好无损！」",
        "winText": "铁证如山！「伪造修补蜡」彻底粉碎了你的狡辩：瓷瓶内壁刮出新鲜透明蜡——乌龟商故意用蜡掩盖旧裂痕来骗高价！",
        "evidences": [
          {
            "clueId": "ep23_c1",
            "label": "陈旧灰尘缝隙",
            "ok": false
          },
          {
            "clueId": "ep23_c2",
            "label": "伪造修补蜡",
            "ok": true
          },
          {
            "clueId": "ep23_c3",
            "label": "高价鉴定合约",
            "ok": false
          }
        ]
      },
      {
        "lie": "乌龟古董商：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「高价鉴定合约」还原了全部真相：文件夹里夹着「若在馆内损坏须全额赔付」的霸王条款。",
        "evidences": [
          {
            "clueId": "ep23_c1",
            "label": "陈旧灰尘缝隙",
            "ok": false
          },
          {
            "clueId": "ep23_c2",
            "label": "伪造修补蜡",
            "ok": false
          },
          {
            "clueId": "ep23_c3",
            "label": "高价鉴定合约",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "balance_scale",
    "puzzleTitle": "证物天平推理 (Lv.3)"
  },
  {
    "id": 24,
    "season": 3,
    "difficulty": 3,
    "title": "第 24 话 · 旅馆阁楼的幽灵脚步声",
    "shortTitle": "第 24 话 · 旅馆阁楼的幽灵脚",
    "location": "温泉旅馆餐厅",
    "hook": "每晚十点整阁楼就响起沉重脚步声，吓得客人们纷纷退房！",
    "mainScene": "bakery_clean",
    "investigateScene": "bakery_clean",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 24 话新委托来啦！地点在「温泉旅馆餐厅」：每晚十点整阁楼就响起沉重脚步声，吓得客人们纷纷退房！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 5 位：熊猫大厨、狸猫道具师、红狐魔术师、浣熊夜班保安、山羊老教授。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep24_t1",
        "npcKey": "npc_panda",
        "spriteKey": "char_baker",
        "speaker": "熊猫大厨",
        "role": "温泉旅馆主厨",
        "badgeColor": "#454A52",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「节拍器木锤」和「廉价收购意向书」里！"
      },
      {
        "id": "ep24_t2",
        "npcKey": "npc_tanuki",
        "spriteKey": "char_thief",
        "speaker": "狸猫道具师",
        "role": "马戏团机关设计师",
        "badgeColor": "#8C6239",
        "quote": "十点钟我正和大家在大厅喝热茶呢，我哪有分身去阁楼踩地板？（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep24_t3",
        "npcKey": "npc_fox",
        "spriteKey": "char_thief",
        "speaker": "红狐魔术师",
        "role": "街头魔术演员",
        "badgeColor": "#D45D3A",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「节拍器木锤」有关的异常动静！"
      },
      {
        "id": "ep24_t4",
        "npcKey": "npc_raccoon",
        "spriteKey": "char_police",
        "speaker": "浣熊夜班保安",
        "role": "商场与博物馆保安",
        "badgeColor": "#5D6670",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「廉价收购意向书」的痕迹！"
      },
      {
        "id": "ep24_t5",
        "npcKey": "npc_goat",
        "spriteKey": "char_brown",
        "speaker": "山羊老教授",
        "role": "天文台与历史学者",
        "badgeColor": "#8E8B7A",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「温泉旅馆餐厅」的事实！"
      }
    ],
    "clues": [
      {
        "id": "ep24_c1",
        "label": "节拍器木锤",
        "note": "阁楼梁上绑着连着发条节拍器的包布木锤，十点整准时敲地板！",
        "hint": "检查右侧高处梁架。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.28,
            "ry": 0.82,
            "r": 0.085
          },
          {
            "rx": 0.13,
            "ry": 0.9,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep24_c2",
        "label": "廉价收购意向书",
        "note": "桌底掉出一张狸猫道具师想趁机低价盘下旅馆的草拟合同。",
        "hint": "检查左下角地面。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.42,
            "ry": 0.84,
            "r": 0.085
          },
          {
            "rx": 0.31,
            "ry": 0.68,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep24_c3",
        "label": "发条钥匙",
        "note": "柜台边留着印有马戏团编号的铜制上弦钥匙。",
        "hint": "检查中央台面。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.83,
            "r": 0.085
          },
          {
            "rx": 0.64,
            "ry": 0.61,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep24_d1",
        "label": "山羊教授的拐杖",
        "note": "【干扰项】教授九点半就回一楼卧室睡了，拐杖一直靠在门边。",
        "hint": "拐杖是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.26,
            "ry": 0.65,
            "r": 0.056
          }
        ]
      },
      {
        "id": "ep24_d2",
        "label": "热茶杯印",
        "note": "【干扰项】大厅茶桌上的普通茶渍，并无异常。",
        "hint": "茶杯印是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.47,
            "ry": 0.65,
            "r": 0.056
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_panda",
        "key": "char_baker",
        "name": "熊猫大厨",
        "role": "温泉旅馆主厨",
        "badgeColor": "#454A52",
        "trait": "擅长竹筒饭与热汤、腰间别着竹制调味勺",
        "isCulprit": false,
        "exoneration": "熊猫大厨的时间线已由现场记录与目击者交叉核实，且与关键物证「节拍器木锤」完全无关。"
      },
      {
        "id": "npc_tanuki",
        "key": "char_thief",
        "name": "狸猫道具师",
        "role": "马戏团机关设计师",
        "badgeColor": "#8C6239",
        "trait": "擅长制作假箱子、弹簧机关和舞台烟雾弹",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_fox",
        "key": "char_thief",
        "name": "红狐魔术师",
        "role": "街头魔术演员",
        "badgeColor": "#D45D3A",
        "trait": "擅长障眼法与丝巾魔术、袖口常藏闪光纸屑",
        "isCulprit": false,
        "exoneration": "红狐魔术师的证言与其他证人完全吻合，已被物证「节拍器木锤」和「廉价收购意向书」逻辑排除。"
      },
      {
        "id": "npc_raccoon",
        "key": "char_police",
        "name": "浣熊夜班保安",
        "role": "商场与博物馆保安",
        "badgeColor": "#5D6670",
        "trait": "负责夜班巡逻、手电筒不离身、爱喝热可可",
        "isCulprit": false,
        "exoneration": "浣熊夜班保安的时间线已由现场记录与目击者交叉核实，且与关键物证「节拍器木锤」完全无关。"
      },
      {
        "id": "npc_goat",
        "key": "char_brown",
        "name": "山羊老教授",
        "role": "天文台与历史学者",
        "badgeColor": "#8E8B7A",
        "trait": "蓄着白胡子、喜欢用放大镜研究星图与古籍",
        "isCulprit": false,
        "exoneration": "山羊老教授案发时段有确凿不在场证明，身上也没有「节拍器木锤」或「廉价收购意向书」的相关痕迹。"
      }
    ],
    "culpritId": "npc_tanuki",
    "culpritName": "狸猫道具师",
    "culpritKey": "char_thief",
    "deduction": {
      "question": "结合全部 5 位嫌疑人的口供与关键物证「节拍器木锤」「廉价收购意向书」「发条钥匙」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep24_ded_ok",
          "text": "「节拍器木锤」与「廉价收购意向书」直接戳穿了狸猫道具师的不在场谎言，再结合「发条钥匙」形成完整铁证链，真凶必是狸猫道具师！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定狸猫道具师的双重矛盾！"
        },
        {
          "id": "ep24_ded_w1",
          "text": "仅凭干扰项「山羊教授的拐杖」就能断定是熊猫大厨干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「山羊教授的拐杖」只是现场干扰项，且熊猫大厨有明确不在场证明！"
        },
        {
          "id": "ep24_ded_w2",
          "text": "因为红狐魔术师当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 24 话结案！下一话预告：第 25 话《恐龙化石缺牙事件》等待解锁！",
    "contraRounds": [
      {
        "lie": "狸猫道具师：「十点钟我正和大家在大厅喝热茶呢，我哪有分身去阁楼踩地板？」",
        "winText": "呼噜！等等！物证「节拍器木锤」直接证明你在说谎：阁楼梁上绑着连着发条节拍器的包布木锤，十点整准时敲地板！",
        "evidences": [
          {
            "clueId": "ep24_c1",
            "label": "节拍器木锤",
            "ok": true
          },
          {
            "clueId": "ep24_c2",
            "label": "廉价收购意向书",
            "ok": false
          },
          {
            "clueId": "ep24_c3",
            "label": "发条钥匙",
            "ok": false
          }
        ]
      },
      {
        "lie": "狸猫道具师：「这一定是传说中的山谷幽灵，根本不是什么人工机关！」",
        "winText": "铁证如山！「廉价收购意向书」彻底粉碎了你的狡辩：桌底掉出一张狸猫道具师想趁机低价盘下旅馆的草拟合同。",
        "evidences": [
          {
            "clueId": "ep24_c1",
            "label": "节拍器木锤",
            "ok": false
          },
          {
            "clueId": "ep24_c2",
            "label": "廉价收购意向书",
            "ok": true
          },
          {
            "clueId": "ep24_c3",
            "label": "发条钥匙",
            "ok": false
          }
        ]
      },
      {
        "lie": "狸猫道具师：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「发条钥匙」还原了全部真相：柜台边留着印有马戏团编号的铜制上弦钥匙。",
        "evidences": [
          {
            "clueId": "ep24_c1",
            "label": "节拍器木锤",
            "ok": false
          },
          {
            "clueId": "ep24_c2",
            "label": "廉价收购意向书",
            "ok": false
          },
          {
            "clueId": "ep24_c3",
            "label": "发条钥匙",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "number_sort",
    "puzzleTitle": "极速档案编号 (Lv.3)"
  },
  {
    "id": 25,
    "season": 3,
    "difficulty": 3,
    "title": "第 25 话 · 恐龙化石缺牙事件",
    "shortTitle": "第 25 话 · 恐龙化石缺牙事件",
    "location": "博物馆古生物厅",
    "hook": "镇馆霸王龙化石最尖锐的一颗门牙在闭馆巡检时神秘消失！",
    "mainScene": "office",
    "investigateScene": "office",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 25 话新委托来啦！地点在「博物馆古生物厅」：镇馆霸王龙化石最尖锐的一颗门牙在闭馆巡检时神秘消失！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 5 位：猫头鹰馆长、山羊老教授、柴犬体育老师、松鼠钟表匠、怪盗 U。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep25_t1",
        "npcKey": "npc_owl",
        "spriteKey": "char_baker",
        "speaker": "猫头鹰馆长",
        "role": "绿叶博物馆馆长",
        "badgeColor": "#5E6B8A",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「博物馆古生物厅」附近！"
      },
      {
        "id": "ep25_t2",
        "npcKey": "npc_goat",
        "spriteKey": "char_brown",
        "speaker": "山羊老教授",
        "role": "天文台与历史学者",
        "badgeColor": "#8E8B7A",
        "quote": "我只是在展台外围用放大镜拍了几张照，隔着围栏根本碰不到化石！（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep25_t3",
        "npcKey": "npc_shiba",
        "spriteKey": "char_police",
        "speaker": "柴犬体育老师",
        "role": "绿叶小学老师",
        "badgeColor": "#D48B36",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「白胡子毛发」的痕迹！"
      },
      {
        "id": "ep25_t4",
        "npcKey": "npc_squirrel",
        "spriteKey": "char_brown",
        "speaker": "松鼠钟表匠",
        "role": "老街钟表店主",
        "badgeColor": "#B86B2B",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「博物馆古生物厅」的事实！"
      },
      {
        "id": "ep25_t5",
        "npcKey": "char_thief",
        "spriteKey": "char_thief",
        "speaker": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「石膏翻模粉」和「白胡子毛发」里！"
      }
    ],
    "clues": [
      {
        "id": "ep25_c1",
        "label": "石膏翻模粉",
        "note": "化石牙槽里残留着新鲜白色快干石膏粉，老教授想私下翻模研究！",
        "hint": "检查中央展台。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.28,
            "ry": 0.82,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep25_c2",
        "label": "白胡子毛发",
        "note": "围栏内侧挂钩上沾着一根长长的白色山羊胡须。",
        "hint": "检查右侧展示架。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.42,
            "ry": 0.84,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep25_c3",
        "label": "手写研究笔记",
        "note": "桌边落着山羊教授的便签：「只需借用一晚做3D测绘，明早放回」。",
        "hint": "检查左侧书桌。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.58,
            "ry": 0.68,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep25_d1",
        "label": "运动鞋印",
        "note": "【干扰项】柴犬老师白天带小学生参观时留在围栏外的鞋印。",
        "hint": "围栏外鞋印是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.68,
            "ry": 0.83,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep25_d2",
        "label": "旧螺丝刀",
        "note": "【干扰项】松鼠钟表匠维修展厅空调时落下的工具。",
        "hint": "螺丝刀是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.58,
            "ry": 0.83,
            "r": 0.085
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_owl",
        "key": "char_baker",
        "name": "猫头鹰馆长",
        "role": "绿叶博物馆馆长",
        "badgeColor": "#5E6B8A",
        "trait": "戴圆框眼镜、对文物年代和展柜钥匙极为熟悉",
        "isCulprit": false,
        "exoneration": "猫头鹰馆长案发时段有确凿不在场证明，身上也没有「石膏翻模粉」或「白胡子毛发」的相关痕迹。"
      },
      {
        "id": "npc_goat",
        "key": "char_brown",
        "name": "山羊老教授",
        "role": "天文台与历史学者",
        "badgeColor": "#8E8B7A",
        "trait": "蓄着白胡子、喜欢用放大镜研究星图与古籍",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_shiba",
        "key": "char_police",
        "name": "柴犬体育老师",
        "role": "绿叶小学老师",
        "badgeColor": "#D48B36",
        "trait": "脖挂银色口哨、穿运动鞋、熟悉操场每个角落",
        "isCulprit": false,
        "exoneration": "柴犬体育老师的时间线已由现场记录与目击者交叉核实，且与关键物证「石膏翻模粉」完全无关。"
      },
      {
        "id": "npc_squirrel",
        "key": "char_brown",
        "name": "松鼠钟表匠",
        "role": "老街钟表店主",
        "badgeColor": "#B86B2B",
        "trait": "手指灵巧、常携带精密螺丝刀与齿轮润滑油",
        "isCulprit": false,
        "exoneration": "松鼠钟表匠案发时段有确凿不在场证明，身上也没有「石膏翻模粉」或「白胡子毛发」的相关痕迹。"
      },
      {
        "id": "char_thief",
        "key": "char_thief",
        "name": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "trait": "戴礼帽穿紫披风、擅长变装与预告函、总爱炫耀技巧",
        "isCulprit": false,
        "exoneration": "怪盗 U的证言与其他证人完全吻合，已被物证「石膏翻模粉」和「白胡子毛发」逻辑排除。"
      }
    ],
    "culpritId": "npc_goat",
    "culpritName": "山羊老教授",
    "culpritKey": "char_brown",
    "deduction": {
      "question": "结合全部 5 位嫌疑人的口供与关键物证「石膏翻模粉」「白胡子毛发」「手写研究笔记」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep25_ded_ok",
          "text": "「石膏翻模粉」与「白胡子毛发」直接戳穿了山羊老教授的不在场谎言，再结合「手写研究笔记」形成完整铁证链，真凶必是山羊老教授！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定山羊老教授的双重矛盾！"
        },
        {
          "id": "ep25_ded_w1",
          "text": "仅凭干扰项「运动鞋印」就能断定是猫头鹰馆长干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「运动鞋印」只是现场干扰项，且猫头鹰馆长有明确不在场证明！"
        },
        {
          "id": "ep25_ded_w2",
          "text": "因为柴犬体育老师当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 25 话结案！下一话预告：第 26 话《神秘的温泉蛋调包案》等待解锁！",
    "contraRounds": [
      {
        "lie": "山羊老教授：「我只是在展台外围用放大镜拍了几张照，隔着围栏根本碰不到化石！」",
        "winText": "呼噜！等等！物证「石膏翻模粉」直接证明你在说谎：化石牙槽里残留着新鲜白色快干石膏粉，老教授想私下翻模研究！",
        "evidences": [
          {
            "clueId": "ep25_c1",
            "label": "石膏翻模粉",
            "ok": true
          },
          {
            "clueId": "ep25_c2",
            "label": "白胡子毛发",
            "ok": false
          },
          {
            "clueId": "ep25_c3",
            "label": "手写研究笔记",
            "ok": false
          }
        ]
      },
      {
        "lie": "山羊老教授：「霸王龙牙齿那么重，我这把老骨头哪搬得动？」",
        "winText": "铁证如山！「白胡子毛发」彻底粉碎了你的狡辩：围栏内侧挂钩上沾着一根长长的白色山羊胡须。",
        "evidences": [
          {
            "clueId": "ep25_c1",
            "label": "石膏翻模粉",
            "ok": false
          },
          {
            "clueId": "ep25_c2",
            "label": "白胡子毛发",
            "ok": true
          },
          {
            "clueId": "ep25_c3",
            "label": "手写研究笔记",
            "ok": false
          }
        ]
      },
      {
        "lie": "山羊老教授：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「手写研究笔记」还原了全部真相：桌边落着山羊教授的便签：「只需借用一晚做3D测绘，明早放回」。",
        "evidences": [
          {
            "clueId": "ep25_c1",
            "label": "石膏翻模粉",
            "ok": false
          },
          {
            "clueId": "ep25_c2",
            "label": "白胡子毛发",
            "ok": false
          },
          {
            "clueId": "ep25_c3",
            "label": "手写研究笔记",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "missing_op",
    "puzzleTitle": "算式符号机关 (Lv.3)"
  },
  {
    "id": 26,
    "season": 3,
    "difficulty": 3,
    "title": "第 26 话 · 神秘的温泉蛋调包案",
    "shortTitle": "第 26 话 · 神秘的温泉蛋调包",
    "location": "温泉旅馆后厨",
    "hook": "旅馆招牌金壳温泉蛋一敲开竟滚出一颗彩色玻璃弹珠！",
    "mainScene": "bakery_clean",
    "investigateScene": "bakery_clean",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 26 话新委托来啦！地点在「温泉旅馆后厨」：旅馆招牌金壳温泉蛋一敲开竟滚出一颗彩色玻璃弹珠！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 5 位：熊猫大厨、红狐魔术师、鹦鹉主持人、垂耳兔甜点师、水獭船长。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep26_t1",
        "npcKey": "npc_panda",
        "spriteKey": "char_baker",
        "speaker": "熊猫大厨",
        "role": "温泉旅馆主厨",
        "badgeColor": "#454A52",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「空心魔术蛋壳」有关的异常动静！"
      },
      {
        "id": "ep26_t2",
        "npcKey": "npc_fox",
        "spriteKey": "char_thief",
        "speaker": "红狐魔术师",
        "role": "街头魔术演员",
        "badgeColor": "#D45D3A",
        "quote": "魔术表演要等到晚上才开始，下午我根本没进过厨房煮蛋池！（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep26_t3",
        "npcKey": "npc_parrot",
        "spriteKey": "char_apprentice",
        "speaker": "鹦鹉主持人",
        "role": "小镇舞台司仪",
        "badgeColor": "#D84E5A",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「温泉旅馆后厨」的事实！"
      },
      {
        "id": "ep26_t4",
        "npcKey": "npc_rabbit",
        "spriteKey": "char_apprentice",
        "speaker": "垂耳兔甜点师",
        "role": "糖果工坊主厨",
        "badgeColor": "#E88AA8",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「空心魔术蛋壳」和「彩色亮片纸屑」里！"
      },
      {
        "id": "ep26_t5",
        "npcKey": "npc_otter",
        "spriteKey": "char_baker",
        "speaker": "水獭船长",
        "role": "海风港口渡轮船长",
        "badgeColor": "#3C8DAD",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「温泉旅馆后厨」附近！"
      }
    ],
    "clues": [
      {
        "id": "ep26_c1",
        "label": "空心魔术蛋壳",
        "note": "蛋壳底部有一圈极细的胶水粘合线，是红狐魔术师的道具蛋！",
        "hint": "检查中央空盘旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.28,
            "ry": 0.82,
            "r": 0.085
          },
          {
            "rx": 0.13,
            "ry": 0.9,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep26_c2",
        "label": "彩色亮片纸屑",
        "note": "煮蛋篮提手上粘着魔术礼服掉落的红色亮片。",
        "hint": "检查左侧柜台丝带旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.42,
            "ry": 0.84,
            "r": 0.085
          },
          {
            "rx": 0.31,
            "ry": 0.68,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep26_c3",
        "label": "彩排魔术清单",
        "note": "烤炉边掉出一张「惊喜变蛋魔术」彩排流程表。",
        "hint": "检查右侧烤炉旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.83,
            "r": 0.085
          },
          {
            "rx": 0.64,
            "ry": 0.61,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep26_d1",
        "label": "调味竹勺",
        "note": "【干扰项】熊猫大厨煮汤用的竹勺，干净无胶水。",
        "hint": "竹勺是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.36,
            "ry": 0.62,
            "r": 0.056
          }
        ]
      },
      {
        "id": "ep26_d2",
        "label": "贝壳挂坠",
        "note": "【干扰项】水獭船长挂在餐椅上的普通纪念品。",
        "hint": "贝壳挂坠是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.47,
            "ry": 0.65,
            "r": 0.056
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_panda",
        "key": "char_baker",
        "name": "熊猫大厨",
        "role": "温泉旅馆主厨",
        "badgeColor": "#454A52",
        "trait": "擅长竹筒饭与热汤、腰间别着竹制调味勺",
        "isCulprit": false,
        "exoneration": "熊猫大厨的证言与其他证人完全吻合，已被物证「空心魔术蛋壳」和「彩色亮片纸屑」逻辑排除。"
      },
      {
        "id": "npc_fox",
        "key": "char_thief",
        "name": "红狐魔术师",
        "role": "街头魔术演员",
        "badgeColor": "#D45D3A",
        "trait": "擅长障眼法与丝巾魔术、袖口常藏闪光纸屑",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_parrot",
        "key": "char_apprentice",
        "name": "鹦鹉主持人",
        "role": "小镇舞台司仪",
        "badgeColor": "#D84E5A",
        "trait": "嗓门洪亮、羽毛鲜艳、总爱在后台彩排台词",
        "isCulprit": false,
        "exoneration": "鹦鹉主持人案发时段有确凿不在场证明，身上也没有「空心魔术蛋壳」或「彩色亮片纸屑」的相关痕迹。"
      },
      {
        "id": "npc_rabbit",
        "key": "char_apprentice",
        "name": "垂耳兔甜点师",
        "role": "糖果工坊主厨",
        "badgeColor": "#E88AA8",
        "trait": "擅长裱花与水果塔、随身带草莓香精小瓶",
        "isCulprit": false,
        "exoneration": "垂耳兔甜点师的证言与其他证人完全吻合，已被物证「空心魔术蛋壳」和「彩色亮片纸屑」逻辑排除。"
      },
      {
        "id": "npc_otter",
        "key": "char_baker",
        "name": "水獭船长",
        "role": "海风港口渡轮船长",
        "badgeColor": "#3C8DAD",
        "trait": "常年戴水手帽、鞋底总沾着细海沙与贝壳碎",
        "isCulprit": false,
        "exoneration": "水獭船长的时间线已由现场记录与目击者交叉核实，且与关键物证「空心魔术蛋壳」完全无关。"
      }
    ],
    "culpritId": "npc_fox",
    "culpritName": "红狐魔术师",
    "culpritKey": "char_thief",
    "deduction": {
      "question": "结合全部 5 位嫌疑人的口供与关键物证「空心魔术蛋壳」「彩色亮片纸屑」「彩排魔术清单」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep26_ded_ok",
          "text": "「空心魔术蛋壳」与「彩色亮片纸屑」直接戳穿了红狐魔术师的不在场谎言，再结合「彩排魔术清单」形成完整铁证链，真凶必是红狐魔术师！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定红狐魔术师的双重矛盾！"
        },
        {
          "id": "ep26_ded_w1",
          "text": "仅凭干扰项「调味竹勺」就能断定是熊猫大厨干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「调味竹勺」只是现场干扰项，且熊猫大厨有明确不在场证明！"
        },
        {
          "id": "ep26_ded_w2",
          "text": "因为鹦鹉主持人当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 26 话结案！下一话预告：第 27 话《画廊失窃的翡翠胸针》等待解锁！",
    "contraRounds": [
      {
        "lie": "红狐魔术师：「魔术表演要等到晚上才开始，下午我根本没进过厨房煮蛋池！」",
        "winText": "呼噜！等等！物证「空心魔术蛋壳」直接证明你在说谎：蛋壳底部有一圈极细的胶水粘合线，是红狐魔术师的道具蛋！",
        "evidences": [
          {
            "clueId": "ep26_c1",
            "label": "空心魔术蛋壳",
            "ok": true
          },
          {
            "clueId": "ep26_c2",
            "label": "彩色亮片纸屑",
            "ok": false
          },
          {
            "clueId": "ep26_c3",
            "label": "彩排魔术清单",
            "ok": false
          }
        ]
      },
      {
        "lie": "红狐魔术师：「玻璃弹珠是小孩子的玩具，我魔术师只用扑克牌和硬币！」",
        "winText": "铁证如山！「彩色亮片纸屑」彻底粉碎了你的狡辩：煮蛋篮提手上粘着魔术礼服掉落的红色亮片。",
        "evidences": [
          {
            "clueId": "ep26_c1",
            "label": "空心魔术蛋壳",
            "ok": false
          },
          {
            "clueId": "ep26_c2",
            "label": "彩色亮片纸屑",
            "ok": true
          },
          {
            "clueId": "ep26_c3",
            "label": "彩排魔术清单",
            "ok": false
          }
        ]
      },
      {
        "lie": "红狐魔术师：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「彩排魔术清单」还原了全部真相：烤炉边掉出一张「惊喜变蛋魔术」彩排流程表。",
        "evidences": [
          {
            "clueId": "ep26_c1",
            "label": "空心魔术蛋壳",
            "ok": false
          },
          {
            "clueId": "ep26_c2",
            "label": "彩色亮片纸屑",
            "ok": false
          },
          {
            "clueId": "ep26_c3",
            "label": "彩排魔术清单",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "color_stroop",
    "puzzleTitle": "彩虹文字陷阱 (Lv.3)"
  },
  {
    "id": 27,
    "season": 3,
    "difficulty": 3,
    "title": "第 27 话 · 画廊失窃的翡翠胸针",
    "shortTitle": "第 27 话 · 画廊失窃的翡翠胸",
    "location": "博物馆珠宝廊",
    "hook": "贵宾参观结束后，展柜里的翡翠胡萝卜胸针消失，现场却无人带包！",
    "mainScene": "office",
    "investigateScene": "office",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 27 话新委托来啦！地点在「博物馆珠宝廊」：贵宾参观结束后，展柜里的翡翠胡萝卜胸针消失，现场却无人带包！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 5 位：梅花鹿画家、雪貂音乐家、刺猬花艺师、乌龟古董商、怪盗 U。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep27_t1",
        "npcKey": "npc_deer",
        "spriteKey": "char_apprentice",
        "speaker": "梅花鹿画家",
        "role": "美术馆驻场画家",
        "badgeColor": "#C68B59",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「花粉指纹」的痕迹！"
      },
      {
        "id": "ep27_t2",
        "npcKey": "npc_ferret",
        "spriteKey": "char_apprentice",
        "speaker": "雪貂音乐家",
        "role": "交响乐团小提琴手",
        "badgeColor": "#7B68AE",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「博物馆珠宝廊」的事实！"
      },
      {
        "id": "ep27_t3",
        "npcKey": "npc_hedgehog",
        "spriteKey": "char_apprentice",
        "speaker": "刺猬花艺师",
        "role": "向日葵花店主",
        "badgeColor": "#599E52",
        "quote": "我双手捧着花束给展厅布置鲜花，哪有多余的手去开玻璃柜？（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep27_t4",
        "npcKey": "npc_turtle",
        "spriteKey": "char_brown",
        "speaker": "乌龟古董商",
        "role": "老街藏品收藏家",
        "badgeColor": "#5A8A68",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「博物馆珠宝廊」附近！"
      },
      {
        "id": "ep27_t5",
        "npcKey": "char_thief",
        "spriteKey": "char_thief",
        "speaker": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「花泥里的金属盒」有关的异常动静！"
      }
    ],
    "clues": [
      {
        "id": "ep27_c1",
        "label": "花泥里的金属盒",
        "note": "刚换上的花盆湿泥下埋着屏蔽安检信号的铅箔小盒！",
        "hint": "检查左侧窗台花盆。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.28,
            "ry": 0.82,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep27_c2",
        "label": "花粉指纹",
        "note": "展柜锁扣内侧留着新鲜向日葵花粉和短刺划痕。",
        "hint": "检查右侧展柜。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.42,
            "ry": 0.84,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep27_c3",
        "label": "稀有花种账单",
        "note": "花艺师急需买稀有黑玫瑰种子，桌边掉出高额预付款单。",
        "hint": "检查中央桌面。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.68,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep27_d1",
        "label": "小提琴松香盒",
        "note": "【干扰项】雪貂的木质松香盒不含金属，且全程在保安视线内。",
        "hint": "松香盒是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.22,
            "ry": 0.66,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep27_d2",
        "label": "颜料抹布",
        "note": "【干扰项】梅花鹿画家擦手用的普通棉布。",
        "hint": "抹布是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.68,
            "ry": 0.81,
            "r": 0.085
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_deer",
        "key": "char_apprentice",
        "name": "梅花鹿画家",
        "role": "美术馆驻场画家",
        "badgeColor": "#C68B59",
        "trait": "指尖常沾水彩颜料、背着木制写生画板",
        "isCulprit": false,
        "exoneration": "梅花鹿画家的时间线已由现场记录与目击者交叉核实，且与关键物证「花泥里的金属盒」完全无关。"
      },
      {
        "id": "npc_ferret",
        "key": "char_apprentice",
        "name": "雪貂音乐家",
        "role": "交响乐团小提琴手",
        "badgeColor": "#7B68AE",
        "trait": "常带松香粉与乐谱夹、听觉极其敏锐",
        "isCulprit": false,
        "exoneration": "雪貂音乐家案发时段有确凿不在场证明，身上也没有「花泥里的金属盒」或「花粉指纹」的相关痕迹。"
      },
      {
        "id": "npc_hedgehog",
        "key": "char_apprentice",
        "name": "刺猬花艺师",
        "role": "向日葵花店主",
        "badgeColor": "#599E52",
        "trait": "衣服常沾花粉与湿润泥土、熟悉各类植物花期",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_turtle",
        "key": "char_brown",
        "name": "乌龟古董商",
        "role": "老街藏品收藏家",
        "badgeColor": "#5A8A68",
        "trait": "行动稳重、随身带着绒布手套与古董放大镜",
        "isCulprit": false,
        "exoneration": "乌龟古董商的时间线已由现场记录与目击者交叉核实，且与关键物证「花泥里的金属盒」完全无关。"
      },
      {
        "id": "char_thief",
        "key": "char_thief",
        "name": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "trait": "戴礼帽穿紫披风、擅长变装与预告函、总爱炫耀技巧",
        "isCulprit": false,
        "exoneration": "怪盗 U案发时段有确凿不在场证明，身上也没有「花泥里的金属盒」或「花粉指纹」的相关痕迹。"
      }
    ],
    "culpritId": "npc_hedgehog",
    "culpritName": "刺猬花艺师",
    "culpritKey": "char_apprentice",
    "deduction": {
      "question": "结合全部 5 位嫌疑人的口供与关键物证「花泥里的金属盒」「花粉指纹」「稀有花种账单」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep27_ded_ok",
          "text": "「花泥里的金属盒」与「花粉指纹」直接戳穿了刺猬花艺师的不在场谎言，再结合「稀有花种账单」形成完整铁证链，真凶必是刺猬花艺师！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定刺猬花艺师的双重矛盾！"
        },
        {
          "id": "ep27_ded_w1",
          "text": "仅凭干扰项「小提琴松香盒」就能断定是梅花鹿画家干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「小提琴松香盒」只是现场干扰项，且梅花鹿画家有明确不在场证明！"
        },
        {
          "id": "ep27_ded_w2",
          "text": "因为雪貂音乐家当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 27 话结案！下一话预告：第 28 话《旅馆大堂的断电危机》等待解锁！",
    "contraRounds": [
      {
        "lie": "刺猬花艺师：「我双手捧着花束给展厅布置鲜花，哪有多余的手去开玻璃柜？」",
        "winText": "呼噜！等等！物证「花泥里的金属盒」直接证明你在说谎：刚换上的花盆湿泥下埋着屏蔽安检信号的铅箔小盒！",
        "evidences": [
          {
            "clueId": "ep27_c1",
            "label": "花泥里的金属盒",
            "ok": true
          },
          {
            "clueId": "ep27_c2",
            "label": "花粉指纹",
            "ok": false
          },
          {
            "clueId": "ep27_c3",
            "label": "稀有花种账单",
            "ok": false
          }
        ]
      },
      {
        "lie": "刺猬花艺师：「安检门查得那么严，我身上一点金属都没响！」",
        "winText": "铁证如山！「花粉指纹」彻底粉碎了你的狡辩：展柜锁扣内侧留着新鲜向日葵花粉和短刺划痕。",
        "evidences": [
          {
            "clueId": "ep27_c1",
            "label": "花泥里的金属盒",
            "ok": false
          },
          {
            "clueId": "ep27_c2",
            "label": "花粉指纹",
            "ok": true
          },
          {
            "clueId": "ep27_c3",
            "label": "稀有花种账单",
            "ok": false
          }
        ]
      },
      {
        "lie": "刺猬花艺师：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「稀有花种账单」还原了全部真相：花艺师急需买稀有黑玫瑰种子，桌边掉出高额预付款单。",
        "evidences": [
          {
            "clueId": "ep27_c1",
            "label": "花泥里的金属盒",
            "ok": false
          },
          {
            "clueId": "ep27_c2",
            "label": "花粉指纹",
            "ok": false
          },
          {
            "clueId": "ep27_c3",
            "label": "稀有花种账单",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "odd_category",
    "puzzleTitle": "证物分类排除 (Lv.3)"
  },
  {
    "id": 28,
    "season": 3,
    "difficulty": 3,
    "title": "第 28 话 · 旅馆大堂的断电危机",
    "shortTitle": "第 28 话 · 旅馆大堂的断电危",
    "location": "温泉旅馆前街",
    "hook": "暴风雪夜旅馆突然全馆停电，配电箱门被人从外面上了一把怪锁！",
    "mainScene": "town",
    "investigateScene": "town",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 28 话新委托来啦！地点在「温泉旅馆前街」：暴风雪夜旅馆突然全馆停电，配电箱门被人从外面上了一把怪锁！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 5 位：浣熊夜班保安、松鼠钟表匠、水獭船长、企鹅邮差、怪盗 U。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep28_t1",
        "npcKey": "npc_raccoon",
        "spriteKey": "char_police",
        "speaker": "浣熊夜班保安",
        "role": "商场与博物馆保安",
        "badgeColor": "#5D6670",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「温泉旅馆前街」的事实！"
      },
      {
        "id": "ep28_t2",
        "npcKey": "npc_squirrel",
        "spriteKey": "char_brown",
        "speaker": "松鼠钟表匠",
        "role": "老街钟表店主",
        "badgeColor": "#B86B2B",
        "quote": "暴风雪这么大，我一直在屋里烤火修怀表，一步都没出门！（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep28_t3",
        "npcKey": "npc_otter",
        "spriteKey": "char_baker",
        "speaker": "水獭船长",
        "role": "海风港口渡轮船长",
        "badgeColor": "#3C8DAD",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「温泉旅馆前街」附近！"
      },
      {
        "id": "ep28_t4",
        "npcKey": "npc_penguin",
        "spriteKey": "char_police",
        "speaker": "企鹅邮差",
        "role": "小镇快递员",
        "badgeColor": "#3B92B8",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「齿轮锁防伪标」有关的异常动静！"
      },
      {
        "id": "ep28_t5",
        "npcKey": "char_thief",
        "spriteKey": "char_thief",
        "speaker": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「新鲜雪水靴印」的痕迹！"
      }
    ],
    "clues": [
      {
        "id": "ep28_c1",
        "label": "齿轮锁防伪标",
        "note": "铁锁背面刻着「老街松鼠钟表坊特制」编号。",
        "hint": "检查右侧配电箱/邮筒旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.74,
            "ry": 0.75,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep28_c2",
        "label": "新鲜雪水靴印",
        "note": "门口走廊一直延伸到松鼠房门的湿润小脚印。",
        "hint": "检查左下角地面。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.3,
            "ry": 0.79,
            "r": 0.056
          }
        ]
      },
      {
        "id": "ep28_c3",
        "label": "剪断的备用保险丝",
        "note": "自行车篮里藏着刚拆下来的旅馆总闸保险丝。",
        "hint": "检查中央自行车旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.78,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep28_d1",
        "label": "手电筒挂绳",
        "note": "【干扰项】浣熊保安抢修电路时不小心扯断的普通挂绳。",
        "hint": "手电筒挂绳是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.2,
            "ry": 0.78,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep28_d2",
        "label": "雪地快递袋",
        "note": "【干扰项】企鹅邮差下午送完信留下的空帆布袋。",
        "hint": "快递袋是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.38,
            "ry": 0.82,
            "r": 0.056
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_raccoon",
        "key": "char_police",
        "name": "浣熊夜班保安",
        "role": "商场与博物馆保安",
        "badgeColor": "#5D6670",
        "trait": "负责夜班巡逻、手电筒不离身、爱喝热可可",
        "isCulprit": false,
        "exoneration": "浣熊夜班保安案发时段有确凿不在场证明，身上也没有「齿轮锁防伪标」或「新鲜雪水靴印」的相关痕迹。"
      },
      {
        "id": "npc_squirrel",
        "key": "char_brown",
        "name": "松鼠钟表匠",
        "role": "老街钟表店主",
        "badgeColor": "#B86B2B",
        "trait": "手指灵巧、常携带精密螺丝刀与齿轮润滑油",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_otter",
        "key": "char_baker",
        "name": "水獭船长",
        "role": "海风港口渡轮船长",
        "badgeColor": "#3C8DAD",
        "trait": "常年戴水手帽、鞋底总沾着细海沙与贝壳碎",
        "isCulprit": false,
        "exoneration": "水獭船长的时间线已由现场记录与目击者交叉核实，且与关键物证「齿轮锁防伪标」完全无关。"
      },
      {
        "id": "npc_penguin",
        "key": "char_police",
        "name": "企鹅邮差",
        "role": "小镇快递员",
        "badgeColor": "#3B92B8",
        "trait": "走起路来摇摇摆摆、记得每家每户的投递时刻",
        "isCulprit": false,
        "exoneration": "企鹅邮差案发时段有确凿不在场证明，身上也没有「齿轮锁防伪标」或「新鲜雪水靴印」的相关痕迹。"
      },
      {
        "id": "char_thief",
        "key": "char_thief",
        "name": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "trait": "戴礼帽穿紫披风、擅长变装与预告函、总爱炫耀技巧",
        "isCulprit": false,
        "exoneration": "怪盗 U的证言与其他证人完全吻合，已被物证「齿轮锁防伪标」和「新鲜雪水靴印」逻辑排除。"
      }
    ],
    "culpritId": "npc_squirrel",
    "culpritName": "松鼠钟表匠",
    "culpritKey": "char_brown",
    "deduction": {
      "question": "结合全部 5 位嫌疑人的口供与关键物证「齿轮锁防伪标」「新鲜雪水靴印」「剪断的备用保险丝」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep28_ded_ok",
          "text": "「齿轮锁防伪标」与「新鲜雪水靴印」直接戳穿了松鼠钟表匠的不在场谎言，再结合「剪断的备用保险丝」形成完整铁证链，真凶必是松鼠钟表匠！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定松鼠钟表匠的双重矛盾！"
        },
        {
          "id": "ep28_ded_w1",
          "text": "仅凭干扰项「手电筒挂绳」就能断定是浣熊夜班保安干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「手电筒挂绳」只是现场干扰项，且浣熊夜班保安有明确不在场证明！"
        },
        {
          "id": "ep28_ded_w2",
          "text": "因为水獭船长当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 28 话结案！下一话预告：第 29 话《密室里的双份藏宝图》等待解锁！",
    "contraRounds": [
      {
        "lie": "松鼠钟表匠：「暴风雪这么大，我一直在屋里烤火修怀表，一步都没出门！」",
        "winText": "呼噜！等等！物证「齿轮锁防伪标」直接证明你在说谎：铁锁背面刻着「老街松鼠钟表坊特制」编号。",
        "evidences": [
          {
            "clueId": "ep28_c1",
            "label": "齿轮锁防伪标",
            "ok": true
          },
          {
            "clueId": "ep28_c2",
            "label": "新鲜雪水靴印",
            "ok": false
          },
          {
            "clueId": "ep28_c3",
            "label": "剪断的备用保险丝",
            "ok": false
          }
        ]
      },
      {
        "lie": "松鼠钟表匠：「配电箱上的密码锁是特制齿轮锁，我可没带那种大铁锁！」",
        "winText": "铁证如山！「新鲜雪水靴印」彻底粉碎了你的狡辩：门口走廊一直延伸到松鼠房门的湿润小脚印。",
        "evidences": [
          {
            "clueId": "ep28_c1",
            "label": "齿轮锁防伪标",
            "ok": false
          },
          {
            "clueId": "ep28_c2",
            "label": "新鲜雪水靴印",
            "ok": true
          },
          {
            "clueId": "ep28_c3",
            "label": "剪断的备用保险丝",
            "ok": false
          }
        ]
      },
      {
        "lie": "松鼠钟表匠：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「剪断的备用保险丝」还原了全部真相：自行车篮里藏着刚拆下来的旅馆总闸保险丝。",
        "evidences": [
          {
            "clueId": "ep28_c1",
            "label": "齿轮锁防伪标",
            "ok": false
          },
          {
            "clueId": "ep28_c2",
            "label": "新鲜雪水靴印",
            "ok": false
          },
          {
            "clueId": "ep28_c3",
            "label": "剪断的备用保险丝",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "pair_match",
    "puzzleTitle": "侦探道具连连看 (Lv.3)"
  },
  {
    "id": 29,
    "season": 3,
    "difficulty": 3,
    "title": "第 29 话 · 密室里的双份藏宝图",
    "shortTitle": "第 29 话 · 密室里的双份藏宝",
    "location": "博物馆密室书房",
    "hook": "镇上古宅藏宝图竟然同时出现两份一模一样的，究竟谁掉包了真图？",
    "mainScene": "office",
    "investigateScene": "office",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 29 话新委托来啦！地点在「博物馆密室书房」：镇上古宅藏宝图竟然同时出现两份一模一样的，究竟谁掉包了真图？"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 5 位：猫头鹰馆长、考拉管理员、山羊老教授、梅花鹿画家、乌龟古董商。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep29_t1",
        "npcKey": "npc_owl",
        "spriteKey": "char_baker",
        "speaker": "猫头鹰馆长",
        "role": "绿叶博物馆馆长",
        "badgeColor": "#5E6B8A",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「红茶做旧水渍」和「热敏扫描仪印」里！"
      },
      {
        "id": "ep29_t2",
        "npcKey": "npc_koala",
        "spriteKey": "char_brown",
        "speaker": "考拉管理员",
        "role": "小镇图书馆馆员",
        "badgeColor": "#7D8C78",
        "quote": "我只是帮忙给古籍做防虫扫描，扫描完原件就还给馆长了！（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep29_t3",
        "npcKey": "npc_goat",
        "spriteKey": "char_brown",
        "speaker": "山羊老教授",
        "role": "天文台与历史学者",
        "badgeColor": "#8E8B7A",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「红茶做旧水渍」有关的异常动静！"
      },
      {
        "id": "ep29_t4",
        "npcKey": "npc_deer",
        "spriteKey": "char_apprentice",
        "speaker": "梅花鹿画家",
        "role": "美术馆驻场画家",
        "badgeColor": "#C68B59",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「热敏扫描仪印」的痕迹！"
      },
      {
        "id": "ep29_t5",
        "npcKey": "npc_turtle",
        "spriteKey": "char_brown",
        "speaker": "乌龟古董商",
        "role": "老街藏品收藏家",
        "badgeColor": "#5A8A68",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「博物馆密室书房」的事实！"
      }
    ],
    "clues": [
      {
        "id": "ep29_c1",
        "label": "红茶做旧水渍",
        "note": "假图边缘散发着考拉最爱喝的红茶味——是用茶水现染黄的！",
        "hint": "检查中央书桌。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.28,
            "ry": 0.82,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep29_c2",
        "label": "热敏扫描仪印",
        "note": "假图背面有图书馆高精度彩色打印机特有的微距滚轮压痕。",
        "hint": "检查右侧书柜。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.42,
            "ry": 0.84,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep29_c3",
        "label": "真图卷筒",
        "note": "考拉借书推车夹层里露出一角真正的百年桑皮纸。",
        "hint": "检查左侧文件架。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.83,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep29_d1",
        "label": "山羊教授老花镜",
        "note": "【干扰项】教授查阅资料时忘在桌上的眼镜，并无茶渍。",
        "hint": "老花镜是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.65,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep29_d2",
        "label": "颜料画笔",
        "note": "【干扰项】梅花鹿画家随身带的水彩笔，与红茶染色无关。",
        "hint": "画笔是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.68,
            "ry": 0.81,
            "r": 0.085
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_owl",
        "key": "char_baker",
        "name": "猫头鹰馆长",
        "role": "绿叶博物馆馆长",
        "badgeColor": "#5E6B8A",
        "trait": "戴圆框眼镜、对文物年代和展柜钥匙极为熟悉",
        "isCulprit": false,
        "exoneration": "猫头鹰馆长的证言与其他证人完全吻合，已被物证「红茶做旧水渍」和「热敏扫描仪印」逻辑排除。"
      },
      {
        "id": "npc_koala",
        "key": "char_brown",
        "name": "考拉管理员",
        "role": "小镇图书馆馆员",
        "badgeColor": "#7D8C78",
        "trait": "说话轻声细语、对借书卡登记时间一清二楚",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_goat",
        "key": "char_brown",
        "name": "山羊老教授",
        "role": "天文台与历史学者",
        "badgeColor": "#8E8B7A",
        "trait": "蓄着白胡子、喜欢用放大镜研究星图与古籍",
        "isCulprit": false,
        "exoneration": "山羊老教授案发时段有确凿不在场证明，身上也没有「红茶做旧水渍」或「热敏扫描仪印」的相关痕迹。"
      },
      {
        "id": "npc_deer",
        "key": "char_apprentice",
        "name": "梅花鹿画家",
        "role": "美术馆驻场画家",
        "badgeColor": "#C68B59",
        "trait": "指尖常沾水彩颜料、背着木制写生画板",
        "isCulprit": false,
        "exoneration": "梅花鹿画家的证言与其他证人完全吻合，已被物证「红茶做旧水渍」和「热敏扫描仪印」逻辑排除。"
      },
      {
        "id": "npc_turtle",
        "key": "char_brown",
        "name": "乌龟古董商",
        "role": "老街藏品收藏家",
        "badgeColor": "#5A8A68",
        "trait": "行动稳重、随身带着绒布手套与古董放大镜",
        "isCulprit": false,
        "exoneration": "乌龟古董商的时间线已由现场记录与目击者交叉核实，且与关键物证「红茶做旧水渍」完全无关。"
      }
    ],
    "culpritId": "npc_koala",
    "culpritName": "考拉管理员",
    "culpritKey": "char_brown",
    "deduction": {
      "question": "结合全部 5 位嫌疑人的口供与关键物证「红茶做旧水渍」「热敏扫描仪印」「真图卷筒」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep29_ded_ok",
          "text": "「红茶做旧水渍」与「热敏扫描仪印」直接戳穿了考拉管理员的不在场谎言，再结合「真图卷筒」形成完整铁证链，真凶必是考拉管理员！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定考拉管理员的双重矛盾！"
        },
        {
          "id": "ep29_ded_w1",
          "text": "仅凭干扰项「山羊教授老花镜」就能断定是猫头鹰馆长干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「山羊教授老花镜」只是现场干扰项，且猫头鹰馆长有明确不在场证明！"
        },
        {
          "id": "ep29_ded_w2",
          "text": "因为山羊老教授当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 29 话结案！下一话预告：第 30 话《第三季终篇·黄金皇冠大逃脱》等待解锁！",
    "contraRounds": [
      {
        "lie": "考拉管理员：「我只是帮忙给古籍做防虫扫描，扫描完原件就还给馆长了！」",
        "winText": "呼噜！等等！物证「红茶做旧水渍」直接证明你在说谎：假图边缘散发着考拉最爱喝的红茶味——是用茶水现染黄的！",
        "evidences": [
          {
            "clueId": "ep29_c1",
            "label": "红茶做旧水渍",
            "ok": true
          },
          {
            "clueId": "ep29_c2",
            "label": "热敏扫描仪印",
            "ok": false
          },
          {
            "clueId": "ep29_c3",
            "label": "真图卷筒",
            "ok": false
          }
        ]
      },
      {
        "lie": "考拉管理员：「两张纸都泛黄发旧，我一个图书管理员哪会做旧古纸？」",
        "winText": "铁证如山！「热敏扫描仪印」彻底粉碎了你的狡辩：假图背面有图书馆高精度彩色打印机特有的微距滚轮压痕。",
        "evidences": [
          {
            "clueId": "ep29_c1",
            "label": "红茶做旧水渍",
            "ok": false
          },
          {
            "clueId": "ep29_c2",
            "label": "热敏扫描仪印",
            "ok": true
          },
          {
            "clueId": "ep29_c3",
            "label": "真图卷筒",
            "ok": false
          }
        ]
      },
      {
        "lie": "考拉管理员：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「真图卷筒」还原了全部真相：考拉借书推车夹层里露出一角真正的百年桑皮纸。",
        "evidences": [
          {
            "clueId": "ep29_c1",
            "label": "红茶做旧水渍",
            "ok": false
          },
          {
            "clueId": "ep29_c2",
            "label": "热敏扫描仪印",
            "ok": false
          },
          {
            "clueId": "ep29_c3",
            "label": "真图卷筒",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "fart_timing",
    "puzzleTitle": "噗噗绝技抓拍 (Lv.3)"
  },
  {
    "id": 30,
    "season": 3,
    "difficulty": 3,
    "title": "第 30 话 · 第三季终篇·黄金皇冠大逃脱",
    "shortTitle": "第 30 话 · 第三季终篇·黄金",
    "location": "绿叶博物馆顶楼",
    "hook": "怪盗 U 再次现身博物馆！在重重警卫眼皮底下拿走了黄金皇冠！",
    "mainScene": "office",
    "investigateScene": "office",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 30 话新委托来啦！地点在「绿叶博物馆顶楼」：怪盗 U 再次现身博物馆！在重重警卫眼皮底下拿走了黄金皇冠！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 5 位：怪盗 U、猫头鹰馆长、浣熊夜班保安、红狐魔术师、狸猫道具师。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep30_t1",
        "npcKey": "char_thief",
        "spriteKey": "char_thief",
        "speaker": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "quote": "各位警官，所有出口都被汪汪警官封锁了，皇冠根本没出博物馆！（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep30_t2",
        "npcKey": "npc_owl",
        "spriteKey": "char_baker",
        "speaker": "猫头鹰馆长",
        "role": "绿叶博物馆馆长",
        "badgeColor": "#5E6B8A",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「遥控气球线扣」有关的异常动静！"
      },
      {
        "id": "ep30_t3",
        "npcKey": "npc_raccoon",
        "spriteKey": "char_police",
        "speaker": "浣熊夜班保安",
        "role": "商场与博物馆保安",
        "badgeColor": "#5D6670",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「磁性伪装披风」的痕迹！"
      },
      {
        "id": "ep30_t4",
        "npcKey": "npc_fox",
        "spriteKey": "char_thief",
        "speaker": "红狐魔术师",
        "role": "街头魔术演员",
        "badgeColor": "#D45D3A",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「绿叶博物馆顶楼」的事实！"
      },
      {
        "id": "ep30_t5",
        "npcKey": "npc_tanuki",
        "spriteKey": "char_thief",
        "speaker": "狸猫道具师",
        "role": "马戏团机关设计师",
        "badgeColor": "#8C6239",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「遥控气球线扣」和「磁性伪装披风」里！"
      }
    ],
    "clues": [
      {
        "id": "ep30_c1",
        "label": "遥控气球线扣",
        "note": "天窗通风口拴着透明氦气球牵引丝，皇冠已被升到高空飘走！",
        "hint": "检查左侧高窗。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.1,
            "ry": 0.72,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep30_c2",
        "label": "磁性伪装披风",
        "note": "怪盗 U 的礼帽内衬贴着强磁铁，刚把备用钥匙从保安腰间吸走。",
        "hint": "检查中央桌面。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.42,
            "ry": 0.84,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep30_c3",
        "label": "紫色预告卡",
        "note": "展柜底座留着「下一站：海风游乐园！」的 U 字烫金卡。",
        "hint": "检查右侧展柜。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.83,
            "ry": 0.75,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep30_d1",
        "label": "保安对讲机",
        "note": "【干扰项】信号曾被干扰 10 秒，但保安本人一直坚守大门。",
        "hint": "对讲机是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.22,
            "ry": 0.66,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep30_d2",
        "label": "道具烟雾罐",
        "note": "【干扰项】狸猫道具师白天检修舞台用的空罐。",
        "hint": "空罐是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.77,
            "ry": 0.76,
            "r": 0.085
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "char_thief",
        "key": "char_thief",
        "name": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "trait": "戴礼帽穿紫披风、擅长变装与预告函、总爱炫耀技巧",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_owl",
        "key": "char_baker",
        "name": "猫头鹰馆长",
        "role": "绿叶博物馆馆长",
        "badgeColor": "#5E6B8A",
        "trait": "戴圆框眼镜、对文物年代和展柜钥匙极为熟悉",
        "isCulprit": false,
        "exoneration": "猫头鹰馆长案发时段有确凿不在场证明，身上也没有「遥控气球线扣」或「磁性伪装披风」的相关痕迹。"
      },
      {
        "id": "npc_raccoon",
        "key": "char_police",
        "name": "浣熊夜班保安",
        "role": "商场与博物馆保安",
        "badgeColor": "#5D6670",
        "trait": "负责夜班巡逻、手电筒不离身、爱喝热可可",
        "isCulprit": false,
        "exoneration": "浣熊夜班保安的证言与其他证人完全吻合，已被物证「遥控气球线扣」和「磁性伪装披风」逻辑排除。"
      },
      {
        "id": "npc_fox",
        "key": "char_thief",
        "name": "红狐魔术师",
        "role": "街头魔术演员",
        "badgeColor": "#D45D3A",
        "trait": "擅长障眼法与丝巾魔术、袖口常藏闪光纸屑",
        "isCulprit": false,
        "exoneration": "红狐魔术师的时间线已由现场记录与目击者交叉核实，且与关键物证「遥控气球线扣」完全无关。"
      },
      {
        "id": "npc_tanuki",
        "key": "char_thief",
        "name": "狸猫道具师",
        "role": "马戏团机关设计师",
        "badgeColor": "#8C6239",
        "trait": "擅长制作假箱子、弹簧机关和舞台烟雾弹",
        "isCulprit": false,
        "exoneration": "狸猫道具师案发时段有确凿不在场证明，身上也没有「遥控气球线扣」或「磁性伪装披风」的相关痕迹。"
      }
    ],
    "culpritId": "char_thief",
    "culpritName": "怪盗 U",
    "culpritKey": "char_thief",
    "deduction": {
      "question": "结合全部 5 位嫌疑人的口供与关键物证「遥控气球线扣」「磁性伪装披风」「紫色预告卡」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep30_ded_ok",
          "text": "「遥控气球线扣」与「磁性伪装披风」直接戳穿了怪盗 U的不在场谎言，再结合「紫色预告卡」形成完整铁证链，真凶必是怪盗 U！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定怪盗 U的双重矛盾！"
        },
        {
          "id": "ep30_ded_w1",
          "text": "仅凭干扰项「保安对讲机」就能断定是猫头鹰馆长干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「保安对讲机」只是现场干扰项，且猫头鹰馆长有明确不在场证明！"
        },
        {
          "id": "ep30_ded_w2",
          "text": "因为浣熊夜班保安当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 30 话结案！下一话预告：第 31 话《摩天轮消失的幸运星》等待解锁！",
    "contraRounds": [
      {
        "lie": "怪盗 U：「各位警官，所有出口都被汪汪警官封锁了，皇冠根本没出博物馆！」",
        "winText": "呼噜！等等！物证「遥控气球线扣」直接证明你在说谎：天窗通风口拴着透明氦气球牵引丝，皇冠已被升到高空飘走！",
        "evidences": [
          {
            "clueId": "ep30_c1",
            "label": "遥控气球线扣",
            "ok": true
          },
          {
            "clueId": "ep30_c2",
            "label": "磁性伪装披风",
            "ok": false
          },
          {
            "clueId": "ep30_c3",
            "label": "紫色预告卡",
            "ok": false
          }
        ]
      },
      {
        "lie": "怪盗 U：「我身上轻飘飘的，连一件藏皇冠的厚外套都没穿！」",
        "winText": "铁证如山！「磁性伪装披风」彻底粉碎了你的狡辩：怪盗 U 的礼帽内衬贴着强磁铁，刚把备用钥匙从保安腰间吸走。",
        "evidences": [
          {
            "clueId": "ep30_c1",
            "label": "遥控气球线扣",
            "ok": false
          },
          {
            "clueId": "ep30_c2",
            "label": "磁性伪装披风",
            "ok": true
          },
          {
            "clueId": "ep30_c3",
            "label": "紫色预告卡",
            "ok": false
          }
        ]
      },
      {
        "lie": "怪盗 U：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「紫色预告卡」还原了全部真相：展柜底座留着「下一站：海风游乐园！」的 U 字烫金卡。",
        "evidences": [
          {
            "clueId": "ep30_c1",
            "label": "遥控气球线扣",
            "ok": false
          },
          {
            "clueId": "ep30_c2",
            "label": "磁性伪装披风",
            "ok": false
          },
          {
            "clueId": "ep30_c3",
            "label": "紫色预告卡",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "safe_dial",
    "puzzleTitle": "齿轮转盘校准 (Lv.3)"
  },
  {
    "id": 31,
    "season": 4,
    "difficulty": 4,
    "title": "第 31 话 · 摩天轮消失的幸运星",
    "shortTitle": "第 31 话 · 摩天轮消失的幸运",
    "location": "海风游乐园广场",
    "hook": "摩天轮 1 号座舱顶部的夜光幸运星在运行一圈后神秘失踪！",
    "mainScene": "town",
    "investigateScene": "town",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 31 话新委托来啦！地点在「海风游乐园广场」：摩天轮 1 号座舱顶部的夜光幸运星在运行一圈后神秘失踪！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 5 位：斑马检票员、鹦鹉主持人、红狐魔术师、狸猫道具师、见习助手豆豆。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep31_t1",
        "npcKey": "npc_zebra",
        "spriteKey": "char_police",
        "speaker": "斑马检票员",
        "role": "游乐园入口检票员",
        "badgeColor": "#4E5460",
        "quote": "我一直站在检票口给游客戴手环，根本没坐过摩天轮！（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep31_t2",
        "npcKey": "npc_parrot",
        "spriteKey": "char_apprentice",
        "speaker": "鹦鹉主持人",
        "role": "小镇舞台司仪",
        "badgeColor": "#D84E5A",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「黑白条纹手套」的痕迹！"
      },
      {
        "id": "ep31_t3",
        "npcKey": "npc_fox",
        "spriteKey": "char_thief",
        "speaker": "红狐魔术师",
        "role": "街头魔术演员",
        "badgeColor": "#D45D3A",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「海风游乐园广场」的事实！"
      },
      {
        "id": "ep31_t4",
        "npcKey": "npc_tanuki",
        "spriteKey": "char_thief",
        "speaker": "狸猫道具师",
        "role": "马戏团机关设计师",
        "badgeColor": "#8C6239",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「停机检修记录」和「黑白条纹手套」里！"
      },
      {
        "id": "ep31_t5",
        "npcKey": "char_apprentice",
        "spriteKey": "char_apprentice",
        "speaker": "见习助手豆豆",
        "role": "摄影小记者",
        "badgeColor": "#5CA86E",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「海风游乐园广场」附近！"
      }
    ],
    "clues": [
      {
        "id": "ep31_c1",
        "label": "停机检修记录",
        "note": "控制台显示 14:10 斑马检票员曾以「查安全带」为由暂停 1 号舱 3 分钟。",
        "hint": "检查右侧控制台/邮筒。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.74,
            "ry": 0.75,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep31_c2",
        "label": "黑白条纹手套",
        "note": "座舱顶棚螺丝旁挂着一只斑马制服配套的防滑手套。",
        "hint": "检查中央自行车旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.32,
            "ry": 0.68,
            "r": 0.056
          }
        ]
      },
      {
        "id": "ep31_c3",
        "label": "手环荧光贴",
        "note": "幸运星底座沾着游乐园 VIP 红色手环的残胶。",
        "hint": "检查左侧入口处。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.7,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep31_d1",
        "label": "游客棉花糖签",
        "note": "【干扰项】普通小朋友吃剩的木签，无关失窃。",
        "hint": "棉花糖签是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.26,
            "ry": 0.66,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep31_d2",
        "label": "鹦鹉麦克风海绵",
        "note": "【干扰项】主持人在舞台试音掉落的防风罩。",
        "hint": "海绵罩是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.38,
            "ry": 0.82,
            "r": 0.056
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_zebra",
        "key": "char_police",
        "name": "斑马检票员",
        "role": "游乐园入口检票员",
        "badgeColor": "#4E5460",
        "trait": "目光犀利、能记住每位入园游客的手环颜色",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_parrot",
        "key": "char_apprentice",
        "name": "鹦鹉主持人",
        "role": "小镇舞台司仪",
        "badgeColor": "#D84E5A",
        "trait": "嗓门洪亮、羽毛鲜艳、总爱在后台彩排台词",
        "isCulprit": false,
        "exoneration": "鹦鹉主持人的证言与其他证人完全吻合，已被物证「停机检修记录」和「黑白条纹手套」逻辑排除。"
      },
      {
        "id": "npc_fox",
        "key": "char_thief",
        "name": "红狐魔术师",
        "role": "街头魔术演员",
        "badgeColor": "#D45D3A",
        "trait": "擅长障眼法与丝巾魔术、袖口常藏闪光纸屑",
        "isCulprit": false,
        "exoneration": "红狐魔术师的时间线已由现场记录与目击者交叉核实，且与关键物证「停机检修记录」完全无关。"
      },
      {
        "id": "npc_tanuki",
        "key": "char_thief",
        "name": "狸猫道具师",
        "role": "马戏团机关设计师",
        "badgeColor": "#8C6239",
        "trait": "擅长制作假箱子、弹簧机关和舞台烟雾弹",
        "isCulprit": false,
        "exoneration": "狸猫道具师案发时段有确凿不在场证明，身上也没有「停机检修记录」或「黑白条纹手套」的相关痕迹。"
      },
      {
        "id": "char_apprentice",
        "key": "char_apprentice",
        "name": "见习助手豆豆",
        "role": "摄影小记者",
        "badgeColor": "#5CA86E",
        "trait": "背着小相机四处抓拍、偶尔粗心弄乱现场",
        "isCulprit": false,
        "exoneration": "见习助手豆豆的证言与其他证人完全吻合，已被物证「停机检修记录」和「黑白条纹手套」逻辑排除。"
      }
    ],
    "culpritId": "npc_zebra",
    "culpritName": "斑马检票员",
    "culpritKey": "char_police",
    "deduction": {
      "question": "结合全部 5 位嫌疑人的口供与关键物证「停机检修记录」「黑白条纹手套」「手环荧光贴」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep31_ded_ok",
          "text": "「停机检修记录」与「黑白条纹手套」直接戳穿了斑马检票员的不在场谎言，再结合「手环荧光贴」形成完整铁证链，真凶必是斑马检票员！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定斑马检票员的双重矛盾！"
        },
        {
          "id": "ep31_ded_w1",
          "text": "仅凭干扰项「游客棉花糖签」就能断定是鹦鹉主持人干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「游客棉花糖签」只是现场干扰项，且鹦鹉主持人有明确不在场证明！"
        },
        {
          "id": "ep31_ded_w2",
          "text": "因为红狐魔术师当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 31 话结案！下一话预告：第 32 话《海风港口失窃的指南针》等待解锁！",
    "contraRounds": [
      {
        "lie": "斑马检票员：「我一直站在检票口给游客戴手环，根本没坐过摩天轮！」",
        "winText": "呼噜！等等！物证「停机检修记录」直接证明你在说谎：控制台显示 14:10 斑马检票员曾以「查安全带」为由暂停 1 号舱 3 分钟。",
        "evidences": [
          {
            "clueId": "ep31_c1",
            "label": "停机检修记录",
            "ok": true
          },
          {
            "clueId": "ep31_c2",
            "label": "黑白条纹手套",
            "ok": false
          },
          {
            "clueId": "ep31_c3",
            "label": "手环荧光贴",
            "ok": false
          }
        ]
      },
      {
        "lie": "斑马检票员：「1 号座舱在 20 米高空，我怎么可能够得着顶部的星星？」",
        "winText": "铁证如山！「黑白条纹手套」彻底粉碎了你的狡辩：座舱顶棚螺丝旁挂着一只斑马制服配套的防滑手套。",
        "evidences": [
          {
            "clueId": "ep31_c1",
            "label": "停机检修记录",
            "ok": false
          },
          {
            "clueId": "ep31_c2",
            "label": "黑白条纹手套",
            "ok": true
          },
          {
            "clueId": "ep31_c3",
            "label": "手环荧光贴",
            "ok": false
          }
        ]
      },
      {
        "lie": "斑马检票员：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「手环荧光贴」还原了全部真相：幸运星底座沾着游乐园 VIP 红色手环的残胶。",
        "evidences": [
          {
            "clueId": "ep31_c1",
            "label": "停机检修记录",
            "ok": false
          },
          {
            "clueId": "ep31_c2",
            "label": "黑白条纹手套",
            "ok": false
          },
          {
            "clueId": "ep31_c3",
            "label": "手环荧光贴",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "maze",
    "puzzleTitle": "迷宫追捕机关 (Lv.4)"
  },
  {
    "id": 32,
    "season": 4,
    "difficulty": 4,
    "title": "第 32 话 · 海风港口失窃的指南针",
    "shortTitle": "第 32 话 · 海风港口失窃的指",
    "location": "海风港口码头",
    "hook": "水獭船长的祖传黄金指南针不见了，迷雾中渡轮无法启航！",
    "mainScene": "town",
    "investigateScene": "town",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 32 话新委托来啦！地点在「海风港口码头」：水獭船长的祖传黄金指南针不见了，迷雾中渡轮无法启航！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 5 位：水獭船长、企鹅邮差、乌龟古董商、松鼠钟表匠、浣熊夜班保安。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep32_t1",
        "npcKey": "npc_otter",
        "spriteKey": "char_baker",
        "speaker": "水獭船长",
        "role": "海风港口渡轮船长",
        "badgeColor": "#3C8DAD",
        "quote": "指南针一直挂在船长室墙上，肯定是刚才上船送货的人偷走了！（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep32_t2",
        "npcKey": "npc_penguin",
        "spriteKey": "char_police",
        "speaker": "企鹅邮差",
        "role": "小镇快递员",
        "badgeColor": "#3B92B8",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「海风港口码头」的事实！"
      },
      {
        "id": "ep32_t3",
        "npcKey": "npc_turtle",
        "spriteKey": "char_brown",
        "speaker": "乌龟古董商",
        "role": "老街藏品收藏家",
        "badgeColor": "#5A8A68",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「停航保险单」和「防水油布绳结」里！"
      },
      {
        "id": "ep32_t4",
        "npcKey": "npc_squirrel",
        "spriteKey": "char_brown",
        "speaker": "松鼠钟表匠",
        "role": "老街钟表店主",
        "badgeColor": "#B86B2B",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「海风港口码头」附近！"
      },
      {
        "id": "ep32_t5",
        "npcKey": "npc_raccoon",
        "spriteKey": "char_police",
        "speaker": "浣熊夜班保安",
        "role": "商场与博物馆保安",
        "badgeColor": "#5D6670",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「停航保险单」有关的异常动静！"
      }
    ],
    "clues": [
      {
        "id": "ep32_c1",
        "label": "停航保险单",
        "note": "船长室抽屉里藏着一份「因设备遗失停航可获高额补贴」的保单。",
        "hint": "检查左侧木箱。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.74,
            "ry": 0.75,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep32_c2",
        "label": "防水油布绳结",
        "note": "指南针被水手专用「称人结」绑在码头缆桩水下，只有船长会打这种结！",
        "hint": "检查右侧码头桩。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.3,
            "ry": 0.79,
            "r": 0.056
          }
        ]
      },
      {
        "id": "ep32_c3",
        "label": "未拆封的新导航仪",
        "note": "船舱里其实已经装好了新电子导航，指南针并非唯一导航工具。",
        "hint": "检查中央船具旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.7,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep32_d1",
        "label": "企鹅快递回执",
        "note": "【干扰项】企鹅邮差 9:00 送完信就回镇上了，有签名时间作证。",
        "hint": "快递回执是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.26,
            "ry": 0.66,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep32_d2",
        "label": "旧贝壳盒",
        "note": "【干扰项】码头游客买的小纪念品盒。",
        "hint": "贝壳盒是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.38,
            "ry": 0.82,
            "r": 0.056
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_otter",
        "key": "char_baker",
        "name": "水獭船长",
        "role": "海风港口渡轮船长",
        "badgeColor": "#3C8DAD",
        "trait": "常年戴水手帽、鞋底总沾着细海沙与贝壳碎",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_penguin",
        "key": "char_police",
        "name": "企鹅邮差",
        "role": "小镇快递员",
        "badgeColor": "#3B92B8",
        "trait": "走起路来摇摇摆摆、记得每家每户的投递时刻",
        "isCulprit": false,
        "exoneration": "企鹅邮差的时间线已由现场记录与目击者交叉核实，且与关键物证「停航保险单」完全无关。"
      },
      {
        "id": "npc_turtle",
        "key": "char_brown",
        "name": "乌龟古董商",
        "role": "老街藏品收藏家",
        "badgeColor": "#5A8A68",
        "trait": "行动稳重、随身带着绒布手套与古董放大镜",
        "isCulprit": false,
        "exoneration": "乌龟古董商案发时段有确凿不在场证明，身上也没有「停航保险单」或「防水油布绳结」的相关痕迹。"
      },
      {
        "id": "npc_squirrel",
        "key": "char_brown",
        "name": "松鼠钟表匠",
        "role": "老街钟表店主",
        "badgeColor": "#B86B2B",
        "trait": "手指灵巧、常携带精密螺丝刀与齿轮润滑油",
        "isCulprit": false,
        "exoneration": "松鼠钟表匠的证言与其他证人完全吻合，已被物证「停航保险单」和「防水油布绳结」逻辑排除。"
      },
      {
        "id": "npc_raccoon",
        "key": "char_police",
        "name": "浣熊夜班保安",
        "role": "商场与博物馆保安",
        "badgeColor": "#5D6670",
        "trait": "负责夜班巡逻、手电筒不离身、爱喝热可可",
        "isCulprit": false,
        "exoneration": "浣熊夜班保安的时间线已由现场记录与目击者交叉核实，且与关键物证「停航保险单」完全无关。"
      }
    ],
    "culpritId": "npc_otter",
    "culpritName": "水獭船长",
    "culpritKey": "char_baker",
    "deduction": {
      "question": "结合全部 5 位嫌疑人的口供与关键物证「停航保险单」「防水油布绳结」「未拆封的新导航仪」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep32_ded_ok",
          "text": "「停航保险单」与「防水油布绳结」直接戳穿了水獭船长的不在场谎言，再结合「未拆封的新导航仪」形成完整铁证链，真凶必是水獭船长！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定水獭船长的双重矛盾！"
        },
        {
          "id": "ep32_ded_w1",
          "text": "仅凭干扰项「企鹅快递回执」就能断定是企鹅邮差干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「企鹅快递回执」只是现场干扰项，且企鹅邮差有明确不在场证明！"
        },
        {
          "id": "ep32_ded_w2",
          "text": "因为乌龟古董商当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 32 话结案！下一话预告：第 33 话《旋转木马音乐盒哑火案》等待解锁！",
    "contraRounds": [
      {
        "lie": "水獭船长：「指南针一直挂在船长室墙上，肯定是刚才上船送货的人偷走了！」",
        "winText": "呼噜！等等！物证「停航保险单」直接证明你在说谎：船长室抽屉里藏着一份「因设备遗失停航可获高额补贴」的保单。",
        "evidences": [
          {
            "clueId": "ep32_c1",
            "label": "停航保险单",
            "ok": true
          },
          {
            "clueId": "ep32_c2",
            "label": "防水油布绳结",
            "ok": false
          },
          {
            "clueId": "ep32_c3",
            "label": "未拆封的新导航仪",
            "ok": false
          }
        ]
      },
      {
        "lie": "水獭船长：「没了指南针我比谁都急，怎么可能自己藏起来？」",
        "winText": "铁证如山！「防水油布绳结」彻底粉碎了你的狡辩：指南针被水手专用「称人结」绑在码头缆桩水下，只有船长会打这种结！",
        "evidences": [
          {
            "clueId": "ep32_c1",
            "label": "停航保险单",
            "ok": false
          },
          {
            "clueId": "ep32_c2",
            "label": "防水油布绳结",
            "ok": true
          },
          {
            "clueId": "ep32_c3",
            "label": "未拆封的新导航仪",
            "ok": false
          }
        ]
      },
      {
        "lie": "水獭船长：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「未拆封的新导航仪」还原了全部真相：船舱里其实已经装好了新电子导航，指南针并非唯一导航工具。",
        "evidences": [
          {
            "clueId": "ep32_c1",
            "label": "停航保险单",
            "ok": false
          },
          {
            "clueId": "ep32_c2",
            "label": "防水油布绳结",
            "ok": false
          },
          {
            "clueId": "ep32_c3",
            "label": "未拆封的新导航仪",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "spot_odd",
    "puzzleTitle": "放大镜找不同 (Lv.4)"
  },
  {
    "id": 33,
    "season": 4,
    "difficulty": 4,
    "title": "第 33 话 · 旋转木马音乐盒哑火案",
    "shortTitle": "第 33 话 · 旋转木马音乐盒哑",
    "location": "游乐园甜品亭",
    "hook": "旋转木马一启动就发出刺耳杂音，核心八音盒齿轮被塞进了异物！",
    "mainScene": "bakery_clean",
    "investigateScene": "bakery_clean",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 33 话新委托来啦！地点在「游乐园甜品亭」：旋转木马一启动就发出刺耳杂音，核心八音盒齿轮被塞进了异物！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 5 位：斑马检票员、雪貂音乐家、垂耳兔甜点师、鹦鹉主持人、柴犬体育老师。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep33_t1",
        "npcKey": "npc_zebra",
        "spriteKey": "char_police",
        "speaker": "斑马检票员",
        "role": "游乐园入口检票员",
        "badgeColor": "#4E5460",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「游乐园甜品亭」的事实！"
      },
      {
        "id": "ep33_t2",
        "npcKey": "npc_ferret",
        "spriteKey": "char_apprentice",
        "speaker": "雪貂音乐家",
        "role": "交响乐团小提琴手",
        "badgeColor": "#7B68AE",
        "quote": "我是来游乐园采风写新曲子的，怎么会去破坏这么可爱的八音盒？（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep33_t3",
        "npcKey": "npc_rabbit",
        "spriteKey": "char_apprentice",
        "speaker": "垂耳兔甜点师",
        "role": "糖果工坊主厨",
        "badgeColor": "#E88AA8",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「游乐园甜品亭」附近！"
      },
      {
        "id": "ep33_t4",
        "npcKey": "npc_parrot",
        "spriteKey": "char_apprentice",
        "speaker": "鹦鹉主持人",
        "role": "小镇舞台司仪",
        "badgeColor": "#D84E5A",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「松香粘合剂」有关的异常动静！"
      },
      {
        "id": "ep33_t5",
        "npcKey": "npc_shiba",
        "spriteKey": "char_police",
        "speaker": "柴犬体育老师",
        "role": "绿叶小学老师",
        "badgeColor": "#D48B36",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「噪声分贝记录」的痕迹！"
      }
    ],
    "clues": [
      {
        "id": "ep33_c1",
        "label": "松香粘合剂",
        "note": "齿轮缝里塞着一块揉软的白色琴用松香块，导致齿轮卡死！",
        "hint": "检查中央台面。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.28,
            "ry": 0.82,
            "r": 0.085
          },
          {
            "rx": 0.13,
            "ry": 0.9,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep33_c2",
        "label": "噪声分贝记录",
        "note": "雪貂随身本里写着：「旋转木马跑调太难听，必须让它停下来重调！」",
        "hint": "检查左侧丝带旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.42,
            "ry": 0.84,
            "r": 0.085
          },
          {
            "rx": 0.31,
            "ry": 0.68,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep33_c3",
        "label": "音乐厅门禁卡",
        "note": "机房门缝下掉着一张雪貂遗落的乐团工作证。",
        "hint": "检查右侧烤炉/机箱旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.83,
            "r": 0.085
          },
          {
            "rx": 0.64,
            "ry": 0.61,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep33_d1",
        "label": "草莓糖纸",
        "note": "【干扰项】垂耳兔甜点师试吃糖果留下的包装纸。",
        "hint": "糖纸是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.36,
            "ry": 0.62,
            "r": 0.056
          }
        ]
      },
      {
        "id": "ep33_d2",
        "label": "运动水壶",
        "note": "【干扰项】柴犬老师放在休息椅旁的普通水壶。",
        "hint": "水壶是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.47,
            "ry": 0.65,
            "r": 0.056
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_zebra",
        "key": "char_police",
        "name": "斑马检票员",
        "role": "游乐园入口检票员",
        "badgeColor": "#4E5460",
        "trait": "目光犀利、能记住每位入园游客的手环颜色",
        "isCulprit": false,
        "exoneration": "斑马检票员的时间线已由现场记录与目击者交叉核实，且与关键物证「松香粘合剂」完全无关。"
      },
      {
        "id": "npc_ferret",
        "key": "char_apprentice",
        "name": "雪貂音乐家",
        "role": "交响乐团小提琴手",
        "badgeColor": "#7B68AE",
        "trait": "常带松香粉与乐谱夹、听觉极其敏锐",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_rabbit",
        "key": "char_apprentice",
        "name": "垂耳兔甜点师",
        "role": "糖果工坊主厨",
        "badgeColor": "#E88AA8",
        "trait": "擅长裱花与水果塔、随身带草莓香精小瓶",
        "isCulprit": false,
        "exoneration": "垂耳兔甜点师的证言与其他证人完全吻合，已被物证「松香粘合剂」和「噪声分贝记录」逻辑排除。"
      },
      {
        "id": "npc_parrot",
        "key": "char_apprentice",
        "name": "鹦鹉主持人",
        "role": "小镇舞台司仪",
        "badgeColor": "#D84E5A",
        "trait": "嗓门洪亮、羽毛鲜艳、总爱在后台彩排台词",
        "isCulprit": false,
        "exoneration": "鹦鹉主持人的时间线已由现场记录与目击者交叉核实，且与关键物证「松香粘合剂」完全无关。"
      },
      {
        "id": "npc_shiba",
        "key": "char_police",
        "name": "柴犬体育老师",
        "role": "绿叶小学老师",
        "badgeColor": "#D48B36",
        "trait": "脖挂银色口哨、穿运动鞋、熟悉操场每个角落",
        "isCulprit": false,
        "exoneration": "柴犬体育老师案发时段有确凿不在场证明，身上也没有「松香粘合剂」或「噪声分贝记录」的相关痕迹。"
      }
    ],
    "culpritId": "npc_ferret",
    "culpritName": "雪貂音乐家",
    "culpritKey": "char_apprentice",
    "deduction": {
      "question": "结合全部 5 位嫌疑人的口供与关键物证「松香粘合剂」「噪声分贝记录」「音乐厅门禁卡」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep33_ded_ok",
          "text": "「松香粘合剂」与「噪声分贝记录」直接戳穿了雪貂音乐家的不在场谎言，再结合「音乐厅门禁卡」形成完整铁证链，真凶必是雪貂音乐家！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定雪貂音乐家的双重矛盾！"
        },
        {
          "id": "ep33_ded_w1",
          "text": "仅凭干扰项「草莓糖纸」就能断定是斑马检票员干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「草莓糖纸」只是现场干扰项，且斑马检票员有明确不在场证明！"
        },
        {
          "id": "ep33_ded_w2",
          "text": "因为垂耳兔甜点师当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 33 话结案！下一话预告：第 34 话《马戏团失踪的魔术白鸽》等待解锁！",
    "contraRounds": [
      {
        "lie": "雪貂音乐家：「我是来游乐园采风写新曲子的，怎么会去破坏这么可爱的八音盒？」",
        "winText": "呼噜！等等！物证「松香粘合剂」直接证明你在说谎：齿轮缝里塞着一块揉软的白色琴用松香块，导致齿轮卡死！",
        "evidences": [
          {
            "clueId": "ep33_c1",
            "label": "松香粘合剂",
            "ok": true
          },
          {
            "clueId": "ep33_c2",
            "label": "噪声分贝记录",
            "ok": false
          },
          {
            "clueId": "ep33_c3",
            "label": "音乐厅门禁卡",
            "ok": false
          }
        ]
      },
      {
        "lie": "雪貂音乐家：「我连八音盒机房的门都没靠近过，一直在甜品亭吃冰淇淋！」",
        "winText": "铁证如山！「噪声分贝记录」彻底粉碎了你的狡辩：雪貂随身本里写着：「旋转木马跑调太难听，必须让它停下来重调！」",
        "evidences": [
          {
            "clueId": "ep33_c1",
            "label": "松香粘合剂",
            "ok": false
          },
          {
            "clueId": "ep33_c2",
            "label": "噪声分贝记录",
            "ok": true
          },
          {
            "clueId": "ep33_c3",
            "label": "音乐厅门禁卡",
            "ok": false
          }
        ]
      },
      {
        "lie": "雪貂音乐家：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「音乐厅门禁卡」还原了全部真相：机房门缝下掉着一张雪貂遗落的乐团工作证。",
        "evidences": [
          {
            "clueId": "ep33_c1",
            "label": "松香粘合剂",
            "ok": false
          },
          {
            "clueId": "ep33_c2",
            "label": "噪声分贝记录",
            "ok": false
          },
          {
            "clueId": "ep33_c3",
            "label": "音乐厅门禁卡",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "shadow_match",
    "puzzleTitle": "月光黑影配对 (Lv.4)"
  },
  {
    "id": 34,
    "season": 4,
    "difficulty": 4,
    "title": "第 34 话 · 马戏团失踪的魔术白鸽",
    "shortTitle": "第 34 话 · 马戏团失踪的魔术",
    "location": "海风马戏团后台",
    "hook": "压轴魔术箱一打开竟然空空如也，明星白鸽「雪球」不见了！",
    "mainScene": "office",
    "investigateScene": "office",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 34 话新委托来啦！地点在「海风马戏团后台」：压轴魔术箱一打开竟然空空如也，明星白鸽「雪球」不见了！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 5 位：红狐魔术师、狸猫道具师、鹦鹉主持人、刺猬花艺师、见习助手豆豆。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep34_t1",
        "npcKey": "npc_fox",
        "spriteKey": "char_thief",
        "speaker": "红狐魔术师",
        "role": "街头魔术演员",
        "badgeColor": "#D45D3A",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「瓜子壳追踪链」和「模仿口哨录音」里！"
      },
      {
        "id": "ep34_t2",
        "npcKey": "npc_tanuki",
        "spriteKey": "char_thief",
        "speaker": "狸猫道具师",
        "role": "马戏团机关设计师",
        "badgeColor": "#8C6239",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「海风马戏团后台」附近！"
      },
      {
        "id": "ep34_t3",
        "npcKey": "npc_parrot",
        "spriteKey": "char_apprentice",
        "speaker": "鹦鹉主持人",
        "role": "小镇舞台司仪",
        "badgeColor": "#D84E5A",
        "quote": "我是主持人，白鸽飞走演出搞砸了对我有什么好处？（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep34_t4",
        "npcKey": "npc_hedgehog",
        "spriteKey": "char_apprentice",
        "speaker": "刺猬花艺师",
        "role": "向日葵花店主",
        "badgeColor": "#599E52",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「模仿口哨录音」的痕迹！"
      },
      {
        "id": "ep34_t5",
        "npcKey": "char_apprentice",
        "spriteKey": "char_apprentice",
        "speaker": "见习助手豆豆",
        "role": "摄影小记者",
        "badgeColor": "#5CA86E",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「海风马戏团后台」的事实！"
      }
    ],
    "clues": [
      {
        "id": "ep34_c1",
        "label": "瓜子壳追踪链",
        "note": "魔术箱到后台通风口一路撒着鹦鹉最爱嗑的葵花籽壳。",
        "hint": "检查中央桌面。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.28,
            "ry": 0.82,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep34_c2",
        "label": "模仿口哨录音",
        "note": "鹦鹉学会了红狐召唤白鸽的暗号哨声，把白鸽引去了阳台！",
        "hint": "检查左侧窗台。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.42,
            "ry": 0.84,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep34_c3",
        "label": "嫉妒日记纸",
        "note": "后台化妆镜后贴着纸条：「凭什么白鸽压轴，我才是全场焦点！」",
        "hint": "检查右侧书架。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.57,
            "ry": 0.78,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep34_d1",
        "label": "魔术双层箱",
        "note": "【干扰项】狸猫道具师设计的双层机关正常运作，暗格里并无白鸽。",
        "hint": "双层箱是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.22,
            "ry": 0.66,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep34_d2",
        "label": "鲜花花瓣",
        "note": "【干扰项】刺猬花艺师布置舞台落下的普通玫瑰瓣。",
        "hint": "花瓣是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.68,
            "ry": 0.81,
            "r": 0.085
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_fox",
        "key": "char_thief",
        "name": "红狐魔术师",
        "role": "街头魔术演员",
        "badgeColor": "#D45D3A",
        "trait": "擅长障眼法与丝巾魔术、袖口常藏闪光纸屑",
        "isCulprit": false,
        "exoneration": "红狐魔术师案发时段有确凿不在场证明，身上也没有「瓜子壳追踪链」或「模仿口哨录音」的相关痕迹。"
      },
      {
        "id": "npc_tanuki",
        "key": "char_thief",
        "name": "狸猫道具师",
        "role": "马戏团机关设计师",
        "badgeColor": "#8C6239",
        "trait": "擅长制作假箱子、弹簧机关和舞台烟雾弹",
        "isCulprit": false,
        "exoneration": "狸猫道具师的证言与其他证人完全吻合，已被物证「瓜子壳追踪链」和「模仿口哨录音」逻辑排除。"
      },
      {
        "id": "npc_parrot",
        "key": "char_apprentice",
        "name": "鹦鹉主持人",
        "role": "小镇舞台司仪",
        "badgeColor": "#D84E5A",
        "trait": "嗓门洪亮、羽毛鲜艳、总爱在后台彩排台词",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_hedgehog",
        "key": "char_apprentice",
        "name": "刺猬花艺师",
        "role": "向日葵花店主",
        "badgeColor": "#599E52",
        "trait": "衣服常沾花粉与湿润泥土、熟悉各类植物花期",
        "isCulprit": false,
        "exoneration": "刺猬花艺师案发时段有确凿不在场证明，身上也没有「瓜子壳追踪链」或「模仿口哨录音」的相关痕迹。"
      },
      {
        "id": "char_apprentice",
        "key": "char_apprentice",
        "name": "见习助手豆豆",
        "role": "摄影小记者",
        "badgeColor": "#5CA86E",
        "trait": "背着小相机四处抓拍、偶尔粗心弄乱现场",
        "isCulprit": false,
        "exoneration": "见习助手豆豆的证言与其他证人完全吻合，已被物证「瓜子壳追踪链」和「模仿口哨录音」逻辑排除。"
      }
    ],
    "culpritId": "npc_parrot",
    "culpritName": "鹦鹉主持人",
    "culpritKey": "char_apprentice",
    "deduction": {
      "question": "结合全部 5 位嫌疑人的口供与关键物证「瓜子壳追踪链」「模仿口哨录音」「嫉妒日记纸」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep34_ded_ok",
          "text": "「瓜子壳追踪链」与「模仿口哨录音」直接戳穿了鹦鹉主持人的不在场谎言，再结合「嫉妒日记纸」形成完整铁证链，真凶必是鹦鹉主持人！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定鹦鹉主持人的双重矛盾！"
        },
        {
          "id": "ep34_ded_w1",
          "text": "仅凭干扰项「魔术双层箱」就能断定是红狐魔术师干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「魔术双层箱」只是现场干扰项，且红狐魔术师有明确不在场证明！"
        },
        {
          "id": "ep34_ded_w2",
          "text": "因为狸猫道具师当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 34 话结案！下一话预告：第 35 话《海滩沙雕大赛破坏案》等待解锁！",
    "contraRounds": [
      {
        "lie": "鹦鹉主持人：「我是主持人，白鸽飞走演出搞砸了对我有什么好处？」",
        "winText": "呼噜！等等！物证「瓜子壳追踪链」直接证明你在说谎：魔术箱到后台通风口一路撒着鹦鹉最爱嗑的葵花籽壳。",
        "evidences": [
          {
            "clueId": "ep34_c1",
            "label": "瓜子壳追踪链",
            "ok": true
          },
          {
            "clueId": "ep34_c2",
            "label": "模仿口哨录音",
            "ok": false
          },
          {
            "clueId": "ep34_c3",
            "label": "嫉妒日记纸",
            "ok": false
          }
        ]
      },
      {
        "lie": "鹦鹉主持人：「我刚才一直在舞台前报幕，根本没进过动物休息间！」",
        "winText": "铁证如山！「模仿口哨录音」彻底粉碎了你的狡辩：鹦鹉学会了红狐召唤白鸽的暗号哨声，把白鸽引去了阳台！",
        "evidences": [
          {
            "clueId": "ep34_c1",
            "label": "瓜子壳追踪链",
            "ok": false
          },
          {
            "clueId": "ep34_c2",
            "label": "模仿口哨录音",
            "ok": true
          },
          {
            "clueId": "ep34_c3",
            "label": "嫉妒日记纸",
            "ok": false
          }
        ]
      },
      {
        "lie": "鹦鹉主持人：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「嫉妒日记纸」还原了全部真相：后台化妆镜后贴着纸条：「凭什么白鸽压轴，我才是全场焦点！」",
        "evidences": [
          {
            "clueId": "ep34_c1",
            "label": "瓜子壳追踪链",
            "ok": false
          },
          {
            "clueId": "ep34_c2",
            "label": "模仿口哨录音",
            "ok": false
          },
          {
            "clueId": "ep34_c3",
            "label": "嫉妒日记纸",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "count_clues",
    "puzzleTitle": "快眼数证物 (Lv.4)"
  },
  {
    "id": 35,
    "season": 4,
    "difficulty": 4,
    "title": "第 35 话 · 海滩沙雕大赛破坏案",
    "shortTitle": "第 35 话 · 海滩沙雕大赛破坏",
    "location": "海风商业街海滩口",
    "hook": "小学生们堆了一上午的巨型「呼噜宝沙雕」午休回来塌了一半！",
    "mainScene": "town",
    "investigateScene": "town",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 35 话新委托来啦！地点在「海风商业街海滩口」：小学生们堆了一上午的巨型「呼噜宝沙雕」午休回来塌了一半！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 5 位：柴犬体育老师、梅花鹿画家、水獭船长、熊猫大厨、斗牛犬老板。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep35_t1",
        "npcKey": "npc_shiba",
        "spriteKey": "char_police",
        "speaker": "柴犬体育老师",
        "role": "绿叶小学老师",
        "badgeColor": "#D48B36",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「海风商业街海滩口」附近！"
      },
      {
        "id": "ep35_t2",
        "npcKey": "npc_deer",
        "spriteKey": "char_apprentice",
        "speaker": "梅花鹿画家",
        "role": "美术馆驻场画家",
        "badgeColor": "#C68B59",
        "quote": "我是沙雕大赛特邀评委，怎么可能去弄坏参赛作品？（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep35_t3",
        "npcKey": "npc_otter",
        "spriteKey": "char_baker",
        "speaker": "水獭船长",
        "role": "海风港口渡轮船长",
        "badgeColor": "#3C8DAD",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「沙粒颜料管」的痕迹！"
      },
      {
        "id": "ep35_t4",
        "npcKey": "npc_panda",
        "spriteKey": "char_baker",
        "speaker": "熊猫大厨",
        "role": "温泉旅馆主厨",
        "badgeColor": "#454A52",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「海风商业街海滩口」的事实！"
      },
      {
        "id": "ep35_t5",
        "npcKey": "char_baker",
        "spriteKey": "char_baker",
        "speaker": "斗牛犬老板",
        "role": "胡萝卜面包屋店主",
        "badgeColor": "#C87D44",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「画板直角压痕」和「沙粒颜料管」里！"
      }
    ],
    "clues": [
      {
        "id": "ep35_c1",
        "label": "画板直角压痕",
        "note": "塌陷处并非风吹斜坡，而是被宽 40 厘米的木画板一角硬生生撞塌的！",
        "hint": "检查中央自行车旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.74,
            "ry": 0.75,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep35_c2",
        "label": "沙粒颜料管",
        "note": "沙雕碎块里埋着一只梅花鹿急忙收拾时掉落的钛白颜料管。",
        "hint": "检查左侧地面。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.3,
            "ry": 0.79,
            "r": 0.056
          }
        ]
      },
      {
        "id": "ep35_c3",
        "label": "补救水桶",
        "note": "鹿画家不小心撞坏后慌忙泼水想重塑，结果把沙雕冲得更塌了。",
        "hint": "检查右侧蓝箱旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.7,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep35_d1",
        "label": "海水潮汐线",
        "note": "【干扰项】涨潮线距离沙雕还有 15 米，海水绝不可能冲到。",
        "hint": "潮汐线是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.26,
            "ry": 0.66,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep35_d2",
        "label": "厨师帽纸折",
        "note": "【干扰项】熊猫大厨送盒饭时戴的普通纸帽。",
        "hint": "纸帽是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.38,
            "ry": 0.82,
            "r": 0.056
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_shiba",
        "key": "char_police",
        "name": "柴犬体育老师",
        "role": "绿叶小学老师",
        "badgeColor": "#D48B36",
        "trait": "脖挂银色口哨、穿运动鞋、熟悉操场每个角落",
        "isCulprit": false,
        "exoneration": "柴犬体育老师的证言与其他证人完全吻合，已被物证「画板直角压痕」和「沙粒颜料管」逻辑排除。"
      },
      {
        "id": "npc_deer",
        "key": "char_apprentice",
        "name": "梅花鹿画家",
        "role": "美术馆驻场画家",
        "badgeColor": "#C68B59",
        "trait": "指尖常沾水彩颜料、背着木制写生画板",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_otter",
        "key": "char_baker",
        "name": "水獭船长",
        "role": "海风港口渡轮船长",
        "badgeColor": "#3C8DAD",
        "trait": "常年戴水手帽、鞋底总沾着细海沙与贝壳碎",
        "isCulprit": false,
        "exoneration": "水獭船长案发时段有确凿不在场证明，身上也没有「画板直角压痕」或「沙粒颜料管」的相关痕迹。"
      },
      {
        "id": "npc_panda",
        "key": "char_baker",
        "name": "熊猫大厨",
        "role": "温泉旅馆主厨",
        "badgeColor": "#454A52",
        "trait": "擅长竹筒饭与热汤、腰间别着竹制调味勺",
        "isCulprit": false,
        "exoneration": "熊猫大厨的证言与其他证人完全吻合，已被物证「画板直角压痕」和「沙粒颜料管」逻辑排除。"
      },
      {
        "id": "char_baker",
        "key": "char_baker",
        "name": "斗牛犬老板",
        "role": "胡萝卜面包屋店主",
        "badgeColor": "#C87D44",
        "trait": "烘焙高手、围裙常沾面粉、极其珍惜招牌红薯派",
        "isCulprit": false,
        "exoneration": "斗牛犬老板的时间线已由现场记录与目击者交叉核实，且与关键物证「画板直角压痕」完全无关。"
      }
    ],
    "culpritId": "npc_deer",
    "culpritName": "梅花鹿画家",
    "culpritKey": "char_apprentice",
    "deduction": {
      "question": "结合全部 5 位嫌疑人的口供与关键物证「画板直角压痕」「沙粒颜料管」「补救水桶」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep35_ded_ok",
          "text": "「画板直角压痕」与「沙粒颜料管」直接戳穿了梅花鹿画家的不在场谎言，再结合「补救水桶」形成完整铁证链，真凶必是梅花鹿画家！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定梅花鹿画家的双重矛盾！"
        },
        {
          "id": "ep35_ded_w1",
          "text": "仅凭干扰项「海水潮汐线」就能断定是柴犬体育老师干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「海水潮汐线」只是现场干扰项，且柴犬体育老师有明确不在场证明！"
        },
        {
          "id": "ep35_ded_w2",
          "text": "因为水獭船长当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 35 话结案！下一话预告：第 36 话《水族馆夜光水母停电案》等待解锁！",
    "contraRounds": [
      {
        "lie": "梅花鹿画家：「我是沙雕大赛特邀评委，怎么可能去弄坏参赛作品？」",
        "winText": "呼噜！等等！物证「画板直角压痕」直接证明你在说谎：塌陷处并非风吹斜坡，而是被宽 40 厘米的木画板一角硬生生撞塌的！",
        "evidences": [
          {
            "clueId": "ep35_c1",
            "label": "画板直角压痕",
            "ok": true
          },
          {
            "clueId": "ep35_c2",
            "label": "沙粒颜料管",
            "ok": false
          },
          {
            "clueId": "ep35_c3",
            "label": "补救水桶",
            "ok": false
          }
        ]
      },
      {
        "lie": "梅花鹿画家：「一定是海风太大把沙雕吹塌的，现场根本没有人为痕迹！」",
        "winText": "铁证如山！「沙粒颜料管」彻底粉碎了你的狡辩：沙雕碎块里埋着一只梅花鹿急忙收拾时掉落的钛白颜料管。",
        "evidences": [
          {
            "clueId": "ep35_c1",
            "label": "画板直角压痕",
            "ok": false
          },
          {
            "clueId": "ep35_c2",
            "label": "沙粒颜料管",
            "ok": true
          },
          {
            "clueId": "ep35_c3",
            "label": "补救水桶",
            "ok": false
          }
        ]
      },
      {
        "lie": "梅花鹿画家：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「补救水桶」还原了全部真相：鹿画家不小心撞坏后慌忙泼水想重塑，结果把沙雕冲得更塌了。",
        "evidences": [
          {
            "clueId": "ep35_c1",
            "label": "画板直角压痕",
            "ok": false
          },
          {
            "clueId": "ep35_c2",
            "label": "沙粒颜料管",
            "ok": false
          },
          {
            "clueId": "ep35_c3",
            "label": "补救水桶",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "whack_thief",
    "puzzleTitle": "快手抓真凶 (Lv.4)"
  },
  {
    "id": 36,
    "season": 4,
    "difficulty": 4,
    "title": "第 36 话 · 水族馆夜光水母停电案",
    "shortTitle": "第 36 话 · 水族馆夜光水母停",
    "location": "港口水族馆展厅",
    "hook": "夜光水母池的蓝光灯突然全灭，黑暗中稀有珍珠贝被人摸走！",
    "mainScene": "office",
    "investigateScene": "office",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 36 话新委托来啦！地点在「港口水族馆展厅」：夜光水母池的蓝光灯突然全灭，黑暗中稀有珍珠贝被人摸走！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 5 位：水獭船长、乌龟古董商、浣熊夜班保安、松鼠钟表匠、怪盗 U。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep36_t1",
        "npcKey": "npc_otter",
        "spriteKey": "char_baker",
        "speaker": "水獭船长",
        "role": "海风港口渡轮船长",
        "badgeColor": "#3C8DAD",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「夜视放大镜」有关的异常动静！"
      },
      {
        "id": "ep36_t2",
        "npcKey": "npc_turtle",
        "spriteKey": "char_brown",
        "speaker": "乌龟古董商",
        "role": "老街藏品收藏家",
        "badgeColor": "#5A8A68",
        "quote": "停电时我吓得原地蹲下，摸黑我连展池在哪都找不到！（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep36_t3",
        "npcKey": "npc_raccoon",
        "spriteKey": "char_police",
        "speaker": "浣熊夜班保安",
        "role": "商场与博物馆保安",
        "badgeColor": "#5D6670",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「港口水族馆展厅」的事实！"
      },
      {
        "id": "ep36_t4",
        "npcKey": "npc_squirrel",
        "spriteKey": "char_brown",
        "speaker": "松鼠钟表匠",
        "role": "老街钟表店主",
        "badgeColor": "#B86B2B",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「夜视放大镜」和「防水密封罐」里！"
      },
      {
        "id": "ep36_t5",
        "npcKey": "char_thief",
        "spriteKey": "char_thief",
        "speaker": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「港口水族馆展厅」附近！"
      }
    ],
    "clues": [
      {
        "id": "ep36_c1",
        "label": "夜视放大镜",
        "note": "电闸旁掉着乌龟古董商特制的带微弱绿光照明放大镜。",
        "hint": "检查中央桌面。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.24,
            "ry": 0.84,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep36_c2",
        "label": "防水密封罐",
        "note": "休息区长椅下藏着一只装满海水的玻璃密封罐，内壁贴着古董店标贴。",
        "hint": "检查右侧柜底。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.44,
            "ry": 0.76,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep36_c3",
        "label": "湿袖口盐霜",
        "note": "乌龟袖口内侧留着海水风干后的白色盐渍。",
        "hint": "检查左侧窗台。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.83,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep36_d1",
        "label": "保安手电筒",
        "note": "【干扰项】浣熊保安听到警报才打开手电冲进来，有监控时间戳作证。",
        "hint": "手电筒是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.14,
            "ry": 0.72,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep36_d2",
        "label": "船长雨衣",
        "note": "【干扰项】水獭船长挂在门外的雨衣完全干燥。",
        "hint": "雨衣是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.68,
            "ry": 0.81,
            "r": 0.085
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_otter",
        "key": "char_baker",
        "name": "水獭船长",
        "role": "海风港口渡轮船长",
        "badgeColor": "#3C8DAD",
        "trait": "常年戴水手帽、鞋底总沾着细海沙与贝壳碎",
        "isCulprit": false,
        "exoneration": "水獭船长的时间线已由现场记录与目击者交叉核实，且与关键物证「夜视放大镜」完全无关。"
      },
      {
        "id": "npc_turtle",
        "key": "char_brown",
        "name": "乌龟古董商",
        "role": "老街藏品收藏家",
        "badgeColor": "#5A8A68",
        "trait": "行动稳重、随身带着绒布手套与古董放大镜",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_raccoon",
        "key": "char_police",
        "name": "浣熊夜班保安",
        "role": "商场与博物馆保安",
        "badgeColor": "#5D6670",
        "trait": "负责夜班巡逻、手电筒不离身、爱喝热可可",
        "isCulprit": false,
        "exoneration": "浣熊夜班保安的证言与其他证人完全吻合，已被物证「夜视放大镜」和「防水密封罐」逻辑排除。"
      },
      {
        "id": "npc_squirrel",
        "key": "char_brown",
        "name": "松鼠钟表匠",
        "role": "老街钟表店主",
        "badgeColor": "#B86B2B",
        "trait": "手指灵巧、常携带精密螺丝刀与齿轮润滑油",
        "isCulprit": false,
        "exoneration": "松鼠钟表匠的时间线已由现场记录与目击者交叉核实，且与关键物证「夜视放大镜」完全无关。"
      },
      {
        "id": "char_thief",
        "key": "char_thief",
        "name": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "trait": "戴礼帽穿紫披风、擅长变装与预告函、总爱炫耀技巧",
        "isCulprit": false,
        "exoneration": "怪盗 U案发时段有确凿不在场证明，身上也没有「夜视放大镜」或「防水密封罐」的相关痕迹。"
      }
    ],
    "culpritId": "npc_turtle",
    "culpritName": "乌龟古董商",
    "culpritKey": "char_brown",
    "deduction": {
      "question": "结合全部 5 位嫌疑人的口供与关键物证「夜视放大镜」「防水密封罐」「湿袖口盐霜」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep36_ded_ok",
          "text": "「夜视放大镜」与「防水密封罐」直接戳穿了乌龟古董商的不在场谎言，再结合「湿袖口盐霜」形成完整铁证链，真凶必是乌龟古董商！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定乌龟古董商的双重矛盾！"
        },
        {
          "id": "ep36_ded_w1",
          "text": "仅凭干扰项「保安手电筒」就能断定是水獭船长干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「保安手电筒」只是现场干扰项，且水獭船长有明确不在场证明！"
        },
        {
          "id": "ep36_ded_w2",
          "text": "因为浣熊夜班保安当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 36 话结案！下一话预告：第 37 话《游乐园鬼屋假鬼失窃案》等待解锁！",
    "contraRounds": [
      {
        "lie": "乌龟古董商：「停电时我吓得原地蹲下，摸黑我连展池在哪都找不到！」",
        "winText": "呼噜！等等！物证「夜视放大镜」直接证明你在说谎：电闸旁掉着乌龟古董商特制的带微弱绿光照明放大镜。",
        "evidences": [
          {
            "clueId": "ep36_c1",
            "label": "夜视放大镜",
            "ok": true
          },
          {
            "clueId": "ep36_c2",
            "label": "防水密封罐",
            "ok": false
          },
          {
            "clueId": "ep36_c3",
            "label": "湿袖口盐霜",
            "ok": false
          }
        ]
      },
      {
        "lie": "乌龟古董商：「我身上只有手帕，怎么可能把湿漉漉的珍珠贝带走？」",
        "winText": "铁证如山！「防水密封罐」彻底粉碎了你的狡辩：休息区长椅下藏着一只装满海水的玻璃密封罐，内壁贴着古董店标贴。",
        "evidences": [
          {
            "clueId": "ep36_c1",
            "label": "夜视放大镜",
            "ok": false
          },
          {
            "clueId": "ep36_c2",
            "label": "防水密封罐",
            "ok": true
          },
          {
            "clueId": "ep36_c3",
            "label": "湿袖口盐霜",
            "ok": false
          }
        ]
      },
      {
        "lie": "乌龟古董商：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「湿袖口盐霜」还原了全部真相：乌龟袖口内侧留着海水风干后的白色盐渍。",
        "evidences": [
          {
            "clueId": "ep36_c1",
            "label": "夜视放大镜",
            "ok": false
          },
          {
            "clueId": "ep36_c2",
            "label": "防水密封罐",
            "ok": false
          },
          {
            "clueId": "ep36_c3",
            "label": "湿袖口盐霜",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "memory_match",
    "puzzleTitle": "证物翻牌记忆 (Lv.4)"
  },
  {
    "id": 37,
    "season": 4,
    "difficulty": 4,
    "title": "第 37 话 · 游乐园鬼屋假鬼失窃案",
    "shortTitle": "第 37 话 · 游乐园鬼屋假鬼失",
    "location": "游乐园鬼屋道具间",
    "hook": "鬼屋入口的「会说话南瓜灯」在闭园清点时连底座一起失踪！",
    "mainScene": "bakery_clean",
    "investigateScene": "bakery_clean",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 37 话新委托来啦！地点在「游乐园鬼屋道具间」：鬼屋入口的「会说话南瓜灯」在闭园清点时连底座一起失踪！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 5 位：狸猫道具师、斑马检票员、红狐魔术师、斗牛犬老板、考拉管理员。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep37_t1",
        "npcKey": "npc_tanuki",
        "spriteKey": "char_thief",
        "speaker": "狸猫道具师",
        "role": "马戏团机关设计师",
        "badgeColor": "#8C6239",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「南瓜灯语音卡」的痕迹！"
      },
      {
        "id": "ep37_t2",
        "npcKey": "npc_zebra",
        "spriteKey": "char_police",
        "speaker": "斑马检票员",
        "role": "游乐园入口检票员",
        "badgeColor": "#4E5460",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「游乐园鬼屋道具间」的事实！"
      },
      {
        "id": "ep37_t3",
        "npcKey": "npc_fox",
        "spriteKey": "char_thief",
        "speaker": "红狐魔术师",
        "role": "街头魔术演员",
        "badgeColor": "#D45D3A",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「烤盘面粉轮印」和「南瓜灯语音卡」里！"
      },
      {
        "id": "ep37_t4",
        "npcKey": "char_baker",
        "spriteKey": "char_baker",
        "speaker": "斗牛犬老板",
        "role": "胡萝卜面包屋店主",
        "badgeColor": "#C87D44",
        "quote": "我只是送完联名南瓜派就走了，要游乐园的吓人道具干嘛？（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep37_t5",
        "npcKey": "npc_koala",
        "spriteKey": "char_brown",
        "speaker": "考拉管理员",
        "role": "小镇图书馆馆员",
        "badgeColor": "#7D8C78",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「烤盘面粉轮印」有关的异常动静！"
      }
    ],
    "clues": [
      {
        "id": "ep37_c1",
        "label": "烤盘面粉轮印",
        "note": "道具间门口的地面留着面包屋四轮推车特有的面粉车辙。",
        "hint": "检查左下角地面。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.28,
            "ry": 0.82,
            "r": 0.085
          },
          {
            "rx": 0.13,
            "ry": 0.9,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep37_c2",
        "label": "南瓜灯语音卡",
        "note": "柜台边掉着一块录着「欢迎光临胡萝卜面包屋」的新语音芯片！",
        "hint": "检查中央台面。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.42,
            "ry": 0.84,
            "r": 0.085
          },
          {
            "rx": 0.31,
            "ry": 0.68,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep37_c3",
        "label": "误拿借条",
        "note": "老板以为这是游乐园答应借给面包屋做万圣节橱窗的联名灯，忘签交接单。",
        "hint": "检查左侧丝带旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.83,
            "r": 0.085
          },
          {
            "rx": 0.64,
            "ry": 0.61,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep37_d1",
        "label": "弹簧假蜘蛛",
        "note": "【干扰项】狸猫道具师留在墙角的常规吓人道具。",
        "hint": "假蜘蛛是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.36,
            "ry": 0.62,
            "r": 0.056
          }
        ]
      },
      {
        "id": "ep37_d2",
        "label": "检票打孔屑",
        "note": "【干扰项】斑马检票员路过门口掉落的纸屑。",
        "hint": "打孔屑是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.47,
            "ry": 0.65,
            "r": 0.056
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_tanuki",
        "key": "char_thief",
        "name": "狸猫道具师",
        "role": "马戏团机关设计师",
        "badgeColor": "#8C6239",
        "trait": "擅长制作假箱子、弹簧机关和舞台烟雾弹",
        "isCulprit": false,
        "exoneration": "狸猫道具师案发时段有确凿不在场证明，身上也没有「烤盘面粉轮印」或「南瓜灯语音卡」的相关痕迹。"
      },
      {
        "id": "npc_zebra",
        "key": "char_police",
        "name": "斑马检票员",
        "role": "游乐园入口检票员",
        "badgeColor": "#4E5460",
        "trait": "目光犀利、能记住每位入园游客的手环颜色",
        "isCulprit": false,
        "exoneration": "斑马检票员的证言与其他证人完全吻合，已被物证「烤盘面粉轮印」和「南瓜灯语音卡」逻辑排除。"
      },
      {
        "id": "npc_fox",
        "key": "char_thief",
        "name": "红狐魔术师",
        "role": "街头魔术演员",
        "badgeColor": "#D45D3A",
        "trait": "擅长障眼法与丝巾魔术、袖口常藏闪光纸屑",
        "isCulprit": false,
        "exoneration": "红狐魔术师的时间线已由现场记录与目击者交叉核实，且与关键物证「烤盘面粉轮印」完全无关。"
      },
      {
        "id": "char_baker",
        "key": "char_baker",
        "name": "斗牛犬老板",
        "role": "胡萝卜面包屋店主",
        "badgeColor": "#C87D44",
        "trait": "烘焙高手、围裙常沾面粉、极其珍惜招牌红薯派",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_koala",
        "key": "char_brown",
        "name": "考拉管理员",
        "role": "小镇图书馆馆员",
        "badgeColor": "#7D8C78",
        "trait": "说话轻声细语、对借书卡登记时间一清二楚",
        "isCulprit": false,
        "exoneration": "考拉管理员的证言与其他证人完全吻合，已被物证「烤盘面粉轮印」和「南瓜灯语音卡」逻辑排除。"
      }
    ],
    "culpritId": "char_baker",
    "culpritName": "斗牛犬老板",
    "culpritKey": "char_baker",
    "deduction": {
      "question": "结合全部 5 位嫌疑人的口供与关键物证「烤盘面粉轮印」「南瓜灯语音卡」「误拿借条」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep37_ded_ok",
          "text": "「烤盘面粉轮印」与「南瓜灯语音卡」直接戳穿了斗牛犬老板的不在场谎言，再结合「误拿借条」形成完整铁证链，真凶必是斗牛犬老板！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定斗牛犬老板的双重矛盾！"
        },
        {
          "id": "ep37_ded_w1",
          "text": "仅凭干扰项「弹簧假蜘蛛」就能断定是狸猫道具师干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「弹簧假蜘蛛」只是现场干扰项，且狸猫道具师有明确不在场证明！"
        },
        {
          "id": "ep37_ded_w2",
          "text": "因为斑马检票员当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 37 话结案！下一话预告：第 38 话《港口灯塔错发的求救光》等待解锁！",
    "contraRounds": [
      {
        "lie": "斗牛犬老板：「我只是送完联名南瓜派就走了，要游乐园的吓人道具干嘛？」",
        "winText": "呼噜！等等！物证「烤盘面粉轮印」直接证明你在说谎：道具间门口的地面留着面包屋四轮推车特有的面粉车辙。",
        "evidences": [
          {
            "clueId": "ep37_c1",
            "label": "烤盘面粉轮印",
            "ok": true
          },
          {
            "clueId": "ep37_c2",
            "label": "南瓜灯语音卡",
            "ok": false
          },
          {
            "clueId": "ep37_c3",
            "label": "误拿借条",
            "ok": false
          }
        ]
      },
      {
        "lie": "斗牛犬老板：「我的送货推车早就装满空烤盘了，哪放得下大南瓜灯？」",
        "winText": "铁证如山！「南瓜灯语音卡」彻底粉碎了你的狡辩：柜台边掉着一块录着「欢迎光临胡萝卜面包屋」的新语音芯片！",
        "evidences": [
          {
            "clueId": "ep37_c1",
            "label": "烤盘面粉轮印",
            "ok": false
          },
          {
            "clueId": "ep37_c2",
            "label": "南瓜灯语音卡",
            "ok": true
          },
          {
            "clueId": "ep37_c3",
            "label": "误拿借条",
            "ok": false
          }
        ]
      },
      {
        "lie": "斗牛犬老板：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「误拿借条」还原了全部真相：老板以为这是游乐园答应借给面包屋做万圣节橱窗的联名灯，忘签交接单。",
        "evidences": [
          {
            "clueId": "ep37_c1",
            "label": "烤盘面粉轮印",
            "ok": false
          },
          {
            "clueId": "ep37_c2",
            "label": "南瓜灯语音卡",
            "ok": false
          },
          {
            "clueId": "ep37_c3",
            "label": "误拿借条",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "simon_says",
    "puzzleTitle": "警铃暗号记忆 (Lv.4)"
  },
  {
    "id": 38,
    "season": 4,
    "difficulty": 4,
    "title": "第 38 话 · 港口灯塔错发的求救光",
    "shortTitle": "第 38 话 · 港口灯塔错发的求",
    "location": "海风港口灯塔室",
    "hook": "灯塔昨晚突然闪出莫尔斯电码求救信号，害得海岸警卫队白跑一趟！",
    "mainScene": "office",
    "investigateScene": "office",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 38 话新委托来啦！地点在「海风港口灯塔室」：灯塔昨晚突然闪出莫尔斯电码求救信号，害得海岸警卫队白跑一趟！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 5 位：水獭船长、山羊老教授、企鹅邮差、柴犬体育老师、见习助手豆豆。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep38_t1",
        "npcKey": "npc_otter",
        "spriteKey": "char_baker",
        "speaker": "水獭船长",
        "role": "海风港口渡轮船长",
        "badgeColor": "#3C8DAD",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「海风港口灯塔室」的事实！"
      },
      {
        "id": "ep38_t2",
        "npcKey": "npc_goat",
        "spriteKey": "char_brown",
        "speaker": "山羊老教授",
        "role": "天文台与历史学者",
        "badgeColor": "#8E8B7A",
        "quote": "我只是在灯塔顶看流星雨，连聚光灯的开关在哪都不知道！（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep38_t3",
        "npcKey": "npc_penguin",
        "spriteKey": "char_police",
        "speaker": "企鹅邮差",
        "role": "小镇快递员",
        "badgeColor": "#3B92B8",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「海风港口灯塔室」附近！"
      },
      {
        "id": "ep38_t4",
        "npcKey": "npc_shiba",
        "spriteKey": "char_police",
        "speaker": "柴犬体育老师",
        "role": "绿叶小学老师",
        "badgeColor": "#D48B36",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「挡光纸板夹」有关的异常动静！"
      },
      {
        "id": "ep38_t5",
        "npcKey": "char_apprentice",
        "spriteKey": "char_apprentice",
        "speaker": "见习助手豆豆",
        "role": "摄影小记者",
        "badgeColor": "#5CA86E",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「电码笔记页」的痕迹！"
      }
    ],
    "clues": [
      {
        "id": "ep38_c1",
        "label": "挡光纸板夹",
        "note": "聚光灯罩前卡着一块涂黑的星图硬纸板——规律遮挡发出了求救码！",
        "hint": "检查左侧窗台。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.28,
            "ry": 0.82,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep38_c2",
        "label": "电码笔记页",
        "note": "桌角落着山羊教授给天文社学生写的「灯光信号实验」草稿。",
        "hint": "检查中央书桌。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.44,
            "ry": 0.66,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep38_c3",
        "label": "山羊胡围巾毛",
        "note": "灯塔控制杆上挂着一缕驼色羊毛围巾纤维。",
        "hint": "检查右侧书架。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.83,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep38_d1",
        "label": "渡轮航行日志",
        "note": "【干扰项】水獭船长全程在海面值班，反而是第一个收到求救光报警的人。",
        "hint": "航行日志是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.42,
            "ry": 0.84,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep38_d2",
        "label": "摄影三脚架",
        "note": "【干扰项】豆豆白天拍海鸥留下的普通支架。",
        "hint": "三脚架是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.68,
            "ry": 0.81,
            "r": 0.085
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_otter",
        "key": "char_baker",
        "name": "水獭船长",
        "role": "海风港口渡轮船长",
        "badgeColor": "#3C8DAD",
        "trait": "常年戴水手帽、鞋底总沾着细海沙与贝壳碎",
        "isCulprit": false,
        "exoneration": "水獭船长的证言与其他证人完全吻合，已被物证「挡光纸板夹」和「电码笔记页」逻辑排除。"
      },
      {
        "id": "npc_goat",
        "key": "char_brown",
        "name": "山羊老教授",
        "role": "天文台与历史学者",
        "badgeColor": "#8E8B7A",
        "trait": "蓄着白胡子、喜欢用放大镜研究星图与古籍",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_penguin",
        "key": "char_police",
        "name": "企鹅邮差",
        "role": "小镇快递员",
        "badgeColor": "#3B92B8",
        "trait": "走起路来摇摇摆摆、记得每家每户的投递时刻",
        "isCulprit": false,
        "exoneration": "企鹅邮差案发时段有确凿不在场证明，身上也没有「挡光纸板夹」或「电码笔记页」的相关痕迹。"
      },
      {
        "id": "npc_shiba",
        "key": "char_police",
        "name": "柴犬体育老师",
        "role": "绿叶小学老师",
        "badgeColor": "#D48B36",
        "trait": "脖挂银色口哨、穿运动鞋、熟悉操场每个角落",
        "isCulprit": false,
        "exoneration": "柴犬体育老师的证言与其他证人完全吻合，已被物证「挡光纸板夹」和「电码笔记页」逻辑排除。"
      },
      {
        "id": "char_apprentice",
        "key": "char_apprentice",
        "name": "见习助手豆豆",
        "role": "摄影小记者",
        "badgeColor": "#5CA86E",
        "trait": "背着小相机四处抓拍、偶尔粗心弄乱现场",
        "isCulprit": false,
        "exoneration": "见习助手豆豆的时间线已由现场记录与目击者交叉核实，且与关键物证「挡光纸板夹」完全无关。"
      }
    ],
    "culpritId": "npc_goat",
    "culpritName": "山羊老教授",
    "culpritKey": "char_brown",
    "deduction": {
      "question": "结合全部 5 位嫌疑人的口供与关键物证「挡光纸板夹」「电码笔记页」「山羊胡围巾毛」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep38_ded_ok",
          "text": "「挡光纸板夹」与「电码笔记页」直接戳穿了山羊老教授的不在场谎言，再结合「山羊胡围巾毛」形成完整铁证链，真凶必是山羊老教授！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定山羊老教授的双重矛盾！"
        },
        {
          "id": "ep38_ded_w1",
          "text": "仅凭干扰项「渡轮航行日志」就能断定是水獭船长干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「渡轮航行日志」只是现场干扰项，且水獭船长有明确不在场证明！"
        },
        {
          "id": "ep38_ded_w2",
          "text": "因为企鹅邮差当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 38 话结案！下一话预告：第 39 话《甜品邮轮的融化冰雕》等待解锁！",
    "contraRounds": [
      {
        "lie": "山羊老教授：「我只是在灯塔顶看流星雨，连聚光灯的开关在哪都不知道！」",
        "winText": "呼噜！等等！物证「挡光纸板夹」直接证明你在说谎：聚光灯罩前卡着一块涂黑的星图硬纸板——规律遮挡发出了求救码！",
        "evidences": [
          {
            "clueId": "ep38_c1",
            "label": "挡光纸板夹",
            "ok": true
          },
          {
            "clueId": "ep38_c2",
            "label": "电码笔记页",
            "ok": false
          },
          {
            "clueId": "ep38_c3",
            "label": "山羊胡围巾毛",
            "ok": false
          }
        ]
      },
      {
        "lie": "山羊老教授：「那一定是灯塔电路接触不良自己闪的，哪是什么电码？」",
        "winText": "铁证如山！「电码笔记页」彻底粉碎了你的狡辩：桌角落着山羊教授给天文社学生写的「灯光信号实验」草稿。",
        "evidences": [
          {
            "clueId": "ep38_c1",
            "label": "挡光纸板夹",
            "ok": false
          },
          {
            "clueId": "ep38_c2",
            "label": "电码笔记页",
            "ok": true
          },
          {
            "clueId": "ep38_c3",
            "label": "山羊胡围巾毛",
            "ok": false
          }
        ]
      },
      {
        "lie": "山羊老教授：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「山羊胡围巾毛」还原了全部真相：灯塔控制杆上挂着一缕驼色羊毛围巾纤维。",
        "evidences": [
          {
            "clueId": "ep38_c1",
            "label": "挡光纸板夹",
            "ok": false
          },
          {
            "clueId": "ep38_c2",
            "label": "电码笔记页",
            "ok": false
          },
          {
            "clueId": "ep38_c3",
            "label": "山羊胡围巾毛",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "flash_grid",
    "puzzleTitle": "深夜脚印闪现 (Lv.4)"
  },
  {
    "id": 39,
    "season": 4,
    "difficulty": 4,
    "title": "第 39 话 · 甜品邮轮的融化冰雕",
    "shortTitle": "第 39 话 · 甜品邮轮的融化冰",
    "location": "海风邮轮餐厅",
    "hook": "宴会厅冷气明明开着 16 度，主桌上的天鹅冰雕却在半小时内化成了水！",
    "mainScene": "bakery_clean",
    "investigateScene": "bakery_clean",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 39 话新委托来啦！地点在「海风邮轮餐厅」：宴会厅冷气明明开着 16 度，主桌上的天鹅冰雕却在半小时内化成了水！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 5 位：垂耳兔甜点师、熊猫大厨、刺猬花艺师、松鼠钟表匠、鹦鹉主持人。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep39_t1",
        "npcKey": "npc_rabbit",
        "spriteKey": "char_apprentice",
        "speaker": "垂耳兔甜点师",
        "role": "糖果工坊主厨",
        "badgeColor": "#E88AA8",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「暗改的暖风片」和「钟表螺丝刀痕」里！"
      },
      {
        "id": "ep39_t2",
        "npcKey": "npc_panda",
        "spriteKey": "char_baker",
        "speaker": "熊猫大厨",
        "role": "温泉旅馆主厨",
        "badgeColor": "#454A52",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「海风邮轮餐厅」附近！"
      },
      {
        "id": "ep39_t3",
        "npcKey": "npc_hedgehog",
        "spriteKey": "char_apprentice",
        "speaker": "刺猬花艺师",
        "role": "向日葵花店主",
        "badgeColor": "#599E52",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「暗改的暖风片」有关的异常动静！"
      },
      {
        "id": "ep39_t4",
        "npcKey": "npc_squirrel",
        "spriteKey": "char_brown",
        "speaker": "松鼠钟表匠",
        "role": "老街钟表店主",
        "badgeColor": "#B86B2B",
        "quote": "我只是来修餐厅墙上的航海大挂钟，离冰雕主桌远着呢！（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep39_t5",
        "npcKey": "npc_parrot",
        "spriteKey": "char_apprentice",
        "speaker": "鹦鹉主持人",
        "role": "小镇舞台司仪",
        "badgeColor": "#D84E5A",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「海风邮轮餐厅」的事实！"
      }
    ],
    "clues": [
      {
        "id": "ep39_c1",
        "label": "暗改的暖风片",
        "note": "冰雕正上方的出风口被人拧转了金属导流片，直吹厨房排出的热风！",
        "hint": "检查右侧烤炉上方。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.28,
            "ry": 0.82,
            "r": 0.085
          },
          {
            "rx": 0.13,
            "ry": 0.9,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep39_c2",
        "label": "钟表螺丝刀痕",
        "note": "出风口螺丝槽留着 3 毫米精密一字刀的新鲜亮痕。",
        "hint": "检查中央台面。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.34,
            "ry": 0.68,
            "r": 0.085
          },
          {
            "rx": 0.31,
            "ry": 0.68,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep39_c3",
        "label": "温控表改线",
        "note": "墙角温控盒被松鼠钟表匠误接成「除湿加热」模式却忘了复原！",
        "hint": "检查左侧柜台。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.42,
            "ry": 0.84,
            "r": 0.085
          },
          {
            "rx": 0.64,
            "ry": 0.61,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep39_d1",
        "label": "热汤保温壶",
        "note": "【干扰项】熊猫大厨的汤壶盖得严严实实，热量并未外泄。",
        "hint": "保温壶是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.76,
            "ry": 0.74,
            "r": 0.056
          }
        ]
      },
      {
        "id": "ep39_d2",
        "label": "干冰装饰杯",
        "note": "【干扰项】垂耳兔甜点师用的普通舞台干冰，反而会降温。",
        "hint": "干冰杯是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.47,
            "ry": 0.65,
            "r": 0.056
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_rabbit",
        "key": "char_apprentice",
        "name": "垂耳兔甜点师",
        "role": "糖果工坊主厨",
        "badgeColor": "#E88AA8",
        "trait": "擅长裱花与水果塔、随身带草莓香精小瓶",
        "isCulprit": false,
        "exoneration": "垂耳兔甜点师的时间线已由现场记录与目击者交叉核实，且与关键物证「暗改的暖风片」完全无关。"
      },
      {
        "id": "npc_panda",
        "key": "char_baker",
        "name": "熊猫大厨",
        "role": "温泉旅馆主厨",
        "badgeColor": "#454A52",
        "trait": "擅长竹筒饭与热汤、腰间别着竹制调味勺",
        "isCulprit": false,
        "exoneration": "熊猫大厨案发时段有确凿不在场证明，身上也没有「暗改的暖风片」或「钟表螺丝刀痕」的相关痕迹。"
      },
      {
        "id": "npc_hedgehog",
        "key": "char_apprentice",
        "name": "刺猬花艺师",
        "role": "向日葵花店主",
        "badgeColor": "#599E52",
        "trait": "衣服常沾花粉与湿润泥土、熟悉各类植物花期",
        "isCulprit": false,
        "exoneration": "刺猬花艺师的证言与其他证人完全吻合，已被物证「暗改的暖风片」和「钟表螺丝刀痕」逻辑排除。"
      },
      {
        "id": "npc_squirrel",
        "key": "char_brown",
        "name": "松鼠钟表匠",
        "role": "老街钟表店主",
        "badgeColor": "#B86B2B",
        "trait": "手指灵巧、常携带精密螺丝刀与齿轮润滑油",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_parrot",
        "key": "char_apprentice",
        "name": "鹦鹉主持人",
        "role": "小镇舞台司仪",
        "badgeColor": "#D84E5A",
        "trait": "嗓门洪亮、羽毛鲜艳、总爱在后台彩排台词",
        "isCulprit": false,
        "exoneration": "鹦鹉主持人案发时段有确凿不在场证明，身上也没有「暗改的暖风片」或「钟表螺丝刀痕」的相关痕迹。"
      }
    ],
    "culpritId": "npc_squirrel",
    "culpritName": "松鼠钟表匠",
    "culpritKey": "char_brown",
    "deduction": {
      "question": "结合全部 5 位嫌疑人的口供与关键物证「暗改的暖风片」「钟表螺丝刀痕」「温控表改线」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep39_ded_ok",
          "text": "「暗改的暖风片」与「钟表螺丝刀痕」直接戳穿了松鼠钟表匠的不在场谎言，再结合「温控表改线」形成完整铁证链，真凶必是松鼠钟表匠！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定松鼠钟表匠的双重矛盾！"
        },
        {
          "id": "ep39_ded_w1",
          "text": "仅凭干扰项「热汤保温壶」就能断定是垂耳兔甜点师干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「热汤保温壶」只是现场干扰项，且垂耳兔甜点师有明确不在场证明！"
        },
        {
          "id": "ep39_ded_w2",
          "text": "因为熊猫大厨当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 39 话结案！下一话预告：第 40 话《第四季终篇·游乐园烟花大劫案》等待解锁！",
    "contraRounds": [
      {
        "lie": "松鼠钟表匠：「我只是来修餐厅墙上的航海大挂钟，离冰雕主桌远着呢！」",
        "winText": "呼噜！等等！物证「暗改的暖风片」直接证明你在说谎：冰雕正上方的出风口被人拧转了金属导流片，直吹厨房排出的热风！",
        "evidences": [
          {
            "clueId": "ep39_c1",
            "label": "暗改的暖风片",
            "ok": true
          },
          {
            "clueId": "ep39_c2",
            "label": "钟表螺丝刀痕",
            "ok": false
          },
          {
            "clueId": "ep39_c3",
            "label": "温控表改线",
            "ok": false
          }
        ]
      },
      {
        "lie": "松鼠钟表匠：「空调一直在吹冷风，我怎么可能让冰雕融化？」",
        "winText": "铁证如山！「钟表螺丝刀痕」彻底粉碎了你的狡辩：出风口螺丝槽留着 3 毫米精密一字刀的新鲜亮痕。",
        "evidences": [
          {
            "clueId": "ep39_c1",
            "label": "暗改的暖风片",
            "ok": false
          },
          {
            "clueId": "ep39_c2",
            "label": "钟表螺丝刀痕",
            "ok": true
          },
          {
            "clueId": "ep39_c3",
            "label": "温控表改线",
            "ok": false
          }
        ]
      },
      {
        "lie": "松鼠钟表匠：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「温控表改线」还原了全部真相：墙角温控盒被松鼠钟表匠误接成「除湿加热」模式却忘了复原！",
        "evidences": [
          {
            "clueId": "ep39_c1",
            "label": "暗改的暖风片",
            "ok": false
          },
          {
            "clueId": "ep39_c2",
            "label": "钟表螺丝刀痕",
            "ok": false
          },
          {
            "clueId": "ep39_c3",
            "label": "温控表改线",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "missing_item",
    "puzzleTitle": "失窃证物记忆 (Lv.4)"
  },
  {
    "id": 40,
    "season": 4,
    "difficulty": 4,
    "title": "第 40 话 · 第四季终篇·游乐园烟花大劫案",
    "shortTitle": "第 40 话 · 第四季终篇·游乐",
    "location": "海风游乐园主街",
    "hook": "烟花绽放的 60 秒里，游乐园庆典金盾在众目睽睽下被调包成纸板！",
    "mainScene": "town",
    "investigateScene": "town",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 40 话新委托来啦！地点在「海风游乐园主街」：烟花绽放的 60 秒里，游乐园庆典金盾在众目睽睽下被调包成纸板！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 5 位：怪盗 U、斑马检票员、红狐魔术师、狸猫道具师、水獭船长。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep40_t1",
        "npcKey": "char_thief",
        "spriteKey": "char_thief",
        "speaker": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "quote": "烟花放的时候全园灯光大亮，我一直站在喷泉边鼓掌，大家都看着我呢！（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep40_t2",
        "npcKey": "npc_zebra",
        "spriteKey": "char_police",
        "speaker": "斑马检票员",
        "role": "游乐园入口检票员",
        "badgeColor": "#4E5460",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「替身假人衣架」有关的异常动静！"
      },
      {
        "id": "ep40_t3",
        "npcKey": "npc_fox",
        "spriteKey": "char_thief",
        "speaker": "红狐魔术师",
        "role": "街头魔术演员",
        "badgeColor": "#D45D3A",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「滑轮钢丝轨道」的痕迹！"
      },
      {
        "id": "ep40_t4",
        "npcKey": "npc_tanuki",
        "spriteKey": "char_thief",
        "speaker": "狸猫道具师",
        "role": "马戏团机关设计师",
        "badgeColor": "#8C6239",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「海风游乐园主街」的事实！"
      },
      {
        "id": "ep40_t5",
        "npcKey": "npc_otter",
        "spriteKey": "char_baker",
        "speaker": "水獭船长",
        "role": "海风港口渡轮船长",
        "badgeColor": "#3C8DAD",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「替身假人衣架」和「滑轮钢丝轨道」里！"
      }
    ],
    "clues": [
      {
        "id": "ep40_c1",
        "label": "替身假人衣架",
        "note": "喷泉边鼓掌的「怪盗 U」其实是挂在气动支架上的充气假人！",
        "hint": "检查中央自行车旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.74,
            "ry": 0.75,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep40_c2",
        "label": "滑轮钢丝轨道",
        "note": "庆典台上方拉着一根暗黑色滑轮钢丝，借重力 10 秒就把金盾滑向港口！",
        "hint": "检查右侧蓝箱上方。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.3,
            "ry": 0.79,
            "r": 0.056
          }
        ]
      },
      {
        "id": "ep40_c3",
        "label": "紫色预告卡",
        "note": "假纸板盾背面写着：「下一站，彩虹号特快列车！」",
        "hint": "检查左侧店铺旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.7,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep40_d1",
        "label": "烟花发射纸筒",
        "note": "【干扰项】游乐园官方燃放的普通烟花空筒。",
        "hint": "烟花筒是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.26,
            "ry": 0.72,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep40_d2",
        "label": "检票员对讲机",
        "note": "【干扰项】斑马检票员全程在出口维持秩序。",
        "hint": "对讲机是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.42,
            "ry": 0.72,
            "r": 0.056
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "char_thief",
        "key": "char_thief",
        "name": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "trait": "戴礼帽穿紫披风、擅长变装与预告函、总爱炫耀技巧",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_zebra",
        "key": "char_police",
        "name": "斑马检票员",
        "role": "游乐园入口检票员",
        "badgeColor": "#4E5460",
        "trait": "目光犀利、能记住每位入园游客的手环颜色",
        "isCulprit": false,
        "exoneration": "斑马检票员的证言与其他证人完全吻合，已被物证「替身假人衣架」和「滑轮钢丝轨道」逻辑排除。"
      },
      {
        "id": "npc_fox",
        "key": "char_thief",
        "name": "红狐魔术师",
        "role": "街头魔术演员",
        "badgeColor": "#D45D3A",
        "trait": "擅长障眼法与丝巾魔术、袖口常藏闪光纸屑",
        "isCulprit": false,
        "exoneration": "红狐魔术师的时间线已由现场记录与目击者交叉核实，且与关键物证「替身假人衣架」完全无关。"
      },
      {
        "id": "npc_tanuki",
        "key": "char_thief",
        "name": "狸猫道具师",
        "role": "马戏团机关设计师",
        "badgeColor": "#8C6239",
        "trait": "擅长制作假箱子、弹簧机关和舞台烟雾弹",
        "isCulprit": false,
        "exoneration": "狸猫道具师案发时段有确凿不在场证明，身上也没有「替身假人衣架」或「滑轮钢丝轨道」的相关痕迹。"
      },
      {
        "id": "npc_otter",
        "key": "char_baker",
        "name": "水獭船长",
        "role": "海风港口渡轮船长",
        "badgeColor": "#3C8DAD",
        "trait": "常年戴水手帽、鞋底总沾着细海沙与贝壳碎",
        "isCulprit": false,
        "exoneration": "水獭船长的证言与其他证人完全吻合，已被物证「替身假人衣架」和「滑轮钢丝轨道」逻辑排除。"
      }
    ],
    "culpritId": "char_thief",
    "culpritName": "怪盗 U",
    "culpritKey": "char_thief",
    "deduction": {
      "question": "结合全部 5 位嫌疑人的口供与关键物证「替身假人衣架」「滑轮钢丝轨道」「紫色预告卡」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep40_ded_ok",
          "text": "「替身假人衣架」与「滑轮钢丝轨道」直接戳穿了怪盗 U的不在场谎言，再结合「紫色预告卡」形成完整铁证链，真凶必是怪盗 U！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定怪盗 U的双重矛盾！"
        },
        {
          "id": "ep40_ded_w1",
          "text": "仅凭干扰项「烟花发射纸筒」就能断定是斑马检票员干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「烟花发射纸筒」只是现场干扰项，且斑马检票员有明确不在场证明！"
        },
        {
          "id": "ep40_ded_w2",
          "text": "因为红狐魔术师当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 40 话结案！下一话预告：第 41 话《彩虹特快餐车失窃案》等待解锁！",
    "contraRounds": [
      {
        "lie": "怪盗 U：「烟花放的时候全园灯光大亮，我一直站在喷泉边鼓掌，大家都看着我呢！」",
        "winText": "呼噜！等等！物证「替身假人衣架」直接证明你在说谎：喷泉边鼓掌的「怪盗 U」其实是挂在气动支架上的充气假人！",
        "evidences": [
          {
            "clueId": "ep40_c1",
            "label": "替身假人衣架",
            "ok": true
          },
          {
            "clueId": "ep40_c2",
            "label": "滑轮钢丝轨道",
            "ok": false
          },
          {
            "clueId": "ep40_c3",
            "label": "紫色预告卡",
            "ok": false
          }
        ]
      },
      {
        "lie": "怪盗 U：「金盾足足有 10 公斤重，我一只手怎么可能提得动？」",
        "winText": "铁证如山！「滑轮钢丝轨道」彻底粉碎了你的狡辩：庆典台上方拉着一根暗黑色滑轮钢丝，借重力 10 秒就把金盾滑向港口！",
        "evidences": [
          {
            "clueId": "ep40_c1",
            "label": "替身假人衣架",
            "ok": false
          },
          {
            "clueId": "ep40_c2",
            "label": "滑轮钢丝轨道",
            "ok": true
          },
          {
            "clueId": "ep40_c3",
            "label": "紫色预告卡",
            "ok": false
          }
        ]
      },
      {
        "lie": "怪盗 U：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「紫色预告卡」还原了全部真相：假纸板盾背面写着：「下一站，彩虹号特快列车！」",
        "evidences": [
          {
            "clueId": "ep40_c1",
            "label": "替身假人衣架",
            "ok": false
          },
          {
            "clueId": "ep40_c2",
            "label": "滑轮钢丝轨道",
            "ok": false
          },
          {
            "clueId": "ep40_c3",
            "label": "紫色预告卡",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "order_recall",
    "puzzleTitle": "证物顺序回放 (Lv.4)"
  },
  {
    "id": 41,
    "season": 5,
    "difficulty": 5,
    "title": "第 41 话 · 彩虹特快餐车失窃案",
    "shortTitle": "第 41 话 · 彩虹特快餐车失窃",
    "location": "彩虹号特快餐车",
    "hook": "列车穿过隧道熄灯 20 秒，餐车保险盒里的全车票款不翼而飞！",
    "mainScene": "bakery_clean",
    "investigateScene": "bakery_clean",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 41 话新委托来啦！地点在「彩虹号特快餐车」：列车穿过隧道熄灯 20 秒，餐车保险盒里的全车票款不翼而飞！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 5 位：河马列车长、熊猫大厨、雪貂音乐家、乌龟古董商、怪盗 U。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep41_t1",
        "npcKey": "npc_hippo",
        "spriteKey": "char_baker",
        "speaker": "河马列车长",
        "role": "彩虹号列车长",
        "badgeColor": "#64829C",
        "quote": "进隧道时我在车头驾驶室和司机核对时刻表，根本不在餐车！（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep41_t2",
        "npcKey": "npc_panda",
        "spriteKey": "char_baker",
        "speaker": "熊猫大厨",
        "role": "温泉旅馆主厨",
        "badgeColor": "#454A52",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「提前 3 分钟的记录」的痕迹！"
      },
      {
        "id": "ep41_t3",
        "npcKey": "npc_ferret",
        "spriteKey": "char_apprentice",
        "speaker": "雪貂音乐家",
        "role": "交响乐团小提琴手",
        "badgeColor": "#7B68AE",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「彩虹号特快餐车」的事实！"
      },
      {
        "id": "ep41_t4",
        "npcKey": "npc_turtle",
        "spriteKey": "char_brown",
        "speaker": "乌龟古董商",
        "role": "老街藏品收藏家",
        "badgeColor": "#5A8A68",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「黄铜怀表链扣」和「提前 3 分钟的记录」里！"
      },
      {
        "id": "ep41_t5",
        "npcKey": "char_thief",
        "spriteKey": "char_thief",
        "speaker": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「彩虹号特快餐车」附近！"
      }
    ],
    "clues": [
      {
        "id": "ep41_c1",
        "label": "黄铜怀表链扣",
        "note": "保险盒夹缝里卡着河马列车长怀表上扯断的一节黄铜链。",
        "hint": "检查中央台面。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.24,
            "ry": 0.66,
            "r": 0.085
          },
          {
            "rx": 0.24,
            "ry": 0.66,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep41_c2",
        "label": "提前 3 分钟的记录",
        "note": "驾驶室通话日志显示列车长在进隧道前 3 分钟就已经离开去餐车了！",
        "hint": "检查左侧柜台。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.42,
            "ry": 0.84,
            "r": 0.085
          },
          {
            "rx": 0.31,
            "ry": 0.68,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep41_c3",
        "label": "备用万能检票钥匙",
        "note": "餐车烤炉后藏着挂有河马姓名牌的紧急维修钥匙。",
        "hint": "检查右侧烤炉旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.83,
            "r": 0.085
          },
          {
            "rx": 0.64,
            "ry": 0.61,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep41_d1",
        "label": "小提琴谱纸",
        "note": "【干扰项】雪貂在餐车吃下午茶留下的乐谱，没有墨渍或指纹。",
        "hint": "乐谱纸是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.36,
            "ry": 0.62,
            "r": 0.056
          }
        ]
      },
      {
        "id": "ep41_d2",
        "label": "竹筷包装袋",
        "note": "【干扰项】熊猫大厨分发盒饭留下的普通纸袋。",
        "hint": "筷子袋是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.47,
            "ry": 0.65,
            "r": 0.056
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_hippo",
        "key": "char_baker",
        "name": "河马列车长",
        "role": "彩虹号列车长",
        "badgeColor": "#64829C",
        "trait": "守时严谨、口袋里挂着黄铜怀表与检票钳",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_panda",
        "key": "char_baker",
        "name": "熊猫大厨",
        "role": "温泉旅馆主厨",
        "badgeColor": "#454A52",
        "trait": "擅长竹筒饭与热汤、腰间别着竹制调味勺",
        "isCulprit": false,
        "exoneration": "熊猫大厨的时间线已由现场记录与目击者交叉核实，且与关键物证「黄铜怀表链扣」完全无关。"
      },
      {
        "id": "npc_ferret",
        "key": "char_apprentice",
        "name": "雪貂音乐家",
        "role": "交响乐团小提琴手",
        "badgeColor": "#7B68AE",
        "trait": "常带松香粉与乐谱夹、听觉极其敏锐",
        "isCulprit": false,
        "exoneration": "雪貂音乐家案发时段有确凿不在场证明，身上也没有「黄铜怀表链扣」或「提前 3 分钟的记录」的相关痕迹。"
      },
      {
        "id": "npc_turtle",
        "key": "char_brown",
        "name": "乌龟古董商",
        "role": "老街藏品收藏家",
        "badgeColor": "#5A8A68",
        "trait": "行动稳重、随身带着绒布手套与古董放大镜",
        "isCulprit": false,
        "exoneration": "乌龟古董商的证言与其他证人完全吻合，已被物证「黄铜怀表链扣」和「提前 3 分钟的记录」逻辑排除。"
      },
      {
        "id": "char_thief",
        "key": "char_thief",
        "name": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "trait": "戴礼帽穿紫披风、擅长变装与预告函、总爱炫耀技巧",
        "isCulprit": false,
        "exoneration": "怪盗 U的时间线已由现场记录与目击者交叉核实，且与关键物证「黄铜怀表链扣」完全无关。"
      }
    ],
    "culpritId": "npc_hippo",
    "culpritName": "河马列车长",
    "culpritKey": "char_baker",
    "deduction": {
      "question": "结合全部 5 位嫌疑人的口供与关键物证「黄铜怀表链扣」「提前 3 分钟的记录」「备用万能检票钥匙」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep41_ded_ok",
          "text": "「黄铜怀表链扣」与「提前 3 分钟的记录」直接戳穿了河马列车长的不在场谎言，再结合「备用万能检票钥匙」形成完整铁证链，真凶必是河马列车长！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定河马列车长的双重矛盾！"
        },
        {
          "id": "ep41_ded_w1",
          "text": "仅凭干扰项「小提琴谱纸」就能断定是熊猫大厨干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「小提琴谱纸」只是现场干扰项，且熊猫大厨有明确不在场证明！"
        },
        {
          "id": "ep41_ded_w2",
          "text": "因为雪貂音乐家当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 41 话结案！下一话预告：第 42 话《天文台消失的陨石标本》等待解锁！",
    "contraRounds": [
      {
        "lie": "河马列车长：「进隧道时我在车头驾驶室和司机核对时刻表，根本不在餐车！」",
        "winText": "呼噜！等等！物证「黄铜怀表链扣」直接证明你在说谎：保险盒夹缝里卡着河马列车长怀表上扯断的一节黄铜链。",
        "evidences": [
          {
            "clueId": "ep41_c1",
            "label": "黄铜怀表链扣",
            "ok": true
          },
          {
            "clueId": "ep41_c2",
            "label": "提前 3 分钟的记录",
            "ok": false
          },
          {
            "clueId": "ep41_c3",
            "label": "备用万能检票钥匙",
            "ok": false
          }
        ]
      },
      {
        "lie": "河马列车长：「保险盒需要双人密码，我一个人哪打得开？」",
        "winText": "铁证如山！「提前 3 分钟的记录」彻底粉碎了你的狡辩：驾驶室通话日志显示列车长在进隧道前 3 分钟就已经离开去餐车了！",
        "evidences": [
          {
            "clueId": "ep41_c1",
            "label": "黄铜怀表链扣",
            "ok": false
          },
          {
            "clueId": "ep41_c2",
            "label": "提前 3 分钟的记录",
            "ok": true
          },
          {
            "clueId": "ep41_c3",
            "label": "备用万能检票钥匙",
            "ok": false
          }
        ]
      },
      {
        "lie": "河马列车长：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「备用万能检票钥匙」还原了全部真相：餐车烤炉后藏着挂有河马姓名牌的紧急维修钥匙。",
        "evidences": [
          {
            "clueId": "ep41_c1",
            "label": "黄铜怀表链扣",
            "ok": false
          },
          {
            "clueId": "ep41_c2",
            "label": "提前 3 分钟的记录",
            "ok": false
          },
          {
            "clueId": "ep41_c3",
            "label": "备用万能检票钥匙",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "code_lock",
    "puzzleTitle": "数字密码锁 (Lv.5)"
  },
  {
    "id": 42,
    "season": 5,
    "difficulty": 5,
    "title": "第 42 话 · 天文台消失的陨石标本",
    "shortTitle": "第 42 话 · 天文台消失的陨石",
    "location": "山顶天文台主厅",
    "hook": "珍贵的「蓝色胡萝卜陨石」在观测夜前夕变成了一块涂蓝漆的鹅卵石！",
    "mainScene": "office",
    "investigateScene": "office",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 42 话新委托来啦！地点在「山顶天文台主厅」：珍贵的「蓝色胡萝卜陨石」在观测夜前夕变成了一块涂蓝漆的鹅卵石！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 5 位：山羊老教授、猫头鹰馆长、梅花鹿画家、松鼠钟表匠、考拉管理员。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep42_t1",
        "npcKey": "npc_goat",
        "spriteKey": "char_brown",
        "speaker": "山羊老教授",
        "role": "天文台与历史学者",
        "badgeColor": "#8E8B7A",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「磁铁测试结果」的痕迹！"
      },
      {
        "id": "ep42_t2",
        "npcKey": "npc_owl",
        "spriteKey": "char_baker",
        "speaker": "猫头鹰馆长",
        "role": "绿叶博物馆馆长",
        "badgeColor": "#5E6B8A",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「山顶天文台主厅」的事实！"
      },
      {
        "id": "ep42_t3",
        "npcKey": "npc_deer",
        "spriteKey": "char_apprentice",
        "speaker": "梅花鹿画家",
        "role": "美术馆驻场画家",
        "badgeColor": "#C68B59",
        "quote": "我只是受邀来画星空海报的，连陨石展柜的玻璃都没摸过！（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep42_t4",
        "npcKey": "npc_squirrel",
        "spriteKey": "char_brown",
        "speaker": "松鼠钟表匠",
        "role": "老街钟表店主",
        "badgeColor": "#B86B2B",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「山顶天文台主厅」附近！"
      },
      {
        "id": "ep42_t5",
        "npcKey": "npc_koala",
        "spriteKey": "char_brown",
        "speaker": "考拉管理员",
        "role": "小镇图书馆馆员",
        "badgeColor": "#7D8C78",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「丙烯亮光漆瓶」有关的异常动静！"
      }
    ],
    "clues": [
      {
        "id": "ep42_c1",
        "label": "丙烯亮光漆瓶",
        "note": "画箱夹层藏着一瓶「钴蓝金属光泽丙烯漆」，和假石头表面完全一致！",
        "hint": "检查右侧书架下。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.28,
            "ry": 0.82,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep42_c2",
        "label": "磁铁测试结果",
        "note": "真陨石含铁能吸住磁铁，而梅花鹿写生袋里正好响起了吸铁石碰撞声！",
        "hint": "检查左侧窗台。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.42,
            "ry": 0.84,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep42_c3",
        "label": "颜料调色纸",
        "note": "展柜底座压着半张沾有同款金属蓝颜料的调色纸。",
        "hint": "检查中央书桌。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.83,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep42_d1",
        "label": "星图放大镜",
        "note": "【干扰项】山羊教授每天必用的普通凸透镜。",
        "hint": "放大镜是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.22,
            "ry": 0.66,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep42_d2",
        "label": "图书借阅卡",
        "note": "【干扰项】考拉管理员归还天文年鉴的登记卡。",
        "hint": "借阅卡是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.68,
            "ry": 0.65,
            "r": 0.085
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_goat",
        "key": "char_brown",
        "name": "山羊老教授",
        "role": "天文台与历史学者",
        "badgeColor": "#8E8B7A",
        "trait": "蓄着白胡子、喜欢用放大镜研究星图与古籍",
        "isCulprit": false,
        "exoneration": "山羊老教授的时间线已由现场记录与目击者交叉核实，且与关键物证「丙烯亮光漆瓶」完全无关。"
      },
      {
        "id": "npc_owl",
        "key": "char_baker",
        "name": "猫头鹰馆长",
        "role": "绿叶博物馆馆长",
        "badgeColor": "#5E6B8A",
        "trait": "戴圆框眼镜、对文物年代和展柜钥匙极为熟悉",
        "isCulprit": false,
        "exoneration": "猫头鹰馆长案发时段有确凿不在场证明，身上也没有「丙烯亮光漆瓶」或「磁铁测试结果」的相关痕迹。"
      },
      {
        "id": "npc_deer",
        "key": "char_apprentice",
        "name": "梅花鹿画家",
        "role": "美术馆驻场画家",
        "badgeColor": "#C68B59",
        "trait": "指尖常沾水彩颜料、背着木制写生画板",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_squirrel",
        "key": "char_brown",
        "name": "松鼠钟表匠",
        "role": "老街钟表店主",
        "badgeColor": "#B86B2B",
        "trait": "手指灵巧、常携带精密螺丝刀与齿轮润滑油",
        "isCulprit": false,
        "exoneration": "松鼠钟表匠的时间线已由现场记录与目击者交叉核实，且与关键物证「丙烯亮光漆瓶」完全无关。"
      },
      {
        "id": "npc_koala",
        "key": "char_brown",
        "name": "考拉管理员",
        "role": "小镇图书馆馆员",
        "badgeColor": "#7D8C78",
        "trait": "说话轻声细语、对借书卡登记时间一清二楚",
        "isCulprit": false,
        "exoneration": "考拉管理员案发时段有确凿不在场证明，身上也没有「丙烯亮光漆瓶」或「磁铁测试结果」的相关痕迹。"
      }
    ],
    "culpritId": "npc_deer",
    "culpritName": "梅花鹿画家",
    "culpritKey": "char_apprentice",
    "deduction": {
      "question": "结合全部 5 位嫌疑人的口供与关键物证「丙烯亮光漆瓶」「磁铁测试结果」「颜料调色纸」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep42_ded_ok",
          "text": "「丙烯亮光漆瓶」与「磁铁测试结果」直接戳穿了梅花鹿画家的不在场谎言，再结合「颜料调色纸」形成完整铁证链，真凶必是梅花鹿画家！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定梅花鹿画家的双重矛盾！"
        },
        {
          "id": "ep42_ded_w1",
          "text": "仅凭干扰项「星图放大镜」就能断定是山羊老教授干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「星图放大镜」只是现场干扰项，且山羊老教授有明确不在场证明！"
        },
        {
          "id": "ep42_ded_w2",
          "text": "因为猫头鹰馆长当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 42 话结案！下一话预告：第 43 话《古堡钟声里的密室信》等待解锁！",
    "contraRounds": [
      {
        "lie": "梅花鹿画家：「我只是受邀来画星空海报的，连陨石展柜的玻璃都没摸过！」",
        "winText": "呼噜！等等！物证「丙烯亮光漆瓶」直接证明你在说谎：画箱夹层藏着一瓶「钴蓝金属光泽丙烯漆」，和假石头表面完全一致！",
        "evidences": [
          {
            "clueId": "ep42_c1",
            "label": "丙烯亮光漆瓶",
            "ok": true
          },
          {
            "clueId": "ep42_c2",
            "label": "磁铁测试结果",
            "ok": false
          },
          {
            "clueId": "ep42_c3",
            "label": "颜料调色纸",
            "ok": false
          }
        ]
      },
      {
        "lie": "梅花鹿画家：「鹅卵石表面那么光滑，和我用的颗粒颜料完全不一样！」",
        "winText": "铁证如山！「磁铁测试结果」彻底粉碎了你的狡辩：真陨石含铁能吸住磁铁，而梅花鹿写生袋里正好响起了吸铁石碰撞声！",
        "evidences": [
          {
            "clueId": "ep42_c1",
            "label": "丙烯亮光漆瓶",
            "ok": false
          },
          {
            "clueId": "ep42_c2",
            "label": "磁铁测试结果",
            "ok": true
          },
          {
            "clueId": "ep42_c3",
            "label": "颜料调色纸",
            "ok": false
          }
        ]
      },
      {
        "lie": "梅花鹿画家：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「颜料调色纸」还原了全部真相：展柜底座压着半张沾有同款金属蓝颜料的调色纸。",
        "evidences": [
          {
            "clueId": "ep42_c1",
            "label": "丙烯亮光漆瓶",
            "ok": false
          },
          {
            "clueId": "ep42_c2",
            "label": "磁铁测试结果",
            "ok": false
          },
          {
            "clueId": "ep42_c3",
            "label": "颜料调色纸",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "mini_sudoku",
    "puzzleTitle": "证物数独机关 (Lv.5)"
  },
  {
    "id": 43,
    "season": 5,
    "difficulty": 5,
    "title": "第 43 话 · 古堡钟声里的密室信",
    "shortTitle": "第 43 话 · 古堡钟声里的密室",
    "location": "山顶古堡书房",
    "hook": "古堡门窗从里面反锁，桌上的家族遗嘱却被人撕走了最关键的一页！",
    "mainScene": "office",
    "investigateScene": "office",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 43 话新委托来啦！地点在「山顶古堡书房」：古堡门窗从里面反锁，桌上的家族遗嘱却被人撕走了最关键的一页！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 5 位：猫头鹰馆长、乌龟古董商、考拉管理员、山羊老教授、浣熊夜班保安。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep43_t1",
        "npcKey": "npc_owl",
        "spriteKey": "char_baker",
        "speaker": "猫头鹰馆长",
        "role": "绿叶博物馆馆长",
        "badgeColor": "#5E6B8A",
        "quote": "书房门是从里面插上门栓的，我站在门外怎么可能进去撕纸？（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep43_t2",
        "npcKey": "npc_turtle",
        "spriteKey": "char_brown",
        "speaker": "乌龟古董商",
        "role": "老街藏品收藏家",
        "badgeColor": "#5A8A68",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「钓线插栓机关」和「眼镜腿压痕」里！"
      },
      {
        "id": "ep43_t3",
        "npcKey": "npc_koala",
        "spriteKey": "char_brown",
        "speaker": "考拉管理员",
        "role": "小镇图书馆馆员",
        "badgeColor": "#7D8C78",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「山顶古堡书房」附近！"
      },
      {
        "id": "ep43_t4",
        "npcKey": "npc_goat",
        "spriteKey": "char_brown",
        "speaker": "山羊老教授",
        "role": "天文台与历史学者",
        "badgeColor": "#8E8B7A",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「钓线插栓机关」有关的异常动静！"
      },
      {
        "id": "ep43_t5",
        "npcKey": "npc_raccoon",
        "spriteKey": "char_police",
        "speaker": "浣熊夜班保安",
        "role": "商场与博物馆保安",
        "badgeColor": "#5D6670",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「眼镜腿压痕」的痕迹！"
      }
    ],
    "clues": [
      {
        "id": "ep43_c1",
        "label": "钓线插栓机关",
        "note": "门缝上方留着一根细透明鱼线——从门外一拉就能把门栓插上制造密室！",
        "hint": "检查左侧门窗边。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.28,
            "ry": 0.82,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep43_c2",
        "label": "眼镜腿压痕",
        "note": "被撕剩的遗嘱页角留着猫头鹰馆长眼镜腿压出的细长印痕。",
        "hint": "检查中央桌面。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.42,
            "ry": 0.84,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep43_c3",
        "label": "被隐藏的真页",
        "note": "高处玻璃瓶后藏着撕掉的那页：写着古堡须优先偿还博物馆借款。",
        "hint": "检查右侧书架高处。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.83,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep43_d1",
        "label": "老旧蜡烛台",
        "note": "【干扰项】古堡里积满灰尘的普通铜烛台。",
        "hint": "烛台是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.22,
            "ry": 0.66,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep43_d2",
        "label": "保安巡逻表",
        "note": "【干扰项】浣熊保安整晚都在古堡一楼大厅值守。",
        "hint": "巡逻表是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.54,
            "ry": 0.66,
            "r": 0.085
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_owl",
        "key": "char_baker",
        "name": "猫头鹰馆长",
        "role": "绿叶博物馆馆长",
        "badgeColor": "#5E6B8A",
        "trait": "戴圆框眼镜、对文物年代和展柜钥匙极为熟悉",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_turtle",
        "key": "char_brown",
        "name": "乌龟古董商",
        "role": "老街藏品收藏家",
        "badgeColor": "#5A8A68",
        "trait": "行动稳重、随身带着绒布手套与古董放大镜",
        "isCulprit": false,
        "exoneration": "乌龟古董商的证言与其他证人完全吻合，已被物证「钓线插栓机关」和「眼镜腿压痕」逻辑排除。"
      },
      {
        "id": "npc_koala",
        "key": "char_brown",
        "name": "考拉管理员",
        "role": "小镇图书馆馆员",
        "badgeColor": "#7D8C78",
        "trait": "说话轻声细语、对借书卡登记时间一清二楚",
        "isCulprit": false,
        "exoneration": "考拉管理员的时间线已由现场记录与目击者交叉核实，且与关键物证「钓线插栓机关」完全无关。"
      },
      {
        "id": "npc_goat",
        "key": "char_brown",
        "name": "山羊老教授",
        "role": "天文台与历史学者",
        "badgeColor": "#8E8B7A",
        "trait": "蓄着白胡子、喜欢用放大镜研究星图与古籍",
        "isCulprit": false,
        "exoneration": "山羊老教授案发时段有确凿不在场证明，身上也没有「钓线插栓机关」或「眼镜腿压痕」的相关痕迹。"
      },
      {
        "id": "npc_raccoon",
        "key": "char_police",
        "name": "浣熊夜班保安",
        "role": "商场与博物馆保安",
        "badgeColor": "#5D6670",
        "trait": "负责夜班巡逻、手电筒不离身、爱喝热可可",
        "isCulprit": false,
        "exoneration": "浣熊夜班保安的证言与其他证人完全吻合，已被物证「钓线插栓机关」和「眼镜腿压痕」逻辑排除。"
      }
    ],
    "culpritId": "npc_owl",
    "culpritName": "猫头鹰馆长",
    "culpritKey": "char_baker",
    "deduction": {
      "question": "结合全部 5 位嫌疑人的口供与关键物证「钓线插栓机关」「眼镜腿压痕」「被隐藏的真页」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep43_ded_ok",
          "text": "「钓线插栓机关」与「眼镜腿压痕」直接戳穿了猫头鹰馆长的不在场谎言，再结合「被隐藏的真页」形成完整铁证链，真凶必是猫头鹰馆长！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定猫头鹰馆长的双重矛盾！"
        },
        {
          "id": "ep43_ded_w1",
          "text": "仅凭干扰项「老旧蜡烛台」就能断定是乌龟古董商干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「老旧蜡烛台」只是现场干扰项，且乌龟古董商有明确不在场证明！"
        },
        {
          "id": "ep43_ded_w2",
          "text": "因为考拉管理员当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 43 话结案！下一话预告：第 44 话《列车卧铺的错位行李箱》等待解锁！",
    "contraRounds": [
      {
        "lie": "猫头鹰馆长：「书房门是从里面插上门栓的，我站在门外怎么可能进去撕纸？」",
        "winText": "呼噜！等等！物证「钓线插栓机关」直接证明你在说谎：门缝上方留着一根细透明鱼线——从门外一拉就能把门栓插上制造密室！",
        "evidences": [
          {
            "clueId": "ep43_c1",
            "label": "钓线插栓机关",
            "ok": true
          },
          {
            "clueId": "ep43_c2",
            "label": "眼镜腿压痕",
            "ok": false
          },
          {
            "clueId": "ep43_c3",
            "label": "被隐藏的真页",
            "ok": false
          }
        ]
      },
      {
        "lie": "猫头鹰馆长：「我主张把古堡捐给小镇建儿童博物馆，撕遗嘱对我有什么好处？」",
        "winText": "铁证如山！「眼镜腿压痕」彻底粉碎了你的狡辩：被撕剩的遗嘱页角留着猫头鹰馆长眼镜腿压出的细长印痕。",
        "evidences": [
          {
            "clueId": "ep43_c1",
            "label": "钓线插栓机关",
            "ok": false
          },
          {
            "clueId": "ep43_c2",
            "label": "眼镜腿压痕",
            "ok": true
          },
          {
            "clueId": "ep43_c3",
            "label": "被隐藏的真页",
            "ok": false
          }
        ]
      },
      {
        "lie": "猫头鹰馆长：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「被隐藏的真页」还原了全部真相：高处玻璃瓶后藏着撕掉的那页：写着古堡须优先偿还博物馆借款。",
        "evidences": [
          {
            "clueId": "ep43_c1",
            "label": "钓线插栓机关",
            "ok": false
          },
          {
            "clueId": "ep43_c2",
            "label": "眼镜腿压痕",
            "ok": false
          },
          {
            "clueId": "ep43_c3",
            "label": "被隐藏的真页",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "timeline_sort",
    "puzzleTitle": "案发时间线还原 (Lv.5)"
  },
  {
    "id": 44,
    "season": 5,
    "difficulty": 5,
    "title": "第 44 话 · 列车卧铺的错位行李箱",
    "shortTitle": "第 44 话 · 列车卧铺的错位行",
    "location": "彩虹列车站台街",
    "hook": "四位乘客一觉醒来发现四个一模一样的棕色皮箱全被调换，黄金乐谱失踪！",
    "mainScene": "town",
    "investigateScene": "town",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 44 话新委托来啦！地点在「彩虹列车站台街」：四位乘客一觉醒来发现四个一模一样的棕色皮箱全被调换，黄金乐谱失踪！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 5 位：河马列车长、雪貂音乐家、红狐魔术师、企鹅邮差、狸猫道具师。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep44_t1",
        "npcKey": "npc_hippo",
        "spriteKey": "char_baker",
        "speaker": "河马列车长",
        "role": "彩虹号列车长",
        "badgeColor": "#64829C",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「夜光标记点」和「假底魔术箱」里！"
      },
      {
        "id": "ep44_t2",
        "npcKey": "npc_ferret",
        "spriteKey": "char_apprentice",
        "speaker": "雪貂音乐家",
        "role": "交响乐团小提琴手",
        "badgeColor": "#7B68AE",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「彩虹列车站台街」附近！"
      },
      {
        "id": "ep44_t3",
        "npcKey": "npc_fox",
        "spriteKey": "char_thief",
        "speaker": "红狐魔术师",
        "role": "街头魔术演员",
        "badgeColor": "#D45D3A",
        "quote": "我睡在下铺一觉到天亮，连行李架都没碰过！（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep44_t4",
        "npcKey": "npc_penguin",
        "spriteKey": "char_police",
        "speaker": "企鹅邮差",
        "role": "小镇快递员",
        "badgeColor": "#3B92B8",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「假底魔术箱」的痕迹！"
      },
      {
        "id": "ep44_t5",
        "npcKey": "npc_tanuki",
        "spriteKey": "char_thief",
        "speaker": "狸猫道具师",
        "role": "马戏团机关设计师",
        "badgeColor": "#8C6239",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「彩虹列车站台街」的事实！"
      }
    ],
    "clues": [
      {
        "id": "ep44_c1",
        "label": "夜光标记点",
        "note": "唯独雪貂的皮箱提手上被悄悄点了一滴红狐魔术师专用的夜光粉！",
        "hint": "检查右侧蓝箱旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.74,
            "ry": 0.75,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep44_c2",
        "label": "假底魔术箱",
        "note": "红狐的皮箱比其他三个轻了半公斤，暗格里正藏着黄金乐谱！",
        "hint": "检查中央自行车旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.3,
            "ry": 0.79,
            "r": 0.056
          }
        ]
      },
      {
        "id": "ep44_c3",
        "label": "半夜茶水票",
        "note": "餐车记录红狐凌晨 2 点曾去倒水，拆穿了「一觉到天亮」的谎言。",
        "hint": "检查左侧店铺旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.7,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep44_d1",
        "label": "检票钳压孔",
        "note": "【干扰项】河马列车长发车前正常剪票留下的纸孔。",
        "hint": "检票孔是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.26,
            "ry": 0.66,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep44_d2",
        "label": "快递封箱带",
        "note": "【干扰项】企鹅邮差托运普通邮包用的胶带。",
        "hint": "封箱带是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.38,
            "ry": 0.82,
            "r": 0.056
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_hippo",
        "key": "char_baker",
        "name": "河马列车长",
        "role": "彩虹号列车长",
        "badgeColor": "#64829C",
        "trait": "守时严谨、口袋里挂着黄铜怀表与检票钳",
        "isCulprit": false,
        "exoneration": "河马列车长的证言与其他证人完全吻合，已被物证「夜光标记点」和「假底魔术箱」逻辑排除。"
      },
      {
        "id": "npc_ferret",
        "key": "char_apprentice",
        "name": "雪貂音乐家",
        "role": "交响乐团小提琴手",
        "badgeColor": "#7B68AE",
        "trait": "常带松香粉与乐谱夹、听觉极其敏锐",
        "isCulprit": false,
        "exoneration": "雪貂音乐家的时间线已由现场记录与目击者交叉核实，且与关键物证「夜光标记点」完全无关。"
      },
      {
        "id": "npc_fox",
        "key": "char_thief",
        "name": "红狐魔术师",
        "role": "街头魔术演员",
        "badgeColor": "#D45D3A",
        "trait": "擅长障眼法与丝巾魔术、袖口常藏闪光纸屑",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_penguin",
        "key": "char_police",
        "name": "企鹅邮差",
        "role": "小镇快递员",
        "badgeColor": "#3B92B8",
        "trait": "走起路来摇摇摆摆、记得每家每户的投递时刻",
        "isCulprit": false,
        "exoneration": "企鹅邮差的证言与其他证人完全吻合，已被物证「夜光标记点」和「假底魔术箱」逻辑排除。"
      },
      {
        "id": "npc_tanuki",
        "key": "char_thief",
        "name": "狸猫道具师",
        "role": "马戏团机关设计师",
        "badgeColor": "#8C6239",
        "trait": "擅长制作假箱子、弹簧机关和舞台烟雾弹",
        "isCulprit": false,
        "exoneration": "狸猫道具师的时间线已由现场记录与目击者交叉核实，且与关键物证「夜光标记点」完全无关。"
      }
    ],
    "culpritId": "npc_fox",
    "culpritName": "红狐魔术师",
    "culpritKey": "char_thief",
    "deduction": {
      "question": "结合全部 5 位嫌疑人的口供与关键物证「夜光标记点」「假底魔术箱」「半夜茶水票」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep44_ded_ok",
          "text": "「夜光标记点」与「假底魔术箱」直接戳穿了红狐魔术师的不在场谎言，再结合「半夜茶水票」形成完整铁证链，真凶必是红狐魔术师！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定红狐魔术师的双重矛盾！"
        },
        {
          "id": "ep44_ded_w1",
          "text": "仅凭干扰项「检票钳压孔」就能断定是河马列车长干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「检票钳压孔」只是现场干扰项，且河马列车长有明确不在场证明！"
        },
        {
          "id": "ep44_ded_w2",
          "text": "因为雪貂音乐家当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 44 话结案！下一话预告：第 45 话《古堡晚宴的失声药水》等待解锁！",
    "contraRounds": [
      {
        "lie": "红狐魔术师：「我睡在下铺一觉到天亮，连行李架都没碰过！」",
        "winText": "呼噜！等等！物证「夜光标记点」直接证明你在说谎：唯独雪貂的皮箱提手上被悄悄点了一滴红狐魔术师专用的夜光粉！",
        "evidences": [
          {
            "clueId": "ep44_c1",
            "label": "夜光标记点",
            "ok": true
          },
          {
            "clueId": "ep44_c2",
            "label": "假底魔术箱",
            "ok": false
          },
          {
            "clueId": "ep44_c3",
            "label": "半夜茶水票",
            "ok": false
          }
        ]
      },
      {
        "lie": "红狐魔术师：「四个箱子长得完全一样，我哪知道哪个装着黄金乐谱？」",
        "winText": "铁证如山！「假底魔术箱」彻底粉碎了你的狡辩：红狐的皮箱比其他三个轻了半公斤，暗格里正藏着黄金乐谱！",
        "evidences": [
          {
            "clueId": "ep44_c1",
            "label": "夜光标记点",
            "ok": false
          },
          {
            "clueId": "ep44_c2",
            "label": "假底魔术箱",
            "ok": true
          },
          {
            "clueId": "ep44_c3",
            "label": "半夜茶水票",
            "ok": false
          }
        ]
      },
      {
        "lie": "红狐魔术师：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「半夜茶水票」还原了全部真相：餐车记录红狐凌晨 2 点曾去倒水，拆穿了「一觉到天亮」的谎言。",
        "evidences": [
          {
            "clueId": "ep44_c1",
            "label": "夜光标记点",
            "ok": false
          },
          {
            "clueId": "ep44_c2",
            "label": "假底魔术箱",
            "ok": false
          },
          {
            "clueId": "ep44_c3",
            "label": "半夜茶水票",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "pattern_seq",
    "puzzleTitle": "预告函规律破译 (Lv.5)"
  },
  {
    "id": 45,
    "season": 5,
    "difficulty": 5,
    "title": "第 45 话 · 古堡晚宴的失声药水",
    "shortTitle": "第 45 话 · 古堡晚宴的失声药",
    "location": "古堡宴会厨房",
    "hook": "晚宴领唱鹦鹉刚喝完润喉蜂蜜水就突然说不出话，杯里被加了怪料！",
    "mainScene": "bakery_clean",
    "investigateScene": "bakery_clean",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 45 话新委托来啦！地点在「古堡宴会厨房」：晚宴领唱鹦鹉刚喝完润喉蜂蜜水就突然说不出话，杯里被加了怪料！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 5 位：熊猫大厨、垂耳兔甜点师、鹦鹉主持人、雪貂音乐家、刺猬花艺师。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep45_t1",
        "npcKey": "npc_panda",
        "spriteKey": "char_baker",
        "speaker": "熊猫大厨",
        "role": "温泉旅馆主厨",
        "badgeColor": "#454A52",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「古堡宴会厨房」附近！"
      },
      {
        "id": "ep45_t2",
        "npcKey": "npc_rabbit",
        "spriteKey": "char_apprentice",
        "speaker": "垂耳兔甜点师",
        "role": "糖果工坊主厨",
        "badgeColor": "#E88AA8",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「苦薄荷浓缩液」有关的异常动静！"
      },
      {
        "id": "ep45_t3",
        "npcKey": "npc_parrot",
        "spriteKey": "char_apprentice",
        "speaker": "鹦鹉主持人",
        "role": "小镇舞台司仪",
        "badgeColor": "#D84E5A",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「带刺花茎碎」的痕迹！"
      },
      {
        "id": "ep45_t4",
        "npcKey": "npc_ferret",
        "spriteKey": "char_apprentice",
        "speaker": "雪貂音乐家",
        "role": "交响乐团小提琴手",
        "badgeColor": "#7B68AE",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「古堡宴会厨房」的事实！"
      },
      {
        "id": "ep45_t5",
        "npcKey": "npc_hedgehog",
        "spriteKey": "char_apprentice",
        "speaker": "刺猬花艺师",
        "role": "向日葵花店主",
        "badgeColor": "#599E52",
        "quote": "我只是给餐桌插花，从来没进过厨房碰客人的饮料！（我发誓自己有不在场证明！）"
      }
    ],
    "clues": [
      {
        "id": "ep45_c1",
        "label": "苦薄荷浓缩液",
        "note": "花艺师围裙兜里掉出「驱虫超苦薄荷滴剂」，喝一口立刻麻舌头！",
        "hint": "检查左侧丝带旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.28,
            "ry": 0.82,
            "r": 0.085
          },
          {
            "rx": 0.13,
            "ry": 0.9,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep45_c2",
        "label": "带刺花茎碎",
        "note": "蜂蜜水杯托盘边缘粘着一根新鲜玫瑰刺与湿花泥。",
        "hint": "检查中央台面盘子旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.42,
            "ry": 0.84,
            "r": 0.085
          },
          {
            "rx": 0.31,
            "ry": 0.68,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep45_c3",
        "label": "吵闹投诉条",
        "note": "刺猬抱怨鹦鹉在花房练声震落了珍稀兰花，想让他安静一晚。",
        "hint": "检查右侧烤炉旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.83,
            "r": 0.085
          },
          {
            "rx": 0.64,
            "ry": 0.61,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep45_d1",
        "label": "蜂蜜罐木勺",
        "note": "【干扰项】熊猫大厨盛纯正百花蜜用的干净木勺。",
        "hint": "蜂蜜勺是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.36,
            "ry": 0.62,
            "r": 0.056
          }
        ]
      },
      {
        "id": "ep45_d2",
        "label": "草莓糖浆瓶",
        "note": "【干扰项】垂耳兔甜点师给蛋糕淋面用的甜糖浆。",
        "hint": "糖浆瓶是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.47,
            "ry": 0.65,
            "r": 0.056
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_panda",
        "key": "char_baker",
        "name": "熊猫大厨",
        "role": "温泉旅馆主厨",
        "badgeColor": "#454A52",
        "trait": "擅长竹筒饭与热汤、腰间别着竹制调味勺",
        "isCulprit": false,
        "exoneration": "熊猫大厨的时间线已由现场记录与目击者交叉核实，且与关键物证「苦薄荷浓缩液」完全无关。"
      },
      {
        "id": "npc_rabbit",
        "key": "char_apprentice",
        "name": "垂耳兔甜点师",
        "role": "糖果工坊主厨",
        "badgeColor": "#E88AA8",
        "trait": "擅长裱花与水果塔、随身带草莓香精小瓶",
        "isCulprit": false,
        "exoneration": "垂耳兔甜点师案发时段有确凿不在场证明，身上也没有「苦薄荷浓缩液」或「带刺花茎碎」的相关痕迹。"
      },
      {
        "id": "npc_parrot",
        "key": "char_apprentice",
        "name": "鹦鹉主持人",
        "role": "小镇舞台司仪",
        "badgeColor": "#D84E5A",
        "trait": "嗓门洪亮、羽毛鲜艳、总爱在后台彩排台词",
        "isCulprit": false,
        "exoneration": "鹦鹉主持人的证言与其他证人完全吻合，已被物证「苦薄荷浓缩液」和「带刺花茎碎」逻辑排除。"
      },
      {
        "id": "npc_ferret",
        "key": "char_apprentice",
        "name": "雪貂音乐家",
        "role": "交响乐团小提琴手",
        "badgeColor": "#7B68AE",
        "trait": "常带松香粉与乐谱夹、听觉极其敏锐",
        "isCulprit": false,
        "exoneration": "雪貂音乐家的时间线已由现场记录与目击者交叉核实，且与关键物证「苦薄荷浓缩液」完全无关。"
      },
      {
        "id": "npc_hedgehog",
        "key": "char_apprentice",
        "name": "刺猬花艺师",
        "role": "向日葵花店主",
        "badgeColor": "#599E52",
        "trait": "衣服常沾花粉与湿润泥土、熟悉各类植物花期",
        "isCulprit": true,
        "exoneration": ""
      }
    ],
    "culpritId": "npc_hedgehog",
    "culpritName": "刺猬花艺师",
    "culpritKey": "char_apprentice",
    "deduction": {
      "question": "结合全部 5 位嫌疑人的口供与关键物证「苦薄荷浓缩液」「带刺花茎碎」「吵闹投诉条」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep45_ded_ok",
          "text": "「苦薄荷浓缩液」与「带刺花茎碎」直接戳穿了刺猬花艺师的不在场谎言，再结合「吵闹投诉条」形成完整铁证链，真凶必是刺猬花艺师！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定刺猬花艺师的双重矛盾！"
        },
        {
          "id": "ep45_ded_w1",
          "text": "仅凭干扰项「蜂蜜罐木勺」就能断定是熊猫大厨干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「蜂蜜罐木勺」只是现场干扰项，且熊猫大厨有明确不在场证明！"
        },
        {
          "id": "ep45_ded_w2",
          "text": "因为垂耳兔甜点师当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 45 话结案！下一话预告：第 46 话《天文台失灵的望远镜》等待解锁！",
    "contraRounds": [
      {
        "lie": "刺猬花艺师：「我只是给餐桌插花，从来没进过厨房碰客人的饮料！」",
        "winText": "呼噜！等等！物证「苦薄荷浓缩液」直接证明你在说谎：花艺师围裙兜里掉出「驱虫超苦薄荷滴剂」，喝一口立刻麻舌头！",
        "evidences": [
          {
            "clueId": "ep45_c1",
            "label": "苦薄荷浓缩液",
            "ok": true
          },
          {
            "clueId": "ep45_c2",
            "label": "带刺花茎碎",
            "ok": false
          },
          {
            "clueId": "ep45_c3",
            "label": "吵闹投诉条",
            "ok": false
          }
        ]
      },
      {
        "lie": "刺猬花艺师：「花店里全是香花香草，哪有让人暂时说不出话的怪药水？」",
        "winText": "铁证如山！「带刺花茎碎」彻底粉碎了你的狡辩：蜂蜜水杯托盘边缘粘着一根新鲜玫瑰刺与湿花泥。",
        "evidences": [
          {
            "clueId": "ep45_c1",
            "label": "苦薄荷浓缩液",
            "ok": false
          },
          {
            "clueId": "ep45_c2",
            "label": "带刺花茎碎",
            "ok": true
          },
          {
            "clueId": "ep45_c3",
            "label": "吵闹投诉条",
            "ok": false
          }
        ]
      },
      {
        "lie": "刺猬花艺师：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「吵闹投诉条」还原了全部真相：刺猬抱怨鹦鹉在花房练声震落了珍稀兰花，想让他安静一晚。",
        "evidences": [
          {
            "clueId": "ep45_c1",
            "label": "苦薄荷浓缩液",
            "ok": false
          },
          {
            "clueId": "ep45_c2",
            "label": "带刺花茎碎",
            "ok": false
          },
          {
            "clueId": "ep45_c3",
            "label": "吵闹投诉条",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "truth_liar",
    "puzzleTitle": "谁在说谎推理 (Lv.5)"
  },
  {
    "id": 46,
    "season": 5,
    "difficulty": 5,
    "title": "第 46 话 · 天文台失灵的望远镜",
    "shortTitle": "第 46 话 · 天文台失灵的望远",
    "location": "天文台观测室",
    "hook": "百年罕见的彗星即将掠过，主望远镜镜头却一片漆黑什么也看不见！",
    "mainScene": "office",
    "investigateScene": "office",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 46 话新委托来啦！地点在「天文台观测室」：百年罕见的彗星即将掠过，主望远镜镜头却一片漆黑什么也看不见！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 5 位：山羊老教授、松鼠钟表匠、柴犬体育老师、见习助手豆豆、狸猫道具师。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep46_t1",
        "npcKey": "npc_goat",
        "spriteKey": "char_brown",
        "speaker": "山羊老教授",
        "role": "天文台与历史学者",
        "badgeColor": "#8E8B7A",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「内部黑绒挡板」有关的异常动静！"
      },
      {
        "id": "ep46_t2",
        "npcKey": "npc_squirrel",
        "spriteKey": "char_brown",
        "speaker": "松鼠钟表匠",
        "role": "老街钟表店主",
        "badgeColor": "#B86B2B",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「机械抓手印」的痕迹！"
      },
      {
        "id": "ep46_t3",
        "npcKey": "npc_shiba",
        "spriteKey": "char_police",
        "speaker": "柴犬体育老师",
        "role": "绿叶小学老师",
        "badgeColor": "#D48B36",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「天文台观测室」的事实！"
      },
      {
        "id": "ep46_t4",
        "npcKey": "char_apprentice",
        "spriteKey": "char_apprentice",
        "speaker": "见习助手豆豆",
        "role": "摄影小记者",
        "badgeColor": "#5CA86E",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「内部黑绒挡板」和「机械抓手印」里！"
      },
      {
        "id": "ep46_t5",
        "npcKey": "npc_tanuki",
        "spriteKey": "char_thief",
        "speaker": "狸猫道具师",
        "role": "马戏团机关设计师",
        "badgeColor": "#8C6239",
        "quote": "我只是帮天文台修穹顶滑轨，望远镜镜筒高高的我根本碰不到！（我发誓自己有不在场证明！）"
      }
    ],
    "clues": [
      {
        "id": "ep46_c1",
        "label": "内部黑绒挡板",
        "note": "镜筒中段被人悄悄插进了一块马戏团魔术用的吸光黑绒片！",
        "hint": "检查左侧高窗/镜筒。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.28,
            "ry": 0.82,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep46_c2",
        "label": "机械抓手印",
        "note": "镜筒外壁留着狸猫道具师折叠机械臂的防滑橡胶夹痕。",
        "hint": "检查右侧书架旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.42,
            "ry": 0.84,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep46_c3",
        "label": "假彗星门票",
        "note": "狸猫想借机在山下广场卖「独家天文投影秀」门票赚钱！",
        "hint": "检查中央书桌。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.66,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep46_d1",
        "label": "相机快门线",
        "note": "【干扰项】豆豆准备拍彗星连接在自己小相机上的线。",
        "hint": "快门线是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.22,
            "ry": 0.66,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep46_d2",
        "label": "运动秒表",
        "note": "【干扰项】柴犬老师帮学生计时观测用的普通秒表。",
        "hint": "秒表是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.68,
            "ry": 0.66,
            "r": 0.085
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_goat",
        "key": "char_brown",
        "name": "山羊老教授",
        "role": "天文台与历史学者",
        "badgeColor": "#8E8B7A",
        "trait": "蓄着白胡子、喜欢用放大镜研究星图与古籍",
        "isCulprit": false,
        "exoneration": "山羊老教授案发时段有确凿不在场证明，身上也没有「内部黑绒挡板」或「机械抓手印」的相关痕迹。"
      },
      {
        "id": "npc_squirrel",
        "key": "char_brown",
        "name": "松鼠钟表匠",
        "role": "老街钟表店主",
        "badgeColor": "#B86B2B",
        "trait": "手指灵巧、常携带精密螺丝刀与齿轮润滑油",
        "isCulprit": false,
        "exoneration": "松鼠钟表匠的证言与其他证人完全吻合，已被物证「内部黑绒挡板」和「机械抓手印」逻辑排除。"
      },
      {
        "id": "npc_shiba",
        "key": "char_police",
        "name": "柴犬体育老师",
        "role": "绿叶小学老师",
        "badgeColor": "#D48B36",
        "trait": "脖挂银色口哨、穿运动鞋、熟悉操场每个角落",
        "isCulprit": false,
        "exoneration": "柴犬体育老师的时间线已由现场记录与目击者交叉核实，且与关键物证「内部黑绒挡板」完全无关。"
      },
      {
        "id": "char_apprentice",
        "key": "char_apprentice",
        "name": "见习助手豆豆",
        "role": "摄影小记者",
        "badgeColor": "#5CA86E",
        "trait": "背着小相机四处抓拍、偶尔粗心弄乱现场",
        "isCulprit": false,
        "exoneration": "见习助手豆豆案发时段有确凿不在场证明，身上也没有「内部黑绒挡板」或「机械抓手印」的相关痕迹。"
      },
      {
        "id": "npc_tanuki",
        "key": "char_thief",
        "name": "狸猫道具师",
        "role": "马戏团机关设计师",
        "badgeColor": "#8C6239",
        "trait": "擅长制作假箱子、弹簧机关和舞台烟雾弹",
        "isCulprit": true,
        "exoneration": ""
      }
    ],
    "culpritId": "npc_tanuki",
    "culpritName": "狸猫道具师",
    "culpritKey": "char_thief",
    "deduction": {
      "question": "结合全部 5 位嫌疑人的口供与关键物证「内部黑绒挡板」「机械抓手印」「假彗星门票」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep46_ded_ok",
          "text": "「内部黑绒挡板」与「机械抓手印」直接戳穿了狸猫道具师的不在场谎言，再结合「假彗星门票」形成完整铁证链，真凶必是狸猫道具师！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定狸猫道具师的双重矛盾！"
        },
        {
          "id": "ep46_ded_w1",
          "text": "仅凭干扰项「相机快门线」就能断定是山羊老教授干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「相机快门线」只是现场干扰项，且山羊老教授有明确不在场证明！"
        },
        {
          "id": "ep46_ded_w2",
          "text": "因为松鼠钟表匠当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 46 话结案！下一话预告：第 47 话《雾夜站台的假列车时刻》等待解锁！",
    "contraRounds": [
      {
        "lie": "狸猫道具师：「我只是帮天文台修穹顶滑轨，望远镜镜筒高高的我根本碰不到！」",
        "winText": "呼噜！等等！物证「内部黑绒挡板」直接证明你在说谎：镜筒中段被人悄悄插进了一块马戏团魔术用的吸光黑绒片！",
        "evidences": [
          {
            "clueId": "ep46_c1",
            "label": "内部黑绒挡板",
            "ok": true
          },
          {
            "clueId": "ep46_c2",
            "label": "机械抓手印",
            "ok": false
          },
          {
            "clueId": "ep46_c3",
            "label": "假彗星门票",
            "ok": false
          }
        ]
      },
      {
        "lie": "狸猫道具师：「镜头盖明明已经摘下来了，黑屏一定是彗星没来！」",
        "winText": "铁证如山！「机械抓手印」彻底粉碎了你的狡辩：镜筒外壁留着狸猫道具师折叠机械臂的防滑橡胶夹痕。",
        "evidences": [
          {
            "clueId": "ep46_c1",
            "label": "内部黑绒挡板",
            "ok": false
          },
          {
            "clueId": "ep46_c2",
            "label": "机械抓手印",
            "ok": true
          },
          {
            "clueId": "ep46_c3",
            "label": "假彗星门票",
            "ok": false
          }
        ]
      },
      {
        "lie": "狸猫道具师：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「假彗星门票」还原了全部真相：狸猫想借机在山下广场卖「独家天文投影秀」门票赚钱！",
        "evidences": [
          {
            "clueId": "ep46_c1",
            "label": "内部黑绒挡板",
            "ok": false
          },
          {
            "clueId": "ep46_c2",
            "label": "机械抓手印",
            "ok": false
          },
          {
            "clueId": "ep46_c3",
            "label": "假彗星门票",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "lights_out",
    "puzzleTitle": "保险柜电灯机关 (Lv.5)"
  },
  {
    "id": 47,
    "season": 5,
    "difficulty": 5,
    "title": "第 47 话 · 雾夜站台的假列车时刻",
    "shortTitle": "第 47 话 · 雾夜站台的假列车",
    "location": "彩虹车站广场",
    "hook": "车站公告牌上的发车时间被改晚了 30 分钟，害得全镇游客错过早班车！",
    "mainScene": "town",
    "investigateScene": "town",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 47 话新委托来啦！地点在「彩虹车站广场」：车站公告牌上的发车时间被改晚了 30 分钟，害得全镇游客错过早班车！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 5 位：河马列车长、企鹅邮差、斑马检票员、水獭船长、斗牛犬老板。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep47_t1",
        "npcKey": "npc_hippo",
        "spriteKey": "char_baker",
        "speaker": "河马列车长",
        "role": "彩虹号列车长",
        "badgeColor": "#64829C",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「浓雾车票根」的痕迹！"
      },
      {
        "id": "ep47_t2",
        "npcKey": "npc_penguin",
        "spriteKey": "char_police",
        "speaker": "企鹅邮差",
        "role": "小镇快递员",
        "badgeColor": "#3B92B8",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「彩虹车站广场」的事实！"
      },
      {
        "id": "ep47_t3",
        "npcKey": "npc_zebra",
        "spriteKey": "char_police",
        "speaker": "斑马检票员",
        "role": "游乐园入口检票员",
        "badgeColor": "#4E5460",
        "quote": "我是游乐园检票员，改火车站时刻表对我有什么用？（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep47_t4",
        "npcKey": "npc_otter",
        "spriteKey": "char_baker",
        "speaker": "水獭船长",
        "role": "海风港口渡轮船长",
        "badgeColor": "#3C8DAD",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「彩虹车站广场」附近！"
      },
      {
        "id": "ep47_t5",
        "npcKey": "char_baker",
        "spriteKey": "char_baker",
        "speaker": "斗牛犬老板",
        "role": "胡萝卜面包屋店主",
        "badgeColor": "#C87D44",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「磁吸数字贴」有关的异常动静！"
      }
    ],
    "clues": [
      {
        "id": "ep47_c1",
        "label": "磁吸数字贴",
        "note": "公告牌上多出来的「8:30」磁贴背面印着「海风游乐园排队牌」！",
        "hint": "检查右侧邮筒/牌子。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.74,
            "ry": 0.75,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep47_c2",
        "label": "浓雾车票根",
        "note": "垃圾桶里翻出斑马早上 7:20 坐公交来火车站的单程票。",
        "hint": "检查中央自行车旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.26,
            "ry": 0.79,
            "r": 0.056
          }
        ]
      },
      {
        "id": "ep47_c3",
        "label": "游乐园传单",
        "note": "斑马想把错过火车的游客都拉去隔壁游乐园冲今日业绩！",
        "hint": "检查左侧店铺门口。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.7,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep47_d1",
        "label": "列车长哨子",
        "note": "【干扰项】河马列车长按原定 8:00 准点吹哨发车，并无违规。",
        "hint": "哨子是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.26,
            "ry": 0.66,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep47_d2",
        "label": "面包屋纸袋",
        "note": "【干扰项】斗牛犬老板在站台卖早点用的普通牛皮纸袋。",
        "hint": "纸袋是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.38,
            "ry": 0.82,
            "r": 0.056
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_hippo",
        "key": "char_baker",
        "name": "河马列车长",
        "role": "彩虹号列车长",
        "badgeColor": "#64829C",
        "trait": "守时严谨、口袋里挂着黄铜怀表与检票钳",
        "isCulprit": false,
        "exoneration": "河马列车长的证言与其他证人完全吻合，已被物证「磁吸数字贴」和「浓雾车票根」逻辑排除。"
      },
      {
        "id": "npc_penguin",
        "key": "char_police",
        "name": "企鹅邮差",
        "role": "小镇快递员",
        "badgeColor": "#3B92B8",
        "trait": "走起路来摇摇摆摆、记得每家每户的投递时刻",
        "isCulprit": false,
        "exoneration": "企鹅邮差的时间线已由现场记录与目击者交叉核实，且与关键物证「磁吸数字贴」完全无关。"
      },
      {
        "id": "npc_zebra",
        "key": "char_police",
        "name": "斑马检票员",
        "role": "游乐园入口检票员",
        "badgeColor": "#4E5460",
        "trait": "目光犀利、能记住每位入园游客的手环颜色",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_otter",
        "key": "char_baker",
        "name": "水獭船长",
        "role": "海风港口渡轮船长",
        "badgeColor": "#3C8DAD",
        "trait": "常年戴水手帽、鞋底总沾着细海沙与贝壳碎",
        "isCulprit": false,
        "exoneration": "水獭船长的证言与其他证人完全吻合，已被物证「磁吸数字贴」和「浓雾车票根」逻辑排除。"
      },
      {
        "id": "char_baker",
        "key": "char_baker",
        "name": "斗牛犬老板",
        "role": "胡萝卜面包屋店主",
        "badgeColor": "#C87D44",
        "trait": "烘焙高手、围裙常沾面粉、极其珍惜招牌红薯派",
        "isCulprit": false,
        "exoneration": "斗牛犬老板的时间线已由现场记录与目击者交叉核实，且与关键物证「磁吸数字贴」完全无关。"
      }
    ],
    "culpritId": "npc_zebra",
    "culpritName": "斑马检票员",
    "culpritKey": "char_police",
    "deduction": {
      "question": "结合全部 5 位嫌疑人的口供与关键物证「磁吸数字贴」「浓雾车票根」「游乐园传单」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep47_ded_ok",
          "text": "「磁吸数字贴」与「浓雾车票根」直接戳穿了斑马检票员的不在场谎言，再结合「游乐园传单」形成完整铁证链，真凶必是斑马检票员！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定斑马检票员的双重矛盾！"
        },
        {
          "id": "ep47_ded_w1",
          "text": "仅凭干扰项「列车长哨子」就能断定是河马列车长干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「列车长哨子」只是现场干扰项，且河马列车长有明确不在场证明！"
        },
        {
          "id": "ep47_ded_w2",
          "text": "因为企鹅邮差当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 47 话结案！下一话预告：第 48 话《古堡地下酒窖的空桶谜案》等待解锁！",
    "contraRounds": [
      {
        "lie": "斑马检票员：「我是游乐园检票员，改火车站时刻表对我有什么用？」",
        "winText": "呼噜！等等！物证「磁吸数字贴」直接证明你在说谎：公告牌上多出来的「8:30」磁贴背面印着「海风游乐园排队牌」！",
        "evidences": [
          {
            "clueId": "ep47_c1",
            "label": "磁吸数字贴",
            "ok": true
          },
          {
            "clueId": "ep47_c2",
            "label": "浓雾车票根",
            "ok": false
          },
          {
            "clueId": "ep47_c3",
            "label": "游乐园传单",
            "ok": false
          }
        ]
      },
      {
        "lie": "斑马检票员：「大雾天我一直在游乐园门口扫地，根本没来过火车站！」",
        "winText": "铁证如山！「浓雾车票根」彻底粉碎了你的狡辩：垃圾桶里翻出斑马早上 7:20 坐公交来火车站的单程票。",
        "evidences": [
          {
            "clueId": "ep47_c1",
            "label": "磁吸数字贴",
            "ok": false
          },
          {
            "clueId": "ep47_c2",
            "label": "浓雾车票根",
            "ok": true
          },
          {
            "clueId": "ep47_c3",
            "label": "游乐园传单",
            "ok": false
          }
        ]
      },
      {
        "lie": "斑马检票员：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「游乐园传单」还原了全部真相：斑马想把错过火车的游客都拉去隔壁游乐园冲今日业绩！",
        "evidences": [
          {
            "clueId": "ep47_c1",
            "label": "磁吸数字贴",
            "ok": false
          },
          {
            "clueId": "ep47_c2",
            "label": "浓雾车票根",
            "ok": false
          },
          {
            "clueId": "ep47_c3",
            "label": "游乐园传单",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "wire_circuit",
    "puzzleTitle": "激光电网校准 (Lv.5)"
  },
  {
    "id": 48,
    "season": 5,
    "difficulty": 5,
    "title": "第 48 话 · 古堡地下酒窖的空桶谜案",
    "shortTitle": "第 48 话 · 古堡地下酒窖的空",
    "location": "古堡地下食品库",
    "hook": "百年陈酿葡萄汁木桶封条完好无损，晃一晃里面竟然一滴不剩！",
    "mainScene": "bakery_clean",
    "investigateScene": "bakery_clean",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 48 话新委托来啦！地点在「古堡地下食品库」：百年陈酿葡萄汁木桶封条完好无损，晃一晃里面竟然一滴不剩！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 5 位：熊猫大厨、乌龟古董商、水獭船长、斗牛犬老板、红狐魔术师。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep48_t1",
        "npcKey": "npc_panda",
        "spriteKey": "char_baker",
        "speaker": "熊猫大厨",
        "role": "温泉旅馆主厨",
        "badgeColor": "#454A52",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「古堡地下食品库」的事实！"
      },
      {
        "id": "ep48_t2",
        "npcKey": "npc_turtle",
        "spriteKey": "char_brown",
        "speaker": "乌龟古董商",
        "role": "老街藏品收藏家",
        "badgeColor": "#5A8A68",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「桶底细虹吸管」和「蜂蜡补孔痕」里！"
      },
      {
        "id": "ep48_t3",
        "npcKey": "npc_otter",
        "spriteKey": "char_baker",
        "speaker": "水獭船长",
        "role": "海风港口渡轮船长",
        "badgeColor": "#3C8DAD",
        "quote": "木桶顶部的红蜡封条根本没破，我怎么可能把葡萄汁弄出来？（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep48_t4",
        "npcKey": "char_baker",
        "spriteKey": "char_baker",
        "speaker": "斗牛犬老板",
        "role": "胡萝卜面包屋店主",
        "badgeColor": "#C87D44",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「桶底细虹吸管」有关的异常动静！"
      },
      {
        "id": "ep48_t5",
        "npcKey": "npc_fox",
        "spriteKey": "char_thief",
        "speaker": "红狐魔术师",
        "role": "街头魔术演员",
        "badgeColor": "#D45D3A",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「蜂蜡补孔痕」的痕迹！"
      }
    ],
    "clues": [
      {
        "id": "ep48_c1",
        "label": "桶底细虹吸管",
        "note": "木桶最底部钻了一个 3 毫米小孔，插着水手抽舱水用的细软管！",
        "hint": "检查左下角地面。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.28,
            "ry": 0.82,
            "r": 0.085
          },
          {
            "rx": 0.13,
            "ry": 0.9,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep48_c2",
        "label": "蜂蜡补孔痕",
        "note": "抽干后有人用船用防水蜂蜡把小孔堵平，摸上去还是软的。",
        "hint": "检查中央台面。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.42,
            "ry": 0.84,
            "r": 0.085
          },
          {
            "rx": 0.31,
            "ry": 0.68,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep48_c3",
        "label": "紫色果汁帆布袋",
        "note": "水獭的航海背包底部渗出大片深紫色葡萄汁印。",
        "hint": "检查右侧烤炉旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.83,
            "r": 0.085
          },
          {
            "rx": 0.64,
            "ry": 0.61,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep48_d1",
        "label": "完好红蜡封条",
        "note": "【干扰项】正因为顶部封条完好，才说明窃贼是从底部下手的！",
        "hint": "顶部封条是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.36,
            "ry": 0.62,
            "r": 0.056
          }
        ]
      },
      {
        "id": "ep48_d2",
        "label": "古董酒杯",
        "note": "【干扰项】乌龟古董商带来的空玻璃杯，滴酒未沾。",
        "hint": "空酒杯是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.47,
            "ry": 0.65,
            "r": 0.056
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_panda",
        "key": "char_baker",
        "name": "熊猫大厨",
        "role": "温泉旅馆主厨",
        "badgeColor": "#454A52",
        "trait": "擅长竹筒饭与热汤、腰间别着竹制调味勺",
        "isCulprit": false,
        "exoneration": "熊猫大厨的时间线已由现场记录与目击者交叉核实，且与关键物证「桶底细虹吸管」完全无关。"
      },
      {
        "id": "npc_turtle",
        "key": "char_brown",
        "name": "乌龟古董商",
        "role": "老街藏品收藏家",
        "badgeColor": "#5A8A68",
        "trait": "行动稳重、随身带着绒布手套与古董放大镜",
        "isCulprit": false,
        "exoneration": "乌龟古董商案发时段有确凿不在场证明，身上也没有「桶底细虹吸管」或「蜂蜡补孔痕」的相关痕迹。"
      },
      {
        "id": "npc_otter",
        "key": "char_baker",
        "name": "水獭船长",
        "role": "海风港口渡轮船长",
        "badgeColor": "#3C8DAD",
        "trait": "常年戴水手帽、鞋底总沾着细海沙与贝壳碎",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "char_baker",
        "key": "char_baker",
        "name": "斗牛犬老板",
        "role": "胡萝卜面包屋店主",
        "badgeColor": "#C87D44",
        "trait": "烘焙高手、围裙常沾面粉、极其珍惜招牌红薯派",
        "isCulprit": false,
        "exoneration": "斗牛犬老板的时间线已由现场记录与目击者交叉核实，且与关键物证「桶底细虹吸管」完全无关。"
      },
      {
        "id": "npc_fox",
        "key": "char_thief",
        "name": "红狐魔术师",
        "role": "街头魔术演员",
        "badgeColor": "#D45D3A",
        "trait": "擅长障眼法与丝巾魔术、袖口常藏闪光纸屑",
        "isCulprit": false,
        "exoneration": "红狐魔术师案发时段有确凿不在场证明，身上也没有「桶底细虹吸管」或「蜂蜡补孔痕」的相关痕迹。"
      }
    ],
    "culpritId": "npc_otter",
    "culpritName": "水獭船长",
    "culpritKey": "char_baker",
    "deduction": {
      "question": "结合全部 5 位嫌疑人的口供与关键物证「桶底细虹吸管」「蜂蜡补孔痕」「紫色果汁帆布袋」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep48_ded_ok",
          "text": "「桶底细虹吸管」与「蜂蜡补孔痕」直接戳穿了水獭船长的不在场谎言，再结合「紫色果汁帆布袋」形成完整铁证链，真凶必是水獭船长！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定水獭船长的双重矛盾！"
        },
        {
          "id": "ep48_ded_w1",
          "text": "仅凭干扰项「完好红蜡封条」就能断定是熊猫大厨干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「完好红蜡封条」只是现场干扰项，且熊猫大厨有明确不在场证明！"
        },
        {
          "id": "ep48_ded_w2",
          "text": "因为乌龟古董商当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 48 话结案！下一话预告：第 49 话《暴雪古堡的脚印消失术》等待解锁！",
    "contraRounds": [
      {
        "lie": "水獭船长：「木桶顶部的红蜡封条根本没破，我怎么可能把葡萄汁弄出来？」",
        "winText": "呼噜！等等！物证「桶底细虹吸管」直接证明你在说谎：木桶最底部钻了一个 3 毫米小孔，插着水手抽舱水用的细软管！",
        "evidences": [
          {
            "clueId": "ep48_c1",
            "label": "桶底细虹吸管",
            "ok": true
          },
          {
            "clueId": "ep48_c2",
            "label": "蜂蜡补孔痕",
            "ok": false
          },
          {
            "clueId": "ep48_c3",
            "label": "紫色果汁帆布袋",
            "ok": false
          }
        ]
      },
      {
        "lie": "水獭船长：「我刚下船手都冻僵了，连木塞都拔不动！」",
        "winText": "铁证如山！「蜂蜡补孔痕」彻底粉碎了你的狡辩：抽干后有人用船用防水蜂蜡把小孔堵平，摸上去还是软的。",
        "evidences": [
          {
            "clueId": "ep48_c1",
            "label": "桶底细虹吸管",
            "ok": false
          },
          {
            "clueId": "ep48_c2",
            "label": "蜂蜡补孔痕",
            "ok": true
          },
          {
            "clueId": "ep48_c3",
            "label": "紫色果汁帆布袋",
            "ok": false
          }
        ]
      },
      {
        "lie": "水獭船长：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「紫色果汁帆布袋」还原了全部真相：水獭的航海背包底部渗出大片深紫色葡萄汁印。",
        "evidences": [
          {
            "clueId": "ep48_c1",
            "label": "桶底细虹吸管",
            "ok": false
          },
          {
            "clueId": "ep48_c2",
            "label": "蜂蜡补孔痕",
            "ok": false
          },
          {
            "clueId": "ep48_c3",
            "label": "紫色果汁帆布袋",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "slide_puzzle",
    "puzzleTitle": "密室滑块华容道 (Lv.5)"
  },
  {
    "id": 49,
    "season": 5,
    "difficulty": 5,
    "title": "第 49 话 · 暴雪古堡的脚印消失术",
    "shortTitle": "第 49 话 · 暴雪古堡的脚印消",
    "location": "山顶古堡庭院",
    "hook": "雪地里只有一串走向宝库大门的脚印，却没有任何离开的脚印，贼飞走了？",
    "mainScene": "town",
    "investigateScene": "town",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 49 话新委托来啦！地点在「山顶古堡庭院」：雪地里只有一串走向宝库大门的脚印，却没有任何离开的脚印，贼飞走了？"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 5 位：柴犬体育老师、松鼠钟表匠、浣熊夜班保安、山羊老教授、怪盗 U。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep49_t1",
        "npcKey": "npc_shiba",
        "spriteKey": "char_police",
        "speaker": "柴犬体育老师",
        "role": "绿叶小学老师",
        "badgeColor": "#D48B36",
        "quote": "雪地脚印明明只进不出，说明小偷还躲在宝库里，不可能是已经出来的我！（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep49_t2",
        "npcKey": "npc_squirrel",
        "spriteKey": "char_brown",
        "speaker": "松鼠钟表匠",
        "role": "老街钟表店主",
        "badgeColor": "#B86B2B",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「山顶古堡庭院」附近！"
      },
      {
        "id": "ep49_t3",
        "npcKey": "npc_raccoon",
        "spriteKey": "char_police",
        "speaker": "浣熊夜班保安",
        "role": "商场与博物馆保安",
        "badgeColor": "#5D6670",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「倒着走的鞋印」有关的异常动静！"
      },
      {
        "id": "ep49_t4",
        "npcKey": "npc_goat",
        "spriteKey": "char_brown",
        "speaker": "山羊老教授",
        "role": "天文台与历史学者",
        "badgeColor": "#8E8B7A",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「防滑锯齿纹」的痕迹！"
      },
      {
        "id": "ep49_t5",
        "npcKey": "char_thief",
        "spriteKey": "char_thief",
        "speaker": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「山顶古堡庭院」的事实！"
      }
    ],
    "clues": [
      {
        "id": "ep49_c1",
        "label": "倒着走的鞋印",
        "note": "仔细看鞋印受力点——脚跟浅、脚尖深，分明是「倒退着走出来」伪造了只进不出！",
        "hint": "检查左下角地面脚印。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.44,
            "ry": 0.85,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep49_c2",
        "label": "防滑锯齿纹",
        "note": "雪印边缘清晰印出柴犬体育老师专属的波浪运动鞋纹！",
        "hint": "检查中央自行车旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.3,
            "ry": 0.79,
            "r": 0.056
          }
        ]
      },
      {
        "id": "ep49_c3",
        "label": "藏在雪人里的宝箱",
        "note": "庭院雪人肚子里正藏着柴犬想给孩子们制造「雪地寻宝惊喜」的彩蛋盒。",
        "hint": "检查右侧雪堆/蓝箱旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.7,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep49_d1",
        "label": "屋檐融雪冰柱",
        "note": "【干扰项】屋顶自然结成的冰凌，与雪地脚印无关。",
        "hint": "冰柱是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.26,
            "ry": 0.66,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep49_d2",
        "label": "保安保温杯",
        "note": "【干扰项】浣熊保安在门卫室喝热的保温杯。",
        "hint": "保温杯是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.38,
            "ry": 0.67,
            "r": 0.056
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_shiba",
        "key": "char_police",
        "name": "柴犬体育老师",
        "role": "绿叶小学老师",
        "badgeColor": "#D48B36",
        "trait": "脖挂银色口哨、穿运动鞋、熟悉操场每个角落",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_squirrel",
        "key": "char_brown",
        "name": "松鼠钟表匠",
        "role": "老街钟表店主",
        "badgeColor": "#B86B2B",
        "trait": "手指灵巧、常携带精密螺丝刀与齿轮润滑油",
        "isCulprit": false,
        "exoneration": "松鼠钟表匠的证言与其他证人完全吻合，已被物证「倒着走的鞋印」和「防滑锯齿纹」逻辑排除。"
      },
      {
        "id": "npc_raccoon",
        "key": "char_police",
        "name": "浣熊夜班保安",
        "role": "商场与博物馆保安",
        "badgeColor": "#5D6670",
        "trait": "负责夜班巡逻、手电筒不离身、爱喝热可可",
        "isCulprit": false,
        "exoneration": "浣熊夜班保安的时间线已由现场记录与目击者交叉核实，且与关键物证「倒着走的鞋印」完全无关。"
      },
      {
        "id": "npc_goat",
        "key": "char_brown",
        "name": "山羊老教授",
        "role": "天文台与历史学者",
        "badgeColor": "#8E8B7A",
        "trait": "蓄着白胡子、喜欢用放大镜研究星图与古籍",
        "isCulprit": false,
        "exoneration": "山羊老教授案发时段有确凿不在场证明，身上也没有「倒着走的鞋印」或「防滑锯齿纹」的相关痕迹。"
      },
      {
        "id": "char_thief",
        "key": "char_thief",
        "name": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "trait": "戴礼帽穿紫披风、擅长变装与预告函、总爱炫耀技巧",
        "isCulprit": false,
        "exoneration": "怪盗 U的证言与其他证人完全吻合，已被物证「倒着走的鞋印」和「防滑锯齿纹」逻辑排除。"
      }
    ],
    "culpritId": "npc_shiba",
    "culpritName": "柴犬体育老师",
    "culpritKey": "char_police",
    "deduction": {
      "question": "结合全部 5 位嫌疑人的口供与关键物证「倒着走的鞋印」「防滑锯齿纹」「藏在雪人里的宝箱」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep49_ded_ok",
          "text": "「倒着走的鞋印」与「防滑锯齿纹」直接戳穿了柴犬体育老师的不在场谎言，再结合「藏在雪人里的宝箱」形成完整铁证链，真凶必是柴犬体育老师！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定柴犬体育老师的双重矛盾！"
        },
        {
          "id": "ep49_ded_w1",
          "text": "仅凭干扰项「屋檐融雪冰柱」就能断定是松鼠钟表匠干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「屋檐融雪冰柱」只是现场干扰项，且松鼠钟表匠有明确不在场证明！"
        },
        {
          "id": "ep49_ded_w2",
          "text": "因为浣熊夜班保安当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 49 话结案！下一话预告：第 50 话《第五季终篇·彩虹列车大劫案》等待解锁！",
    "contraRounds": [
      {
        "lie": "柴犬体育老师：「雪地脚印明明只进不出，说明小偷还躲在宝库里，不可能是已经出来的我！」",
        "winText": "呼噜！等等！物证「倒着走的鞋印」直接证明你在说谎：仔细看鞋印受力点——脚跟浅、脚尖深，分明是「倒退着走出来」伪造了只进不出！",
        "evidences": [
          {
            "clueId": "ep49_c1",
            "label": "倒着走的鞋印",
            "ok": true
          },
          {
            "clueId": "ep49_c2",
            "label": "防滑锯齿纹",
            "ok": false
          },
          {
            "clueId": "ep49_c3",
            "label": "藏在雪人里的宝箱",
            "ok": false
          }
        ]
      },
      {
        "lie": "柴犬体育老师：「我穿的可是防滑运动鞋，雪地上的脚印前脚掌那么深，一看就不是我！」",
        "winText": "铁证如山！「防滑锯齿纹」彻底粉碎了你的狡辩：雪印边缘清晰印出柴犬体育老师专属的波浪运动鞋纹！",
        "evidences": [
          {
            "clueId": "ep49_c1",
            "label": "倒着走的鞋印",
            "ok": false
          },
          {
            "clueId": "ep49_c2",
            "label": "防滑锯齿纹",
            "ok": true
          },
          {
            "clueId": "ep49_c3",
            "label": "藏在雪人里的宝箱",
            "ok": false
          }
        ]
      },
      {
        "lie": "柴犬体育老师：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「藏在雪人里的宝箱」还原了全部真相：庭院雪人肚子里正藏着柴犬想给孩子们制造「雪地寻宝惊喜」的彩蛋盒。",
        "evidences": [
          {
            "clueId": "ep49_c1",
            "label": "倒着走的鞋印",
            "ok": false
          },
          {
            "clueId": "ep49_c2",
            "label": "防滑锯齿纹",
            "ok": false
          },
          {
            "clueId": "ep49_c3",
            "label": "藏在雪人里的宝箱",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "mirror_sym",
    "puzzleTitle": "徽章镜面对称 (Lv.5)"
  },
  {
    "id": 50,
    "season": 5,
    "difficulty": 5,
    "title": "第 50 话 · 第五季终篇·彩虹列车大劫案",
    "shortTitle": "第 50 话 · 第五季终篇·彩虹",
    "location": "彩虹特快顶棚",
    "hook": "怪盗 U 宣告在列车过桥瞬间盗走「星辰蓝宝石」，全车厢警卫严阵以待！",
    "mainScene": "town",
    "investigateScene": "town",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 50 话新委托来啦！地点在「彩虹特快顶棚」：怪盗 U 宣告在列车过桥瞬间盗走「星辰蓝宝石」，全车厢警卫严阵以待！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 5 位：怪盗 U、河马列车长、马尔济斯局长、红狐魔术师、松鼠钟表匠。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep50_t1",
        "npcKey": "char_thief",
        "spriteKey": "char_thief",
        "speaker": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "quote": "宝石箱一直锁在马尔济斯局长手腕上，我连 3 号车厢都没踏进半步！（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep50_t2",
        "npcKey": "npc_hippo",
        "spriteKey": "char_baker",
        "speaker": "河马列车长",
        "role": "彩虹号列车长",
        "badgeColor": "#64829C",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「同款假手提箱」有关的异常动静！"
      },
      {
        "id": "ep50_t3",
        "npcKey": "npc_chief",
        "spriteKey": "char_police",
        "speaker": "马尔济斯局长",
        "role": "警局总负责人",
        "badgeColor": "#C8A438",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「紫绒降落伞扣」的痕迹！"
      },
      {
        "id": "ep50_t4",
        "npcKey": "npc_fox",
        "spriteKey": "char_thief",
        "speaker": "红狐魔术师",
        "role": "街头魔术演员",
        "badgeColor": "#D45D3A",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「彩虹特快顶棚」的事实！"
      },
      {
        "id": "ep50_t5",
        "npcKey": "npc_squirrel",
        "spriteKey": "char_brown",
        "speaker": "松鼠钟表匠",
        "role": "老街钟表店主",
        "badgeColor": "#B86B2B",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「同款假手提箱」和「紫绒降落伞扣」里！"
      }
    ],
    "clues": [
      {
        "id": "ep50_c1",
        "label": "同款假手提箱",
        "note": "上车过安检时怪盗 U 假扮列车服务生，早已在推车擦肩时调换了外箱！",
        "hint": "检查中央车厢过道。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.74,
            "ry": 0.75,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep50_c2",
        "label": "紫绒降落伞扣",
        "note": "车尾护栏上挂着怪盗 U 专属的微型折叠滑翔伞安全扣。",
        "hint": "检查右侧栏杆。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.3,
            "ry": 0.79,
            "r": 0.056
          }
        ]
      },
      {
        "id": "ep50_c3",
        "label": "终极预告函",
        "note": "假箱子里留着一张金边卡片：「最终季第 51-60 话，绿叶镇终极对决见！」",
        "hint": "检查左侧行李箱。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.62,
            "ry": 0.83,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep50_d1",
        "label": "列车时刻表",
        "note": "【干扰项】河马列车长正常核对的过桥时刻。",
        "hint": "时刻表是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.18,
            "ry": 0.84,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep50_d2",
        "label": "警局封条",
        "note": "【干扰项】马尔济斯局长贴在外箱上的封条，被怪盗用热风无损揭下重贴。",
        "hint": "封条本身是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.46,
            "ry": 0.84,
            "r": 0.056
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "char_thief",
        "key": "char_thief",
        "name": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "trait": "戴礼帽穿紫披风、擅长变装与预告函、总爱炫耀技巧",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_hippo",
        "key": "char_baker",
        "name": "河马列车长",
        "role": "彩虹号列车长",
        "badgeColor": "#64829C",
        "trait": "守时严谨、口袋里挂着黄铜怀表与检票钳",
        "isCulprit": false,
        "exoneration": "河马列车长的时间线已由现场记录与目击者交叉核实，且与关键物证「同款假手提箱」完全无关。"
      },
      {
        "id": "npc_chief",
        "key": "char_police",
        "name": "马尔济斯局长",
        "role": "警局总负责人",
        "badgeColor": "#C8A438",
        "trait": "沉稳威严、负责发布高危案件通缉与嘉奖",
        "isCulprit": false,
        "exoneration": "马尔济斯局长案发时段有确凿不在场证明，身上也没有「同款假手提箱」或「紫绒降落伞扣」的相关痕迹。"
      },
      {
        "id": "npc_fox",
        "key": "char_thief",
        "name": "红狐魔术师",
        "role": "街头魔术演员",
        "badgeColor": "#D45D3A",
        "trait": "擅长障眼法与丝巾魔术、袖口常藏闪光纸屑",
        "isCulprit": false,
        "exoneration": "红狐魔术师的证言与其他证人完全吻合，已被物证「同款假手提箱」和「紫绒降落伞扣」逻辑排除。"
      },
      {
        "id": "npc_squirrel",
        "key": "char_brown",
        "name": "松鼠钟表匠",
        "role": "老街钟表店主",
        "badgeColor": "#B86B2B",
        "trait": "手指灵巧、常携带精密螺丝刀与齿轮润滑油",
        "isCulprit": false,
        "exoneration": "松鼠钟表匠的时间线已由现场记录与目击者交叉核实，且与关键物证「同款假手提箱」完全无关。"
      }
    ],
    "culpritId": "char_thief",
    "culpritName": "怪盗 U",
    "culpritKey": "char_thief",
    "deduction": {
      "question": "结合全部 5 位嫌疑人的口供与关键物证「同款假手提箱」「紫绒降落伞扣」「终极预告函」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep50_ded_ok",
          "text": "「同款假手提箱」与「紫绒降落伞扣」直接戳穿了怪盗 U的不在场谎言，再结合「终极预告函」形成完整铁证链，真凶必是怪盗 U！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定怪盗 U的双重矛盾！"
        },
        {
          "id": "ep50_ded_w1",
          "text": "仅凭干扰项「列车时刻表」就能断定是河马列车长干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「列车时刻表」只是现场干扰项，且河马列车长有明确不在场证明！"
        },
        {
          "id": "ep50_ded_w2",
          "text": "因为马尔济斯局长当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 50 话结案！下一话预告：第 51 话《警局机密档案失窃案》等待解锁！",
    "contraRounds": [
      {
        "lie": "怪盗 U：「宝石箱一直锁在马尔济斯局长手腕上，我连 3 号车厢都没踏进半步！」",
        "winText": "呼噜！等等！物证「同款假手提箱」直接证明你在说谎：上车过安检时怪盗 U 假扮列车服务生，早已在推车擦肩时调换了外箱！",
        "evidences": [
          {
            "clueId": "ep50_c1",
            "label": "同款假手提箱",
            "ok": true
          },
          {
            "clueId": "ep50_c2",
            "label": "紫绒降落伞扣",
            "ok": false
          },
          {
            "clueId": "ep50_c3",
            "label": "终极预告函",
            "ok": false
          }
        ]
      },
      {
        "lie": "怪盗 U：「列车时速 100 公里，就算我拿到宝石又能从哪跳车逃跑？」",
        "winText": "铁证如山！「紫绒降落伞扣」彻底粉碎了你的狡辩：车尾护栏上挂着怪盗 U 专属的微型折叠滑翔伞安全扣。",
        "evidences": [
          {
            "clueId": "ep50_c1",
            "label": "同款假手提箱",
            "ok": false
          },
          {
            "clueId": "ep50_c2",
            "label": "紫绒降落伞扣",
            "ok": true
          },
          {
            "clueId": "ep50_c3",
            "label": "终极预告函",
            "ok": false
          }
        ]
      },
      {
        "lie": "怪盗 U：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「终极预告函」还原了全部真相：假箱子里留着一张金边卡片：「最终季第 51-60 话，绿叶镇终极对决见！」",
        "evidences": [
          {
            "clueId": "ep50_c1",
            "label": "同款假手提箱",
            "ok": false
          },
          {
            "clueId": "ep50_c2",
            "label": "紫绒降落伞扣",
            "ok": false
          },
          {
            "clueId": "ep50_c3",
            "label": "终极预告函",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "path_trace",
    "puzzleTitle": "箭头路线追踪 (Lv.5)"
  },
  {
    "id": 51,
    "season": 6,
    "difficulty": 6,
    "title": "第 51 话 · 警局机密档案失窃案",
    "shortTitle": "第 51 话 · 警局机密档案失窃",
    "location": "绿叶警察局档案室",
    "hook": "警局记录怪盗 U 全部过往行动的机密卷宗一夜之间被人抽走！",
    "mainScene": "office",
    "investigateScene": "office",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 51 话新委托来啦！地点在「绿叶警察局档案室」：警局记录怪盗 U 全部过往行动的机密卷宗一夜之间被人抽走！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 6 位：马尔济斯局长、汪汪警官、浣熊夜班保安、考拉管理员、怪盗 U、猫头鹰馆长。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep51_t1",
        "npcKey": "npc_chief",
        "spriteKey": "char_police",
        "speaker": "马尔济斯局长",
        "role": "警局总负责人",
        "badgeColor": "#C8A438",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「伪造的考拉借阅证」有关的异常动静！"
      },
      {
        "id": "ep51_t2",
        "npcKey": "char_police",
        "spriteKey": "char_police",
        "speaker": "汪汪警官",
        "role": "小镇警官",
        "badgeColor": "#3B74C4",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「紫色易容胶水」的痕迹！"
      },
      {
        "id": "ep51_t3",
        "npcKey": "npc_raccoon",
        "spriteKey": "char_police",
        "speaker": "浣熊夜班保安",
        "role": "商场与博物馆保安",
        "badgeColor": "#5D6670",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「绿叶警察局档案室」的事实！"
      },
      {
        "id": "ep51_t4",
        "npcKey": "npc_koala",
        "spriteKey": "char_brown",
        "speaker": "考拉管理员",
        "role": "小镇图书馆馆员",
        "badgeColor": "#7D8C78",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「伪造的考拉借阅证」和「紫色易容胶水」里！"
      },
      {
        "id": "ep51_t5",
        "npcKey": "char_thief",
        "spriteKey": "char_thief",
        "speaker": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "quote": "警局三道电子门全都要警官证刷卡，我一个通缉犯怎么进得来？（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep51_t6",
        "npcKey": "npc_owl",
        "spriteKey": "char_baker",
        "speaker": "猫头鹰馆长",
        "role": "绿叶博物馆馆长",
        "badgeColor": "#5E6B8A",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「伪造的考拉借阅证」有关的异常动静！"
      }
    ],
    "clues": [
      {
        "id": "ep51_c1",
        "label": "伪造的考拉借阅证",
        "note": "门禁记录 22:10 刷的是考拉管理员临时通行证，但考拉昨晚在图书馆值班！",
        "hint": "检查中央书桌。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.55,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep51_c2",
        "label": "紫色易容胶水",
        "note": "档案柜角落掉着一片怪盗 U 卸下假胡子时残留的专用胶膜。",
        "hint": "检查右侧档案柜。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.42,
            "ry": 0.84,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep51_c3",
        "label": "通风管道脚印",
        "note": "高窗通风百叶被从内侧拧松，留着紫色披风绒毛。",
        "hint": "检查左侧高窗。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.64,
            "ry": 0.85,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep51_d1",
        "label": "汪汪警官茶杯",
        "note": "【干扰项】汪汪警官加班喝剩的凉茶，指纹时间在下午 5 点。",
        "hint": "茶杯是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.22,
            "ry": 0.66,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep51_d2",
        "label": "旧通缉令海报",
        "note": "【干扰项】贴在墙上的普通旧海报。",
        "hint": "旧海报是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.83,
            "ry": 0.62,
            "r": 0.085
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_chief",
        "key": "char_police",
        "name": "马尔济斯局长",
        "role": "警局总负责人",
        "badgeColor": "#C8A438",
        "trait": "沉稳威严、负责发布高危案件通缉与嘉奖",
        "isCulprit": false,
        "exoneration": "马尔济斯局长的时间线已由现场记录与目击者交叉核实，且与关键物证「伪造的考拉借阅证」完全无关。"
      },
      {
        "id": "char_police",
        "key": "char_police",
        "name": "汪汪警官",
        "role": "小镇警官",
        "badgeColor": "#3B74C4",
        "trait": "热血正直、负责封锁现场与核对巡逻记录",
        "isCulprit": false,
        "exoneration": "汪汪警官案发时段有确凿不在场证明，身上也没有「伪造的考拉借阅证」或「紫色易容胶水」的相关痕迹。"
      },
      {
        "id": "npc_raccoon",
        "key": "char_police",
        "name": "浣熊夜班保安",
        "role": "商场与博物馆保安",
        "badgeColor": "#5D6670",
        "trait": "负责夜班巡逻、手电筒不离身、爱喝热可可",
        "isCulprit": false,
        "exoneration": "浣熊夜班保安的证言与其他证人完全吻合，已被物证「伪造的考拉借阅证」和「紫色易容胶水」逻辑排除。"
      },
      {
        "id": "npc_koala",
        "key": "char_brown",
        "name": "考拉管理员",
        "role": "小镇图书馆馆员",
        "badgeColor": "#7D8C78",
        "trait": "说话轻声细语、对借书卡登记时间一清二楚",
        "isCulprit": false,
        "exoneration": "考拉管理员的时间线已由现场记录与目击者交叉核实，且与关键物证「伪造的考拉借阅证」完全无关。"
      },
      {
        "id": "char_thief",
        "key": "char_thief",
        "name": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "trait": "戴礼帽穿紫披风、擅长变装与预告函、总爱炫耀技巧",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_owl",
        "key": "char_baker",
        "name": "猫头鹰馆长",
        "role": "绿叶博物馆馆长",
        "badgeColor": "#5E6B8A",
        "trait": "戴圆框眼镜、对文物年代和展柜钥匙极为熟悉",
        "isCulprit": false,
        "exoneration": "猫头鹰馆长的证言与其他证人完全吻合，已被物证「伪造的考拉借阅证」和「紫色易容胶水」逻辑排除。"
      }
    ],
    "culpritId": "char_thief",
    "culpritName": "怪盗 U",
    "culpritKey": "char_thief",
    "deduction": {
      "question": "结合全部 6 位嫌疑人的口供与关键物证「伪造的考拉借阅证」「紫色易容胶水」「通风管道脚印」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep51_ded_ok",
          "text": "「伪造的考拉借阅证」与「紫色易容胶水」直接戳穿了怪盗 U的不在场谎言，再结合「通风管道脚印」形成完整铁证链，真凶必是怪盗 U！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定怪盗 U的双重矛盾！"
        },
        {
          "id": "ep51_ded_w1",
          "text": "仅凭干扰项「汪汪警官茶杯」就能断定是马尔济斯局长干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「汪汪警官茶杯」只是现场干扰项，且马尔济斯局长有明确不在场证明！"
        },
        {
          "id": "ep51_ded_w2",
          "text": "因为汪汪警官当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 51 话结案！下一话预告：第 52 话《真假呼噜宝大对决》等待解锁！",
    "contraRounds": [
      {
        "lie": "怪盗 U：「警局三道电子门全都要警官证刷卡，我一个通缉犯怎么进得来？」",
        "winText": "呼噜！等等！物证「伪造的考拉借阅证」直接证明你在说谎：门禁记录 22:10 刷的是考拉管理员临时通行证，但考拉昨晚在图书馆值班！",
        "evidences": [
          {
            "clueId": "ep51_c1",
            "label": "伪造的考拉借阅证",
            "ok": true
          },
          {
            "clueId": "ep51_c2",
            "label": "紫色易容胶水",
            "ok": false
          },
          {
            "clueId": "ep51_c3",
            "label": "通风管道脚印",
            "ok": false
          }
        ]
      },
      {
        "lie": "怪盗 U：「监控显示昨晚档案室只有警局内部人员出入，根本没有外人！」",
        "winText": "铁证如山！「紫色易容胶水」彻底粉碎了你的狡辩：档案柜角落掉着一片怪盗 U 卸下假胡子时残留的专用胶膜。",
        "evidences": [
          {
            "clueId": "ep51_c1",
            "label": "伪造的考拉借阅证",
            "ok": false
          },
          {
            "clueId": "ep51_c2",
            "label": "紫色易容胶水",
            "ok": true
          },
          {
            "clueId": "ep51_c3",
            "label": "通风管道脚印",
            "ok": false
          }
        ]
      },
      {
        "lie": "怪盗 U：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「通风管道脚印」还原了全部真相：高窗通风百叶被从内侧拧松，留着紫色披风绒毛。",
        "evidences": [
          {
            "clueId": "ep51_c1",
            "label": "伪造的考拉借阅证",
            "ok": false
          },
          {
            "clueId": "ep51_c2",
            "label": "紫色易容胶水",
            "ok": false
          },
          {
            "clueId": "ep51_c3",
            "label": "通风管道脚印",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "quick_math",
    "puzzleTitle": "账单极速口算 (Lv.6)"
  },
  {
    "id": 52,
    "season": 6,
    "difficulty": 6,
    "title": "第 52 话 · 真假呼噜宝大对决",
    "shortTitle": "第 52 话 · 真假呼噜宝大对决",
    "location": "胡萝卜面包屋大厅",
    "hook": "面包屋里竟同时站着两个「呼噜宝侦探」，两人都说对方是怪盗 U 假扮的！",
    "mainScene": "bakery_clean",
    "investigateScene": "bakery_clean",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 52 话新委托来啦！地点在「胡萝卜面包屋大厅」：面包屋里竟同时站着两个「呼噜宝侦探」，两人都说对方是怪盗 U 假扮的！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 6 位：怪盗 U、小熊布朗、斗牛犬老板、红狐魔术师、狸猫道具师、见习助手豆豆。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep52_t1",
        "npcKey": "char_thief",
        "spriteKey": "char_thief",
        "speaker": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "quote": "我才是真正的呼噜宝！我最爱吃奶油草莓蛋糕，红薯派太腻了！（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep52_t2",
        "npcKey": "char_brown",
        "spriteKey": "char_brown",
        "speaker": "小熊布朗",
        "role": "侦探助手",
        "badgeColor": "#9C6B3B",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「胡萝卜面包屋大厅」的事实！"
      },
      {
        "id": "ep52_t3",
        "npcKey": "char_baker",
        "spriteKey": "char_baker",
        "speaker": "斗牛犬老板",
        "role": "胡萝卜面包屋店主",
        "badgeColor": "#C87D44",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「红薯派味觉破绽」和「笔记本颜色破绽」里！"
      },
      {
        "id": "ep52_t4",
        "npcKey": "npc_fox",
        "spriteKey": "char_thief",
        "speaker": "红狐魔术师",
        "role": "街头魔术演员",
        "badgeColor": "#D45D3A",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「胡萝卜面包屋大厅」附近！"
      },
      {
        "id": "ep52_t5",
        "npcKey": "npc_tanuki",
        "spriteKey": "char_thief",
        "speaker": "狸猫道具师",
        "role": "马戏团机关设计师",
        "badgeColor": "#8C6239",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「红薯派味觉破绽」有关的异常动静！"
      },
      {
        "id": "ep52_t6",
        "npcKey": "char_apprentice",
        "spriteKey": "char_apprentice",
        "speaker": "见习助手豆豆",
        "role": "摄影小记者",
        "badgeColor": "#5CA86E",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「笔记本颜色破绽」的痕迹！"
      }
    ],
    "clues": [
      {
        "id": "ep52_c1",
        "label": "红薯派味觉破绽",
        "note": "真呼噜宝最爱的永远是「红薯派」，绝不可能嫌红薯派腻！",
        "hint": "检查中央红薯派盘子。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.28,
            "ry": 0.82,
            "r": 0.085
          },
          {
            "rx": 0.13,
            "ry": 0.9,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep52_c2",
        "label": "笔记本颜色破绽",
        "note": "小熊布朗的案件笔记是「棕色皮面」，不是蓝色封面！",
        "hint": "检查左侧柜台。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.42,
            "ry": 0.84,
            "r": 0.085
          },
          {
            "rx": 0.31,
            "ry": 0.68,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep52_c3",
        "label": "袖口紫色暗扣",
        "note": "假呼噜宝的风衣袖口内侧露出了怪盗 U 的紫色礼服袖边。",
        "hint": "检查右侧烤炉旁反光。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.83,
            "r": 0.085
          },
          {
            "rx": 0.64,
            "ry": 0.61,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep52_d1",
        "label": "两把相似放大镜",
        "note": "【干扰项】怪盗 U 仿造了一把外形几乎一样的放大镜迷惑大家。",
        "hint": "相似放大镜是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.36,
            "ry": 0.62,
            "r": 0.056
          }
        ]
      },
      {
        "id": "ep52_d2",
        "label": "普通围裙带",
        "note": "【干扰项】斗牛犬老板系在腰上的普通围裙。",
        "hint": "围裙带是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.47,
            "ry": 0.65,
            "r": 0.056
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "char_thief",
        "key": "char_thief",
        "name": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "trait": "戴礼帽穿紫披风、擅长变装与预告函、总爱炫耀技巧",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "char_brown",
        "key": "char_brown",
        "name": "小熊布朗",
        "role": "侦探助手",
        "badgeColor": "#9C6B3B",
        "trait": "随身带案件笔记本、负责记录证言与时间线",
        "isCulprit": false,
        "exoneration": "小熊布朗的证言与其他证人完全吻合，已被物证「红薯派味觉破绽」和「笔记本颜色破绽」逻辑排除。"
      },
      {
        "id": "char_baker",
        "key": "char_baker",
        "name": "斗牛犬老板",
        "role": "胡萝卜面包屋店主",
        "badgeColor": "#C87D44",
        "trait": "烘焙高手、围裙常沾面粉、极其珍惜招牌红薯派",
        "isCulprit": false,
        "exoneration": "斗牛犬老板的时间线已由现场记录与目击者交叉核实，且与关键物证「红薯派味觉破绽」完全无关。"
      },
      {
        "id": "npc_fox",
        "key": "char_thief",
        "name": "红狐魔术师",
        "role": "街头魔术演员",
        "badgeColor": "#D45D3A",
        "trait": "擅长障眼法与丝巾魔术、袖口常藏闪光纸屑",
        "isCulprit": false,
        "exoneration": "红狐魔术师案发时段有确凿不在场证明，身上也没有「红薯派味觉破绽」或「笔记本颜色破绽」的相关痕迹。"
      },
      {
        "id": "npc_tanuki",
        "key": "char_thief",
        "name": "狸猫道具师",
        "role": "马戏团机关设计师",
        "badgeColor": "#8C6239",
        "trait": "擅长制作假箱子、弹簧机关和舞台烟雾弹",
        "isCulprit": false,
        "exoneration": "狸猫道具师的证言与其他证人完全吻合，已被物证「红薯派味觉破绽」和「笔记本颜色破绽」逻辑排除。"
      },
      {
        "id": "char_apprentice",
        "key": "char_apprentice",
        "name": "见习助手豆豆",
        "role": "摄影小记者",
        "badgeColor": "#5CA86E",
        "trait": "背着小相机四处抓拍、偶尔粗心弄乱现场",
        "isCulprit": false,
        "exoneration": "见习助手豆豆的时间线已由现场记录与目击者交叉核实，且与关键物证「红薯派味觉破绽」完全无关。"
      }
    ],
    "culpritId": "char_thief",
    "culpritName": "怪盗 U",
    "culpritKey": "char_thief",
    "deduction": {
      "question": "结合全部 6 位嫌疑人的口供与关键物证「红薯派味觉破绽」「笔记本颜色破绽」「袖口紫色暗扣」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep52_ded_ok",
          "text": "「红薯派味觉破绽」与「笔记本颜色破绽」直接戳穿了怪盗 U的不在场谎言，再结合「袖口紫色暗扣」形成完整铁证链，真凶必是怪盗 U！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定怪盗 U的双重矛盾！"
        },
        {
          "id": "ep52_ded_w1",
          "text": "仅凭干扰项「两把相似放大镜」就能断定是小熊布朗干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「两把相似放大镜」只是现场干扰项，且小熊布朗有明确不在场证明！"
        },
        {
          "id": "ep52_ded_w2",
          "text": "因为斗牛犬老板当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 52 话结案！下一话预告：第 53 话《全镇钟表倒转 1 小时》等待解锁！",
    "contraRounds": [
      {
        "lie": "怪盗 U：「我才是真正的呼噜宝！我最爱吃奶油草莓蛋糕，红薯派太腻了！」",
        "winText": "呼噜！等等！物证「红薯派味觉破绽」直接证明你在说谎：真呼噜宝最爱的永远是「红薯派」，绝不可能嫌红薯派腻！",
        "evidences": [
          {
            "clueId": "ep52_c1",
            "label": "红薯派味觉破绽",
            "ok": true
          },
          {
            "clueId": "ep52_c2",
            "label": "笔记本颜色破绽",
            "ok": false
          },
          {
            "clueId": "ep52_c3",
            "label": "袖口紫色暗扣",
            "ok": false
          }
        ]
      },
      {
        "lie": "怪盗 U：「小熊布朗，快把你那本蓝色封面的案件笔记递给我！」",
        "winText": "铁证如山！「笔记本颜色破绽」彻底粉碎了你的狡辩：小熊布朗的案件笔记是「棕色皮面」，不是蓝色封面！",
        "evidences": [
          {
            "clueId": "ep52_c1",
            "label": "红薯派味觉破绽",
            "ok": false
          },
          {
            "clueId": "ep52_c2",
            "label": "笔记本颜色破绽",
            "ok": true
          },
          {
            "clueId": "ep52_c3",
            "label": "袖口紫色暗扣",
            "ok": false
          }
        ]
      },
      {
        "lie": "怪盗 U：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「袖口紫色暗扣」还原了全部真相：假呼噜宝的风衣袖口内侧露出了怪盗 U 的紫色礼服袖边。",
        "evidences": [
          {
            "clueId": "ep52_c1",
            "label": "红薯派味觉破绽",
            "ok": false
          },
          {
            "clueId": "ep52_c2",
            "label": "笔记本颜色破绽",
            "ok": false
          },
          {
            "clueId": "ep52_c3",
            "label": "袖口紫色暗扣",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "make_target",
    "puzzleTitle": "凑数破解暗格 (Lv.6)"
  },
  {
    "id": 53,
    "season": 6,
    "difficulty": 6,
    "title": "第 53 话 · 全镇钟表倒转 1 小时",
    "shortTitle": "第 53 话 · 全镇钟表倒转 1",
    "location": "绿叶老街广场",
    "hook": "清晨全镇钟表离奇同时慢了一小时，商店、学校和火车全乱了套！",
    "mainScene": "town",
    "investigateScene": "town",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 53 话新委托来啦！地点在「绿叶老街广场」：清晨全镇钟表离奇同时慢了一小时，商店、学校和火车全乱了套！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 6 位：松鼠钟表匠、山羊老教授、河马列车长、怪盗 U、狸猫道具师、浣熊夜班保安。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep53_t1",
        "npcKey": "npc_squirrel",
        "spriteKey": "char_brown",
        "speaker": "松鼠钟表匠",
        "role": "老街钟表店主",
        "badgeColor": "#B86B2B",
        "quote": "镇上上百块钟表分散在各家各户，我一个人怎么可能一晚上全调慢？（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep53_t2",
        "npcKey": "npc_goat",
        "spriteKey": "char_brown",
        "speaker": "山羊老教授",
        "role": "天文台与历史学者",
        "badgeColor": "#8E8B7A",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「电波授时干扰器」和「松鼠工具箱编号」里！"
      },
      {
        "id": "ep53_t3",
        "npcKey": "npc_hippo",
        "spriteKey": "char_baker",
        "speaker": "河马列车长",
        "role": "彩虹号列车长",
        "badgeColor": "#64829C",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「绿叶老街广场」附近！"
      },
      {
        "id": "ep53_t4",
        "npcKey": "char_thief",
        "spriteKey": "char_thief",
        "speaker": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「电波授时干扰器」有关的异常动静！"
      },
      {
        "id": "ep53_t5",
        "npcKey": "npc_tanuki",
        "spriteKey": "char_thief",
        "speaker": "狸猫道具师",
        "role": "马戏团机关设计师",
        "badgeColor": "#8C6239",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「松鼠工具箱编号」的痕迹！"
      },
      {
        "id": "ep53_t6",
        "npcKey": "npc_raccoon",
        "spriteKey": "char_police",
        "speaker": "浣熊夜班保安",
        "role": "商场与博物馆保安",
        "badgeColor": "#5D6670",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「绿叶老街广场」的事实！"
      }
    ],
    "clues": [
      {
        "id": "ep53_c1",
        "label": "电波授时干扰器",
        "note": "广场大钟顶架着一台改装无线授时发射器，把所有电波钟统一调慢 1 小时！",
        "hint": "检查右侧邮筒/电箱。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.74,
            "ry": 0.75,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep53_c2",
        "label": "松鼠工具箱编号",
        "note": "发射器电池盖内侧贴着「松鼠钟表坊测试机 #01」标签。",
        "hint": "检查中央自行车旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.3,
            "ry": 0.79,
            "r": 0.056
          }
        ]
      },
      {
        "id": "ep53_c3",
        "label": "误触开关便条",
        "note": "松鼠原想做「夏令时一键校时」发明，结果按错方向把全镇调慢了！",
        "hint": "检查左侧店铺门口。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.7,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep53_d1",
        "label": "怀表链条",
        "note": "【干扰项】河马列车长的纯机械怀表没受电波干扰，反而帮呼噜宝发现了时间差！",
        "hint": "机械怀表是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.26,
            "ry": 0.66,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep53_d2",
        "label": "天文星历表",
        "note": "【干扰项】山羊教授手写的纸质星历，不受时钟影响。",
        "hint": "星历表是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.38,
            "ry": 0.68,
            "r": 0.056
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_squirrel",
        "key": "char_brown",
        "name": "松鼠钟表匠",
        "role": "老街钟表店主",
        "badgeColor": "#B86B2B",
        "trait": "手指灵巧、常携带精密螺丝刀与齿轮润滑油",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_goat",
        "key": "char_brown",
        "name": "山羊老教授",
        "role": "天文台与历史学者",
        "badgeColor": "#8E8B7A",
        "trait": "蓄着白胡子、喜欢用放大镜研究星图与古籍",
        "isCulprit": false,
        "exoneration": "山羊老教授的时间线已由现场记录与目击者交叉核实，且与关键物证「电波授时干扰器」完全无关。"
      },
      {
        "id": "npc_hippo",
        "key": "char_baker",
        "name": "河马列车长",
        "role": "彩虹号列车长",
        "badgeColor": "#64829C",
        "trait": "守时严谨、口袋里挂着黄铜怀表与检票钳",
        "isCulprit": false,
        "exoneration": "河马列车长案发时段有确凿不在场证明，身上也没有「电波授时干扰器」或「松鼠工具箱编号」的相关痕迹。"
      },
      {
        "id": "char_thief",
        "key": "char_thief",
        "name": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "trait": "戴礼帽穿紫披风、擅长变装与预告函、总爱炫耀技巧",
        "isCulprit": false,
        "exoneration": "怪盗 U的证言与其他证人完全吻合，已被物证「电波授时干扰器」和「松鼠工具箱编号」逻辑排除。"
      },
      {
        "id": "npc_tanuki",
        "key": "char_thief",
        "name": "狸猫道具师",
        "role": "马戏团机关设计师",
        "badgeColor": "#8C6239",
        "trait": "擅长制作假箱子、弹簧机关和舞台烟雾弹",
        "isCulprit": false,
        "exoneration": "狸猫道具师的时间线已由现场记录与目击者交叉核实，且与关键物证「电波授时干扰器」完全无关。"
      },
      {
        "id": "npc_raccoon",
        "key": "char_police",
        "name": "浣熊夜班保安",
        "role": "商场与博物馆保安",
        "badgeColor": "#5D6670",
        "trait": "负责夜班巡逻、手电筒不离身、爱喝热可可",
        "isCulprit": false,
        "exoneration": "浣熊夜班保安案发时段有确凿不在场证明，身上也没有「电波授时干扰器」或「松鼠工具箱编号」的相关痕迹。"
      }
    ],
    "culpritId": "npc_squirrel",
    "culpritName": "松鼠钟表匠",
    "culpritKey": "char_brown",
    "deduction": {
      "question": "结合全部 6 位嫌疑人的口供与关键物证「电波授时干扰器」「松鼠工具箱编号」「误触开关便条」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep53_ded_ok",
          "text": "「电波授时干扰器」与「松鼠工具箱编号」直接戳穿了松鼠钟表匠的不在场谎言，再结合「误触开关便条」形成完整铁证链，真凶必是松鼠钟表匠！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定松鼠钟表匠的双重矛盾！"
        },
        {
          "id": "ep53_ded_w1",
          "text": "仅凭干扰项「怀表链条」就能断定是山羊老教授干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「怀表链条」只是现场干扰项，且山羊老教授有明确不在场证明！"
        },
        {
          "id": "ep53_ded_w2",
          "text": "因为河马列车长当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 53 话结案！下一话预告：第 54 话《失踪的小熊布朗笔记》等待解锁！",
    "contraRounds": [
      {
        "lie": "松鼠钟表匠：「镇上上百块钟表分散在各家各户，我一个人怎么可能一晚上全调慢？」",
        "winText": "呼噜！等等！物证「电波授时干扰器」直接证明你在说谎：广场大钟顶架着一台改装无线授时发射器，把所有电波钟统一调慢 1 小时！",
        "evidences": [
          {
            "clueId": "ep53_c1",
            "label": "电波授时干扰器",
            "ok": true
          },
          {
            "clueId": "ep53_c2",
            "label": "松鼠工具箱编号",
            "ok": false
          },
          {
            "clueId": "ep53_c3",
            "label": "误触开关便条",
            "ok": false
          }
        ]
      },
      {
        "lie": "松鼠钟表匠：「我的钟表店昨晚 8 点就打烊了，根本没碰过广场大钟！」",
        "winText": "铁证如山！「松鼠工具箱编号」彻底粉碎了你的狡辩：发射器电池盖内侧贴着「松鼠钟表坊测试机 #01」标签。",
        "evidences": [
          {
            "clueId": "ep53_c1",
            "label": "电波授时干扰器",
            "ok": false
          },
          {
            "clueId": "ep53_c2",
            "label": "松鼠工具箱编号",
            "ok": true
          },
          {
            "clueId": "ep53_c3",
            "label": "误触开关便条",
            "ok": false
          }
        ]
      },
      {
        "lie": "松鼠钟表匠：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「误触开关便条」还原了全部真相：松鼠原想做「夏令时一键校时」发明，结果按错方向把全镇调慢了！",
        "evidences": [
          {
            "clueId": "ep53_c1",
            "label": "电波授时干扰器",
            "ok": false
          },
          {
            "clueId": "ep53_c2",
            "label": "松鼠工具箱编号",
            "ok": false
          },
          {
            "clueId": "ep53_c3",
            "label": "误触开关便条",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "balance_scale",
    "puzzleTitle": "证物天平推理 (Lv.6)"
  },
  {
    "id": 54,
    "season": 6,
    "difficulty": 6,
    "title": "第 54 话 · 失踪的小熊布朗笔记",
    "shortTitle": "第 54 话 · 失踪的小熊布朗笔",
    "location": "呼噜宝事务所",
    "hook": "记录全 50 话关键密码的小熊布朗笔记本被盗，书桌只留下一串加密数字！",
    "mainScene": "office",
    "investigateScene": "office",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 54 话新委托来啦！地点在「呼噜宝事务所」：记录全 50 话关键密码的小熊布朗笔记本被盗，书桌只留下一串加密数字！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 6 位：怪盗 U、猫头鹰馆长、乌龟古董商、红狐魔术师、雪貂音乐家、见习助手豆豆。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep54_t1",
        "npcKey": "char_thief",
        "spriteKey": "char_thief",
        "speaker": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「绒布手套灰痕」和「宝藏线索剪页」里！"
      },
      {
        "id": "ep54_t2",
        "npcKey": "npc_owl",
        "spriteKey": "char_baker",
        "speaker": "猫头鹰馆长",
        "role": "绿叶博物馆馆长",
        "badgeColor": "#5E6B8A",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「呼噜宝事务所」附近！"
      },
      {
        "id": "ep54_t3",
        "npcKey": "npc_turtle",
        "spriteKey": "char_brown",
        "speaker": "乌龟古董商",
        "role": "老街藏品收藏家",
        "badgeColor": "#5A8A68",
        "quote": "我一个收藏老古董的，要小熊布朗写的现代破案笔记干什么？（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep54_t4",
        "npcKey": "npc_fox",
        "spriteKey": "char_thief",
        "speaker": "红狐魔术师",
        "role": "街头魔术演员",
        "badgeColor": "#D45D3A",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「宝藏线索剪页」的痕迹！"
      },
      {
        "id": "ep54_t5",
        "npcKey": "npc_ferret",
        "spriteKey": "char_apprentice",
        "speaker": "雪貂音乐家",
        "role": "交响乐团小提琴手",
        "badgeColor": "#7B68AE",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「呼噜宝事务所」的事实！"
      },
      {
        "id": "ep54_t6",
        "npcKey": "char_apprentice",
        "spriteKey": "char_apprentice",
        "speaker": "见习助手豆豆",
        "role": "摄影小记者",
        "badgeColor": "#5CA86E",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「绒布手套灰痕」和「宝藏线索剪页」里！"
      }
    ],
    "clues": [
      {
        "id": "ep54_c1",
        "label": "绒布手套灰痕",
        "note": "事务所门把手上留着乌龟古董商特有的墨绿绒布微粒。",
        "hint": "检查左侧窗门。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.32,
            "ry": 0.66,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep54_c2",
        "label": "宝藏线索剪页",
        "note": "笔记本里唯独少了第 29 话「古宅藏宝图坐标」那一页！",
        "hint": "检查中央书桌。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.42,
            "ry": 0.84,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep54_c3",
        "label": "古董店收据",
        "note": "楼梯口掉着一张半小时前开出的「龟壳古董行」货单。",
        "hint": "检查右侧书架下。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.66,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep54_d1",
        "label": "紫色小纸鹤",
        "note": "【干扰项】这是豆豆折着玩的普通手工纸鹤，并非怪盗 U 留下的。",
        "hint": "纸鹤是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.22,
            "ry": 0.66,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep54_d2",
        "label": "干掉的钢笔",
        "note": "【干扰项】书桌上早已没墨的备用钢笔。",
        "hint": "旧钢笔是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.68,
            "ry": 0.66,
            "r": 0.085
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "char_thief",
        "key": "char_thief",
        "name": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "trait": "戴礼帽穿紫披风、擅长变装与预告函、总爱炫耀技巧",
        "isCulprit": false,
        "exoneration": "怪盗 U的时间线已由现场记录与目击者交叉核实，且与关键物证「绒布手套灰痕」完全无关。"
      },
      {
        "id": "npc_owl",
        "key": "char_baker",
        "name": "猫头鹰馆长",
        "role": "绿叶博物馆馆长",
        "badgeColor": "#5E6B8A",
        "trait": "戴圆框眼镜、对文物年代和展柜钥匙极为熟悉",
        "isCulprit": false,
        "exoneration": "猫头鹰馆长案发时段有确凿不在场证明，身上也没有「绒布手套灰痕」或「宝藏线索剪页」的相关痕迹。"
      },
      {
        "id": "npc_turtle",
        "key": "char_brown",
        "name": "乌龟古董商",
        "role": "老街藏品收藏家",
        "badgeColor": "#5A8A68",
        "trait": "行动稳重、随身带着绒布手套与古董放大镜",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_fox",
        "key": "char_thief",
        "name": "红狐魔术师",
        "role": "街头魔术演员",
        "badgeColor": "#D45D3A",
        "trait": "擅长障眼法与丝巾魔术、袖口常藏闪光纸屑",
        "isCulprit": false,
        "exoneration": "红狐魔术师的时间线已由现场记录与目击者交叉核实，且与关键物证「绒布手套灰痕」完全无关。"
      },
      {
        "id": "npc_ferret",
        "key": "char_apprentice",
        "name": "雪貂音乐家",
        "role": "交响乐团小提琴手",
        "badgeColor": "#7B68AE",
        "trait": "常带松香粉与乐谱夹、听觉极其敏锐",
        "isCulprit": false,
        "exoneration": "雪貂音乐家案发时段有确凿不在场证明，身上也没有「绒布手套灰痕」或「宝藏线索剪页」的相关痕迹。"
      },
      {
        "id": "char_apprentice",
        "key": "char_apprentice",
        "name": "见习助手豆豆",
        "role": "摄影小记者",
        "badgeColor": "#5CA86E",
        "trait": "背着小相机四处抓拍、偶尔粗心弄乱现场",
        "isCulprit": false,
        "exoneration": "见习助手豆豆的证言与其他证人完全吻合，已被物证「绒布手套灰痕」和「宝藏线索剪页」逻辑排除。"
      }
    ],
    "culpritId": "npc_turtle",
    "culpritName": "乌龟古董商",
    "culpritKey": "char_brown",
    "deduction": {
      "question": "结合全部 6 位嫌疑人的口供与关键物证「绒布手套灰痕」「宝藏线索剪页」「古董店收据」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep54_ded_ok",
          "text": "「绒布手套灰痕」与「宝藏线索剪页」直接戳穿了乌龟古董商的不在场谎言，再结合「古董店收据」形成完整铁证链，真凶必是乌龟古董商！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定乌龟古董商的双重矛盾！"
        },
        {
          "id": "ep54_ded_w1",
          "text": "仅凭干扰项「紫色小纸鹤」就能断定是怪盗 U干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「紫色小纸鹤」只是现场干扰项，且怪盗 U有明确不在场证明！"
        },
        {
          "id": "ep54_ded_w2",
          "text": "因为猫头鹰馆长当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 54 话结案！下一话预告：第 55 话《甜品王国大停电调包》等待解锁！",
    "contraRounds": [
      {
        "lie": "乌龟古董商：「我一个收藏老古董的，要小熊布朗写的现代破案笔记干什么？」",
        "winText": "呼噜！等等！物证「绒布手套灰痕」直接证明你在说谎：事务所门把手上留着乌龟古董商特有的墨绿绒布微粒。",
        "evidences": [
          {
            "clueId": "ep54_c1",
            "label": "绒布手套灰痕",
            "ok": true
          },
          {
            "clueId": "ep54_c2",
            "label": "宝藏线索剪页",
            "ok": false
          },
          {
            "clueId": "ep54_c3",
            "label": "古董店收据",
            "ok": false
          }
        ]
      },
      {
        "lie": "乌龟古董商：「我今天一整天都在古董店擦花瓶，根本没上过事务所二楼！」",
        "winText": "铁证如山！「宝藏线索剪页」彻底粉碎了你的狡辩：笔记本里唯独少了第 29 话「古宅藏宝图坐标」那一页！",
        "evidences": [
          {
            "clueId": "ep54_c1",
            "label": "绒布手套灰痕",
            "ok": false
          },
          {
            "clueId": "ep54_c2",
            "label": "宝藏线索剪页",
            "ok": true
          },
          {
            "clueId": "ep54_c3",
            "label": "古董店收据",
            "ok": false
          }
        ]
      },
      {
        "lie": "乌龟古董商：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「古董店收据」还原了全部真相：楼梯口掉着一张半小时前开出的「龟壳古董行」货单。",
        "evidences": [
          {
            "clueId": "ep54_c1",
            "label": "绒布手套灰痕",
            "ok": false
          },
          {
            "clueId": "ep54_c2",
            "label": "宝藏线索剪页",
            "ok": false
          },
          {
            "clueId": "ep54_c3",
            "label": "古董店收据",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "number_sort",
    "puzzleTitle": "极速档案编号 (Lv.6)"
  },
  {
    "id": 55,
    "season": 6,
    "difficulty": 6,
    "title": "第 55 话 · 甜品王国大停电调包",
    "shortTitle": "第 55 话 · 甜品王国大停电调",
    "location": "胡萝卜甜品博览馆",
    "hook": "全国甜品博览会开幕式上，巨型黄金蛋糕雕像在熄灯 10 秒后变成泡沫模型！",
    "mainScene": "bakery_clean",
    "investigateScene": "bakery_clean",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 55 话新委托来啦！地点在「胡萝卜甜品博览馆」：全国甜品博览会开幕式上，巨型黄金蛋糕雕像在熄灯 10 秒后变成泡沫模型！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 6 位：垂耳兔甜点师、斗牛犬老板、熊猫大厨、狸猫道具师、怪盗 U、鹦鹉主持人。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep55_t1",
        "npcKey": "npc_rabbit",
        "spriteKey": "char_apprentice",
        "speaker": "垂耳兔甜点师",
        "role": "糖果工坊主厨",
        "badgeColor": "#E88AA8",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「胡萝卜甜品博览馆」附近！"
      },
      {
        "id": "ep55_t2",
        "npcKey": "char_baker",
        "spriteKey": "char_baker",
        "speaker": "斗牛犬老板",
        "role": "胡萝卜面包屋店主",
        "badgeColor": "#C87D44",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「电动升降活板」有关的异常动静！"
      },
      {
        "id": "ep55_t3",
        "npcKey": "npc_panda",
        "spriteKey": "char_baker",
        "speaker": "熊猫大厨",
        "role": "温泉旅馆主厨",
        "badgeColor": "#454A52",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「遥控灯光同步器」的痕迹！"
      },
      {
        "id": "ep55_t4",
        "npcKey": "npc_tanuki",
        "spriteKey": "char_thief",
        "speaker": "狸猫道具师",
        "role": "马戏团机关设计师",
        "badgeColor": "#8C6239",
        "quote": "10 秒钟连拆展柜玻璃都不够，我怎么可能把 50 公斤蛋糕雕像换掉？（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep55_t5",
        "npcKey": "char_thief",
        "spriteKey": "char_thief",
        "speaker": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「电动升降活板」和「遥控灯光同步器」里！"
      },
      {
        "id": "ep55_t6",
        "npcKey": "npc_parrot",
        "spriteKey": "char_apprentice",
        "speaker": "鹦鹉主持人",
        "role": "小镇舞台司仪",
        "badgeColor": "#D84E5A",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「胡萝卜甜品博览馆」附近！"
      }
    ],
    "clues": [
      {
        "id": "ep55_c1",
        "label": "电动升降活板",
        "note": "展台正下方装有狸猫设计的电动翻转暗板，1 秒就能把真假雕像对调！",
        "hint": "检查中央台面下方。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.28,
            "ry": 0.82,
            "r": 0.085
          },
          {
            "rx": 0.13,
            "ry": 0.9,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep55_c2",
        "label": "遥控灯光同步器",
        "note": "控台按钮连着暗板马达，一按熄灯暗板就自动翻转！",
        "hint": "检查右侧烤炉/控台。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.42,
            "ry": 0.84,
            "r": 0.085
          },
          {
            "rx": 0.31,
            "ry": 0.68,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep55_c3",
        "label": "泡沫碎屑",
        "note": "狸猫道具包拉链缝里夹着几粒和假雕像完全一样的白色泡沫球。",
        "hint": "检查左下角地面。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.83,
            "r": 0.085
          },
          {
            "rx": 0.64,
            "ry": 0.61,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep55_d1",
        "label": "裱花奶油袋",
        "note": "【干扰项】垂耳兔甜点师开幕前补妆蛋糕留下的普通裱花袋。",
        "hint": "奶油袋是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.36,
            "ry": 0.62,
            "r": 0.056
          }
        ]
      },
      {
        "id": "ep55_d2",
        "label": "竹炭烤盘",
        "note": "【干扰项】熊猫大厨参展作品的普通底座。",
        "hint": "烤盘是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.47,
            "ry": 0.65,
            "r": 0.056
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_rabbit",
        "key": "char_apprentice",
        "name": "垂耳兔甜点师",
        "role": "糖果工坊主厨",
        "badgeColor": "#E88AA8",
        "trait": "擅长裱花与水果塔、随身带草莓香精小瓶",
        "isCulprit": false,
        "exoneration": "垂耳兔甜点师案发时段有确凿不在场证明，身上也没有「电动升降活板」或「遥控灯光同步器」的相关痕迹。"
      },
      {
        "id": "char_baker",
        "key": "char_baker",
        "name": "斗牛犬老板",
        "role": "胡萝卜面包屋店主",
        "badgeColor": "#C87D44",
        "trait": "烘焙高手、围裙常沾面粉、极其珍惜招牌红薯派",
        "isCulprit": false,
        "exoneration": "斗牛犬老板的证言与其他证人完全吻合，已被物证「电动升降活板」和「遥控灯光同步器」逻辑排除。"
      },
      {
        "id": "npc_panda",
        "key": "char_baker",
        "name": "熊猫大厨",
        "role": "温泉旅馆主厨",
        "badgeColor": "#454A52",
        "trait": "擅长竹筒饭与热汤、腰间别着竹制调味勺",
        "isCulprit": false,
        "exoneration": "熊猫大厨的时间线已由现场记录与目击者交叉核实，且与关键物证「电动升降活板」完全无关。"
      },
      {
        "id": "npc_tanuki",
        "key": "char_thief",
        "name": "狸猫道具师",
        "role": "马戏团机关设计师",
        "badgeColor": "#8C6239",
        "trait": "擅长制作假箱子、弹簧机关和舞台烟雾弹",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "char_thief",
        "key": "char_thief",
        "name": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "trait": "戴礼帽穿紫披风、擅长变装与预告函、总爱炫耀技巧",
        "isCulprit": false,
        "exoneration": "怪盗 U的证言与其他证人完全吻合，已被物证「电动升降活板」和「遥控灯光同步器」逻辑排除。"
      },
      {
        "id": "npc_parrot",
        "key": "char_apprentice",
        "name": "鹦鹉主持人",
        "role": "小镇舞台司仪",
        "badgeColor": "#D84E5A",
        "trait": "嗓门洪亮、羽毛鲜艳、总爱在后台彩排台词",
        "isCulprit": false,
        "exoneration": "鹦鹉主持人的时间线已由现场记录与目击者交叉核实，且与关键物证「电动升降活板」完全无关。"
      }
    ],
    "culpritId": "npc_tanuki",
    "culpritName": "狸猫道具师",
    "culpritKey": "char_thief",
    "deduction": {
      "question": "结合全部 6 位嫌疑人的口供与关键物证「电动升降活板」「遥控灯光同步器」「泡沫碎屑」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep55_ded_ok",
          "text": "「电动升降活板」与「遥控灯光同步器」直接戳穿了狸猫道具师的不在场谎言，再结合「泡沫碎屑」形成完整铁证链，真凶必是狸猫道具师！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定狸猫道具师的双重矛盾！"
        },
        {
          "id": "ep55_ded_w1",
          "text": "仅凭干扰项「裱花奶油袋」就能断定是垂耳兔甜点师干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「裱花奶油袋」只是现场干扰项，且垂耳兔甜点师有明确不在场证明！"
        },
        {
          "id": "ep55_ded_w2",
          "text": "因为斗牛犬老板当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 55 话结案！下一话预告：第 56 话《交响乐团消失的指挥棒》等待解锁！",
    "contraRounds": [
      {
        "lie": "狸猫道具师：「10 秒钟连拆展柜玻璃都不够，我怎么可能把 50 公斤蛋糕雕像换掉？」",
        "winText": "呼噜！等等！物证「电动升降活板」直接证明你在说谎：展台正下方装有狸猫设计的电动翻转暗板，1 秒就能把真假雕像对调！",
        "evidences": [
          {
            "clueId": "ep55_c1",
            "label": "电动升降活板",
            "ok": true
          },
          {
            "clueId": "ep55_c2",
            "label": "遥控灯光同步器",
            "ok": false
          },
          {
            "clueId": "ep55_c3",
            "label": "泡沫碎屑",
            "ok": false
          }
        ]
      },
      {
        "lie": "狸猫道具师：「我负责的是舞台灯光，一直在二楼控台根本没下过一楼展台！」",
        "winText": "铁证如山！「遥控灯光同步器」彻底粉碎了你的狡辩：控台按钮连着暗板马达，一按熄灯暗板就自动翻转！",
        "evidences": [
          {
            "clueId": "ep55_c1",
            "label": "电动升降活板",
            "ok": false
          },
          {
            "clueId": "ep55_c2",
            "label": "遥控灯光同步器",
            "ok": true
          },
          {
            "clueId": "ep55_c3",
            "label": "泡沫碎屑",
            "ok": false
          }
        ]
      },
      {
        "lie": "狸猫道具师：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「泡沫碎屑」还原了全部真相：狸猫道具包拉链缝里夹着几粒和假雕像完全一样的白色泡沫球。",
        "evidences": [
          {
            "clueId": "ep55_c1",
            "label": "电动升降活板",
            "ok": false
          },
          {
            "clueId": "ep55_c2",
            "label": "遥控灯光同步器",
            "ok": false
          },
          {
            "clueId": "ep55_c3",
            "label": "泡沫碎屑",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "missing_op",
    "puzzleTitle": "算式符号机关 (Lv.6)"
  },
  {
    "id": 56,
    "season": 6,
    "difficulty": 6,
    "title": "第 56 话 · 交响乐团消失的指挥棒",
    "shortTitle": "第 56 话 · 交响乐团消失的指",
    "location": "绿叶大剧院后台",
    "hook": "镇庆交响音乐会开演在即，百年象牙镶金指挥棒不翼而飞！",
    "mainScene": "office",
    "investigateScene": "office",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 56 话新委托来啦！地点在「绿叶大剧院后台」：镇庆交响音乐会开演在即，百年象牙镶金指挥棒不翼而飞！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 6 位：雪貂音乐家、鹦鹉主持人、梅花鹿画家、考拉管理员、猫头鹰馆长、怪盗 U。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep56_t1",
        "npcKey": "npc_ferret",
        "spriteKey": "char_apprentice",
        "speaker": "雪貂音乐家",
        "role": "交响乐团小提琴手",
        "badgeColor": "#7B68AE",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「红茶渍丝绒盒」有关的异常动静！"
      },
      {
        "id": "ep56_t2",
        "npcKey": "npc_parrot",
        "spriteKey": "char_apprentice",
        "speaker": "鹦鹉主持人",
        "role": "小镇舞台司仪",
        "badgeColor": "#D84E5A",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「手写乐谱修正页」的痕迹！"
      },
      {
        "id": "ep56_t3",
        "npcKey": "npc_deer",
        "spriteKey": "char_apprentice",
        "speaker": "梅花鹿画家",
        "role": "美术馆驻场画家",
        "badgeColor": "#C68B59",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「绿叶大剧院后台」的事实！"
      },
      {
        "id": "ep56_t4",
        "npcKey": "npc_koala",
        "spriteKey": "char_brown",
        "speaker": "考拉管理员",
        "role": "小镇图书馆馆员",
        "badgeColor": "#7D8C78",
        "quote": "我是管乐谱档案的，指挥棒一直归乐团团长保管，我碰都碰不到！（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep56_t5",
        "npcKey": "npc_owl",
        "spriteKey": "char_baker",
        "speaker": "猫头鹰馆长",
        "role": "绿叶博物馆馆长",
        "badgeColor": "#5E6B8A",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「绿叶大剧院后台」附近！"
      },
      {
        "id": "ep56_t6",
        "npcKey": "char_thief",
        "spriteKey": "char_thief",
        "speaker": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「红茶渍丝绒盒」有关的异常动静！"
      }
    ],
    "clues": [
      {
        "id": "ep56_c1",
        "label": "红茶渍丝绒盒",
        "note": "空指挥棒盒内衬沾着一滴考拉最爱喝的伯爵红茶。",
        "hint": "检查中央桌面。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.28,
            "ry": 0.82,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep56_c2",
        "label": "手写乐谱修正页",
        "note": "考拉发现镇庆总谱漏印了最后一页，慌忙拿走指挥棒拖延开演好补印！",
        "hint": "检查右侧书架。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.26,
            "ry": 0.58,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep56_c3",
        "label": "夹在总谱里的指挥棒",
        "note": "档案推车最底层的总谱夹缝里露出了金光闪闪的指挥棒柄！",
        "hint": "检查左侧窗台旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.57,
            "ry": 0.62,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep56_d1",
        "label": "松香粉末",
        "note": "【干扰项】后台到处都是乐手们正常擦琴弓飘落的松香粉。",
        "hint": "松香粉是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.22,
            "ry": 0.66,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep56_d2",
        "label": "彩色羽毛",
        "note": "【干扰项】鹦鹉主持人彩排时掉落的普通羽毛。",
        "hint": "羽毛是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.68,
            "ry": 0.81,
            "r": 0.085
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_ferret",
        "key": "char_apprentice",
        "name": "雪貂音乐家",
        "role": "交响乐团小提琴手",
        "badgeColor": "#7B68AE",
        "trait": "常带松香粉与乐谱夹、听觉极其敏锐",
        "isCulprit": false,
        "exoneration": "雪貂音乐家的证言与其他证人完全吻合，已被物证「红茶渍丝绒盒」和「手写乐谱修正页」逻辑排除。"
      },
      {
        "id": "npc_parrot",
        "key": "char_apprentice",
        "name": "鹦鹉主持人",
        "role": "小镇舞台司仪",
        "badgeColor": "#D84E5A",
        "trait": "嗓门洪亮、羽毛鲜艳、总爱在后台彩排台词",
        "isCulprit": false,
        "exoneration": "鹦鹉主持人的时间线已由现场记录与目击者交叉核实，且与关键物证「红茶渍丝绒盒」完全无关。"
      },
      {
        "id": "npc_deer",
        "key": "char_apprentice",
        "name": "梅花鹿画家",
        "role": "美术馆驻场画家",
        "badgeColor": "#C68B59",
        "trait": "指尖常沾水彩颜料、背着木制写生画板",
        "isCulprit": false,
        "exoneration": "梅花鹿画家案发时段有确凿不在场证明，身上也没有「红茶渍丝绒盒」或「手写乐谱修正页」的相关痕迹。"
      },
      {
        "id": "npc_koala",
        "key": "char_brown",
        "name": "考拉管理员",
        "role": "小镇图书馆馆员",
        "badgeColor": "#7D8C78",
        "trait": "说话轻声细语、对借书卡登记时间一清二楚",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_owl",
        "key": "char_baker",
        "name": "猫头鹰馆长",
        "role": "绿叶博物馆馆长",
        "badgeColor": "#5E6B8A",
        "trait": "戴圆框眼镜、对文物年代和展柜钥匙极为熟悉",
        "isCulprit": false,
        "exoneration": "猫头鹰馆长的时间线已由现场记录与目击者交叉核实，且与关键物证「红茶渍丝绒盒」完全无关。"
      },
      {
        "id": "char_thief",
        "key": "char_thief",
        "name": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "trait": "戴礼帽穿紫披风、擅长变装与预告函、总爱炫耀技巧",
        "isCulprit": false,
        "exoneration": "怪盗 U案发时段有确凿不在场证明，身上也没有「红茶渍丝绒盒」或「手写乐谱修正页」的相关痕迹。"
      }
    ],
    "culpritId": "npc_koala",
    "culpritName": "考拉管理员",
    "culpritKey": "char_brown",
    "deduction": {
      "question": "结合全部 6 位嫌疑人的口供与关键物证「红茶渍丝绒盒」「手写乐谱修正页」「夹在总谱里的指挥棒」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep56_ded_ok",
          "text": "「红茶渍丝绒盒」与「手写乐谱修正页」直接戳穿了考拉管理员的不在场谎言，再结合「夹在总谱里的指挥棒」形成完整铁证链，真凶必是考拉管理员！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定考拉管理员的双重矛盾！"
        },
        {
          "id": "ep56_ded_w1",
          "text": "仅凭干扰项「松香粉末」就能断定是雪貂音乐家干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「松香粉末」只是现场干扰项，且雪貂音乐家有明确不在场证明！"
        },
        {
          "id": "ep56_ded_w2",
          "text": "因为鹦鹉主持人当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 56 话结案！下一话预告：第 57 话《港口失踪的秘密集装箱》等待解锁！",
    "contraRounds": [
      {
        "lie": "考拉管理员：「我是管乐谱档案的，指挥棒一直归乐团团长保管，我碰都碰不到！」",
        "winText": "呼噜！等等！物证「红茶渍丝绒盒」直接证明你在说谎：空指挥棒盒内衬沾着一滴考拉最爱喝的伯爵红茶。",
        "evidences": [
          {
            "clueId": "ep56_c1",
            "label": "红茶渍丝绒盒",
            "ok": true
          },
          {
            "clueId": "ep56_c2",
            "label": "手写乐谱修正页",
            "ok": false
          },
          {
            "clueId": "ep56_c3",
            "label": "夹在总谱里的指挥棒",
            "ok": false
          }
        ]
      },
      {
        "lie": "考拉管理员：「音乐会延迟开演对我又没好处，我拿指挥棒干嘛？」",
        "winText": "铁证如山！「手写乐谱修正页」彻底粉碎了你的狡辩：考拉发现镇庆总谱漏印了最后一页，慌忙拿走指挥棒拖延开演好补印！",
        "evidences": [
          {
            "clueId": "ep56_c1",
            "label": "红茶渍丝绒盒",
            "ok": false
          },
          {
            "clueId": "ep56_c2",
            "label": "手写乐谱修正页",
            "ok": true
          },
          {
            "clueId": "ep56_c3",
            "label": "夹在总谱里的指挥棒",
            "ok": false
          }
        ]
      },
      {
        "lie": "考拉管理员：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「夹在总谱里的指挥棒」还原了全部真相：档案推车最底层的总谱夹缝里露出了金光闪闪的指挥棒柄！",
        "evidences": [
          {
            "clueId": "ep56_c1",
            "label": "红茶渍丝绒盒",
            "ok": false
          },
          {
            "clueId": "ep56_c2",
            "label": "手写乐谱修正页",
            "ok": false
          },
          {
            "clueId": "ep56_c3",
            "label": "夹在总谱里的指挥棒",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "color_stroop",
    "puzzleTitle": "彩虹文字陷阱 (Lv.6)"
  },
  {
    "id": 57,
    "season": 6,
    "difficulty": 6,
    "title": "第 57 话 · 港口失踪的秘密集装箱",
    "shortTitle": "第 57 话 · 港口失踪的秘密集",
    "location": "海风港口货运区",
    "hook": "运往绿叶博物馆的 7 号文物集装箱在码头一夜蒸发，吊车记录却是空的！",
    "mainScene": "town",
    "investigateScene": "town",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 57 话新委托来啦！地点在「海风港口货运区」：运往绿叶博物馆的 7 号文物集装箱在码头一夜蒸发，吊车记录却是空的！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 6 位：水獭船长、河马列车长、斑马检票员、浣熊夜班保安、怪盗 U、乌龟古董商。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep57_t1",
        "npcKey": "npc_otter",
        "spriteKey": "char_baker",
        "speaker": "水獭船长",
        "role": "海风港口渡轮船长",
        "badgeColor": "#3C8DAD",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「未干黄色油漆刷」的痕迹！"
      },
      {
        "id": "ep57_t2",
        "npcKey": "npc_hippo",
        "spriteKey": "char_baker",
        "speaker": "河马列车长",
        "role": "彩虹号列车长",
        "badgeColor": "#64829C",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「海风港口货运区」的事实！"
      },
      {
        "id": "ep57_t3",
        "npcKey": "npc_zebra",
        "spriteKey": "char_police",
        "speaker": "斑马检票员",
        "role": "游乐园入口检票员",
        "badgeColor": "#4E5460",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「漆改的「9号」标牌」和「未干黄色油漆刷」里！"
      },
      {
        "id": "ep57_t4",
        "npcKey": "npc_raccoon",
        "spriteKey": "char_police",
        "speaker": "浣熊夜班保安",
        "role": "商场与博物馆保安",
        "badgeColor": "#5D6670",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「海风港口货运区」附近！"
      },
      {
        "id": "ep57_t5",
        "npcKey": "char_thief",
        "spriteKey": "char_thief",
        "speaker": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "quote": "重达 5 吨的铁皮集装箱，吊车没动过，难不成我能扛着跑？（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep57_t6",
        "npcKey": "npc_turtle",
        "spriteKey": "char_brown",
        "speaker": "乌龟古董商",
        "role": "老街藏品收藏家",
        "badgeColor": "#5A8A68",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「未干黄色油漆刷」的痕迹！"
      }
    ],
    "clues": [
      {
        "id": "ep57_c1",
        "label": "漆改的「9号」标牌",
        "note": "根本没搬走！怪盗 U 用油漆把 7 号箱刷成了「9 号普通香蕉箱」留在原地！",
        "hint": "检查右侧蓝箱侧面。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.74,
            "ry": 0.75,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep57_c2",
        "label": "未干黄色油漆刷",
        "note": "码头角落的邮筒后藏着沾满新鲜黄漆的长柄滚刷。",
        "hint": "检查左侧店铺旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.3,
            "ry": 0.79,
            "r": 0.056
          }
        ]
      },
      {
        "id": "ep57_c3",
        "label": "紫绒通风口绳",
        "note": "9 号箱顶部锁扣上系着怪盗 U 准备趁夜转移文物的紫绳。",
        "hint": "检查中央自行车旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.7,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep57_d1",
        "label": "空白吊车日志",
        "note": "【干扰项】吊车确实一整晚都没启动，反而印证箱子根本没被吊走！",
        "hint": "吊车日志是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.26,
            "ry": 0.66,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep57_d2",
        "label": "海鸥羽毛",
        "note": "【干扰项】码头随处可见的普通白羽毛。",
        "hint": "海鸥羽毛是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.38,
            "ry": 0.82,
            "r": 0.056
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "npc_otter",
        "key": "char_baker",
        "name": "水獭船长",
        "role": "海风港口渡轮船长",
        "badgeColor": "#3C8DAD",
        "trait": "常年戴水手帽、鞋底总沾着细海沙与贝壳碎",
        "isCulprit": false,
        "exoneration": "水獭船长的时间线已由现场记录与目击者交叉核实，且与关键物证「漆改的「9号」标牌」完全无关。"
      },
      {
        "id": "npc_hippo",
        "key": "char_baker",
        "name": "河马列车长",
        "role": "彩虹号列车长",
        "badgeColor": "#64829C",
        "trait": "守时严谨、口袋里挂着黄铜怀表与检票钳",
        "isCulprit": false,
        "exoneration": "河马列车长案发时段有确凿不在场证明，身上也没有「漆改的「9号」标牌」或「未干黄色油漆刷」的相关痕迹。"
      },
      {
        "id": "npc_zebra",
        "key": "char_police",
        "name": "斑马检票员",
        "role": "游乐园入口检票员",
        "badgeColor": "#4E5460",
        "trait": "目光犀利、能记住每位入园游客的手环颜色",
        "isCulprit": false,
        "exoneration": "斑马检票员的证言与其他证人完全吻合，已被物证「漆改的「9号」标牌」和「未干黄色油漆刷」逻辑排除。"
      },
      {
        "id": "npc_raccoon",
        "key": "char_police",
        "name": "浣熊夜班保安",
        "role": "商场与博物馆保安",
        "badgeColor": "#5D6670",
        "trait": "负责夜班巡逻、手电筒不离身、爱喝热可可",
        "isCulprit": false,
        "exoneration": "浣熊夜班保安的时间线已由现场记录与目击者交叉核实，且与关键物证「漆改的「9号」标牌」完全无关。"
      },
      {
        "id": "char_thief",
        "key": "char_thief",
        "name": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "trait": "戴礼帽穿紫披风、擅长变装与预告函、总爱炫耀技巧",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_turtle",
        "key": "char_brown",
        "name": "乌龟古董商",
        "role": "老街藏品收藏家",
        "badgeColor": "#5A8A68",
        "trait": "行动稳重、随身带着绒布手套与古董放大镜",
        "isCulprit": false,
        "exoneration": "乌龟古董商的证言与其他证人完全吻合，已被物证「漆改的「9号」标牌」和「未干黄色油漆刷」逻辑排除。"
      }
    ],
    "culpritId": "char_thief",
    "culpritName": "怪盗 U",
    "culpritKey": "char_thief",
    "deduction": {
      "question": "结合全部 6 位嫌疑人的口供与关键物证「漆改的「9号」标牌」「未干黄色油漆刷」「紫绒通风口绳」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep57_ded_ok",
          "text": "「漆改的「9号」标牌」与「未干黄色油漆刷」直接戳穿了怪盗 U的不在场谎言，再结合「紫绒通风口绳」形成完整铁证链，真凶必是怪盗 U！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定怪盗 U的双重矛盾！"
        },
        {
          "id": "ep57_ded_w1",
          "text": "仅凭干扰项「空白吊车日志」就能断定是水獭船长干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「空白吊车日志」只是现场干扰项，且水獭船长有明确不在场证明！"
        },
        {
          "id": "ep57_ded_w2",
          "text": "因为河马列车长当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 57 话结案！下一话预告：第 58 话《绿叶镇地下暗道密码》等待解锁！",
    "contraRounds": [
      {
        "lie": "怪盗 U：「重达 5 吨的铁皮集装箱，吊车没动过，难不成我能扛着跑？」",
        "winText": "呼噜！等等！物证「漆改的「9号」标牌」直接证明你在说谎：根本没搬走！怪盗 U 用油漆把 7 号箱刷成了「9 号普通香蕉箱」留在原地！",
        "evidences": [
          {
            "clueId": "ep57_c1",
            "label": "漆改的「9号」标牌",
            "ok": true
          },
          {
            "clueId": "ep57_c2",
            "label": "未干黄色油漆刷",
            "ok": false
          },
          {
            "clueId": "ep57_c3",
            "label": "紫绒通风口绳",
            "ok": false
          }
        ]
      },
      {
        "lie": "怪盗 U：「7 号泊位空空如也，说明货船根本还没卸货嘛！」",
        "winText": "铁证如山！「未干黄色油漆刷」彻底粉碎了你的狡辩：码头角落的邮筒后藏着沾满新鲜黄漆的长柄滚刷。",
        "evidences": [
          {
            "clueId": "ep57_c1",
            "label": "漆改的「9号」标牌",
            "ok": false
          },
          {
            "clueId": "ep57_c2",
            "label": "未干黄色油漆刷",
            "ok": true
          },
          {
            "clueId": "ep57_c3",
            "label": "紫绒通风口绳",
            "ok": false
          }
        ]
      },
      {
        "lie": "怪盗 U：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「紫绒通风口绳」还原了全部真相：9 号箱顶部锁扣上系着怪盗 U 准备趁夜转移文物的紫绳。",
        "evidences": [
          {
            "clueId": "ep57_c1",
            "label": "漆改的「9号」标牌",
            "ok": false
          },
          {
            "clueId": "ep57_c2",
            "label": "未干黄色油漆刷",
            "ok": false
          },
          {
            "clueId": "ep57_c3",
            "label": "紫绒通风口绳",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "odd_category",
    "puzzleTitle": "证物分类排除 (Lv.6)"
  },
  {
    "id": 58,
    "season": 6,
    "difficulty": 6,
    "title": "第 58 话 · 绿叶镇地下暗道密码",
    "shortTitle": "第 58 话 · 绿叶镇地下暗道密",
    "location": "老街地下密室入口",
    "hook": "呼噜宝追踪怪盗 U 来到绿叶镇百年地下暗道，四道线索锁住了真实去向！",
    "mainScene": "office",
    "investigateScene": "office",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 58 话新委托来啦！地点在「老街地下密室入口」：呼噜宝追踪怪盗 U 来到绿叶镇百年地下暗道，四道线索锁住了真实去向！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 6 位：怪盗 U、山羊老教授、松鼠钟表匠、猫头鹰馆长、马尔济斯局长、狸猫道具师。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep58_t1",
        "npcKey": "char_thief",
        "spriteKey": "char_thief",
        "speaker": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「老街地下密室入口」的事实！"
      },
      {
        "id": "ep58_t2",
        "npcKey": "npc_goat",
        "spriteKey": "char_brown",
        "speaker": "山羊老教授",
        "role": "天文台与历史学者",
        "badgeColor": "#8E8B7A",
        "quote": "这地下暗道荒废一百年了，我虽然研究历史但从来没下来过！（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep58_t3",
        "npcKey": "npc_squirrel",
        "spriteKey": "char_brown",
        "speaker": "松鼠钟表匠",
        "role": "老街钟表店主",
        "badgeColor": "#B86B2B",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「老街地下密室入口」附近！"
      },
      {
        "id": "ep58_t4",
        "npcKey": "npc_owl",
        "spriteKey": "char_baker",
        "speaker": "猫头鹰馆长",
        "role": "绿叶博物馆馆长",
        "badgeColor": "#5E6B8A",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「新鲜粉笔标号」有关的异常动静！"
      },
      {
        "id": "ep58_t5",
        "npcKey": "npc_chief",
        "spriteKey": "char_police",
        "speaker": "马尔济斯局长",
        "role": "警局总负责人",
        "badgeColor": "#C8A438",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「天文台手电筒」的痕迹！"
      },
      {
        "id": "ep58_t6",
        "npcKey": "npc_tanuki",
        "spriteKey": "char_thief",
        "speaker": "狸猫道具师",
        "role": "马戏团机关设计师",
        "badgeColor": "#8C6239",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「老街地下密室入口」的事实！"
      }
    ],
    "clues": [
      {
        "id": "ep58_c1",
        "label": "新鲜粉笔标号",
        "note": "暗道石碑上的方向箭头是用现代白色粉笔刚画上去的！",
        "hint": "检查中央石桌。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.28,
            "ry": 0.68,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep58_c2",
        "label": "天文台手电筒",
        "note": "暗道岔路口掉着一只印有「山顶天文台」字样的强光手电。",
        "hint": "检查左侧窗台/石壁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.42,
            "ry": 0.84,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep58_c3",
        "label": "保护文物封条",
        "note": "原来山羊教授提前发现暗道直通博物馆，偷偷设下假机关防怪盗 U！",
        "hint": "检查右侧书架/石壁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.68,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep58_d1",
        "label": "百年蜘蛛网",
        "note": "【干扰项】未被打扰的左侧死胡同通道口积满厚蜘蛛网。",
        "hint": "蜘蛛网是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.22,
            "ry": 0.66,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep58_d2",
        "label": "旧铜币",
        "note": "【干扰项】地上散落的古代普通铜钱。",
        "hint": "旧铜币是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.68,
            "ry": 0.81,
            "r": 0.085
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "char_thief",
        "key": "char_thief",
        "name": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "trait": "戴礼帽穿紫披风、擅长变装与预告函、总爱炫耀技巧",
        "isCulprit": false,
        "exoneration": "怪盗 U案发时段有确凿不在场证明，身上也没有「新鲜粉笔标号」或「天文台手电筒」的相关痕迹。"
      },
      {
        "id": "npc_goat",
        "key": "char_brown",
        "name": "山羊老教授",
        "role": "天文台与历史学者",
        "badgeColor": "#8E8B7A",
        "trait": "蓄着白胡子、喜欢用放大镜研究星图与古籍",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_squirrel",
        "key": "char_brown",
        "name": "松鼠钟表匠",
        "role": "老街钟表店主",
        "badgeColor": "#B86B2B",
        "trait": "手指灵巧、常携带精密螺丝刀与齿轮润滑油",
        "isCulprit": false,
        "exoneration": "松鼠钟表匠的时间线已由现场记录与目击者交叉核实，且与关键物证「新鲜粉笔标号」完全无关。"
      },
      {
        "id": "npc_owl",
        "key": "char_baker",
        "name": "猫头鹰馆长",
        "role": "绿叶博物馆馆长",
        "badgeColor": "#5E6B8A",
        "trait": "戴圆框眼镜、对文物年代和展柜钥匙极为熟悉",
        "isCulprit": false,
        "exoneration": "猫头鹰馆长案发时段有确凿不在场证明，身上也没有「新鲜粉笔标号」或「天文台手电筒」的相关痕迹。"
      },
      {
        "id": "npc_chief",
        "key": "char_police",
        "name": "马尔济斯局长",
        "role": "警局总负责人",
        "badgeColor": "#C8A438",
        "trait": "沉稳威严、负责发布高危案件通缉与嘉奖",
        "isCulprit": false,
        "exoneration": "马尔济斯局长的证言与其他证人完全吻合，已被物证「新鲜粉笔标号」和「天文台手电筒」逻辑排除。"
      },
      {
        "id": "npc_tanuki",
        "key": "char_thief",
        "name": "狸猫道具师",
        "role": "马戏团机关设计师",
        "badgeColor": "#8C6239",
        "trait": "擅长制作假箱子、弹簧机关和舞台烟雾弹",
        "isCulprit": false,
        "exoneration": "狸猫道具师的时间线已由现场记录与目击者交叉核实，且与关键物证「新鲜粉笔标号」完全无关。"
      }
    ],
    "culpritId": "npc_goat",
    "culpritName": "山羊老教授",
    "culpritKey": "char_brown",
    "deduction": {
      "question": "结合全部 6 位嫌疑人的口供与关键物证「新鲜粉笔标号」「天文台手电筒」「保护文物封条」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep58_ded_ok",
          "text": "「新鲜粉笔标号」与「天文台手电筒」直接戳穿了山羊老教授的不在场谎言，再结合「保护文物封条」形成完整铁证链，真凶必是山羊老教授！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定山羊老教授的双重矛盾！"
        },
        {
          "id": "ep58_ded_w1",
          "text": "仅凭干扰项「百年蜘蛛网」就能断定是怪盗 U干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「百年蜘蛛网」只是现场干扰项，且怪盗 U有明确不在场证明！"
        },
        {
          "id": "ep58_ded_w2",
          "text": "因为松鼠钟表匠当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 58 话结案！下一话预告：第 59 话《决战前夜·五重假预告函》等待解锁！",
    "contraRounds": [
      {
        "lie": "山羊老教授：「这地下暗道荒废一百年了，我虽然研究历史但从来没下来过！」",
        "winText": "呼噜！等等！物证「新鲜粉笔标号」直接证明你在说谎：暗道石碑上的方向箭头是用现代白色粉笔刚画上去的！",
        "evidences": [
          {
            "clueId": "ep58_c1",
            "label": "新鲜粉笔标号",
            "ok": true
          },
          {
            "clueId": "ep58_c2",
            "label": "天文台手电筒",
            "ok": false
          },
          {
            "clueId": "ep58_c3",
            "label": "保护文物封条",
            "ok": false
          }
        ]
      },
      {
        "lie": "山羊老教授：「石壁上的密码刻痕是古代工匠留的，和我没有任何关系！」",
        "winText": "铁证如山！「天文台手电筒」彻底粉碎了你的狡辩：暗道岔路口掉着一只印有「山顶天文台」字样的强光手电。",
        "evidences": [
          {
            "clueId": "ep58_c1",
            "label": "新鲜粉笔标号",
            "ok": false
          },
          {
            "clueId": "ep58_c2",
            "label": "天文台手电筒",
            "ok": true
          },
          {
            "clueId": "ep58_c3",
            "label": "保护文物封条",
            "ok": false
          }
        ]
      },
      {
        "lie": "山羊老教授：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「保护文物封条」还原了全部真相：原来山羊教授提前发现暗道直通博物馆，偷偷设下假机关防怪盗 U！",
        "evidences": [
          {
            "clueId": "ep58_c1",
            "label": "新鲜粉笔标号",
            "ok": false
          },
          {
            "clueId": "ep58_c2",
            "label": "天文台手电筒",
            "ok": false
          },
          {
            "clueId": "ep58_c3",
            "label": "保护文物封条",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "pair_match",
    "puzzleTitle": "侦探道具连连看 (Lv.6)"
  },
  {
    "id": 59,
    "season": 6,
    "difficulty": 6,
    "title": "第 59 话 · 决战前夜·五重假预告函",
    "shortTitle": "第 59 话 · 决战前夜·五重假",
    "location": "绿叶商业街中心",
    "hook": "全镇五个地标同时收到怪盗 U 的预告函，究竟哪一个才是真正目标？",
    "mainScene": "town",
    "investigateScene": "town",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 59 话新委托来啦！地点在「绿叶商业街中心」：全镇五个地标同时收到怪盗 U 的预告函，究竟哪一个才是真正目标？"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 6 位：怪盗 U、企鹅邮差、红狐魔术师、鹦鹉主持人、马尔济斯局长、见习助手豆豆。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep59_t1",
        "npcKey": "char_thief",
        "spriteKey": "char_thief",
        "speaker": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "quote": "五封预告函全是我的亲笔杰作，呼噜宝你有本事就五个地方同时守着！（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep59_t2",
        "npcKey": "npc_penguin",
        "spriteKey": "char_police",
        "speaker": "企鹅邮差",
        "role": "小镇快递员",
        "badgeColor": "#3B92B8",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「绿叶商业街中心」附近！"
      },
      {
        "id": "ep59_t3",
        "npcKey": "npc_fox",
        "spriteKey": "char_thief",
        "speaker": "红狐魔术师",
        "role": "街头魔术演员",
        "badgeColor": "#D45D3A",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「藏头暗码信纸」有关的异常动静！"
      },
      {
        "id": "ep59_t4",
        "npcKey": "npc_parrot",
        "spriteKey": "char_apprentice",
        "speaker": "鹦鹉主持人",
        "role": "小镇舞台司仪",
        "badgeColor": "#D84E5A",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「真正的水印纸」的痕迹！"
      },
      {
        "id": "ep59_t5",
        "npcKey": "npc_chief",
        "spriteKey": "char_police",
        "speaker": "马尔济斯局长",
        "role": "警局总负责人",
        "badgeColor": "#C8A438",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「绿叶商业街中心」的事实！"
      },
      {
        "id": "ep59_t6",
        "npcKey": "char_apprentice",
        "spriteKey": "char_apprentice",
        "speaker": "见习助手豆豆",
        "role": "摄影小记者",
        "badgeColor": "#5CA86E",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「藏头暗码信纸」和「真正的水印纸」里！"
      }
    ],
    "clues": [
      {
        "id": "ep59_c1",
        "label": "藏头暗码信纸",
        "note": "把五封信的首字连起来读，竟然拼出「幸福胡萝卜塔」！",
        "hint": "检查右侧蓝色邮筒。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.74,
            "ry": 0.75,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep59_c2",
        "label": "真正的水印纸",
        "note": "四封是普通复印纸，唯独指向「幸福胡萝卜塔」的那封带真金边水印！",
        "hint": "检查中央自行车旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.3,
            "ry": 0.79,
            "r": 0.056
          }
        ]
      },
      {
        "id": "ep59_c3",
        "label": "调虎离山地图",
        "note": "街角掉落怪盗 U 标着「把警力全引去港口」的路线草图。",
        "hint": "检查左侧店铺旁。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.7,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep59_d1",
        "label": "四封普通复印函",
        "note": "【干扰项】用来分散汪汪警官警力的普通诱饵信。",
        "hint": "复印函是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.16,
            "ry": 0.82,
            "r": 0.085
          }
        ]
      },
      {
        "id": "ep59_d2",
        "label": "街头演出传单",
        "note": "【干扰项】红狐魔术师发放的常规演出传单。",
        "hint": "演出传单是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.38,
            "ry": 0.68,
            "r": 0.056
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "char_thief",
        "key": "char_thief",
        "name": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "trait": "戴礼帽穿紫披风、擅长变装与预告函、总爱炫耀技巧",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_penguin",
        "key": "char_police",
        "name": "企鹅邮差",
        "role": "小镇快递员",
        "badgeColor": "#3B92B8",
        "trait": "走起路来摇摇摆摆、记得每家每户的投递时刻",
        "isCulprit": false,
        "exoneration": "企鹅邮差的时间线已由现场记录与目击者交叉核实，且与关键物证「藏头暗码信纸」完全无关。"
      },
      {
        "id": "npc_fox",
        "key": "char_thief",
        "name": "红狐魔术师",
        "role": "街头魔术演员",
        "badgeColor": "#D45D3A",
        "trait": "擅长障眼法与丝巾魔术、袖口常藏闪光纸屑",
        "isCulprit": false,
        "exoneration": "红狐魔术师案发时段有确凿不在场证明，身上也没有「藏头暗码信纸」或「真正的水印纸」的相关痕迹。"
      },
      {
        "id": "npc_parrot",
        "key": "char_apprentice",
        "name": "鹦鹉主持人",
        "role": "小镇舞台司仪",
        "badgeColor": "#D84E5A",
        "trait": "嗓门洪亮、羽毛鲜艳、总爱在后台彩排台词",
        "isCulprit": false,
        "exoneration": "鹦鹉主持人的证言与其他证人完全吻合，已被物证「藏头暗码信纸」和「真正的水印纸」逻辑排除。"
      },
      {
        "id": "npc_chief",
        "key": "char_police",
        "name": "马尔济斯局长",
        "role": "警局总负责人",
        "badgeColor": "#C8A438",
        "trait": "沉稳威严、负责发布高危案件通缉与嘉奖",
        "isCulprit": false,
        "exoneration": "马尔济斯局长的时间线已由现场记录与目击者交叉核实，且与关键物证「藏头暗码信纸」完全无关。"
      },
      {
        "id": "char_apprentice",
        "key": "char_apprentice",
        "name": "见习助手豆豆",
        "role": "摄影小记者",
        "badgeColor": "#5CA86E",
        "trait": "背着小相机四处抓拍、偶尔粗心弄乱现场",
        "isCulprit": false,
        "exoneration": "见习助手豆豆案发时段有确凿不在场证明，身上也没有「藏头暗码信纸」或「真正的水印纸」的相关痕迹。"
      }
    ],
    "culpritId": "char_thief",
    "culpritName": "怪盗 U",
    "culpritKey": "char_thief",
    "deduction": {
      "question": "结合全部 6 位嫌疑人的口供与关键物证「藏头暗码信纸」「真正的水印纸」「调虎离山地图」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep59_ded_ok",
          "text": "「藏头暗码信纸」与「真正的水印纸」直接戳穿了怪盗 U的不在场谎言，再结合「调虎离山地图」形成完整铁证链，真凶必是怪盗 U！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定怪盗 U的双重矛盾！"
        },
        {
          "id": "ep59_ded_w1",
          "text": "仅凭干扰项「四封普通复印函」就能断定是企鹅邮差干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「四封普通复印函」只是现场干扰项，且企鹅邮差有明确不在场证明！"
        },
        {
          "id": "ep59_ded_w2",
          "text": "因为红狐魔术师当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "第 59 话结案！下一话预告：第 60 话《第60话大结局·守护幸福胡萝卜！》等待解锁！",
    "contraRounds": [
      {
        "lie": "怪盗 U：「五封预告函全是我的亲笔杰作，呼噜宝你有本事就五个地方同时守着！」",
        "winText": "呼噜！等等！物证「藏头暗码信纸」直接证明你在说谎：把五封信的首字连起来读，竟然拼出「幸福胡萝卜塔」！",
        "evidences": [
          {
            "clueId": "ep59_c1",
            "label": "藏头暗码信纸",
            "ok": true
          },
          {
            "clueId": "ep59_c2",
            "label": "真正的水印纸",
            "ok": false
          },
          {
            "clueId": "ep59_c3",
            "label": "调虎离山地图",
            "ok": false
          }
        ]
      },
      {
        "lie": "怪盗 U：「今晚我的目标一定是防卫最松懈的港口灯塔！」",
        "winText": "铁证如山！「真正的水印纸」彻底粉碎了你的狡辩：四封是普通复印纸，唯独指向「幸福胡萝卜塔」的那封带真金边水印！",
        "evidences": [
          {
            "clueId": "ep59_c1",
            "label": "藏头暗码信纸",
            "ok": false
          },
          {
            "clueId": "ep59_c2",
            "label": "真正的水印纸",
            "ok": true
          },
          {
            "clueId": "ep59_c3",
            "label": "调虎离山地图",
            "ok": false
          }
        ]
      },
      {
        "lie": "怪盗 U：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「调虎离山地图」还原了全部真相：街角掉落怪盗 U 标着「把警力全引去港口」的路线草图。",
        "evidences": [
          {
            "clueId": "ep59_c1",
            "label": "藏头暗码信纸",
            "ok": false
          },
          {
            "clueId": "ep59_c2",
            "label": "真正的水印纸",
            "ok": false
          },
          {
            "clueId": "ep59_c3",
            "label": "调虎离山地图",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "fart_timing",
    "puzzleTitle": "噗噗绝技抓拍 (Lv.6)"
  },
  {
    "id": 60,
    "season": 6,
    "difficulty": 6,
    "title": "第 60 话 · 第60话大结局·守护幸福胡萝卜！",
    "shortTitle": "第 60 话 · 第60话大结局·",
    "location": "绿叶镇幸福胡萝卜塔",
    "hook": "全 60 话终极决战！怪盗 U 集齐前五季机关，势要在今夜夺走「黄金幸福胡萝卜」！",
    "mainScene": "bakery_clean",
    "investigateScene": "bakery_clean",
    "introBeats": [
      {
        "speaker": "小熊布朗",
        "key": "char_brown",
        "text": "呼噜宝，第 60 话新委托来啦！地点在「绿叶镇幸福胡萝卜塔」：全 60 话终极决战！怪盗 U 集齐前五季机关，势要在今夜夺走「黄金幸福胡萝卜」！"
      },
      {
        "speaker": "汪汪警官",
        "key": "char_police",
        "text": "在场相关人员共有 6 位：怪盗 U、马尔济斯局长、汪汪警官、猫头鹰馆长、红狐魔术师、狸猫道具师。必须逐一询问全部人的口供再下结论！"
      },
      {
        "speaker": "呼噜宝侦探",
        "key": "char_pupu",
        "text": "嗯~呼噜呼噜，感觉有可疑的气味！先问清全员不在场证明，再进现场排查物证与干扰项！"
      }
    ],
    "testimonies": [
      {
        "id": "ep60_t1",
        "npcKey": "char_thief",
        "spriteKey": "char_thief",
        "speaker": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "quote": "哈哈哈，呼噜宝！塔顶已经被我布满机关，你根本猜不出我藏在哪一步！（我发誓自己有不在场证明！）"
      },
      {
        "id": "ep60_t2",
        "npcKey": "npc_chief",
        "spriteKey": "char_police",
        "speaker": "马尔济斯局长",
        "role": "警局总负责人",
        "badgeColor": "#C8A438",
        "quote": "我可以作证！我没碰过现场物品，但我隐约注意到了和「掉包的糖霜真品」有关的异常动静！"
      },
      {
        "id": "ep60_t3",
        "npcKey": "char_police",
        "spriteKey": "char_police",
        "speaker": "汪汪警官",
        "role": "小镇警官",
        "badgeColor": "#3B74C4",
        "quote": "请仔细查查现场吧！我当时有确凿不在场证明，绝不是我干的，留意「反向风速仪」的痕迹！"
      },
      {
        "id": "ep60_t4",
        "npcKey": "npc_owl",
        "spriteKey": "char_baker",
        "speaker": "猫头鹰馆长",
        "role": "绿叶博物馆馆长",
        "badgeColor": "#5E6B8A",
        "quote": "我全程都能互相作证！真正说谎的人肯定隐瞒了自己接触过「绿叶镇幸福胡萝卜塔」的事实！"
      },
      {
        "id": "ep60_t5",
        "npcKey": "npc_fox",
        "spriteKey": "char_thief",
        "speaker": "红狐魔术师",
        "role": "街头魔术演员",
        "badgeColor": "#D45D3A",
        "quote": "案发前一切正常，直到有人打断秩序，我敢保证线索就藏在「掉包的糖霜真品」和「反向风速仪」里！"
      },
      {
        "id": "ep60_t6",
        "npcKey": "npc_tanuki",
        "spriteKey": "char_thief",
        "speaker": "狸猫道具师",
        "role": "马戏团机关设计师",
        "badgeColor": "#8C6239",
        "quote": "我案发时一直在自己岗位上，但我记得当时看到有人鬼鬼祟祟经过「绿叶镇幸福胡萝卜塔」附近！"
      }
    ],
    "clues": [
      {
        "id": "ep60_c1",
        "label": "掉包的糖霜真品",
        "note": "呼噜宝早让斗牛犬老板做了同款糖霜模型——怪盗 U 抢走的其实是甜点模型！",
        "hint": "检查中央台面盘子。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.28,
            "ry": 0.82,
            "r": 0.085
          },
          {
            "rx": 0.13,
            "ry": 0.9,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep60_c2",
        "label": "反向风速仪",
        "note": "塔顶风向今晚逆转，怪盗 U 的热气球飞艇根本飞不出绿叶广场！",
        "hint": "检查右侧烤炉/风口。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.42,
            "ry": 0.84,
            "r": 0.085
          },
          {
            "rx": 0.31,
            "ry": 0.68,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep60_c3",
        "label": "全季铁证档案",
        "note": "小熊布朗掏出 60 话完整案件笔记，把怪盗 U 所有退路彻底封死！",
        "hint": "检查左侧蓝丝带/档案。",
        "isDistractor": false,
        "hitboxes": [
          {
            "rx": 0.56,
            "ry": 0.83,
            "r": 0.085
          },
          {
            "rx": 0.64,
            "ry": 0.61,
            "r": 0.08
          }
        ]
      },
      {
        "id": "ep60_d1",
        "label": "烟雾诱饵弹",
        "note": "【干扰项】怪盗 U 扔出的彩色烟雾弹，已被呼噜宝的噗噗绝技吹散！",
        "hint": "烟雾弹是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.36,
            "ry": 0.62,
            "r": 0.056
          }
        ]
      },
      {
        "id": "ep60_d2",
        "label": "假飞艇遥控器",
        "note": "【干扰项】只是用来虚张声势的空壳玩具遥控器。",
        "hint": "假遥控器是干扰项。",
        "isDistractor": true,
        "hitboxes": [
          {
            "rx": 0.47,
            "ry": 0.65,
            "r": 0.056
          }
        ]
      }
    ],
    "suspects": [
      {
        "id": "char_thief",
        "key": "char_thief",
        "name": "怪盗 U",
        "role": "神秘怪盗",
        "badgeColor": "#6B42A8",
        "trait": "戴礼帽穿紫披风、擅长变装与预告函、总爱炫耀技巧",
        "isCulprit": true,
        "exoneration": ""
      },
      {
        "id": "npc_chief",
        "key": "char_police",
        "name": "马尔济斯局长",
        "role": "警局总负责人",
        "badgeColor": "#C8A438",
        "trait": "沉稳威严、负责发布高危案件通缉与嘉奖",
        "isCulprit": false,
        "exoneration": "马尔济斯局长案发时段有确凿不在场证明，身上也没有「掉包的糖霜真品」或「反向风速仪」的相关痕迹。"
      },
      {
        "id": "char_police",
        "key": "char_police",
        "name": "汪汪警官",
        "role": "小镇警官",
        "badgeColor": "#3B74C4",
        "trait": "热血正直、负责封锁现场与核对巡逻记录",
        "isCulprit": false,
        "exoneration": "汪汪警官的证言与其他证人完全吻合，已被物证「掉包的糖霜真品」和「反向风速仪」逻辑排除。"
      },
      {
        "id": "npc_owl",
        "key": "char_baker",
        "name": "猫头鹰馆长",
        "role": "绿叶博物馆馆长",
        "badgeColor": "#5E6B8A",
        "trait": "戴圆框眼镜、对文物年代和展柜钥匙极为熟悉",
        "isCulprit": false,
        "exoneration": "猫头鹰馆长的时间线已由现场记录与目击者交叉核实，且与关键物证「掉包的糖霜真品」完全无关。"
      },
      {
        "id": "npc_fox",
        "key": "char_thief",
        "name": "红狐魔术师",
        "role": "街头魔术演员",
        "badgeColor": "#D45D3A",
        "trait": "擅长障眼法与丝巾魔术、袖口常藏闪光纸屑",
        "isCulprit": false,
        "exoneration": "红狐魔术师案发时段有确凿不在场证明，身上也没有「掉包的糖霜真品」或「反向风速仪」的相关痕迹。"
      },
      {
        "id": "npc_tanuki",
        "key": "char_thief",
        "name": "狸猫道具师",
        "role": "马戏团机关设计师",
        "badgeColor": "#8C6239",
        "trait": "擅长制作假箱子、弹簧机关和舞台烟雾弹",
        "isCulprit": false,
        "exoneration": "狸猫道具师的证言与其他证人完全吻合，已被物证「掉包的糖霜真品」和「反向风速仪」逻辑排除。"
      }
    ],
    "culpritId": "char_thief",
    "culpritName": "怪盗 U",
    "culpritKey": "char_thief",
    "deduction": {
      "question": "结合全部 6 位嫌疑人的口供与关键物证「掉包的糖霜真品」「反向风速仪」「全季铁证档案」，哪条推理链条唯一成立？",
      "options": [
        {
          "id": "ep60_ded_ok",
          "text": "「掉包的糖霜真品」与「反向风速仪」直接戳穿了怪盗 U的不在场谎言，再结合「全季铁证档案」形成完整铁证链，真凶必是怪盗 U！",
          "ok": true,
          "feedback": "呼噜呼噜~逻辑严密！已排除干扰项并锁定怪盗 U的双重矛盾！"
        },
        {
          "id": "ep60_ded_w1",
          "text": "仅凭干扰项「烟雾诱饵弹」就能断定是马尔济斯局长干的，不用核对其他人证言。",
          "ok": false,
          "feedback": "不对！「烟雾诱饵弹」只是现场干扰项，且马尔济斯局长有明确不在场证明！"
        },
        {
          "id": "ep60_ded_w2",
          "text": "因为汪汪警官当时离现场最近，凭直觉猜就是他干的。",
          "ok": false,
          "feedback": "侦探绝不能靠直觉乱猜！必须用物证直接戳穿嫌疑人本人的口供谎言！"
        }
      ]
    },
    "continuityTease": "恭喜通关《呼噜宝侦探》全 6 季 60 话终极推理大结局！",
    "contraRounds": [
      {
        "lie": "怪盗 U：「哈哈哈，呼噜宝！塔顶已经被我布满机关，你根本猜不出我藏在哪一步！」",
        "winText": "呼噜！等等！物证「掉包的糖霜真品」直接证明你在说谎：呼噜宝早让斗牛犬老板做了同款糖霜模型——怪盗 U 抢走的其实是甜点模型！",
        "evidences": [
          {
            "clueId": "ep60_c1",
            "label": "掉包的糖霜真品",
            "ok": true
          },
          {
            "clueId": "ep60_c2",
            "label": "反向风速仪",
            "ok": false
          },
          {
            "clueId": "ep60_c3",
            "label": "全季铁证档案",
            "ok": false
          }
        ]
      },
      {
        "lie": "怪盗 U：「黄金胡萝卜已经在我手里了，你追不上我的飞艇！」",
        "winText": "铁证如山！「反向风速仪」彻底粉碎了你的狡辩：塔顶风向今晚逆转，怪盗 U 的热气球飞艇根本飞不出绿叶广场！",
        "evidences": [
          {
            "clueId": "ep60_c1",
            "label": "掉包的糖霜真品",
            "ok": false
          },
          {
            "clueId": "ep60_c2",
            "label": "反向风速仪",
            "ok": true
          },
          {
            "clueId": "ep60_c3",
            "label": "全季铁证档案",
            "ok": false
          }
        ]
      },
      {
        "lie": "怪盗 U：「就算那样，你们也没有我作案动机或手法的最终铁证！」",
        "winText": "最后一击！「全季铁证档案」还原了全部真相：小熊布朗掏出 60 话完整案件笔记，把怪盗 U 所有退路彻底封死！",
        "evidences": [
          {
            "clueId": "ep60_c1",
            "label": "掉包的糖霜真品",
            "ok": false
          },
          {
            "clueId": "ep60_c2",
            "label": "反向风速仪",
            "ok": false
          },
          {
            "clueId": "ep60_c3",
            "label": "全季铁证档案",
            "ok": true
          }
        ]
      }
    ],
    "puzzleType": "safe_dial",
    "puzzleTitle": "齿轮转盘校准 (Lv.6)"
  },
  ...buildExtendedEpisodes([...BLUEPRINTS_S07_S18, ...BLUEPRINTS_S19_S30])
];