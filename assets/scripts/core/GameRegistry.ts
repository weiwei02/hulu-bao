import { MiniGameEntry } from './Types';

/**
 * Hub registry for the hulu-bao multi-game WeChat Mini Game platform.
 * Main package budget: <= 3.2 MB. Each game loads on demand via Asset Bundles.
 */
export const GAME_REGISTRY: MiniGameEntry[] = [
  {
    id: 'pupu-detective',
    title: '呼噜宝侦探',
    subtitle: '6 话推理解谜 · 拍照搜证 · 机关迷宫追捕',
    bundleName: 'pupu-detective-core',
    coreBudgetMB: 3.5,
    episodeBundles: ['ep02', 'ep03', 'ep04', 'ep05', 'ep06'],
    status: 'active',
  },
  {
    id: 'memory-flip',
    title: '记忆翻翻乐',
    subtitle: '规划中：轻量专注力训练小游戏',
    bundleName: 'memory-flip',
    coreBudgetMB: 2.0,
    status: 'planned',
  },
  {
    id: 'starlight-math-maze',
    title: '星空数字迷宫',
    subtitle: '规划中：加减乘图形规律挑战',
    bundleName: 'starlight-math-maze',
    coreBudgetMB: 2.5,
    status: 'planned',
  },
];

export function getActiveGames(): MiniGameEntry[] {
  return GAME_REGISTRY.filter((g) => g.status === 'active');
}

export function findGameById(id: string): MiniGameEntry | undefined {
  return GAME_REGISTRY.find((g) => g.id === id);
}
