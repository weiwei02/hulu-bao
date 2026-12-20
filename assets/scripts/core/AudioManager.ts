import { assetManager, AudioClip, AudioSource, Node, input, Input, sys } from 'cc';
import { getRemoteBaseUrl, COS_CONFIG } from './RemoteAssetManager';
import type { VoiceRole, SharedVoiceKey } from './VoiceCatalog';
import {
  SHARED_VOICE_POOL,
  SHARED_VOICE_KEYS,
  normalizeVoiceText,
  hashVoiceText,
  buildSharedVoicePath,
  buildHashedVoicePath,
  buildLegacyVoicePath,
} from './VoiceCatalog';

export type { VoiceRole, SharedVoiceKey };
export { SHARED_VOICE_POOL, hashVoiceText };

export type SfxKey =
  | 'tap'
  | 'button'
  | 'page_flip'
  | 'popup'
  | 'clue_found'
  | 'distractor'
  | 'correct'
  | 'wrong'
  | 'coin'
  | 'bell'
  | 'hint'
  | 'sparkle'
  | 'win_fanfare'
  | 'fail_boing';

const ALL_SFX_KEYS: SfxKey[] = [
  'tap',
  'button',
  'page_flip',
  'popup',
  'clue_found',
  'distractor',
  'correct',
  'wrong',
  'coin',
  'bell',
  'hint',
  'sparkle',
  'win_fanfare',
  'fail_boing',
];

const ROLE_TTS_PROFILE: Record<VoiceRole, { pitch: number; rate: number }> = {
  pupu: { pitch: 1.18, rate: 1.08 },
  brown: { pitch: 0.96, rate: 1.02 },
  police: { pitch: 0.84, rate: 1.0 },
  thief: { pitch: 1.05, rate: 1.06 },
  baker: { pitch: 0.92, rate: 1.0 },
  suspect: { pitch: 0.9, rate: 1.03 },
  narrator: { pitch: 1.0, rate: 1.04 },
};

/**
 * 《呼噜宝侦探》按需音效与可扩展多级配音管理器（方案 A：零后端可扩展架构）
 * - 14 个轻量 SFX WAV 启动预加载
 * - 三级配音路由（零小游戏主包占用，全部按需走 COS 远端缓存）：
 *   1) 精确预录 MP3：兼容旧版 `audio/voice/<voiceId>.mp3`（EP01–EP60）与新版按内容哈希去重 `audio/voice/h/<role>_<hash>.mp3`
 *   2) 可选云函数懒合成钩子（方案 B 扩展位，`setLazyTtsEndpoint`）
 *   3) 兜底降级：浏览器预览/Web 端优先 `speechSynthesis` 朗读完整台词；微信小游戏真机（无 speechSynthesis）自动播放 `audio/voice/shared/<key>.mp3` 共享语音池，确保真机永不静音
 */
export class AudioManager {
  private sfxSource: AudioSource | null = null;
  private voiceSource: AudioSource | null = null;
  private clipCache = new Map<string, AudioClip>();
  private inflight = new Map<string, Promise<AudioClip | null>>();
  private failedAt = new Map<string, number>();
  private unlockBound = false;
  private unlocked = false;
  private sharedPreloaded = false;
  private lazyTtsEndpoint: string | null = null;

  public sfxEnabled = true;
  public voiceEnabled = true;
  public sfxVolume = 0.72;
  public voiceVolume = 0.94;

  private activeVoiceToken = 0;
  private activeVoiceId: string | null = null;
  private activeVoiceRequestedAt = 0;
  private activeSpeechText: string | null = null;

  private lastEvent = 'idle';
  private sfxPlayedCount = 0;
  private voicePlayedCount = 0;

  private readonly RETRY_COOLDOWN_MS = 10_000;

  /**
   * 可选扩展位（方案 B）：配置云函数/后端懒合成 TTS 接口地址。
   * 未配置时保持纯静态 COS 零后端运行。
   */
  public setLazyTtsEndpoint(url: string | null): void {
    this.lazyTtsEndpoint = url ? url.replace(/\/+$/, '') : null;
  }

  public attach(hostNode: Node): void {
    if (!this.sfxSource || !this.sfxSource.isValid) {
      const sNode = new Node('SfxAudioSource');
      sNode.setParent(hostNode);
      this.sfxSource = sNode.addComponent(AudioSource);
      this.sfxSource.loop = false;
    }
    if (!this.voiceSource || !this.voiceSource.isValid) {
      const vNode = new Node('VoiceAudioSource');
      vNode.setParent(hostNode);
      this.voiceSource = vNode.addComponent(AudioSource);
      this.voiceSource.loop = false;
    }
    this.bindGestureUnlock();
    this.preloadAllSfx();
  }

  private bindGestureUnlock(): void {
    if (this.unlockBound) return;
    this.unlockBound = true;
    const onGesture = () => {
      this.unlockAudioContext();
    };
    input.on(Input.EventType.TOUCH_START, onGesture);
    input.on(Input.EventType.MOUSE_DOWN, onGesture);
    if (sys.isBrowser && typeof window !== 'undefined') {
      window.addEventListener('pointerdown', onGesture, { passive: true });
      window.addEventListener('keydown', onGesture, { passive: true });
    }
  }

  public unlockAudioContext(): void {
    if (this.unlocked) return;
    try {
      const g = globalThis as unknown as {
        __ccAudioContext?: AudioContext;
      };
      if (sys.isBrowser && typeof document !== 'undefined') {
        const ctx = g.__ccAudioContext;
        if (ctx && ctx.state === 'suspended') {
          void ctx.resume().catch(() => {});
        }
      }
      if (this.sfxSource && this.sfxSource.isValid) {
        this.unlocked = true;
      }
    } catch {
      // ignore
    }
  }

  private buildUrl(relativePath: string): string {
    const clean = relativePath.replace(/^\/+/, '');
    return `${getRemoteBaseUrl()}/${clean}?v=${COS_CONFIG.version}`;
  }

  private loadClipFromUrl(cacheKey: string, url: string, ext: string): Promise<AudioClip | null> {
    const cached = this.clipCache.get(cacheKey);
    if (cached && cached.isValid) return Promise.resolve(cached);

    const existing = this.inflight.get(cacheKey);
    if (existing) return existing;

    const lastFail = this.failedAt.get(url);
    if (lastFail && Date.now() - lastFail < this.RETRY_COOLDOWN_MS) {
      return Promise.resolve(null);
    }

    const p = new Promise<AudioClip | null>((resolve) => {
      assetManager.loadRemote<AudioClip>(url, { ext }, (err, clip) => {
        this.inflight.delete(cacheKey);
        if (err || !clip) {
          this.failedAt.set(url, Date.now());
          resolve(null);
          return;
        }
        this.failedAt.delete(url);
        this.clipCache.set(cacheKey, clip);
        resolve(clip);
      });
    });
    this.inflight.set(cacheKey, p);
    return p;
  }

  private loadClip(relativePath: string, ext: string): Promise<AudioClip | null> {
    return this.loadClipFromUrl(relativePath, this.buildUrl(relativePath), ext);
  }

  private tryLoadLazyTts(role: VoiceRole, rawText: string, cacheKey: string): Promise<AudioClip | null> {
    if (!this.lazyTtsEndpoint) return Promise.resolve(null);
    const clean = normalizeVoiceText(rawText);
    if (!clean) return Promise.resolve(null);
    const hash = hashVoiceText(role, clean);
    const url = `${this.lazyTtsEndpoint}?role=${encodeURIComponent(role)}&hash=${hash}&text=${encodeURIComponent(clean)}`;
    return this.loadClipFromUrl(cacheKey, url, '.mp3');
  }

  public preloadAllSfx(): void {
    for (const key of ALL_SFX_KEYS) {
      void this.loadClip(`audio/sfx/${key}.wav`, '.wav');
    }
  }

  /**
   * 预加载高频共享侦探语音池（仅约 14 条，24kbps 共 ~150KB），进入首案时触发一次。
   */
  public preloadSharedVoices(): void {
    if (this.sharedPreloaded) return;
    this.sharedPreloaded = true;
    for (const key of SHARED_VOICE_KEYS) {
      const rel = buildSharedVoicePath(key);
      if (!this.clipCache.has(rel) && !this.inflight.has(rel)) {
        void this.loadClip(rel, '.mp3');
      }
    }
  }

  public preloadVoices(voiceIds: string[]): void {
    const unique = Array.from(new Set(voiceIds.filter(Boolean)));
    for (const id of unique.slice(0, 12)) {
      const rel = buildLegacyVoicePath(id);
      if (!this.clipCache.has(rel) && !this.inflight.has(rel)) {
        void this.loadClip(rel, '.mp3');
      }
    }
  }

  public playSfx(key: SfxKey): void {
    if (!this.sfxEnabled || !this.sfxSource || !this.sfxSource.isValid) return;
    this.unlockAudioContext();
    const rel = `audio/sfx/${key}.wav`;
    const cached = this.clipCache.get(rel);
    if (cached && cached.isValid) {
      this.sfxSource.playOneShot(cached, this.sfxVolume);
      this.sfxPlayedCount += 1;
      this.lastEvent = `sfx:${key}`;
      return;
    }
    void this.loadClip(rel, '.wav').then((clip) => {
      if (!clip || !this.sfxEnabled || !this.sfxSource || !this.sfxSource.isValid) return;
      this.sfxSource.playOneShot(clip, this.sfxVolume);
      this.sfxPlayedCount += 1;
      this.lastEvent = `sfx:${key}`;
    });
  }

  private cleanTextForSpeech(raw: string): string {
    return normalizeVoiceText(raw)
      .replace(/[✓✗⚠●▶‹›🛡️⏳🪙⭐★☆]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  private hasSpeechSynthesis(): boolean {
    try {
      return (
        typeof window !== 'undefined' &&
        'speechSynthesis' in window &&
        typeof SpeechSynthesisUtterance !== 'undefined'
      );
    } catch {
      return false;
    }
  }

  private isSpeechActive(): boolean {
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        return Boolean(window.speechSynthesis.speaking || window.speechSynthesis.pending);
      }
    } catch {
      // ignore
    }
    return false;
  }

  private stopSpeechInternal(): void {
    this.activeSpeechText = null;
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // ignore
    }
  }

  private speakFallbackInternal(rawText: string, role: VoiceRole, tag: string): boolean {
    if (!this.voiceEnabled || !this.hasSpeechSynthesis()) return false;
    const text = this.cleanTextForSpeech(rawText);
    if (!text) return false;
    try {
      const synth = window.speechSynthesis;
      synth.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'zh-CN';
      const prof = ROLE_TTS_PROFILE[role] ?? ROLE_TTS_PROFILE.narrator;
      utter.pitch = prof.pitch;
      utter.rate = prof.rate;
      utter.volume = Math.max(0.2, Math.min(1, this.voiceVolume));
      const voices = synth.getVoices ? synth.getVoices() : [];
      const zhVoices = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith('zh'));
      if (zhVoices.length > 0) {
        const pickIdx =
          role === 'pupu'
            ? 0
            : role === 'police' || role === 'baker'
              ? Math.min(1, zhVoices.length - 1)
              : role === 'suspect' || role === 'thief'
                ? Math.min(2, zhVoices.length - 1)
                : 0;
        utter.voice = zhVoices[pickIdx];
      }
      this.activeSpeechText = text;
      utter.onend = () => {
        if (this.activeSpeechText === text) this.activeSpeechText = null;
      };
      utter.onerror = () => {
        if (this.activeSpeechText === text) this.activeSpeechText = null;
      };
      synth.speak(utter);
      this.voicePlayedCount += 1;
      this.lastEvent = `tts:${role}:${tag}`;
      return true;
    } catch {
      return false;
    }
  }

  private async playSharedClipIfCurrent(token: number, key: SharedVoiceKey): Promise<boolean> {
    if (!this.voiceSource || !this.voiceSource.isValid) return false;
    const rel = buildSharedVoicePath(key);
    const clip = await this.loadClip(rel, '.mp3');
    if (token !== this.activeVoiceToken || !this.voiceEnabled) return false;
    if (clip && this.voiceSource && this.voiceSource.isValid) {
      this.playVoiceClip(clip, `shared:${key}`);
      return true;
    }
    return false;
  }

  /**
   * 播放共享语音池条目（`audio/voice/shared/<key>.mp3`），若尚未上传则降级到浏览器 TTS。
   */
  public playSharedVoice(key: SharedVoiceKey, opts: { force?: boolean } = {}): void {
    if (!this.voiceEnabled) return;
    const entry = SHARED_VOICE_POOL[key];
    if (!entry) return;
    this.unlockAudioContext();

    const voiceTag = `shared:${key}`;
    const now = Date.now();
    if (!opts.force && this.activeVoiceId === voiceTag) {
      const stillPlaying =
        Boolean(this.voiceSource && this.voiceSource.isValid && this.voiceSource.playing) ||
        this.isSpeechActive();
      if (stillPlaying || now - this.activeVoiceRequestedAt < 1800) {
        return;
      }
    }

    const token = ++this.activeVoiceToken;
    this.activeVoiceId = voiceTag;
    this.activeVoiceRequestedAt = now;
    this.stopVoiceInternal();

    const rel = buildSharedVoicePath(key);
    const cached = this.clipCache.get(rel);
    if (cached && cached.isValid && this.voiceSource && this.voiceSource.isValid) {
      this.playVoiceClip(cached, voiceTag);
      return;
    }

    void this.playSharedClipIfCurrent(token, key).then((played) => {
      if (played || token !== this.activeVoiceToken || !this.voiceEnabled) return;
      this.speakFallbackInternal(entry.text, entry.role, voiceTag);
    });
  }

  /**
   * 朗读动态/角色台词：
   *  1. 优先查按内容哈希预录的 COS MP3（`audio/voice/h/<role>_<hash>.mp3`）
   *  2. 若 404 且配置了方案 B 懒合成接口，则请求云函数合成并缓存
   *  3. 若浏览器支持 speechSynthesis，则朗读完整台词
   *  4. 微信小游戏真机无 speechSynthesis 且提供了 `sharedFallbackKey` 时，播放共享语音池 MP3 兜底
   */
  public speakText(
    text: string,
    role: VoiceRole = 'pupu',
    opts: { key?: string; force?: boolean; sharedFallbackKey?: SharedVoiceKey } = {}
  ): void {
    if (!this.voiceEnabled || !text) return;
    this.unlockAudioContext();
    const hash = hashVoiceText(role, text);
    const key = opts.key || `h_${role}_${hash}`;
    const now = Date.now();
    if (!opts.force && this.activeVoiceId === key) {
      const stillPlaying =
        Boolean(this.voiceSource && this.voiceSource.isValid && this.voiceSource.playing) ||
        this.isSpeechActive();
      if (stillPlaying || now - this.activeVoiceRequestedAt < 1800) {
        return;
      }
    }

    const token = ++this.activeVoiceToken;
    this.activeVoiceId = key;
    this.activeVoiceRequestedAt = now;
    this.stopVoiceInternal();

    const hashedRel = buildHashedVoicePath(role, text);
    const cached = this.clipCache.get(hashedRel);
    if (cached && cached.isValid && this.voiceSource && this.voiceSource.isValid) {
      this.playVoiceClip(cached, key);
      return;
    }

    void (async () => {
      if (this.voiceSource && this.voiceSource.isValid) {
        const clip = await this.loadClip(hashedRel, '.mp3');
        if (token !== this.activeVoiceToken || !this.voiceEnabled) return;
        if (clip && this.voiceSource && this.voiceSource.isValid) {
          this.playVoiceClip(clip, key);
          return;
        }
        if (this.lazyTtsEndpoint) {
          const lazyClip = await this.tryLoadLazyTts(role, text, hashedRel);
          if (token !== this.activeVoiceToken || !this.voiceEnabled) return;
          if (lazyClip && this.voiceSource && this.voiceSource.isValid) {
            this.playVoiceClip(lazyClip, key);
            return;
          }
        }
      }

      if (token !== this.activeVoiceToken || !this.voiceEnabled) return;
      if (this.speakFallbackInternal(text, role, key)) return;

      if (opts.sharedFallbackKey) {
        await this.playSharedClipIfCurrent(token, opts.sharedFallbackKey);
      }
    })();
  }

  /**
   * 播放剧情配音：
   *  1. 兼容旧版 `audio/voice/<voiceId>.mp3`（EP01–EP60 现有 1132 条 MP3）
   *  2. 若 404 且有 `fallbackText`，自动查新版内容哈希 `audio/voice/h/<role>_<hash>.mp3`
   *  3. 若仍 404，依次尝试方案 B 懒合成 -> 浏览器 TTS -> 共享语音池 `sharedFallbackKey`
   */
  public playVoice(
    voiceId: string,
    opts: {
      force?: boolean;
      fallbackText?: string;
      role?: VoiceRole;
      sharedFallbackKey?: SharedVoiceKey;
    } = {}
  ): void {
    if (!this.voiceEnabled || !voiceId) return;
    this.unlockAudioContext();

    const now = Date.now();
    if (!opts.force && this.activeVoiceId === voiceId) {
      const stillPlaying =
        Boolean(this.voiceSource && this.voiceSource.isValid && this.voiceSource.playing) ||
        this.isSpeechActive();
      const recentlyStarted = now - this.activeVoiceRequestedAt < 1800;
      if (stillPlaying || recentlyStarted) {
        return;
      }
    }

    const token = ++this.activeVoiceToken;
    this.activeVoiceId = voiceId;
    this.activeVoiceRequestedAt = now;
    this.stopVoiceInternal();

    const role: VoiceRole = opts.role ?? 'narrator';
    if (!this.voiceSource || !this.voiceSource.isValid) {
      if (opts.fallbackText) {
        this.speakFallbackInternal(opts.fallbackText, role, voiceId);
      }
      return;
    }

    const legacyRel = buildLegacyVoicePath(voiceId);
    const cachedLegacy = this.clipCache.get(legacyRel);
    if (cachedLegacy && cachedLegacy.isValid) {
      this.playVoiceClip(cachedLegacy, voiceId);
      return;
    }

    const hashedRel = opts.fallbackText ? buildHashedVoicePath(role, opts.fallbackText) : null;
    if (hashedRel) {
      const cachedHashed = this.clipCache.get(hashedRel);
      if (cachedHashed && cachedHashed.isValid) {
        this.playVoiceClip(cachedHashed, voiceId);
        return;
      }
    }

    void (async () => {
      const legacyClip = await this.loadClip(legacyRel, '.mp3');
      if (token !== this.activeVoiceToken || !this.voiceEnabled) return;
      if (legacyClip && this.voiceSource && this.voiceSource.isValid) {
        this.playVoiceClip(legacyClip, voiceId);
        return;
      }

      if (hashedRel && opts.fallbackText) {
        const hashedClip = await this.loadClip(hashedRel, '.mp3');
        if (token !== this.activeVoiceToken || !this.voiceEnabled) return;
        if (hashedClip && this.voiceSource && this.voiceSource.isValid) {
          this.playVoiceClip(hashedClip, voiceId);
          return;
        }
        if (this.lazyTtsEndpoint) {
          const lazyClip = await this.tryLoadLazyTts(role, opts.fallbackText, hashedRel);
          if (token !== this.activeVoiceToken || !this.voiceEnabled) return;
          if (lazyClip && this.voiceSource && this.voiceSource.isValid) {
            this.playVoiceClip(lazyClip, voiceId);
            return;
          }
        }
      }

      if (token !== this.activeVoiceToken || !this.voiceEnabled) return;
      if (opts.fallbackText && this.speakFallbackInternal(opts.fallbackText, role, voiceId)) {
        return;
      }

      if (opts.sharedFallbackKey) {
        await this.playSharedClipIfCurrent(token, opts.sharedFallbackKey);
      }
    })();
  }

  private playVoiceClip(clip: AudioClip, voiceId: string): void {
    if (!this.voiceSource || !this.voiceSource.isValid) return;
    try {
      this.stopSpeechInternal();
      this.voiceSource.clip = clip;
      this.voiceSource.volume = this.voiceVolume;
      this.voiceSource.play();
      this.voicePlayedCount += 1;
      this.lastEvent = `voice:${voiceId}`;
    } catch (e) {
      console.warn(`[AudioManager] 播放语音异常 ${voiceId}:`, e);
    }
  }

  private stopVoiceInternal(): void {
    this.stopSpeechInternal();
    if (this.voiceSource && this.voiceSource.isValid) {
      try {
        this.voiceSource.stop();
      } catch {
        // ignore
      }
    }
  }

  public stopVoice(): void {
    this.activeVoiceToken += 1;
    this.activeVoiceId = null;
    this.stopVoiceInternal();
  }

  public getStatus(): {
    sfxCached: number;
    voiceCached: number;
    sharedCached: number;
    hashedCached: number;
    lastEvent: string;
    sfxPlayed: number;
    voicePlayed: number;
    activeVoiceId: string | null;
    failedCount: number;
  } {
    let sfxCached = 0;
    let voiceCached = 0;
    let sharedCached = 0;
    let hashedCached = 0;
    for (const k of this.clipCache.keys()) {
      if (k.startsWith('audio/sfx/')) sfxCached += 1;
      else if (k.startsWith('audio/voice/shared/')) {
        voiceCached += 1;
        sharedCached += 1;
      } else if (k.startsWith('audio/voice/h/')) {
        voiceCached += 1;
        hashedCached += 1;
      } else if (k.startsWith('audio/voice/')) {
        voiceCached += 1;
      }
    }
    return {
      sfxCached,
      voiceCached,
      sharedCached,
      hashedCached,
      lastEvent: this.lastEvent,
      sfxPlayed: this.sfxPlayedCount,
      voicePlayed: this.voicePlayedCount,
      activeVoiceId: this.activeVoiceId,
      failedCount: this.failedAt.size,
    };
  }

  public clearFailed(): void {
    this.failedAt.clear();
  }
}

export const gameAudio = new AudioManager();
