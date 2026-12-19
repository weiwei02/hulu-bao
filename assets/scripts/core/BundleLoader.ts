import { BundleDescriptor } from './Types';

export interface BundleLoadState {
  bundleName: string;
  status: 'idle' | 'loading' | 'loaded' | 'error';
  progress: number;
  errorMessage?: string;
}

/**
 * Asset Bundle manifest matching GDD V2.1 subpackage budgets.
 * In Cocos Creator 3.x runtime, replace the adapter hook with `assetManager.loadBundle`.
 */
export const BUNDLE_MANIFEST: Record<string, BundleDescriptor> = {
  'pupu-detective-core': {
    bundleName: 'pupu-detective-core',
    budgetMB: 3.5,
    entryScene: 'DetectiveMain',
    description: '通用侦探 UI、相机取景框、迷宫引擎、秘密手册与第 1 话全资源',
    preloadPriority: 1,
  },
  ep02: { bundleName: 'ep02', budgetMB: 2.0, entryScene: 'Episode02', description: '第 2 话 消失的甜蜜胡萝卜蛋糕', preloadPriority: 2 },
  ep03: { bundleName: 'ep03', budgetMB: 2.0, entryScene: 'Episode03', description: '第 3 话 小偷的甜蜜秘密', preloadPriority: 3 },
  ep04: { bundleName: 'ep04', budgetMB: 2.0, entryScene: 'Episode04', description: '第 4 话 怪盗布噜再度现身！', preloadPriority: 4 },
  ep05: { bundleName: 'ep05', budgetMB: 2.0, entryScene: 'Episode05', description: '第 5 话 失踪的考古大师？', preloadPriority: 5 },
  ep06: { bundleName: 'ep06', budgetMB: 2.0, entryScene: 'Episode06', description: '第 6 话 守护幸福胡萝卜！', preloadPriority: 6 },
};

export type BundleLoadAdapter = (
  bundleName: string,
  onProgress: (ratio: number) => void
) => Promise<void>;

export class BundleLoader {
  private readonly states = new Map<string, BundleLoadState>();
  private readonly adapter: BundleLoadAdapter;

  constructor(adapter?: BundleLoadAdapter) {
    this.adapter =
      adapter ??
      (async (_name, onProgress) => {
        onProgress(1);
      });
  }

  getState(bundleName: string): BundleLoadState {
    return (
      this.states.get(bundleName) ?? {
        bundleName,
        status: 'idle',
        progress: 0,
      }
    );
  }

  async loadBundle(bundleName: string, onProgress?: (ratio: number) => void): Promise<BundleLoadState> {
    const existing = this.states.get(bundleName);
    if (existing?.status === 'loaded') {
      return existing;
    }
    const state: BundleLoadState = { bundleName, status: 'loading', progress: 0 };
    this.states.set(bundleName, state);
    try {
      await this.adapter(bundleName, (ratio) => {
        state.progress = Math.max(0, Math.min(1, ratio));
        onProgress?.(state.progress);
      });
      state.status = 'loaded';
      state.progress = 1;
    } catch (err) {
      state.status = 'error';
      state.errorMessage = err instanceof Error ? err.message : String(err);
    }
    return { ...state };
  }

  /** Background-preload the next episode without blocking current play. */
  preloadNextEpisode(currentEpisodeId: number): Promise<BundleLoadState | null> {
    const nextName = `ep0${currentEpisodeId + 1}`;
    if (!BUNDLE_MANIFEST[nextName]) {
      return Promise.resolve(null);
    }
    return this.loadBundle(nextName);
  }
}
