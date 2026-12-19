import { PlayerProfile } from '../../../scripts/core/Types';

export type NotebookCategory = 'finishing_move' | 'character_card' | 'bgm' | 'voice';

export interface NotebookCatalogItem {
  id: string;
  category: NotebookCategory;
  name: string;
  coinCost: number;
  isRare?: boolean;
}

/**
 * Secret Notebook (秘密侦探手册) economy matching Switch original parity (139 items total):
 * - 39 finishing moves (unlocked via 0-39 / 40-69 / 70-99 / 100 inference tiers)
 * - 35 character cards (40 coins normal / 120 coins rare)
 * - 20 BGM tracks (100 coins each)
 * - 45 voice clips (80 coins each)
 */
export const NOTEBOOK_TOTALS = {
  finishingMoves: 39,
  characterCards: 35,
  bgmTracks: 20,
  voiceClips: 45,
  total: 139,
} as const;

export const NOTEBOOK_PRICES = {
  characterCardNormal: 40,
  characterCardRare: 120,
  bgmTrack: 100,
  voiceClip: 80,
} as const;

export class NotebookManager {
  getProgress(profile: PlayerProfile): { collected: number; total: number; ratio: number } {
    const collected =
      profile.unlockedFinishingMoves.length +
      profile.unlockedCharacterCards.length +
      profile.unlockedBgmIds.length +
      profile.unlockedVoiceIds.length;
    return {
      collected,
      total: NOTEBOOK_TOTALS.total,
      ratio: Math.min(1, collected / NOTEBOOK_TOTALS.total),
    };
  }

  purchaseItem(
    profile: PlayerProfile,
    item: NotebookCatalogItem
  ): { ok: boolean; error?: string; remainingCoins: number } {
    const list = this.getTargetList(profile, item.category);
    if (list.includes(item.id)) {
      return { ok: false, error: '已经解锁过啦', remainingCoins: profile.coins };
    }
    if (profile.coins < item.coinCost) {
      return { ok: false, error: '金币还不够哦，可以去秘密手册重玩迷宫攒金币！', remainingCoins: profile.coins };
    }
    profile.coins -= item.coinCost;
    list.push(item.id);
    return { ok: true, remainingCoins: profile.coins };
  }

  private getTargetList(profile: PlayerProfile, category: NotebookCategory): string[] {
    switch (category) {
      case 'finishing_move':
        return profile.unlockedFinishingMoves;
      case 'character_card':
        return profile.unlockedCharacterCards;
      case 'bgm':
        return profile.unlockedBgmIds;
      case 'voice':
        return profile.unlockedVoiceIds;
    }
  }
}
