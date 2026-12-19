import { GameMode, MazeConfig, MazeCoord } from '../../../scripts/core/Types';

export type MazeRank = 'B' | 'A' | 'S';

export interface MazeRunResult {
  cleared: boolean;
  remainingSec: number;
  score: number;
  rank: MazeRank;
  coinsEarned: number;
  collectedButtMarks: string[];
  usedOvertime: boolean;
}

/**
 * 120s mechanical maze chase engine matching GDD V2.1:
 * - Pure mode allows +30s overtime on timeout.
 * - Challenge mode enforces strict 120s and grants +25% coin bonus.
 * - Score tiers mirror Switch original: 1000+ (B) / 5000+ (A) / 7000+ (S).
 */
export class MazeChaseEngine {
  readonly config: MazeConfig;
  private remainingSec: number;
  private score = 0;
  private usedOvertime = false;
  private position: MazeCoord;
  private readonly openGateIds = new Set<string>();
  private readonly collectedItemIds = new Set<string>();
  private readonly collectedButtMarks = new Set<string>();

  constructor(config: MazeConfig) {
    this.config = config;
    this.remainingSec = config.timeLimitSec;
    this.position = { ...config.start };
    for (const g of config.gimmicks) {
      if (g.initialOpen) {
        this.openGateIds.add(g.id);
      }
    }
  }

  getPosition(): MazeCoord {
    return { ...this.position };
  }

  getRemainingSec(): number {
    return this.remainingSec;
  }

  getScore(): number {
    return this.score;
  }

  /** Reset current room/box puzzle state without losing episode progress. */
  resetToStart(): void {
    this.position = { ...this.config.start };
    this.openGateIds.clear();
    for (const g of this.config.gimmicks) {
      if (g.initialOpen) {
        this.openGateIds.add(g.id);
      }
    }
  }

  tick(deltaSec: number, mode: GameMode): { timedOut: boolean; overtimeTriggered: boolean } {
    this.remainingSec = Math.max(0, this.remainingSec - deltaSec);
    if (this.remainingSec > 0) {
      return { timedOut: false, overtimeTriggered: false };
    }
    if (mode === 'pure' && !this.usedOvertime) {
      this.usedOvertime = true;
      this.remainingSec = 30;
      return { timedOut: false, overtimeTriggered: true };
    }
    return { timedOut: true, overtimeTriggered: false };
  }

  isWalkable(x: number, y: number): boolean {
    if (y < 0 || y >= this.config.height || x < 0 || x >= this.config.width) return false;
    const ch = this.config.grid[y]?.[x];
    if (!ch || ch === '#') return false;

    const blockingGate = this.config.gimmicks.find(
      (g) =>
        (g.type === 'gate' || g.type === 'laser') &&
        g.coord.x === x &&
        g.coord.y === y &&
        !this.openGateIds.has(g.id)
    );
    return !blockingGate;
  }

  moveTo(x: number, y: number): { moved: boolean; reachedGoal: boolean; triggeredGimmick?: string } {
    if (!this.isWalkable(x, y)) {
      return { moved: false, reachedGoal: false };
    }
    this.position = { x, y };

    let triggeredGimmick: string | undefined;
    for (const g of this.config.gimmicks) {
      if (g.coord.x !== x || g.coord.y !== y) continue;
      if ((g.type === 'switch' || g.type === 'excavator') && g.linkedIds) {
        for (const id of g.linkedIds) {
          this.openGateIds.add(id);
        }
        triggeredGimmick = g.label;
      } else if (g.type === 'lift' && g.targetCoord) {
        this.position = { ...g.targetCoord };
        triggeredGimmick = g.label;
      }
    }

    for (const item of this.config.items) {
      if (this.collectedItemIds.has(item.id)) continue;
      if (item.coord.x === this.position.x && item.coord.y === this.position.y) {
        this.collectedItemIds.add(item.id);
        this.score += item.scoreValue;
        if (item.type === 'butt_mark_fixed' || item.type === 'butt_mark_random') {
          this.collectedButtMarks.add(item.id);
        }
      }
    }

    const reachedGoal =
      this.position.x === this.config.goal.x && this.position.y === this.config.goal.y;
    return { moved: true, reachedGoal, triggeredGimmick };
  }

  finish(cleared: boolean, mode: GameMode): MazeRunResult {
    const timeBonus = cleared ? Math.round(this.remainingSec * 45) : 0;
    const clearBonus = cleared ? 1500 : 0;
    const totalScore = this.score + timeBonus + clearBonus;
    const rank: MazeRank = totalScore >= 7000 ? 'S' : totalScore >= 5000 ? 'A' : 'B';

    let coins = this.config.items
      .filter((i) => this.collectedItemIds.has(i.id))
      .reduce((acc, i) => acc + i.coinValue, 0);
    if (cleared) coins += 60;
    if (mode === 'challenge') coins = Math.round(coins * 1.25);

    return {
      cleared,
      remainingSec: Math.round(this.remainingSec),
      score: totalScore,
      rank,
      coinsEarned: coins,
      collectedButtMarks: Array.from(this.collectedButtMarks),
      usedOvertime: this.usedOvertime,
    };
  }

  /**
   * Static BFS reachability verification (ignoring closed gates once their switches are reachable).
   */
  static verifyReachable(config: MazeConfig): { ok: boolean; reason?: string } {
    const visited = new Set<string>();
    const opened = new Set<string>();
    for (const g of config.gimmicks) {
      if (g.initialOpen) opened.add(g.id);
    }

    const key = (x: number, y: number) => `${x},${y}`;
    const dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];

    let changed = true;
    while (changed) {
      changed = false;
      visited.clear();
      const queue: MazeCoord[] = [{ ...config.start }];
      visited.add(key(config.start.x, config.start.y));

      while (queue.length > 0) {
        const cur = queue.shift()!;
        if (cur.x === config.goal.x && cur.y === config.goal.y) {
          return { ok: true };
        }

        // Trigger switches/excavators/lifts standing on current tile
        for (const g of config.gimmicks) {
          if (g.coord.x !== cur.x || g.coord.y !== cur.y) continue;
          if ((g.type === 'switch' || g.type === 'excavator') && g.linkedIds) {
            for (const lid of g.linkedIds) {
              if (!opened.has(lid)) {
                opened.add(lid);
                changed = true;
              }
            }
          }
          if (g.type === 'lift' && g.targetCoord) {
            const tk = key(g.targetCoord.x, g.targetCoord.y);
            if (!visited.has(tk)) {
              visited.add(tk);
              queue.push({ ...g.targetCoord });
            }
          }
        }

        for (const [dx, dy] of dirs) {
          const nx = cur.x + dx;
          const ny = cur.y + dy;
          if (ny < 0 || ny >= config.height || nx < 0 || nx >= config.width) continue;
          const ch = config.grid[ny]?.[nx];
          if (!ch || ch === '#') continue;
          const blocked = config.gimmicks.some(
            (g) =>
              (g.type === 'gate' || g.type === 'laser') &&
              g.coord.x === nx &&
              g.coord.y === ny &&
              !opened.has(g.id)
          );
          if (blocked) continue;
          const nk = key(nx, ny);
          if (!visited.has(nk)) {
            visited.add(nk);
            queue.push({ x: nx, y: ny });
          }
        }
      }
    }

    return { ok: false, reason: `Goal (${config.goal.x},${config.goal.y}) is unreachable from start (${config.start.x},${config.start.y})` };
  }
}
