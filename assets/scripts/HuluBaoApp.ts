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
import { BONUS_EPISODES } from './core/BonusEpisodes';
import { GameEngine, ScreenId } from './core/GameEngine';
import {
  ECONOMY_RULES,
  DETECTIVE_RANKS,
  SHOP_CATEGORIES,
  SHOP_ITEMS,
  getMagnifierStyle,
  ShopCategory,
} from './core/EconomyConfig';
import { PUZZLE_CATALOG, PUZZLE_CATEGORIES, PuzzleCategory } from './core/PuzzleCatalog';
import { renderPuzzleUI, PuzzleLiveRefs } from './PuzzleRenderer';
import {
  SUPPORTING_VECTOR_KEYS,
  buildSupportingVectorCharacter,
  mountSupportingVectorPortrait,
  CHAR_BASE_H,
} from './vector/VectorCharacter';
import { resolveSceneTheme, createThemeTintLayer, CoreBackdropKey } from './vector/SceneThemeComposer';
import { buildVectorProp, resolveVectorPropFromLabel } from './vector/VectorPropKit';
import {
  remoteAssets,
  resolveCanonicalCharKey,
  resolveEpisodeRemoteScenePath,
  resolveNpcRemotePath,
  resolveStoryScenePath,
  resolveExploreScenePath,
  resolveContraScenePath,
  resolveMazeScenePath,
  UI_SCENE_REMOTE_PATHS,
} from './core/RemoteAssetManager';
import { gameAudio, VoiceRole } from './core/AudioManager';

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
  private themeTintNode: Node | null = null;
  private stageLayer: Node | null = null;
  private uiLayer: Node | null = null;
  private toastLabel: Label | null = null;
  private coinLabel: Label | null = null;
  private scoreLabel: Label | null = null;
  private rankLabel: Label | null = null;

  private frames: Partial<Record<string, SpriteFrame>> = {};
  private actors: AnimatedActor[] = [];
  private engine = new GameEngine();
  private elapsed = 0;
  private currentSceneKey: ComicSceneKey = 'town';
  private bgRemotePath: string | null = null;
  private bgRemoteStatus: 'local' | 'loading' | 'loaded' | 'failed' = 'local';
  private devInfoLabel: Label | null = null;
  private puzzleRefs: PuzzleLiveRefs | null = null;
  // Developer Reading & Visual QA Mode (MUST be false for production / WeChat Mini Game release builds; see AGENTS.md)
  private readonly DEV_READING_ENABLED = false;
  private devReadingMode = false;
  private devShowHitboxDebug = true;
  private magnifierActive = false;
  private magnifierRx = 0.5;
  private magnifierRy = 0.72;
  private magnifierLoupeNode: Node | null = null;
  private magnifierZoomSlot: Node | null = null;
  private magnifierNearestId: string | null = null;
  private magnifierDragging = false;
  private magnifierMovedDist = 0;
  private pendingAccuseExplain: string | null = null;
  private shopOpen = false;
  private shopCategory: ShopCategory = 'magnifier';
  private archiveOpen = false;
  private episodesViewMode: 'main' | 'bonus' = 'main';
  private bonusPage = 0;

  onLoad() {
    this.buildBaseLayers();
    gameAudio.attach(this.node);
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
    const charKeys = Object.keys(CHARACTER_SPRITE_PATHS) as CharacterSpriteKey[];
    charKeys.forEach((k) => entries.push([k, CHARACTER_SPRITE_PATHS[k]]));

    let done = 0;
    const total = entries.length;
    for (const [key, path] of entries) {
      resources.load(path, SpriteFrame, (err: Error | null, sf: SpriteFrame | null) => {
        if (!err && sf) this.frames[key] = sf;
        else console.warn(`[HuluBao] failed to load ${path}:`, err);
        done += 1;
        if (done >= total) {
          this.showScreen('hub');
          this.overrideMainCastFromCosIfEnabled(charKeys);
        }
      });
    }
  }

  /**
   * When local `cos.config.local.ts` sets `characterSource: 'cos'` or overrides specific
   * characters via `characterSources`, fetch those custom sprites from COS on demand and
   * swap them in place. Built-in open-source sprites remain loaded as instant offline fallback.
   */
  private overrideMainCastFromCosIfEnabled(charKeys: CharacterSpriteKey[]) {
    const remoteKeys = charKeys.filter((k) => remoteAssets.shouldUseRemoteCharacter(k));
    if (remoteKeys.length === 0) return;
    let updated = false;
    let pending = remoteKeys.length;
    for (const key of remoteKeys) {
      remoteAssets.loadCustomMainCastSprite(key).then((sf) => {
        if (remoteAssets.isUsableFrame(sf)) {
          this.frames[key] = sf;
          updated = true;
        }
        pending -= 1;
        if (pending === 0 && updated && this.node?.isValid) {
          this.renderCurrentScreen();
        }
      });
    }
  }

  private syncToastAndCoins() {
    if (this.toastLabel) this.toastLabel.string = this.engine.toastText;
    if (this.coinLabel) this.coinLabel.string = `🪙 ${this.engine.coins} 币`;
    if (this.scoreLabel) {
      const hearts = this.engine.getHeartsLeft();
      const stars = this.engine.getEstimatedStars();
      const starStr = '★'.repeat(stars) + '☆'.repeat(3 - stars);
      this.scoreLabel.string = `♥ ${hearts}/4  ${starStr}`;
    }
    if (this.rankLabel) {
      const r = this.engine.getCurrentRank();
      this.rankLabel.string = `${r.badge} ${r.title} · ${this.engine.totalStars}★`;
    }
  }

  private showScreen(next: ScreenId, customToast?: string) {
    this.shopOpen = false;
    this.archiveOpen = false;
    this.engine.goTo(next, customToast);
    this.renderCurrentScreen();
  }

  private renderCurrentScreen() {
    this.actors = [];
    this.puzzleRefs = null;
    remoteAssets.clearPinned();
    this.stageLayer?.destroyAllChildren();
    this.uiLayer?.destroyAllChildren();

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
    if (this.archiveOpen) {
      this.renderArchiveModal();
    }
    if (this.shopOpen) {
      this.renderShopModal();
    }
    if (this.DEV_READING_ENABLED && this.devReadingMode) {
      this.renderDevReadingOverlay();
    }
  }

  private onBackgroundTap(e: EventTouch) {
    if (this.engine.screen !== 'bakery_photo' || this.engine.notebookOpen || this.engine.inspectedClueId || !this.bgNode) return;
    const trans = this.bgNode.getComponent(UITransform);
    if (!trans) return;
    const uiPos = e.getUILocation();
    const local = trans.convertToNodeSpaceAR(new Vec3(uiPos.x, uiPos.y, 0));
    const rx = (local.x + DESIGN_W / 2) / DESIGN_W;
    const ry = (DESIGN_H / 2 - local.y) / DESIGN_H;

    const res = this.engine.tapInvestigation(rx, ry);
    if (res.status === 'found' || res.status === 'distractor' || (res.status === 'already_found' && this.engine.isNeutralInvestigation)) {
      if (res.status === 'found' || res.status === 'distractor') {
        // Neutral SFX & detective voice: zero spoiler between true clue and distractor
        gameAudio.playSfx('clue_found');
        if (res.clueId) {
          const cl = this.engine.ep.clues.find((x) => x.id === res.clueId);
          gameAudio.playVoice(this.clueVoiceId(this.engine.ep.id, res.clueId), {
            fallbackText: cl ? `发现${cl.label}：${cl.note}` : undefined,
            role: 'pupu',
            sharedFallbackKey: 'pupu_clue_found',
          });
        }
      } else {
        gameAudio.playSfx('popup');
      }
      this.renderCurrentScreen();
    } else if (res.status === 'already_found') {
      gameAudio.playSfx('tap');
      this.syncToastAndCoins();
    } else {
      gameAudio.playSfx('wrong');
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

  private formatDevSceneInfo(): string {
    const epTag = `EP${String(this.engine.ep.id).padStart(2, '0')}`;
    if (!this.bgRemotePath) {
      return `${epTag} · 本地:${this.engine.ep.investigateScene}`;
    }
    const file = this.bgRemotePath.replace(/^scenes\//, '').replace(/\.jpg$/i, '');
    const mark = this.bgRemoteStatus === 'loaded' ? '✓' : this.bgRemoteStatus === 'failed' ? '✗' : '…';
    return `${epTag} · ${file}${mark}`;
  }

  private refreshDevInfoLabel() {
    if (this.devInfoLabel && this.devInfoLabel.isValid) {
      this.devInfoLabel.string = this.formatDevSceneInfo();
      this.devInfoLabel.color =
        this.bgRemoteStatus === 'loaded'
          ? new Color(130, 238, 170, 255)
          : this.bgRemoteStatus === 'failed'
            ? new Color(255, 138, 128, 255)
            : new Color(255, 232, 162, 255);
    }
  }

  private setBackground(scene: ComicSceneKey) {
    this.currentSceneKey = scene;
    if (!this.bgSprite) return;
    if (this.themeTintNode && this.themeTintNode.isValid) {
      this.themeTintNode.destroy();
      this.themeTintNode = null;
    }

    const s = this.engine.screen;
    const ep = this.engine.ep;
    const isEpScene =
      s === 'office' ||
      s === 'story' ||
      s === 'town_explore' ||
      s === 'bakery_photo' ||
      s === 'contradiction';
    let remotePath: string | null = null;
    if (s === 'episodes') {
      remotePath = UI_SCENE_REMOTE_PATHS.episodes;
    } else if (s === 'playground') {
      remotePath = UI_SCENE_REMOTE_PATHS.playground;
    } else if (s === 'deduction') {
      remotePath = UI_SCENE_REMOTE_PATHS.deduction;
    } else if (s === 'suspect_lineup') {
      remotePath = UI_SCENE_REMOTE_PATHS.suspect_lineup;
    } else if (s === 'result') {
      remotePath = this.engine.outcome === 'win' ? UI_SCENE_REMOTE_PATHS.result_win : UI_SCENE_REMOTE_PATHS.result_fail;
    } else if (s === 'office') {
      remotePath = ep.season >= 5 ? UI_SCENE_REMOTE_PATHS.office_night : UI_SCENE_REMOTE_PATHS.office_day;
    } else if (s === 'story') {
      remotePath = resolveStoryScenePath(ep.season, ep.location);
    } else if (s === 'town_explore') {
      remotePath = resolveExploreScenePath(ep.season, ep.location);
    } else if (s === 'contradiction') {
      remotePath = resolveContraScenePath(ep.season);
    } else if (s === 'maze') {
      remotePath = resolveMazeScenePath(ep.season, ep.location, this.engine.activePuzzle?.meta.category);
    } else if (isEpScene) {
      remotePath = resolveEpisodeRemoteScenePath(ep.id, ep.location, scene);
    }
    this.bgRemotePath = remotePath;

    if (remotePath) {
      remoteAssets.pin(remotePath);
      const cachedRemote = remoteAssets.getCached(remotePath);
      if (remoteAssets.isUsableFrame(cachedRemote)) {
        this.bgSprite.spriteFrame = cachedRemote;
        this.bgRemoteStatus = 'loaded';
        this.refreshDevInfoLabel();
        return;
      }

      const sf = this.frames[scene];
      if (sf) this.bgSprite.spriteFrame = sf;
      this.bgRemoteStatus = 'loading';
      this.refreshDevInfoLabel();

      const reqEpId = this.engine.ep.id;
      const reqScreen = s;
      const reqScene = scene;
      remoteAssets.loadSpriteFrame(remotePath, '.jpg').then((remoteSf) => {
        if (!this.bgSprite || !this.bgSprite.isValid) return;
        if (this.engine.ep.id !== reqEpId || this.engine.screen !== reqScreen || this.currentSceneKey !== reqScene) return;
        if (remoteAssets.isUsableFrame(remoteSf)) {
          remoteAssets.pin(remotePath);
          this.bgSprite.spriteFrame = remoteSf;
          this.bgRemoteStatus = 'loaded';
          if (this.themeTintNode && this.themeTintNode.isValid) {
            this.themeTintNode.destroy();
            this.themeTintNode = null;
          }
        } else {
          this.bgRemoteStatus = 'failed';
        }
        this.refreshDevInfoLabel();
      });
    } else {
      const sf = this.frames[scene];
      if (sf) this.bgSprite.spriteFrame = sf;
      this.bgRemoteStatus = 'local';
      this.refreshDevInfoLabel();
    }

    if (isEpScene && scene !== 'maze' && this.bgNode?.parent) {
      const theme = resolveSceneTheme(this.engine.ep.location, scene as CoreBackdropKey);
      const tint = createThemeTintLayer(theme, DESIGN_W, DESIGN_H);
      if (tint) {
        tint.setParent(this.bgNode.parent);
        tint.setSiblingIndex(this.bgNode.getSiblingIndex() + 1);
        this.themeTintNode = tint;
      }
    }
  }

  private drawTopHud() {
    if (!this.uiLayer) return;
    this.scoreLabel = null;
    this.rankLabel = null;
    const topY = DESIGN_H / 2 - 40;
    const ep = this.engine.ep;
    const titleMap: Record<ScreenId, string> = {
      hub: '《呼噜宝侦探》全 30 季 · 300 话推理 + 100 关脑力',
      episodes:
        this.episodesViewMode === 'bonus'
          ? `💎 特别番外篇 · 已解锁 ${this.engine.bonusUnlockedCount}/${BONUS_EPISODES.length} · 已破案 ${this.engine.bonusClearedCount}/${BONUS_EPISODES.length}`
          : `全 30 季选集 · 共 300 话（已通关 ${this.engine.completedCount}/300）`,
      playground: `呼噜宝脑力游乐场 · 100 种儿童益智 (${this.engine.playgroundClearedCount}/100)`,
      office: `1/8 · ${this.engine.activeBonusEp ? '💎番外 · ' : ''}${ep.shortTitle} · 接案`,
      story: `2/8 · 开场剧场 (${this.engine.dialogueIdx + 1}/${ep.introBeats.length})`,
      town_explore: `3/8 · 证言走访 (${this.engine.testimonyCount}/${ep.testimonies.length})`,
      bakery_photo: this.engine.isNeutralInvestigation
        ? `4/8 · 现场勘查 (已记录 ${this.engine.totalInspectedCount} 处)`
        : `4/8 · 开放搜证 (${this.engine.foundCount}/${ep.clues.filter((c) => !c.isDistractor).length})`,
      deduction: this.engine.hasEliminationBoard
        ? `5/8 · 排除法推理 (${this.engine.eliminationStepIdx}/${this.engine.getEliminationSteps().length})`
        : '5/8 · 逻辑推演（串联证言与物证）',
      suspect_lineup: '6/8 · 有理有据指认嫌疑人',
      contradiction: `7/8 · 当面对质${ep.culpritName} (${this.engine.contraRound + 1}/${ep.contraRounds.length})`,
      maze: this.engine.playgroundMode ? `脑力游乐场 · ${this.engine.activePuzzle?.meta.title || ''}` : `8/8 · ${this.engine.activePuzzle?.meta.title || ep.puzzleTitle}`,
      result: `${this.engine.activeBonusEp ? '💎番外结算' : '破案结算'} · ${ep.shortTitle}`,
    };

    const badge = this.createRoundedBox('TitleBadge', 456, 44, new Color(255, 253, 247, 244), new Color(61, 43, 31, 255), 3);
    badge.setParent(this.uiLayer);
    badge.setPosition(-DESIGN_W / 2 + 248, topY, 0);
    this.createLabel(badge, titleMap[this.engine.screen], 18, new Color(61, 43, 31, 255), 432);

    // Clickable Coin Pill -> opens Detective Shop
    const coinBox = this.createRoundedBox('CoinBox', 142, 44, new Color(255, 243, 209, 248), new Color(180, 105, 14, 255), 3);
    coinBox.setParent(this.uiLayer);
    coinBox.setPosition(DESIGN_W / 2 - 96, topY, 0);
    this.coinLabel = this.createLabel(coinBox, `🪙 ${this.engine.coins} 币`, 17, new Color(160, 88, 10, 255), 130);
    coinBox.on(Input.EventType.TOUCH_END, () => {
      gameAudio.playSfx('page_flip');
      this.shopOpen = !this.shopOpen;
      if (this.shopOpen) {
        this.archiveOpen = false;
        this.engine.toggleNotebook(false);
      }
      this.renderCurrentScreen();
    });

    const inStoryEpisode =
      !this.engine.playgroundMode &&
      this.engine.screen !== 'hub' &&
      this.engine.screen !== 'episodes' &&
      this.engine.screen !== 'playground' &&
      this.engine.screen !== 'result';

    if (inStoryEpisode) {
      const hearts = this.engine.getHeartsLeft();
      const stars = this.engine.getEstimatedStars();
      const starStr = '★'.repeat(stars) + '☆'.repeat(3 - stars);
      const scoreBox = this.createRoundedBox('ScoreBox', 162, 44, new Color(255, 246, 242, 248), new Color(192, 57, 43, 255), 3);
      scoreBox.setParent(this.uiLayer);
      scoreBox.setPosition(DESIGN_W / 2 - 262, topY, 0);
      this.scoreLabel = this.createLabel(scoreBox, `♥ ${hearts}/4  ${starStr}`, 16, new Color(169, 50, 38, 255), 150);
    } else {
      const rank = this.engine.getCurrentRank();
      const rankBox = this.createRoundedBox('RankBox', 216, 44, new Color(235, 245, 251, 248), new Color(36, 113, 163, 255), 3);
      rankBox.setParent(this.uiLayer);
      rankBox.setPosition(DESIGN_W / 2 - 288, topY, 0);
      this.rankLabel = this.createLabel(rankBox, `${rank.badge} ${rank.title} · ${this.engine.totalStars}★`, 15, new Color(27, 79, 114, 255), 204);
      rankBox.on(Input.EventType.TOUCH_END, () => {
        gameAudio.playSfx('page_flip');
        this.archiveOpen = !this.archiveOpen;
        if (this.archiveOpen) {
          this.shopOpen = false;
          this.engine.toggleNotebook(false);
        }
        this.renderCurrentScreen();
      });
    }

    const showNotebookBtn =
      this.engine.screen === 'town_explore' ||
      this.engine.screen === 'bakery_photo' ||
      this.engine.screen === 'deduction' ||
      this.engine.screen === 'suspect_lineup' ||
      this.engine.screen === 'contradiction';
    if (showNotebookBtn) {
      const hasRedPen = this.engine.redPenNotes.length > 0;
      const nbText = this.engine.notebookOpen ? '关笔记' : hasRedPen ? '笔记🖍️' : '笔记';
      const nbColor = this.engine.notebookOpen
        ? new Color(213, 245, 227, 255)
        : hasRedPen
          ? new Color(253, 232, 232, 255)
          : new Color(255, 249, 230, 246);
      this.createButton(
        nbText,
        DESIGN_W / 2 - 396,
        topY,
        hasRedPen && !this.engine.notebookOpen ? 92 : 82,
        42,
        nbColor,
        () => {
          gameAudio.playSfx('page_flip');
          this.shopOpen = false;
          this.archiveOpen = false;
          this.engine.toggleNotebook();
          this.renderCurrentScreen();
        }
      );
    }

    if (this.engine.screen !== 'hub') {
      this.createButton('‹ 返回大厅', -DESIGN_W / 2 + 86, topY - 56, 136, 40, new Color(255, 255, 255, 242), () => {
        this.pendingAccuseExplain = null;
        this.showScreen('hub');
      });
    }

    if (this.engine.screen === 'bakery_photo' && !this.engine.canEnterDeduction()) {
      this.createButton(`💡提示(${ECONOMY_RULES.TOOL_COSTS.HINT_CLUE}币)`, DESIGN_W / 2 - 510, topY, 126, 42, new Color(255, 224, 130, 248), () => {
        const hit = this.engine.requestHint();
        gameAudio.playSfx(hit ? 'hint' : 'wrong');
        if (hit) {
          gameAudio.playSharedVoice('pupu_hint', { force: true });
        }
        this.renderCurrentScreen();
      });
    }

    if (
      (this.engine.screen === 'town_explore' || (this.engine.screen === 'deduction' && !this.engine.deductionSolved)) &&
      !this.engine.playgroundMode
    ) {
      this.createButton(`🖍️标红(${ECONOMY_RULES.TOOL_COSTS.RED_PEN}币)`, DESIGN_W / 2 - 510, topY, 126, 42, new Color(255, 214, 214, 248), () => {
        const r = this.engine.useRedPen();
        gameAudio.playSfx(r.ok ? 'sparkle' : 'wrong');
        if (r.ok) {
          gameAudio.playSharedVoice('pupu_red_pen', { force: true });
        }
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
      `案件笔记 · ${ep.title}（已破 ${this.engine.completedCount}/300 话）`,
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
      `一、已收集证言 (${this.engine.testimonyCount}/${ep.testimonies.length})`,
      17,
      new Color(40, 116, 166, 255),
      780,
      Label.HorizontalAlign.LEFT
    );
    tHeader.node.setPosition(0, 150, 0);

    const tStep = ep.testimonies.length >= 5 ? 26 : 34;
    ep.testimonies.forEach((t, idx) => {
      const done = !!this.engine.sideDone[t.npcKey];
      const fullDone = this.engine.isWitnessComplete(t.npcKey);
      const tag = t.isBystander ? '[旁证]' : '';
      let text = `• ${t.speaker}${tag}：（尚未问询，请在证言走访中点击交谈）`;
      if (fullDone) {
        text = t.followUp ? `• ${t.speaker}${tag}：${t.quote}｜追问：${t.followUp}` : `• ${t.speaker}${tag}：「${t.quote}」`;
      } else if (done) {
        text = `• ${t.speaker}${tag}：「${t.quote}」（待二次追问）`;
      }
      const lbl = this.createLabel(
        modal,
        text,
        13,
        fullDone ? new Color(61, 43, 31, 255) : done ? new Color(180, 105, 14, 255) : new Color(150, 140, 130, 255),
        780,
        Label.HorizontalAlign.LEFT
      );
      lbl.node.setPosition(0, 116 - idx * tStep, 0);
    });

    // Unified zero-spoiler evidence bag across ALL episodes
    const inspected = ep.clues.filter((c) => this.engine.cluesFound[c.id] || this.engine.distractorsFound[c.id]);
    const hasRedNotes = this.engine.redPenNotes.length > 0;
    const cHeaderY = hasRedNotes ? -10 : -24;
    const cHeader = this.createLabel(
      modal,
      `二、现场证物袋记录（已勘查 ${inspected.length}/${ep.clues.length} 处）`,
      17,
      new Color(36, 113, 163, 255),
      780,
      Label.HorizontalAlign.LEFT
    );
    cHeader.node.setPosition(0, cHeaderY, 0);

    if (inspected.length === 0) {
      const emptyLbl = this.createLabel(
        modal,
        '• 尚未勘查现场物品，请在现场画面中点击或拖动放大镜查看细节。',
        14,
        new Color(140, 130, 120, 255),
        780,
        Label.HorizontalAlign.LEFT
      );
      emptyLbl.node.setPosition(0, cHeaderY - 34, 0);
    } else {
      const cStep = hasRedNotes ? 23 : inspected.length >= 5 ? 27 : 32;
      inspected.forEach((c, idx) => {
        const lbl = this.createLabel(
          modal,
          `• 【${c.label}】${c.note}`,
          12,
          new Color(61, 43, 31, 255),
          780,
          Label.HorizontalAlign.LEFT,
          24
        );
        lbl.node.setPosition(0, cHeaderY - 30 - idx * cStep, 0);
      });
    }

    // Dedicated Red-Pen Detail Box inside Notebook ONLY (never shown on main screen!)
    if (hasRedNotes) {
      const rpBox = this.createRoundedBox('NotebookRedPenBox', 784, 72, new Color(253, 237, 236, 250), new Color(192, 57, 43, 255), 2.5);
      rpBox.setParent(modal);
      rpBox.setPosition(0, -172, 0);
      const noteLines = this.engine.redPenNotes.map((n) => `🖍️ 【${n.stage}】${n.text}`).join('\n');
      this.createLabel(rpBox, noteLines, 12.5, new Color(146, 43, 33, 255), 756, Label.HorizontalAlign.LEFT, 62);
    }
  }

  private spawnActor(
    key: string,
    rx: number,
    footRy: number,
    heightRatio: number,
    opts: { flipX?: boolean; phase?: number; dim?: boolean; onTap?: () => void } = {}
  ): AnimatedActor | null {
    if (!this.stageLayer) return null;
    // Ground-line enforcement per backdrop: never float in mid-air or stand on top of tables/counters!
    const sceneFloorMin: Record<ComicSceneKey, number> = {
      town: 0.86,
      office: 0.87,
      maze: 0.86,
      bakery: 0.90,
      bakery_clean: 0.90,
    };
    const minFoot = sceneFloorMin[this.currentSceneKey] ?? 0.86;
    const groundedFootRy = Math.max(footRy, minFoot);
    // On bakery/bakery_clean keep dialogue/case-intro actors standing on the floor to left/right of the prep counter
    let groundedRx = rx;
    if ((this.currentSceneKey === 'bakery' || this.currentSceneKey === 'bakery_clean') && this.engine.screen !== 'bakery_photo') {
      if (rx > 0.28 && rx < 0.72) {
        groundedRx = rx < 0.5 ? 0.20 : 0.82;
      }
    }

    const targetH = DESIGN_H * heightRatio;
    const cx = (groundedRx - 0.5) * DESIGN_W;
    const footY = (0.5 - groundedFootRy) * DESIGN_H;



    const canonActorKey = resolveCanonicalCharKey(key);
    if (SUPPORTING_VECTOR_KEYS[canonActorKey] || SUPPORTING_VECTOR_KEYS[key]) {
      const vecKey = SUPPORTING_VECTOR_KEYS[canonActorKey] ? canonActorKey : key;
      const npcRelPath = resolveNpcRemotePath(vecKey);
      if (npcRelPath) remoteAssets.pin(npcRelPath);
      const cachedNpc = npcRelPath ? remoteAssets.getCached(npcRelPath) : null;

      const shadowNode = new Node(`${vecKey}_shadow`);
      shadowNode.layer = Layers.Enum.UI_2D;
      shadowNode.setParent(this.stageLayer);
      const sg = shadowNode.addComponent(Graphics);
      sg.fillColor = new Color(61, 43, 31, 68);
      sg.ellipse(0, 0, targetH * 0.26, Math.max(7, targetH * 0.045));
      sg.fill();
      shadowNode.setPosition(cx, footY + 6, 0);

      // Stable outer wrapper preserves shadow, hitbox, flipX sign & breathing tween during async swap
      const wrapper = new Node(`NpcSlot_${key}`);
      wrapper.layer = Layers.Enum.UI_2D;
      wrapper.setParent(this.stageLayer);
      wrapper.addComponent(UITransform).setContentSize(targetH * 0.72, targetH);
      wrapper.getComponent(UITransform)!.setAnchorPoint(0.5, 0);
      wrapper.setPosition(cx, footY, 0);
      wrapper.setScale(new Vec3(opts.flipX ? -1 : 1, 1, 1));

      const mountComicSprite = (sf: SpriteFrame) => {
        if (!remoteAssets.isUsableFrame(sf)) return;
        const spNode = new Node(`Comic_${key}`);
        spNode.layer = Layers.Enum.UI_2D;
        spNode.setParent(wrapper);
        const ut = spNode.addComponent(UITransform);
        ut.setAnchorPoint(0.5, 0);
        const sp = spNode.addComponent(Sprite);
        sp.sizeMode = Sprite.SizeMode.RAW;
        sp.spriteFrame = sf;
        const s = targetH / Math.max(1, sf.originalSize.height);
        spNode.setScale(new Vec3(s, s, 1));
        spNode.setPosition(0, -8 * s, 0);
      };

      if (remoteAssets.isUsableFrame(cachedNpc)) {
        mountComicSprite(cachedNpc);
      } else {
        const vecNode = buildSupportingVectorCharacter(key);
        if (vecNode) {
          const vScale = targetH / CHAR_BASE_H;
          vecNode.setParent(wrapper);
          vecNode.setScale(new Vec3(vScale, vScale, 1));
          vecNode.setPosition(0, 0, 0);
        }
        if (npcRelPath) {
          const reqScreen = this.engine.screen;
          const reqEpId = this.engine.ep.id;
          remoteAssets.loadRemoteNpc(key).then((sf) => {
            if (!remoteAssets.isUsableFrame(sf) || !wrapper.isValid) return;
            if (this.engine.screen !== reqScreen || this.engine.ep.id !== reqEpId) return;
            remoteAssets.pin(npcRelPath);
            wrapper.destroyAllChildren();
            mountComicSprite(sf);
          });
        }
      }

      const actor: AnimatedActor = {
        node: wrapper,
        baseY: footY,
        baseScaleY: 1,
        phase: opts.phase ?? Math.random() * 3,
        bounceLeft: 0,
      };
      if (opts.onTap) {
        wrapper.on(Node.EventType.TOUCH_END, () => {
          actor.bounceLeft = 0.55;
          opts.onTap?.();
        });
      }
      this.actors.push(actor);
      return actor;
    }

    const sf = this.frames[key];
    if (!sf) return null;

    const orig = sf.originalSize;
    const scale = targetH / Math.max(1, orig.height);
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

    // Render equipped HuluBao accessory cosmetics live on char_pupu!
    if (key === 'char_pupu' && this.engine.equippedAccessory !== 'acc_none') {
      const acc = new Node(`PupuAccessory_${this.engine.equippedAccessory}`);
      acc.layer = Layers.Enum.UI_2D;
      acc.setParent(node);
      const ag = acc.addComponent(Graphics);
      if (this.engine.equippedAccessory === 'acc_goggles') {
        const gy = orig.height * 0.24;
        const r = orig.width * 0.095;
        ag.strokeColor = new Color(36, 52, 74, 255);
        ag.lineWidth = Math.max(6, orig.width * 0.025);
        ag.moveTo(-orig.width * 0.24, gy);
        ag.lineTo(orig.width * 0.24, gy);
        ag.stroke();
        for (const gx of [-orig.width * 0.105, orig.width * 0.105]) {
          ag.fillColor = new Color(86, 204, 242, 215);
          ag.circle(gx, gy, r);
          ag.fill();
          ag.strokeColor = new Color(212, 160, 23, 255);
          ag.lineWidth = Math.max(4, orig.width * 0.018);
          ag.circle(gx, gy, r);
          ag.stroke();
          ag.fillColor = new Color(255, 255, 255, 190);
          ag.circle(gx - r * 0.3, gy + r * 0.3, r * 0.26);
          ag.fill();
        }
      } else if (this.engine.equippedAccessory === 'acc_cape') {
        const cy = -orig.height * 0.04;
        const r = orig.width * 0.085;
        ag.fillColor = new Color(142, 68, 173, 240);
        ag.circle(0, cy, r);
        ag.fill();
        ag.strokeColor = new Color(241, 196, 15, 255);
        ag.lineWidth = Math.max(4, orig.width * 0.018);
        ag.circle(0, cy, r);
        ag.stroke();
        ag.fillColor = new Color(255, 238, 140, 255);
        ag.circle(0, cy, r * 0.42);
        ag.fill();
      }
    }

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

  private renderDecorShelf(x: number, y: number) {
    if (!this.uiLayer || this.engine.placedDecorIds.length === 0) return;
    const count = this.engine.placedDecorIds.length;
    const w = Math.max(152, count * 68 + 34);
    const shelf = this.createRoundedBox('HonorDecorShelf', w, 66, new Color(255, 249, 236, 232), new Color(145, 102, 56, 255), 2.5);
    shelf.setParent(this.uiLayer);
    shelf.setPosition(x, y, 0);
    const g = shelf.getComponent(Graphics)!;
    g.fillColor = new Color(156, 102, 52, 255);
    g.roundRect(-w / 2 + 10, -26, w - 20, 8, 4);
    g.fill();

    const iconMap: Record<string, string> = {
      decor_trophy: '🏆',
      decor_tea: '🫖',
      decor_cat: '🐱',
    };
    const startX = -((count - 1) * 58) / 2;
    this.engine.placedDecorIds.forEach((id, idx) => {
      const lbl = this.createLabel(shelf, iconMap[id] ?? '✨', 30, new Color(61, 43, 31, 255), 54, Label.HorizontalAlign.CENTER, 42);
      lbl.node.setPosition(startX + idx * 58, 4, 0);
    });
  }

  private renderHub() {
    this.setBackground('town');
    if (this.DEV_READING_ENABLED) {
      const hubReadBtn = this.createRoundedBox(
        'HubDevReadingBtn',
        164,
        36,
        new Color(44, 62, 80, 236),
        new Color(255, 255, 255, 255),
        2
      );
      hubReadBtn.setParent(this.uiLayer!);
      hubReadBtn.setPosition(-520, 248, 0);
      this.createLabel(hubReadBtn, '📖 开发阅读 (全300话)', 13, new Color(255, 255, 255, 255), 152);
      hubReadBtn.on(Input.EventType.TOUCH_END, () => {
        this.devReadingMode = true;
        this.devShowHitboxDebug = true;
        this.engine.startEpisode(this.engine.epIndex, true);
        this.engine.screen = 'bakery_photo';
        this.renderCurrentScreen();
      });
    }
    this.createButton('💎 特别番外', 206, 248, 138, 38, new Color(235, 222, 248, 248), () => {
      this.episodesViewMode = 'bonus';
      this.showScreen('episodes');
    });
    this.createButton('🏅 侦探档案', 356, 248, 138, 38, new Color(214, 234, 248, 248), () => {
      this.archiveOpen = true;
      this.shopOpen = false;
      this.renderCurrentScreen();
    });
    this.createButton('🛍️ 侦探小铺', 506, 248, 138, 38, new Color(255, 235, 182, 248), () => {
      this.shopOpen = true;
      this.archiveOpen = false;
      this.renderCurrentScreen();
    });
    this.renderDecorShelf(432, 182);

    const greetings: Record<CharacterSpriteKey, string> = {
      char_pupu: '呼噜宝：嗯~呼噜呼噜，全部 300 话推理案件都经过逐轮铁证核对啦！',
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
    this.createButton('选集（300 话）', 90, -DESIGN_H / 2 + 100, 210, 52, new Color(93, 173, 226, 255), () => {
      this.episodesViewMode = 'main';
      this.showScreen('episodes');
    });
    this.createButton('脑力游乐场 (100 关)', 330, -DESIGN_H / 2 + 100, 224, 52, new Color(88, 214, 141, 255), () => {
      this.engine.openPlayground();
      this.renderCurrentScreen();
    });
  }

  private renderEpisodes() {
    this.setBackground('office');
    // Quick Preview Toggle for Episodes 1-6 (left of Season Tabs)
    const previewUnlocked = this.engine.unlockedMaxEp >= 6;
    const toggleBtn = this.createRoundedBox(
      'PreviewUnlockBtn',
      178,
      42,
      previewUnlocked ? new Color(88, 214, 141, 255) : new Color(93, 173, 226, 255),
      new Color(61, 43, 31, 255),
      2.5
    );
    toggleBtn.setParent(this.uiLayer!);
    toggleBtn.setPosition(-470, 224, 0);
    this.createLabel(
      toggleBtn,
      previewUnlocked ? '🔓 已解锁前 6 话' : '🔓 解锁前 6 话预览',
      15,
      new Color(255, 255, 255, 255),
      166
    );
    toggleBtn.on(Input.EventType.TOUCH_END, () => {
      this.engine.unlockedMaxEp = previewUnlocked ? 1 : 6;
      this.engine.toastText = previewUnlocked
        ? '已恢复顺序解锁（当前可玩第 1 话）'
        : '测试预览模式：已解锁第 1–6 话，可直接点击任意一话体验！';
      this.renderCurrentScreen();
    });

    if (this.DEV_READING_ENABLED) {
      const readBtn = this.createRoundedBox(
        'DevReadingModeBtn',
        178,
        38,
        new Color(52, 73, 94, 245),
        new Color(255, 255, 255, 255),
        2
      );
      readBtn.setParent(this.uiLayer!);
      readBtn.setPosition(-470, 176, 0);
      this.createLabel(readBtn, '📖 开发阅读模式 (300话)', 14, new Color(255, 255, 255, 255), 166);
      readBtn.on(Input.EventType.TOUCH_END, () => {
        this.devReadingMode = true;
        this.devShowHitboxDebug = true;
        this.engine.startEpisode(this.engine.epIndex, true);
        this.engine.screen = 'bakery_photo';
        this.renderCurrentScreen();
      });
    }

    // Sidebar Toggle: Main Story <-> Special Bonus Episodes (Coin-Only)
    const isBonusView = this.episodesViewMode === 'bonus';
    const bonusToggleBtn = this.createRoundedBox(
      'BonusModeToggleBtn',
      178,
      44,
      isBonusView ? new Color(93, 173, 226, 255) : new Color(155, 89, 182, 255),
      new Color(61, 43, 31, 255),
      2.5
    );
    bonusToggleBtn.setParent(this.uiLayer!);
    bonusToggleBtn.setPosition(-470, 12, 0);
    this.createLabel(
      bonusToggleBtn,
      isBonusView
        ? '📚 返回主线选集'
        : `💎 特别番外 (${this.engine.bonusUnlockedCount}/${BONUS_EPISODES.length})`,
      14,
      new Color(255, 255, 255, 255),
      166
    );
    bonusToggleBtn.on(Input.EventType.TOUCH_END, () => {
      gameAudio.playSfx('page_flip');
      this.episodesViewMode = isBonusView ? 'main' : 'bonus';
      this.renderCurrentScreen();
    });

    if (isBonusView) {
      const pageDefs = [
        { idx: 0, label: '第 1–3 季番外 (6篇)', x: -110 },
        { idx: 1, label: '第 4–6 季番外 (6篇)', x: 110 },
      ];
      pageDefs.forEach((pd) => {
        const sel = this.bonusPage === pd.idx;
        const pTab = this.createRoundedBox(
          `BonusPageTab_${pd.idx}`,
          204,
          42,
          sel ? new Color(155, 89, 182, 255) : new Color(248, 240, 255, 245),
          new Color(61, 43, 31, 255),
          sel ? 3 : 2
        );
        pTab.setParent(this.uiLayer!);
        pTab.setPosition(pd.x, 224, 0);
        this.createLabel(pTab, pd.label, 16, sel ? new Color(255, 255, 255, 255) : new Color(74, 35, 90, 255), 192);
        pTab.on(Input.EventType.TOUCH_END, () => {
          gameAudio.playSfx('page_flip');
          this.bonusPage = pd.idx;
          this.renderCurrentScreen();
        });
      });

      const infoBox = this.createRoundedBox(
        'BonusInfoBox',
        178,
        58,
        new Color(245, 236, 255, 244),
        new Color(142, 68, 173, 255),
        2
      );
      infoBox.setParent(this.uiLayer!);
      infoBox.setPosition(-470, 72, 0);
      this.createLabel(
        infoBox,
        '主线 300 话全免费\n番外金币专属解锁\n三星最高返 100 币',
        12,
        new Color(91, 44, 111, 255),
        166
      );

      const pageItems = BONUS_EPISODES.slice(this.bonusPage * 6, this.bonusPage * 6 + 6);
      pageItems.forEach((b, idx) => {
        const col = idx % 3;
        const row = Math.floor(idx / 3);
        const cx = -160 + col * 290;
        const cy = row === 0 ? 86 : -94;
        const unlocked = this.engine.isBonusEpisodeUnlocked(b.id);
        const done = Boolean(this.engine.completedBonusEps[b.id]);
        const bestStars = this.engine.bestStarsByBonusId[b.id] || 0;
        const fill = !unlocked
          ? new Color(244, 236, 250, 244)
          : done
            ? new Color(224, 250, 228, 248)
            : new Color(255, 250, 238, 248);
        const stroke = !unlocked
          ? new Color(142, 68, 173, 255)
          : done
            ? new Color(39, 174, 96, 255)
            : new Color(88, 62, 42, 255);
        const card = this.createRoundedBox(`BonusCard_${b.id}`, 274, 156, fill, stroke, 2.8);
        card.setParent(this.uiLayer!);
        card.setPosition(cx, cy, 0);
        const starText = bestStars > 0 ? '★'.repeat(bestStars) + '☆'.repeat(3 - bestStars) : '▶ 已解锁 · 开玩';
        const statusLine = !unlocked
          ? `🔒 🪙 ${b.unlockCost} 币解锁`
          : done
            ? `${starText} · 已破案`
            : '🔓 已解锁 · 点击开玩';
        this.createLabel(
          card,
          `【${b.bonusTag}】Lv.${b.difficulty}\n${b.shortTitle}\n${statusLine}\n${b.subtitle}`,
          13,
          !unlocked ? new Color(74, 35, 90, 255) : new Color(56, 38, 24, 255),
          254
        );
        card.on(Input.EventType.TOUCH_END, () => {
          if (!unlocked) {
            const r = this.engine.buyBonusEpisode(b.id);
            gameAudio.playSfx(r.ok ? 'win_fanfare' : 'wrong');
            this.renderCurrentScreen();
          } else if (this.engine.startBonusEpisode(b.id)) {
            this.renderCurrentScreen();
          } else {
            this.syncToastAndCoins();
          }
        });
      });
      return;
    }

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
        gameAudio.playSfx('page_flip');
        this.engine.selectedSeason = s.id;
        this.renderCurrentScreen();
      });
    });

    const firstSeasonEpId = (this.engine.selectedSeason - 1) * 10 + 1;
    if (!this.engine.isEpisodeUnlocked(firstSeasonEpId)) {
      this.createButton(
        `🎫 解锁本季(${ECONOMY_RULES.TOOL_COSTS.SEASON_PASS}币)`,
        -470,
        122,
        178,
        40,
        new Color(245, 176, 65, 255),
        () => {
          const r = this.engine.unlockSeasonEarly(this.engine.selectedSeason);
          gameAudio.playSfx(r.ok ? 'win_fanfare' : 'wrong');
          this.renderCurrentScreen();
        }
      );
    }
    const chestClaimed = Boolean(this.engine.claimedSeasonChests[this.engine.selectedSeason]);
    const chestBox = this.createRoundedBox(
      'SeasonChestInfo',
      178,
      44,
      chestClaimed ? new Color(224, 250, 228, 244) : new Color(255, 248, 220, 244),
      chestClaimed ? new Color(39, 174, 96, 255) : new Color(180, 105, 14, 255),
      2
    );
    chestBox.setParent(this.uiLayer!);
    chestBox.setPosition(-470, 68, 0);
    this.createLabel(
      chestBox,
      chestClaimed ? '✓ 本季全破宝箱已领' : `🎁 全破本季 +${ECONOMY_RULES.SEASON_CLEAR_BONUS_COINS} 币`,
      13,
      chestClaimed ? new Color(30, 132, 73, 255) : new Color(160, 88, 10, 255),
      166
    );

    // 10 Episode Cards in selected season (5x2 crisp grid, clears FPS panel left > -330!)
    const seasonEps = EPISODES.filter((e) => e.season === this.engine.selectedSeason);
    seasonEps.forEach((ep, idx) => {
      const col = idx % 5;
      const row = Math.floor(idx / 5);
      const cx = -212 + col * 184;
      const cy = row === 0 ? 84 : -86;
      const unlocked = this.engine.isEpisodeUnlocked(ep.id);
      const done = Boolean(this.engine.completedEps[ep.id]);
      const bestStars = this.engine.bestStarsByEp[ep.id] || 0;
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
      const starText = bestStars > 0 ? '★'.repeat(bestStars) + '☆'.repeat(3 - bestStars) : '★ 已破案';
      const status = !unlocked ? '🔒 未解锁' : done ? starText : '▶ 可挑战';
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
      '🎲 100 关随机盲盒挑战\n从全集 100 种儿童益智游戏中\n随机抽取一关立刻开玩！',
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

  private roleFromKey(key?: string): VoiceRole {
    if (!key) return 'narrator';
    if (key.includes('pupu')) return 'pupu';
    if (key.includes('brown')) return 'brown';
    if (key.includes('police')) return 'police';
    if (key.includes('thief')) return 'thief';
    if (key.includes('baker')) return 'baker';
    return 'suspect';
  }

  private clueVoiceId(epId: number, clueId: string): string {
    const shortId = clueId.replace(/^ep\d+_/, '');
    return `ep${String(epId).padStart(2, '0')}_clue_${shortId}`;
  }

  private preloadCurrentEpisodeVoices() {
    const ep = this.engine.ep;
    const epTag = String(ep.id).padStart(2, '0');
    const ids: string[] = [`ep${epTag}_title`, `ep${epTag}_ded_q`, `ep${epTag}_tease`];
    ep.introBeats.forEach((_b, i) => ids.push(`ep${epTag}_intro_${i}`));
    ep.testimonies.forEach((_t, i) => ids.push(`ep${epTag}_test_${i}`));
    gameAudio.preloadSharedVoices();
    gameAudio.preloadVoices(ids);
  }

  private renderOffice() {
    this.setBackground(this.engine.ep.mainScene);
    const ep = this.engine.ep;
    const epTag = String(ep.id).padStart(2, '0');
    this.preloadCurrentEpisodeVoices();
    gameAudio.playVoice(`ep${epTag}_title`, {
      fallbackText: `${ep.title}。${ep.hook}`,
      role: 'pupu',
      sharedFallbackKey: 'pupu_start_case',
    });
    this.renderDecorShelf(446, 204);
    STAGE_PLACEMENTS.office.forEach((p, idx) => {
      this.spawnActor(p.key, p.rx, p.footRy, p.heightRatio, {
        flipX: p.flipX,
        phase: idx * 1.1,
        onTap: () => {
          gameAudio.playSfx('tap');
          const line = `${p.label}：准备出发调查「${this.engine.ep.shortTitle}」！`;
          this.engine.toastText = line;
          gameAudio.speakText(line, this.roleFromKey(p.key), { force: true, sharedFallbackKey: 'pupu_start_case' });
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
    this.setBackground(this.engine.ep.mainScene);
    const epTag = String(this.engine.ep.id).padStart(2, '0');
    gameAudio.playVoice(`ep${epTag}_intro_${this.engine.dialogueIdx}`, {
      fallbackText: beat.text,
      role: this.roleFromKey(beat.key),
    });

    const partnerKey: CharacterSpriteKey = beat.key === 'char_pupu' ? 'char_brown' : 'char_pupu';
    this.spawnActor(beat.key, 0.22, 0.88, 0.50, { phase: 0, dim: false });
    this.spawnActor(partnerKey, 0.80, 0.88, 0.46, { flipX: true, phase: 1.5, dim: true });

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
    if (list.length === 0) return;

    const selIdx = Math.max(0, Math.min(this.engine.selectedWitnessIdx, list.length - 1));
    this.engine.selectedWitnessIdx = selIdx;
    const active = list[selIdx];

    // 1. Comic Stage: Detective HuluBao on the left + Active Witness standing opposite on the right!
    this.spawnActor('char_pupu', 0.20, 0.88, 0.46, { phase: 0, dim: false });
    const activeCanonKey = resolveCanonicalCharKey(active.npcKey);
    const activeRenderKey = SUPPORTING_VECTOR_KEYS[activeCanonKey] ? activeCanonKey : active.spriteKey;
    const activeRole = this.roleFromKey(active.spriteKey);
    this.spawnActor(activeRenderKey, 0.80, 0.88, 0.46, {
      flipX: true,
      phase: 1.4,
      dim: false,
      onTap: () => {
        const wasDone = Boolean(this.engine.sideDone[active.npcKey]);
        this.engine.talkToNpc(active.npcKey, active.speaker);
        const epTag = String(this.engine.ep.id).padStart(2, '0');
        if (wasDone && active.followUp) {
          gameAudio.playVoice(`ep${epTag}_test_${selIdx}_fu`, { force: true, fallbackText: active.followUp, role: activeRole });
        } else {
          gameAudio.playVoice(`ep${epTag}_test_${selIdx}`, { force: true, fallbackText: active.quote, role: activeRole });
        }
        this.renderCurrentScreen();
      },
    });

    // 2. Top Character Portrait Selector Strip (clickable comic cast portraits, ZERO trait spoilers!)
    const tabW = list.length <= 4 ? 196 : 168;
    const gap = list.length <= 4 ? 210 : 178;
    const startX = 110 - ((list.length - 1) * gap) / 2;

    list.forEach((t, idx) => {
      const done = Boolean(this.engine.sideDone[t.npcKey]);
      const fullDone = this.engine.isWitnessComplete(t.npcKey);
      const needFollow = done && !fullDone;
      const isSelected = idx === selIdx;
      const isRedMarked = this.engine.redPenTargetNpcKey === t.npcKey;

      const bg = isSelected
        ? new Color(255, 240, 186, 252)
        : isRedMarked
          ? new Color(253, 234, 234, 248)
          : fullDone
            ? new Color(224, 250, 228, 245)
            : new Color(255, 250, 238, 242);
      const border = isRedMarked
        ? new Color(192, 57, 43, 255)
        : isSelected
          ? new Color(214, 120, 18, 255)
          : fullDone
            ? new Color(42, 146, 72, 255)
            : new Color(88, 62, 42, 255);

      const tab = this.createRoundedBox(`WitnessTab_${t.npcKey}`, tabW, 64, bg, border, isSelected || isRedMarked ? 3.5 : 2.2);
      tab.setParent(this.uiLayer!);
      tab.setPosition(startX + idx * gap, 226, 0);

      const tabCanonKey = resolveCanonicalCharKey(t.npcKey);
      this.addPortraitSprite(tab, SUPPORTING_VECTOR_KEYS[tabCanonKey] ? tabCanonKey : t.spriteKey, -tabW / 2 + 28, 0, 44, 52);

      const nameLbl = this.createLabel(tab, `${isRedMarked ? '🖍️' : ''}${t.speaker}`, 14, isRedMarked ? new Color(169, 50, 38, 255) : new Color(56, 38, 24, 255), tabW - 64, Label.HorizontalAlign.LEFT, 22);
      nameLbl.node.setPosition(24, 12, 0);

      const stText = fullDone ? '✓ 已录完' : needFollow ? '🔍 可追问' : '● 待询问';
      const stColor = fullDone
        ? new Color(30, 132, 73, 255)
        : needFollow
          ? new Color(183, 110, 11, 255)
          : new Color(36, 113, 163, 255);
      const stLbl = this.createLabel(tab, stText, 12, stColor, tabW - 64, Label.HorizontalAlign.LEFT, 20);
      stLbl.node.setPosition(24, -12, 0);

      tab.on(Input.EventType.TOUCH_END, () => {
        gameAudio.playSfx('page_flip');
        this.engine.selectedWitnessIdx = idx;
        this.renderCurrentScreen();
      });
    });

    // 3. Interactive Comic Dialogue Box at bottom (like Stage 2 Theater!)
    const done = Boolean(this.engine.sideDone[active.npcKey]);
    const fullDone = this.engine.isWitnessComplete(active.npcKey);
    const needFollow = done && !fullDone;
    const readyInv = this.engine.canEnterInvestigation();
    const activeRedMarked = this.engine.redPenTargetNpcKey === active.npcKey;

    const dlgBox = this.createRoundedBox(
      'WitnessDlgBox',
      940,
      124,
      new Color(255, 253, 247, 248),
      activeRedMarked ? new Color(192, 57, 43, 255) : new Color(61, 43, 31, 255),
      3.5
    );
    dlgBox.setParent(this.uiLayer!);
    dlgBox.setPosition(130, -DESIGN_H / 2 + 128, 0);

    const roleTag = active.isBystander ? '【旁证】' : '';
    const spkLbl = this.createLabel(
      dlgBox,
      `${activeRedMarked ? '🖍️ ' : ''}${roleTag}${active.speaker}（${active.role}）`,
      19,
      activeRedMarked ? new Color(192, 57, 43, 255) : new Color(185, 119, 14, 255),
      680,
      Label.HorizontalAlign.LEFT,
      28
    );
    spkLbl.node.setPosition(-108, 38, 0);

    let dialogueLine = `「呼噜宝侦探你好！点击右侧按钮，我把知道的情况都告诉你！」`;
    if (fullDone) {
      dialogueLine = active.followUp
        ? `【深入追问】「${active.followUp}」`
        : `「${active.quote}」`;
    } else if (needFollow) {
      dialogueLine = `「${active.quote}」`;
    }
    const lineLbl = this.createLabel(
      dlgBox,
      dialogueLine,
      18,
      new Color(56, 38, 24, 255),
      680,
      Label.HorizontalAlign.LEFT,
      68
    );
    lineLbl.node.setPosition(-108, -14, 0);

    // Visual-only crimson red-line underline under marked witness quote (details live ONLY in Notebook!)
    if (activeRedMarked && done) {
      const ul = new Node('RedPenUnderline');
      ul.layer = Layers.Enum.UI_2D;
      ul.setParent(dlgBox);
      const ug = ul.addComponent(Graphics);
      ug.strokeColor = new Color(214, 48, 49, 235);
      ug.lineWidth = 3.5;
      ug.moveTo(-442, -46);
      ug.lineTo(186, -46);
      ug.stroke();
    }

    // Interactive primary action button on right of dialogue box
    if (!done) {
      this.createButton('询问证言 ›', 488, -DESIGN_H / 2 + 128, 178, 52, new Color(93, 173, 226, 255), () => {
        this.engine.talkToNpc(active.npcKey, active.speaker);
        const epTag = String(this.engine.ep.id).padStart(2, '0');
        gameAudio.playVoice(`ep${epTag}_test_${selIdx}`, { force: true, fallbackText: active.quote, role: activeRole });
        this.renderCurrentScreen();
      });
    } else if (needFollow) {
      this.createButton('深入追问 ›', 488, -DESIGN_H / 2 + 128, 178, 52, new Color(245, 176, 65, 255), () => {
        this.engine.talkToNpc(active.npcKey, active.speaker);
        const epTag = String(this.engine.ep.id).padStart(2, '0');
        if (active.followUp) {
          gameAudio.playVoice(`ep${epTag}_test_${selIdx}_fu`, { force: true, fallbackText: active.followUp, role: activeRole });
        } else {
          gameAudio.playVoice(`ep${epTag}_test_${selIdx}`, { force: true, fallbackText: active.quote, role: activeRole });
        }
        this.renderCurrentScreen();
      });
    } else if (readyInv) {
      this.createButton('进入现场勘查 ›', 488, -DESIGN_H / 2 + 128, 186, 52, new Color(88, 214, 141, 255), () => {
        if (this.engine.enterInvestigation()) this.renderCurrentScreen();
        else this.syncToastAndCoins();
      });
    } else {
      const nextUnfinished = list.findIndex((t) => !this.engine.isWitnessComplete(t.npcKey));
      this.createButton('询问下一位 ›', 488, -DESIGN_H / 2 + 128, 178, 52, new Color(88, 214, 141, 255), () => {
        this.engine.selectedWitnessIdx = nextUnfinished >= 0 ? nextUnfinished : (selIdx + 1) % list.length;
        this.renderCurrentScreen();
      });
    }

    // 4. Large-Scene Town Explorer toggle button & vector district radar overlay
    const archTag = this.engine.ep.missionArchetype === 'TOWN_HUNT' ? '🎯 城镇搜寻' : '🗺️ 城镇地图';
    const mapBtnLabel = this.engine.townMapOpen
      ? '关闭地图'
      : `${archTag} (${this.engine.townTargetsFound.length}/2)`;
    this.createButton(mapBtnLabel, 526, 290, 172, 40, new Color(116, 185, 255, 255), () => {
      gameAudio.playSfx('page_flip');
      this.engine.toggleTownMap();
      this.renderCurrentScreen();
    });

    if (this.engine.townMapOpen) {
      const overlay = this.createRoundedBox(
        'TownMapOverlay',
        660,
        360,
        new Color(248, 241, 224, 252),
        new Color(61, 43, 31, 255),
        4
      );
      overlay.setParent(this.uiLayer!);
      overlay.setPosition(40, 20, 0);

      const gNode = new Node('TownMapRoads');
      gNode.layer = Layers.Enum.UI_2D;
      gNode.setParent(overlay);
      const gfx = gNode.addComponent(Graphics);
      gfx.strokeColor = new Color(198, 174, 138, 255);
      gfx.lineWidth = 10;
      gfx.moveTo(-260, 0);
      gfx.lineTo(260, 0);
      gfx.moveTo(0, -135);
      gfx.lineTo(0, 135);
      gfx.stroke();

      gfx.strokeColor = new Color(52, 152, 219, 100);
      gfx.lineWidth = 2;
      gfx.circle(0, 0, 56);
      gfx.stroke();
      gfx.circle(0, 0, 112);
      gfx.stroke();

      const hdr = this.createLabel(
        overlay,
        `绿叶镇全城搜寻雷达 · 已发现痕迹 ${this.engine.townTargetsFound.length}/2`,
        18,
        new Color(56, 38, 24, 255),
        580,
        Label.HorizontalAlign.CENTER,
        28
      );
      hdr.node.setPosition(0, 148, 0);

      for (const dist of this.engine.getTownDistricts()) {
        const scanned = this.engine.townTargetsFound.includes(dist.id);
        const cardFill = scanned
          ? new Color(212, 245, 220, 255)
          : new Color(255, 252, 242, 255);
        const cardStroke = scanned
          ? new Color(39, 174, 96, 255)
          : new Color(120, 92, 66, 255);
        const card = this.createRoundedBox(`Dist_${dist.id}`, 220, 96, cardFill, cardStroke, 2.8);
        card.setParent(overlay);
        card.setPosition(dist.rx - 40, dist.ry - 6, 0);

        const nm = this.createLabel(card, dist.name, 17, new Color(56, 38, 24, 255), 196, Label.HorizontalAlign.CENTER, 24);
        nm.node.setPosition(0, 18, 0);

        const st = this.createLabel(
          card,
          scanned ? '✓ 已发现目标痕迹' : '🔍 点击搜查街区',
          13,
          scanned ? new Color(30, 132, 73, 255) : new Color(41, 128, 185, 255),
          196,
          Label.HorizontalAlign.CENTER,
          20
        );
        st.node.setPosition(0, -18, 0);

        card.on(Input.EventType.TOUCH_END, () => {
          const res = this.engine.scanTownLandmark(dist.id);
          gameAudio.playSfx(res.found ? 'clue_found' : 'page_flip');
          this.renderCurrentScreen();
        });
      }
    }
  }

  private renderEpisodeSceneProps(epId: number) {
    if (!this.uiLayer) return;
    // EP01 uses the real painted bakery_scene_comic.jpg artwork directly (no extra overlay props).
    if (epId === 1) return;

    // EP02+ render EVERY clue & distractor as a real, clickable storybook vector prop at its hitbox!
    const ep = this.engine.ep;
    for (const c of ep.clues) {
      const hb = c.hitboxes[Math.floor(c.hitboxes.length / 2)] ?? c.hitboxes[0];
      if (!hb) continue;
      const propId = resolveVectorPropFromLabel(c.label);
      // Perspective-grounded hidden-object scale: small clues blend naturally into surfaces
      const tinyProps = new Set(['button', 'screw', 'oil_drop', 'lens_cap', 'sparkle', 'pencil', 'key']);
      const largeProps = new Set(['broom', 'watering_can', 'glass_dome', 'newspaper', 'book', 'flour_sack', 'basket']);
      const depthFactor = 0.92 + Math.max(0, Math.min(1, (hb.ry - 0.5) / 0.4)) * 0.22;
      const baseScale = tinyProps.has(propId) ? 0.62 : largeProps.has(propId) ? 0.82 : 0.72;
      const propScale = Number((baseScale * depthFactor).toFixed(3));
      const tiltMap: Partial<Record<string, number>> = {
        broom: -14,
        pencil: 18,
        receipt: -12,
        newspaper: -8,
        photo: 14,
        glove: -16,
        book: -6,
        bottle: 0,
        watering_can: -4,
        sparkle: 0,
        glass_dome: 0,
        cup: 0,
        duck: -6,
      };
      const px = (hb.rx - 0.5) * DESIGN_W;
      const py = (0.5 - hb.ry) * DESIGN_H;
      // Grounded contact shadow beneath every prop so nothing looks like it floats
      const shNode = new Node(`VecClueShadow_${c.id}`);
      shNode.layer = Layers.Enum.UI_2D;
      shNode.setParent(this.uiLayer);
      shNode.setPosition(px, py - Math.round(18 * propScale), 0);
      const sg = shNode.addComponent(Graphics);
      sg.fillColor = new Color(36, 24, 14, 92);
      sg.ellipse(0, 0, Math.round(28 * propScale), Math.round(9 * propScale));
      sg.fill();

      const propNode = buildVectorProp(propId, { scale: propScale, angleDeg: tiltMap[propId] ?? 0 });
      propNode.name = `VecClue_${c.id}`;
      propNode.setParent(this.uiLayer);
      propNode.setPosition(px, py, 0);
      propNode.on(Input.EventType.TOUCH_END, () => {
        if (this.engine.inspectClueById(c.id)) {
          // Neutral SFX & detective observation voice: zero spoiler
          gameAudio.playSfx('clue_found');
          gameAudio.playVoice(this.clueVoiceId(ep.id, c.id), {
            fallbackText: `发现${c.label}：${c.note}`,
            role: 'pupu',
            sharedFallbackKey: 'pupu_clue_found',
          });
          this.renderCurrentScreen();
        } else {
          gameAudio.playSfx('tap');
          this.syncToastAndCoins();
        }
      });
    }
  }

  private renderBakeryPhoto() {
    const ep = this.engine.ep;
    this.magnifierLoupeNode = null;
    this.magnifierZoomSlot = null;
    this.magnifierNearestId = null;
    this.setBackground(ep.investigateScene);
    this.spawnActor('char_pupu', 0.9, 0.88, 0.34, { phase: 0, flipX: true });
    this.renderEpisodeSceneProps(ep.id);

    // Interactive Draggable Magnifying Glass toggle (zero auto-snap spoiler!)
    const magBtn = this.createButton(
      this.magnifierActive ? '🔍 放大镜:开' : '🔍 放大镜',
      526,
      206,
      152,
      40,
      this.magnifierActive ? new Color(245, 176, 65, 255) : new Color(255, 248, 224, 246),
      () => {
        gameAudio.playSfx('page_flip');
        this.magnifierActive = !this.magnifierActive;
        if (this.magnifierActive) {
          this.magnifierRx = 0.5;
          this.magnifierRy = 0.72;
          this.engine.toastText = '🔍 放大镜已开启：按住画面拖动扫查细节，轻点镜面即可勘查物品！';
        }
        this.renderCurrentScreen();
      }
    );
    magBtn.on(Input.EventType.TOUCH_START, (ev: EventTouch) => { ev.propagationStopped = true; });
    magBtn.on(Input.EventType.TOUCH_END, (ev: EventTouch) => { ev.propagationStopped = true; });

    if (this.magnifierActive) {
      const catcher = new Node('MagnifierCatcher');
      catcher.layer = Layers.Enum.UI_2D;
      catcher.setParent(this.uiLayer!);
      catcher.addComponent(UITransform).setContentSize(DESIGN_W, DESIGN_H - 210);
      catcher.setPosition(0, -35, 0);

      const mx = (this.magnifierRx - 0.5) * DESIGN_W;
      const my = (0.5 - this.magnifierRy) * DESIGN_H;
      const loupe = new Node('MagnifierLoupe');
      loupe.layer = Layers.Enum.UI_2D;
      loupe.setParent(this.uiLayer!);
      loupe.setPosition(mx, my, 0);
      this.magnifierLoupeNode = loupe;

      const magStyle = getMagnifierStyle(this.engine.equippedMagnifier);
      const lg = loupe.addComponent(Graphics);
      lg.strokeColor = new Color().fromHEX(magStyle.handleHex);
      lg.lineWidth = 14;
      lg.moveTo(58, -58);
      lg.lineTo(108, -108);
      lg.stroke();
      if (magStyle.sparkleHex) {
        const spCol = new Color().fromHEX(magStyle.sparkleHex);
        lg.strokeColor = new Color(spCol.r, spCol.g, spCol.b, 185);
        lg.lineWidth = 3.5;
        lg.circle(0, 0, 91);
        lg.stroke();
      }
      const lensCol = new Color().fromHEX(magStyle.lensHex);
      lg.fillColor = new Color(lensCol.r, lensCol.g, lensCol.b, 190);
      lg.circle(0, 0, 82);
      lg.fill();
      lg.strokeColor = new Color().fromHEX(magStyle.rimHex);
      lg.lineWidth = 7;
      lg.circle(0, 0, 82);
      lg.stroke();
      const rimCol = new Color().fromHEX(magStyle.rimHex);
      lg.strokeColor = new Color(rimCol.r, rimCol.g, rimCol.b, 135);
      lg.lineWidth = 1.8;
      lg.moveTo(-14, 0); lg.lineTo(14, 0);
      lg.moveTo(0, -14); lg.lineTo(0, 14);
      lg.stroke();

      const zoomSlot = new Node('MagnifierZoomSlot');
      zoomSlot.layer = Layers.Enum.UI_2D;
      zoomSlot.setParent(loupe);
      this.magnifierZoomSlot = zoomSlot;

      const refreshLoupePreview = () => {
        if (!this.magnifierZoomSlot || !this.magnifierZoomSlot.isValid) return;
        let nearest: any = null;
        let bestDist = 0.14;
        for (const c of ep.clues) {
          const hb = c.hitboxes[Math.floor(c.hitboxes.length / 2)] ?? c.hitboxes[0];
          if (!hb) continue;
          const d = Math.hypot(hb.rx - this.magnifierRx, hb.ry - this.magnifierRy);
          if (d < bestDist) { bestDist = d; nearest = c; }
        }
        const nextId = nearest ? nearest.id : null;
        if (nextId === this.magnifierNearestId) return;
        this.magnifierNearestId = nextId;
        this.magnifierZoomSlot.destroyAllChildren();
        if (nearest) {
          const pid = resolveVectorPropFromLabel(nearest.label);
          const zoomed = buildVectorProp(pid, { scale: 1.35, angleDeg: 0 });
          zoomed.setParent(this.magnifierZoomSlot);
          zoomed.setPosition(0, 0, 0);
        }
      };
      refreshLoupePreview();

      const updateLoupeFromTouch = (evt: EventTouch) => {
        const trans = this.bgNode?.getComponent(UITransform);
        const uiPos = evt.getUILocation();
        let lx = Math.max(0.10, Math.min(0.86, uiPos.x / Math.max(1, DESIGN_W)));
        let ly = Math.max(0.24, Math.min(0.86, 1 - uiPos.y / Math.max(1, DESIGN_H)));
        if (trans) {
          const local = trans.convertToNodeSpaceAR(new Vec3(uiPos.x, uiPos.y, 0));
          lx = Math.max(0.10, Math.min(0.86, (local.x + DESIGN_W / 2) / DESIGN_W));
          ly = Math.max(0.24, Math.min(0.86, (DESIGN_H / 2 - local.y) / DESIGN_H));
        }
        this.magnifierRx = lx;
        this.magnifierRy = ly;
        if (this.magnifierLoupeNode && this.magnifierLoupeNode.isValid) {
          this.magnifierLoupeNode.setPosition((lx - 0.5) * DESIGN_W, (0.5 - ly) * DESIGN_H, 0);
        }
        refreshLoupePreview();
      };

      catcher.on(Input.EventType.TOUCH_START, (evt: EventTouch) => {
        evt.propagationStopped = true;
        this.magnifierDragging = true;
        this.magnifierMovedDist = 0;
        updateLoupeFromTouch(evt);
      });
      catcher.on(Input.EventType.TOUCH_MOVE, (evt: EventTouch) => {
        if (!this.magnifierDragging) return;
        evt.propagationStopped = true;
        const delta = evt.getDelta();
        this.magnifierMovedDist += Math.hypot(delta.x, delta.y);
        updateLoupeFromTouch(evt);
      });
      const finishDrag = (evt: EventTouch, allowInspect: boolean) => {
        if (!this.magnifierDragging) return;
        evt.propagationStopped = true;
        this.magnifierDragging = false;
        updateLoupeFromTouch(evt);
        if (allowInspect && this.magnifierMovedDist < 14 && this.magnifierNearestId) {
          const targetClue = ep.clues.find((c) => c.id === this.magnifierNearestId);
          if (targetClue && this.engine.inspectClueById(targetClue.id)) {
            gameAudio.playSfx('clue_found');
            gameAudio.playVoice(this.clueVoiceId(ep.id, targetClue.id), {
              fallbackText: `放大镜看清了${targetClue.label}：${targetClue.note}`,
              role: 'pupu',
              sharedFallbackKey: 'pupu_clue_found',
            });
            this.renderCurrentScreen();
          }
        }
      };
      catcher.on(Input.EventType.TOUCH_END, (evt: EventTouch) => finishDrag(evt, true));
      catcher.on(Input.EventType.TOUCH_CANCEL, (evt: EventTouch) => finishDrag(evt, false));
    }

    // Unified zero-spoiler neutral rings & tags across ALL episodes
    for (const c of ep.clues) {
      const hb = c.hitboxes[Math.floor(c.hitboxes.length / 2)] ?? c.hitboxes[0];
      const rx = hb?.rx ?? 0.5;
      const ry = hb?.ry ?? 0.5;
      const x = (rx - 0.5) * DESIGN_W;
      const y = (0.5 - ry) * DESIGN_H;
      const isInspected = Boolean(this.engine.cluesFound[c.id] || this.engine.distractorsFound[c.id]);

      if (isInspected) {
        const ring = new Node(`Inspected_${c.id}`);
        ring.layer = Layers.Enum.UI_2D;
        ring.setParent(this.uiLayer!);
        ring.setPosition(x, y, 0);
        const g = ring.addComponent(Graphics);
        g.fillColor = new Color(52, 152, 219, 58);
        g.circle(0, 0, 34);
        g.fill();
        g.strokeColor = new Color(36, 113, 163, 255);
        g.lineWidth = 3.8;
        g.circle(0, 0, 34);
        g.stroke();

        // Safe tag position: avoid bottom-left Cocos FPS panel & bottom ToastBar
        let tagX = x;
        let tagY = y - 48;
        if (rx < 0.28 && ry > 0.62) {
          tagX = x + 64;
          tagY = y + 48;
        } else if (ry > 0.78) {
          tagX = x;
          tagY = y + 50;
        }
        const tag = this.createRoundedBox(`Tag_${c.id}`, 206, 32, new Color(36, 113, 163, 244), new Color(255, 255, 255, 255), 2);
        tag.setParent(this.uiLayer!);
        tag.setPosition(tagX, tagY, 0);
        this.createLabel(tag, `🔍 ${c.label}`, 13, new Color(255, 255, 255, 255), 194, Label.HorizontalAlign.CENTER, 28);
        tag.on(Input.EventType.TOUCH_END, () => {
          this.engine.inspectedClueId = c.id;
          gameAudio.playVoice(this.clueVoiceId(ep.id, c.id), {
            force: true,
            fallbackText: `${c.label}：${c.note}`,
            role: 'pupu',
            sharedFallbackKey: 'pupu_clue_found',
          });
          this.renderCurrentScreen();
        });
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
    const btnText = readyDed
      ? (this.engine.hasEliminationBoard ? '现场勘查充分！进入排除法推理 ›' : '现场勘查充分！进入逻辑推演 ›')
      : `继续点击或拖动放大镜勘查 (已查 ${this.engine.totalInspectedCount} 处)`;
    this.createButton(
      btnText,
      418,
      -DESIGN_H / 2 + 100,
      344,
      52,
      readyDed ? new Color(88, 214, 141, 255) : new Color(213, 219, 219, 245),
      () => {
        const ok = this.engine.enterDeduction();
        if (ok) this.renderCurrentScreen();
        else this.syncToastAndCoins();
      }
    );

    // Interactive Close-Up Inspection Modal (all episodes, neutral & voiced)
    if (this.engine.inspectedClueId) {
      const clue = ep.clues.find((c) => c.id === this.engine.inspectedClueId);
      if (clue) {
        const backdrop = this.createRoundedBox('InspectBackdrop', DESIGN_W, DESIGN_H, new Color(24, 18, 12, 118), new Color(0, 0, 0, 0), 0);
        backdrop.setParent(this.uiLayer!);
        backdrop.setPosition(0, 0, 0);
        backdrop.on(Input.EventType.TOUCH_END, () => {
          this.engine.closeInspectedClue();
          this.renderCurrentScreen();
        });

        const modal = this.createRoundedBox('InspectModal', 680, 276, new Color(255, 252, 244, 254), new Color(36, 113, 163, 255), 4);
        modal.setParent(this.uiLayer!);
        modal.setPosition(40, 24, 0);
        modal.on(Input.EventType.TOUCH_END, (ev: EventTouch) => {
          ev.propagationStopped = true;
        });

        const titleLbl = this.createLabel(
          modal,
          `🔍 现场勘查特写 · 【${clue.label}】`,
          22,
          new Color(27, 79, 114, 255),
          620,
          Label.HorizontalAlign.CENTER,
          44
        );
        titleLbl.node.setPosition(0, 92, 0);

        const noteLbl = this.createLabel(
          modal,
          clue.note,
          18,
          new Color(56, 38, 24, 255),
          616,
          Label.HorizontalAlign.LEFT,
          112
        );
        noteLbl.node.setPosition(0, 10, 0);

        const replayBtn = this.createRoundedBox('InspectVoiceBtn', 156, 48, new Color(214, 234, 248, 255), new Color(36, 113, 163, 255), 2.5);
        replayBtn.setParent(modal);
        replayBtn.setPosition(-128, -88, 0);
        this.createLabel(replayBtn, '🔊 重听勘查', 16, new Color(27, 79, 114, 255), 144, Label.HorizontalAlign.CENTER, 36);
        replayBtn.on(Input.EventType.TOUCH_END, (ev: EventTouch) => {
          ev.propagationStopped = true;
          gameAudio.playVoice(this.clueVoiceId(ep.id, clue.id), {
            force: true,
            fallbackText: `${clue.label}：${clue.note}`,
            role: 'pupu',
            sharedFallbackKey: 'pupu_clue_found',
          });
        });

        const closeBtn = this.createRoundedBox('InspectCloseBtn', 236, 48, new Color(88, 214, 141, 255), new Color(61, 43, 31, 255), 3);
        closeBtn.setParent(modal);
        closeBtn.setPosition(90, -88, 0);
        this.createLabel(closeBtn, '✓ 收入证物袋', 19, new Color(40, 30, 20, 255), 216, Label.HorizontalAlign.CENTER, 38);
        closeBtn.on(Input.EventType.TOUCH_END, (ev: EventTouch) => {
          ev.propagationStopped = true;
          this.engine.closeInspectedClue();
          this.renderCurrentScreen();
        });
      }
    }
  }

  private renderDeduction() {
    this.setBackground('office');
    const epTag = String(this.engine.ep.id).padStart(2, '0');
    if (!this.engine.deductionSolved && !this.engine.lastDeductionExplain) {
      const steps = this.engine.hasEliminationBoard ? this.engine.getEliminationSteps() : [];
      const curPrompt = steps[this.engine.eliminationStepIdx]?.prompt ?? this.engine.ep.deduction.question;
      gameAudio.playVoice(`ep${epTag}_ded_q`, { fallbackText: curPrompt, role: 'pupu', sharedFallbackKey: 'pupu_deduction_prompt' });
    }
    if (this.engine.hasEliminationBoard) {
      this.renderEliminationBoard();
      return;
    }
    this.spawnActor('char_pupu', 0.14, 0.88, 0.44, { phase: 0 });

    const ded = this.engine.ep.deduction;
    const qBox = this.createRoundedBox('DedQuestion', 820, 62, new Color(255, 253, 247, 248), new Color(61, 43, 31, 255), 3);
    qBox.setParent(this.uiLayer!);
    qBox.setPosition(80, 214, 0);
    this.createLabel(qBox, `【核心推理】${ded.question}`, 17, new Color(61, 43, 31, 255), 784);

    const isFour = this.engine.shuffledDeductionOptions.length >= 4;
    const yList = isFour ? [138, 74, 10, -54] : [126, 50, -26];
    const cardH = isFour ? 54 : 62;
    const fontSize = isFour ? 14.5 : 15.5;
    this.engine.shuffledDeductionOptions.forEach((opt, idx) => {
      const picked = this.engine.deductionPickedId === opt.id;
      const bg =
        this.engine.deductionSolved && opt.ok
          ? new Color(88, 214, 141, 255)
          : picked && !opt.ok
            ? new Color(245, 183, 177, 255)
            : new Color(255, 255, 255, 248);
      const card = this.createRoundedBox(`DedOpt_${idx}`, 820, cardH, bg, new Color(61, 43, 31, 255), 2.8);
      card.setParent(this.uiLayer!);
      card.setPosition(80, yList[idx] ?? 126 - idx * 64, 0);
      this.createLabel(card, `${idx + 1}. ${opt.text}`, fontSize, new Color(61, 43, 31, 255), 786, Label.HorizontalAlign.LEFT);
      card.on(Node.EventType.TOUCH_END, () => {
        const prevWrong = this.engine.wrongGuesses;
        this.engine.submitDeduction(opt.id);
        gameAudio.playSfx(this.engine.wrongGuesses > prevWrong ? 'wrong' : 'correct');
        if (this.engine.lastDeductionExplain) {
          gameAudio.speakText(this.engine.lastDeductionExplain, 'pupu', {
            force: true,
            sharedFallbackKey: this.engine.wrongGuesses > prevWrong ? 'pupu_wrong_try_again' : 'pupu_deduction_correct',
          });
        }
        this.renderCurrentScreen();
      });
    });

    if (this.engine.lastDeductionExplain) {
      const expBox = this.createRoundedBox(
        'DedExplainCard',
        820,
        64,
        this.engine.deductionSolved ? new Color(224, 250, 228, 252) : new Color(255, 244, 232, 252),
        this.engine.deductionSolved ? new Color(30, 132, 73, 255) : new Color(192, 57, 43, 255),
        2.5
      );
      expBox.setParent(this.uiLayer!);
      expBox.setPosition(80, isFour ? -124 : -106, 0);
      this.createLabel(
        expBox,
        `🕵️ 呼噜宝推理说明：${this.engine.lastDeductionExplain}`,
        14,
        new Color(56, 38, 24, 255),
        788,
        Label.HorizontalAlign.LEFT,
        56
      );
    }

    if (this.engine.deductionSolved) {
      this.createButton('推理成立！进入指认嫌疑人 ›', 80, -194, 320, 48, new Color(88, 214, 141, 255), () => {
        const ok = this.engine.enterSuspectLineup();
        if (ok) this.renderCurrentScreen();
        else this.syncToastAndCoins();
      });
    }
  }

  private renderEliminationBoard() {
    this.spawnActor('char_pupu', 0.11, 0.88, 0.40, { phase: 0 });
    const steps = this.engine.getEliminationSteps();
    const curStep = steps[this.engine.eliminationStepIdx];
    const solved = this.engine.deductionSolved;

    const promptText = solved
      ? `排除完成！你已用证言与证物袋记录排除了 ${steps.length} 位清白嫌疑人，只剩 1 位未排除对象——点击下方按钮亲自指认！`
      : curStep.prompt;
    const promptBox = this.createRoundedBox(
      'ElimPrompt',
      880,
      74,
      solved ? new Color(224, 250, 228, 250) : new Color(255, 253, 247, 250),
      solved ? new Color(30, 132, 73, 255) : new Color(61, 43, 31, 255),
      3
    );
    promptBox.setParent(this.uiLayer!);
    promptBox.setPosition(120, 210, 0);
    this.createLabel(promptBox, promptText, 17, new Color(56, 38, 24, 255), 840, Label.HorizontalAlign.LEFT, 62);

    const suspects = this.engine.shuffledSuspects.length
      ? this.engine.shuffledSuspects
      : this.engine.ep.suspects;
    const cols = 2;
    const cardW = 418;
    const cardH = 114;
    const stepX = 446;
    const startX = 120 - stepX / 2;

    suspects.forEach((s: EpisodeSuspect, idx: number) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cx = startX + col * stepX;
      const cy = row === 0 ? 96 : -32;
      const eliminated = Boolean(this.engine.eliminatedSuspectIds[s.id]);
      const cardBg = eliminated
        ? new Color(224, 250, 228, 248)
        : solved
          ? new Color(255, 243, 205, 250)
          : new Color(255, 250, 238, 248);
      const cardBorder = eliminated
        ? new Color(30, 132, 73, 255)
        : solved
          ? new Color(214, 137, 16, 255)
          : new Color(88, 62, 42, 255);

      const card = this.createRoundedBox(`ElimCard_${s.id}`, cardW, cardH, cardBg, cardBorder, 2.8);
      card.setParent(this.uiLayer!);
      card.setPosition(cx, cy, 0);

      const elCanonKey = resolveCanonicalCharKey(s.id);
      this.addPortraitSprite(card, SUPPORTING_VECTOR_KEYS[elCanonKey] ? elCanonKey : s.key, -148, 0, 82, 96);

      const nameLbl = this.createLabel(card, s.name, 20, new Color(56, 38, 24, 255), 278, Label.HorizontalAlign.LEFT, 30);
      nameLbl.node.setPosition(48, 30, 0);

      const roleLbl = this.createLabel(card, s.role, 14, new Color(110, 82, 58, 255), 278, Label.HorizontalAlign.LEFT, 24);
      roleLbl.node.setPosition(48, 2, 0);

      const statusText = eliminated
        ? '✓ 已排除嫌疑'
        : solved
          ? '⚠ 唯一未排除（请前往指认）'
          : '▶ 点击排除这位嫌疑人';
      const statusColor = eliminated
        ? new Color(30, 132, 73, 255)
        : solved
          ? new Color(183, 110, 11, 255)
          : new Color(36, 113, 163, 255);
      const statusLbl = this.createLabel(card, statusText, 15, statusColor, 278, Label.HorizontalAlign.LEFT, 26);
      statusLbl.node.setPosition(48, -28, 0);

      card.on(Input.EventType.TOUCH_END, () => {
        const prevWrong = this.engine.wrongGuesses;
        this.engine.submitElimination(s.id);
        gameAudio.playSfx(this.engine.wrongGuesses > prevWrong ? 'wrong' : 'correct');
        if (this.engine.lastDeductionExplain) {
          gameAudio.speakText(this.engine.lastDeductionExplain, 'pupu', {
            force: true,
            sharedFallbackKey: this.engine.wrongGuesses > prevWrong ? 'pupu_wrong_try_again' : 'pupu_deduction_correct',
          });
        }
        this.renderCurrentScreen();
      });
    });

    if (this.engine.lastDeductionExplain) {
      const expBox = this.createRoundedBox(
        'ElimExplainCard',
        880,
        58,
        solved ? new Color(224, 250, 228, 252) : new Color(255, 249, 234, 252),
        solved ? new Color(30, 132, 73, 255) : new Color(180, 105, 14, 255),
        2.5
      );
      expBox.setParent(this.uiLayer!);
      expBox.setPosition(120, -132, 0);
      this.createLabel(
        expBox,
        `🕵️ 呼噜宝排除解析：${this.engine.lastDeductionExplain}`,
        13.5,
        new Color(56, 38, 24, 255),
        844,
        Label.HorizontalAlign.LEFT,
        50
      );
    }

    if (solved) {
      this.createButton('排除完成！进入指认嫌疑人 ›', 120, -200, 336, 48, new Color(88, 214, 141, 255), () => {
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
    const cardW = cols === 2 ? 418 : 292;
    const cardH = 136;
    const stepX = cols === 2 ? 446 : 308;
    const startX = 120 - ((cols - 1) * stepX) / 2;

    const hdr = this.createRoundedBox('SuspectHdr', 820, 48, new Color(255, 250, 236, 248), new Color(88, 62, 42, 255), 2.5);
    hdr.setParent(this.uiLayer!);
    hdr.setPosition(120, 224, 0);
    const hdrText = this.engine.hasEliminationBoard
      ? '请结合你的排除法结论与证物袋记录，点击指认唯一真凶：'
      : `已询问全部 ${suspects.length} 位嫌疑人口供！请结合物证指认唯一真凶：`;
    this.createLabel(hdr, hdrText, 18, new Color(58, 38, 22, 255), 788, Label.HorizontalAlign.CENTER, 36);
    if (!this.engine.lastLineupExplain) {
      gameAudio.speakText(`呼噜宝：${hdrText}`, 'pupu', { sharedFallbackKey: 'pupu_lineup_prompt' });
    }

    const hideTrait = this.engine.hasEliminationBoard;

    suspects.forEach((s: EpisodeSuspect, idx: number) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cx = startX + col * stepX;
      const cy = row === 0 ? 104 : -54;
      const pickedWrong = this.engine.suspectPicked === s.name && !s.isCulprit;
      const card = this.createRoundedBox(
        `SuspectCard_${idx}`,
        cardW,
        cardH,
        pickedWrong ? new Color(250, 219, 216, 248) : new Color(255, 250, 238, 248),
        pickedWrong ? new Color(176, 58, 46, 255) : new Color(88, 62, 42, 255),
        2.8
      );
      card.setParent(this.uiLayer!);
      card.setPosition(cx, cy, 0);

      const portraitW = cols === 2 ? 92 : 72;
      const portraitH = cols === 2 ? 108 : 98;
      const portraitX = -cardW / 2 + portraitW / 2 + 16;
      const lnCanonKey = resolveCanonicalCharKey(s.id);
      this.addPortraitSprite(card, SUPPORTING_VECTOR_KEYS[lnCanonKey] ? lnCanonKey : s.key, portraitX, 0, portraitW, portraitH);

      const textX = portraitW / 2 + 12;
      const textW = cardW - portraitW - 42;
      const nameLbl = this.createLabel(card, s.name, cols === 2 ? 21 : 18, new Color(56, 38, 24, 255), textW, Label.HorizontalAlign.LEFT, 32);
      nameLbl.node.setPosition(textX, hideTrait ? 32 : 42, 0);

      const roleLbl = this.createLabel(card, s.role, cols === 2 ? 15 : 13, new Color(110, 82, 58, 255), textW, Label.HorizontalAlign.LEFT, 24);
      roleLbl.node.setPosition(textX, hideTrait ? 2 : 16, 0);

      if (!hideTrait) {
        const traitLbl = this.createLabel(card, s.trait, cols === 2 ? 12.5 : 11, new Color(86, 64, 46, 255), textW, Label.HorizontalAlign.LEFT, 40);
        traitLbl.node.setPosition(textX, -16, 0);
      }

      const actionLbl = this.createLabel(
        card,
        pickedWrong ? '✗ 已排除' : '▶ 点击指认为真凶',
        cols === 2 ? 15 : 14,
        pickedWrong ? new Color(176, 58, 46, 255) : new Color(36, 113, 163, 255),
        textW,
        Label.HorizontalAlign.LEFT,
        26
      );
      actionLbl.node.setPosition(textX, hideTrait ? -32 : -46, 0);

      card.on(Input.EventType.TOUCH_END, () => {
        const ok = this.engine.pickSuspect(s);
        gameAudio.playSfx(ok ? 'correct' : 'wrong');
        if (ok) {
          this.pendingAccuseExplain = this.engine.lastLineupExplain;
        }
        if (this.engine.lastLineupExplain) {
          gameAudio.speakText(this.engine.lastLineupExplain, 'pupu', {
            force: true,
            sharedFallbackKey: ok ? 'pupu_accuse_locked' : 'pupu_wrong_try_again',
          });
        }
        this.renderCurrentScreen();
      });
    });

    if (this.engine.lastLineupExplain) {
      const expBox = this.createRoundedBox(
        'LineupExplainCard',
        860,
        64,
        new Color(255, 244, 232, 252),
        new Color(192, 57, 43, 255),
        2.5
      );
      expBox.setParent(this.uiLayer!);
      expBox.setPosition(120, -196, 0);
      this.createLabel(
        expBox,
        `🕵️ 呼噜宝排查说明：${this.engine.lastLineupExplain}`,
        14,
        new Color(120, 40, 31, 255),
        824,
        Label.HorizontalAlign.LEFT,
        56
      );
    }
  }

  private renderContradiction() {
    const ep = this.engine.ep;
    this.setBackground(ep.investigateScene);
    this.spawnActor('char_pupu', 0.18, 0.88, 0.48, { phase: 0 });
    this.spawnActor(ep.culpritKey, 0.82, 0.88, 0.46, { flipX: true, phase: 1.4 });

    // Phase A: Detective explains WHY we accused this suspect (voice + text) before Round 1 starts!
    if (this.pendingAccuseExplain) {
      const reasonText = this.pendingAccuseExplain;
      const panel = this.createRoundedBox('AccuseExplainPanel', 740, 210, new Color(255, 253, 244, 252), new Color(36, 113, 163, 255), 3.5);
      panel.setParent(this.uiLayer!);
      panel.setPosition(40, 62, 0);
      const hdr = this.createLabel(panel, `🕵️ 呼噜宝指认依据 · 锁定「${ep.culpritName}」`, 21, new Color(27, 79, 114, 255), 690, Label.HorizontalAlign.LEFT, 34);
      hdr.node.setPosition(0, 72, 0);
      const body = this.createLabel(panel, reasonText, 17, new Color(56, 38, 24, 255), 690, Label.HorizontalAlign.LEFT, 128);
      body.node.setPosition(0, -14, 0);

      this.createButton('🔊 重听依据', -110, -110, 180, 48, new Color(214, 234, 248, 255), () => {
        gameAudio.speakText(reasonText, 'pupu', { force: true, sharedFallbackKey: 'pupu_accuse_locked' });
      });
      this.createButton('开始当面对峙 ›', 150, -110, 240, 50, new Color(245, 176, 65, 255), () => {
        this.pendingAccuseExplain = null;
        this.renderCurrentScreen();
      });
      return;
    }

    // Phase B: Active Contradiction Round
    const round = ep.contraRounds[this.engine.contraRound] ?? ep.contraRounds[0];
    const culpritRole = this.roleFromKey(ep.culpritKey);
    if (!this.engine.contraSolved && !this.engine.lastContraExplain) {
      const epTag = String(ep.id).padStart(2, '0');
      gameAudio.playVoice(`ep${epTag}_contra_${this.engine.contraRound}`, {
        fallbackText: round.lie,
        role: culpritRole,
      });
    }

    const stmt = this.createRoundedBox('Statement', 680, 82, new Color(255, 253, 247, 248), new Color(61, 43, 31, 255), 3);
    stmt.setParent(this.uiLayer!);
    stmt.setPosition(40, 198, 0);
    const lieText =
      round.lie.startsWith(`${ep.culpritName}：`) || round.lie.startsWith(`${ep.culpritName}:`)
        ? round.lie
        : `${ep.culpritName}：${round.lie}`;
    this.createLabel(stmt, lieText, 18, new Color(61, 43, 31, 255), 644, Label.HorizontalAlign.LEFT, 70);

    if (this.engine.contraSolved) {
      const burst = this.createRoundedBox('Burst', 236, 44, new Color(255, 82, 82, 255), new Color(61, 43, 31, 255), 3.5);
      burst.setParent(this.uiLayer!);
      burst.setPosition(40, 122, 0);
      this.createLabel(burst, '呼噜！等等！', 24, new Color(255, 255, 255, 255), 216);

      if (this.engine.lastContraExplain) {
        const expBox = this.createRoundedBox('ContraWinExplain', 720, 96, new Color(228, 250, 232, 252), new Color(30, 132, 73, 255), 3);
        expBox.setParent(this.uiLayer!);
        expBox.setPosition(40, 38, 0);
        this.createLabel(
          expBox,
          `🕵️ 呼噜宝破案解析：${this.engine.lastContraExplain}`,
          15,
          new Color(30, 82, 46, 255),
          686,
          Label.HorizontalAlign.LEFT,
          84
        );
      }

      const isLast = this.engine.contraRound >= ep.contraRounds.length - 1;
      this.createButton('🔊 重听解析', -120, -48, 164, 44, new Color(214, 234, 248, 255), () => {
        if (this.engine.lastContraExplain) {
          gameAudio.speakText(this.engine.lastContraExplain, 'pupu', { force: true, sharedFallbackKey: 'pupu_contra_objection' });
        }
      });
      this.createButton(
        isLast ? `终极机关：${ep.puzzleTitle} ›` : `继续第 ${this.engine.contraRound + 2} 轮质问 ›`,
        150,
        -48,
        286,
        46,
        new Color(245, 176, 65, 255),
        () => {
          this.engine.nextContradictionOrMaze();
          this.renderCurrentScreen();
        }
      );
    } else if (this.engine.lastContraExplain) {
      const hintBox = this.createRoundedBox('ContraWrongExplain', 720, 86, new Color(255, 244, 232, 252), new Color(192, 57, 43, 255), 2.8);
      hintBox.setParent(this.uiLayer!);
      hintBox.setPosition(40, 88, 0);
      this.createLabel(
        hintBox,
        `🕵️ 呼噜宝逻辑提醒：${this.engine.lastContraExplain}`,
        14.5,
        new Color(146, 43, 33, 255),
        686,
        Label.HorizontalAlign.LEFT,
        76
      );
    }

    // Evidence cards with recorded fact snippet (strong logical correlation with the lie!)
    const evList = this.engine.shuffledContraEvidences[this.engine.contraRound] ?? round.evidences;
    const isFourEv = evList.length >= 4;
    evList.forEach((ev, idx) => {
      const bg = this.engine.contraSolved && ev.ok ? new Color(88, 214, 141, 255) : new Color(255, 255, 255, 248);
      const x = isFourEv ? ((idx % 2) === 0 ? -90 : 250) : -170 + idx * 290;
      const y = isFourEv ? (Math.floor(idx / 2) === 0 ? -156 : -234) : -214;
      const w = isFourEv ? 324 : 276;
      const h = isFourEv ? 66 : 80;
      const noteRaw = this.engine.getClueNote(ev.clueId);
      const shortNote = noteRaw.length > 26 ? `${noteRaw.slice(0, 26)}…` : noteRaw;
      const btnLabel = shortNote ? `证物：${ev.label}
${shortNote}` : `证物：${ev.label}`;
      const btn = this.createRoundedBox(`EvCard_${idx}`, w, h, bg, new Color(61, 43, 31, 255), 2.8);
      btn.setParent(this.uiLayer!);
      btn.setPosition(x, y, 0);
      this.createLabel(btn, btnLabel, isFourEv ? 13 : 13.5, new Color(56, 38, 24, 255), w - 20, Label.HorizontalAlign.LEFT, h - 10);
      btn.on(Node.EventType.TOUCH_END, () => {
        const ok = this.engine.submitEvidence(ev.clueId);
        gameAudio.playSfx(ok ? 'correct' : 'wrong');
        if (this.engine.lastContraExplain) {
          gameAudio.speakText(this.engine.lastContraExplain, 'pupu', {
            force: true,
            sharedFallbackKey: ok ? 'pupu_contra_objection' : 'pupu_contra_wrong',
          });
        }
        this.renderCurrentScreen();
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
      boostUsed: this.engine.puzzleBoostUsed,
      onBoost: () => {
        const r = this.engine.usePuzzleBoost();
        gameAudio.playSfx(r.ok ? 'hint' : 'wrong');
        this.renderCurrentScreen();
      },
      onAction: (act) => {
        const res = this.engine.doPuzzleAction(act);
        if (res.changed) this.renderCurrentScreen();
        else this.syncToastAndCoins();
      },
      onReroll: () => {
        if (this.engine.playgroundMode) {
          this.engine.startRandomPlaygroundPuzzle();
        } else {
          const picked = this.engine.rerollStoryPuzzle();
          if (!picked) gameAudio.playSfx('wrong');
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
    gameAudio.playSfx(isWin ? 'win_fanfare' : 'fail_boing');
    if (!this.engine.playgroundMode) {
      if (isWin) {
        const epTag = String(this.engine.ep.id).padStart(2, '0');
        gameAudio.playVoice(`ep${epTag}_tease`, {
          fallbackText: `案情大白！${this.engine.ep.title}顺利结案！${this.engine.ep.continuityTease}`,
          role: 'pupu',
          sharedFallbackKey: 'pupu_case_win',
        });
      } else {
        gameAudio.speakText(`别灰心，重新整理一下线索再来挑战吧！${this.engine.failReason}`, 'pupu', {
          force: true,
          sharedFallbackKey: 'pupu_case_fail',
        });
      }
    }
    if (this.engine.playgroundMode && this.engine.activePuzzle) {
      const p = this.engine.activePuzzle;
      this.spawnActor('char_brown', 0.28, 0.87, 0.44, { phase: 0.6 });
      this.spawnActor('char_pupu', 0.50, 0.88, 0.54, { phase: 0 });
      this.spawnActor('char_thief', 0.74, 0.87, 0.44, { flipX: true, dim: isWin, phase: 1.8 });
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
      const rew = this.engine.lastReward;
      const coinTxt = rew && rew.totalCoinsEarned > 0 ? ` ｜ 🪙 +${rew.totalCoinsEarned} 币` : '';
      this.createLabel(
        banner,
        isWin
          ? `🎉 挑战成功！【#${p.meta.index} ${p.meta.title}】得分 ${this.engine.detectiveScore}${coinTxt}（${this.engine.playgroundClearedCount}/100）`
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
      this.createButton('回 100 关游乐场', 330, -DESIGN_H / 2 + 100, 210, 52, new Color(93, 173, 226, 255), () => {
        this.engine.openPlayground(p.meta.category);
        this.renderCurrentScreen();
      });
      return;
    }
    this.spawnActor('char_brown', 0.28, 0.87, 0.44, { phase: 0.6 });
    this.spawnActor('char_pupu', 0.50, 0.88, 0.54, { phase: 0 });
    this.spawnActor(this.engine.ep.culpritKey, 0.74, 0.87, 0.44, { flipX: true, dim: isWin, phase: 1.8 });

    const { score, deductionScore, puzzleScore, maxScore, tier } = this.engine.getScoreAndTier();
    const rew = this.engine.lastReward;
    const starStr = isWin && rew ? '★'.repeat(rew.stars) + '☆'.repeat(3 - rew.stars) : '☆☆☆';
    const coinBonusTxt = isWin && rew ? (rew.totalCoinsEarned > 0 ? ` ｜ 🪙 +${rew.totalCoinsEarned} 币` : ' ｜ 已领满本话星级奖') : '';

    const banner = this.createRoundedBox(
      'WinBanner',
      860,
      68,
      isWin ? new Color(255, 243, 209, 248) : new Color(250, 219, 216, 248),
      isWin ? new Color(61, 43, 31, 255) : new Color(176, 58, 46, 255),
      3.5
    );
    banner.setParent(this.uiLayer!);
    banner.setPosition(0, 206, 0);
    this.createLabel(
      banner,
      `${starStr} 评级 ${tier}（推理 ${deductionScore} + 机关 ${puzzleScore} = ${score}/${maxScore}）${coinBonusTxt}`,
      18,
      isWin ? new Color(61, 43, 31, 255) : new Color(146, 43, 33, 255),
      824
    );

    const rp = this.engine.getRankProgress();
    const rankLine = rp.next
      ? `${rp.current.badge} ${rp.current.title}（${this.engine.totalStars}★ · 距${rp.next.title}还差 ${rp.starsToNext}★）`
      : `${rp.current.badge} ${rp.current.title}（${this.engine.totalStars}★ · 已满级）`;
    const subText = isWin ? `${rankLine} ｜ ${this.engine.ep.continuityTease}` : `失败原因：${this.engine.failReason}`;
    const contBox = this.createRoundedBox(
      'ContinuityBox',
      860,
      58,
      new Color(255, 253, 247, 246),
      isWin ? new Color(36, 113, 163, 255) : new Color(176, 58, 46, 255),
      2.5
    );
    contBox.setParent(this.uiLayer!);
    contBox.setPosition(0, 128, 0);
    this.createLabel(contBox, subText, 15, isWin ? new Color(27, 79, 114, 255) : new Color(146, 43, 33, 255), 824);

    if (!isWin) {
      if (this.engine.activeBonusEp) {
        const curBonusId = this.engine.activeBonusEp.id;
        this.createButton('重玩本番外 ↻', -10, -DESIGN_H / 2 + 100, 230, 52, new Color(245, 176, 65, 255), () => {
          this.engine.startBonusEpisode(curBonusId, true);
          this.renderCurrentScreen();
        });
        this.createButton('回特别番外', 245, -DESIGN_H / 2 + 100, 180, 52, new Color(187, 143, 206, 255), () => {
          this.episodesViewMode = 'bonus';
          this.showScreen('episodes');
        });
        return;
      }
      // Failed: MUST replay, NEVER allow advancing to next episode!
      this.createButton('重新挑战本话 ↻', -10, -DESIGN_H / 2 + 100, 230, 52, new Color(245, 176, 65, 255), () => {
        this.engine.startEpisode(this.engine.epIndex, true);
        this.renderCurrentScreen();
      });
      this.createButton('回选集页', 245, -DESIGN_H / 2 + 100, 180, 52, new Color(93, 173, 226, 255), () => {
        this.episodesViewMode = 'main';
        this.showScreen('episodes');
      });
      return;
    }

    if (this.engine.activeBonusEp) {
      const curIdx = BONUS_EPISODES.findIndex((b) => b.id === this.engine.activeBonusEp!.id);
      const nextBonus = curIdx >= 0 && curIdx < BONUS_EPISODES.length - 1 ? BONUS_EPISODES[curIdx + 1] : null;
      if (nextBonus && this.engine.isBonusEpisodeUnlocked(nextBonus.id)) {
        this.createButton('下一篇番外 ›', -10, -DESIGN_H / 2 + 100, 220, 52, new Color(88, 214, 141, 255), () => {
          this.engine.startBonusEpisode(nextBonus.id);
          this.renderCurrentScreen();
        });
        this.createButton('回特别番外', 235, -DESIGN_H / 2 + 100, 180, 52, new Color(187, 143, 206, 255), () => {
          this.episodesViewMode = 'bonus';
          this.showScreen('episodes');
        });
      } else {
        this.createButton('回特别番外列表', -10, -DESIGN_H / 2 + 100, 230, 52, new Color(187, 143, 206, 255), () => {
          this.episodesViewMode = 'bonus';
          this.showScreen('episodes');
        });
        this.createButton('回主线选集', 245, -DESIGN_H / 2 + 100, 180, 52, new Color(93, 173, 226, 255), () => {
          this.episodesViewMode = 'main';
          this.showScreen('episodes');
        });
      }
      return;
    }

    const hasNext = this.engine.epIndex < EPISODES.length - 1;
    if (hasNext) {
      this.createButton(`进入第 ${this.engine.epIndex + 2} 话 ›`, -10, -DESIGN_H / 2 + 100, 220, 52, new Color(88, 214, 141, 255), () => {
        this.engine.startEpisode(this.engine.epIndex + 1);
        this.renderCurrentScreen();
      });
      this.createButton('回选集页', 235, -DESIGN_H / 2 + 100, 180, 52, new Color(93, 173, 226, 255), () => {
        this.episodesViewMode = 'main';
        this.showScreen('episodes');
      });
    } else {
      this.createButton('全部 300 话通关！回选集页', 110, -DESIGN_H / 2 + 100, 280, 52, new Color(93, 173, 226, 255), () => {
        this.episodesViewMode = 'main';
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

  private addPortraitSprite(
    parent: Node,
    key: string,
    x: number,
    y: number,
    boxW: number,
    boxH: number
  ): Node {
    const frame = this.createRoundedBox(
      `Portrait_${key}`,
      boxW,
      boxH,
      new Color(248, 240, 224, 255),
      new Color(145, 110, 78, 255),
      2
    );
    frame.setParent(parent);
    frame.setPosition(x, y, 0);

    const canonPortraitKey = resolveCanonicalCharKey(key);
    if (SUPPORTING_VECTOR_KEYS[canonPortraitKey] || SUPPORTING_VECTOR_KEYS[key]) {
      const vecPortraitKey = SUPPORTING_VECTOR_KEYS[canonPortraitKey] ? canonPortraitKey : key;
      const npcRelPath = resolveNpcRemotePath(vecPortraitKey);
      if (npcRelPath) remoteAssets.pin(npcRelPath);
      const cachedNpc = npcRelPath ? remoteAssets.getCached(npcRelPath) : null;
      const slot = new Node(`NpcPortraitSlot_${vecPortraitKey}`);
      slot.layer = Layers.Enum.UI_2D;
      slot.setParent(frame);
      slot.setPosition(0, 0, 0);

      const mountPortraitSprite = (sf: SpriteFrame) => {
        if (!remoteAssets.isUsableFrame(sf)) return;
        const spNode = new Node(`ComicPortrait_${key}`);
        spNode.layer = Layers.Enum.UI_2D;
        spNode.setParent(slot);
        const orig = sf.originalSize;
        const sc = Math.min((boxW - 10) / Math.max(1, orig.width), (boxH - 10) / Math.max(1, orig.height));
        spNode.addComponent(UITransform).setContentSize(orig.width, orig.height);
        const sp = spNode.addComponent(Sprite);
        sp.spriteFrame = sf;
        spNode.setScale(new Vec3(sc, sc, 1));
      };

      if (remoteAssets.isUsableFrame(cachedNpc)) {
        mountPortraitSprite(cachedNpc);
      } else {
        mountSupportingVectorPortrait(slot, key, 0, 0, boxW, boxH);
        if (npcRelPath) {
          remoteAssets.loadRemoteNpc(key).then((sf) => {
            if (!remoteAssets.isUsableFrame(sf) || !slot.isValid) return;
            remoteAssets.pin(npcRelPath);
            slot.destroyAllChildren();
            mountPortraitSprite(sf);
          });
        }
      }
      return frame;
    }

    const sf = this.frames[key];
    if (sf) {
      const spNode = new Node(`Sprite_${key}`);
      spNode.layer = Layers.Enum.UI_2D;
      spNode.setParent(frame);
      const orig = sf.originalSize;
      const scale = Math.min((boxW - 10) / Math.max(1, orig.width), (boxH - 10) / Math.max(1, orig.height));
      spNode.addComponent(UITransform).setContentSize(orig.width, orig.height);
      const sp = spNode.addComponent(Sprite);
      sp.spriteFrame = sf;
      spNode.setScale(new Vec3(scale, scale, 1));
    }
    return frame;
  }

  private createLabel(
    parent: Node,
    text: string,
    fontSize: number,
    color: Color,
    maxW: number,
    align: number = Label.HorizontalAlign.CENTER,
    maxH?: number
  ): Label {
    const node = new Node('Label');
    node.layer = Layers.Enum.UI_2D;
    node.setParent(parent);
    const lineCount = Math.max(1, text.split('\n').length);
    const boxH = maxH ?? Math.max(fontSize * 2.4, lineCount * fontSize * 1.5);
    node.addComponent(UITransform).setContentSize(maxW, boxH);
    const lbl = node.addComponent(Label);
    lbl.string = text;
    lbl.fontSize = fontSize;
    lbl.lineHeight = Math.round(fontSize * 1.32);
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
    btn.on(Node.EventType.TOUCH_END, () => {
      gameAudio.playSfx('button');
      onClick();
    });
    return btn;
  }

  private renderArchiveModal() {
    if (!this.uiLayer) return;
    const backdrop = this.createRoundedBox('ArchiveBackdrop', DESIGN_W, DESIGN_H, new Color(24, 18, 12, 128), new Color(0, 0, 0, 0), 0);
    backdrop.setParent(this.uiLayer);
    backdrop.setPosition(0, 0, 0);
    backdrop.on(Input.EventType.TOUCH_END, () => {
      this.archiveOpen = false;
      this.renderCurrentScreen();
    });

    const modal = this.createRoundedBox('ArchiveModal', 860, 468, new Color(255, 252, 244, 254), new Color(36, 113, 163, 255), 4);
    modal.setParent(this.uiLayer);
    modal.setPosition(40, 12, 0);
    modal.on(Input.EventType.TOUCH_END, (ev: EventTouch) => { ev.propagationStopped = true; });

    const rp = this.engine.getRankProgress();
    const title = this.createLabel(
      modal,
      `🏅 侦探档案 · ${rp.current.badge} ${rp.current.title}（累计 ${this.engine.totalStars} ★）`,
      21,
      new Color(27, 79, 114, 255),
      740,
      Label.HorizontalAlign.LEFT
    );
    title.node.setPosition(-36, 200, 0);

    const closeBtn = this.createRoundedBox('ArchiveCloseBtn', 44, 38, new Color(255, 235, 230, 250), new Color(61, 43, 31, 255), 2.5);
    closeBtn.setParent(modal);
    closeBtn.setPosition(392, 200, 0);
    this.createLabel(closeBtn, '✕', 20, new Color(61, 43, 31, 255), 36);
    closeBtn.on(Input.EventType.TOUCH_END, (ev: EventTouch) => {
      ev.propagationStopped = true;
      this.archiveOpen = false;
      this.renderCurrentScreen();
    });

    const progBarBg = this.createRoundedBox('RankProgBg', 780, 28, new Color(234, 240, 246, 255), new Color(145, 168, 190, 255), 2);
    progBarBg.setParent(modal);
    progBarBg.setPosition(0, 154, 0);
    const fillW = Math.max(18, Math.round((774 * rp.progressPct) / 100));
    const fillNode = new Node('RankProgFill');
    fillNode.layer = Layers.Enum.UI_2D;
    fillNode.setParent(progBarBg);
    const fg = fillNode.addComponent(Graphics);
    fg.fillColor = new Color(88, 214, 141, 255);
    fg.roundRect(-387, -11, fillW, 22, 8);
    fg.fill();
    const progText = rp.next
      ? `距离「${rp.next.badge} ${rp.next.title}」还差 ${rp.starsToNext} ★（晋升奖 +${rp.next.rewardCoins} 币）`
      : '🎉 已达成最高侦探衔位「传说呼噜神探」！';
    this.createLabel(progBarBg, progText, 14, new Color(40, 52, 66, 255), 756);

    DETECTIVE_RANKS.forEach((rk, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const cx = (col - 1) * 262;
      const cy = row === 0 ? 48 : -114;
      const unlocked = this.engine.totalStars >= rk.minStars;
      const isCur = rp.current.id === rk.id;
      const card = this.createRoundedBox(
        `RankCard_${rk.id}`,
        244,
        140,
        isCur ? new Color(255, 243, 205, 255) : unlocked ? new Color(228, 250, 232, 250) : new Color(238, 236, 232, 244),
        isCur ? new Color(214, 137, 16, 255) : unlocked ? new Color(42, 146, 72, 255) : new Color(165, 160, 154, 255),
        isCur ? 3.5 : 2.2
      );
      card.setParent(modal);
      card.setPosition(cx, cy, 0);
      const st = isCur ? '★ 当前段位' : unlocked ? '✓ 已达成' : `需 ${rk.minStars} ★ 解锁`;
      const bonus = rk.rewardCoins > 0 ? `晋升奖励：+${rk.rewardCoins} 币` : '初始侦探衔位';
      this.createLabel(
        card,
        `${rk.badge} ${rk.title}\n${st}\n${bonus}`,
        15,
        unlocked ? new Color(56, 38, 24, 255) : new Color(120, 116, 110, 255),
        224
      );
    });
  }

  private renderShopModal() {
    if (!this.uiLayer) return;
    const backdrop = this.createRoundedBox('ShopBackdrop', DESIGN_W, DESIGN_H, new Color(24, 18, 12, 128), new Color(0, 0, 0, 0), 0);
    backdrop.setParent(this.uiLayer);
    backdrop.setPosition(0, 0, 0);
    backdrop.on(Input.EventType.TOUCH_END, () => {
      this.shopOpen = false;
      this.renderCurrentScreen();
    });

    const modal = this.createRoundedBox('ShopModal', 860, 468, new Color(255, 252, 244, 254), new Color(180, 105, 14, 255), 4);
    modal.setParent(this.uiLayer);
    modal.setPosition(40, 12, 0);
    modal.on(Input.EventType.TOUCH_END, (ev: EventTouch) => { ev.propagationStopped = true; });

    const title = this.createLabel(
      modal,
      `🛍️ 呼噜宝侦探小铺 ｜ 当前余额：🪙 ${this.engine.coins} 币`,
      21,
      new Color(160, 88, 10, 255),
      740,
      Label.HorizontalAlign.LEFT
    );
    title.node.setPosition(-36, 200, 0);

    const closeBtn = this.createRoundedBox('ShopCloseBtn', 44, 38, new Color(255, 235, 230, 250), new Color(61, 43, 31, 255), 2.5);
    closeBtn.setParent(modal);
    closeBtn.setPosition(392, 200, 0);
    this.createLabel(closeBtn, '✕', 20, new Color(61, 43, 31, 255), 36);
    closeBtn.on(Input.EventType.TOUCH_END, (ev: EventTouch) => {
      ev.propagationStopped = true;
      this.shopOpen = false;
      this.renderCurrentScreen();
    });

    SHOP_CATEGORIES.forEach((cat, idx) => {
      const sel = this.shopCategory === cat.id;
      const tab = this.createRoundedBox(
        `ShopTab_${cat.id}`,
        240,
        42,
        sel ? new Color(245, 176, 65, 255) : new Color(255, 248, 232, 248),
        new Color(61, 43, 31, 255),
        sel ? 3 : 2
      );
      tab.setParent(modal);
      tab.setPosition((idx - 1) * 260, 146, 0);
      this.createLabel(tab, cat.label, 16, sel ? new Color(255, 255, 255, 255) : new Color(61, 43, 31, 255), 226);
      tab.on(Input.EventType.TOUCH_END, (ev: EventTouch) => {
        ev.propagationStopped = true;
        gameAudio.playSfx('page_flip');
        this.shopCategory = cat.id;
        this.renderCurrentScreen();
      });
    });

    const items = SHOP_ITEMS.filter((it) => it.category === this.shopCategory);
    items.forEach((it, idx) => {
      const owned = Boolean(this.engine.ownedShopItems[it.id]);
      const active =
        (it.category === 'magnifier' && this.engine.equippedMagnifier === it.id) ||
        (it.category === 'accessory' && this.engine.equippedAccessory === it.id) ||
        (it.category === 'office_decor' && this.engine.placedDecorIds.includes(it.id));
      const card = this.createRoundedBox(
        `ShopCard_${it.id}`,
        250,
        286,
        active ? new Color(228, 250, 232, 254) : new Color(255, 250, 240, 254),
        active ? new Color(39, 174, 96, 255) : new Color(120, 92, 66, 255),
        active ? 3.5 : 2.5
      );
      card.setParent(modal);
      card.setPosition((idx - 1) * 268, -42, 0);

      const iconLbl = this.createLabel(card, it.icon, 44, new Color(61, 43, 31, 255), 200, Label.HorizontalAlign.CENTER, 62);
      iconLbl.node.setPosition(0, 92, 0);

      const nameLbl = this.createLabel(card, it.name, 18, new Color(56, 38, 24, 255), 226, Label.HorizontalAlign.CENTER, 32);
      nameLbl.node.setPosition(0, 34, 0);

      const descLbl = this.createLabel(card, it.desc, 13, new Color(96, 76, 56, 255), 220, Label.HorizontalAlign.CENTER, 68);
      descLbl.node.setPosition(0, -24, 0);

      let btnText = `🪙 购买 (${it.price} 币)`;
      let btnBg = this.engine.coins >= it.price ? new Color(245, 176, 65, 255) : new Color(214, 212, 208, 255);
      if (owned) {
        if (it.category === 'office_decor') {
          btnText = active ? '✓ 已摆出 (点击收起)' : '▶ 摆到大厅/事务所';
          btnBg = active ? new Color(169, 223, 191, 255) : new Color(93, 173, 226, 255);
        } else {
          btnText = active ? '✓ 已装备' : '▶ 点击装备';
          btnBg = active ? new Color(169, 223, 191, 255) : new Color(93, 173, 226, 255);
        }
      }
      const actionBtn = this.createRoundedBox(`ShopBuy_${it.id}`, 206, 44, btnBg, new Color(61, 43, 31, 255), 2.5);
      actionBtn.setParent(card);
      actionBtn.setPosition(0, -104, 0);
      this.createLabel(actionBtn, btnText, 15, new Color(48, 32, 18, 255), 194);
      actionBtn.on(Input.EventType.TOUCH_END, (ev: EventTouch) => {
        ev.propagationStopped = true;
        const res = this.engine.buyOrEquipShopItem(it.id);
        gameAudio.playSfx(res.ok ? 'clue_found' : 'wrong');
        this.renderCurrentScreen();
      });
    });
  }

  private renderDevReadingOverlay() {
    if (!this.uiLayer) return;
    const ep = this.engine.ep;
    const s = this.engine.screen;

    // 1. Live visual QA overlay on investigation scenes
    if (s === 'bakery_photo' && this.devShowHitboxDebug) {
      const warnings: string[] = [];
      if (ep.id !== 1 && (ep.mainScene === 'bakery' || ep.investigateScene === 'bakery')) {
        warnings.push('复用第1话污染厨房图');
      }
      for (const c of ep.clues) {
        const hb = c.hitboxes[Math.floor(c.hitboxes.length / 2)] ?? c.hitboxes[0];
        if (!hb) continue;
        const propId = resolveVectorPropFromLabel(c.label);
        const isCrate = propId === 'crate';
        const isPupuOverlap = hb.rx > 0.82 && hb.ry > 0.72;
        const isHighFloat = (ep.investigateScene === 'town' && hb.ry < 0.56) || (ep.investigateScene === 'bakery_clean' && hb.ry < 0.54);
        const bad = isCrate || isPupuOverlap || isHighFloat;
        if (isCrate) warnings.push(`${c.id}:回退crate`);
        if (isPupuOverlap) warnings.push(`${c.id}:遮挡呼噜宝`);
        if (isHighFloat) warnings.push(`${c.id}:高空悬浮`);

        const x = (hb.rx - 0.5) * DESIGN_W;
        const y = (0.5 - hb.ry) * DESIGN_H;
        const ring = new Node(`DevHB_${c.id}`);
        ring.layer = Layers.Enum.UI_2D;
        ring.setParent(this.uiLayer);
        ring.setPosition(x, y, 0);
        const g = ring.addComponent(Graphics);
        const col = bad ? new Color(231, 76, 60, 235) : new Color(52, 152, 219, 220);
        g.fillColor = new Color(col.r, col.g, col.b, 38);
        g.circle(0, 0, Math.max(24, hb.r * DESIGN_H * 0.55));
        g.fill();
        g.strokeColor = col;
        g.lineWidth = 2.2;
        g.circle(0, 0, Math.max(24, hb.r * DESIGN_H * 0.55));
        g.stroke();

        const tag = this.createRoundedBox(`DevTag_${c.id}`, 176, 30, new Color(34, 42, 52, 224), col, 1.5);
        tag.setParent(this.uiLayer);
        const tagY = hb.ry > 0.78 ? y + 36 : y - 34;
        const tagX = Math.max(-520, Math.min(520, x));
        tag.setPosition(tagX, tagY, 0);
        const shortLbl = c.label.length > 6 ? c.label.slice(0, 6) : c.label;
        const flag = isCrate ? '⚠crate' : propId;
        this.createLabel(tag, `${shortLbl} [${flag}] (${hb.rx.toFixed(2)},${hb.ry.toFixed(2)})`, 10.5, new Color(255, 255, 255, 255), 168, Label.HorizontalAlign.CENTER, 26);
      }

      if (warnings.length > 0) {
        const warnBar = this.createRoundedBox('DevWarnBar', 680, 26, new Color(192, 57, 43, 236), new Color(255, 255, 255, 255), 1.5);
        warnBar.setParent(this.uiLayer);
        warnBar.setPosition(110, 224, 0);
        const txt = `⚠ 自动检出 ${warnings.length} 项异常: ${warnings.slice(0, 3).join(' | ')}`;
        this.createLabel(warnBar, txt, 12, new Color(255, 255, 255, 255), 664, Label.HorizontalAlign.CENTER, 24);
      }
    }

    // 2. Non-blocking compact top toolbar (right of ‹ 返回大厅, clear of TopHud, FPS, clues & actors)
    const bar = this.createRoundedBox('DevReadingBar', 1010, 34, new Color(28, 38, 48, 228), new Color(245, 200, 96, 255), 1.8);
    bar.setParent(this.uiLayer);
    bar.setPosition(110, 264, 0);
    bar.on(Input.EventType.TOUCH_END, (e: EventTouch) => { e.propagationStopped = true; });

    const makeDevBtn = (name: string, label: string, bx: number, bw: number, active: boolean, onTap: () => void) => {
      const b = this.createRoundedBox(
        name,
        bw,
        24,
        active ? new Color(245, 176, 65, 255) : new Color(56, 72, 88, 242),
        new Color(255, 255, 255, 215),
        1.1
      );
      b.setParent(bar);
      b.setPosition(bx, 0, 0);
      this.createLabel(b, label, 11.5, new Color(255, 255, 255, 255), bw - 6, Label.HorizontalAlign.CENTER, 22);
      b.on(Input.EventType.TOUCH_END, (e: EventTouch) => {
        e.propagationStopped = true;
        onTap();
      });
    };

    makeDevBtn('DevPrevEp', '‹ 上一话', -458, 70, false, () => {
      const prev = (this.engine.epIndex - 1 + EPISODES.length) % EPISODES.length;
      const curScreen = this.engine.screen;
      this.engine.startEpisode(prev, true);
      this.engine.screen = curScreen;
      this.renderCurrentScreen();
    });

    const infoLbl = this.createLabel(
      bar,
      this.formatDevSceneInfo(),
      11.5,
      this.bgRemoteStatus === 'loaded'
        ? new Color(130, 238, 170, 255)
        : this.bgRemoteStatus === 'failed'
          ? new Color(255, 138, 128, 255)
          : new Color(255, 232, 162, 255),
      138,
      Label.HorizontalAlign.CENTER,
      22
    );
    infoLbl.node.setPosition(-350, 0, 0);
    this.devInfoLabel = infoLbl;

    makeDevBtn('DevNextEp', '下一话 ›', -242, 70, false, () => {
      const next = (this.engine.epIndex + 1) % EPISODES.length;
      const curScreen = this.engine.screen;
      this.engine.startEpisode(next, true);
      this.engine.screen = curScreen;
      this.renderCurrentScreen();
    });

    const stages: { label: string; screen: ScreenId }[] = [
      { label: '接案', screen: 'office' },
      { label: '剧场', screen: 'story' },
      { label: '走访', screen: 'town_explore' },
      { label: '勘查', screen: 'bakery_photo' },
      { label: '推理', screen: 'deduction' },
      { label: '指认', screen: 'suspect_lineup' },
      { label: '迷宫', screen: 'maze' },
    ];
    stages.forEach((st, idx) => {
      makeDevBtn(`DevSt_${st.screen}`, st.label, -160 + idx * 58, 52, s === st.screen, () => {
        this.engine.screen = st.screen;
        this.renderCurrentScreen();
      });
    });

    makeDevBtn('DevToggleHB', this.devShowHitboxDebug ? '热区:开' : '热区:关', 298, 68, this.devShowHitboxDebug, () => {
      this.devShowHitboxDebug = !this.devShowHitboxDebug;
      this.renderCurrentScreen();
    });

    makeDevBtn('DevExit', '退出阅读', 428, 82, false, () => {
      this.devReadingMode = false;
      this.engine.screen = 'hub';
      this.renderCurrentScreen();
    });
  }
}
