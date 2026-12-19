import {
  _decorator,
  Component,
  Node,
  Sprite,
  SpriteFrame,
  UITransform,
  Label,
  Color,
  Graphics,
  resources,
  Vec3,
  Layers,
  EventTouch,
  input,
  Input,
  EventKeyboard,
  KeyCode,
} from 'cc';
import {
  ComicSceneKey,
  CharacterSpriteKey,
  COMIC_SCENE_PATHS,
  CHARACTER_SPRITE_PATHS,
  STAGE_PLACEMENTS,
} from './core/ComicAssets';
import { EPISODES, SEASONS, EpisodeSuspect } from './core/EpisodeData';
import { GameEngine, ScreenId } from './core/GameEngine';
import { PUZZLE_CATALOG, PUZZLE_CATEGORIES, PuzzleCategory } from './core/PuzzleCatalog';
import { renderPuzzleUI, PuzzleLiveRefs } from './PuzzleRenderer';

const { ccclass } = _decorator;

const DESIGN_W = 1280;
const DESIGN_H = 720;

interface AnimatedActor {
  node: Node;
  baseY: number;
  baseScaleY: number;
  phase: number;
  bounceLeft: number;
}

@ccclass('HuluBaoApp')
export class HuluBaoApp extends Component {
  private bgNode: Node | null = null;
  private bgSprite: Sprite | null = null;
  private stageLayer: Node | null = null;
  private uiLayer: Node | null = null;
  private toastLabel: Label | null = null;
  private coinLabel: Label | null = null;
  private scoreLabel: Label | null = null;

  private frames: Partial<Record<string, SpriteFrame>> = {};
  private actors: AnimatedActor[] = [];
  private engine = new GameEngine();
  private elapsed = 0;
  private puzzleRefs: PuzzleLiveRefs | null = null;

  onLoad() {
    this.buildBaseLayers();
    input.on(Input.EventType.KEY_DOWN, this.onKeyDown, this);
    this.preloadAllAssets();
  }

  onDestroy() {
    input.off(Input.EventType.KEY_DOWN, this.onKeyDown, this);
  }

  private onKeyDown(e: EventKeyboard) {
    if (this.engine.screen !== 'maze' || !this.engine.activePuzzle || this.engine.notebookOpen) return;
    if (this.engine.activePuzzle.type === 'fart_timing' && e.keyCode === KeyCode.SPACE) {
      const r = this.engine.doPuzzleAction({ kind: 'fire' });
      if (r.changed) this.renderCurrentScreen();
      else this.syncToastAndCoins();
      return;
    }
    if (this.engine.activePuzzle.type !== 'maze') return;
    let dx = 0;
    let dy = 0;
    if (e.keyCode === KeyCode.ARROW_UP || e.keyCode === KeyCode.KEY_W) dy = -1;
    else if (e.keyCode === KeyCode.ARROW_DOWN || e.keyCode === KeyCode.KEY_S) dy = 1;
    else if (e.keyCode === KeyCode.ARROW_LEFT || e.keyCode === KeyCode.KEY_A) dx = -1;
    else if (e.keyCode === KeyCode.ARROW_RIGHT || e.keyCode === KeyCode.KEY_D) dx = 1;
    if (dx !== 0 || dy !== 0) {
      const r = this.engine.doPuzzleAction({ kind: 'move', dx, dy });
      if (r.changed) this.renderCurrentScreen();
      else this.syncToastAndCoins();
    }
  }

  update(dt: number) {
    this.elapsed += dt;
    if (this.engine.screen === 'maze' && this.engine.activePuzzle && !this.engine.notebookOpen) {
      const tickRes = this.engine.tick(dt);
      if (tickRes.needsRender) {
        this.renderCurrentScreen();
      } else if (this.puzzleRefs && this.engine.activePuzzle) {
        const p = this.engine.activePuzzle;
        if (this.puzzleRefs.timerLabel && this.puzzleRefs.timerLabel.isValid && p.meta.timeLimitSec > 0) {
          const roundStr = p.totalRounds > 1 ? ` ｜ 第 ${p.round}/${p.totalRounds} 轮` : '';
          const errStr = p.maxMistakes < 50 ? ` ｜ 失误 ${p.mistakes}/${p.maxMistakes}` : '';
          this.puzzleRefs.timerLabel.string = `#${p.meta.index} ${p.meta.title}   ⏱ ${Math.ceil(p.timeLeft)}s${roundStr}${errStr}`;
          if (p.timeLeft <= 10) this.puzzleRefs.timerLabel.color = new Color(210, 44, 44, 255);
        }
        if (this.puzzleRefs.phaseLabel && this.puzzleRefs.phaseLabel.isValid && p.phase === 'memorize') {
          this.puzzleRefs.phaseLabel.string = `快记住下方图案！（${p.phaseTimer.toFixed(1)} 秒后自动隐藏）`;
        }
        if (this.puzzleRefs.fartNeedle && this.puzzleRefs.fartNeedle.isValid && p.type === 'fart_timing') {
          const nx = this.puzzleRefs.fartBarX - this.puzzleRefs.fartBarW / 2 + p.data.pos * this.puzzleRefs.fartBarW;
          const pos = this.puzzleRefs.fartNeedle.position;
          this.puzzleRefs.fartNeedle.setPosition(nx, pos.y, pos.z);
        }
      }
    }
    for (const actor of this.actors) {
      if (!actor.node || !actor.node.isValid) continue;
      const breathe = 1 + Math.sin(this.elapsed * 3.1 + actor.phase) * 0.022;
      let bounceY = 0;
      if (actor.bounceLeft > 0) {
        actor.bounceLeft = Math.max(0, actor.bounceLeft - dt);
        bounceY = Math.abs(Math.sin(actor.bounceLeft * 14)) * 16;
      }
      const pos = actor.node.position;
      actor.node.setPosition(pos.x, actor.baseY + bounceY, pos.z);
      const sx = actor.node.scale.x < 0 ? -Math.abs(actor.baseScaleY) : Math.abs(actor.baseScaleY);
      actor.node.setScale(new Vec3(sx, actor.baseScaleY * breathe, 1));
    }
  }

  private buildBaseLayers() {
    this.node.layer = Layers.Enum.UI_2D;
    const rootTrans = this.node.getComponent(UITransform) ?? this.node.addComponent(UITransform);
    rootTrans.setContentSize(DESIGN_W, DESIGN_H);

    const bgNode = new Node('ComicBackground');
    bgNode.layer = Layers.Enum.UI_2D;
    bgNode.setParent(this.node);
    bgNode.addComponent(UITransform).setContentSize(DESIGN_W, DESIGN_H);
    this.bgSprite = bgNode.addComponent(Sprite);
    this.bgSprite.sizeMode = Sprite.SizeMode.CUSTOM;
    bgNode.on(Node.EventType.TOUCH_END, (e: EventTouch) => this.onBackgroundTap(e));
    this.bgNode = bgNode;

    this.stageLayer = new Node('StageLayer');
    this.stageLayer.layer = Layers.Enum.UI_2D;
    this.stageLayer.setParent(this.node);
    this.stageLayer.addComponent(UITransform).setContentSize(DESIGN_W, DESIGN_H);

    this.uiLayer = new Node('UILayer');
    this.uiLayer.layer = Layers.Enum.UI_2D;
    this.uiLayer.setParent(this.node);
    this.uiLayer.addComponent(UITransform).setContentSize(DESIGN_W, DESIGN_H);

    // 底部提示栏右移避开左下角 Cocos 帧率面板（x ∈ [-340, +600]）
    const bar = this.createRoundedBox('ToastBar', 940, 42, new Color(255, 253, 247, 242), new Color(61, 43, 31, 255), 3);
    bar.setParent(this.node);
    bar.setPosition(130, -DESIGN_H / 2 + 32, 0);
    this.toastLabel = this.createLabel(bar, '加载漫画场景与角色立绘中...', 17, new Color(61, 43, 31, 255), 900);
  }

  private preloadAllAssets() {
    const entries: Array<[string, string]> = [];
    (Object.keys(COMIC_SCENE_PATHS) as ComicSceneKey[]).forEach((k) => entries.push([k, COMIC_SCENE_PATHS[k]]));
    (Object.keys(CHARACTER_SPRITE_PATHS) as CharacterSpriteKey[]).forEach((k) => entries.push([k, CHARACTER_SPRITE_PATHS[k]]));

    let done = 0;
    const total = entries.length;
    for (const [key, path] of entries) {
      resources.load(path, SpriteFrame, (err, sf) => {
        if (!err && sf) this.frames[key] = sf;
        else console.warn(`[HuluBao] failed to load ${path}:`, err);
        done += 1;
        if (done >= total) {
          this.showScreen('hub');
        }
      });
    }
  }

  private syncToastAndCoins() {
    if (this.toastLabel) this.toastLabel.string = this.engine.toastText;
    if (this.coinLabel) this.coinLabel.string = `金币 ${this.engine.coins}`;
    if (this.scoreLabel) this.scoreLabel.string = `推${this.engine.deductionScore}+游${this.engine.puzzleScore}`;
  }

  private showScreen(next: ScreenId, customToast?: string) {
    this.engine.goTo(next, customToast);
    this.renderCurrentScreen();
  }

  private renderCurrentScreen() {
    this.actors = [];
    this.puzzleRefs = null;
    this.stageLayer?.removeAllChildren();
    this.uiLayer?.removeAllChildren();

    this.drawTopHud();
    this.syncToastAndCoins();

    const s = this.engine.screen;
    if (s === 'hub') this.renderHub();
    else if (s === 'episodes') this.renderEpisodes();
    else if (s === 'playground') this.renderPlayground();
    else if (s === 'office') this.renderOffice();
    else if (s === 'story') this.renderStory();
    else if (s === 'town_explore') this.renderTownExplore();
    else if (s === 'bakery_photo') this.renderBakeryPhoto();
    else if (s === 'deduction') this.renderDeduction();
    else if (s === 'suspect_lineup') this.renderSuspectLineup();
    else if (s === 'contradiction') this.renderContradiction();
    else if (s === 'maze') this.renderMaze();
    else if (s === 'result') this.renderResult();

    if (this.engine.notebookOpen) {
      this.renderNotebookModal();
    }
  }

  private onBackgroundTap(e: EventTouch) {
    if (this.engine.screen !== 'bakery_photo' || this.engine.notebookOpen || !this.bgNode) return;
    const trans = this.bgNode.getComponent(UITransform);
    if (!trans) return;
    const uiPos = e.getUILocation();
    const local = trans.convertToNodeSpaceAR(new Vec3(uiPos.x, uiPos.y, 0));
    const rx = (local.x + DESIGN_W / 2) / DESIGN_W;
    const ry = (DESIGN_H / 2 - local.y) / DESIGN_H;

    const res = this.engine.tapInvestigation(rx, ry);
    if (res.status === 'found') {
      this.renderCurrentScreen();
    } else if (res.status === 'already_found') {
      this.syncToastAndCoins();
    } else {
      if (this.uiLayer) {
        const ring = new Node('TapRipple');
        ring.layer = Layers.Enum.UI_2D;
        ring.setParent(this.uiLayer);
        ring.setPosition(local.x, local.y, 0);
        const g = ring.addComponent(Graphics);
        g.strokeColor = new Color(231, 76, 60, 230);
        g.lineWidth = 3;
        g.circle(0, 0, 26);
        g.stroke();
        this.scheduleOnce(() => {
          if (ring.isValid) ring.destroy();
        }, 0.28);
      }
      this.syncToastAndCoins();
    }
  }

  private setBackground(scene: ComicSceneKey) {
    if (!this.bgSprite) return;
    const sf = this.frames[scene];
    if (sf) this.bgSprite.spriteFrame = sf;
  }

  private drawTopHud() {
    if (!this.uiLayer) return;
    this.scoreLabel = null;
    const topY = DESIGN_H / 2 - 40;
    const ep = this.engine.ep;
    const titleMap: Record<ScreenId, string> = {
      hub: '《呼噜宝侦探》全 6 季 · 60 话推理 + 30 关脑力',
      episodes: `全 6 季选集 · 共 60 话（已通关 ${this.engine.completedCount}/60）`,
      playground: `呼噜宝脑力游乐场 · 30 种儿童益智 (${this.engine.playgroundClearedCount}/30)`,
      office: `1/8 · ${ep.shortTitle} · 接案`,
      story: `2/8 · 开场剧场 (${this.engine.dialogueIdx + 1}/${ep.introBeats.length})`,
      town_explore: `3/8 · 证言走访 (${this.engine.testimonyCount}/3)`,
      bakery_photo: `4/8 · 开放搜证 (${this.engine.foundCount}/3)`,
      deduction: '5/8 · 逻辑推演（串联证言与物证）',
      suspect_lineup: '6/8 · 有理有据指认嫌疑人',
      contradiction: `7/8 · 当面对质${ep.culpritName} (${this.engine.contraRound + 1}/${ep.contraRounds.length})`,
      maze: this.engine.playgroundMode ? `脑力游乐场 · ${this.engine.activePuzzle?.meta.title || ''}` : `8/8 · ${this.engine.activePuzzle?.meta.title || ep.puzzleTitle}`,
      result: `破案结算 · ${ep.shortTitle}`,
    };

    const badge = this.createRoundedBox('TitleBadge', 456, 44, new Color(255, 253, 247, 244), new Color(61, 43, 31, 255), 3);
    badge.setParent(this.uiLayer);
    badge.setPosition(-DESIGN_W / 2 + 248, topY, 0);
    this.createLabel(badge, titleMap[this.engine.screen], 18, new Color(61, 43, 31, 255), 432);

    const coinBox = this.createRoundedBox('CoinBox', 146, 44, new Color(255, 243, 209, 244), new Color(61, 43, 31, 255), 3);
    coinBox.setParent(this.uiLayer);
    coinBox.setPosition(DESIGN_W / 2 - 118, topY, 0);
    this.coinLabel = this.createLabel(coinBox, `金币 ${this.engine.coins}`, 18, new Color(180, 105, 14, 255), 130);

    const inEpisode = this.engine.screen !== 'hub' && this.engine.screen !== 'episodes';
    if (inEpisode) {
      const scoreBox = this.createRoundedBox('ScoreBox', 156, 44, new Color(235, 245, 251, 246), new Color(36, 113, 163, 255), 3);
      scoreBox.setParent(this.uiLayer);
      scoreBox.setPosition(DESIGN_W / 2 - 282, topY, 0);
      this.scoreLabel = this.createLabel(scoreBox, `推${this.engine.deductionScore}+游${this.engine.puzzleScore}`, 16, new Color(27, 79, 114, 255), 144);
    }

    const showNotebookBtn =
      this.engine.screen === 'town_explore' ||
      this.engine.screen === 'bakery_photo' ||
      this.engine.screen === 'deduction' ||
      this.engine.screen === 'suspect_lineup' ||
      this.engine.screen === 'contradiction';
    if (showNotebookBtn) {
      this.createButton(
        this.engine.notebookOpen ? '关笔记' : '笔记',
        DESIGN_W / 2 - 416,
        topY,
        86,
        42,
        this.engine.notebookOpen ? new Color(213, 245, 227, 255) : new Color(255, 249, 230, 246),
        () => {
          this.engine.toggleNotebook();
          this.renderCurrentScreen();
        }
      );
    }

    if (this.engine.screen !== 'hub') {
      this.createButton('‹ 返回大厅', -DESIGN_W / 2 + 86, topY - 56, 136, 40, new Color(255, 255, 255, 242), () => {
        this.showScreen('hub');
      });
    }

    if (this.engine.screen === 'bakery_photo' && this.engine.foundCount < 3) {
      this.createButton('提示', DESIGN_W / 2 - 514, topY, 86, 42, new Color(255, 224, 130, 248), () => {
        this.engine.requestHint();
        this.renderCurrentScreen();
      });
    }
  }

  private renderNotebookModal() {
    if (!this.uiLayer) return;
    const ep = this.engine.ep;
    const modal = this.createRoundedBox('NotebookModal', 840, 448, new Color(255, 252, 244, 252), new Color(61, 43, 31, 255), 4);
    modal.setParent(this.uiLayer);
    modal.setPosition(40, 14, 0);

    const title = this.createLabel(
      modal,
      `案件笔记 · ${ep.title}（已破 ${this.engine.completedCount}/6 话）`,
      20,
      new Color(180, 105, 14, 255),
      720,
      Label.HorizontalAlign.LEFT
    );
    title.node.setPosition(-38, 192, 0);

    this.createButton('✕', 420, 206, 44, 38, new Color(255, 235, 230, 250), () => {
      this.engine.toggleNotebook(false);
      this.renderCurrentScreen();
    });

    const tHeader = this.createLabel(
      modal,
      `一、已收集证言 (${this.engine.testimonyCount}/3)`,
      17,
      new Color(40, 116, 166, 255),
      780,
      Label.HorizontalAlign.LEFT
    );
    tHeader.node.setPosition(0, 150, 0);

    ep.testimonies.forEach((t, idx) => {
      const done = !!this.engine.sideDone[t.id];
      const text = done ? `• ${t.statement}` : `• ${t.npcName}：（尚未问询，可在商业街点击交谈）`;
      const lbl = this.createLabel(
        modal,
        text,
        14,
        done ? new Color(61, 43, 31, 255) : new Color(150, 140, 130, 255),
        780,
        Label.HorizontalAlign.LEFT
      );
      lbl.node.setPosition(0, 112 - idx * 42, 0);
    });

    const cHeader = this.createLabel(
      modal,
      `二、已发现现场物证 (${this.engine.foundCount}/3)`,
      17,
      new Color(30, 132, 73, 255),
      780,
      Label.HorizontalAlign.LEFT
    );
    cHeader.node.setPosition(0, -24, 0);

    ep.clues.forEach((c, idx) => {
      const found = !!this.engine.cluesFound[c.id];
      const text = found ? `• 【${c.label}】${c.detail}` : `• 【未发现物证 ${idx + 1}】继续在现场仔细观察画面寻找`;
      const lbl = this.createLabel(
        modal,
        text,
        14,
        found ? new Color(61, 43, 31, 255) : new Color(150, 140, 130, 255),
        780,
        Label.HorizontalAlign.LEFT
      );
      lbl.node.setPosition(0, -62 - idx * 44, 0);
    });
  }

  private spawnActor(
    key: CharacterSpriteKey,
    rx: number,
    footRy: number,
    heightRatio: number,
    opts: { flipX?: boolean; phase?: number; dim?: boolean; onTap?: () => void } = {}
  ): AnimatedActor | null {
    if (!this.stageLayer) return null;
    const sf = this.frames[key];
    if (!sf) return null;

    const targetH = DESIGN_H * heightRatio;
    const orig = sf.originalSize;
    const scale = targetH / Math.max(1, orig.height);
    const cx = (rx - 0.5) * DESIGN_W;
    const footY = (0.5 - footRy) * DESIGN_H;
    const centerY = footY + targetH / 2;

    const shadowNode = new Node(`${key}_shadow`);
    shadowNode.layer = Layers.Enum.UI_2D;
    shadowNode.setParent(this.stageLayer);
    const sg = shadowNode.addComponent(Graphics);
    sg.fillColor = new Color(61, 43, 31, 68);
    sg.ellipse(0, 0, targetH * 0.28, Math.max(7, targetH * 0.045));
    sg.fill();
    shadowNode.setPosition(cx, footY + 6, 0);

    const node = new Node(key);
    node.layer = Layers.Enum.UI_2D;
    node.setParent(this.stageLayer);
    node.addComponent(UITransform).setContentSize(orig.width, orig.height);
    const sp = node.addComponent(Sprite);
    sp.spriteFrame = sf;
    sp.color = opts.dim ? new Color(195, 190, 185, 255) : new Color(255, 255, 255, 255);

    node.setPosition(cx, centerY, 0);
    node.setScale(new Vec3(opts.flipX ? -scale : scale, scale, 1));

    const actor: AnimatedActor = {
      node,
      baseY: centerY,
      baseScaleY: scale,
      phase: opts.phase ?? Math.random() * 3,
      bounceLeft: 0,
    };

    if (opts.onTap) {
      node.on(Node.EventType.TOUCH_END, () => {
        actor.bounceLeft = 0.55;
        opts.onTap?.();
      });
    }

    this.actors.push(actor);
    return actor;
  }

  private renderHub() {
    this.setBackground('town');
    const greetings: Record<CharacterSpriteKey, string> = {
      char_pupu: '呼噜宝：嗯~呼噜呼噜，全部 6 话推理案件都经过逐轮铁证核对啦！',
      char_brown: '小熊布朗：案件笔记随时可查，每条线索都和画面严丝合缝！',
      char_apprentice: '见习小助手：咔嚓！我也要自己观察找出破绽！',
      char_thief: '怪盗 U：嘻嘻，先把物证看仔细再指控我吧！',
      char_baker: '面包屋老板：请一定要帮我找回紫薯派！',
      char_police: '汪汪警官：保持警戒！',
    };
    STAGE_PLACEMENTS.hub.forEach((p, idx) => {
      this.spawnActor(p.key, p.rx, p.footRy, p.heightRatio, {
        flipX: p.flipX,
        phase: idx * 0.9,
        onTap: () => {
          this.engine.toastText = greetings[p.key];
          this.syncToastAndCoins();
        },
      });
    });

    this.createButton('开始第 1 话 ›', -140, -DESIGN_H / 2 + 100, 200, 52, new Color(245, 176, 65, 255), () => {
      this.engine.startEpisode(0);
      this.renderCurrentScreen();
    });
    this.createButton('选集（60 话）', 90, -DESIGN_H / 2 + 100, 210, 52, new Color(93, 173, 226, 255), () => {
      this.showScreen('episodes');
    });
    this.createButton('脑力游乐场 (30 关)', 330, -DESIGN_H / 2 + 100, 224, 52, new Color(88, 214, 141, 255), () => {
      this.engine.openPlayground();
      this.renderCurrentScreen();
    });
  }

  private renderEpisodes() {
    this.setBackground('office');
    // 6 Season Tabs across top (y = 224)
    SEASONS.forEach((s, idx) => {
      const sel = this.engine.selectedSeason === s.id;
      const tab = this.createRoundedBox(
        `SeasonTab_${s.id}`,
        142,
        42,
        sel ? new Color(245, 176, 65, 255) : new Color(255, 249, 236, 245),
        new Color(61, 43, 31, 255),
        sel ? 3 : 2
      );
      tab.setParent(this.uiLayer!);
      tab.setPosition(-255 + idx * 150, 224, 0);
      this.createLabel(tab, `第 ${s.id} 季 (Lv.${s.tier})`, 16, sel ? new Color(255, 255, 255, 255) : new Color(61, 43, 31, 255), 132);
      tab.on(Input.EventType.TOUCH_END, () => {
        this.engine.selectedSeason = s.id;
        this.renderCurrentScreen();
      });
    });

    // 10 Episode Cards in selected season (5x2 crisp grid, clears FPS panel left > -330!)
    const seasonEps = EPISODES.filter((e) => e.season === this.engine.selectedSeason);
    seasonEps.forEach((ep, idx) => {
      const col = idx % 5;
      const row = Math.floor(idx / 5);
      const cx = -212 + col * 184;
      const cy = row === 0 ? 84 : -86;
      const unlocked = this.engine.isEpisodeUnlocked(ep.id);
      const done = Boolean(this.engine.completedEps[ep.id]);
      const fill = !unlocked
        ? new Color(220, 218, 214, 238)
        : done
          ? new Color(224, 250, 228, 248)
          : new Color(255, 250, 238, 248);
      const card = this.createRoundedBox(
        `EpCard_${ep.id}`,
        172,
        146,
        fill,
        unlocked ? new Color(88, 62, 42, 255) : new Color(145, 145, 145, 255),
        2.5
      );
      card.setParent(this.uiLayer!);
      card.setPosition(cx, cy, 0);
      const status = !unlocked ? '🔒 未解锁' : done ? '★ 已破案' : '▶ 可挑战';
      this.createLabel(
        card,
        `${ep.shortTitle}\nLv.${ep.difficulty} ｜ ${status}\n${ep.puzzleTitle}`,
        14,
        unlocked ? new Color(56, 38, 24, 255) : new Color(115, 115, 115, 255),
        156
      );
      card.on(Input.EventType.TOUCH_END, () => {
        if (this.engine.startEpisode(ep.id - 1)) {
          this.renderCurrentScreen();
        } else {
          this.syncToastAndCoins();
        }
      });
    });
  }

  private renderPlayground() {
    this.setBackground('office');
    // 6 Category Tabs across top (y = 224)
    PUZZLE_CATEGORIES.forEach((cat, idx) => {
      const sel = this.engine.playgroundCategory === cat.id;
      const fill = sel ? new Color().fromHEX(cat.color) : new Color(255, 249, 236, 245);
      const tx = -240 + idx * 144;
      const tab = this.createRoundedBox(
        `CatTab_${cat.id}`,
        134,
        42,
        fill,
        new Color(61, 43, 31, 255),
        sel ? 3 : 2
      );
      tab.setParent(this.uiLayer!);
      tab.setPosition(tx, 224, 0);
      this.createLabel(tab, cat.label, 17, sel ? new Color(255, 255, 255, 255) : new Color(61, 43, 31, 255), 124);
      tab.on(Input.EventType.TOUCH_END, () => {
        this.engine.playgroundCategory = cat.id as PuzzleCategory;
        this.renderCurrentScreen();
      });
    });

    // 5 Game Cards in selected category (2 rows: 3 on top, 2 on bottom + Random Challenge card)
    const items = PUZZLE_CATALOG.filter((p) => p.category === this.engine.playgroundCategory);
    items.forEach((pm, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const cx = (col - 1) * 320 + 120;
      const cy = row === 0 ? 84 : -92;
      const wins = this.engine.playgroundWins[pm.type] || 0;
      const best = this.engine.playgroundBestScore[pm.type] || 0;
      const card = this.createRoundedBox(
        `PGCard_${pm.type}`,
        296,
        146,
        wins > 0 ? new Color(236, 252, 238, 248) : new Color(255, 250, 238, 248),
        wins > 0 ? new Color(46, 152, 78, 255) : new Color(88, 62, 42, 255),
        2.5
      );
      card.setParent(this.uiLayer!);
      card.setPosition(cx, cy, 0);
      const badge = pm.timeLimitSec > 0 ? `⏱ 限时 ${pm.timeLimitSec}s` : `🎯 限 ${pm.maxMistakes} 步/次`;
      const stat = wins > 0 ? `★ 已通关 (最高 ${best} 分)` : '未挑战 · 点击开玩';
      this.createLabel(
        card,
        `#${pm.index} ${pm.title}\n${badge} ｜ ${stat}\n${pm.ipFlavor}`,
        15,
        new Color(56, 38, 24, 255),
        272
      );
      card.on(Input.EventType.TOUCH_END, () => {
        this.engine.startPlaygroundPuzzle(pm.type);
        this.renderCurrentScreen();
      });
    });

    // 6th slot (bottom right): Random Challenge from all 30 games!
    const randCard = this.createRoundedBox(
      'PGRandomCard',
      296,
      146,
      new Color(255, 232, 156, 250),
      new Color(188, 118, 22, 255),
      3
    );
    randCard.setParent(this.uiLayer!);
    randCard.setPosition(440, -92, 0);
    this.createLabel(
      randCard,
      '🎲 30 关随机盲盒挑战\n从全集 30 种儿童益智游戏中\n随机抽取一关立刻开玩！',
      17,
      new Color(74, 42, 12, 255),
      270
    );
    randCard.on(Input.EventType.TOUCH_END, () => {
      this.engine.startRandomPlaygroundPuzzle();
      this.renderCurrentScreen();
    });

    // Difficulty selector (Lv.1..Lv.6 for 8-12yo) along bottom-right above ToastBar
    for (let lv = 1; lv <= 6; lv++) {
      const active = this.engine.playgroundDifficulty === lv;
      const pill = this.createRoundedBox(
        `PGDiff_${lv}`,
        84,
        34,
        active ? new Color(224, 107, 88, 255) : new Color(255, 249, 236, 240),
        new Color(61, 43, 31, 255),
        active ? 3 : 2
      );
      pill.setParent(this.uiLayer!);
      pill.setPosition(-120 + (lv - 1) * 96, -214, 0);
      this.createLabel(pill, `Lv.${lv}`, 15, active ? new Color(255, 255, 255, 255) : new Color(61, 43, 31, 255), 76);
      pill.on(Input.EventType.TOUCH_END, () => {
        this.engine.setPlaygroundDifficulty(lv);
        this.renderCurrentScreen();
      });
    }
  }

  private renderOffice() {
    this.setBackground(this.engine.ep.mainScene);
    STAGE_PLACEMENTS.office.forEach((p, idx) => {
      this.spawnActor(p.key, p.rx, p.footRy, p.heightRatio, {
        flipX: p.flipX,
        phase: idx * 1.1,
        onTap: () => {
          this.engine.toastText = `${p.label}：准备出发调查「${this.engine.ep.shortTitle}」！`;
          this.syncToastAndCoins();
        },
      });
    });
    this.createButton('进入开场剧场 ›', 110, -DESIGN_H / 2 + 100, 240, 52, new Color(88, 214, 141, 255), () => {
      this.engine.dialogueIdx = 0;
      this.showScreen('story');
    });
  }

  private renderStory() {
    const beat = this.engine.ep.introBeats[this.engine.dialogueIdx] ?? this.engine.ep.introBeats[0];
    this.setBackground(beat.scene);

    this.spawnActor(beat.speakerKey, 0.25, 0.78, 0.52, { phase: 0, dim: false });
    this.spawnActor(beat.partnerKey, 0.76, 0.78, 0.48, { flipX: true, phase: 1.5, dim: true });

    const box = this.createRoundedBox('DlgBox', 940, 106, new Color(255, 253, 247, 246), new Color(61, 43, 31, 255), 3.5);
    box.setParent(this.uiLayer!);
    box.setPosition(130, -DESIGN_H / 2 + 124, 0);
    box.on(Node.EventType.TOUCH_END, () => {
      this.engine.advanceStory();
      this.renderCurrentScreen();
    });

    const speakerLbl = this.createLabel(box, beat.speaker, 20, new Color(185, 119, 14, 255), 660, Label.HorizontalAlign.LEFT);
    speakerLbl.node.setPosition(-102, 26, 0);

    const textLbl = this.createLabel(box, beat.text, 21, new Color(61, 43, 31, 255), 660, Label.HorizontalAlign.LEFT);
    textLbl.node.setPosition(-102, -16, 0);

    const isLast = this.engine.dialogueIdx >= this.engine.ep.introBeats.length - 1;
    this.createButton(
      isLast ? '去收集证言 ›' : '下一幕 ›',
      488,
      -DESIGN_H / 2 + 124,
      176,
      50,
      new Color(88, 214, 141, 255),
      () => {
        this.engine.advanceStory();
        this.renderCurrentScreen();
      }
    );
  }

  private renderTownExplore() {
    this.setBackground(this.engine.ep.mainScene);
    const list = this.engine.ep.testimonies;
    const cols = list.length <= 4 ? 2 : 3;
    const cardW = cols === 2 ? 390 : 286;
    const stepX = cols === 2 ? 420 : 304;
    const startX = 120 - ((cols - 1) * stepX) / 2;

    list.forEach((t, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cx = startX + col * stepX;
      const cy = row === 0 ? 114 : -48;
      const done = Boolean(this.engine.sideDone[t.npcKey]);
      const card = this.createRoundedBox(
        `WitnessCard_${t.npcKey}`,
        cardW,
        134,
        done ? new Color(224, 250, 228, 248) : new Color(255, 250, 238, 248),
        done ? new Color(42, 146, 72, 255) : new Color(88, 62, 42, 255),
        2.5
      );
      card.setParent(this.uiLayer!);
      card.setPosition(cx, cy, 0);
      const status = done ? '✓ 已录口供' : '● 点击询问口供';
      const body = done ? `「${t.quote}」` : `身份：${t.role}（必须询问全部嫌疑人才能进现场）`;
      this.createLabel(card, `${t.speaker} · ${status}\n${body}`, 14, new Color(56, 38, 24, 255), cardW - 24);
      card.on(Input.EventType.TOUCH_END, () => {
        this.engine.talkToNpc(t.npcKey, t.speaker);
        this.renderCurrentScreen();
      });
    });

    const ready = this.engine.canEnterInvestigation();
    this.createButton(
      ready
        ? '全员口供已录！进入现场勘查 ›'
        : `问完全员口供解锁 (${this.engine.testimonyCount}/${list.length})`,
      120,
      -214,
      340,
      50,
      ready ? new Color(88, 214, 141, 255) : new Color(196, 192, 184, 255),
      () => {
        if (this.engine.enterInvestigation()) this.renderCurrentScreen();
        else this.syncToastAndCoins();
      }
    );
  }

  private renderEpisodeSceneProps(epId: number) {
    if (!this.uiLayer) return;
    if (epId === 1) {
      const card = this.createRoundedBox('ThiefUCard', 44, 30, new Color(116, 75, 162, 245), new Color(255, 224, 130, 255), 2.5);
      card.setParent(this.uiLayer);
      card.setPosition((0.20 - 0.5) * DESIGN_W, (0.5 - 0.79) * DESIGN_H, 0);
      card.angle = -18;
      this.createLabel(card, 'U', 18, new Color(255, 236, 179, 255), 34);
    } else if (epId === 2) {
      const slip = this.createRoundedBox('ApprenticeSlip', 40, 26, new Color(255, 249, 224, 248), new Color(39, 174, 96, 255), 2.5);
      slip.setParent(this.uiLayer);
      slip.setPosition((0.83 - 0.5) * DESIGN_W, (0.5 - 0.67) * DESIGN_H, 0);
      slip.angle = 12;
      this.createLabel(slip, '★稿', 13, new Color(30, 132, 73, 255), 34);

      const tag = this.createRoundedBox('BikeStarTag', 30, 26, new Color(46, 204, 113, 242), new Color(255, 255, 255, 255), 2);
      tag.setParent(this.uiLayer);
      tag.setPosition((0.61 - 0.5) * DESIGN_W, (0.5 - 0.65) * DESIGN_H, 0);
      tag.angle = -10;
      this.createLabel(tag, '★', 15, new Color(255, 255, 255, 255), 24);
    } else if (epId === 3) {
      const note = this.createRoundedBox('BrownTornNote', 44, 30, new Color(255, 246, 196, 248), new Color(121, 85, 72, 255), 2);
      note.setParent(this.uiLayer);
      note.setPosition((0.85 - 0.5) * DESIGN_W, (0.5 - 0.27) * DESIGN_H, 0);
      note.angle = -8;
      this.createLabel(note, '便条', 13, new Color(93, 64, 55, 255), 36);

      const fur = new Node('BearFurTuft');
      fur.layer = Layers.Enum.UI_2D;
      fur.setParent(this.uiLayer);
      fur.setPosition((0.87 - 0.5) * DESIGN_W, (0.5 - 0.61) * DESIGN_H, 0);
      const g = fur.addComponent(Graphics);
      g.strokeColor = new Color(92, 56, 36, 255);
      g.lineWidth = 3;
      g.moveTo(-8, -5); g.lineTo(7, 4);
      g.moveTo(-5, 6); g.lineTo(8, -4);
      g.moveTo(-2, -7); g.lineTo(4, 7);
      g.stroke();
    } else if (epId === 5) {
      const letter = this.createRoundedBox('WaxLetter', 44, 28, new Color(250, 244, 255, 248), new Color(116, 75, 162, 255), 2.5);
      letter.setParent(this.uiLayer);
      letter.setPosition((0.83 - 0.5) * DESIGN_W, (0.5 - 0.67) * DESIGN_H, 0);
      letter.angle = 10;
      this.createLabel(letter, 'U封', 13, new Color(116, 75, 162, 255), 36);

      const flake = new Node('WindowWaxFlake');
      flake.layer = Layers.Enum.UI_2D;
      flake.setParent(this.uiLayer);
      flake.setPosition((0.20 - 0.5) * DESIGN_W, (0.5 - 0.60) * DESIGN_H, 0);
      const g = flake.addComponent(Graphics);
      g.fillColor = new Color(255, 255, 255, 140);
      g.circle(0, 0, 14);
      g.fill();
      g.fillColor = new Color(142, 68, 173, 245);
      g.circle(-5, 3, 4.5);
      g.circle(6, -3, 3.8);
      g.circle(1, 7, 3.2);
      g.fill();
    } else if (epId === 6) {
      const sticker = this.createRoundedBox('ClockUSticker', 30, 24, new Color(116, 75, 162, 245), new Color(255, 224, 130, 255), 2);
      sticker.setParent(this.uiLayer);
      sticker.setPosition((0.86 - 0.5) * DESIGN_W, (0.5 - 0.60) * DESIGN_H, 0);
      sticker.angle = 12;
      this.createLabel(sticker, 'U', 14, new Color(255, 236, 179, 255), 24);

      const shard = this.createRoundedBox('Shard6', 36, 24, new Color(255, 243, 209, 248), new Color(142, 68, 173, 255), 2);
      shard.setParent(this.uiLayer);
      shard.setPosition((0.84 - 0.5) * DESIGN_W, (0.5 - 0.27) * DESIGN_H, 0);
      shard.angle = -10;
      this.createLabel(shard, '⑥', 14, new Color(142, 68, 173, 255), 28);

      const plantNote = this.createRoundedBox('PlantUNote', 42, 28, new Color(248, 241, 255, 248), new Color(116, 75, 162, 255), 2.5);
      plantNote.setParent(this.uiLayer);
      plantNote.setPosition((0.45 - 0.5) * DESIGN_W, (0.5 - 0.77) * DESIGN_H, 0);
      plantNote.angle = -14;
      this.createLabel(plantNote, 'U信', 13, new Color(116, 75, 162, 255), 34);
    }
  }

  private renderBakeryPhoto() {
    const ep = this.engine.ep;
    this.setBackground(ep.investigateScene);
    this.spawnActor('char_pupu', 0.9, 0.88, 0.34, { phase: 0, flipX: true });
    this.renderEpisodeSceneProps(ep.id);

    const remaining = ep.clues.filter((c) => !this.engine.cluesFound[c.id]);
    if (remaining.length > 0) {
      this.createButton('提示', DESIGN_W / 2 - 338, DESIGN_H / 2 - 40, 92, 40, new Color(255, 255, 255, 240), () => {
        this.engine.requestHint();
        this.renderCurrentScreen();
      });
    }

    for (const c of ep.clues) {
      const x = (c.rx - 0.5) * DESIGN_W;
      const y = (0.5 - c.ry) * DESIGN_H;
      if (this.engine.cluesFound[c.id]) {
        const ring = new Node(`Found_${c.id}`);
        ring.layer = Layers.Enum.UI_2D;
        ring.setParent(this.uiLayer!);
        ring.setPosition(x, y, 0);
        const g = ring.addComponent(Graphics);
        g.fillColor = new Color(88, 214, 141, 70);
        g.circle(0, 0, 36);
        g.fill();
        g.strokeColor = new Color(30, 132, 73, 255);
        g.lineWidth = 4;
        g.circle(0, 0, 36);
        g.stroke();

        const tag = this.createRoundedBox(`Tag_${c.id}`, 196, 32, new Color(30, 132, 73, 245), new Color(255, 255, 255, 255), 2);
        tag.setParent(this.uiLayer!);
        tag.setPosition(x, y - 50, 0);
        this.createLabel(tag, `✓ ${c.label}`, 13, new Color(255, 255, 255, 255), 184);
      } else if (this.engine.hintClueId === c.id) {
        const hint = new Node(`Hint_${c.id}`);
        hint.layer = Layers.Enum.UI_2D;
        hint.setParent(this.uiLayer!);
        hint.setPosition(x, y, 0);
        const g = hint.addComponent(Graphics);
        g.strokeColor = new Color(245, 176, 65, 235);
        g.lineWidth = 4;
        g.circle(0, 0, 62);
        g.stroke();
      }
    }

    const readyDed = this.engine.canEnterDeduction();
    this.createButton(
      readyDed ? '证物齐备！进入逻辑推演 ›' : `集齐 3 件物证解锁推演 (${this.engine.foundCount}/3)`,
      418,
      -DESIGN_H / 2 + 100,
      308,
      52,
      readyDed ? new Color(88, 214, 141, 255) : new Color(213, 219, 219, 245),
      () => {
        const ok = this.engine.enterDeduction();
        if (ok) this.renderCurrentScreen();
        else this.syncToastAndCoins();
      }
    );
  }

  private renderDeduction() {
    this.setBackground('office');
    this.spawnActor('char_pupu', 0.14, 0.78, 0.44, { phase: 0 });

    const ded = this.engine.ep.deduction;
    const qBox = this.createRoundedBox('DedQuestion', 820, 68, new Color(255, 253, 247, 248), new Color(61, 43, 31, 255), 3);
    qBox.setParent(this.uiLayer!);
    qBox.setPosition(80, 206, 0);
    this.createLabel(qBox, `【核心推理】${ded.question}`, 18, new Color(61, 43, 31, 255), 784);

    const yList = [110, 26, -58];
    this.engine.shuffledDeductionOptions.forEach((opt, idx) => {
      const picked = this.engine.deductionPickedId === opt.id;
      const bg =
        this.engine.deductionSolved && opt.ok
          ? new Color(88, 214, 141, 255)
          : picked && !opt.ok
            ? new Color(245, 183, 177, 255)
            : new Color(255, 255, 255, 248);
      const card = this.createRoundedBox(`DedOpt_${idx}`, 820, 68, bg, new Color(61, 43, 31, 255), 2.8);
      card.setParent(this.uiLayer!);
      card.setPosition(80, yList[idx] ?? 110 - idx * 84, 0);
      this.createLabel(card, `${idx + 1}. ${opt.text}`, 16, new Color(61, 43, 31, 255), 786, Label.HorizontalAlign.LEFT);
      card.on(Node.EventType.TOUCH_END, () => {
        this.engine.submitDeduction(opt.id);
        this.renderCurrentScreen();
      });
    });

    if (this.engine.deductionSolved) {
      this.createButton('推理成立！进入指认嫌疑人 ›', 80, -154, 320, 52, new Color(88, 214, 141, 255), () => {
        const ok = this.engine.enterSuspectLineup();
        if (ok) this.renderCurrentScreen();
        else this.syncToastAndCoins();
      });
    }
  }

  private renderSuspectLineup() {
    this.setBackground('office');
    const suspects = this.engine.shuffledSuspects.length
      ? this.engine.shuffledSuspects
      : this.engine.ep.suspects;
    const cols = suspects.length <= 4 ? 2 : 3;
    const cardW = cols === 2 ? 390 : 286;
    const stepX = cols === 2 ? 420 : 304;
    const startX = 120 - ((cols - 1) * stepX) / 2;

    const hdr = this.createRoundedBox('SuspectHdr', 780, 48, new Color(255, 250, 236, 248), new Color(88, 62, 42, 255), 2.5);
    hdr.setParent(this.uiLayer!);
    hdr.setPosition(120, 224, 0);
    this.createLabel(hdr, `已询问全部 ${suspects.length} 位嫌疑人口供！请结合物证指认唯一真凶：`, 18, new Color(58, 38, 22, 255), 750);

    suspects.forEach((s: EpisodeSuspect, idx: number) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cx = startX + col * stepX;
      const cy = row === 0 ? 84 : -86;
      const pickedWrong = this.engine.suspectPicked === s.name && !s.isCulprit;
      const card = this.createRoundedBox(
        `SuspectCard_${idx}`,
        cardW,
        140,
        pickedWrong ? new Color(250, 219, 216, 248) : new Color(255, 250, 238, 248),
        pickedWrong ? new Color(176, 58, 46, 255) : new Color(88, 62, 42, 255),
        2.5
      );
      card.setParent(this.uiLayer!);
      card.setPosition(cx, cy, 0);
      this.createLabel(
        card,
        `${s.name}（${s.role}）\n特征：${s.trait}\n${pickedWrong ? '✗ 已排除' : '点击指认为真凶'}`,
        14,
        new Color(56, 38, 24, 255),
        cardW - 24
      );
      card.on(Input.EventType.TOUCH_END, () => {
        this.engine.pickSuspect(s);
        this.renderCurrentScreen();
      });
    });
  }

  private renderContradiction() {
    const ep = this.engine.ep;
    this.setBackground(ep.investigateScene);
    const round = ep.contraRounds[this.engine.contraRound] ?? ep.contraRounds[0];
    this.spawnActor('char_pupu', 0.2, 0.78, 0.5, { phase: 0 });
    this.spawnActor(ep.culpritKey, 0.8, 0.78, 0.46, { flipX: true, phase: 1.4 });

    const stmt = this.createRoundedBox('Statement', 640, 92, new Color(255, 253, 247, 246), new Color(61, 43, 31, 255), 3);
    stmt.setParent(this.uiLayer!);
    stmt.setPosition(30, 178, 0);
    this.createLabel(stmt, `${ep.culpritName}：${round.statement}`, 19, new Color(61, 43, 31, 255), 600);

    if (this.engine.contraSolved) {
      const burst = this.createRoundedBox('Burst', 280, 64, new Color(255, 82, 82, 255), new Color(61, 43, 31, 255), 4);
      burst.setParent(this.uiLayer!);
      burst.setPosition(30, 52, 0);
      this.createLabel(burst, '呼噜！等等！', 30, new Color(255, 255, 255, 255), 250);

      const isLast = this.engine.contraRound >= ep.contraRounds.length - 1;
      this.createButton(
        isLast ? `终极机关：${ep.puzzleTitle} ›` : `继续第 ${this.engine.contraRound + 2} 轮质问 ›`,
        130,
        -DESIGN_H / 2 + 178,
        280,
        50,
        new Color(245, 176, 65, 255),
        () => {
          this.engine.nextContradictionOrMaze();
          this.renderCurrentScreen();
        }
      );
    }

    (this.engine.shuffledContraEvidences[this.engine.contraRound] ?? round.evidences).forEach((ev, idx) => {
      const x = -130 + idx * 266;
      const bg = this.engine.contraSolved && ev.ok ? new Color(88, 214, 141, 255) : new Color(255, 255, 255, 246);
      this.createButton(`证物：${ev.label}`, x, -DESIGN_H / 2 + 104, 248, 48, bg, () => {
        const ok = this.engine.submitEvidence(ev.clueId);
        if (ok || this.engine.screen === 'result') this.renderCurrentScreen();
        else this.syncToastAndCoins();
      });
    });
  }

  private renderMaze() {
    this.setBackground('maze');
    if (!this.engine.activePuzzle || !this.uiLayer) return;

    const framesMap: Record<string, SpriteFrame> = {};
    for (const k of Object.keys(this.frames)) {
      if (this.frames[k]) framesMap[k] = this.frames[k]!;
    }

    this.puzzleRefs = renderPuzzleUI(this.engine.activePuzzle, {
      root: this.uiLayer,
      frames: framesMap,
      isStoryMode: !this.engine.playgroundMode,
      onAction: (act) => {
        const res = this.engine.doPuzzleAction(act);
        if (res.changed) this.renderCurrentScreen();
        else this.syncToastAndCoins();
      },
      onReroll: () => {
        if (this.engine.playgroundMode) {
          this.engine.startRandomPlaygroundPuzzle();
        } else {
          this.engine.rerollStoryPuzzle();
        }
        this.renderCurrentScreen();
      },
      addButton: (parent, text, x, y, w, h, fillHex, textHex, onClick, fontSize = 19) => {
        const btn = this.createRoundedBox(
          `PBtn_${text.slice(0, 6)}`,
          w,
          h,
          new Color().fromHEX(fillHex),
          new Color(61, 43, 31, 255),
          2.5
        );
        btn.setParent(parent);
        btn.setPosition(x, y, 0);
        this.createLabel(btn, text, fontSize, new Color().fromHEX(textHex), w - 16);
        btn.on(Input.EventType.TOUCH_END, onClick);
        return btn;
      },
      drawRoundedPanel: (parent, name, x, y, w, h, _r, fill, stroke, lineW = 2.5) => {
        const box = this.createRoundedBox(name, w, h, fill, stroke, lineW);
        box.setParent(parent);
        box.setPosition(x, y, 0);
        return box;
      },
      createLabel: (parent, _name, text, x, y, w, _h, size, color, _bold = false) => {
        const lbl = this.createLabel(parent, text, size, color, w);
        lbl.node.setPosition(x, y, 0);
        return lbl;
      },
    });
  }

  private renderResult() {
    this.setBackground('maze');
    const isWin = this.engine.outcome === 'win';
    if (this.engine.playgroundMode && this.engine.activePuzzle) {
      const p = this.engine.activePuzzle;
      this.spawnActor('char_brown', 0.28, 0.78, 0.44, { phase: 0.6 });
      this.spawnActor('char_pupu', 0.5, 0.8, 0.56, { phase: 0 });
      this.spawnActor('char_thief', 0.74, 0.78, 0.44, { flipX: true, dim: isWin, phase: 1.8 });
      const banner = this.createRoundedBox(
        'PGWinBanner',
        820,
        68,
        isWin ? new Color(224, 250, 228, 248) : new Color(250, 219, 216, 248),
        isWin ? new Color(42, 146, 72, 255) : new Color(176, 58, 46, 255),
        3.5
      );
      banner.setParent(this.uiLayer!);
      banner.setPosition(0, 198, 0);
      this.createLabel(
        banner,
        isWin
          ? `🎉 挑战成功！【#${p.meta.index} ${p.meta.title}】得分 ${this.engine.detectiveScore}（已通关 ${this.engine.playgroundClearedCount}/30）`
          : `💥 挑战失败！【#${p.meta.index} ${p.meta.title}】${this.engine.failReason}`,
        18,
        isWin ? new Color(30, 96, 48, 255) : new Color(146, 43, 33, 255),
        786
      );
      this.createButton('再玩一局 (新题) ↻', -140, -DESIGN_H / 2 + 100, 220, 52, new Color(245, 176, 65, 255), () => {
        this.engine.startPlaygroundPuzzle(p.type);
        this.renderCurrentScreen();
      });
      this.createButton('🎲 随机下一关', 100, -DESIGN_H / 2 + 100, 200, 52, new Color(88, 214, 141, 255), () => {
        this.engine.startRandomPlaygroundPuzzle();
        this.renderCurrentScreen();
      });
      this.createButton('回 30 关游乐场', 330, -DESIGN_H / 2 + 100, 210, 52, new Color(93, 173, 226, 255), () => {
        this.engine.openPlayground(p.meta.category);
        this.renderCurrentScreen();
      });
      return;
    }
    this.spawnActor('char_brown', 0.28, 0.78, 0.44, { phase: 0.6 });
    this.spawnActor('char_pupu', 0.5, 0.8, 0.56, { phase: 0 });
    this.spawnActor(this.engine.ep.culpritKey, 0.74, 0.78, 0.44, { flipX: true, dim: isWin, phase: 1.8 });

    const { score, deductionScore, puzzleScore, maxScore, passScore, tier } = this.engine.getScoreAndTier();
    const totalMistakes = this.engine.wrongGuesses + this.engine.missCount;

    const banner = this.createRoundedBox(
      'WinBanner',
      820,
      66,
      isWin ? new Color(255, 243, 209, 248) : new Color(250, 219, 216, 248),
      isWin ? new Color(61, 43, 31, 255) : new Color(176, 58, 46, 255),
      3.5
    );
    banner.setParent(this.uiLayer!);
    banner.setPosition(0, 204, 0);
    this.createLabel(
      banner,
      `评级 ${tier}（推理 ${deductionScore} + 游戏 ${puzzleScore} = 总分 ${score}/${maxScore} · 及格线 ${passScore}）`,
      19,
      isWin ? new Color(61, 43, 31, 255) : new Color(146, 43, 33, 255),
      784
    );

    const subText = isWin ? this.engine.ep.continuityTease : `失败原因：${this.engine.failReason}`;
    const contBox = this.createRoundedBox(
      'ContinuityBox',
      820,
      58,
      new Color(255, 253, 247, 246),
      isWin ? new Color(36, 113, 163, 255) : new Color(176, 58, 46, 255),
      2.5
    );
    contBox.setParent(this.uiLayer!);
    contBox.setPosition(0, 128, 0);
    this.createLabel(contBox, subText, 16, isWin ? new Color(27, 79, 114, 255) : new Color(146, 43, 33, 255), 786);

    if (!isWin) {
      // Failed: MUST replay, NEVER allow advancing to next episode!
      this.createButton('重新挑战本话 ↻', -10, -DESIGN_H / 2 + 100, 230, 52, new Color(245, 176, 65, 255), () => {
        this.engine.startEpisode(this.engine.epIndex);
        this.renderCurrentScreen();
      });
      this.createButton('回选集页', 245, -DESIGN_H / 2 + 100, 180, 52, new Color(93, 173, 226, 255), () => {
        this.showScreen('episodes');
      });
      return;
    }

    const hasNext = this.engine.epIndex < EPISODES.length - 1;
    if (hasNext) {
      this.createButton(`进入第 ${this.engine.epIndex + 2} 话 ›`, -10, -DESIGN_H / 2 + 100, 220, 52, new Color(88, 214, 141, 255), () => {
        this.engine.startEpisode(this.engine.epIndex + 1);
        this.renderCurrentScreen();
      });
      this.createButton('回选集页', 235, -DESIGN_H / 2 + 100, 180, 52, new Color(93, 173, 226, 255), () => {
        this.showScreen('episodes');
      });
    } else {
      this.createButton('第一季全通关！回选集页', 110, -DESIGN_H / 2 + 100, 280, 52, new Color(93, 173, 226, 255), () => {
        this.showScreen('episodes');
      });
    }
  }

  private createRoundedBox(name: string, w: number, h: number, fill: Color, stroke: Color, lineWidth: number): Node {
    const node = new Node(name);
    node.layer = Layers.Enum.UI_2D;
    node.addComponent(UITransform).setContentSize(w, h);
    const g = node.addComponent(Graphics);
    g.fillColor = fill;
    g.roundRect(-w / 2, -h / 2, w, h, Math.min(18, h * 0.35));
    g.fill();
    g.strokeColor = stroke;
    g.lineWidth = lineWidth;
    g.roundRect(-w / 2, -h / 2, w, h, Math.min(18, h * 0.35));
    g.stroke();
    return node;
  }

  private createLabel(
    parent: Node,
    text: string,
    fontSize: number,
    color: Color,
    maxW: number,
    align: Label.HorizontalAlign = Label.HorizontalAlign.CENTER
  ): Label {
    const node = new Node('Label');
    node.layer = Layers.Enum.UI_2D;
    node.setParent(parent);
    node.addComponent(UITransform).setContentSize(maxW, fontSize * 2.2);
    const lbl = node.addComponent(Label);
    lbl.string = text;
    lbl.fontSize = fontSize;
    lbl.lineHeight = fontSize * 1.3;
    lbl.color = color;
    lbl.horizontalAlign = align;
    lbl.verticalAlign = Label.VerticalAlign.CENTER;
    lbl.overflow = Label.Overflow.SHRINK;
    return lbl;
  }

  private createButton(text: string, x: number, y: number, w: number, h: number, bg: Color, onClick: () => void): Node {
    const btn = this.createRoundedBox(`Btn_${text}`, w, h, bg, new Color(61, 43, 31, 255), 3);
    btn.setParent(this.uiLayer!);
    btn.setPosition(x, y, 0);
    this.createLabel(btn, text, 19, new Color(61, 43, 31, 255), w - 18);
    btn.on(Node.EventType.TOUCH_END, () => onClick());
    return btn;
  }
}
