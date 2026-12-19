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
  MAZE_GRID,
  MAZE_W,
  MAZE_H,
  MAZE_START,
  MAZE_GOAL,
  MAZE_SWITCH,
  MAZE_GATE,
} from './core/ComicAssets';

const { ccclass } = _decorator;

type ScreenId =
  | 'hub'
  | 'office'
  | 'story'
  | 'town_explore'
  | 'bakery_photo'
  | 'contradiction'
  | 'suspect_lineup'
  | 'maze'
  | 'result';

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
    text: '嗯~呼噜呼噜，事务所收到一封飘着紫薯香气的急信！',
  },
  {
    scene: 'office',
    speaker: '小熊布朗',
    speakerKey: 'char_brown',
    partnerKey: 'char_pupu',
    text: '呼噜宝先生！胡萝卜面包屋的招牌紫薯派全被偷走了！',
  },
  {
    scene: 'bakery',
    speaker: '面包屋老板',
    speakerKey: 'char_baker',
    partnerKey: 'char_pupu',
    text: '我只转身拿了下托盘，烤炉旁就乱成一团了！',
  },
  {
    scene: 'bakery',
    speaker: '呼噜宝',
    speakerKey: 'char_pupu',
    partnerKey: 'char_baker',
    text: '先去小镇走访 3 位街坊，再回面包屋自己找 3 处异常！',
  },
];

// 开放式无剧透搜证热区：默认绝不显示任何按钮、标签或光圈
const BAKERY_CLUES = [
  { id: 'flour', label: '白面粉脚印', rx: 0.22, ry: 0.87, r: 0.11 },
  { id: 'ribbon', label: '蓝丝带', rx: 0.28, ry: 0.56, r: 0.1 },
  { id: 'spoon', label: '紫薯泥木勺', rx: 0.56, ry: 0.51, r: 0.1 },
];

interface ContraRound {
  witnessName: string;
  witnessKey: CharacterSpriteKey;
  statement: string;
  evidences: Array<{ id: string; label: string; ok: boolean; msg: string }>;
}

// 两轮递进式当面对质，不会点 1 次就草率破案！
const CONTRA_ROUNDS: ContraRound[] = [
  {
    witnessName: '面包屋老板',
    witnessKey: 'char_baker',
    statement: '「烤完紫薯派后，根本没人碰过厨房的台面！」',
    evidences: [
      { id: 'toast', label: '烤焦吐司', ok: false, msg: '烤焦吐司和偷派的时间对不上哦，再想想！' },
      { id: 'ribbon', label: '蓝丝带', ok: false, msg: '蓝丝带掉落在一旁，不能直接反驳“没碰过台面”！' },
      { id: 'spoon', label: '紫薯泥木勺', ok: true, msg: '呼噜！等等！台面正中沾满紫薯泥的木勺就是铁证！' },
    ],
  },
  {
    witnessName: '怪盗 U',
    witnessKey: 'char_thief',
    statement: '「嘻嘻，我一直在屋顶吹风，脚底干干净净没进过屋！」',
    evidences: [
      { id: 'spoon', label: '紫薯泥木勺', ok: false, msg: '木勺证明有人碰过派，但哪个证物能证明他“踩过地板”？' },
      { id: 'flour', label: '白面粉脚印', ok: true, msg: '呼噜！等等！从面粉袋一路逃出去的脚印戳穿你的谎言！' },
      { id: 'ribbon', label: '蓝丝带', ok: false, msg: '蓝丝带只能说明戴过配饰，再找能证明进屋走动的证物！' },
    ],
  },
];

const SUSPECTS: Array<{ key: CharacterSpriteKey; name: string; trait: string; isThief: boolean }> = [
  { key: 'char_baker', name: '面包屋老板', trait: '厨师帽 · 紫薯派主人', isThief: false },
  { key: 'char_police', name: '汪汪警官', trait: '警徽帽 · 巡逻目击者', isThief: false },
  { key: 'char_thief', name: '怪盗 U', trait: '紫黑披风 · 沾面粉鞋印', isThief: true },
  { key: 'char_brown', name: '小熊布朗', trait: '格纹报童帽 · 侦探助手', isThief: false },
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
  private hintsUsed = 0;
  private missCount = 0;
  private wrongGuesses = 0;

  private contraRound = 0;
  private contraSolved = false;
  private suspectPicked: string | null = null;

  // 11×9 实景迷宫状态
  private playerPos = { x: MAZE_START.x, y: MAZE_START.y };
  private gateOpen = false;
  private mazeTaken: Record<string, boolean> = {};
  private mazeScore = 0;
  private mazeSteps = 0;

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
    this.toastLabel = this.createLabel(bar, this.toastText, 18, new Color(61, 43, 31, 255), 900);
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
    switch (screen) {
      case 'hub':
        return '点击角色打招呼，或点「开始第 1 话」体验完整破案流程！';
      case 'office':
        return '呼噜宝与小熊布朗在事务所接到急信，准备出发！';
      case 'story':
        return `开场剧场 ${this.dialogueIdx + 1}/${INTRO_BEATS.length}：点击对话框或「下一幕」继续`;
      case 'town_explore':
        return `小镇走访 (${Object.keys(this.sideDone).length}/3)：点击面包屋老板、小熊布朗和汪汪警官了解情况`;
      case 'bakery_photo':
        return `开放搜证 (${Object.keys(this.cluesFound).length}/3)：自己观察画面，直接点击可疑处！`;
      case 'contradiction':
        return `当面对质 第 ${this.contraRound + 1}/2 轮：听清证言，选出最直接的反驳证物！`;
      case 'suspect_lineup':
        return '根据收集到的证物与证言，点选真正的嫌疑人！';
      case 'maze':
        return this.gateOpen
          ? '蓝漆铁门已开启！快追上右上/右下的怪盗 U！'
          : '11×9 迷宫追捕：先踩「挖机B」打开蓝漆铁门，再抓住怪盗 U！';
      case 'result':
        return '破案成功！可点「再玩一次」重新体验完整 7 步推理！';
    }
  }

  private showScreen(next: ScreenId, customToast?: string) {
    this.screen = next;
    this.actors = [];
    this.stageLayer?.removeAllChildren();
    this.uiLayer?.removeAllChildren();

    // 关键修复：每次切屏必须刷新底部提示，绝不残留上一幕的台词！
    this.setToast(customToast ?? this.defaultToastFor(next));
    this.drawTopHud();

    if (next === 'hub') this.renderHub();
    else if (next === 'office') this.renderOffice();
    else if (next === 'story') this.renderStory();
    else if (next === 'town_explore') this.renderTownExplore();
    else if (next === 'bakery_photo') this.renderBakeryPhoto();
    else if (next === 'contradiction') this.renderContradiction();
    else if (next === 'suspect_lineup') this.renderSuspectLineup();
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

    const hit = BAKERY_CLUES.find((c) => !this.cluesFound[c.id] && Math.hypot(rx - c.rx, ry - c.ry) <= c.r);
    if (hit) {
      this.cluesFound[hit.id] = true;
      if (this.hintClueId === hit.id) this.hintClueId = null;
      this.missCount = 0;
      const cnt = Object.keys(this.cluesFound).length;
      this.showScreen(
        'bakery_photo',
        cnt >= 3 ? `发现「${hit.label}」！3 处异常全部集齐，进入当面对质！` : `好眼力！发现异常「${hit.label}」(${cnt}/3)`
      );
    } else {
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
    const foundCnt = Object.keys(this.cluesFound).length;
    const titleMap: Record<ScreenId, string> = {
      hub: '《呼噜宝侦探》第 1 话 · 未来名侦探登场！',
      office: '1/7 · 侦探事务所接案',
      story: `2/7 · 开场漫画剧场 (${this.dialogueIdx + 1}/${INTRO_BEATS.length})`,
      town_explore: `3/7 · 小镇走访 (${Object.keys(this.sideDone).length}/3)`,
      bakery_photo: `4/7 · 面包屋开放搜证 (${foundCnt}/3)`,
      contradiction: `5/7 · 当面对质 (${this.contraRound + 1}/2 轮)`,
      suspect_lineup: '6/7 · 指认真正的嫌疑人',
      maze: `7/7 · 11×9 机关迷宫追捕 (分 ${this.mazeScore})`,
      result: '破案结算 · 旋风必杀技谢幕',
    };

    const badge = this.createRoundedBox('TitleBadge', 480, 44, new Color(255, 253, 247, 242), new Color(61, 43, 31, 255), 3);
    badge.setParent(this.uiLayer);
    badge.setPosition(-DESIGN_W / 2 + 266, topY, 0);
    this.createLabel(badge, titleMap[this.screen], 20, new Color(61, 43, 31, 255), 450);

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

  /**
   * 关键修复：非说话角色用不透明暗化 tint（RGB 200,196,192），绝不用 alpha 半透明导致书架穿透角色头！
   */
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
      char_pupu: '呼噜宝：嗯~呼噜呼噜，案子有有趣的味道呢！',
      char_brown: '小熊布朗：笔记本准备好啦，随时跟呼噜宝先生出发！',
      char_apprentice: '见习小助手：咔嚓！我也要自己观察找出破绽！',
      char_thief: '怪盗 U：嘻嘻，不给提示你们抓得到我吗？',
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

    this.createButton('开始第 1 话 ›', -130, -DESIGN_H / 2 + 100, 236, 54, new Color(245, 176, 65, 255), () => {
      this.resetEpisode();
      this.showScreen('office');
    });
    this.createButton('直接玩 11×9 迷宫', 148, -DESIGN_H / 2 + 100, 224, 54, new Color(88, 214, 141, 255), () => {
      this.resetMaze();
      this.showScreen('maze');
    });
  }

  private resetEpisode() {
    this.dialogueIdx = 0;
    this.sideDone = {};
    this.cluesFound = {};
    this.hintClueId = null;
    this.hintsUsed = 0;
    this.missCount = 0;
    this.wrongGuesses = 0;
    this.contraRound = 0;
    this.contraSolved = false;
    this.suspectPicked = null;
    this.resetMaze();
  }

  private resetMaze() {
    this.playerPos = { x: MAZE_START.x, y: MAZE_START.y };
    this.gateOpen = false;
    this.mazeTaken = {};
    this.mazeScore = 0;
    this.mazeSteps = 0;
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
    this.createButton('进入开场剧场 ›', 110, -DESIGN_H / 2 + 100, 240, 52, new Color(88, 214, 141, 255), () => {
      this.dialogueIdx = 0;
      this.showScreen('story');
    });
  }

  private advanceStory() {
    if (this.dialogueIdx < INTRO_BEATS.length - 1) {
      this.dialogueIdx += 1;
      this.showScreen('story');
    } else {
      this.showScreen('town_explore');
    }
  }

  private renderStory() {
    const beat = INTRO_BEATS[this.dialogueIdx] ?? INTRO_BEATS[0];
    this.setBackground(beat.scene);

    // 关键修复：说话者高亮，听话者仅压暗不透明，书架绝不会透穿小熊布朗的脸！
    this.spawnActor(beat.speakerKey, 0.25, 0.78, 0.52, { phase: 0, dim: false });
    this.spawnActor(beat.partnerKey, 0.76, 0.78, 0.48, { flipX: true, phase: 1.5, dim: true });

    // 关键修复：对话框严格左右分栏，零遮挡！
    // 盒体 x=130, w=940 -> 左沿 -340, 右沿 +600
    // 文字区左对齐：centerX = +28, w = 660 -> [-302, +358]
    // 按钮区：centerX = +488, w = 176 -> [+400, +576]（中间留 42px 安全间距！）
    const box = this.createRoundedBox('DlgBox', 940, 106, new Color(255, 253, 247, 246), new Color(61, 43, 31, 255), 3.5);
    box.setParent(this.uiLayer!);
    box.setPosition(130, -DESIGN_H / 2 + 124, 0);
    box.on(Node.EventType.TOUCH_END, () => this.advanceStory());

    const speakerLbl = this.createLabel(box, beat.speaker, 20, new Color(185, 119, 14, 255), 660, Label.HorizontalAlign.LEFT);
    speakerLbl.node.setPosition(-102, 26, 0);

    const textLbl = this.createLabel(box, beat.text, 22, new Color(61, 43, 31, 255), 660, Label.HorizontalAlign.LEFT);
    textLbl.node.setPosition(-102, -16, 0);

    const isLast = this.dialogueIdx >= INTRO_BEATS.length - 1;
    this.createButton(
      isLast ? '去小镇走访 ›' : '下一幕 ›',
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
    const tasks: Partial<Record<CharacterSpriteKey, { id: string; coins: number; msg: string }>> = {
      char_baker: { id: 'baker', coins: 20, msg: '面包屋老板：有个戴蓝丝带的人从后门溜走了！+20 金币' },
      char_brown: { id: 'brown', coins: 20, msg: '小熊布朗：我记下可疑人的逃跑方向了！+20 金币' },
      char_police: { id: 'police', coins: 30, msg: '汪汪警官：刚才看到紫黑披风闪进地下室！+30 金币' },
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
            this.showScreen('town_explore', task.msg);
          } else {
            this.setToast(`${p.label}：证据就在胡萝卜面包屋里，快去自己观察！`);
          }
        },
      });
    });

    this.createButton('进入面包屋搜证 ›', 450, -DESIGN_H / 2 + 100, 240, 52, new Color(88, 214, 141, 255), () => {
      this.cluesFound = {};
      this.hintClueId = null;
      this.missCount = 0;
      this.showScreen('bakery_photo');
    });
  }

  private renderBakeryPhoto() {
    this.setBackground('bakery');
    this.spawnActor('char_pupu', 0.9, 0.88, 0.34, { phase: 0, flipX: true });

    const remaining = BAKERY_CLUES.filter((c) => !this.cluesFound[c.id]);
    if (remaining.length > 0) {
      this.createButton('提示', DESIGN_W / 2 - 236, DESIGN_H / 2 - 40, 92, 40, new Color(255, 255, 255, 240), () => {
        this.hintsUsed += 1;
        this.hintClueId = remaining[0].id;
        this.showScreen('bakery_photo', '呼噜宝：看看我标的圆圈附近有什么不对劲？');
      });
    }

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
        g.circle(0, 0, 36);
        g.fill();
        g.strokeColor = new Color(30, 132, 73, 255);
        g.lineWidth = 4;
        g.circle(0, 0, 36);
        g.stroke();

        const tag = this.createRoundedBox(`Tag_${c.id}`, 144, 32, new Color(30, 132, 73, 245), new Color(255, 255, 255, 255), 2);
        tag.setParent(this.uiLayer!);
        tag.setPosition(x, y - 50, 0);
        this.createLabel(tag, `✓ ${c.label}`, 16, new Color(255, 255, 255, 255), 132);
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

    if (Object.keys(this.cluesFound).length >= 3) {
      this.createButton('3 处集齐！进入当面对质 ›', 110, -DESIGN_H / 2 + 100, 290, 52, new Color(245, 176, 65, 255), () => {
        this.contraRound = 0;
        this.contraSolved = false;
        this.showScreen('contradiction');
      });
    }
  }

  private renderContradiction() {
    this.setBackground('bakery');
    const round = CONTRA_ROUNDS[this.contraRound] ?? CONTRA_ROUNDS[0];
    this.spawnActor('char_pupu', 0.2, 0.78, 0.5, { phase: 0 });
    this.spawnActor(round.witnessKey, 0.8, 0.78, 0.46, { flipX: true, phase: 1.4 });

    const stmt = this.createRoundedBox('Statement', 560, 92, new Color(255, 253, 247, 246), new Color(61, 43, 31, 255), 3);
    stmt.setParent(this.uiLayer!);
    stmt.setPosition(0, 178, 0);
    this.createLabel(stmt, `${round.witnessName}：${round.statement}`, 21, new Color(61, 43, 31, 255), 516);

    if (this.contraSolved) {
      const burst = this.createRoundedBox('Burst', 280, 64, new Color(255, 82, 82, 255), new Color(61, 43, 31, 255), 4);
      burst.setParent(this.uiLayer!);
      burst.setPosition(0, 52, 0);
      this.createLabel(burst, '呼噜！等等！', 30, new Color(255, 255, 255, 255), 250);

      const isLast = this.contraRound >= CONTRA_ROUNDS.length - 1;
      this.createButton(
        isLast ? '去指认真正的嫌疑人 ›' : '继续第 2 轮质问 ›',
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
            this.showScreen('suspect_lineup');
          }
        }
      );
    }

    // 证物按钮右移避开左下角 FPS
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

  private renderSuspectLineup() {
    this.setBackground('office');
    const title = this.createRoundedBox('LineupTitle', 620, 54, new Color(255, 253, 247, 244), new Color(61, 43, 31, 255), 3);
    title.setParent(this.uiLayer!);
    title.setPosition(0, 195, 0);
    this.createLabel(title, '根据证物「紫薯泥木勺 + 白面粉脚印」，谁偷走了派？', 21, new Color(61, 43, 31, 255), 580);

    SUSPECTS.forEach((s, idx) => {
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
        picked ? (s.isThief ? new Color(88, 214, 141, 255) : new Color(245, 183, 177, 255)) : new Color(255, 255, 255, 246),
        () => this.onPickSuspect(s)
      );
    });
  }

  private onPickSuspect(s: { key: CharacterSpriteKey; name: string; trait: string; isThief: boolean }) {
    this.suspectPicked = s.key;
    if (s.isThief) {
      this.coins += 50;
      this.resetMaze();
      this.showScreen('maze', '锁定真凶怪盗 U！快进 11×9 迷宫追捕他！');
    } else {
      this.wrongGuesses += 1;
      this.showScreen('suspect_lineup', `${s.name}（${s.trait}）不是真凶，再想想刚对质过谁！`);
    }
  }

  private moveMaze(dx: number, dy: number) {
    const nx = this.playerPos.x + dx;
    const ny = this.playerPos.y + dy;
    if (nx < 0 || ny < 0 || nx >= MAZE_W || ny >= MAZE_H) return;
    if (MAZE_GRID[ny][nx] === '#') {
      this.setToast('哎呀，撞到砖墙啦！');
      return;
    }
    if (nx === MAZE_GATE.x && ny === MAZE_GATE.y && !this.gateOpen) {
      this.setToast('蓝漆铁门还锁着！先去踩黄色「挖机B」打开它！');
      return;
    }

    this.playerPos = { x: nx, y: ny };
    this.mazeSteps += 1;

    if (nx === MAZE_SWITCH.x && ny === MAZE_SWITCH.y && !this.gateOpen) {
      this.gateOpen = true;
      this.mazeScore += 500;
      this.showScreen('maze', '轰隆隆！挖掘机 B 已打开蓝漆铁门！快去抓怪盗 U！');
      return;
    }

    const cell = MAZE_GRID[ny][nx];
    const key = `${nx},${ny}`;
    if ((cell === 'P' || cell === 'M') && !this.mazeTaken[key]) {
      this.mazeTaken[key] = true;
      const pts = cell === 'M' ? 600 : 300;
      this.mazeScore += pts;
      this.coins += cell === 'M' ? 30 : 15;
      this.showScreen('maze', cell === 'M' ? `找到呼噜印记！+${pts} 分` : `捡到紫薯派！+${pts} 分`);
      return;
    }

    if (nx === MAZE_GOAL.x && ny === MAZE_GOAL.y) {
      this.coins += 100;
      this.showScreen('result', '成功在出口截住怪盗 U！准备释放必杀技！');
      return;
    }

    this.showScreen('maze');
  }

  private renderMaze() {
    this.setBackground('maze');
    const tile = 54;
    const gridW = tile * MAZE_W;
    const gridH = tile * MAZE_H;
    const startX = -gridW / 2 - 90;
    const startY = gridH / 2 - 14;

    const gNode = new Node('MazeBoard');
    gNode.layer = Layers.Enum.UI_2D;
    gNode.setParent(this.uiLayer!);
    const g = gNode.addComponent(Graphics);

    for (let y = 0; y < MAZE_H; y++) {
      for (let x = 0; x < MAZE_W; x++) {
        const ch = MAZE_GRID[y][x];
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
          this.createWorldLabel(cx, cy, '挖机B', 13, new Color(61, 43, 31, 255));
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

    // 真实呼噜宝 & 怪盗 U 小精灵在迷宫格子中追逐！
    this.spawnMazeSprite('char_thief', startX + (MAZE_GOAL.x + 0.5) * tile, startY - (MAZE_GOAL.y + 0.5) * tile, tile * 0.96);
    this.spawnMazeSprite('char_pupu', startX + (this.playerPos.x + 0.5) * tile, startY - (this.playerPos.y + 0.5) * tile, tile * 1.0);

    // 右侧方向键面板（完全不遮挡迷宫或文字）
    const dcx = 405;
    const dcy = 20;
    this.createButton('↑', dcx, dcy + 76, 68, 62, new Color(214, 234, 248, 245), () => this.moveMaze(0, -1));
    this.createButton('←', dcx - 76, dcy, 68, 62, new Color(214, 234, 248, 245), () => this.moveMaze(-1, 0));
    this.createButton('↓', dcx, dcy - 76, 68, 62, new Color(214, 234, 248, 245), () => this.moveMaze(0, 1));
    this.createButton('→', dcx + 76, dcy, 68, 62, new Color(214, 234, 248, 245), () => this.moveMaze(1, 0));
    this.createButton('复位迷宫', dcx, dcy - 168, 164, 44, new Color(255, 255, 255, 245), () => {
      this.resetMaze();
      this.showScreen('maze', '迷宫已复位，先踩黄色「挖机B」开蓝漆铁门！');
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
    this.spawnActor('char_thief', 0.74, 0.78, 0.44, { flipX: true, dim: true, phase: 1.8 });

    const score = Math.max(0, 100 - this.hintsUsed * 15 - this.wrongGuesses * 10);
    const tier =
      score >= 95 ? '完美破案 · 黄金呼噜旋风' :
      score >= 70 ? '出色推理 · 经典噗噗一击' :
      score >= 40 ? '勉强命中 · 乌龙小噗噗' :
      '搞笑翻车 · 呼噜大打滑';

    const banner = this.createRoundedBox('WinBanner', 680, 74, new Color(255, 243, 209, 246), new Color(61, 43, 31, 255), 3.5);
    banner.setParent(this.uiLayer!);
    banner.setPosition(0, 192, 0);
    this.createLabel(banner, `${tier}（推理 ${score}/100 · 迷宫 ${this.mazeScore}）`, 23, new Color(61, 43, 31, 255), 640);

    this.createButton('再玩一次完整第 1 话', 110, -DESIGN_H / 2 + 100, 260, 52, new Color(93, 173, 226, 255), () => {
      this.resetEpisode();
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
