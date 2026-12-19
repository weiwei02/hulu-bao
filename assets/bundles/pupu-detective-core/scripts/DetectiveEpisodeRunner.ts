import { ProfileStore } from '../../../scripts/core/ProfileStore';
import { EpisodeStep, MazeConfig, PlayerProfile } from '../../../scripts/core/Types';
import { MazeChaseEngine, MazeRunResult } from './MazeChaseEngine';
import { PhotoClueTarget, PhotoLogicEngine } from './PhotoLogicEngine';
import { ChallengeLock, InferenceSummary, SketchSlot, TestimonySketchEngine } from './TestimonySketchEngine';

export interface EpisodeDataBundle {
  episodeId: number;
  title: string;
  sideClients: Array<{ id: string; name: string; task: string; coinReward: number }>;
  photoTargets: PhotoClueTarget[];
  sketchSlots: SketchSlot[];
  challengeLocks: ChallengeLock[];
  maze: MazeConfig;
}

const STEP_ORDER: EpisodeStep[] = [
  'intro_avatar',
  'town_explore',
  'photo_logic',
  'testimony_sketch',
  'maze_chase',
  'finishing_move',
];

/**
 * Orchestrates the 6-step Switch-parity episode loop with auto-save at every step.
 */
export class DetectiveEpisodeRunner {
  readonly data: EpisodeDataBundle;
  readonly photo: PhotoLogicEngine;
  readonly sketch: TestimonySketchEngine;
  readonly maze: MazeChaseEngine;
  private readonly store: ProfileStore;
  private currentStep: EpisodeStep = 'intro_avatar';

  constructor(data: EpisodeDataBundle, store?: ProfileStore) {
    this.data = data;
    this.store = store ?? new ProfileStore();
    this.photo = new PhotoLogicEngine(data.photoTargets);
    this.sketch = new TestimonySketchEngine(data.sketchSlots, data.challengeLocks);
    this.maze = new MazeChaseEngine(data.maze);
  }

  getStep(): EpisodeStep {
    return this.currentStep;
  }

  advanceStep(): EpisodeStep {
    const idx = STEP_ORDER.indexOf(this.currentStep);
    if (idx < STEP_ORDER.length - 1) {
      this.currentStep = STEP_ORDER[idx + 1];
    }
    return this.currentStep;
  }

  completeEpisode(profile: PlayerProfile, mazeResult: MazeRunResult): {
    profile: PlayerProfile;
    inference: InferenceSummary;
  } {
    const inference = this.sketch.evaluate();
    const epId = this.data.episodeId;

    if (!profile.completedEpisodes.includes(epId)) {
      profile.completedEpisodes.push(epId);
    }
    if (epId < 6 && !profile.unlockedEpisodes.includes(epId + 1)) {
      profile.unlockedEpisodes.push(epId + 1);
    }

    profile.coins += mazeResult.coinsEarned;
    profile.bestInferenceScore[epId] = Math.max(
      profile.bestInferenceScore[epId] ?? 0,
      inference.score
    );
    profile.bestMazeScore[epId] = Math.max(
      profile.bestMazeScore[epId] ?? 0,
      mazeResult.score
    );

    const moveId = `ep${epId}_${inference.tier}`;
    if (!profile.unlockedFinishingMoves.includes(moveId)) {
      profile.unlockedFinishingMoves.push(moveId);
    }

    for (const markId of mazeResult.collectedButtMarks) {
      if (!profile.collectedButtMarks.includes(markId)) {
        profile.collectedButtMarks.push(markId);
      }
    }

    this.store.saveProfile(profile);
    this.currentStep = 'finishing_move';
    return { profile, inference };
  }
}
