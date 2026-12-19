import { EPISODES } from './EpisodeData';
import type { EpisodeDef, EpisodeSuspect } from './EpisodeData';

export type ScreenId =
  | 'hub'
  | 'episodes'
  | 'office'
  | 'story'
  | 'town_explore'
  | 'bakery_photo'
  | 'suspect_lineup'
  | 'contradiction'
  | 'maze'
  | 'result';

export interface ClueTapResult {
  status: 'found' | 'already_found' | 'miss';
  clueId?: string;
  label?: string;
  toast: string;
}

export interface MazeMoveResult {
  moved: boolean;
  won: boolean;
  openedGate: boolean;
  collected?: 'P' | 'M';
  toast: string;
}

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

  public suspectPicked: string | null = null;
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

  public defaultToastFor(screen: ScreenId): string {
    const ep = this.ep;
    switch (screen) {
      case 'hub':
        return '点击角色打招呼，或点「选集（1–6 话）」自由游玩全部 6 话案件！';
      case 'episodes':
        return `第一季共 6 话，已破案 ${this.completedCount}/6，点击任意一话即可开始！`;
      case 'office':
        return `${ep.title}：${ep.hook}`;
      case 'story':
        return `开场剧场 ${this.dialogueIdx + 1}/${ep.introBeats.length}：点击对话框或「下一幕」继续`;
      case 'town_explore':
        return `证言走访 (${this.testimonyCount}/3)：逐个点击 3 位证人收集关键证言，随时可点右上角「笔记」回看！`;
      case 'bakery_photo':
        return `开放搜证 (${this.foundCount}/3)：自行观察画面，直接点击 3 处可疑物证！`;
      case 'suspect_lineup':
        return '结合「笔记」里的证言与 3 件物证，先指认出真正的当事人，再当面对质！';
      case 'contradiction':
        return `当面对质 ${ep.culpritName}（第 ${this.contraRound + 1}/${ep.contraRounds.length} 轮）：选出直接戳穿谎言的物证！`;
      case 'maze':
        return this.gateOpen
          ? `蓝漆铁门已开启！用方向键/WASD 或右侧按钮追上「${ep.culpritName}」！`
          : `11×9 迷宫追捕：先踩黄色「${ep.maze.switchLabel}」开铁门，再抓住${ep.culpritName}！`;
      case 'result':
        return `破案成功！获得 ${ep.fragment}`;
    }
  }

  public goTo(next: ScreenId, customToast?: string): void {
    this.screen = next;
    this.notebookOpen = false;
    this.toastText = customToast ?? this.defaultToastFor(next);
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
    this.suspectPicked = null;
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
      this.toastText = `${fallbackLabel}：先听完 3 位证人，再去现场找 3 件物证！`;
      return this.toastText;
    }
    if (!this.sideDone[t.id]) {
      this.sideDone[t.id] = true;
      this.coins += t.coins;
    }
    this.toastText = `${t.statement}（+${t.coins} 金币）`;
    return this.toastText;
  }

  public enterInvestigation(): void {
    this.cluesFound = {};
    this.hintClueId = null;
    this.missCount = 0;
    this.goTo('bakery_photo');
  }

  public requestHint(): string | null {
    const remaining = this.ep.clues.filter((c) => !this.cluesFound[c.id]);
    if (remaining.length === 0) return null;
    this.hintsUsed += 1;
    this.hintClueId = remaining[0].id;
    this.toastText = '呼噜宝：看看我标的圆圈附近有什么不对劲？';
    return this.hintClueId;
  }

  public tapInvestigation(rx: number, ry: number): ClueTapResult {
    const hit = this.ep.clues.find(
      (c) => !this.cluesFound[c.id] && c.hitboxes.some((hb) => Math.hypot(rx - hb.rx, ry - hb.ry) <= hb.r)
    );
    if (hit) {
      this.cluesFound[hit.id] = true;
      if (this.hintClueId === hit.id) this.hintClueId = null;
      this.missCount = 0;
      const cnt = this.foundCount;
      this.toastText = `发现「${hit.label}」（${cnt}/3）：${hit.detail}`;
      return { status: 'found', clueId: hit.id, label: hit.label, toast: this.toastText };
    }

    const already = this.ep.clues.find(
      (c) => this.cluesFound[c.id] && c.hitboxes.some((hb) => Math.hypot(rx - hb.rx, ry - hb.ry) <= hb.r)
    );
    if (already) {
      this.toastText = `「${already.label}」已经找到啦，再去寻找其他可疑处吧！`;
      return { status: 'already_found', clueId: already.id, label: already.label, toast: this.toastText };
    }

    this.missCount += 1;
    this.toastText =
      this.missCount >= 4
        ? '呼噜呼噜，这里没发现异常。实在卡住可点右上角「提示」哦！'
        : '这里看起来很正常，再仔细观察桌面、地板和角落！';
    return { status: 'miss', toast: this.toastText };
  }

  public pickSuspect(s: EpisodeSuspect): boolean {
    this.suspectPicked = s.key;
    if (s.isCulprit) {
      this.coins += 50;
      this.contraRound = 0;
      this.contraSolved = false;
      this.goTo('contradiction', `锁定「${s.name}」！现在用证物逐条戳穿他的说法！`);
      return true;
    }
    this.wrongGuesses += 1;
    this.goTo('suspect_lineup', `${s.name}：${s.exoneration}`);
    return false;
  }

  public submitEvidence(clueId: string): boolean {
    const round = this.ep.contraRounds[this.contraRound] ?? this.ep.contraRounds[0];
    const ev = round.evidences.find((e) => e.clueId === clueId);
    if (!ev) return false;
    if (ev.ok && !this.contraSolved) {
      this.contraSolved = true;
      this.toastText = ev.msg;
      return true;
    }
    if (!ev.ok) {
      this.wrongGuesses += 1;
      this.toastText = ev.msg;
    }
    return false;
  }

  public nextContradictionOrMaze(): void {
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
      this.toastText = `蓝漆铁门还锁着！先去踩黄色「${m.switchLabel}」打开它！`;
      return { moved: false, won: false, openedGate: false, toast: this.toastText };
    }

    this.playerPos = { x: nx, y: ny };
    this.mazeSteps += 1;

    if (nx === m.switchPos.x && ny === m.switchPos.y && !this.gateOpen) {
      this.gateOpen = true;
      this.mazeScore += 500;
      this.toastText = `轰隆隆！「${m.switchLabel}」已打开蓝漆铁门！快去抓${this.ep.culpritName}！`;
      return { moved: true, won: false, openedGate: true, toast: this.toastText };
    }

    const cell = m.grid[ny][nx];
    const key = `${nx},${ny}`;
    if ((cell === 'P' || cell === 'M') && !this.mazeTaken[key]) {
      this.mazeTaken[key] = true;
      const pts = cell === 'M' ? 600 : 300;
      this.mazeScore += pts;
      this.coins += cell === 'M' ? 30 : 15;
      this.toastText = cell === 'M' ? `找到呼噜印记！+${pts} 分` : `捡到紫薯派！+${pts} 分`;
      return { moved: true, won: false, openedGate: false, collected: cell, toast: this.toastText };
    }

    if (nx === m.goal.x && ny === m.goal.y) {
      this.coins += 100;
      this.completedEps[this.ep.id] = true;
      this.goTo('result', `成功在出口截住${this.ep.culpritName}！`);
      return { moved: true, won: true, openedGate: false, toast: this.toastText };
    }

    this.toastText = this.defaultToastFor('maze');
    return { moved: true, won: false, openedGate: false, toast: this.toastText };
  }

  public getScoreAndTier(): { score: number; tier: string } {
    const score = Math.max(0, 100 - this.hintsUsed * 15 - this.wrongGuesses * 10);
    const tier =
      score >= 95
        ? '完美破案 · 黄金呼噜旋风'
        : score >= 70
          ? '出色推理 · 经典噗噗一击'
          : score >= 40
            ? '勉强命中 · 乌龙小噗噗'
            : '搞笑翻车 · 呼噜大打滑';
    return { score, tier };
  }
}
