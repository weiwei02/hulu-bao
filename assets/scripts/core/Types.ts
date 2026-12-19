export type GameMode = 'pure' | 'challenge';

export type EpisodeStep =
  | 'intro_avatar'
  | 'town_explore'
  | 'photo_logic'
  | 'testimony_sketch'
  | 'maze_chase'
  | 'finishing_move';

export interface AvatarConfig {
  nickname: string;
  hairStyle: 'round' | 'ponytail' | 'curly' | 'cap';
  outfitColor: 'sky' | 'mint' | 'amber' | 'berry';
  badgeId: string;
}

export interface PlayerProfile {
  profileId: string;
  avatar: AvatarConfig;
  mode: GameMode;
  coins: number;
  unlockedEpisodes: number[];
  completedEpisodes: number[];
  /** Best finishing-move score (0-100) per episode. */
  bestInferenceScore: Record<number, number>;
  /** Best maze chase score per episode. */
  bestMazeScore: Record<number, number>;
  /** Collected butt mark IDs across episodes (1 fixed + 3 random per episode). */
  collectedButtMarks: string[];
  /** Collected lost duckling IDs (7 total side quest). */
  foundDucklings: string[];
  /** Unlocked Secret Notebook item IDs. */
  unlockedFinishingMoves: string[];
  unlockedCharacterCards: string[];
  unlockedBgmIds: string[];
  unlockedVoiceIds: string[];
  completedSideQuests: string[];
  updatedAt: number;
}

export interface BundleDescriptor {
  bundleName: string;
  budgetMB: number;
  entryScene: string;
  description: string;
  preloadPriority: number;
}

export interface MiniGameEntry {
  id: string;
  title: string;
  subtitle: string;
  bundleName: string;
  coreBudgetMB: number;
  episodeBundles?: string[];
  status: 'active' | 'planned';
}

export interface MazeCoord {
  x: number;
  y: number;
}

export type TileType =
  | 'wall'
  | 'floor'
  | 'switch'
  | 'gate'
  | 'lift'
  | 'excavator'
  | 'box'
  | 'laser'
  | 'timed_bridge'
  | 'start'
  | 'goal';

export interface MazeGimmick {
  id: string;
  type: 'switch' | 'gate' | 'lift' | 'excavator' | 'box' | 'laser' | 'timed_bridge';
  label: string;
  coord: MazeCoord;
  targetCoord?: MazeCoord;
  linkedIds?: string[];
  initialOpen?: boolean;
  /** Optional duration in seconds for timed bridges. */
  activeDurationSec?: number;
}

export interface MazeItem {
  id: string;
  type: 'sweet_potato_pie' | 'coin_pouch' | 'butt_mark_fixed' | 'butt_mark_random';
  coord: MazeCoord;
  scoreValue: number;
  coinValue: number;
}

export interface MazeConfig {
  episodeId: number;
  width: number;
  height: number;
  timeLimitSec: number;
  start: MazeCoord;
  goal: MazeCoord;
  grid: string[]; // '#' = wall, '.' = walkable, 'S' = start, 'G' = goal
  gimmicks: MazeGimmick[];
  items: MazeItem[];
}

export interface EpisodeMeta {
  id: number;
  title: string;
  bundleName: string;
  mainScene: string;
  inferenceDifficulty: number;
  mazeDifficulty: number;
  evidenceCount: number;
  distractorCount: number;
  mazeWidth: number;
  mazeHeight: number;
  gimmickCount: number;
  estimatedMinutes: number;
  gimmickSummary: string;
  roleInArc: string;
}
