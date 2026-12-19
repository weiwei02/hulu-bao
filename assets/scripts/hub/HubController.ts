import { AudioManager } from '../core/AudioManager';
import { BundleLoader } from '../core/BundleLoader';
import { findGameById, getActiveGames } from '../core/GameRegistry';
import { ProfileStore } from '../core/ProfileStore';
import { MiniGameEntry, PlayerProfile } from '../core/Types';

/**
 * Main Hub controller for hulu-bao.
 * Renders available games, manages member profile switching, and triggers on-demand Asset Bundle loading.
 */
export class HubController {
  readonly profiles: ProfileStore;
  readonly bundles: BundleLoader;
  readonly audio: AudioManager;

  constructor(profiles?: ProfileStore, bundles?: BundleLoader, audio?: AudioManager) {
    this.profiles = profiles ?? new ProfileStore();
    this.bundles = bundles ?? new BundleLoader();
    this.audio = audio ?? new AudioManager();
  }

  listAvailableGames(): MiniGameEntry[] {
    return getActiveGames();
  }

  getCurrentProfile(): PlayerProfile {
    return this.profiles.loadProfile();
  }

  switchMember(profileId: string): PlayerProfile {
    return this.profiles.switchProfile(profileId);
  }

  async launchGame(
    gameId: string,
    onProgress?: (ratio: number) => void
  ): Promise<{ ok: boolean; bundleName?: string; error?: string }> {
    const game = findGameById(gameId);
    if (!game) {
      return { ok: false, error: `Unknown game: ${gameId}` };
    }
    if (game.status !== 'active') {
      return { ok: false, error: `Game not ready yet: ${game.title}` };
    }
    const loadResult = await this.bundles.loadBundle(game.bundleName, onProgress);
    if (loadResult.status !== 'loaded') {
      return {
        ok: false,
        bundleName: game.bundleName,
        error: loadResult.errorMessage ?? 'Bundle load failed',
      };
    }
    return { ok: true, bundleName: game.bundleName };
  }
}
