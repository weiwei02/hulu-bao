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
} from 'cc';
import {
  ComicSceneKey,
  CharacterSpriteKey,
  COMIC_SCENE_PATHS,
  CHARACTER_SPRITE_PATHS,
  STAGE_PLACEMENTS,
} from './core/ComicAssets';
import { EPISODES, EpisodeDef, EpisodeSuspect } from './core/EpisodeData';

const { ccclass } = _decorator;

type ScreenId =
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

  private frames: Partial<Record<string, SpriteFrame>> = {};
  private actors: AnimatedActor[] = [];

  private screen: ScreenId = 'hub';
  private epIndex = 0; // 0..5 -> EP01..EP06
  private completedEps: Record<number, boolean> = {};
  private coins = 0;

  private dialogueIdx = 0;
  private sideDone: Record<string, boolean> = {};
  private cluesFound: Record<string, boolean> = {};
  private hintClueId: string | null = null;
  private hintsUsed = 0;
  private missCount = 0;
  private wrongGuesses = 0;

  private suspectPicked: string | null = null;
  private contraRound = 0;
  private contraSolved = false;

  // 当前剧集专属 11×9 迷宫状态
  private playerPos = { x: 1, y: 1 };
  private gateOpen = false;
  private mazeTaken: Record<string, boolean> = {};
  private mazeScore = 0;
  private mazeSteps = 0;

  private toastText = '加载漫画场景与角色立绘中...';
  private elapsed = 0;

  private get ep(): EpisodeDef {
    return EPISODES[this.epIndex] ?? EPISODES[0];
  }

  onLoad() {
    this.buildBaseLayers();
    this.preloadAllAssets();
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

    // 底部提示栏右移避开左下角 Cocos 帧率面板（宽度 940，居中在 x=+130）
    const bar = this.createRoundedBox('ToastBar', 940, 42, new Color(255, 253, 247, 242), new Color(61, 43, 31, 255), 3);
    bar.setParent(this.node);
    bar.setPosition(130, -DESIGN_H / 2 + 32, 0);
    this.toastLabel = this.createLabel(bar, this.toastText, 17, new Color(61, 43, 31, 255), 900);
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

  private setToast(text: string) {
    this.toastText = text;
    if (this.toastLabel) this.toastLabel.string = text;
  }

  private defaultToastFor(screen: ScreenId): string {
    const ep = this.ep;
    switch (screen) {
      case 'hub':
        return '点击角色打招呼，或点「选集（1–6 话）」自由游玩全部 6 话案件！';
      case 'episodes':
        return `第一季共 6 话，已破案 ${Object.keys(this.completedEps).length}/6，点击任意一话即可开始！`;
      case 'office':
        return `${ep.title}：${ep.hook}`;
      case 'story':
        return `开场剧场 ${this.dialogueIdx + 1}/${ep.introBeats.length}：点击对话框或「下一幕」继续`;
      case 'town_explore':
        return `小镇走访 (${Object.keys(this.sideDone).length}/3)：逐个点击 3 位证人收集关键证言！`;
      case 'bakery_photo':
        return `开放搜证 (${Object.keys(this.cluesFound).length}/3)：自行观察画面，直接点击 3 处可疑物证！`;
      case 'suspect_lineup':
        return '根据证言与 3 件物证，先指认出真正的嫌疑人，再当面对质！';
      case 'contradiction':
        return `当面对质 ${ep.culpritName}（第 ${this.contraRound + 1}/2 轮）：选出直接戳穿谎言的物证！`;
      case 'maze':
        return this.gateOpen
          ? `蓝漆铁门已开启！快追上「${ep.culpritName}」！`
          : `11×9 迷宫追捕：先踩黄色「${ep.maze.switchLabel}」开铁门，再抓住${ep.culpritName}！`;
      case 'result':
        return `破案成功！获得 ${ep.fragment}`;
    }
  }

  private showScreen(next: ScreenId, customToast?: string) {
    this.screen = next;
    this.actors = [];
    this.stageLayer?.removeAllChildren();
    this.uiLayer?.removeAllChildren();

    // 每次切屏强制刷新底部提示，绝不残留上一幕台词
    this.setToast(customToast ?? this.defaultToastFor(next));
    this.drawTopHud();

    if (next === 'hub') this.renderHub();
    else if (next === 'episodes') this.renderEpisodes();
    else if (next === 'office') this.renderOffice();
    else if (next === 'story') this.renderStory();
    else if (next === 'town_explore') this.renderTownExplore();
    else if (next === 'bakery_photo') this.renderBakeryPhoto();
    else if (next === 'suspect_lineup') this.renderSuspectLineup();
    else if (next === 'contradiction') this.renderContradiction();
    else if (next === 'maze') this.renderMaze();
    else if (next === 'result') this.renderResult();
  }

  private onBackgroundTap(e: EventTouch) {
    if (this.screen !== 'bakery_photo' || !this.bgNode) return;
    const trans = this.bgNode.getComponent(UITransform);
    if (!trans) return;
    const uiPos = e.getUILocation();
    const local = trans.convertToNodeSpaceAR(new Vec3(uiPos.x, uiPos.y, 0));
    const rx = (local.x + DESIGN_W / 2) / DESIGN_W;
    const ry = (DESIGN_H / 2 - local.y) / DESIGN_H;

    const hit = this.ep.clues.find(
      (c) => !this.cluesFound[c.id] && c.hitboxes.some((hb) => Math.hypot(rx - hb.rx, ry - hb.ry) <= hb.r)
    );
    if (hit) {
      this.cluesFound[hit.id] = true;
      if (this.hintClueId === hit.id) this.hintClueId = null;
      this.missCount = 0;
      const cnt = Object.keys(this.cluesFound).length;
      this.showScreen('bakery_photo', `发现「${hit.label}」（${cnt}/3）：${hit.detail}`);
    } else {
      const already = this.ep.clues.find(
        (c) => this.cluesFound[c.id] && c.hitboxes.some((hb) => Math.hypot(rx - hb.rx, ry - hb.ry) <= hb.r)
      );
      if (already) {
        this.setToast(`「${already.label}」已经找到啦，再去寻找其他可疑处吧！`);
        return;
      }
      this.missCount += 1;
      if (this.uiLayer) {
        const ring = new Node('TapRipple');
        ring.layer = Layers.Enum.UI_2D;
        ring.setParent(this.uiLayer);
        ring.setPosition(local.x, local.y, 0);
        const g = ring.addComponent(Graphics);
        g.strokeColor = new Color(255, 255, 255, 200);
        g.lineWidth = 3;
        g.circle(0, 0, 26);
        g.stroke();
        this.scheduleOnce(() => {
          if (ring.isValid) ring.destroy();
        }, 0.28);
      }
      this.setToast(
        this.missCount >= 4
          ? '呼噜呼噜，这里没发现异常。实在卡住可点右上角「提示」哦！'
          : '这里看起来很正常，再仔细观察桌面、地板和角落！'
      );
    }
  }

  private setBackground(scene: ComicSceneKey) {
    if (!this.bgSprite) return;
    const sf = this.frames[scene];
    if (sf) this.bgSprite.spriteFrame = sf;
  }

  private drawTopHud() {
    if (!this.uiLayer) return;
    const topY = DESIGN_H / 2 - 40;
    const ep = this.ep;
    const foundCnt = Object.keys(this.cluesFound).length;
    const titleMap: Record<ScreenId, string> = {
      hub: '《呼噜宝侦探》第 1 季 · 全 6 话推理',
      episodes: '选集 · 自由游玩第 1–6 话',
      office: `1/7 · ${ep.shortTitle} · 接案`,
      story: `2/7 · 开场剧场 (${this.dialogueIdx + 1}/${ep.introBeats.length})`,
      town_explore: `3/7 · 证言走访 (${Object.keys(this.sideDone).length}/3)`,
      bakery_photo: `4/7 · 开放搜证 (${foundCnt}/3)`,
      suspect_lineup: '5/7 · 指认真正的嫌疑人',
      contradiction: `6/7 · 当面对质${ep.culpritName} (${this.contraRound + 1}/2)`,
      maze: `7/7 · 11×9 迷宫追捕 (分 ${this.mazeScore})`,
      result: `破案结算 · ${ep.shortTitle}`,
    };

    const badge = this.createRoundedBox('TitleBadge', 500, 44, new Color(255, 253, 247, 242), new Color(61, 43, 31, 255), 3);
    badge.setParent(this.uiLayer);
    badge.setPosition(-DESIGN_W / 2 + 276, topY, 0);
    this.createLabel(badge, titleMap[this.screen], 19, new Color(61, 43, 31, 255), 470);

    const coinBox = this.createRoundedBox('CoinBox', 148, 44, new Color(255, 243, 209, 244), new Color(61, 43, 31, 255), 3);
    coinBox.setParent(this.uiLayer);
    coinBox.setPosition(DESIGN_W / 2 - 102, topY, 0);
    this.coinLabel = this.createLabel(coinBox, `金币 ${this.coins}`, 19, new Color(180, 105, 14, 255), 130);

    if (this.screen !== 'hub') {
      this.createButton('‹ 返回大厅', -DESIGN_W / 2 + 96, topY - 52, 132, 36, new Color(255, 255, 255, 246), () => {
        this.showScreen('hub');
      });
    }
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
    // 不透明压暗 tint，绝不透穿背景书架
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
      char_pupu: '呼噜宝：嗯~呼噜呼噜，全部 6 话案件都准备好啦！',
      char_brown: '小熊布朗：笔记本准备好啦，每条证据都必须讲得通逻辑！',
      char_apprentice: '见习小助手：咔嚓！我也要自己观察找出破绽！',
      char_thief: '怪盗 U：嘻嘻，先把证据找全再指控我吧！',
      char_baker: '面包屋老板：请一定要帮我找回紫薯派！',
      char_police: '汪汪警官：保持警戒！',
    };
    STAGE_PLACEMENTS.hub.forEach((p, idx) => {
      this.spawnActor(p.key, p.rx, p.footRy, p.heightRatio, {
        flipX: p.flipX,
        phase: idx * 0.9,
        onTap: () => this.setToast(greetings[p.key]),
      });
    });

    this.createButton('开始第 1 话 ›', -140, -DESIGN_H / 2 + 100, 200, 52, new Color(245, 176, 65, 255), () => {
      this.startEpisode(0);
    });
    this.createButton('选集（1–6 话）', 90, -DESIGN_H / 2 + 100, 210, 52, new Color(93, 173, 226, 255), () => {
      this.showScreen('episodes');
    });
    this.createButton('直玩 11×9 迷宫', 330, -DESIGN_H / 2 + 100, 210, 52, new Color(88, 214, 141, 255), () => {
      this.resetMaze();
      this.showScreen('maze');
    });
  }

  private renderEpisodes() {
    this.setBackground('office');
    // 3×2 清晰选集卡片矩阵（全 6 话均可直接进入游玩）
    EPISODES.forEach((ep, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const x = (col - 1) * 340 + 40;
      const y = row === 0 ? 78 : -96;
      const done = !!this.completedEps[ep.id];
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
      card.on(Node.EventType.TOUCH_END, () => this.startEpisode(idx));
    });
  }

  private startEpisode(idx: number) {
    this.epIndex = Math.max(0, Math.min(EPISODES.length - 1, idx));
    this.resetEpisodeState();
    this.showScreen('office');
  }

  private resetEpisodeState() {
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
    this.resetMaze();
  }

  private resetMaze() {
    const m = this.ep.maze;
    this.playerPos = { x: m.start.x, y: m.start.y };
    this.gateOpen = false;
    this.mazeTaken = {};
    this.mazeScore = 0;
    this.mazeSteps = 0;
  }

  private renderOffice() {
    this.setBackground(this.ep.mainScene);
    STAGE_PLACEMENTS.office.forEach((p, idx) => {
      this.spawnActor(p.key, p.rx, p.footRy, p.heightRatio, {
        flipX: p.flipX,
        phase: idx * 1.1,
        onTap: () => this.setToast(`${p.label}：准备出发调查「${this.ep.shortTitle}」！`),
      });
    });
    this.createButton('进入开场剧场 ›', 110, -DESIGN_H / 2 + 100, 240, 52, new Color(88, 214, 141, 255), () => {
      this.dialogueIdx = 0;
      this.showScreen('story');
    });
  }

  private advanceStory() {
    if (this.dialogueIdx < this.ep.introBeats.length - 1) {
      this.dialogueIdx += 1;
      this.showScreen('story');
    } else {
      this.showScreen('town_explore');
    }
  }

  private renderStory() {
    const beat = this.ep.introBeats[this.dialogueIdx] ?? this.ep.introBeats[0];
    this.setBackground(beat.scene);

    this.spawnActor(beat.speakerKey, 0.25, 0.78, 0.52, { phase: 0, dim: false });
    this.spawnActor(beat.partnerKey, 0.76, 0.78, 0.48, { flipX: true, phase: 1.5, dim: true });

    // 对话框左右严格分栏：文字区 [-302, +358]，按钮 [+400, +576]，安全间距 42px
    const box = this.createRoundedBox('DlgBox', 940, 106, new Color(255, 253, 247, 246), new Color(61, 43, 31, 255), 3.5);
    box.setParent(this.uiLayer!);
    box.setPosition(130, -DESIGN_H / 2 + 124, 0);
    box.on(Node.EventType.TOUCH_END, () => this.advanceStory());

    const speakerLbl = this.createLabel(box, beat.speaker, 20, new Color(185, 119, 14, 255), 660, Label.HorizontalAlign.LEFT);
    speakerLbl.node.setPosition(-102, 26, 0);

    const textLbl = this.createLabel(box, beat.text, 21, new Color(61, 43, 31, 255), 660, Label.HorizontalAlign.LEFT);
    textLbl.node.setPosition(-102, -16, 0);

    const isLast = this.dialogueIdx >= this.ep.introBeats.length - 1;
    this.createButton(
      isLast ? '去收集证言 ›' : '下一幕 ›',
      488,
      -DESIGN_H / 2 + 124,
      176,
      50,
      new Color(88, 214, 141, 255),
      () => this.advanceStory()
    );
  }

  private renderTownExplore() {
    this.setBackground('town');
    STAGE_PLACEMENTS.town_explore.forEach((p, idx) => {
      const t = this.ep.testimonies.find((item) => item.npcKey === p.key);
      this.spawnActor(p.key, p.rx, p.footRy, p.heightRatio, {
        flipX: p.flipX,
        phase: idx * 0.9,
        onTap: () => {
          if (t) {
            if (!this.sideDone[t.id]) {
              this.sideDone[t.id] = true;
              this.coins += t.coins;
              if (this.coinLabel) this.coinLabel.string = `金币 ${this.coins}`;
            }
            this.showScreen('town_explore', `${t.statement}（+${t.coins} 金币）`);
          } else {
            this.setToast(`${p.label}：先听完 3 位证人，再去现场找 3 件物证！`);
          }
        },
      });
    });

    this.createButton('进入现场搜证 ›', 450, -DESIGN_H / 2 + 100, 240, 52, new Color(88, 214, 141, 255), () => {
      this.cluesFound = {};
      this.hintClueId = null;
      this.missCount = 0;
      this.showScreen('bakery_photo');
    });
  }

  private renderBakeryPhoto() {
    this.setBackground(this.ep.investigateScene);
    this.spawnActor('char_pupu', 0.9, 0.88, 0.34, { phase: 0, flipX: true });

    const remaining = this.ep.clues.filter((c) => !this.cluesFound[c.id]);
    if (remaining.length > 0) {
      this.createButton('提示', DESIGN_W / 2 - 236, DESIGN_H / 2 - 40, 92, 40, new Color(255, 255, 255, 240), () => {
        this.hintsUsed += 1;
        this.hintClueId = remaining[0].id;
        this.showScreen('bakery_photo', '呼噜宝：看看我标的圆圈附近有什么不对劲？');
      });
    }

    for (const c of this.ep.clues) {
      const x = (c.rx - 0.5) * DESIGN_W;
      const y = (0.5 - c.ry) * DESIGN_H;
      if (this.cluesFound[c.id]) {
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

        const tag = this.createRoundedBox(`Tag_${c.id}`, 160, 32, new Color(30, 132, 73, 245), new Color(255, 255, 255, 255), 2);
        tag.setParent(this.uiLayer!);
        tag.setPosition(x, y - 50, 0);
        this.createLabel(tag, `✓ ${c.label}`, 15, new Color(255, 255, 255, 255), 148);
      } else if (this.hintClueId === c.id) {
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

    if (Object.keys(this.cluesFound).length >= this.ep.clues.length) {
      this.createButton('集齐物证！去指认嫌疑人 ›', 110, -DESIGN_H / 2 + 100, 300, 52, new Color(245, 176, 65, 255), () => {
        this.suspectPicked = null;
        this.showScreen('suspect_lineup');
      });
    }
  }

  /**
   * 严谨顺序修复：第 5 步先「指认真正的嫌疑人」，第 6 步再当面对质这个真凶！
   */
  private renderSuspectLineup() {
    this.setBackground('office');
    const clueNames = this.ep.clues.map((c) => c.label).join(' + ');
    const title = this.createRoundedBox('LineupTitle', 680, 54, new Color(255, 253, 247, 244), new Color(61, 43, 31, 255), 3);
    title.setParent(this.uiLayer!);
    title.setPosition(0, 195, 0);
    this.createLabel(title, `结合证言与「${clueNames}」，谁是真凶？`, 19, new Color(61, 43, 31, 255), 646);

    this.ep.suspects.forEach((s, idx) => {
      const rx = 0.2 + idx * 0.2;
      const picked = this.suspectPicked === s.key;
      this.spawnActor(s.key, rx, 0.72, 0.42, {
        phase: idx * 0.8,
        onTap: () => this.onPickSuspect(s),
      });
      this.createButton(
        s.name,
        (rx - 0.5) * DESIGN_W,
        -DESIGN_H / 2 + 122,
        186,
        44,
        picked ? (s.isCulprit ? new Color(88, 214, 141, 255) : new Color(245, 183, 177, 255)) : new Color(255, 255, 255, 246),
        () => this.onPickSuspect(s)
      );
    });
  }

  private onPickSuspect(s: EpisodeSuspect) {
    this.suspectPicked = s.key;
    if (s.isCulprit) {
      this.coins += 50;
      this.contraRound = 0;
      this.contraSolved = false;
      this.showScreen('contradiction', `锁定嫌疑人「${s.name}」！现在用证物逐条戳穿他的谎言！`);
    } else {
      this.wrongGuesses += 1;
      this.showScreen('suspect_lineup', `${s.name}：${s.exoneration}`);
    }
  }

  private renderContradiction() {
    this.setBackground(this.ep.investigateScene);
    const round = this.ep.contraRounds[this.contraRound] ?? this.ep.contraRounds[0];
    this.spawnActor('char_pupu', 0.2, 0.78, 0.5, { phase: 0 });
    this.spawnActor(this.ep.culpritKey, 0.8, 0.78, 0.46, { flipX: true, phase: 1.4 });

    const stmt = this.createRoundedBox('Statement', 580, 92, new Color(255, 253, 247, 246), new Color(61, 43, 31, 255), 3);
    stmt.setParent(this.uiLayer!);
    stmt.setPosition(0, 178, 0);
    this.createLabel(stmt, `${this.ep.culpritName}：${round.statement}`, 20, new Color(61, 43, 31, 255), 540);

    if (this.contraSolved) {
      const burst = this.createRoundedBox('Burst', 280, 64, new Color(255, 82, 82, 255), new Color(61, 43, 31, 255), 4);
      burst.setParent(this.uiLayer!);
      burst.setPosition(0, 52, 0);
      this.createLabel(burst, '呼噜！等等！', 30, new Color(255, 255, 255, 255), 250);

      const isLast = this.contraRound >= this.ep.contraRounds.length - 1;
      this.createButton(
        isLast ? '追捕真凶！进入迷宫 ›' : '继续第 2 轮质问 ›',
        110,
        -DESIGN_H / 2 + 178,
        280,
        50,
        new Color(245, 176, 65, 255),
        () => {
          this.contraSolved = false;
          if (!isLast) {
            this.contraRound += 1;
            this.showScreen('contradiction');
          } else {
            this.resetMaze();
            this.showScreen('maze', `戳穿全部谎言！快进 11×9 迷宫追捕${this.ep.culpritName}！`);
          }
        }
      );
    }

    round.evidences.forEach((ev, idx) => {
      const x = -130 + idx * 258;
      const bg = this.contraSolved && ev.ok ? new Color(88, 214, 141, 255) : new Color(255, 255, 255, 246);
      this.createButton(`证物：${ev.label}`, x, -DESIGN_H / 2 + 104, 238, 48, bg, () => {
        if (ev.ok && !this.contraSolved) {
          this.contraSolved = true;
          this.showScreen('contradiction', ev.msg);
        } else if (!ev.ok) {
          this.wrongGuesses += 1;
          this.setToast(ev.msg);
        }
      });
    });
  }

  private moveMaze(dx: number, dy: number) {
    const m = this.ep.maze;
    const nx = this.playerPos.x + dx;
    const ny = this.playerPos.y + dy;
    if (nx < 0 || ny < 0 || nx >= m.width || ny >= m.height) return;
    if (m.grid[ny][nx] === '#') {
      this.setToast('哎呀，撞到砖墙啦！');
      return;
    }
    if (nx === m.gatePos.x && ny === m.gatePos.y && !this.gateOpen) {
      this.setToast(`蓝漆铁门还锁着！先去踩黄色「${m.switchLabel}」打开它！`);
      return;
    }

    this.playerPos = { x: nx, y: ny };
    this.mazeSteps += 1;

    if (nx === m.switchPos.x && ny === m.switchPos.y && !this.gateOpen) {
      this.gateOpen = true;
      this.mazeScore += 500;
      this.showScreen('maze', `轰隆隆！「${m.switchLabel}」已打开蓝漆铁门！快去抓${this.ep.culpritName}！`);
      return;
    }

    const cell = m.grid[ny][nx];
    const key = `${nx},${ny}`;
    if ((cell === 'P' || cell === 'M') && !this.mazeTaken[key]) {
      this.mazeTaken[key] = true;
      const pts = cell === 'M' ? 600 : 300;
      this.mazeScore += pts;
      this.coins += cell === 'M' ? 30 : 15;
      this.showScreen('maze', cell === 'M' ? `找到呼噜印记！+${pts} 分` : `捡到紫薯派！+${pts} 分`);
      return;
    }

    if (nx === m.goal.x && ny === m.goal.y) {
      this.coins += 100;
      this.completedEps[this.ep.id] = true;
      this.showScreen('result', `成功在出口截住${this.ep.culpritName}！`);
      return;
    }

    this.showScreen('maze');
  }

  private renderMaze() {
    const m = this.ep.maze;
    this.setBackground('maze');
    const tile = 54;
    const gridW = tile * m.width;
    const gridH = tile * m.height;
    const startX = -gridW / 2 - 90;
    const startY = gridH / 2 - 14;

    const gNode = new Node('MazeBoard');
    gNode.layer = Layers.Enum.UI_2D;
    gNode.setParent(this.uiLayer!);
    const g = gNode.addComponent(Graphics);

    for (let y = 0; y < m.height; y++) {
      for (let x = 0; x < m.width; x++) {
        const ch = m.grid[y][x];
        const tx = startX + x * tile;
        const ty = startY - (y + 1) * tile;
        if (ch === '#') {
          g.fillColor = new Color(141, 110, 99, 238);
          g.rect(tx, ty, tile - 1, tile - 1);
          g.fill();
        } else {
          g.fillColor = (x + y) % 2 === 0 ? new Color(251, 238, 215, 224) : new Color(245, 228, 195, 224);
          g.rect(tx, ty, tile - 1, tile - 1);
          g.fill();
        }

        const cx = tx + tile / 2;
        const cy = ty + tile / 2;
        if (ch === 'B') {
          g.fillColor = this.gateOpen ? new Color(88, 214, 141, 255) : new Color(245, 176, 65, 255);
          g.roundRect(tx + 5, ty + 5, tile - 10, tile - 10, 8);
          g.fill();
          this.createWorldLabel(cx, cy, m.switchLabel, 13, new Color(61, 43, 31, 255));
        } else if (ch === 'D' && !this.gateOpen) {
          g.fillColor = new Color(52, 73, 94, 255);
          g.roundRect(tx + 4, ty + 4, tile - 8, tile - 8, 6);
          g.fill();
          this.createWorldLabel(cx, cy, '铁门', 14, new Color(255, 255, 255, 255));
        } else if ((ch === 'P' || ch === 'M') && !this.mazeTaken[`${x},${y}`]) {
          g.fillColor = ch === 'M' ? new Color(255, 213, 79, 255) : new Color(186, 104, 200, 255);
          g.circle(cx, cy, 16);
          g.fill();
          this.createWorldLabel(cx, cy, ch === 'M' ? '印' : '派', 15, new Color(255, 255, 255, 255));
        }
      }
    }

    this.spawnMazeSprite(this.ep.culpritKey, startX + (m.goal.x + 0.5) * tile, startY - (m.goal.y + 0.5) * tile, tile * 0.96);
    this.spawnMazeSprite('char_pupu', startX + (this.playerPos.x + 0.5) * tile, startY - (this.playerPos.y + 0.5) * tile, tile * 1.0);

    const dcx = 405;
    const dcy = 20;
    this.createButton('↑', dcx, dcy + 76, 68, 62, new Color(214, 234, 248, 245), () => this.moveMaze(0, -1));
    this.createButton('←', dcx - 76, dcy, 68, 62, new Color(214, 234, 248, 245), () => this.moveMaze(-1, 0));
    this.createButton('↓', dcx, dcy - 76, 68, 62, new Color(214, 234, 248, 245), () => this.moveMaze(0, 1));
    this.createButton('→', dcx + 76, dcy, 68, 62, new Color(214, 234, 248, 245), () => this.moveMaze(1, 0));
    this.createButton('复位迷宫', dcx, dcy - 168, 164, 44, new Color(255, 255, 255, 245), () => {
      this.resetMaze();
      this.showScreen('maze', `迷宫已复位，先踩黄色「${m.switchLabel}」开蓝漆铁门！`);
    });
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
    this.spawnActor(this.ep.culpritKey, 0.74, 0.78, 0.44, { flipX: true, dim: true, phase: 1.8 });

    const score = Math.max(0, 100 - this.hintsUsed * 15 - this.wrongGuesses * 10);
    const tier =
      score >= 95 ? '完美破案 · 黄金呼噜旋风' :
      score >= 70 ? '出色推理 · 经典噗噗一击' :
      score >= 40 ? '勉强命中 · 乌龙小噗噗' :
      '搞笑翻车 · 呼噜大打滑';

    const banner = this.createRoundedBox('WinBanner', 720, 74, new Color(255, 243, 209, 246), new Color(61, 43, 31, 255), 3.5);
    banner.setParent(this.uiLayer!);
    banner.setPosition(0, 192, 0);
    this.createLabel(banner, `${tier}（推理 ${score}/100 · 迷宫 ${this.mazeScore}）`, 22, new Color(61, 43, 31, 255), 680);

    const hasNext = this.epIndex < EPISODES.length - 1;
    if (hasNext) {
      this.createButton(`进入第 ${this.epIndex + 2} 话 ›`, -10, -DESIGN_H / 2 + 100, 220, 52, new Color(88, 214, 141, 255), () => {
        this.startEpisode(this.epIndex + 1);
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
