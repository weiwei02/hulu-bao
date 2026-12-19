import { GameMode } from '../../../scripts/core/Types';

export interface PhotoClueTarget {
  id: string;
  label: string;
  /** Normalized image coordinates (0..1). */
  x: number;
  y: number;
  /** Hit radius in normalized coordinates. */
  radius: number;
  /** Minimum zoom level required to lock on cleanly. */
  minZoom: number;
  isDistractor?: boolean;
  humorFeedback: string;
  evidenceId?: string;
}

export interface PhotoShotResult {
  hit: boolean;
  isClue: boolean;
  targetId?: string;
  label?: string;
  evidenceId?: string;
  feedback: string;
  shouldShowHint: boolean;
  capturedCount: number;
  totalClues: number;
}

/**
 * Photo Logic (拍照搜证) engine matching GDD V2.1:
 * - No harsh red alarm or Game Over on wrong shots; triggers humor feedback from Butt Detective & Brown.
 * - Pure mode reveals a gentle hint after 2 wrong shots; Challenge mode after 3 wrong shots.
 */
export class PhotoLogicEngine {
  private readonly targets: PhotoClueTarget[];
  private readonly captured = new Set<string>();
  private missCount = 0;

  constructor(targets: PhotoClueTarget[]) {
    this.targets = targets;
  }

  getTotalClues(): number {
    return this.targets.filter((t) => !t.isDistractor).length;
  }

  getCapturedClueIds(): string[] {
    return Array.from(this.captured);
  }

  isComplete(): boolean {
    return this.captured.size >= this.getTotalClues();
  }

  shoot(x: number, y: number, zoom: number, mode: GameMode): PhotoShotResult {
    const hintThreshold = mode === 'pure' ? 2 : 3;

    const hitTarget = this.targets.find((t) => {
      const dx = x - t.x;
      const dy = y - t.y;
      return Math.hypot(dx, dy) <= t.radius;
    });

    if (!hitTarget) {
      this.missCount += 1;
      return {
        hit: false,
        isClue: false,
        feedback: '呼噜呼噜，好像没拍到关键东西呢，再拉近看看吧！',
        shouldShowHint: this.missCount >= hintThreshold,
        capturedCount: this.captured.size,
        totalClues: this.getTotalClues(),
      };
    }

    if (zoom < hitTarget.minZoom) {
      this.missCount += 1;
      return {
        hit: true,
        isClue: !hitTarget.isDistractor,
        targetId: hitTarget.id,
        feedback: '离得有点远，放大镜头再按一次快门吧！',
        shouldShowHint: this.missCount >= hintThreshold,
        capturedCount: this.captured.size,
        totalClues: this.getTotalClues(),
      };
    }

    if (hitTarget.isDistractor) {
      this.missCount += 1;
      return {
        hit: true,
        isClue: false,
        targetId: hitTarget.id,
        label: hitTarget.label,
        feedback: hitTarget.humorFeedback,
        shouldShowHint: this.missCount >= hintThreshold,
        capturedCount: this.captured.size,
        totalClues: this.getTotalClues(),
      };
    }

    this.captured.add(hitTarget.id);
    this.missCount = 0;
    return {
      hit: true,
      isClue: true,
      targetId: hitTarget.id,
      label: hitTarget.label,
      evidenceId: hitTarget.evidenceId,
      feedback: hitTarget.humorFeedback,
      shouldShowHint: false,
      capturedCount: this.captured.size,
      totalClues: this.getTotalClues(),
    };
  }

  getNextHintTarget(): PhotoClueTarget | undefined {
    return this.targets.find((t) => !t.isDistractor && !this.captured.has(t.id));
  }
}
