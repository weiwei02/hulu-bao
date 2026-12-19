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

export const SCORE_RULES = {
  WITNESS_TALK: 10,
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
  public unlockedMaxEp = 1;
  public coins = 0;

  // Story & Investigation state
  public dialogueIdx = 0;
  public sideDone: Record<string, boolean> = {};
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

  // Deduction / Suspect / Contradiction
  public deductionSolved = false;
  public deductionPickedId: string | null = null;
  public suspectPicked: string | null = null;
  public suspectConfirmed = false;
  public contraRound = 0;
  public contraSolved = false;
  public notebookOpen = false;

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

  constructor(seed?: number) {
    this.rngSeed = seed ?? (Date.now() & 0x7fffffff);
    this.toastText = this.defaultToastFor('hub');
  }

  private nextSeed(): number {
    this.rngSeed = (Math.imul(this.rngSeed, 1664525) + 1013904223) >>> 0;
    return this.rngSeed || 1;
  }

  public get ep(): EpisodeDef {
    return EPISODES[this.epIndex] || EPISODES[0];
  }

  public get trueClues() {
    return this.ep.clues.filter((c) => !c.isDistractor);
  }

  public get foundCount(): number {
    return this.trueClues.filter((c) => this.cluesFound[c.id]).length;
  }

  public get testimonyCount(): number {
    return this.ep.testimonies.filter((t) => this.sideDone[t.npcKey]).length;
  }

  public get completedCount(): number {
    return Object.keys(this.completedEps).filter((k) => this.completedEps[Number(k)]).length;
  }

  public get playgroundClearedCount(): number {
    return PUZZLE_CATALOG.filter((p) => (this.playgroundWins[p.type] || 0) > 0).length;
  }

  public isEpisodeUnlocked(epId: number): boolean {
    return epId <= this.unlockedMaxEp;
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
      .filter((t) => !this.sideDone[t.npcKey])
      .map((t) => t.speaker);
  }

  private addDeductionScore(delta: number): void {
    this.lastScoreDelta = delta;
    this.deductionScore = Math.max(0, this.deductionScore + delta);
    this.detectiveScore = this.deductionScore + this.puzzleScore;
    if (delta > 0) this.coins += delta;
  }

  private addPuzzleScore(delta: number): void {
    this.lastScoreDelta = delta;
    this.puzzleScore = Math.max(0, this.puzzleScore + delta);
    this.detectiveScore = this.deductionScore + this.puzzleScore;
    if (delta > 0) this.coins += delta;
  }

  private triggerLose(reason: string): void {
    this.outcome = 'lose';
    this.failReason = reason;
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
    this.completedEps[this.ep.id] = true;
    if (this.ep.id >= this.unlockedMaxEp && this.ep.id < EPISODES.length) {
      this.unlockedMaxEp = this.ep.id + 1;
    }
    this.screen = 'result';
    this.toastText = `结案成功！推理 ${this.deductionScore} + 游戏 ${this.puzzleScore} = 总分 ${this.detectiveScore}（≥${pass}），评级 ${this.getScoreAndTier().tier}！`;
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
        return `${this.ep.title}（Lv.${this.ep.difficulty} · ${this.ep.location}）：点击开始案件！`;
      case 'story':
        return `${this.ep.title}：${this.ep.hook}`;
      case 'town_explore':
        return `必须询问全部 ${this.ep.testimonies.length} 名嫌疑人口供（已问 ${this.testimonyCount}/${this.ep.testimonies.length}），才能进现场勘查！`;
      case 'bakery_photo':
        return `请找出 ${this.trueClues.length} 件关键真物证（已找 ${this.foundCount}/${this.trueClues.length}），小心别点中干扰项（扣 5 分）！`;
      case 'deduction':
        return '逻辑串联：综合全员口供与 3 件真物证，排除干扰项，选出唯一成立的推理结论！';
      case 'suspect_lineup':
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
        this.toastText = `关键物证不全！还差 ${this.trueClues.length - this.foundCount} 件真物证，不能跳过！`;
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
    this.toastText = customToast || this.defaultToastFor(next);
    return true;
  }

  public toggleNotebook(force?: boolean): boolean {
    this.notebookOpen = force !== undefined ? force : !this.notebookOpen;
    return this.notebookOpen;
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
    return pick;
  }

  // ============================================================
  // Story Mode (All 60 Episodes across 6 Seasons)
  // ============================================================
  public startEpisode(idx: number): boolean {
    const targetEp = EPISODES[idx];
    if (!targetEp) return false;
    if (!this.isEpisodeUnlocked(targetEp.id)) {
      this.toastText = `第 ${targetEp.id} 话尚未解锁！请先通关第 ${targetEp.id - 1} 话（综合总分需达标）！`;
      return false;
    }

    this.playgroundMode = false;
    this.epIndex = idx;
    this.selectedSeason = targetEp.season;
    this.dialogueIdx = 0;
    this.sideDone = {};
    this.cluesFound = {};
    this.distractorsFound = {};
    this.hintClueId = null;
    this.hintsUsed = 0;
    this.missCount = 0;
    this.wrongGuesses = 0;
    this.deductionScore = 0;
    this.puzzleScore = 0;
    this.detectiveScore = 0;
    this.lastScoreDelta = 0;
    this.outcome = 'pending';
    this.failReason = '';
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

  public rerollStoryPuzzle(seed?: number): PuzzleType {
    const s = seed ?? this.nextSeed();
    const rng = createRng(s);
    const cur = this.activePuzzle?.type;
    const candidates = PUZZLE_CATALOG.filter((p) => p.type !== cur);
    const pick = candidates[Math.floor(rng() * candidates.length)].type;
    this.activePuzzle = createPuzzle(pick, this.nextSeed(), this.ep.difficulty);
    this.toastText = `已切换同难度 Lv.${this.ep.difficulty} 新机关【${this.activePuzzle.meta.title}】`;
    return pick;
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
    const isNew = !this.sideDone[npcKey];
    this.sideDone[npcKey] = true;
    if (isNew && t) this.addDeductionScore(SCORE_RULES.WITNESS_TALK);
    const deltaTip = isNew && t ? `（推理 +${SCORE_RULES.WITNESS_TALK}）` : '';
    const msg = t
      ? `${t.speaker}（${t.role}）：「${t.quote}」${deltaTip}（口供 ${this.testimonyCount}/${this.ep.testimonies.length}）`
      : `${fallbackLabel}：「呼噜宝侦探，祝你早日破案！」`;
    this.toastText = msg;
    return msg;
  }

  public enterInvestigation(): boolean {
    if (!this.canEnterInvestigation()) {
      this.toastText = `必须问完所有嫌疑人口供！还差：${this.missingWitnessNames().join('、')}`;
      return false;
    }
    return this.goTo('bakery_photo', `全员 ${this.ep.testimonies.length} 份口供已归档！请搜查 ${this.trueClues.length} 件真物证（避开干扰项）！`);
  }

  public enterDeduction(): boolean {
    if (!this.canEnterDeduction()) {
      this.toastText = `还差 ${this.trueClues.length - this.foundCount} 件真物证未找齐，不能跳过！`;
      return false;
    }
    return this.goTo('deduction');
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
      this.toastText = `${opt.feedback}${delta > 0 ? `（推理 +${delta}）` : ''}`;
      return { ok: true, message: this.toastText, scoreDelta: delta };
    }
    this.wrongGuesses++;
    this.addDeductionScore(SCORE_RULES.DEDUCTION_WRONG);
    if (this.wrongGuesses >= SCORE_RULES.MAX_WRONG_GUESSES) {
      this.triggerLose(`累计误判达 ${this.wrongGuesses} 次，推理链断裂！请重新挑战本话！`);
      return { ok: false, message: this.failReason, scoreDelta: SCORE_RULES.DEDUCTION_WRONG };
    }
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
      this.toastText = '真物证已全部找齐！点击「逻辑推导 ›」继续！';
      return null;
    }
    this.hintClueId = next.id;
    this.hintsUsed++;
    this.addDeductionScore(SCORE_RULES.HINT_PENALTY);
    this.toastText = `提示（推理扣 ${Math.abs(SCORE_RULES.HINT_PENALTY)}）：${next.hint}`;
    return next.id;
  }

  public tapInvestigation(rx: number, ry: number): ClueTapResult {
    const hit = this.ep.clues.find((c) =>
      c.hitboxes.some((hb) => Math.hypot(rx - hb.rx, ry - hb.ry) <= hb.r)
    );
    if (!hit) {
      this.missCount++;
      this.addDeductionScore(SCORE_RULES.WRONG_SCENE_TAP);
      this.toastText = `这里没有物证（推理扣 ${Math.abs(SCORE_RULES.WRONG_SCENE_TAP)}），结合口供再仔细看！`;
      return { status: 'miss', hit: false, allFound: this.foundCount === this.trueClues.length };
    }
    if (hit.isDistractor) {
      this.distractorsFound[hit.id] = true;
      this.missCount++;
      this.addDeductionScore(SCORE_RULES.DISTRACTOR_TAP);
      this.toastText = `发现「${hit.label}」——${hit.note}（干扰项扣 5 分！）`;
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
      this.toastText = `${round.winText}（推理 +${SCORE_RULES.EVIDENCE_CORRECT}）`;
      return true;
    }
    this.wrongGuesses++;
    this.addDeductionScore(SCORE_RULES.EVIDENCE_WRONG);
    if (this.wrongGuesses >= SCORE_RULES.MAX_WRONG_GUESSES) {
      this.triggerLose(`对质累计出错 ${this.wrongGuesses} 次，被嫌疑人钻了空子！请重新挑战本话！`);
      return false;
    }
    this.toastText = `这条物证不够直接（推理扣 ${Math.abs(SCORE_RULES.EVIDENCE_WRONG)}，失误 ${this.wrongGuesses}/${SCORE_RULES.MAX_WRONG_GUESSES}），听清谎言！`;
    return false;
  }

  public nextContradictionOrMaze(): void {
    if (!this.contraSolved) return;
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
        this.playgroundWins[t] = (this.playgroundWins[t] || 0) + 1;
        this.playgroundBestScore[t] = Math.max(this.playgroundBestScore[t] || 0, this.puzzleScore);
        this.outcome = 'win';
        this.failReason = '';
        this.screen = 'result';
        this.toastText = `恭喜通关【${this.activePuzzle.meta.title} Lv.${this.activePuzzle.difficulty}】！游戏得分 ${this.puzzleScore}！`;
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
