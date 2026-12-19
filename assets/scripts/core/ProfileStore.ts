import { AvatarConfig, GameMode, PlayerProfile } from './Types';

export interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const STORAGE_KEY_PREFIX = 'hulubao_profile_v1_';
const ACTIVE_PROFILE_KEY = 'hulubao_active_profile_id';

const DEFAULT_AVATAR: AvatarConfig = {
  nickname: '见习小助手',
  hairStyle: 'round',
  outfitColor: 'sky',
  badgeId: 'badge_newbie',
};

export function createDefaultProfile(profileId: string, nickname?: string): PlayerProfile {
  return {
    profileId,
    avatar: { ...DEFAULT_AVATAR, nickname: nickname ?? DEFAULT_AVATAR.nickname },
    mode: 'pure',
    coins: 0,
    unlockedEpisodes: [1],
    completedEpisodes: [],
    bestInferenceScore: {},
    bestMazeScore: {},
    collectedButtMarks: [],
    foundDucklings: [],
    unlockedFinishingMoves: [],
    unlockedCharacterCards: ['card_pupu', 'card_brown'],
    unlockedBgmIds: ['bgm_office'],
    unlockedVoiceIds: [],
    completedSideQuests: [],
    updatedAt: Date.now(),
  };
}

/**
 * Per-member isolated profile storage.
 * On WeChat Mini Game runtime, pass an adapter backed by wx.getStorageSync / wx.setStorageSync.
 */
export class ProfileStore {
  private readonly storage: StorageAdapter;

  constructor(storage?: StorageAdapter) {
    if (storage) {
      this.storage = storage;
    } else if (typeof localStorage !== 'undefined') {
      this.storage = {
        getItem: (k) => localStorage.getItem(k),
        setItem: (k, v) => localStorage.setItem(k, v),
      };
    } else {
      const mem = new Map<string, string>();
      this.storage = {
        getItem: (k) => mem.get(k) ?? null,
        setItem: (k, v) => {
          mem.set(k, v);
        },
      };
    }
  }

  getActiveProfileId(): string {
    return this.storage.getItem(ACTIVE_PROFILE_KEY) ?? 'member_1';
  }

  switchProfile(profileId: string): PlayerProfile {
    this.storage.setItem(ACTIVE_PROFILE_KEY, profileId);
    return this.loadProfile(profileId);
  }

  loadProfile(profileId = this.getActiveProfileId()): PlayerProfile {
    const raw = this.storage.getItem(`${STORAGE_KEY_PREFIX}${profileId}`);
    if (!raw) {
      const created = createDefaultProfile(profileId);
      this.saveProfile(created);
      return created;
    }
    try {
      const parsed = JSON.parse(raw) as PlayerProfile;
      return { ...createDefaultProfile(profileId), ...parsed };
    } catch {
      return createDefaultProfile(profileId);
    }
  }

  saveProfile(profile: PlayerProfile): void {
    profile.updatedAt = Date.now();
    this.storage.setItem(`${STORAGE_KEY_PREFIX}${profile.profileId}`, JSON.stringify(profile));
  }

  setMode(profileId: string, mode: GameMode): PlayerProfile {
    const p = this.loadProfile(profileId);
    p.mode = mode;
    this.saveProfile(p);
    return p;
  }

  updateAvatar(profileId: string, avatar: Partial<AvatarConfig>): PlayerProfile {
    const p = this.loadProfile(profileId);
    p.avatar = { ...p.avatar, ...avatar };
    this.saveProfile(p);
    return p;
  }
}
