import { EPISODES } from './EpisodeData';
import type { EpisodeDef, EpisodeSuspect } from './EpisodeData';

export type ScreenId =
  | 'hub'
  | 'episodes'
  | 'office'
  | 'story'
  | 'town_explore'
  | 'bakery_photo'
  | 'deduction'
  | 'suspect_lineup'
  | 'contradiction'
  | 'maze'
  | 'result';

export interface ClueTapResult {
  status: 'found' | 'already_found' | 'miss';
  clueId?: string;
  label?: string;
  scoreDelta: number;
  toast: string;
}

export interface MazeMoveResult {
  moved: boolean;
  won: boolean;
  openedGate: boolean;
  collected?: 'P' | 'M';
  toast: string;
}

export interface ActionResult {
  ok: boolean;
  scoreDelta: number;
  toast: string;
}

export const SCORE_RULES = {
  TESTIMONY_GAIN: 10,
  CLUE_FOUND_GAIN: 20,
  CLUE_MISS_PENALTY: -5,
  HINT_PENALTY: -15,
  DEDUCTION_GAIN: 25,
  DEDUCTION_WRONG_PENALTY: -15,
  SUSPECT_RIGHT_GAIN: 30,
  SUSPECT_WRONG_PENALTY: -20,
  CONTRA_RIGHT_GAIN: 25,
  CONTRA_WRONG_PENALTY: -15,
  MAZE_WIN_GAIN: 30,
};

export class GameEngine {
  public screen: ScreenId = 'hub';
  public epIndex = 0;
  public completedEps: Record<number, boolean> = {};
  public coins = 0;

  public dialogueIdx = 0;
  public sideDone: Record<string, boolean> = {};
  public cluesFound: Record<string, boolean> = {};
  public hintClueId: string | null = null;
  public hintsUsed = 0;
  public missCount = 0;
  public wrongGuesses = 0;

  /** 本话实时推理分（找对加分、找错/指错/呈错/提示扣分，最低为 0） */
  public detectiveScore = 0;
  public lastScoreDelta = 0;

  public deductionSolved = false;
  public deductionPickedId: string | null = null;

  public suspectPicked: string | null = null;
  public suspectConfirmed = false;
  public contraRound = 0;
  public contraSolved = false;
  public notebookOpen = false;

  public playerPos = { x: 1, y: 1 };
  public gateOpen = false;
  public mazeTaken: Record<string, boolean> = {};
  public mazeScore = 0;
  public mazeSteps = 0;

  public toastText = '';

  constructor() {
    this.resetMaze();
    this.toastText = this.defaultToastFor('hub');
  }

  public get ep(): EpisodeDef {
    return EPISODES[this.epIndex] ?? EPISODES[0];
  }

  public get foundCount(): number {
    return Object.keys(this.cluesFound).length;
  }

  public get testimonyCount(): number {
    return Object.keys(this.sideDone).length;
  }

  public get completedCount(): number {
    return Object.keys(this.completedEps).length;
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
    return this.ep.testimonies.filter((t) => !this.sideDone[t.id]).map((t) => t.npcName);
  }

  private applyScore(delta: number): number {
    this.detectiveScore = Math.max(0, this.detectiveScore + delta);
    this.lastScoreDelta = delta;
    return delta;
  }

  public defaultToastFor(screen: ScreenId): string {
    const ep = this.ep;
    switch (screen) {
      case 'hub':
        return '点击角色打招呼，或点「选集（1–6 话）」开启严谨推理之旅！';
      case 'episodes':
        return `第一季共 6 话连续剧情，已破案 ${this.completedCount}/6，点击任意一话开始调查！`;
      case 'office':
        return `${ep.title}：${ep.hook}`;
      case 'story':
        return `开场剧场 ${this.dialogueIdx + 1}/${ep.introBeats.length}：点击对话框或「下一幕」了解案情`;
      case 'town_explore':
        return this.canEnterInvestigation()
          ? '3 位证言已全部录完！现在可以进入案发现场搜证了！'
          : `证言走访 (${this.testimonyCount}/3)：必须听完所有 3 位证人（还差：${this.missingWitnessNames().join('、')}）才能进现场！`;
      case 'bakery_photo':
        return this.canEnterDeduction()
          ? '3 件现场物证已找齐！点击右下角进入「逻辑推演」锁定真相！'
          : `开放搜证 (${this.foundCount}/3)：找对 +20 分、点错 -5 分，找齐 3 件物证前禁止跳过！`;
      case 'deduction':
        return '逻辑推演：结合「笔记」里的 3 条证言和 3 件物证，选出唯一成立的推理链（选对 +25 / 选错 -15）！';
      case 'suspect_lineup':
        return '有理有据指认嫌疑人：选对 +30 分，乱猜指错将扣 -20 分！';
      case 'contradiction':
        return `当面对质 ${ep.culpritName}（第 ${this.contraRound + 1}/${ep.contraRounds.length} 轮）：呈对 +25 分，呈错 -15 分！`;
      case 'maze':
        return this.gateOpen
          ? `蓝漆铁门已开启！用方向键/WASD 或右侧按钮追上「${ep.culpritName}」！`
          : `11×9 迷宫追捕：先踩金色钥匙机关打开蓝漆铁门，再抓住${ep.culpritName}！`;
      case 'result':
        return `破案成功！获得 ${ep.fragment}`;
    }
  }

  public goTo(next: ScreenId, customToast?: string): boolean {
    // Hard anti-skip invariant: never allow jumping ahead without completing prerequisites
    if (next === 'bakery_photo' && !this.canEnterInvestigation()) {
      this.toastText = `禁止跳过！还差 ${this.missingWitnessNames().join('、')} 的证言未收集，请先听完 3 位证人！`;
      return false;
    }
    if (next === 'deduction' && !this.canEnterDeduction()) {
      const remClues = this.ep.clues.length - this.foundCount;
      this.toastText = !this.canEnterInvestigation()
        ? `禁止跳过！请先收集全部 3 位证人证言！`
        : `禁止跳过！还有 ${remClues} 件现场物证未找到，侦探不能靠猜！`;
      return false;
    }
    if (next === 'suspect_lineup' && !this.canEnterSuspectLineup()) {
      this.toastText = !this.canEnterDeduction()
        ? '禁止跳过！请先集齐 3 位证言和 3 件现场物证，再完成逻辑推演！'
        : '禁止跳过！请先在「逻辑推演」中串联证言与物证，再指认嫌疑人！';
      return false;
    }
    if (next === 'contradiction' && !this.canEnterContradiction()) {
      this.toastText = '请先完成逻辑推演并正确指认嫌疑人，才能进入当面对质！';
      return false;
    }

    this.screen = next;
    this.notebookOpen = false;
    this.toastText = customToast ?? this.defaultToastFor(next);
    return true;
  }

  public toggleNotebook(force?: boolean): boolean {
    this.notebookOpen = force !== undefined ? force : !this.notebookOpen;
    return this.notebookOpen;
  }

  public startEpisode(idx: number): void {
    this.epIndex = Math.max(0, Math.min(EPISODES.length - 1, idx));
    this.dialogueIdx = 0;
    this.sideDone = {};
    this.cluesFound = {};
    this.hintClueId = null;
    this.hintsUsed = 0;
    this.missCount = 0;
    this.wrongGuesses = 0;
    this.detectiveScore = 0;
    this.lastScoreDelta = 0;
    this.deductionSolved = false;
    this.deductionPickedId = null;
    this.suspectPicked = null;
    this.suspectConfirmed = false;
    this.contraRound = 0;
    this.contraSolved = false;
    this.notebookOpen = false;
    this.resetMaze();
    this.goTo('office');
  }

  public resetMaze(): void {
    const m = this.ep.maze;
    this.playerPos = { x: m.start.x, y: m.start.y };
    this.gateOpen = false;
    this.mazeTaken = {};
    this.mazeScore = 0;
    this.mazeSteps = 0;
  }

  public advanceStory(): void {
    if (this.dialogueIdx < this.ep.introBeats.length - 1) {
      this.dialogueIdx += 1;
      this.goTo('story');
    } else {
      this.goTo('town_explore');
    }
  }

  public talkToNpc(npcKey: string, fallbackLabel: string): string {
    const t = this.ep.testimonies.find((item) => item.npcKey === npcKey);
    if (!t) {
      this.toastText = `${fallbackLabel}：先听完 3 位证人，再去现场找齐 3 件物证！`;
      return this.toastText;
    }
    if (!this.sideDone[t.id]) {
      this.sideDone[t.id] = true;
      this.coins += t.coins;
      this.applyScore(SCORE_RULES.TESTIMONY_GAIN);
      this.toastText = `${t.statement}（+${SCORE_RULES.TESTIMONY_GAIN} 推理分，+${t.coins} 金币）`;
    } else {
      this.toastText = `【已记录证言】${t.statement}`;
    }
    return this.toastText;
  }

  public enterInvestigation(): boolean {
    if (!this.canEnterInvestigation()) {
      this.toastText = `禁止跳过！还差「${this.missingWitnessNames().join('、')}」的证言未听取，请先全部录完！`;
      return false;
    }
    this.hintClueId = null;
    return this.goTo('bakery_photo');
  }

  public enterDeduction(): boolean {
    if (!this.canEnterDeduction()) {
      const rem = this.ep.clues.length - this.foundCount;
      this.toastText = !this.canEnterInvestigation()
        ? '禁止跳过！请先收集全部 3 位证人证言！'
        : `禁止跳过！现场还有 ${rem} 件关键物证未找到，收集齐前不能进入推理！`;
      return false;
    }
    return this.goTo('deduction');
  }

  public submitDeduction(optionId: string): ActionResult {
    const opt = this.ep.deduction.options.find((o) => o.id === optionId);
    if (!opt) {
      return { ok: false, scoreDelta: 0, toast: this.toastText };
    }
    this.deductionPickedId = opt.id;
    if (opt.ok) {
      if (!this.deductionSolved) {
        this.deductionSolved = true;
        this.applyScore(SCORE_RULES.DEDUCTION_GAIN);
      }
      this.toastText = opt.msg;
      return { ok: true, scoreDelta: SCORE_RULES.DEDUCTION_GAIN, toast: this.toastText };
    }
    this.wrongGuesses += 1;
    this.applyScore(SCORE_RULES.DEDUCTION_WRONG_PENALTY);
    this.toastText = opt.msg;
    return { ok: false, scoreDelta: SCORE_RULES.DEDUCTION_WRONG_PENALTY, toast: this.toastText };
  }

  public enterSuspectLineup(): boolean {
    if (!this.canEnterSuspectLineup()) {
      this.toastText = '禁止跳过！必须先集齐证言和物证，并完成「逻辑推演」才能指认嫌疑人！';
      return false;
    }
    this.suspectPicked = null;
    return this.goTo('suspect_lineup');
  }

  public requestHint(): string | null {
    const remaining = this.ep.clues.filter((c) => !this.cluesFound[c.id]);
    if (remaining.length === 0) return null;
    this.hintsUsed += 1;
    this.hintClueId = remaining[0].id;
    this.applyScore(SCORE_RULES.HINT_PENALTY);
    this.toastText = `呼噜宝提示（${SCORE_RULES.HINT_PENALTY} 推理分）：看看我标的黄圈附近有什么不对劲？`;
    return this.hintClueId;
  }

  public tapInvestigation(rx: number, ry: number): ClueTapResult {
    const hit = this.ep.clues.find(
      (c) => !this.cluesFound[c.id] && c.hitboxes.some((hb) => Math.hypot(rx - hb.rx, ry - hb.ry) <= hb.r)
    );
    if (hit) {
      this.cluesFound[hit.id] = true;
      if (this.hintClueId === hit.id) this.hintClueId = null;
      this.applyScore(SCORE_RULES.CLUE_FOUND_GAIN);
      const cnt = this.foundCount;
      this.toastText = `发现「${hit.label}」（${cnt}/3，+${SCORE_RULES.CLUE_FOUND_GAIN} 推理分）：${hit.detail}`;
      return { status: 'found', clueId: hit.id, label: hit.label, scoreDelta: SCORE_RULES.CLUE_FOUND_GAIN, toast: this.toastText };
    }

    const already = this.ep.clues.find(
      (c) => this.cluesFound[c.id] && c.hitboxes.some((hb) => Math.hypot(rx - hb.rx, ry - hb.ry) <= hb.r)
    );
    if (already) {
      this.toastText = `「${already.label}」已经收入笔记啦，再去寻找其他可疑处吧！`;
      return { status: 'already_found', clueId: already.id, label: already.label, scoreDelta: 0, toast: this.toastText };
    }

    this.missCount += 1;
    this.applyScore(SCORE_RULES.CLUE_MISS_PENALTY);
    this.toastText =
      this.missCount >= 4
        ? `这里没有异常（${SCORE_RULES.CLUE_MISS_PENALTY} 推理分）。实在卡住可点右上角「提示」哦！`
        : `点偏了，这里很正常（${SCORE_RULES.CLUE_MISS_PENALTY} 推理分），再仔细观察现场细节！`;
    return { status: 'miss', scoreDelta: SCORE_RULES.CLUE_MISS_PENALTY, toast: this.toastText };
  }

  public pickSuspect(s: EpisodeSuspect): boolean {
    if (!this.canEnterSuspectLineup()) {
      this.toastText = '禁止跳过！请先完成证言收集、现场搜证与逻辑推演！';
      return false;
    }
    this.suspectPicked = s.key;
    if (s.isCulprit) {
      this.suspectConfirmed = true;
      this.coins += 50;
      this.applyScore(SCORE_RULES.SUSPECT_RIGHT_GAIN);
      this.contraRound = 0;
      this.contraSolved = false;
      this.goTo('contradiction', `锁定「${s.name}」（+${SCORE_RULES.SUSPECT_RIGHT_GAIN} 推理分）！现在用物证逐条戳穿他的说法！`);
      return true;
    }
    this.wrongGuesses += 1;
    this.applyScore(SCORE_RULES.SUSPECT_WRONG_PENALTY);
    this.goTo('suspect_lineup', `${s.name}（${SCORE_RULES.SUSPECT_WRONG_PENALTY} 推理分）：${s.exoneration}`);
    return false;
  }

  public submitEvidence(clueId: string): boolean {
    const round = this.ep.contraRounds[this.contraRound] ?? this.ep.contraRounds[0];
    const ev = round.evidences.find((e) => e.clueId === clueId);
    if (!ev) return false;
    if (ev.ok && !this.contraSolved) {
      this.contraSolved = true;
      this.applyScore(SCORE_RULES.CONTRA_RIGHT_GAIN);
      this.toastText = `${ev.msg}（+${SCORE_RULES.CONTRA_RIGHT_GAIN} 推理分）`;
      return true;
    }
    if (!ev.ok) {
      this.wrongGuesses += 1;
      this.applyScore(SCORE_RULES.CONTRA_WRONG_PENALTY);
      this.toastText = `${ev.msg}（${SCORE_RULES.CONTRA_WRONG_PENALTY} 推理分）`;
    }
    return false;
  }

  public nextContradictionOrMaze(): void {
    if (!this.contraSolved) {
      this.toastText = '请先选出正确物证戳穿本轮谎言！';
      return;
    }
    const isLast = this.contraRound >= this.ep.contraRounds.length - 1;
    this.contraSolved = false;
    if (!isLast) {
      this.contraRound += 1;
      this.goTo('contradiction');
    } else {
      this.resetMaze();
      this.goTo('maze', `戳穿全部谎言！快进 11×9 迷宫追捕${this.ep.culpritName}！`);
    }
  }

  public moveMaze(dx: number, dy: number): MazeMoveResult {
    const m = this.ep.maze;
    const nx = this.playerPos.x + dx;
    const ny = this.playerPos.y + dy;
    if (nx < 0 || ny < 0 || nx >= m.width || ny >= m.height) {
      return { moved: false, won: false, openedGate: false, toast: this.toastText };
    }
    if (m.grid[ny][nx] === '#') {
      this.toastText = '哎呀，撞到砖墙啦！';
      return { moved: false, won: false, openedGate: false, toast: this.toastText };
    }
    if (nx === m.gatePos.x && ny === m.gatePos.y && !this.gateOpen) {
      this.toastText = '蓝漆铁门还锁着！先去踩金色钥匙机关打开它！';
      return { moved: false, won: false, openedGate: false, toast: this.toastText };
    }

    this.playerPos = { x: nx, y: ny };
    this.mazeSteps += 1;

    if (nx === m.switchPos.x && ny === m.switchPos.y && !this.gateOpen) {
      this.gateOpen = true;
      this.mazeScore += 500;
      this.toastText = `轰隆隆！金色钥匙机关已打开蓝漆铁门！快去抓${this.ep.culpritName}！`;
      return { moved: true, won: false, openedGate: true, toast: this.toastText };
    }

    const cell = m.grid[ny][nx];
    const key = `${nx},${ny}`;
    if ((cell === 'P' || cell === 'M') && !this.mazeTaken[key]) {
      this.mazeTaken[key] = true;
      const pts = cell === 'M' ? 600 : 300;
      this.mazeScore += pts;
      this.coins += cell === 'M' ? 30 : 15;
      this.toastText = cell === 'M' ? `找到黄金印记！+${pts} 分` : `捡到紫薯派！+${pts} 分`;
      return { moved: true, won: false, openedGate: false, collected: cell, toast: this.toastText };
    }

    if (nx === m.goal.x && ny === m.goal.y) {
      this.coins += 100;
      this.applyScore(SCORE_RULES.MAZE_WIN_GAIN);
      this.completedEps[this.ep.id] = true;
      this.goTo('result', `成功在出口截住${this.ep.culpritName}（+${SCORE_RULES.MAZE_WIN_GAIN} 推理分）！`);
      return { moved: true, won: true, openedGate: false, toast: this.toastText };
    }

    this.toastText = this.defaultToastFor('maze');
    return { moved: true, won: false, openedGate: false, toast: this.toastText };
  }

  public getMaxDetectiveScore(): number {
    const ep = this.ep;
    return (
      ep.testimonies.length * SCORE_RULES.TESTIMONY_GAIN +
      ep.clues.length * SCORE_RULES.CLUE_FOUND_GAIN +
      SCORE_RULES.DEDUCTION_GAIN +
      SCORE_RULES.SUSPECT_RIGHT_GAIN +
      ep.contraRounds.length * SCORE_RULES.CONTRA_RIGHT_GAIN +
      SCORE_RULES.MAZE_WIN_GAIN
    );
  }

  public getScoreAndTier(): { score: number; maxScore: number; pct: number; tier: string } {
    const maxScore = this.getMaxDetectiveScore();
    const score = this.detectiveScore;
    const pct = maxScore > 0 ? Math.min(100, Math.round((score / maxScore) * 100)) : 0;
    const tier =
      pct >= 95 && this.wrongGuesses === 0 && this.hintsUsed === 0
        ? 'S 级 · 完美破案 · 黄金呼噜旋风'
        : pct >= 80
          ? 'A 级 · 出色推理 · 铁证如山'
          : pct >= 60
            ? 'B 级 · 稳健破案 · 经典噗噗一击'
            : 'C 级 · 险胜破案 · 还要更细心哦';
    return { score, maxScore, pct, tier };
  }
}
