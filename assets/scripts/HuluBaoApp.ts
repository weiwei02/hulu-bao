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

const { ccclass } = _decorator;

type ScreenId = 'hub' | 'office' | 'story' | 'town_explore' | 'bakery_photo' | 'contradiction' | 'result';

interface DialogueBeat {
  scene: ComicSceneKey;
  speaker: string;
  speakerKey: CharacterSpriteKey;
  partnerKey: CharacterSpriteKey;
  text: string;
}

const INTRO_BEATS: DialogueBeat[] = [
  {
    scene: 'office',
    speaker: '呼噜宝',
    speakerKey: 'char_pupu',
    partnerKey: 'char_brown',
    text: '嗯~呼噜呼噜，今天事务所收到一封飘着紫薯香气的急信！',
  },
  {
    scene: 'office',
    speaker: '小熊布朗',
    speakerKey: 'char_brown',
    partnerKey: 'char_pupu',
    text: '呼噜宝先生！胡萝卜面包屋的招牌紫薯派被偷走了！',
  },
  {
    scene: 'bakery',
    speaker: '面包屋老板',
    speakerKey: 'char_baker',
    partnerKey: 'char_pupu',
    text: '救命啊！一眨眼烤炉上的紫薯派全都不见了！',
  },
  {
    scene: 'bakery',
    speaker: '呼噜宝',
    speakerKey: 'char_pupu',
    partnerKey: 'char_baker',
    text: '交给我吧！先去小镇问问大家，再自己观察面包屋找 3 处异常！',
  },
];

// 开放式无剧透搜证热区：默认不显示任何按钮、标签或光圈！
const BAKERY_CLUES = [
  { id: 'flour', label: '白面粉脚印', rx: 0.22, ry: 0.87, r: 0.11 },
  { id: 'ribbon', label: '蓝丝带', rx: 0.28, ry: 0.56, r: 0.1 },
  { id: 'spoon', label: '紫薯泥木勺', rx: 0.56, ry: 0.51, r: 0.1 },
];

const CONTRA_EVIDENCES = [
  { id: 'toast', label: '烤焦吐司', ok: false, msg: '吐司和偷派的时间对不上哦！再想想现场什么证据最直接？' },
  { id: 'ribbon', label: '蓝丝带', ok: false, msg: '蓝丝带是嫌疑人的记号，但还不能直接反驳“没人碰过台面”！' },
  { id: 'spoon', label: '沾紫薯泥木勺', ok: true, msg: '呼噜！等等！你说没人碰过厨房，这把沾满紫薯泥的木勺怎么解释！' },
];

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
  private coins = 0;
  private dialogueIdx = 0;
  private sideDone: Record<string, boolean> = {};
  private cluesFound: Record<string, boolean> = {};
  private hintClueId: string | null = null;
  private missCount = 0;
  private contraSolved = false;
  private toastText = '加载漫画场景与角色立绘中...';
  private elapsed = 0;

  onLoad() {
    this.buildBaseLayers();
    this.preloadAllAssets();
  }

  update(dt: number) {
    this.elapsed += dt;
    for (const actor of this.actors) {
      if (!actor.node || !actor.node.isValid) continue;
      const breathe = 1 + Math.sin(this.elapsed * 3.1 + actor.phase) * 0.024;
      let bounceY = 0;
      if (actor.bounceLeft > 0) {
        actor.bounceLeft = Math.max(0, actor.bounceLeft - dt);
        bounceY = Math.abs(Math.sin(actor.bounceLeft * 14)) * 18;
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

    // 1. 全幅漫画背景节点（在搜证场景下直接接收开放点击！）
    const bgNode = new Node('ComicBackground');
    bgNode.layer = Layers.Enum.UI_2D;
    bgNode.setParent(this.node);
    const bgTrans = bgNode.addComponent(UITransform);
    bgTrans.setContentSize(DESIGN_W, DESIGN_H);
    this.bgSprite = bgNode.addComponent(Sprite);
    this.bgSprite.sizeMode = Sprite.SizeMode.CUSTOM;
    bgNode.on(Node.EventType.TOUCH_END, (e: EventTouch) => this.onBackgroundTap(e));
    this.bgNode = bgNode;

    // 2. 完整角色立绘层
    this.stageLayer = new Node('StageLayer');
    this.stageLayer.layer = Layers.Enum.UI_2D;
    this.stageLayer.setParent(this.node);
    this.stageLayer.addComponent(UITransform).setContentSize(DESIGN_W, DESIGN_H);

    // 3. UI 交互层
    this.uiLayer = new Node('UILayer');
    this.uiLayer.layer = Layers.Enum.UI_2D;
    this.uiLayer.setParent(this.node);
    this.uiLayer.addComponent(UITransform).setContentSize(DESIGN_W, DESIGN_H);

    // 底部轻提示条（右移避开左下角 FPS 统计）
    const bar = this.createRoundedBox('ToastBar', DESIGN_W - 280, 42, new Color(255, 253, 247, 238), new Color(61, 43, 31, 255), 3);
    bar.setParent(this.node);
    bar.setPosition(110, -DESIGN_H / 2 + 34, 0);
    this.toastLabel = this.createLabel(bar, this.toastText, 19, new Color(61, 43, 31, 255), DESIGN_W - 310);
  }

  private preloadAllAssets() {
    const entries: Array<[string, string]> = [];
    (Object.keys(COMIC_SCENE_PATHS) as ComicSceneKey[]).forEach((k) => entries.push([k, COMIC_SCENE_PATHS[k]]));
    (Object.keys(CHARACTER_SPRITE_PATHS) as CharacterSpriteKey[]).forEach((k) => entries.push([k, CHARACTER_SPRITE_PATHS[k]]));

    let done = 0;
    const total = entries.length;
    for (const [key, path] of entries) {
      resources.load(path, SpriteFrame, (err, sf) => {
        if (!err && sf) {
          this.frames[key] = sf;
        } else {
          console.warn(`[HuluBao] failed to load ${path}:`, err);
        }
        done += 1;
        if (done >= total) {
          this.setToast('呼噜宝侦探事务所就绪！点击场景里的角色打招呼吧！');
          this.showScreen('hub');
        }
      });
    }
  }

  private setToast(text: string) {
    this.toastText = text;
    if (this.toastLabel) this.toastLabel.string = text;
  }

  private onBackgroundTap(e: EventTouch) {
    if (this.screen !== 'bakery_photo' || !this.bgNode) return;
    const trans = this.bgNode.getComponent(UITransform);
    if (!trans) return;
    const uiPos = e.getUILocation();
    const local = trans.convertToNodeSpaceAR(new Vec3(uiPos.x, uiPos.y, 0));
    const rx = (local.x + DESIGN_W / 2) / DESIGN_W;
    const ry = (DESIGN_H / 2 - local.y) / DESIGN_H;

    const hit = BAKERY_CLUES.find((c) => !this.cluesFound[c.id] && Math.hypot(rx - c.rx, ry - c.ry) <= c.r);
    if (hit) {
      this.cluesFound[hit.id] = true;
      if (this.hintClueId === hit.id) this.hintClueId = null;
      this.missCount = 0;
      const cnt = Object.keys(this.cluesFound).length;
      this.setToast(cnt >= 3 ? `发现「${hit.label}」！3 处异常全部集齐，准备当面对质！` : `好眼力！发现异常「${hit.label}」(${cnt}/3)`);
      this.showScreen('bakery_photo');
    } else {
      this.missCount += 1;
      // 播放一圈轻触反馈涟漪（不剧透位置）
      if (this.uiLayer) {
        const ring = new Node('TapRipple');
        ring.layer = Layers.Enum.UI_2D;
        ring.setParent(this.uiLayer);
        ring.setPosition(local.x, local.y, 0);
        const g = ring.addComponent(Graphics);
        g.strokeColor = new Color(255, 255, 255, 190);
        g.lineWidth = 3;
        g.circle(0, 0, 26);
        g.stroke();
        this.scheduleOnce(() => {
          if (ring.isValid) ring.destroy();
        }, 0.28);
      }
      this.setToast(
        this.missCount >= 4
          ? '呼噜呼噜，这里没发现异常。卡住了可以点右上角「提示」哦！'
          : '这里看起来很正常，再仔细观察一下桌面、地板和角落吧！'
      );
    }
  }

  private showScreen(next: ScreenId) {
    this.screen = next;
    this.actors = [];
    this.stageLayer?.removeAllChildren();
    this.uiLayer?.removeAllChildren();

    this.drawTopHud();

    if (next === 'hub') this.renderHub();
    else if (next === 'office') this.renderOffice();
    else if (next === 'story') this.renderStory();
    else if (next === 'town_explore') this.renderTownExplore();
    else if (next === 'bakery_photo') this.renderBakeryPhoto();
    else if (next === 'contradiction') this.renderContradiction();
    else if (next === 'result') this.renderResult();
  }

  private setBackground(scene: ComicSceneKey) {
    if (!this.bgSprite) return;
    const sf = this.frames[scene];
    if (sf) this.bgSprite.spriteFrame = sf;
  }

  private drawTopHud() {
    if (!this.uiLayer) return;
    const topY = DESIGN_H / 2 - 42;
    const foundCnt = Object.keys(this.cluesFound).length;
    const titleMap: Record<ScreenId, string> = {
      hub: '《呼噜宝侦探》第 1 话 · 未来名侦探登场！',
      office: '1/5 · 侦探事务所报到',
      story: '2/5 · 开场漫画剧场',
      town_explore: '3/5 · 小镇自由探索',
      bakery_photo: `4/5 · 面包屋现场搜证（已发现 ${foundCnt}/3）`,
      contradiction: '5/5 ·「呼噜！等等！」当面对质',
      result: '破案结算 · 旋风必杀技谢幕',
    };

    const badge = this.createRoundedBox('TitleBadge', 480, 46, new Color(255, 253, 247, 238), new Color(61, 43, 31, 255), 3);
    badge.setParent(this.uiLayer);
    badge.setPosition(-DESIGN_W / 2 + 266, topY, 0);
    this.createLabel(badge, titleMap[this.screen], 21, new Color(61, 43, 31, 255), 450);

    const coinBox = this.createRoundedBox('CoinBox', 148, 44, new Color(255, 243, 209, 242), new Color(61, 43, 31, 255), 3);
    coinBox.setParent(this.uiLayer);
    coinBox.setPosition(DESIGN_W / 2 - 102, topY, 0);
    this.coinLabel = this.createLabel(coinBox, `金币 ${this.coins}`, 19, new Color(180, 105, 14, 255), 130);

    if (this.screen !== 'hub') {
      this.createButton('‹ 返回大厅', -DESIGN_W / 2 + 96, topY - 54, 132, 38, new Color(255, 255, 255, 245), () => {
        this.showScreen('hub');
      });
    }
  }

  private spawnActor(
    key: CharacterSpriteKey,
    rx: number,
    footRy: number,
    heightRatio: number,
    opts: { flipX?: boolean; phase?: number; alpha?: number; onTap?: () => void } = {}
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
    sg.ellipse(0, 0, targetH * 0.28, Math.max(8, targetH * 0.045));
    sg.fill();
    shadowNode.setPosition(cx, footY + 6, 0);

    const node = new Node(key);
    node.layer = Layers.Enum.UI_2D;
    node.setParent(this.stageLayer);
    node.addComponent(UITransform).setContentSize(orig.width, orig.height);
    const sp = node.addComponent(Sprite);
    sp.spriteFrame = sf;
    if (typeof opts.alpha === 'number') {
      sp.color = new Color(255, 255, 255, Math.round(opts.alpha * 255));
    }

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
      char_pupu: '呼噜宝：嗯~呼噜呼噜，案子有有趣的味道呢！',
      char_brown: '小熊布朗：笔记本准备好啦，随时跟呼噜宝先生出发！',
      char_apprentice: '见习小助手：咔嚓！我也要自己观察找出破绽！',
      char_thief: '怪盗 U：嘻嘻，不给提示你们找得到吗？',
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

    this.createButton('开始第 1 话 ›', -130, -DESIGN_H / 2 + 104, 240, 56, new Color(245, 176, 65, 255), () => {
      this.showScreen('office');
    });
    this.createButton('直达面包屋搜证', 150, -DESIGN_H / 2 + 104, 220, 56, new Color(88, 214, 141, 255), () => {
      this.cluesFound = {};
      this.hintClueId = null;
      this.missCount = 0;
      this.showScreen('bakery_photo');
    });
  }

  private renderOffice() {
    this.setBackground('office');
    STAGE_PLACEMENTS.office.forEach((p, idx) => {
      this.spawnActor(p.key, p.rx, p.footRy, p.heightRatio, {
        flipX: p.flipX,
        phase: idx * 1.1,
        onTap: () => this.setToast(`${p.label}：准备出发去胡萝卜面包屋！`),
      });
    });
    this.createButton('观看开场剧场 ›', 0, -DESIGN_H / 2 + 104, 250, 56, new Color(88, 214, 141, 255), () => {
      this.dialogueIdx = 0;
      this.showScreen('story');
    });
  }

  private renderStory() {
    const beat = INTRO_BEATS[this.dialogueIdx] ?? INTRO_BEATS[0];
    this.setBackground(beat.scene);

    this.spawnActor(beat.speakerKey, 0.25, 0.84, 0.56, { phase: 0, alpha: 1 });
    this.spawnActor(beat.partnerKey, 0.76, 0.84, 0.5, { flipX: true, phase: 1.5, alpha: 0.72 });

    const box = this.createRoundedBox('DlgBox', 1020, 118, new Color(255, 253, 247, 244), new Color(61, 43, 31, 255), 3.5);
    box.setParent(this.uiLayer!);
    box.setPosition(0, -DESIGN_H / 2 + 132, 0);
    this.createLabel(box, `${beat.speaker}：${beat.text}`, 24, new Color(61, 43, 31, 255), 820);

    const isLast = this.dialogueIdx >= INTRO_BEATS.length - 1;
    this.createButton(isLast ? '去小镇探索 ›' : '下一幕 ›', 390, -DESIGN_H / 2 + 132, 180, 50, new Color(88, 214, 141, 255), () => {
      if (isLast) {
        this.sideDone = {};
        this.showScreen('town_explore');
      } else {
        this.dialogueIdx += 1;
        this.showScreen('story');
      }
    });
  }

  private renderTownExplore() {
    this.setBackground('town');
    const tasks: Partial<Record<CharacterSpriteKey, { id: string; coins: number; msg: string }>> = {
      char_baker: { id: 'baker', coins: 20, msg: '面包屋老板：有人戴着蓝色丝带从后门跑啦！+20 金币' },
      char_brown: { id: 'brown', coins: 20, msg: '小熊布朗：我记下可疑人的方向啦！+20 金币' },
      char_police: { id: 'police', coins: 30, msg: '汪汪警官：刚刚看到紫黑披风闪进后巷！+30 金币' },
    };

    STAGE_PLACEMENTS.town_explore.forEach((p, idx) => {
      const task = tasks[p.key];
      this.spawnActor(p.key, p.rx, p.footRy, p.heightRatio, {
        flipX: p.flipX,
        phase: idx * 0.9,
        onTap: () => {
          if (task && !this.sideDone[task.id]) {
            this.sideDone[task.id] = true;
            this.coins += task.coins;
            if (this.coinLabel) this.coinLabel.string = `金币 ${this.coins}`;
            this.setToast(task.msg);
          } else {
            this.setToast(`${p.label}：线索就在胡萝卜面包屋里面，自己去仔细观察吧！`);
          }
        },
      });
    });

    this.createButton('进入面包屋搜证 ›', 420, -DESIGN_H / 2 + 104, 240, 54, new Color(88, 214, 141, 255), () => {
      this.cluesFound = {};
      this.hintClueId = null;
      this.missCount = 0;
      this.showScreen('bakery_photo');
    });
  }

  private renderBakeryPhoto() {
    this.setBackground('bakery');
    this.spawnActor('char_pupu', 0.9, 0.92, 0.36, { phase: 0, flipX: true });

    // 可选「提示」按钮（右上角，只有玩家主动点才给出 1 个模糊范围圈，绝不直接剧透！）
    const remaining = BAKERY_CLUES.filter((c) => !this.cluesFound[c.id]);
    if (remaining.length > 0) {
      this.createButton('提示', DESIGN_W / 2 - 236, DESIGN_H / 2 - 42, 92, 42, new Color(255, 255, 255, 236), () => {
        this.hintClueId = remaining[0].id;
        this.setToast('呼噜宝：看看我标出的虚线圈附近有什么不对劲？');
        this.showScreen('bakery_photo');
      });
    }

    // 仅渲染【已找到】的线索对勾，或玩家主动点击「提示」后才出现的单个范围圈
    for (const c of BAKERY_CLUES) {
      const x = (c.rx - 0.5) * DESIGN_W;
      const y = (0.5 - c.ry) * DESIGN_H;
      if (this.cluesFound[c.id]) {
        const ring = new Node(`Found_${c.id}`);
        ring.layer = Layers.Enum.UI_2D;
        ring.setParent(this.uiLayer!);
        ring.setPosition(x, y, 0);
        const g = ring.addComponent(Graphics);
        g.fillColor = new Color(88, 214, 141, 70);
        g.circle(0, 0, 38);
        g.fill();
        g.strokeColor = new Color(30, 132, 73, 255);
        g.lineWidth = 4;
        g.circle(0, 0, 38);
        g.stroke();

        const tag = this.createRoundedBox(`Tag_${c.id}`, 144, 34, new Color(30, 132, 73, 245), new Color(255, 255, 255, 255), 2);
        tag.setParent(this.uiLayer!);
        tag.setPosition(x, y - 54, 0);
        this.createLabel(tag, `✓ ${c.label}`, 17, new Color(255, 255, 255, 255), 132);
      } else if (this.hintClueId === c.id) {
        const hint = new Node(`Hint_${c.id}`);
        hint.layer = Layers.Enum.UI_2D;
        hint.setParent(this.uiLayer!);
        hint.setPosition(x, y, 0);
        const g = hint.addComponent(Graphics);
        g.strokeColor = new Color(245, 176, 65, 230);
        g.lineWidth = 4;
        g.circle(0, 0, 62);
        g.stroke();
      }
    }

    if (Object.keys(this.cluesFound).length >= 3) {
      this.createButton('3 处全找到！去当面对质 ›', 0, -DESIGN_H / 2 + 104, 290, 54, new Color(245, 176, 65, 255), () => {
        this.contraSolved = false;
        this.showScreen('contradiction');
      });
    } else if (this.missCount === 0 && Object.keys(this.cluesFound).length === 0) {
      this.setToast('开放搜证：自己观察画面，直接点击你觉得可疑的 3 处地方！');
    }
  }

  private renderContradiction() {
    this.setBackground('bakery');
    this.spawnActor('char_pupu', 0.22, 0.82, 0.58, { phase: 0 });
    this.spawnActor('char_baker', 0.78, 0.82, 0.54, { flipX: true, phase: 1.4 });

    const stmt = this.createRoundedBox('Statement', 540, 96, new Color(255, 253, 247, 244), new Color(61, 43, 31, 255), 3);
    stmt.setParent(this.uiLayer!);
    stmt.setPosition(0, 175, 0);
    this.createLabel(stmt, '面包屋老板：「烤完派后，根本没人碰过厨房的台面！」', 22, new Color(61, 43, 31, 255), 490);

    if (this.contraSolved) {
      const burst = this.createRoundedBox('Burst', 290, 68, new Color(255, 82, 82, 255), new Color(61, 43, 31, 255), 4);
      burst.setParent(this.uiLayer!);
      burst.setPosition(0, 34, 0);
      this.createLabel(burst, '呼噜！等等！', 32, new Color(255, 255, 255, 255), 260);
      this.createButton('破案成功！看谢幕 ›', 0, -DESIGN_H / 2 + 186, 260, 52, new Color(245, 176, 65, 255), () => {
        this.coins += 100;
        this.showScreen('result');
      });
    }

    CONTRA_EVIDENCES.forEach((ev, idx) => {
      const x = (idx - 1) * 260;
      const bg = this.contraSolved && ev.ok ? new Color(88, 214, 141, 255) : new Color(255, 255, 255, 245);
      this.createButton(`证物：${ev.label}`, x, -DESIGN_H / 2 + 106, 236, 52, bg, () => {
        this.setToast(ev.msg);
        if (ev.ok && !this.contraSolved) {
          this.contraSolved = true;
          this.showScreen('contradiction');
        }
      });
    });
  }

  private renderResult() {
    this.setBackground('maze');
    this.spawnActor('char_brown', 0.28, 0.82, 0.46, { phase: 0.6 });
    this.spawnActor('char_pupu', 0.5, 0.84, 0.6, { phase: 0 });
    this.spawnActor('char_thief', 0.74, 0.82, 0.46, { flipX: true, alpha: 0.9, phase: 1.8 });

    const banner = this.createRoundedBox('WinBanner', 560, 74, new Color(255, 243, 209, 245), new Color(61, 43, 31, 255), 3.5);
    banner.setParent(this.uiLayer!);
    banner.setPosition(0, 185, 0);
    this.createLabel(banner, `完美破案！黄金呼噜旋风 · 金币 ${this.coins}`, 26, new Color(61, 43, 31, 255), 520);

    this.createButton('再玩一次第 1 话', 0, -DESIGN_H / 2 + 104, 240, 56, new Color(93, 173, 226, 255), () => {
      this.showScreen('hub');
    });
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

  private createLabel(parent: Node, text: string, fontSize: number, color: Color, maxW: number): Label {
    const node = new Node('Label');
    node.layer = Layers.Enum.UI_2D;
    node.setParent(parent);
    node.addComponent(UITransform).setContentSize(maxW, fontSize * 2.2);
    const lbl = node.addComponent(Label);
    lbl.string = text;
    lbl.fontSize = fontSize;
    lbl.lineHeight = fontSize * 1.35;
    lbl.color = color;
    lbl.horizontalAlign = Label.HorizontalAlign.CENTER;
    lbl.verticalAlign = Label.VerticalAlign.CENTER;
    lbl.overflow = Label.Overflow.SHRINK;
    return lbl;
  }

  private createButton(text: string, x: number, y: number, w: number, h: number, bg: Color, onClick: () => void): Node {
    const btn = this.createRoundedBox(`Btn_${text}`, w, h, bg, new Color(61, 43, 31, 255), 3);
    btn.setParent(this.uiLayer!);
    btn.setPosition(x, y, 0);
    this.createLabel(btn, text, 20, new Color(61, 43, 31, 255), w - 18);
    btn.on(Node.EventType.TOUCH_END, () => onClick());
    return btn;
  }
}
