import { EPISODES, SEASONS } from './EpisodeData';
import type {
  EpisodeDef,
  EpisodeSuspect,
  EpisodeDeductionOption,
  EpisodeContraEvidence,
} from './EpisodeData';
import {
  PUZZLE_CATALOG,
  createPuzzle,
  tickPuzzle,
  applyPuzzleAction,
  createRng,
  shuffleWithRng,
  getPuzzleMeta,
} from './PuzzleCatalog';
import type {
  PuzzleCategory,
  PuzzleType,
  PuzzleInstance,
  PuzzleAction,
  PuzzleStepResult,
} from './PuzzleCatalog';
import {
  ECONOMY_RULES,
  DETECTIVE_RANKS,
  getShopItem,
  getRankProgress,
} from './EconomyConfig';
import type { DetectiveRankDef } from './EconomyConfig';
import { BONUS_EPISODES, getBonusEpisode } from './BonusEpisodes';
import type { BonusEpisodeDef } from './BonusEpisodes';

export type ScreenId =
  | 'hub'
  | 'episodes'
  | 'playground'
  | 'office'
  | 'story'
  | 'town_explore'
  | 'bakery_photo'
  | 'deduction'
  | 'suspect_lineup'
  | 'contradiction'
  | 'maze'
  | 'result';

export type EpisodeOutcome = 'pending' | 'win' | 'lose';

export interface ClueTapResult {
  status: 'found' | 'already_found' | 'distractor' | 'miss';
  hit: boolean;
  alreadyFound?: boolean;
  isDistractor?: boolean;
  clueId?: string;
  label?: string;
  allFound: boolean;
}

export interface ActionResult {
  ok: boolean;
  message: string;
  scoreDelta: number;
}

export interface EpisodeRewardSummary {
  stars: number;
  prevStars: number;
  baseCoins: number;
  seasonChestCoins: number;
  seasonClearedId: number | null;
  rankUpCoins: number;
  rankUpTitles: string[];
  dailyRandomCoins: number;
  totalCoinsEarned: number;
}

const PROGRESS_STORAGE_KEY = 'hulubao_progress_v2';

export const SCORE_RULES = {
  WITNESS_TALK: 10,
  WITNESS_FOLLOWUP: 5,
  CLUE_FOUND: 20,
  DISTRACTOR_TAP: -5,
  WRONG_SCENE_TAP: -5,
  HINT_PENALTY: -15,
  DEDUCTION_CORRECT: 25,
  DEDUCTION_WRONG: -15,
  SUSPECT_CORRECT: 30,
  SUSPECT_WRONG: -20,
  EVIDENCE_CORRECT: 25,
  EVIDENCE_WRONG: -15,
  PUZZLE_WIN: 30,
  MAX_WRONG_GUESSES: 4,
  PASS_RATIO: 0.6,
};

export class GameEngine {
  public screen: ScreenId = 'hub';
  public epIndex = 0;
  public selectedSeason = 1; // 1..6 (10 episodes per season = 60 episodes)
  public completedEps: Record<number, boolean> = {};
  public unlockedMaxEp = 6; // 默认开放前 6 话便于测试预览，可在选集页一键切回顺序解锁
  public coins: number = ECONOMY_RULES.INITIAL_COINS;

  // P0 + P1 Economy, Stars, Rank, Shop & Persistence
  public bestStarsByEp: Record<number, number> = {};
  public claimedRankIds: Record<string, boolean> = { rank_novice: true };
  public claimedSeasonChests: Record<number, boolean> = {};
  public ownedShopItems: Record<string, boolean> = { mag_brass: true, acc_none: true };
  public equippedMagnifier = 'mag_brass';
  public equippedAccessory = 'acc_none';
  public placedDecorIds: string[] = [];
  public unlockedSeasons: Record<number, boolean> = {};
  public dailyRandomClaimedDate = '';

  // Special Bonus Episodes (Coin-only unlock, independent of free 300-ep main story)
  public activeBonusEp: BonusEpisodeDef | null = null;
  public unlockedBonusIds: Record<number, boolean> = {};
  public completedBonusEps: Record<number, boolean> = {};
  public bestStarsByBonusId: Record<number, number> = {};

  // Per-run paid tool state & reward summary
  public paidToolsUsedInEp = 0;
  public redPenActiveText: string | null = null;
  public redPenTargetNpcKey: string | null = null;
  public redPenNotes: { stage: string; text: string }[] = [];
  public puzzleBoostUsed = false;
  public isDailyRandomRun = false;
  public lastReward: EpisodeRewardSummary | null = null;

  // Detective reasoning explanations (shown in UI + read aloud by detective voice)
  public lastDeductionExplain: string | null = null;
  public lastLineupExplain: string | null = null;
  public lastContraExplain: string | null = null;

  // Story & Investigation state
  public dialogueIdx = 0;
  public sideDone: Record<string, boolean> = {};
  public sideFollowUpDone: Record<string, boolean> = {};
  public cluesFound: Record<string, boolean> = {};
  public distractorsFound: Record<string, boolean> = {};
  public hintClueId: string | null = null;
  public hintsUsed = 0;
  public missCount = 0;
  public wrongGuesses = 0;

  // Dual Score System: 推理分 (deductionScore) + 益智游戏分 (puzzleScore) = 总分 (detectiveScore)
  public deductionScore = 0;
  public puzzleScore = 0;
  public detectiveScore = 0;
  public lastScoreDelta = 0;
  public outcome: EpisodeOutcome = 'pending';
  public failReason = '';

  // Neutral investigation close-up inspection + Elimination Board state
  public selectedWitnessIdx = 0;
  public inspectedClueId: string | null = null;
  public eliminatedSuspectIds: Record<string, boolean> = {};
  public eliminationStepIdx = 0;

  // Deduction / Suspect / Contradiction
  public deductionSolved = false;
  public deductionPickedId: string | null = null;
  public suspectPicked: string | null = null;
  public suspectConfirmed = false;
  public contraRound = 0;
  public contraSolved = false;
  public notebookOpen = false;

  // Large-scene Town Explorer (TOWN_HUNT / 大城镇找目标)
  public townMapOpen = false;
  public townTargetsFound: string[] = [];
  public townRadarCooldown = 0;

  // Shuffled per-run options
  public shuffledDeductionOptions: EpisodeDeductionOption[] = [];
  public shuffledSuspects: EpisodeSuspect[] = [];
  public shuffledContraEvidences: EpisodeContraEvidence[][] = [];

  // Unified 30-Game Puzzle Engine + Playground state
  public playgroundMode = false;
  public playgroundCategory: PuzzleCategory = 'observation';
  public playgroundDifficulty = 2; // default 8-12yo medium difficulty in playground (1..6 selectable!)
  public playgroundWins: Record<string, number> = {};
  public playgroundBestScore: Record<string, number> = {};
  public activePuzzle: PuzzleInstance | null = null;

  public toastText = '';
  private rngSeed: number;
  private readonly enablePersistence: boolean;

  constructor(seed?: number) {
    this.rngSeed = seed ?? (Date.now() & 0x7fffffff);
    this.enablePersistence = seed === undefined && typeof localStorage !== 'undefined';
    if (this.enablePersistence) {
      this.loadProgress();
    }
    this.toastText = this.defaultToastFor('hub');
  }

  public saveProgress(): void {
    if (!this.enablePersistence) return;
    try {
      const payload = {
        coins: this.coins,
        bestStarsByEp: this.bestStarsByEp,
        claimedRankIds: this.claimedRankIds,
        claimedSeasonChests: this.claimedSeasonChests,
        ownedShopItems: this.ownedShopItems,
        equippedMagnifier: this.equippedMagnifier,
        equippedAccessory: this.equippedAccessory,
        placedDecorIds: this.placedDecorIds,
        unlockedSeasons: this.unlockedSeasons,
        dailyRandomClaimedDate: this.dailyRandomClaimedDate,
        completedEps: this.completedEps,
        unlockedMaxEp: this.unlockedMaxEp,
        playgroundWins: this.playgroundWins,
        playgroundBestScore: this.playgroundBestScore,
        unlockedBonusIds: this.unlockedBonusIds,
        completedBonusEps: this.completedBonusEps,
        bestStarsByBonusId: this.bestStarsByBonusId,
      };
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }

  public loadProgress(): void {
    if (!this.enablePersistence) return;
    try {
      const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (typeof data.coins === 'number') this.coins = Math.max(0, data.coins);
      if (data.bestStarsByEp && typeof data.bestStarsByEp === 'object') this.bestStarsByEp = data.bestStarsByEp;
      if (data.claimedRankIds && typeof data.claimedRankIds === 'object') {
        this.claimedRankIds = { rank_novice: true, ...data.claimedRankIds };
      }
      if (data.claimedSeasonChests && typeof data.claimedSeasonChests === 'object') {
        this.claimedSeasonChests = data.claimedSeasonChests;
      }
      if (data.ownedShopItems && typeof data.ownedShopItems === 'object') {
        this.ownedShopItems = { mag_brass: true, acc_none: true, ...data.ownedShopItems };
      }
      if (typeof data.equippedMagnifier === 'string') this.equippedMagnifier = data.equippedMagnifier;
      if (typeof data.equippedAccessory === 'string') this.equippedAccessory = data.equippedAccessory;
      if (Array.isArray(data.placedDecorIds)) this.placedDecorIds = data.placedDecorIds;
      if (data.unlockedSeasons && typeof data.unlockedSeasons === 'object') this.unlockedSeasons = data.unlockedSeasons;
      if (typeof data.dailyRandomClaimedDate === 'string') this.dailyRandomClaimedDate = data.dailyRandomClaimedDate;
      if (data.completedEps && typeof data.completedEps === 'object') this.completedEps = data.completedEps;
      if (typeof data.unlockedMaxEp === 'number') this.unlockedMaxEp = Math.max(6, data.unlockedMaxEp);
      if (data.playgroundWins && typeof data.playgroundWins === 'object') this.playgroundWins = data.playgroundWins;
      if (data.playgroundBestScore && typeof data.playgroundBestScore === 'object') {
        this.playgroundBestScore = data.playgroundBestScore;
      }
      if (data.unlockedBonusIds && typeof data.unlockedBonusIds === 'object') {
        this.unlockedBonusIds = data.unlockedBonusIds;
      }
      if (data.completedBonusEps && typeof data.completedBonusEps === 'object') {
        this.completedBonusEps = data.completedBonusEps;
      }
      if (data.bestStarsByBonusId && typeof data.bestStarsByBonusId === 'object') {
        this.bestStarsByBonusId = data.bestStarsByBonusId;
      }
    } catch {
      // Ignore malformed storage
    }
  }

  private nextSeed(): number {
    this.rngSeed = (Math.imul(this.rngSeed, 1664525) + 1013904223) >>> 0;
    return this.rngSeed || 1;
  }

  public get ep(): EpisodeDef {
    return this.activeBonusEp ?? EPISODES[this.epIndex] ?? EPISODES[0];
  }

  public get trueClues() {
    return this.ep.clues.filter((c) => !c.isDistractor);
  }

  public get foundCount(): number {
    return this.trueClues.filter((c) => this.cluesFound[c.id]).length;
  }

  public get isNeutralInvestigation(): boolean {
    // Full zero-spoiler neutral investigation across ALL episodes (main 300 + 12 bonus)
    return true;
  }

  public get hasEliminationBoard(): boolean {
    return Boolean(this.ep.eliminationSteps && this.ep.eliminationSteps.length > 0);
  }

  public get totalInspectedCount(): number {
    return this.ep.clues.filter((c) => this.cluesFound[c.id] || this.distractorsFound[c.id]).length;
  }

  public getEliminationSteps() {
    return this.ep.eliminationSteps || [];
  }

  public closeInspectedClue(): void {
    this.selectedWitnessIdx = 0;
    this.inspectedClueId = null;
  }

  public isWitnessComplete(npcKey: string): boolean {
    const t = this.ep.testimonies.find((x) => x.npcKey === npcKey);
    if (!t) return Boolean(this.sideDone[npcKey]);
    return Boolean(this.sideDone[npcKey]) && (!t.followUp || Boolean(this.sideFollowUpDone[npcKey]));
  }

  public get testimonyCount(): number {
    return this.ep.testimonies.filter((t) => this.isWitnessComplete(t.npcKey)).length;
  }

  public get completedCount(): number {
    return Object.keys(this.completedEps).filter((k) => this.completedEps[Number(k)]).length;
  }

  public get playgroundClearedCount(): number {
    return PUZZLE_CATALOG.filter((p) => (this.playgroundWins[p.type] || 0) > 0).length;
  }

  public get totalStars(): number {
    let sum = 0;
    for (const k of Object.keys(this.bestStarsByEp)) {
      sum += this.bestStarsByEp[Number(k)] || 0;
    }
    for (const k of Object.keys(this.bestStarsByBonusId)) {
      sum += this.bestStarsByBonusId[Number(k)] || 0;
    }
    return sum + this.playgroundClearedCount;
  }

  public getRankProgress() {
    return getRankProgress(this.totalStars);
  }

  public getCurrentRank(): DetectiveRankDef {
    return this.getRankProgress().current;
  }

  public getHeartsLeft(): number {
    return Math.max(0, SCORE_RULES.MAX_WRONG_GUESSES - this.wrongGuesses);
  }

  public computeFinalStars(): number {
    if (this.outcome === 'lose') return 0;
    const { pct } = this.getScoreAndTier();
    if (pct < SCORE_RULES.PASS_RATIO * 100) return 0;
    let stars = pct >= 90 ? 3 : pct >= 75 ? 2 : 1;
    if (this.paidToolsUsedInEp > 1 && stars > 2) stars = 2;
    return stars;
  }

  public getEstimatedStars(): number {
    if (this.outcome === 'lose' || this.wrongGuesses >= SCORE_RULES.MAX_WRONG_GUESSES) return 0;
    if (this.outcome === 'win') return this.computeFinalStars();
    let stars = this.wrongGuesses === 0 ? 3 : this.wrongGuesses === 1 ? 2 : 1;
    if (this.paidToolsUsedInEp > 1 && stars > 2) stars = 2;
    return stars;
  }

  public isEpisodeUnlocked(epId: number): boolean {
    if (epId <= this.unlockedMaxEp) return true;
    const epDef = EPISODES.find((e) => e.id === epId);
    if (!epDef) return false;
    if (this.unlockedSeasons[epDef.season]) {
      const firstEpOfSeason = (epDef.season - 1) * 10 + 1;
      return epId === firstEpOfSeason || Boolean(this.completedEps[epId - 1]);
    }
    return false;
  }

  public get bonusUnlockedCount(): number {
    return BONUS_EPISODES.filter((b) => Boolean(this.unlockedBonusIds[b.id])).length;
  }

  public get bonusClearedCount(): number {
    return BONUS_EPISODES.filter((b) => Boolean(this.completedBonusEps[b.id])).length;
  }

  public isBonusEpisodeUnlocked(bonusId: number): boolean {
    return Boolean(this.unlockedBonusIds[bonusId]);
  }

  public buyBonusEpisode(bonusId: number): { ok: boolean; message: string } {
    const bonus = getBonusEpisode(bonusId);
    if (!bonus) {
      return { ok: false, message: '未找到该特别番外篇' };
    }
    if (this.unlockedBonusIds[bonusId]) {
      this.toastText = `「${bonus.shortTitle}」已解锁，可以直接开始调查！`;
      return { ok: false, message: this.toastText };
    }
    if (this.coins < bonus.unlockCost) {
      this.toastText = `金币不足（解锁「${bonus.shortTitle}」需要 ${bonus.unlockCost} 币，当前 ${this.coins} 币）！`;
      return { ok: false, message: this.toastText };
    }
    this.coins -= bonus.unlockCost;
    this.unlockedBonusIds[bonusId] = true;
    this.saveProgress();
    this.toastText = `💎 已花 ${bonus.unlockCost} 币解锁特别番外「${bonus.shortTitle}」！点击即可开玩！`;
    return { ok: true, message: this.toastText };
  }

  public startBonusEpisode(bonusId: number, forceUnlock = false): boolean {
    const bonus = getBonusEpisode(bonusId);
    if (!bonus) return false;
    if (!forceUnlock && !this.isBonusEpisodeUnlocked(bonusId)) {
      this.toastText = `特别番外「${bonus.shortTitle}」尚未解锁，需花费 ${bonus.unlockCost} 币购买！`;
      return false;
    }

    this.playgroundMode = false;
    this.activeBonusEp = bonus;
    this.dialogueIdx = 0;
    this.sideDone = {};
    this.sideFollowUpDone = {};
    this.cluesFound = {};
    this.distractorsFound = {};
    this.hintClueId = null;
    this.hintsUsed = 0;
    this.paidToolsUsedInEp = 0;
    this.redPenActiveText = null;
    this.redPenTargetNpcKey = null;
    this.redPenNotes = [];
    this.lastDeductionExplain = null;
    this.lastLineupExplain = null;
    this.lastContraExplain = null;
    this.puzzleBoostUsed = false;
    this.isDailyRandomRun = false;
    this.lastReward = null;
    this.missCount = 0;
    this.wrongGuesses = 0;
    this.deductionScore = 0;
    this.puzzleScore = 0;
    this.detectiveScore = 0;
    this.lastScoreDelta = 0;
    this.outcome = 'pending';
    this.failReason = '';
    this.inspectedClueId = null;
    this.eliminatedSuspectIds = {};
    this.eliminationStepIdx = 0;
    this.townMapOpen = false;
    this.townTargetsFound = [];
    this.townRadarCooldown = 0;
    this.deductionSolved = false;
    this.deductionPickedId = null;
    this.suspectPicked = null;
    this.suspectConfirmed = false;
    this.contraRound = 0;
    this.contraSolved = false;
    this.notebookOpen = false;

    const runRng = createRng(this.nextSeed());
    this.shuffledDeductionOptions = shuffleWithRng(bonus.deduction.options, runRng);
    this.shuffledSuspects = shuffleWithRng(bonus.suspects, runRng);
    this.shuffledContraEvidences = bonus.contraRounds.map((c) => shuffleWithRng(c.evidences, runRng));

    this.resetStage8Puzzle();
    this.goTo('office');
    return true;
  }

  public getPassScore(): number {
    return Math.ceil(this.getMaxDetectiveScore() * SCORE_RULES.PASS_RATIO);
  }

  // Strict Universal Alibi Rule: 100% of suspects (INCLUDING culprit!) MUST be interviewed first!
  public canEnterInvestigation(): boolean {
    return this.testimonyCount >= this.ep.testimonies.length;
  }

  public canEnterDeduction(): boolean {
    return this.canEnterInvestigation() && this.foundCount >= this.trueClues.length;
  }

  public canEnterSuspectLineup(): boolean {
    return this.canEnterDeduction() && this.deductionSolved;
  }

  public canEnterContradiction(): boolean {
    return this.canEnterSuspectLineup() && this.suspectConfirmed;
  }

  public missingWitnessNames(): string[] {
    return this.ep.testimonies
      .filter((t) => !this.isWitnessComplete(t.npcKey))
      .map((t) =>
        this.sideDone[t.npcKey] && t.followUp && !this.sideFollowUpDone[t.npcKey]
          ? `${t.speaker}(待追问)`
          : t.speaker
      );
  }

  private addDeductionScore(delta: number): void {
    this.lastScoreDelta = delta;
    this.deductionScore = Math.max(0, this.deductionScore + delta);
    this.detectiveScore = this.deductionScore + this.puzzleScore;
  }

  private addPuzzleScore(delta: number): void {
    this.lastScoreDelta = delta;
    this.puzzleScore = Math.max(0, this.puzzleScore + delta);
    this.detectiveScore = this.deductionScore + this.puzzleScore;
  }

  private checkAndClaimRankBonuses(): { rankUpCoins: number; rankUpTitles: string[] } {
    let rankUpCoins = 0;
    const rankUpTitles: string[] = [];
    const stars = this.totalStars;
    for (const r of DETECTIVE_RANKS) {
      if (stars >= r.minStars && !this.claimedRankIds[r.id]) {
        this.claimedRankIds[r.id] = true;
        if (r.rewardCoins > 0) {
          this.coins += r.rewardCoins;
          rankUpCoins += r.rewardCoins;
        }
        rankUpTitles.push(`${r.badge}${r.title}`);
      }
    }
    return { rankUpCoins, rankUpTitles };
  }

  private triggerLose(reason: string): void {
    this.outcome = 'lose';
    this.failReason = reason;
    this.lastReward = null;
    this.screen = 'result';
    this.toastText = reason;
  }

  private finalizeEpisodeWin(): void {
    const pass = this.getPassScore();
    if (this.detectiveScore < pass) {
      this.triggerLose(
        `综合总分 ${this.detectiveScore}（推理 ${this.deductionScore} + 游戏 ${this.puzzleScore}）未达及格线 ${pass} 分！请重新挑战本话！`
      );
      return;
    }
    this.outcome = 'win';
    this.failReason = '';
    if (this.activeBonusEp) {
      const b = this.activeBonusEp;
      this.completedBonusEps[b.id] = true;
      const stars = this.computeFinalStars();
      const prevStars = this.bestStarsByBonusId[b.id] || 0;
      const bestNow = Math.max(prevStars, stars);
      if (bestNow > prevStars) {
        this.bestStarsByBonusId[b.id] = bestNow;
      }
      const prevCoinTier = prevStars > 0 ? (ECONOMY_RULES.BONUS_STAR_COINS[prevStars] || 0) : 0;
      const newCoinTier = ECONOMY_RULES.BONUS_STAR_COINS[bestNow] || 0;
      const baseCoins = Math.max(0, newCoinTier - prevCoinTier);
      this.coins += baseCoins;

      const { rankUpCoins, rankUpTitles } = this.checkAndClaimRankBonuses();
      const totalCoinsEarned = baseCoins + rankUpCoins;
      this.lastReward = {
        stars,
        prevStars,
        baseCoins,
        seasonChestCoins: 0,
        seasonClearedId: null,
        rankUpCoins,
        rankUpTitles,
        dailyRandomCoins: 0,
        totalCoinsEarned,
      };
      this.saveProgress();

      const starStr = '★'.repeat(stars) + '☆'.repeat(3 - stars);
      const bonusParts: string[] = [];
      if (baseCoins > 0) bonusParts.push(`番外星级奖 +${baseCoins} 币`);
      if (rankUpCoins > 0) bonusParts.push(`晋升${rankUpTitles.join('/')} +${rankUpCoins} 币`);
      const bonusStr = bonusParts.length > 0 ? `｜${bonusParts.join('，')}` : '｜星级未提升（不重复发币）';
      this.screen = 'result';
      this.toastText = `💎 番外结案成功 ${starStr}！总分 ${this.detectiveScore}${bonusStr}`;
      return;
    }
    this.completedEps[this.ep.id] = true;
    if (this.ep.id >= this.unlockedMaxEp && this.ep.id < EPISODES.length) {
      this.unlockedMaxEp = this.ep.id + 1;
    }

    const stars = this.computeFinalStars();
    const prevStars = this.bestStarsByEp[this.ep.id] || 0;
    const bestNow = Math.max(prevStars, stars);
    if (bestNow > prevStars) {
      this.bestStarsByEp[this.ep.id] = bestNow;
    }
    const prevCoinTier = prevStars > 0 ? (ECONOMY_RULES.EP_STAR_COINS[prevStars] || 0) : 0;
    const newCoinTier = ECONOMY_RULES.EP_STAR_COINS[bestNow] || 0;
    const baseCoins = Math.max(0, newCoinTier - prevCoinTier);
    this.coins += baseCoins;

    let seasonChestCoins = 0;
    let seasonClearedId: number | null = null;
    const seasonEps = EPISODES.filter((e) => e.season === this.ep.season);
    if (
      seasonEps.length > 0 &&
      !this.claimedSeasonChests[this.ep.season] &&
      seasonEps.every((e) => Boolean(this.completedEps[e.id]))
    ) {
      this.claimedSeasonChests[this.ep.season] = true;
      seasonChestCoins = ECONOMY_RULES.SEASON_CLEAR_BONUS_COINS;
      seasonClearedId = this.ep.season;
      this.coins += seasonChestCoins;
    }

    const { rankUpCoins, rankUpTitles } = this.checkAndClaimRankBonuses();
    const totalCoinsEarned = baseCoins + seasonChestCoins + rankUpCoins;
    this.lastReward = {
      stars,
      prevStars,
      baseCoins,
      seasonChestCoins,
      seasonClearedId,
      rankUpCoins,
      rankUpTitles,
      dailyRandomCoins: 0,
      totalCoinsEarned,
    };
    this.saveProgress();

    const starStr = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    const bonusParts: string[] = [];
    if (baseCoins > 0) bonusParts.push(`星级奖 +${baseCoins} 币`);
    if (seasonChestCoins > 0) bonusParts.push(`第${seasonClearedId}季全破宝箱 +${seasonChestCoins} 币`);
    if (rankUpCoins > 0) bonusParts.push(`晋升${rankUpTitles.join('/')} +${rankUpCoins} 币`);
    const bonusStr = bonusParts.length > 0 ? `｜${bonusParts.join('，')}` : '｜星级未提升（不重复发币）';
    this.screen = 'result';
    this.toastText = `结案成功 ${starStr}！总分 ${this.detectiveScore}${bonusStr}`;
  }

  public defaultToastFor(screen: ScreenId): string {
    switch (screen) {
      case 'hub':
        return '《呼噜宝侦探》全 6 季 60 话推理 + 30 种 8–12 岁高难脑力游戏全集已就位！';
      case 'episodes':
        return `全 6 季共 ${EPISODES.length} 话（已解锁至第 ${this.unlockedMaxEp} 话）：难度 Lv.1→Lv.6 递增，达标解锁下一话！`;
      case 'playground':
        return `脑力游乐场：30 种原创益智游戏（当前难度 Lv.${this.playgroundDifficulty}，已通关 ${this.playgroundClearedCount}/30）！`;
      case 'office':
        return `${this.activeBonusEp ? '💎 ' : ''}${this.ep.title}（Lv.${this.ep.difficulty} · ${this.ep.location}）：点击开始案件！`;
      case 'story':
        return `${this.ep.title}：${this.ep.hook}`;
      case 'town_explore':
        return `必须询问全部 ${this.ep.testimonies.length} 名嫌疑人口供（已问 ${this.testimonyCount}/${this.ep.testimonies.length}），才能进现场勘查！`;
      case 'bakery_photo':
        if (this.isNeutralInvestigation) {
          return `请点击画面中的可疑物品进行放大勘查并收入证物袋（已勘查 ${this.totalInspectedCount} 处）！`;
        }
        return `请找出 ${this.trueClues.length} 件关键真物证（已找 ${this.foundCount}/${this.trueClues.length}），小心别点中干扰项（扣 5 分）！`;
      case 'deduction':
        if (this.hasEliminationBoard) {
          return '排除法推理：结合全员口供与证物袋记录，逐步排除清白嫌疑人！';
        }
        return '逻辑串联：综合全员口供与 3 件真物证，排除干扰项，选出唯一成立的推理结论！';
      case 'suspect_lineup':
        if (this.hasEliminationBoard) {
          return `嫌疑人列队（共 ${this.ep.suspects.length} 人）：根据你的排除法推理结果，点击指认唯一真凶（猜错扣 20 分，累计错 4 次判负）！`;
        }
        return `嫌疑人列队（共 ${this.ep.suspects.length} 人）：结合全员口供矛盾指认真凶（猜错扣 20 分，累计错 4 次判负）！`;
      case 'contradiction':
        return `当面对质（第 ${this.contraRound + 1}/${this.ep.contraRounds.length} 轮）：选出直接戳穿谎言的关键物证！`;
      case 'maze':
        return this.activePuzzle
          ? `【${this.activePuzzle.meta.title} Lv.${this.activePuzzle.difficulty}】${this.activePuzzle.meta.howToPlay}`
          : '完成终局益智机关即可结案！';
      case 'result':
        return this.outcome === 'lose' ? this.failReason : '恭喜通关！';
    }
  }

  public goTo(next: ScreenId, customToast?: string): boolean {
    if (!this.playgroundMode) {
      if (next === 'bakery_photo' && !this.canEnterInvestigation()) {
        this.toastText = `全员口供未收集完毕！请先询问：${this.missingWitnessNames().join('、')}`;
        return false;
      }
      if (next === 'deduction' && !this.canEnterDeduction()) {
        this.toastText = '现场还有关键细节未勘查！拖动放大镜再仔细搜查一下吧！';
        return false;
      }
      if (next === 'suspect_lineup' && !this.canEnterSuspectLineup()) {
        this.toastText = '必须先完成「逻辑串联推导」，才能指认嫌疑人！';
        return false;
      }
      if (next === 'contradiction' && !this.canEnterContradiction()) {
        this.toastText = '请先在嫌疑人列队中正确锁定真凶！';
        return false;
      }
    }
    this.screen = next;
    this.notebookOpen = false;
    this.townMapOpen = false;
    this.inspectedClueId = null;
    this.toastText = customToast || this.defaultToastFor(next);
    return true;
  }

  public toggleNotebook(force?: boolean): boolean {
    this.notebookOpen = force !== undefined ? force : !this.notebookOpen;
    return this.notebookOpen;
  }

  public toggleTownMap(force?: boolean): boolean {
    this.townMapOpen = force !== undefined ? force : !this.townMapOpen;
    return this.townMapOpen;
  }

  public getTownDistricts(): { id: string; name: string; rx: number; ry: number; hasTarget: boolean }[] {
    const epId = this.ep.id;
    const names = ['晨光市集', '钟楼广场', '绿叶书街', '河畔工坊'];
    const targetIdxA = epId % 4;
    const targetIdxB = (epId + 1) % 4;
    return [
      { id: 'dist_0', name: names[0], rx: -110, ry: 72, hasTarget: targetIdxA === 0 || targetIdxB === 0 },
      { id: 'dist_1', name: names[1], rx: 190, ry: 72, hasTarget: targetIdxA === 1 || targetIdxB === 1 },
      { id: 'dist_2', name: names[2], rx: -110, ry: -68, hasTarget: targetIdxA === 2 || targetIdxB === 2 },
      { id: 'dist_3', name: names[3], rx: 190, ry: -68, hasTarget: targetIdxA === 3 || targetIdxB === 3 },
    ];
  }

  public scanTownLandmark(landmarkId: string): { found: boolean; isNew: boolean; message: string } {
    const dist = this.getTownDistricts().find((d) => d.id === landmarkId);
    if (!dist) {
      return { found: false, isNew: false, message: '未找到该街区坐标' };
    }
    if (dist.hasTarget) {
      if (this.townTargetsFound.includes(landmarkId)) {
        return { found: true, isNew: false, message: `「${dist.name}」的线索目标已标记！` };
      }
      this.townTargetsFound.push(landmarkId);
      this.addDeductionScore(5);
      const msg = `在「${dist.name}」发现关键目击痕迹！（${this.townTargetsFound.length}/2，推理 +5）`;
      this.toastText = msg;
      return { found: true, isNew: true, message: msg };
    }
    const msg = `「${dist.name}」暂时没有异常目标，试试其它街区！`;
    this.toastText = msg;
    return { found: false, isNew: false, message: msg };
  }

  // ============================================================
  // 30-Game Playground Mode (with selectable Lv.1..Lv.6!)
  // ============================================================
  public openPlayground(cat?: PuzzleCategory): void {
    this.playgroundMode = true;
    if (cat) this.playgroundCategory = cat;
    this.goTo('playground');
  }

  public setPlaygroundDifficulty(diff: number): void {
    this.playgroundDifficulty = Math.max(1, Math.min(6, diff));
    this.toastText = `脑力游乐场难度已切换为 Lv.${this.playgroundDifficulty}（8–12 岁梯度）！`;
  }

  public startPlaygroundPuzzle(type: PuzzleType, seed?: number, difficulty?: number): void {
    this.playgroundMode = true;
    this.deductionScore = 0;
    this.puzzleScore = 60;
    this.detectiveScore = 60;
    this.lastScoreDelta = 0;
    this.outcome = 'pending';
    this.failReason = '';
    this.puzzleBoostUsed = false;
    this.isDailyRandomRun = false;
    this.lastReward = null;
    const s = seed ?? this.nextSeed();
    const d = difficulty ?? this.playgroundDifficulty;
    this.activePuzzle = createPuzzle(type, s, d);
    this.screen = 'maze';
    this.toastText = `【${this.activePuzzle.meta.title} Lv.${d}】${this.activePuzzle.meta.howToPlay}`;
  }

  public startRandomPlaygroundPuzzle(seed?: number): PuzzleType {
    const s = seed ?? this.nextSeed();
    const rng = createRng(s);
    const pick = PUZZLE_CATALOG[Math.floor(rng() * PUZZLE_CATALOG.length)].type;
    this.startPlaygroundPuzzle(pick, this.nextSeed(), this.playgroundDifficulty);
    this.isDailyRandomRun = true;
    return pick;
  }

  // ============================================================
  // Story Mode (All 60 Episodes across 6 Seasons)
  // ============================================================
  public startEpisode(idx: number, forceUnlock = false): boolean {
    const targetEp = EPISODES[idx];
    if (!targetEp) return false;
    if (!forceUnlock && !this.isEpisodeUnlocked(targetEp.id)) {
      this.toastText = `第 ${targetEp.id} 话尚未解锁！请先通关第 ${targetEp.id - 1} 话（综合总分需达标）！`;
      return false;
    }

    this.playgroundMode = false;
    this.activeBonusEp = null;
    this.epIndex = idx;
    this.selectedSeason = targetEp.season;
    this.dialogueIdx = 0;
    this.sideDone = {};
    this.sideFollowUpDone = {};
    this.cluesFound = {};
    this.distractorsFound = {};
    this.hintClueId = null;
    this.hintsUsed = 0;
    this.paidToolsUsedInEp = 0;
    this.redPenActiveText = null;
    this.redPenTargetNpcKey = null;
    this.redPenNotes = [];
    this.lastDeductionExplain = null;
    this.lastLineupExplain = null;
    this.lastContraExplain = null;
    this.puzzleBoostUsed = false;
    this.isDailyRandomRun = false;
    this.lastReward = null;
    this.missCount = 0;
    this.wrongGuesses = 0;
    this.deductionScore = 0;
    this.puzzleScore = 0;
    this.detectiveScore = 0;
    this.lastScoreDelta = 0;
    this.outcome = 'pending';
    this.failReason = '';
    this.inspectedClueId = null;
    this.eliminatedSuspectIds = {};
    this.eliminationStepIdx = 0;
    this.townMapOpen = false;
    this.townTargetsFound = [];
    this.townRadarCooldown = 0;
    this.deductionSolved = false;
    this.deductionPickedId = null;
    this.suspectPicked = null;
    this.suspectConfirmed = false;
    this.contraRound = 0;
    this.contraSolved = false;
    this.notebookOpen = false;

    const runRng = createRng(this.nextSeed());
    this.shuffledDeductionOptions = shuffleWithRng(this.ep.deduction.options, runRng);
    this.shuffledSuspects = shuffleWithRng(this.ep.suspects, runRng);
    this.shuffledContraEvidences = this.ep.contraRounds.map((c) => shuffleWithRng(c.evidences, runRng));

    this.resetStage8Puzzle();
    this.goTo('office');
    return true;
  }

  public resetStage8Puzzle(customType?: PuzzleType, seed?: number): void {
    const chosen: PuzzleType = customType || this.ep.puzzleType;
    this.activePuzzle = createPuzzle(chosen, seed ?? this.nextSeed(), this.ep.difficulty);
  }

  public rerollStoryPuzzle(seed?: number): PuzzleType | null {
    const cost = ECONOMY_RULES.TOOL_COSTS.PUZZLE_REROLL;
    if (this.coins < cost) {
      this.toastText = `金币不足（换题券需要 ${cost} 币），通关案件或游乐场即可赚取金币！`;
      return null;
    }
    this.coins -= cost;
    this.puzzleBoostUsed = false;
    const s = seed ?? this.nextSeed();
    const rng = createRng(s);
    const cur = this.activePuzzle?.type;
    const candidates = PUZZLE_CATALOG.filter((p) => p.type !== cur);
    const pick = candidates[Math.floor(rng() * candidates.length)].type;
    this.activePuzzle = createPuzzle(pick, this.nextSeed(), this.ep.difficulty);
    this.saveProgress();
    this.toastText = `🎲 已花 ${cost} 币切换同难度 Lv.${this.ep.difficulty} 新机关【${this.activePuzzle.meta.title}】`;
    return pick;
  }

  public usePuzzleBoost(): { ok: boolean; message: string } {
    if (!this.activePuzzle) {
      return { ok: false, message: '暂无进行中的机关' };
    }
    if (this.puzzleBoostUsed) {
      this.toastText = '本关已使用过护盾/加时沙漏啦！';
      return { ok: false, message: this.toastText };
    }
    const cost = ECONOMY_RULES.TOOL_COSTS.PUZZLE_BOOST;
    if (this.coins < cost) {
      this.toastText = `金币不足（需要 ${cost} 币），通关案件或游乐场即可赚取金币！`;
      return { ok: false, message: this.toastText };
    }
    this.coins -= cost;
    this.puzzleBoostUsed = true;
    if (!this.playgroundMode) this.paidToolsUsedInEp++;
    let msg = '';
    if (this.activePuzzle.meta.timeLimitSec > 0) {
      this.activePuzzle.timeLeft += 15;
      msg = `⏳ 加时沙漏生效（-${cost} 币）：倒计时增加 15 秒！`;
    } else {
      this.activePuzzle.maxMistakes += 1;
      msg = `🛡️ 机关护盾生效（-${cost} 币）：容错次数 +1！`;
    }
    this.saveProgress();
    this.toastText = msg;
    return { ok: true, message: msg };
  }

  public useRedPen(): { ok: boolean; text: string } {
    const stageKey = this.screen === 'town_explore' ? '证言红笔标疑' : this.screen === 'deduction' ? '推理红笔批注' : '';
    if (!stageKey) {
      return { ok: false, text: '' };
    }
    const existing = this.redPenNotes.find((n) => n.stage === stageKey);
    if (existing) {
      this.redPenActiveText = existing.text;
      this.toastText = '🖍️ 红笔已标记，请点击右上角「笔记」查看详情！';
      return { ok: true, text: existing.text };
    }
    const cost = ECONOMY_RULES.TOOL_COSTS.RED_PEN;
    if (this.coins < cost) {
      this.toastText = `金币不足（证言标红笔需要 ${cost} 币），通关案件或游乐场即可赚取金币！`;
      return { ok: false, text: '' };
    }
    let hintText = '';
    if (this.screen === 'town_explore') {
      const culpritT = this.ep.testimonies.find((t) => t.speaker === this.ep.culpritName) ?? this.ep.testimonies[0];
      this.redPenTargetNpcKey = culpritT?.npcKey ?? null;
      hintText = culpritT
        ? `重点盯紧「${culpritT.speaker}」的口供细节：「${culpritT.quote}」，去现场核对有没有物证能直接戳穿！`
        : '仔细比对每位证人的时间与地点矛盾！';
    } else if (this.screen === 'deduction') {
      if (this.hasEliminationBoard) {
        const step = this.getEliminationSteps()[this.eliminationStepIdx];
        const targetSuspect = this.ep.suspects.find((s) => s.id === step?.targetSuspectId);
        hintText = targetSuspect
          ? `当前这一步可以优先核查并排除「${targetSuspect.name}」的嫌疑！`
          : '逐一核对证物袋中的物证，排除清白嫌疑人！';
      } else {
        hintText = '结合证物袋里互相关联的现场细节，排除只解释单一现象的说法！';
      }
    }
    this.coins -= cost;
    this.paidToolsUsedInEp++;
    this.redPenActiveText = hintText;
    this.redPenNotes.push({ stage: stageKey, text: hintText });
    this.saveProgress();
    this.toastText = `🖍️ 已画红线标疑（-${cost} 币），请打开右上角「笔记」查看详情！`;
    return { ok: true, text: hintText };
  }

  public unlockSeasonEarly(seasonId: number): { ok: boolean; message: string } {
    const firstEpId = (seasonId - 1) * 10 + 1;
    if (this.isEpisodeUnlocked(firstEpId)) {
      this.toastText = `第 ${seasonId} 季已解锁，可以直接游玩！`;
      return { ok: false, message: this.toastText };
    }
    const cost = ECONOMY_RULES.TOOL_COSTS.SEASON_PASS;
    if (this.coins < cost) {
      this.toastText = `金币不足（跨季提前解锁券需要 ${cost} 币）！`;
      return { ok: false, message: this.toastText };
    }
    this.coins -= cost;
    this.unlockedSeasons[seasonId] = true;
    this.saveProgress();
    this.toastText = `🎫 已使用 ${cost} 币提前解锁第 ${seasonId} 季首话！`;
    return { ok: true, message: this.toastText };
  }

  public buyOrEquipShopItem(itemId: string): {
    ok: boolean;
    action: 'bought' | 'equipped' | 'toggled_on' | 'toggled_off' | 'insufficient' | 'invalid';
    message: string;
  } {
    const item = getShopItem(itemId);
    if (!item) return { ok: false, action: 'invalid', message: '未找到该商品' };
    if (!this.ownedShopItems[itemId]) {
      if (this.coins < item.price) {
        this.toastText = `金币不足（购买「${item.name}」需要 ${item.price} 币）！`;
        return { ok: false, action: 'insufficient', message: this.toastText };
      }
      this.coins -= item.price;
      this.ownedShopItems[itemId] = true;
      if (item.category === 'magnifier') this.equippedMagnifier = itemId;
      else if (item.category === 'accessory') this.equippedAccessory = itemId;
      else if (item.category === 'office_decor' && !this.placedDecorIds.includes(itemId)) {
        this.placedDecorIds.push(itemId);
      }
      this.saveProgress();
      this.toastText = `🛍️ 已购买并启用「${item.name}」（-${item.price} 币）！`;
      return { ok: true, action: 'bought', message: this.toastText };
    }
    if (item.category === 'magnifier') {
      this.equippedMagnifier = itemId;
      this.saveProgress();
      this.toastText = `🔍 已装备放大镜皮肤「${item.name}」！`;
      return { ok: true, action: 'equipped', message: this.toastText };
    }
    if (item.category === 'accessory') {
      this.equippedAccessory = itemId;
      this.saveProgress();
      this.toastText = `🎩 已为呼噜宝换上「${item.name}」！`;
      return { ok: true, action: 'equipped', message: this.toastText };
    }
    const idx = this.placedDecorIds.indexOf(itemId);
    if (idx >= 0) {
      this.placedDecorIds.splice(idx, 1);
      this.saveProgress();
      this.toastText = `已收起摆件「${item.name}」`;
      return { ok: true, action: 'toggled_off', message: this.toastText };
    }
    this.placedDecorIds.push(itemId);
    this.saveProgress();
    this.toastText = `🏆 已在大厅与事务所摆出「${item.name}」！`;
    return { ok: true, action: 'toggled_on', message: this.toastText };
  }

  public advanceStory(): void {
    if (this.dialogueIdx < this.ep.introBeats.length - 1) {
      this.dialogueIdx++;
      this.toastText = `剧情对话 ${this.dialogueIdx + 1}/${this.ep.introBeats.length}`;
    } else {
      this.goTo('town_explore');
    }
  }

  public talkToNpc(npcKey: string, fallbackLabel: string): string {
    const t = this.ep.testimonies.find((x) => x.npcKey === npcKey);
    if (!t) {
      const msg = `${fallbackLabel}：「呼噜宝侦探，祝你早日破案！」`;
      this.toastText = msg;
      return msg;
    }
    if (!this.sideDone[npcKey]) {
      this.sideDone[npcKey] = true;
      this.addDeductionScore(SCORE_RULES.WITNESS_TALK);
      const followTip = t.followUp
        ? ' 再次点击可深入追问！'
        : `（口供 ${this.testimonyCount}/${this.ep.testimonies.length}）`;
      const msg = `${t.speaker}（${t.role}）：「${t.quote}」（推理 +${SCORE_RULES.WITNESS_TALK}）${followTip}`;
      this.toastText = msg;
      return msg;
    }
    if (t.followUp && !this.sideFollowUpDone[npcKey]) {
      this.sideFollowUpDone[npcKey] = true;
      this.addDeductionScore(SCORE_RULES.WITNESS_FOLLOWUP);
      const msg = `【深入追问】${t.speaker}：「${t.followUp}」（推理 +${SCORE_RULES.WITNESS_FOLLOWUP}，口供 ${this.testimonyCount}/${this.ep.testimonies.length}）`;
      this.toastText = msg;
      return msg;
    }
    const summary = t.followUp ? `${t.quote} / 追问：${t.followUp}` : t.quote;
    const msg = `${t.speaker}（已录完）：「${summary}」（口供 ${this.testimonyCount}/${this.ep.testimonies.length}）`;
    this.toastText = msg;
    return msg;
  }

  public enterInvestigation(): boolean {
    if (!this.canEnterInvestigation()) {
      this.toastText = `必须问完所有嫌疑人口供！还差：${this.missingWitnessNames().join('、')}`;
      return false;
    }
    const msg = this.isNeutralInvestigation
      ? `全员 ${this.ep.testimonies.length} 份证言已归档！点击画面中可疑物品放大勘查并收入证物袋！`
      : `全员 ${this.ep.testimonies.length} 份口供已归档！请搜查 ${this.trueClues.length} 件真物证（避开干扰项）！`;
    return this.goTo('bakery_photo', msg);
  }

  public enterDeduction(): boolean {
    if (!this.canEnterDeduction()) {
      this.toastText = this.isNeutralInvestigation
        ? '现场还有关键物品未勘查，再仔细观察画面中的细节吧！'
        : `还差 ${this.trueClues.length - this.foundCount} 件真物证未找齐，不能跳过！`;
      return false;
    }
    return this.goTo('deduction');
  }

  public submitElimination(suspectId: string): ActionResult {
    const steps = this.ep.eliminationSteps;
    if (!steps || steps.length === 0) {
      return { ok: false, message: '本话未启用排除法面板', scoreDelta: 0 };
    }
    if (this.deductionSolved) {
      this.toastText = '排除法推理已完成！点击下方按钮进入指认嫌疑人！';
      return { ok: true, message: this.toastText, scoreDelta: 0 };
    }
    if (this.eliminatedSuspectIds[suspectId]) {
      this.toastText = '这位嫌疑人已经在前面步骤中被排除了！';
      return { ok: false, message: this.toastText, scoreDelta: 0 };
    }
    const step = steps[this.eliminationStepIdx];
    if (!step) {
      this.deductionSolved = true;
      return { ok: true, message: '排除法推理已完成！', scoreDelta: 0 };
    }
    if (suspectId === step.targetSuspectId) {
      this.eliminatedSuspectIds[suspectId] = true;
      this.eliminationStepIdx++;
      const isLast = this.eliminationStepIdx >= steps.length;
      const basePerStep = Math.floor(SCORE_RULES.DEDUCTION_CORRECT / steps.length);
      const stepDelta = isLast
        ? SCORE_RULES.DEDUCTION_CORRECT - basePerStep * (steps.length - 1)
        : basePerStep;
      this.addDeductionScore(stepDelta);
      if (isLast) this.deductionSolved = true;
      this.lastDeductionExplain = step.successFeedback;
      this.toastText = `${step.successFeedback}（推理 +${stepDelta}）`;
      return { ok: true, message: this.toastText, scoreDelta: stepDelta };
    }
    this.wrongGuesses++;
    this.addDeductionScore(SCORE_RULES.DEDUCTION_WRONG);
    if (this.wrongGuesses >= SCORE_RULES.MAX_WRONG_GUESSES) {
      this.triggerLose(`累计误判达 ${this.wrongGuesses} 次，推理链断裂！请重新挑战本话！`);
      return { ok: false, message: this.failReason, scoreDelta: SCORE_RULES.DEDUCTION_WRONG };
    }
    this.lastDeductionExplain = step.wrongHint;
    this.toastText = `${step.wrongHint}（推理扣 ${Math.abs(SCORE_RULES.DEDUCTION_WRONG)}，失误 ${this.wrongGuesses}/${SCORE_RULES.MAX_WRONG_GUESSES}）`;
    return { ok: false, message: this.toastText, scoreDelta: SCORE_RULES.DEDUCTION_WRONG };
  }

  public submitDeduction(optionId: string): ActionResult {
    const opt = this.ep.deduction.options.find((o) => o.id === optionId);
    if (!opt) return { ok: false, message: '无效选项', scoreDelta: 0 };
    this.deductionPickedId = optionId;
    if (opt.ok) {
      const firstSolve = !this.deductionSolved;
      this.deductionSolved = true;
      const delta = firstSolve ? SCORE_RULES.DEDUCTION_CORRECT : 0;
      if (delta > 0) this.addDeductionScore(delta);
      this.lastDeductionExplain = opt.feedback;
      this.toastText = `${opt.feedback}${delta > 0 ? `（推理 +${delta}）` : ''}`;
      return { ok: true, message: this.toastText, scoreDelta: delta };
    }
    this.wrongGuesses++;
    this.addDeductionScore(SCORE_RULES.DEDUCTION_WRONG);
    if (this.wrongGuesses >= SCORE_RULES.MAX_WRONG_GUESSES) {
      this.triggerLose(`累计误判达 ${this.wrongGuesses} 次，推理链断裂！请重新挑战本话！`);
      return { ok: false, message: this.failReason, scoreDelta: SCORE_RULES.DEDUCTION_WRONG };
    }
    this.lastDeductionExplain = opt.feedback;
    this.toastText = `${opt.feedback}（推理扣 ${Math.abs(SCORE_RULES.DEDUCTION_WRONG)}，失误 ${this.wrongGuesses}/${SCORE_RULES.MAX_WRONG_GUESSES}）`;
    return { ok: false, message: this.toastText, scoreDelta: SCORE_RULES.DEDUCTION_WRONG };
  }

  public enterSuspectLineup(): boolean {
    if (!this.canEnterSuspectLineup()) {
      this.toastText = '请先完成逻辑串联推导，再指认嫌疑人！';
      return false;
    }
    return this.goTo('suspect_lineup');
  }

  public requestHint(): string | null {
    const next = this.trueClues.find((c) => !this.cluesFound[c.id]);
    if (!next) {
      this.toastText = this.isNeutralInvestigation
        ? '现场关键物品已全部勘查完毕！点击下方按钮进入排除法推理！'
        : '真物证已全部找齐！点击「逻辑推导 ›」继续！';
      return null;
    }
    const cost = ECONOMY_RULES.TOOL_COSTS.HINT_CLUE;
    if (this.coins < cost) {
      this.toastText = `金币不足（勘查提示需要 ${cost} 币），通关案件或游乐场即可赚取金币！`;
      return null;
    }
    this.coins -= cost;
    this.hintClueId = next.id;
    this.hintsUsed++;
    this.paidToolsUsedInEp++;
    this.saveProgress();
    this.toastText = `💡 勘查提示（-${cost} 币，不扣推理分）：${next.hint}`;
    return next.id;
  }

  public inspectClueById(clueId: string): ClueTapResult {
    const hit = this.ep.clues.find((c) => c.id === clueId);
    if (!hit) {
      this.toastText = '这里没有发现特别之处，可以拖动放大镜再仔细观察场景细节！';
      return { status: 'miss', hit: false, allFound: this.foundCount === this.trueClues.length };
    }
    this.inspectedClueId = hit.id;
    if (hit.isDistractor) {
      const firstTap = !this.distractorsFound[hit.id];
      this.distractorsFound[hit.id] = true;
      this.toastText = firstTap
        ? `已放大勘查「${hit.label}」并收入证物袋！`
        : `重新查看证物袋记录：「${hit.label}」。`;
      return {
        status: firstTap ? 'distractor' : 'already_found',
        hit: true,
        isDistractor: true,
        alreadyFound: !firstTap,
        clueId: hit.id,
        label: hit.label,
        allFound: this.foundCount === this.trueClues.length,
      };
    }
    if (this.cluesFound[hit.id]) {
      this.toastText = `重新查看证物袋记录：「${hit.label}」。`;
      return {
        status: 'already_found',
        hit: true,
        alreadyFound: true,
        clueId: hit.id,
        label: hit.label,
        allFound: this.foundCount === this.trueClues.length,
      };
    }
    this.cluesFound[hit.id] = true;
    this.addDeductionScore(SCORE_RULES.CLUE_FOUND);
    if (this.hintClueId === hit.id) this.hintClueId = null;
    const allFound = this.foundCount === this.trueClues.length;
    // Neutral toast: never leak whether an item is a true clue or distractor
    this.toastText = `已放大勘查「${hit.label}」并收入证物袋！`;
    return { status: 'found', hit: true, alreadyFound: false, clueId: hit.id, label: hit.label, allFound };
  }

  public tapInvestigation(rx: number, ry: number): ClueTapResult {
    const candidates: Array<{ clue: EpisodeDef['clues'][number]; dist: number; unfound: boolean }> = [];
    for (const c of this.ep.clues) {
      let bestDist = Infinity;
      for (const hb of c.hitboxes) {
        const d = Math.hypot(rx - hb.rx, ry - hb.ry);
        if (d <= hb.r && d < bestDist) bestDist = d;
      }
      if (bestDist < Infinity) {
        const unfound = c.isDistractor ? !this.distractorsFound[c.id] : !this.cluesFound[c.id];
        candidates.push({ clue: c, dist: bestDist, unfound });
      }
    }
    candidates.sort((a, b) => {
      if (a.unfound !== b.unfound) return a.unfound ? -1 : 1;
      return a.dist - b.dist;
    });
    const hit = candidates.length > 0 ? candidates[0].clue : undefined;
    if (!hit) {
      this.toastText = '这里没有发现特别之处，可以拖动放大镜再仔细观察场景细节！';
      return { status: 'miss', hit: false, allFound: this.foundCount === this.trueClues.length };
    }

    // Neutral investigation mode (ALL episodes): ZERO spoilers! Every tapped scene object opens
    // a close-up inspection modal and is stored neutrally in the evidence bag.
    if (this.isNeutralInvestigation) {
      this.inspectedClueId = hit.id;
      if (hit.isDistractor) {
        const firstTap = !this.distractorsFound[hit.id];
        this.distractorsFound[hit.id] = true;
        this.toastText = firstTap
          ? `已放大勘查「${hit.label}」并收入证物袋！`
          : `重新查看证物袋记录：「${hit.label}」。`;
        return {
          status: firstTap ? 'distractor' : 'already_found',
          hit: true,
          isDistractor: true,
          alreadyFound: !firstTap,
          clueId: hit.id,
          label: hit.label,
          allFound: this.foundCount === this.trueClues.length,
        };
      }
      if (this.cluesFound[hit.id]) {
        this.toastText = `重新查看证物袋记录：「${hit.label}」。`;
        return {
          status: 'already_found',
          hit: true,
          alreadyFound: true,
          clueId: hit.id,
          label: hit.label,
          allFound: this.foundCount === this.trueClues.length,
        };
      }
      this.cluesFound[hit.id] = true;
      this.addDeductionScore(SCORE_RULES.CLUE_FOUND);
      if (this.hintClueId === hit.id) this.hintClueId = null;
      const allFound = this.foundCount === this.trueClues.length;
      this.toastText = `已放大勘查「${hit.label}」并收入证物袋！`;
      return { status: 'found', hit: true, alreadyFound: false, clueId: hit.id, label: hit.label, allFound };
    }

    if (hit.isDistractor) {
      const firstTap = !this.distractorsFound[hit.id];
      this.distractorsFound[hit.id] = true;
      if (firstTap) {
        this.missCount++;
        this.addDeductionScore(SCORE_RULES.DISTRACTOR_TAP);
      }
      const penaltyTip = firstTap ? '（干扰项扣 5 分！）' : '（已排除干扰项，不重复扣分）';
      this.toastText = `发现「${hit.label}」——${hit.note}${penaltyTip}`;
      return { status: 'distractor', hit: true, isDistractor: true, clueId: hit.id, label: hit.label, allFound: this.foundCount === this.trueClues.length };
    }
    if (this.cluesFound[hit.id]) {
      this.toastText = `真物证「${hit.label}」已经收入案件笔记了！`;
      return { status: 'already_found', hit: true, alreadyFound: true, clueId: hit.id, label: hit.label, allFound: this.foundCount === this.trueClues.length };
    }
    this.cluesFound[hit.id] = true;
    this.addDeductionScore(SCORE_RULES.CLUE_FOUND);
    if (this.hintClueId === hit.id) this.hintClueId = null;
    const allFound = this.foundCount === this.trueClues.length;
    this.toastText = `发现真物证「${hit.label}」（推理 +${SCORE_RULES.CLUE_FOUND}）：${hit.note}`;
    return { status: 'found', hit: true, alreadyFound: false, clueId: hit.id, label: hit.label, allFound };
  }

  public getClueNote(clueId: string): string {
    const c = this.ep.clues.find((x) => x.id === clueId);
    return c ? c.note : '';
  }

  public buildAccusationExplanation(culprit: EpisodeSuspect): string {
    const okDed = this.ep.deduction.options.find((o) => o.ok);
    const keyClues = this.trueClues.slice(0, 2).map((c) => `「${c.label}」`).join('与');
    const dedSummary = okDed ? okDed.feedback : '现场证物与口供时间线已经闭合';
    return `呼噜！我锁定了真正的嫌疑人——${culprit.name}！原因很清楚：${dedSummary} 接下来我们就带着${keyClues}去当面对质，逐条戳穿破绽！`;
  }

  public buildContraWinExplanation(roundIdx: number, clueId: string): string {
    const round = this.ep.contraRounds[roundIdx];
    const picked = round?.evidences.find((e) => e.clueId === clueId);
    const note = this.getClueNote(clueId);
    const prefix = picked ? `看这份关键证物「${picked.label}」${note ? `（${note}）` : ''}！` : '';
    return `${prefix}${round?.winText ?? ''}`;
  }

  public buildContraWrongExplanation(roundIdx: number, clueId: string): string {
    const round = this.ep.contraRounds[roundIdx];
    const picked = round?.evidences.find((e) => e.clueId === clueId);
    const note = this.getClueNote(clueId);
    const factPart = note ? `它记录的是「${note.slice(0, 34)}${note.length > 34 ? '…' : ''}」` : '它和这句证词说的不是同一处破绽';
    return `等等，出示「${picked?.label ?? '这条证物'}」还不够直接——${factPart}，无法正面反驳${this.ep.culpritName}刚才这句话里的具体矛盾！再对照一下证物说明吧！`;
  }

  public pickSuspect(s: EpisodeSuspect): boolean {
    if (!this.canEnterSuspectLineup()) {
      this.toastText = '请先问完全员口供、集齐物证并完成逻辑推导！';
      return false;
    }
    this.suspectPicked = s.name;
    if (s.isCulprit) {
      const firstConfirm = !this.suspectConfirmed;
      this.suspectConfirmed = true;
      if (firstConfirm) this.addDeductionScore(SCORE_RULES.SUSPECT_CORRECT);
      this.lastLineupExplain = this.buildAccusationExplanation(s);
      this.lastContraExplain = null;
      this.toastText = `锁定真凶「${s.name}」（推理 +${SCORE_RULES.SUSPECT_CORRECT}）！进入当面对质！`;
      this.screen = 'contradiction';
      return true;
    }
    this.wrongGuesses++;
    this.addDeductionScore(SCORE_RULES.SUSPECT_WRONG);
    if (this.wrongGuesses >= SCORE_RULES.MAX_WRONG_GUESSES) {
      this.triggerLose(`累计误判达 ${this.wrongGuesses} 次，真凶已趁乱逃脱！请重新挑战本话！`);
      return false;
    }
    this.lastLineupExplain = `等等，不能冤枉${s.name}！${s.exoneration}`;
    this.toastText = `${s.name}：${s.exoneration}（推理扣 ${Math.abs(SCORE_RULES.SUSPECT_WRONG)}，失误 ${this.wrongGuesses}/${SCORE_RULES.MAX_WRONG_GUESSES}）`;
    return false;
  }

  public submitEvidence(clueId: string): boolean {
    const round = this.ep.contraRounds[this.contraRound];
    const picked = round.evidences.find((e) => e.clueId === clueId);
    if (!picked) return false;
    if (picked.ok) {
      const firstSolve = !this.contraSolved;
      this.contraSolved = true;
      if (firstSolve) this.addDeductionScore(SCORE_RULES.EVIDENCE_CORRECT);
      this.lastContraExplain = this.buildContraWinExplanation(this.contraRound, clueId);
      this.toastText = `${round.winText}（推理 +${SCORE_RULES.EVIDENCE_CORRECT}）`;
      return true;
    }
    this.wrongGuesses++;
    this.addDeductionScore(SCORE_RULES.EVIDENCE_WRONG);
    if (this.wrongGuesses >= SCORE_RULES.MAX_WRONG_GUESSES) {
      this.triggerLose(`对质累计出错 ${this.wrongGuesses} 次，被嫌疑人钻了空子！请重新挑战本话！`);
      return false;
    }
    this.lastContraExplain = this.buildContraWrongExplanation(this.contraRound, clueId);
    this.toastText = `这条物证不够直接（推理扣 ${Math.abs(SCORE_RULES.EVIDENCE_WRONG)}，失误 ${this.wrongGuesses}/${SCORE_RULES.MAX_WRONG_GUESSES}），看看呼噜宝的逻辑提示！`;
    return false;
  }

  public nextContradictionOrMaze(): void {
    if (!this.contraSolved) return;
    this.lastContraExplain = null;
    if (this.contraRound < this.ep.contraRounds.length - 1) {
      this.contraRound++;
      this.contraSolved = false;
      this.toastText = `进入第 ${this.contraRound + 1}/${this.ep.contraRounds.length} 轮当面对质！`;
    } else {
      this.goTo('maze');
    }
  }

  // ============================================================
  // Unified 30-Game Puzzle Tick & Action Bridge (tracks puzzleScore!)
  // ============================================================
  public tick(dt: number): { needsRender: boolean; timedOut: boolean } {
    if (this.screen !== 'maze' || !this.activePuzzle) return { needsRender: false, timedOut: false };
    const res = tickPuzzle(this.activePuzzle, dt);
    if (res.timedOut) {
      this.triggerLose(this.activePuzzle.failReason);
      return { needsRender: true, timedOut: true };
    }
    return res;
  }

  public doPuzzleAction(action: PuzzleAction): PuzzleStepResult {
    if (!this.activePuzzle) return { ok: false, scoreDelta: 0, message: '暂无进行中的解谜', changed: false };
    const res = applyPuzzleAction(this.activePuzzle, action);
    if (res.scoreDelta !== 0) this.addPuzzleScore(res.scoreDelta);
    this.toastText = res.message;

    if (this.activePuzzle.status === 'won') {
      if (this.playgroundMode) {
        const t = this.activePuzzle.type;
        const isFirstClear = !(this.playgroundWins[t] > 0);
        this.playgroundWins[t] = (this.playgroundWins[t] || 0) + 1;
        this.playgroundBestScore[t] = Math.max(this.playgroundBestScore[t] || 0, this.puzzleScore);
        const baseCoins = isFirstClear ? ECONOMY_RULES.PLAYGROUND_FIRST_CLEAR_COINS : 0;
        const todayKey = new Date().toISOString().slice(0, 10);
        let dailyRandomCoins = 0;
        if (this.isDailyRandomRun && this.dailyRandomClaimedDate !== todayKey) {
          this.dailyRandomClaimedDate = todayKey;
          dailyRandomCoins = ECONOMY_RULES.PLAYGROUND_DAILY_RANDOM_COINS;
        }
        this.coins += baseCoins + dailyRandomCoins;
        const { rankUpCoins, rankUpTitles } = this.checkAndClaimRankBonuses();
        const totalCoinsEarned = baseCoins + dailyRandomCoins + rankUpCoins;
        this.lastReward = {
          stars: isFirstClear ? 1 : 0,
          prevStars: isFirstClear ? 0 : 1,
          baseCoins,
          seasonChestCoins: 0,
          seasonClearedId: null,
          rankUpCoins,
          rankUpTitles,
          dailyRandomCoins,
          totalCoinsEarned,
        };
        this.saveProgress();
        this.outcome = 'win';
        this.failReason = '';
        this.screen = 'result';
        const rewardNote = totalCoinsEarned > 0 ? `｜奖励 +${totalCoinsEarned} 币` : '';
        this.toastText = `恭喜通关【${this.activePuzzle.meta.title} Lv.${this.activePuzzle.difficulty}】！游戏得分 ${this.puzzleScore}${rewardNote}`;
      } else {
        this.addPuzzleScore(SCORE_RULES.PUZZLE_WIN);
        this.finalizeEpisodeWin();
      }
    } else if (this.activePuzzle.status === 'lost') {
      this.triggerLose(this.activePuzzle.failReason);
    }
    return res;
  }

  public getMaxDetectiveScore(): number {
    if (this.playgroundMode) return 150;
    return (
      this.ep.testimonies.length * SCORE_RULES.WITNESS_TALK +
      this.ep.testimonies.filter((t) => Boolean(t.followUp)).length * SCORE_RULES.WITNESS_FOLLOWUP +
      this.trueClues.length * SCORE_RULES.CLUE_FOUND +
      SCORE_RULES.DEDUCTION_CORRECT +
      SCORE_RULES.SUSPECT_CORRECT +
      this.ep.contraRounds.length * SCORE_RULES.EVIDENCE_CORRECT +
      SCORE_RULES.PUZZLE_WIN +
      40
    );
  }

  public getScoreAndTier(): {
    score: number;
    deductionScore: number;
    puzzleScore: number;
    maxScore: number;
    passScore: number;
    pct: number;
    tier: string;
  } {
    const maxScore = this.getMaxDetectiveScore();
    const passScore = this.playgroundMode ? 60 : this.getPassScore();
    const score = this.detectiveScore;
    const pct = Math.min(100, Math.round((score / Math.max(1, maxScore)) * 100));
    const tier =
      this.outcome === 'lose'
        ? '未通过'
        : pct >= 90
          ? 'S'
          : pct >= 75
            ? 'A'
            : pct >= 60
              ? 'B'
              : '未通过';
    return {
      score,
      deductionScore: this.deductionScore,
      puzzleScore: this.puzzleScore,
      maxScore,
      passScore,
      pct,
      tier,
    };
  }

  public getSeasons() {
    return SEASONS;
  }

  public getCatalogMeta(type: PuzzleType) {
    return getPuzzleMeta(type);
  }
}
