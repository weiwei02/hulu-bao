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
import { EPISODES, EpisodeSuspect } from './core/EpisodeData';
import { GameEngine, ScreenId } from './core/GameEngine';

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

  onLoad() {
    this.buildBaseLayers();
    input.on(Input.EventType.KEY_DOWN, this.onKeyDown, this);
    this.preloadAllAssets();
  }

  onDestroy() {
    input.off(Input.EventType.KEY_DOWN, this.onKeyDown, this);
  }

  private onKeyDown(e: EventKeyboard) {
    if (this.engine.screen !== 'maze' || this.engine.notebookOpen) return;
    let dx = 0;
    let dy = 0;
    if (e.keyCode === KeyCode.ARROW_UP || e.keyCode === KeyCode.KEY_W) dy = -1;
    else if (e.keyCode === KeyCode.ARROW_DOWN || e.keyCode === KeyCode.KEY_S) dy = 1;
    else if (e.keyCode === KeyCode.ARROW_LEFT || e.keyCode === KeyCode.KEY_A) dx = -1;
    else if (e.keyCode === KeyCode.ARROW_RIGHT || e.keyCode === KeyCode.KEY_D) dx = 1;
    if (dx !== 0 || dy !== 0) {
      const r = this.engine.moveMaze(dx, dy);
      if (r.moved || r.won) this.renderCurrentScreen();
      else this.syncToastAndCoins();
    }
  }

  update(dt: number) {
    this.elapsed += dt;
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
    if (this.scoreLabel) this.scoreLabel.string = `推理分 ${this.engine.detectiveScore}`;
  }

  private showScreen(next: ScreenId, customToast?: string) {
    this.engine.goTo(next, customToast);
    this.renderCurrentScreen();
  }

  private renderCurrentScreen() {
    this.actors = [];
    this.stageLayer?.removeAllChildren();
    this.uiLayer?.removeAllChildren();

    this.drawTopHud();
    this.syncToastAndCoins();

    const s = this.engine.screen;
    if (s === 'hub') this.renderHub();
    else if (s === 'episodes') this.renderEpisodes();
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
      hub: '《呼噜宝侦探》第 1 季 · 全 6 话推理',
      episodes: '选集 · 第 1–6 话连续剧情',
      office: `1/8 · ${ep.shortTitle} · 接案`,
      story: `2/8 · 开场剧场 (${this.engine.dialogueIdx + 1}/${ep.introBeats.length})`,
      town_explore: `3/8 · 证言走访 (${this.engine.testimonyCount}/3)`,
      bakery_photo: `4/8 · 开放搜证 (${this.engine.foundCount}/3)`,
      deduction: '5/8 · 逻辑推演（串联证言与物证）',
      suspect_lineup: '6/8 · 有理有据指认嫌疑人',
      contradiction: `7/8 · 当面对质${ep.culpritName} (${this.engine.contraRound + 1}/${ep.contraRounds.length})`,
      maze: `8/8 · 11×9 迷宫追捕 (分 ${this.engine.mazeScore})`,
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
      this.scoreLabel = this.createLabel(scoreBox, `推理分 ${this.engine.detectiveScore}`, 18, new Color(27, 79, 114, 255), 140);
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
    this.createButton('选集（1–6 话）', 90, -DESIGN_H / 2 + 100, 210, 52, new Color(93, 173, 226, 255), () => {
      this.showScreen('episodes');
    });
    this.createButton('直玩 11×9 迷宫', 330, -DESIGN_H / 2 + 100, 210, 52, new Color(88, 214, 141, 255), () => {
      this.engine.resetMaze();
      this.showScreen('maze');
    });
  }

  private renderEpisodes() {
    this.setBackground('office');
    EPISODES.forEach((ep, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const x = (col - 1) * 340 + 60;
      const y = row === 0 ? 78 : -96;
      const done = !!this.engine.completedEps[ep.id];
      const bg = done ? new Color(213, 245, 227, 248) : new Color(255, 253, 247, 246);
      const card = this.createRoundedBox(`EpCard_${ep.id}`, 308, 148, bg, new Color(61, 43, 31, 255), 3);
      card.setParent(this.uiLayer!);
      card.setPosition(x, y, 0);
      const tLbl = this.createLabel(card, `${done ? '✓ ' : ''}${ep.title}`, 18, new Color(61, 43, 31, 255), 278);
      tLbl.node.setPosition(0, 38, 0);
      const hLbl = this.createLabel(card, ep.hook, 14, new Color(95, 75, 58, 255), 278);
      hLbl.node.setPosition(0, -6, 0);
      const fLbl = this.createLabel(card, ep.fragment, 13, new Color(180, 105, 14, 255), 278);
      fLbl.node.setPosition(0, -48, 0);
      card.on(Node.EventType.TOUCH_END, () => {
        this.engine.startEpisode(idx);
        this.renderCurrentScreen();
      });
    });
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
    this.setBackground('town');
    STAGE_PLACEMENTS.town_explore.forEach((p, idx) => {
      this.spawnActor(p.key, p.rx, p.footRy, p.heightRatio, {
        flipX: p.flipX,
        phase: idx * 0.9,
        onTap: () => {
          this.engine.talkToNpc(p.key, p.label);
          this.renderCurrentScreen();
        },
      });

      const testimony = this.engine.ep.testimonies.find((t) => t.npcKey === p.key);
      if (testimony && this.uiLayer) {
        const done = !!this.engine.sideDone[testimony.id];
        const cx = (p.rx - 0.5) * DESIGN_W;
        const headY = (0.5 - p.footRy + p.heightRatio) * DESIGN_H + 18;
        const pill = this.createRoundedBox(
          `Status_${p.key}`,
          92,
          28,
          done ? new Color(213, 245, 227, 244) : new Color(255, 243, 205, 248),
          done ? new Color(30, 132, 73, 255) : new Color(180, 105, 14, 255),
          2
        );
        pill.setParent(this.uiLayer);
        pill.setPosition(cx, headY, 0);
        this.createLabel(
          pill,
          done ? '✓ 已录' : '？证言',
          14,
          done ? new Color(30, 132, 73, 255) : new Color(180, 105, 14, 255),
          80
        );
      }
    });

    const readyInv = this.engine.canEnterInvestigation();
    this.createButton(
      readyInv ? '证言齐备！进入现场搜证 ›' : `先听完 3 位证言 (${this.engine.testimonyCount}/3)`,
      430,
      -DESIGN_H / 2 + 100,
      284,
      52,
      readyInv ? new Color(88, 214, 141, 255) : new Color(213, 219, 219, 245),
      () => {
        const ok = this.engine.enterInvestigation();
        if (ok) this.renderCurrentScreen();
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
    ded.options.forEach((opt, idx) => {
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
    const clueNames = this.engine.ep.clues.map((c) => c.label).join(' + ');
    const title = this.createRoundedBox('LineupTitle', 740, 52, new Color(255, 253, 247, 244), new Color(61, 43, 31, 255), 3);
    title.setParent(this.uiLayer!);
    title.setPosition(90, 195, 0);
    this.createLabel(title, `结合证言与「${clueNames}」，谁是真凶？`, 17, new Color(61, 43, 31, 255), 710);

    const rxList = [0.34, 0.52, 0.70, 0.88];
    this.engine.ep.suspects.forEach((s: EpisodeSuspect, idx: number) => {
      const rx = rxList[idx] ?? 0.34 + idx * 0.18;
      const picked = this.engine.suspectPicked === s.key;
      this.spawnActor(s.key, rx, 0.71, 0.41, {
        phase: idx * 0.8,
        onTap: () => {
          this.engine.pickSuspect(s);
          this.renderCurrentScreen();
        },
      });
      this.createButton(
        s.name,
        (rx - 0.5) * DESIGN_W,
        -DESIGN_H / 2 + 114,
        178,
        44,
        picked ? (s.isCulprit ? new Color(88, 214, 141, 255) : new Color(245, 183, 177, 255)) : new Color(255, 255, 255, 246),
        () => {
          this.engine.pickSuspect(s);
          this.renderCurrentScreen();
        }
      );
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
        isLast ? '追捕真凶！进入迷宫 ›' : `继续第 ${this.engine.contraRound + 2} 轮质问 ›`,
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

    round.evidences.forEach((ev, idx) => {
      const x = -130 + idx * 266;
      const bg = this.engine.contraSolved && ev.ok ? new Color(88, 214, 141, 255) : new Color(255, 255, 255, 246);
      this.createButton(`证物：${ev.label}`, x, -DESIGN_H / 2 + 104, 248, 48, bg, () => {
        const ok = this.engine.submitEvidence(ev.clueId);
        if (ok) this.renderCurrentScreen();
        else this.syncToastAndCoins();
      });
    });
  }

  private renderMaze() {
    const m = this.engine.ep.maze;
    this.setBackground('maze');
    const tile = 54;
    const gridW = tile * m.width;
    const gridH = tile * m.height;
    const startX = -gridW / 2 - 48;
    const startY = gridH / 2 - 14;

    const gNode = new Node('MazeBoard');
    gNode.layer = Layers.Enum.UI_2D;
    gNode.setParent(this.uiLayer!);
    const g = gNode.addComponent(Graphics);

    // Outer wooden comic frame around the entire maze board (blocks background clutter)
    const pad = 10;
    g.fillColor = new Color(93, 64, 55, 255);
    g.strokeColor = new Color(45, 30, 22, 255);
    g.lineWidth = 4;
    g.roundRect(startX - pad, startY - gridH - pad, gridW + pad * 2, gridH + pad * 2, 12);
    g.fill();
    g.stroke();

    // Helper: draw 5-point golden star medal
    const drawStar = (cx: number, cy: number, outerR: number, innerR: number) => {
      g.fillColor = new Color(255, 213, 79, 255);
      g.strokeColor = new Color(140, 88, 12, 255);
      g.lineWidth = 2;
      for (let k = 0; k < 10; k++) {
        const ang = Math.PI / 2 + (k * Math.PI) / 5;
        const r = k % 2 === 0 ? outerR : innerR;
        const px = cx + Math.cos(ang) * r;
        const py = cy + Math.sin(ang) * r;
        if (k === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.close();
      g.fill();
      g.stroke();
      g.fillColor = new Color(255, 248, 220, 230);
      g.circle(cx - 3, cy + 3, 3.2);
      g.fill();
    };

    // Helper: draw purple sweet-potato pie tart icon
    const drawPie = (cx: number, cy: number, r: number) => {
      // Golden crimped crust
      g.fillColor = new Color(230, 162, 60, 255);
      g.strokeColor = new Color(92, 54, 24, 255);
      g.lineWidth = 2;
      g.circle(cx, cy, r);
      g.fill();
      g.stroke();
      // Rich purple filling
      g.fillColor = new Color(142, 68, 173, 255);
      g.circle(cx, cy, r * 0.72);
      g.fill();
      // Cream swirl highlight
      g.strokeColor = new Color(232, 210, 245, 235);
      g.lineWidth = 2.2;
      g.arc(cx - 1, cy + 1, r * 0.36, 0.3, Math.PI * 1.45, false);
      g.stroke();
      g.fillColor = new Color(255, 245, 200, 255);
      g.circle(cx + r * 0.35, cy + r * 0.35, 2.5);
      g.fill();
    };

    // Helper: draw brass key switch icon (gold when locked, green check when triggered)
    const drawSwitchIcon = (tx: number, ty: number, cx: number, cy: number, opened: boolean) => {
      g.fillColor = opened ? new Color(88, 214, 141, 255) : new Color(255, 213, 79, 255);
      g.strokeColor = opened ? new Color(30, 110, 62, 255) : new Color(146, 92, 16, 255);
      g.lineWidth = 2.5;
      g.roundRect(tx + 6, ty + 6, tile - 12, tile - 12, 9);
      g.fill();
      g.stroke();

      if (opened) {
        // Crisp white checkmark
        g.strokeColor = new Color(255, 255, 255, 255);
        g.lineWidth = 4;
        g.moveTo(cx - 10, cy + 1);
        g.lineTo(cx - 2, cy - 7);
        g.lineTo(cx + 11, cy + 9);
        g.stroke();
      } else {
        // Brass key icon (ring + shaft + teeth)
        g.strokeColor = new Color(92, 54, 16, 255);
        g.fillColor = new Color(255, 248, 214, 255);
        g.lineWidth = 3;
        g.circle(cx - 8, cy, 7.5);
        g.fill();
        g.stroke();
        g.moveTo(cx - 0.5, cy);
        g.lineTo(cx + 14, cy);
        g.moveTo(cx + 8, cy);
        g.lineTo(cx + 8, cy - 6);
        g.moveTo(cx + 13, cy);
        g.lineTo(cx + 13, cy - 5);
        g.stroke();
      }
    };

    // Helper: draw locked blue iron gate with golden padlock (or open threshold)
    const drawGateIcon = (tx: number, ty: number, cx: number, cy: number, opened: boolean) => {
      if (opened) {
        // Open green archway side posts
        g.fillColor = new Color(169, 223, 191, 180);
        g.roundRect(tx + 4, ty + 4, tile - 8, tile - 8, 6);
        g.fill();
        g.fillColor = new Color(52, 73, 94, 255);
        g.rect(tx + 4, ty + 6, 6, tile - 12);
        g.rect(tx + tile - 10, ty + 6, 6, tile - 12);
        g.fill();
        return;
      }
      // Locked iron gate frame + vertical bars
      g.fillColor = new Color(44, 62, 80, 255);
      g.strokeColor = new Color(26, 37, 47, 255);
      g.lineWidth = 2.5;
      g.roundRect(tx + 3, ty + 3, tile - 6, tile - 6, 6);
      g.fill();
      g.stroke();

      // Iron bars
      g.fillColor = new Color(133, 160, 186, 255);
      for (let b = 0; b < 4; b++) {
        g.rect(tx + 9 + b * 10, ty + 7, 4, tile - 14);
      }
      g.fill();
      // Horizontal crossbar
      g.fillColor = new Color(93, 120, 146, 255);
      g.rect(tx + 6, cy - 2, tile - 12, 4);
      g.fill();

      // Golden padlock in center
      g.strokeColor = new Color(255, 224, 130, 255);
      g.lineWidth = 2.6;
      g.arc(cx, cy + 4, 5.5, 0, Math.PI, false);
      g.stroke();
      g.fillColor = new Color(245, 176, 65, 255);
      g.strokeColor = new Color(92, 54, 16, 255);
      g.lineWidth = 1.8;
      g.roundRect(cx - 8, cy - 9, 16, 13, 3);
      g.fill();
      g.stroke();
      g.fillColor = new Color(61, 43, 31, 255);
      g.circle(cx, cy - 2.5, 2);
      g.fill();
    };

    for (let y = 0; y < m.height; y++) {
      for (let x = 0; x < m.width; x++) {
        const ch = m.grid[y][x];
        const tx = startX + x * tile;
        const ty = startY - (y + 1) * tile;
        if (ch === '#') {
          // Opaque masonry brick wall with bevel & mortar lines
          g.fillColor = new Color(141, 91, 76, 255);
          g.rect(tx, ty, tile, tile);
          g.fill();
          // Top brick highlight
          g.fillColor = new Color(169, 116, 100, 255);
          g.rect(tx + 1, ty + tile - 5, tile - 2, 4);
          g.fill();
          // Bottom brick shadow
          g.fillColor = new Color(101, 61, 50, 255);
          g.rect(tx + 1, ty + 1, tile - 2, 4);
          g.fill();
          // Mortar lines
          g.strokeColor = new Color(90, 54, 43, 210);
          g.lineWidth = 1.6;
          g.moveTo(tx, ty + tile / 2);
          g.lineTo(tx + tile, ty + tile / 2);
          g.moveTo(tx + tile / 2, ty + tile / 2);
          g.lineTo(tx + tile / 2, ty + tile);
          g.moveTo(tx + tile * 0.25, ty);
          g.lineTo(tx + tile * 0.25, ty + tile / 2);
          g.moveTo(tx + tile * 0.75, ty);
          g.lineTo(tx + tile * 0.75, ty + tile / 2);
          g.stroke();
        } else {
          // Clean opaque stone floor tile (no background bleed)
          g.fillColor = (x + y) % 2 === 0 ? new Color(250, 240, 220, 255) : new Color(242, 226, 196, 255);
          g.rect(tx, ty, tile, tile);
          g.fill();
          g.strokeColor = new Color(214, 194, 160, 140);
          g.lineWidth = 1;
          g.rect(tx, ty, tile, tile);
          g.stroke();
        }

        const cx = tx + tile / 2;
        const cy = ty + tile / 2;
        if (ch === 'B') {
          drawSwitchIcon(tx, ty, cx, cy, this.engine.gateOpen);
        } else if (ch === 'D') {
          drawGateIcon(tx, ty, cx, cy, this.engine.gateOpen);
        } else if (ch === 'P' && !this.engine.mazeTaken[`${x},${y}`]) {
          drawPie(cx, cy, 16);
        } else if (ch === 'M' && !this.engine.mazeTaken[`${x},${y}`]) {
          drawStar(cx, cy, 17, 8);
        }
      }
    }

    this.spawnMazeSprite(this.engine.ep.culpritKey, startX + (m.goal.x + 0.5) * tile, startY - (m.goal.y + 0.5) * tile, tile * 0.96);
    this.spawnMazeSprite('char_pupu', startX + (this.engine.playerPos.x + 0.5) * tile, startY - (this.engine.playerPos.y + 0.5) * tile, tile * 1.0);

    // Right-side D-pad + Reset + compact icon legend (completely outside maze grid)
    const dcx = 440;
    const dcy = 72;
    const step = (dx: number, dy: number) => {
      const r = this.engine.moveMaze(dx, dy);
      if (r.moved || r.won) this.renderCurrentScreen();
      else this.syncToastAndCoins();
    };
    this.createButton('↑', dcx, dcy + 70, 66, 58, new Color(214, 234, 248, 248), () => step(0, -1));
    this.createButton('←', dcx - 72, dcy, 66, 58, new Color(214, 234, 248, 248), () => step(-1, 0));
    this.createButton('↓', dcx, dcy - 70, 66, 58, new Color(214, 234, 248, 248), () => step(0, 1));
    this.createButton('→', dcx + 72, dcy, 66, 58, new Color(214, 234, 248, 248), () => step(1, 0));
    this.createButton('复位迷宫', dcx, dcy - 146, 168, 42, new Color(255, 255, 255, 248), () => {
      this.engine.resetMaze();
      this.showScreen('maze', `迷宫已复位，先踩金色钥匙机关打开蓝漆铁门！`);
    });

    // Visual legend card below Reset button (y = -190, h = 112 -> bottom -246, clears bottom toast at -302)
    const legend = this.createRoundedBox('MazeLegend', 228, 114, new Color(255, 253, 247, 245), new Color(61, 43, 31, 255), 2.5);
    legend.setParent(this.uiLayer!);
    legend.setPosition(dcx, -186, 0);
    const lgNode = new Node('LegendIcons');
    lgNode.layer = Layers.Enum.UI_2D;
    lgNode.setParent(legend);
    const lg = lgNode.addComponent(Graphics);
    // Row 1 left: mini key icon
    lg.fillColor = new Color(255, 213, 79, 255);
    lg.strokeColor = new Color(146, 92, 16, 255);
    lg.lineWidth = 1.8;
    lg.roundRect(-96, 14, 24, 24, 5);
    lg.fill();
    lg.stroke();
    lg.strokeColor = new Color(92, 54, 16, 255);
    lg.circle(-88, 26, 4);
    lg.stroke();
    lg.moveTo(-84, 26);
    lg.lineTo(-75, 26);
    lg.stroke();
    // Row 1 right: mini gate icon
    lg.fillColor = new Color(44, 62, 80, 255);
    lg.roundRect(14, 14, 24, 24, 5);
    lg.fill();
    lg.fillColor = new Color(245, 176, 65, 255);
    lg.roundRect(21, 20, 10, 9, 2);
    lg.fill();
    // Row 2 left: mini pie icon
    lg.fillColor = new Color(230, 162, 60, 255);
    lg.circle(-84, -22, 11);
    lg.fill();
    lg.fillColor = new Color(142, 68, 173, 255);
    lg.circle(-84, -22, 7.5);
    lg.fill();
    // Row 2 right: mini star icon
    lg.fillColor = new Color(255, 213, 79, 255);
    lg.strokeColor = new Color(140, 88, 12, 255);
    lg.lineWidth = 1.5;
    for (let k = 0; k < 10; k++) {
      const ang = Math.PI / 2 + (k * Math.PI) / 5;
      const rr = k % 2 === 0 ? 11 : 5;
      const px = 26 + Math.cos(ang) * rr;
      const py = -22 + Math.sin(ang) * rr;
      if (k === 0) lg.moveTo(px, py);
      else lg.lineTo(px, py);
    }
    lg.close();
    lg.fill();
    lg.stroke();

    const addLegText = (x: number, y: number, txt: string) => {
      const l = this.createLabel(legend, txt, 15, new Color(61, 43, 31, 255), 80);
      l.node.setPosition(x, y, 0);
    };
    addLegText(-36, 26, '开锁机关');
    addLegText(74, 26, '上锁铁门');
    addLegText(-36, -22, '紫薯派');
    addLegText(74, -22, '黄金印记');
  }

  private spawnMazeSprite(key: CharacterSpriteKey, x: number, y: number, targetH: number) {
    const sf = this.frames[key];
    if (!sf || !this.uiLayer) return;
    const node = new Node(`Maze_${key}`);
    node.layer = Layers.Enum.UI_2D;
    node.setParent(this.uiLayer);
    const orig = sf.originalSize;
    const sc = targetH / Math.max(1, orig.height);
    node.addComponent(UITransform).setContentSize(orig.width, orig.height);
    node.addComponent(Sprite).spriteFrame = sf;
    node.setPosition(x, y, 0);
    node.setScale(sc, sc, 1);
  }

  private createWorldLabel(x: number, y: number, text: string, fontSize: number, color: Color) {
    if (!this.uiLayer) return;
    const lbl = this.createLabel(this.uiLayer, text, fontSize, color, 50);
    lbl.node.setPosition(x, y, 0);
  }

  private renderResult() {
    this.setBackground('maze');
    this.spawnActor('char_brown', 0.28, 0.78, 0.44, { phase: 0.6 });
    this.spawnActor('char_pupu', 0.5, 0.8, 0.56, { phase: 0 });
    this.spawnActor(this.engine.ep.culpritKey, 0.74, 0.78, 0.44, { flipX: true, dim: true, phase: 1.8 });

    const { score, maxScore, tier } = this.engine.getScoreAndTier();
    const totalMistakes = this.engine.wrongGuesses + this.engine.missCount;
    const banner = this.createRoundedBox('WinBanner', 780, 66, new Color(255, 243, 209, 248), new Color(61, 43, 31, 255), 3.5);
    banner.setParent(this.uiLayer!);
    banner.setPosition(0, 204, 0);
    this.createLabel(banner, `${tier}（推理分 ${score}/${maxScore} · 失误 ${totalMistakes} 次 · 迷宫 ${this.engine.mazeScore}）`, 19, new Color(61, 43, 31, 255), 748);

    const contBox = this.createRoundedBox('ContinuityBox', 780, 58, new Color(255, 253, 247, 244), new Color(36, 113, 163, 255), 2.5);
    contBox.setParent(this.uiLayer!);
    contBox.setPosition(0, 128, 0);
    this.createLabel(contBox, this.engine.ep.continuityTease, 16, new Color(27, 79, 114, 255), 748);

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
      this.createButton('全部通关！回选集页', 110, -DESIGN_H / 2 + 100, 260, 52, new Color(93, 173, 226, 255), () => {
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
