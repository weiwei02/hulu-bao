import { GameMode } from '../../../scripts/core/Types';

export interface SketchOption {
  id: string;
  label: string;
  isCorrect: boolean;
  /** Subtle hint shown only in Pure mode (4-7 yrs). */
  pureModeHint?: string;
  humorWrongLine: string;
}

export interface SketchSlot {
  slotId: 'headwear' | 'eye_feature' | 'accessory' | 'bag_item';
  title: string;
  options: SketchOption[];
}

export interface ChallengeLock {
  id: string;
  type: 'clock_diff' | 'pattern' | 'arithmetic';
  prompt: string;
  choices: string[];
  answerIndex: number;
}

export type FinishingMoveTier = 'tier_0_39' | 'tier_40_69' | 'tier_70_99' | 'tier_100';

export interface InferenceSummary {
  score: number;
  tier: FinishingMoveTier;
  tierLabel: string;
  wrongAttempts: number;
  correctSlots: number;
  totalSlots: number;
}

/**
 * Testimony & Suspect Sketch engine matching GDD V2.1:
 * - Pure mode (4-7 yrs): hint after 2 wrongs, no arithmetic/clock lock.
 * - Challenge mode (6-10 yrs): hint after 3 wrongs, includes clock/pattern/arithmetic lock.
 * - Scoring maps to 4 finishing-move tiers: 0-39 / 40-69 / 70-99 / 100.
 */
export class TestimonySketchEngine {
  private readonly slots: SketchSlot[];
  private readonly challengeLocks: ChallengeLock[];
  private readonly selections = new Map<string, string>();
  private wrongAttempts = 0;

  constructor(slots: SketchSlot[], challengeLocks: ChallengeLock[] = []) {
    this.slots = slots;
    this.challengeLocks = challengeLocks;
  }

  getActiveLocks(mode: GameMode): ChallengeLock[] {
    return mode === 'challenge' ? this.challengeLocks : [];
  }

  pickOption(
    slotId: SketchSlot['slotId'],
    optionId: string,
    mode: GameMode
  ): { correct: boolean; message: string; showHint: boolean; hint?: string } {
    const slot = this.slots.find((s) => s.slotId === slotId);
    if (!slot) {
      return { correct: false, message: '未找到对应的画像槽位', showHint: false };
    }
    const option = slot.options.find((o) => o.id === optionId);
    if (!option) {
      return { correct: false, message: '未找到对应的特征选项', showHint: false };
    }
    this.selections.set(slotId, optionId);
    if (option.isCorrect) {
      return {
        correct: true,
        message: `好眼力！布朗已经把「${option.label}」画上去啦！`,
        showHint: false,
      };
    }
    this.wrongAttempts += 1;
    const threshold = mode === 'pure' ? 2 : 3;
    const correctOpt = slot.options.find((o) => o.isCorrect);
    return {
      correct: false,
      message: option.humorWrongLine,
      showHint: this.wrongAttempts >= threshold,
      hint: mode === 'pure' ? correctOpt?.pureModeHint : '再对照证物袋里的照片检查一下细节哦',
    };
  }

  evaluate(): InferenceSummary {
    const totalSlots = this.slots.length;
    let correctSlots = 0;
    for (const slot of this.slots) {
      const picked = this.selections.get(slot.slotId);
      const opt = slot.options.find((o) => o.id === picked);
      if (opt?.isCorrect) correctSlots += 1;
    }

    const baseRatio = totalSlots > 0 ? correctSlots / totalSlots : 0;
    const rawScore = Math.round(baseRatio * 100 - this.wrongAttempts * 8);
    const score = Math.max(0, Math.min(100, rawScore));

    return {
      score,
      tier: TestimonySketchEngine.mapTier(score),
      tierLabel: TestimonySketchEngine.tierLabel(score),
      wrongAttempts: this.wrongAttempts,
      correctSlots,
      totalSlots,
    };
  }

  static mapTier(score: number): FinishingMoveTier {
    if (score >= 100) return 'tier_100';
    if (score >= 70) return 'tier_70_99';
    if (score >= 40) return 'tier_40_69';
    return 'tier_0_39';
  }

  static tierLabel(score: number): string {
    if (score >= 100) return '完美破案 · 黄金呼噜旋风';
    if (score >= 70) return '出色推理 · 经典噗噗一击';
    if (score >= 40) return '勉强命中 · 乌龙小噗噗';
    return '搞笑翻车 · 呼噜大打滑';
  }
}
