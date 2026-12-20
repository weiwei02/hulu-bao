/**
 * 《呼噜宝侦探》经济与成长配置（P0 + P1 完整闭环）
 * 纯 TypeScript 零引擎依赖，可直接在 Node 回归测试与 Cocos 运行时复用。
 */

export interface DetectiveRankDef {
  id: string;
  title: string;
  badge: string;
  minStars: number;
  rewardCoins: number;
  colorHex: string;
}

export type ShopCategory = 'magnifier' | 'accessory' | 'office_decor';

export interface ShopItemDef {
  id: string;
  category: ShopCategory;
  name: string;
  icon: string;
  price: number;
  desc: string;
  /** Magnifier visual palette (for category === 'magnifier') */
  rimHex?: string;
  lensHex?: string;
  handleHex?: string;
  sparkleHex?: string;
}

export const ECONOMY_RULES = {
  INITIAL_COINS: 40,
  EP_STAR_COINS: {
    1: 30,
    2: 50,
    3: 80,
  } as Readonly<Record<number, number>>,
  /** 特别番外篇通关星级奖励（3★ 累计返还 100 金币，净消耗 20~80 金币） */
  BONUS_STAR_COINS: {
    1: 40,
    2: 65,
    3: 100,
  } as Readonly<Record<number, number>>,
  /** 特别番外篇分级定价（第1-2季 120 / 第3-4季 150 / 第5-6季 180） */
  BONUS_EPISODE_COSTS: {
    TIER_1: 120,
    TIER_2: 150,
    TIER_3: 180,
  },
  PLAYGROUND_FIRST_CLEAR_COINS: 25,
  PLAYGROUND_DAILY_RANDOM_COINS: 30,
  SEASON_CLEAR_BONUS_COINS: 150,
  TOOL_COSTS: {
    HINT_CLUE: 20,
    RED_PEN: 25,
    PUZZLE_BOOST: 30,
    PUZZLE_REROLL: 15,
    SEASON_PASS: 200,
  },
} as const;

export const DETECTIVE_RANKS: readonly DetectiveRankDef[] = [
  { id: 'rank_novice', title: '见习小侦探', badge: '🔍', minStars: 0, rewardCoins: 0, colorHex: '#5DADE2' },
  { id: 'rank_patrol', title: '绿叶镇巡查员', badge: '🛡️', minStars: 15, rewardCoins: 80, colorHex: '#58D68D' },
  { id: 'rank_bronze', title: '铜星推理师', badge: '🥉', minStars: 45, rewardCoins: 120, colorHex: '#CD7F32' },
  { id: 'rank_silver', title: '银星名侦探', badge: '🥈', minStars: 100, rewardCoins: 180, colorHex: '#7F8C8D' },
  { id: 'rank_gold', title: '金星首席侦探', badge: '🥇', minStars: 200, rewardCoins: 260, colorHex: '#D4AC0D' },
  { id: 'rank_legend', title: '传说呼噜神探', badge: '👑', minStars: 400, rewardCoins: 500, colorHex: '#8E44AD' },
];

export const SHOP_CATEGORIES: readonly { id: ShopCategory; label: string }[] = [
  { id: 'magnifier', label: '🔍 放大镜皮肤' },
  { id: 'accessory', label: '🎩 呼噜宝配饰' },
  { id: 'office_decor', label: '🏆 事务所摆件' },
];

export const SHOP_ITEMS: readonly ShopItemDef[] = [
  // Magnifier skins
  {
    id: 'mag_brass',
    category: 'magnifier',
    name: '经典黄铜放大镜',
    icon: '🔍',
    price: 0,
    desc: '侦探事务所标配黄铜边框与暖白镜片。',
    rimHex: '#C48A26',
    lensHex: '#FFFCEF',
    handleHex: '#6E4422',
  },
  {
    id: 'mag_starlight',
    category: 'magnifier',
    name: '星空水晶放大镜',
    icon: '✨',
    price: 120,
    desc: '星蓝水晶镜框附带星芒准星，勘查更清晰。',
    rimHex: '#4A89DC',
    lensHex: '#EAF4FF',
    handleHex: '#28355E',
    sparkleHex: '#74B9FF',
  },
  {
    id: 'mag_gold',
    category: 'magnifier',
    name: '传说黄金放大镜',
    icon: '👑',
    price: 240,
    desc: '首席侦探荣誉鎏金镜框，自带金色光环。',
    rimHex: '#E5B212',
    lensHex: '#FFFBE0',
    handleHex: '#8A540E',
    sparkleHex: '#F9E79F',
  },
  // HuluBao accessories
  {
    id: 'acc_none',
    category: 'accessory',
    name: '经典侦探常服',
    icon: '🕵️',
    price: 0,
    desc: '呼噜宝的经典格纹帽与风衣造型。',
  },
  {
    id: 'acc_goggles',
    category: 'accessory',
    name: '夜视推理护目镜',
    icon: '🥽',
    price: 150,
    desc: '戴在侦探帽檐上的青蓝荧光护目镜，帅气加倍！',
  },
  {
    id: 'acc_cape',
    category: 'accessory',
    name: '星辰侦探领结勋章',
    icon: '🎖️',
    price: 260,
    desc: '怪盗U都羡慕的紫金星辰勋章与披风扣饰！',
  },
  // Office / Hub decorations
  {
    id: 'decor_trophy',
    category: 'office_decor',
    name: '破案金杯陈列架',
    icon: '🏆',
    price: 180,
    desc: '陈列在大厅与事务所的黄金奖杯，见证每次完美破案。',
  },
  {
    id: 'decor_tea',
    category: 'office_decor',
    name: '小熊布朗红茶组',
    icon: '🫖',
    price: 220,
    desc: '热气腾腾的紫薯派下午茶套装，提升推理灵感！',
  },
  {
    id: 'decor_cat',
    category: 'office_decor',
    name: '幸运招财猫摆件',
    icon: '🐱',
    price: 300,
    desc: '绿叶镇老街古董铺限量招财猫，摆在事务所超可爱。',
  },
];

export function getShopItem(itemId: string): ShopItemDef | undefined {
  return SHOP_ITEMS.find((it) => it.id === itemId);
}

export function getMagnifierStyle(itemId: string): Required<Pick<ShopItemDef, 'rimHex' | 'lensHex' | 'handleHex'>> & { sparkleHex?: string } {
  const it = getShopItem(itemId);
  return {
    rimHex: it?.rimHex ?? '#C48A26',
    lensHex: it?.lensHex ?? '#FFFCEF',
    handleHex: it?.handleHex ?? '#6E4422',
    sparkleHex: it?.sparkleHex,
  };
}

export function getRankProgress(totalStars: number): {
  current: DetectiveRankDef;
  next: DetectiveRankDef | null;
  progressPct: number;
  starsToNext: number;
} {
  let current = DETECTIVE_RANKS[0];
  let next: DetectiveRankDef | null = null;
  for (let i = 0; i < DETECTIVE_RANKS.length; i++) {
    if (totalStars >= DETECTIVE_RANKS[i].minStars) {
      current = DETECTIVE_RANKS[i];
      next = DETECTIVE_RANKS[i + 1] ?? null;
    } else {
      break;
    }
  }
  if (!next) {
    return { current, next: null, progressPct: 100, starsToNext: 0 };
  }
  const span = Math.max(1, next.minStars - current.minStars);
  const gained = Math.max(0, totalStars - current.minStars);
  return {
    current,
    next,
    progressPct: Math.min(100, Math.round((gained / span) * 100)),
    starsToNext: Math.max(0, next.minStars - totalStars),
  };
}
