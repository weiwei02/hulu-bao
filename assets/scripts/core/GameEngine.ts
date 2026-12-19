import { EPISODES } from './EpisodeData';
import type {
  EpisodeDef,
  EpisodeSuspect,
  EpisodeDeductionOption,
  EpisodeContraEvidence,
} from './EpisodeData';
import {
  PUZZLE_CATALOG,
  EPISODE_PUZZLE_POOLS,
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
  status: 'found' | 'already_found' | 'miss';
  hit: boolean;
  alreadyFound?: boolean;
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
  public completedEps: Record<number, boolean> = {};
  public unlockedMaxEp = 1;
  public coins = 0;

  // Story & Investigation state
  public dialogueIdx = 0;
  public sideDone: Record<string, boolean> = {};
  public cluesFound: Record<string, boolean> = {};
  public hintClueId: string | null = null;
  public hintsUsed = 0;
  public missCount = 0;
  public wrongGuesses = 0;

  // Score & Outcome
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
  public playgroundWins: Record<string, number> = {};
  public playgroundBestScore: Record<string, number> = {};
  public epPlayCounts: Record<number, number> = {};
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

  public get foundCount(): number {
    return this.ep.clues.filter((c) => this.cluesFound[c.id]).length;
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

  public canEnterInvestigation(): boolean {
    return this.testimonyCount >= this.ep.testimonies.length;
  }

  public canEnterDeduction(): boolean {
    return this.canEnterInvestigation() && this.foundCount >= this.ep.clues.length;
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

  private addScore(delta: number): void {
    this.lastScoreDelta = delta;
    this.detectiveScore = Math.max(0, this.detectiveScore + delta);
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
        `推理分 ${this.detectiveScore} 未达到及格线 ${pass} 分！请重新挑战本话，减少误判后再解锁下一话！`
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
    this.toastText = `结案成功！推理分 ${this.detectiveScore}/${this.getMaxDetectiveScore()}（≥${pass}），评级 ${this.getScoreAndTier().tier}！`;
  }

  public defaultToastFor(screen: ScreenId): string {
    switch (screen) {
      case 'hub':
        return '呼噜宝与小熊布朗就位！可玩 6 话主线推理，或直入「脑力游乐场 · 30 种儿童益智全集」！';
      case 'episodes':
        return `选集共 6 话（已解锁至第 ${this.unlockedMaxEp} 话）：每话须达到 60% 推理及格分才能解锁下一话！`;
      case 'playground':
        return `呼噜宝脑力游乐场：共 30 种原创儿童益智游戏（已通关 ${this.playgroundClearedCount}/30），限时挑战 + 错判扣分！`;
      case 'office':
        return `第 ${this.ep.id} 话「${this.ep.title}」：点击开始剧情！`;
      case 'story':
        return `第 ${this.ep.id} 话开场：${this.ep.hook}`;
      case 'town_explore':
        return `必须问完全部 ${this.ep.testimonies.length} 位证人（已问 ${this.testimonyCount}/${this.ep.testimonies.length}），才能进现场勘查！`;
      case 'bakery_photo':
        return `已收集物证 ${this.foundCount}/${this.ep.clues.length}：全部找齐后解锁「逻辑推导」，点错扣 5 分！`;
      case 'deduction':
        return '逻辑串联：综合 3 条证言与 3 件物证，选出唯一成立的推理结论（答错扣 15 分）！';
      case 'suspect_lineup':
        return '全员列队：结合已锁定的证据链指认真凶（猜错扣 20 分，累计错 4 次直接失败）！';
      case 'contradiction':
        return `当面对质（第 ${this.contraRound + 1}/${this.ep.contraRounds.length} 轮）：选出戳穿谎言的物证！`;
      case 'maze':
        return this.activePuzzle
          ? `【${this.activePuzzle.meta.title}】${this.activePuzzle.meta.howToPlay}`
          : '完成终局脑力解谜即可过关！';
      case 'result':
        return this.outcome === 'lose' ? this.failReason : '恭喜通关！';
    }
  }

  public goTo(next: ScreenId, customToast?: string): boolean {
    if (!this.playgroundMode) {
      if (next === 'bakery_photo' && !this.canEnterInvestigation()) {
        this.toastText = `还不能勘查现场！请先询问未采访证人：${this.missingWitnessNames().join('、')}`;
        return false;
      }
      if (next === 'deduction' && !this.canEnterDeduction()) {
        this.toastText = `线索不全！还差 ${this.ep.clues.length - this.foundCount} 件物证未找到，不能跳过！`;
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
  // 30-Game Playground Mode
  // ============================================================
  public openPlayground(cat?: PuzzleCategory): void {
    this.playgroundMode = true;
    if (cat) this.playgroundCategory = cat;
    this.goTo('playground');
  }

  public startPlaygroundPuzzle(type: PuzzleType, seed?: number): void {
    this.playgroundMode = true;
    this.detectiveScore = 100;
    this.lastScoreDelta = 0;
    this.outcome = 'pending';
    this.failReason = '';
    const s = seed ?? this.nextSeed();
    this.activePuzzle = createPuzzle(type, s);
    this.screen = 'maze';
    this.toastText = `【${this.activePuzzle.meta.title}】${this.activePuzzle.meta.howToPlay}`;
  }

  public startRandomPlaygroundPuzzle(seed?: number): PuzzleType {
    const s = seed ?? this.nextSeed();
    const rng = createRng(s);
    const pick = PUZZLE_CATALOG[Math.floor(rng() * PUZZLE_CATALOG.length)].type;
    this.startPlaygroundPuzzle(pick, this.nextSeed());
    return pick;
  }

  // ============================================================
  // Story Mode (6 Episodes)
  // ============================================================
  public startEpisode(idx: number): boolean {
    const targetEp = EPISODES[idx];
    if (!targetEp) return false;
    if (!this.isEpisodeUnlocked(targetEp.id)) {
      this.toastText = `第 ${targetEp.id} 话尚未解锁！请先通关第 ${targetEp.id - 1} 话（推理分需达标）！`;
      return false;
    }

    this.playgroundMode = false;
    this.epIndex = idx;
    this.dialogueIdx = 0;
    this.sideDone = {};
    this.cluesFound = {};
    this.hintClueId = null;
    this.hintsUsed = 0;
    this.missCount = 0;
    this.wrongGuesses = 0;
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

    this.epPlayCounts[targetEp.id] = (this.epPlayCounts[targetEp.id] || 0) + 1;
    this.resetStage8Puzzle();
    this.goTo('office');
    return true;
  }

  public resetStage8Puzzle(customType?: PuzzleType, seed?: number): void {
    const pool = EPISODE_PUZZLE_POOLS[this.ep.id] || ['maze'];
    const playCount = this.epPlayCounts[this.ep.id] || 1;
    // First run uses signature puzzle pool[0]; replays rotate through the 5-game pool!
    const chosen: PuzzleType = customType || pool[(playCount - 1) % pool.length];
    this.activePuzzle = createPuzzle(chosen, seed ?? this.nextSeed());
  }

  public rerollStoryPuzzle(seed?: number): PuzzleType {
    const s = seed ?? this.nextSeed();
    const rng = createRng(s);
    const cur = this.activePuzzle?.type;
    const candidates = PUZZLE_CATALOG.filter((p) => p.type !== cur);
    const pick = candidates[Math.floor(rng() * candidates.length)].type;
    this.activePuzzle = createPuzzle(pick, this.nextSeed());
    this.toastText = `已切换新益智机关【${this.activePuzzle.meta.title}】${this.activePuzzle.meta.howToPlay}`;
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
    if (isNew && t) this.addScore(SCORE_RULES.WITNESS_TALK);
    const deltaTip = isNew && t ? `（+${SCORE_RULES.WITNESS_TALK} 分）` : '';
    const msg = t
      ? `${t.speaker}：「${t.quote}」${deltaTip}（证言 ${this.testimonyCount}/${this.ep.testimonies.length}）`
      : `${fallbackLabel}：「呼噜宝侦探，祝你早日破案！」`;
    this.toastText = msg;
    return msg;
  }

  public enterInvestigation(): boolean {
    if (!this.canEnterInvestigation()) {
      this.toastText = `证人还没问完！请先点击：${this.missingWitnessNames().join('、')}`;
      return false;
    }
    return this.goTo('bakery_photo', `全部证言已记入笔记！请仔细搜查 ${this.ep.clues.length} 件关键物证！`);
  }

  public enterDeduction(): boolean {
    if (!this.canEnterDeduction()) {
      this.toastText = `还差 ${this.ep.clues.length - this.foundCount} 件物证未集齐，不能凭空推理！`;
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
      if (delta > 0) this.addScore(delta);
      this.toastText = `${opt.feedback}${delta > 0 ? `（+${delta} 分）` : ''}`;
      return { ok: true, message: this.toastText, scoreDelta: delta };
    }
    this.wrongGuesses++;
    this.addScore(SCORE_RULES.DEDUCTION_WRONG);
    if (this.wrongGuesses >= SCORE_RULES.MAX_WRONG_GUESSES) {
      this.triggerLose(`累计误判达 ${this.wrongGuesses} 次，线索链断裂！请重新挑战本话！`);
      return { ok: false, message: this.failReason, scoreDelta: SCORE_RULES.DEDUCTION_WRONG };
    }
    this.toastText = `${opt.feedback}（扣 ${Math.abs(SCORE_RULES.DEDUCTION_WRONG)} 分，失误 ${this.wrongGuesses}/${SCORE_RULES.MAX_WRONG_GUESSES}）`;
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
    const next = this.ep.clues.find((c) => !this.cluesFound[c.id]);
    if (!next) {
      this.toastText = '物证已全部找齐！点击「逻辑推导 ›」继续！';
      return null;
    }
    this.hintClueId = next.id;
    this.hintsUsed++;
    this.addScore(SCORE_RULES.HINT_PENALTY);
    this.toastText = `提示（扣 ${Math.abs(SCORE_RULES.HINT_PENALTY)} 分）：${next.hint}`;
    return next.id;
  }

  public tapInvestigation(rx: number, ry: number): ClueTapResult {
    const hit = this.ep.clues.find((c) =>
      c.hitboxes.some((hb) => Math.hypot(rx - hb.rx, ry - hb.ry) <= hb.r)
    );
    if (!hit) {
      this.missCount++;
      this.addScore(SCORE_RULES.WRONG_SCENE_TAP);
      this.toastText = `这里不是有效物证（扣 ${Math.abs(SCORE_RULES.WRONG_SCENE_TAP)} 分），结合证人证言再看看！`;
      return { status: 'miss', hit: false, allFound: this.foundCount === this.ep.clues.length };
    }
    if (this.cluesFound[hit.id]) {
      this.toastText = `物证「${hit.label}」已经收入案件笔记了！`;
      return { status: 'already_found', hit: true, alreadyFound: true, clueId: hit.id, label: hit.label, allFound: this.foundCount === this.ep.clues.length };
    }
    this.cluesFound[hit.id] = true;
    this.addScore(SCORE_RULES.CLUE_FOUND);
    if (this.hintClueId === hit.id) this.hintClueId = null;
    const allFound = this.foundCount === this.ep.clues.length;
    this.toastText = `发现物证「${hit.label}」（+${SCORE_RULES.CLUE_FOUND} 分）：${hit.note}`;
    return { status: 'found', hit: true, alreadyFound: false, clueId: hit.id, label: hit.label, allFound };
  }

  public pickSuspect(s: EpisodeSuspect): boolean {
    if (!this.canEnterSuspectLineup()) {
      this.toastText = '请先集齐线索并完成逻辑推导！';
      return false;
    }
    this.suspectPicked = s.name;
    if (s.isCulprit) {
      const firstConfirm = !this.suspectConfirmed;
      this.suspectConfirmed = true;
      if (firstConfirm) this.addScore(SCORE_RULES.SUSPECT_CORRECT);
      this.toastText = `锁定真凶「${s.name}」（+${SCORE_RULES.SUSPECT_CORRECT} 分）！进入当面对质！`;
      this.screen = 'contradiction';
      return true;
    }
    this.wrongGuesses++;
    this.addScore(SCORE_RULES.SUSPECT_WRONG);
    if (this.wrongGuesses >= SCORE_RULES.MAX_WRONG_GUESSES) {
      this.triggerLose(`累计误判达 ${this.wrongGuesses} 次，真凶已逃脱！请重新挑战本话！`);
      return false;
    }
    this.toastText = `${s.name}：${s.exoneration}（扣 ${Math.abs(SCORE_RULES.SUSPECT_WRONG)} 分，失误 ${this.wrongGuesses}/${SCORE_RULES.MAX_WRONG_GUESSES}）`;
    return false;
  }

  public submitEvidence(clueId: string): boolean {
    const round = this.ep.contraRounds[this.contraRound];
    const picked = round.evidences.find((e) => e.clueId === clueId);
    if (!picked) return false;
    if (picked.ok) {
      const firstSolve = !this.contraSolved;
      this.contraSolved = true;
      if (firstSolve) this.addScore(SCORE_RULES.EVIDENCE_CORRECT);
      this.toastText = `${round.winText}（+${SCORE_RULES.EVIDENCE_CORRECT} 分）`;
      return true;
    }
    this.wrongGuesses++;
    this.addScore(SCORE_RULES.EVIDENCE_WRONG);
    if (this.wrongGuesses >= SCORE_RULES.MAX_WRONG_GUESSES) {
      this.triggerLose(`对质累计出错 ${this.wrongGuesses} 次，被嫌疑人钻了空子！请重新挑战本话！`);
      return false;
    }
    this.toastText = `这条物证还不够直接（扣 ${Math.abs(SCORE_RULES.EVIDENCE_WRONG)} 分，失误 ${this.wrongGuesses}/${SCORE_RULES.MAX_WRONG_GUESSES}），听清谎言！`;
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
  // Unified 30-Game Puzzle Tick & Action Bridge
  // ============================================================
  public tick(dt: number): { needsRender: boolean; timedOut: boolean } {
    if (this.screen !== 'maze' || !this.activePuzzle) {
      return { needsRender: false, timedOut: false };
    }
    const res = tickPuzzle(this.activePuzzle, dt);
    if (res.timedOut) {
      this.triggerLose(this.activePuzzle.failReason);
      return { needsRender: true, timedOut: true };
    }
    return res;
  }

  public doPuzzleAction(action: PuzzleAction): PuzzleStepResult {
    if (!this.activePuzzle) {
      return { ok: false, scoreDelta: 0, message: '暂无进行中的解谜', changed: false };
    }
    const res = applyPuzzleAction(this.activePuzzle, action);
    if (res.scoreDelta !== 0) this.addScore(res.scoreDelta);
    this.toastText = res.message;

    if (this.activePuzzle.status === 'won') {
      if (this.playgroundMode) {
        const t = this.activePuzzle.type;
        this.playgroundWins[t] = (this.playgroundWins[t] || 0) + 1;
        this.playgroundBestScore[t] = Math.max(this.playgroundBestScore[t] || 0, this.detectiveScore);
        this.outcome = 'win';
        this.failReason = '';
        this.screen = 'result';
        this.toastText = `恭喜通关【${this.activePuzzle.meta.title}】！本局得分 ${this.detectiveScore}！`;
      } else {
        this.addScore(SCORE_RULES.PUZZLE_WIN);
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
      this.ep.clues.length * SCORE_RULES.CLUE_FOUND +
      SCORE_RULES.DEDUCTION_CORRECT +
      SCORE_RULES.SUSPECT_CORRECT +
      this.ep.contraRounds.length * SCORE_RULES.EVIDENCE_CORRECT +
      SCORE_RULES.PUZZLE_WIN
    );
  }

  public getScoreAndTier(): { score: number; maxScore: number; passScore: number; pct: number; tier: string } {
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
    return { score, maxScore, passScore, pct, tier };
  }

  public getCatalogMeta(type: PuzzleType) {
    return getPuzzleMeta(type);
  }
}
