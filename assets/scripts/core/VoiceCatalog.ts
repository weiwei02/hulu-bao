/**
 * VoiceCatalog.ts — Zero-dependency voice pool, text normalization, and deterministic content hashing.
 *
 * Shared single source of truth for:
 *  - Cocos runtime (`AudioManager.ts` / `HuluBaoApp.ts`)
 *  - Offline voice manifest builder (`scripts/build-voice-manifest.mjs`)
 *  - Node playtest verification (`scripts/playtest-engine.mjs`)
 *
 * Architecture (Option A — Zero-Backend Scalable Voice):
 *  1. Shared Voice Pool (`audio/voice/shared/<key>.mp3`):
 *     High-frequency reusable detective reactions/prompts preloaded once (~15 clips, ~150KB total at 24kbps).
 *     Guarantees WeChat Mini Game real devices (which lack window.speechSynthesis) never go silent even on
 *     newly added or tail-season episodes.
 *  2. Content-Hashed Voice Cache (`audio/voice/h/<role>_<hash12>.mp3`):
 *     Deterministic dual-FNV-1a hash of `role|normalizedText`. Identical lines across 312+ episodes
 *     automatically deduplicate to a single MP3 on COS, and edits only regenerate changed lines.
 *  3. Legacy Episode Voice IDs (`audio/voice/<voiceId>.mp3`):
 *     Full backwards compatibility with existing EP01–EP60 COS MP3s.
 */

export type VoiceRole =
    | 'pupu'
    | 'brown'
    | 'police'
    | 'thief'
    | 'baker'
    | 'suspect'
    | 'narrator';

export interface SharedVoiceEntry {
    role: VoiceRole;
    text: string;
}

export const SHARED_VOICE_POOL = {
    pupu_start_case: {
        role: 'pupu',
        text: '嗯，这个案子很有意思！让我来仔细查一查！',
    },
    pupu_red_pen: {
        role: 'pupu',
        text: '我已用红笔标出可疑线索，打开右上角笔记本查看详情吧！',
    },
    pupu_clue_found: {
        role: 'pupu',
        text: '发现重要线索了！我已经记在侦探笔记本里！',
    },
    pupu_deduction_prompt: {
        role: 'pupu',
        text: '让我把收集到的线索串起来好好推理一下！',
    },
    pupu_deduction_correct: {
        role: 'pupu',
        text: '没错！证据和推理完全吻合，离真相更近一步了！',
    },
    pupu_wrong_try_again: {
        role: 'pupu',
        text: '等等，这个推论和线索对不上，再仔细看看笔记本吧！',
    },
    pupu_lineup_prompt: {
        role: 'pupu',
        text: '结合所有证言和现场证据，到底谁才是真正的嫌疑人呢？',
    },
    pupu_accuse_locked: {
        role: 'pupu',
        text: '就是你！现在让我们当面对质，戳穿你的谎言！',
    },
    pupu_contra_objection: {
        role: 'pupu',
        text: '破案了！这项物证彻底拆穿了你的谎言，真相只有一个！',
    },
    pupu_contra_wrong: {
        role: 'pupu',
        text: '不对，这项证据还不能直接反驳他的说法，换一条试试！',
    },
    pupu_case_win: {
        role: 'pupu',
        text: '哼哼，真相大白！案子顺利告破，干得漂亮！',
    },
    pupu_case_fail: {
        role: 'pupu',
        text: '别灰心，重新整理一下线索再来挑战吧！',
    },
    pupu_hint: {
        role: 'pupu',
        text: '我想到一个好点子，给你一个小提示吧！',
    },
    pupu_notebook: {
        role: 'pupu',
        text: '打开侦探笔记本，再核对一遍已经记录的线索吧！',
    },
} as const satisfies Record<string, SharedVoiceEntry>;

export type SharedVoiceKey = keyof typeof SHARED_VOICE_POOL;

export const SHARED_VOICE_KEYS: SharedVoiceKey[] = Object.keys(
    SHARED_VOICE_POOL,
) as SharedVoiceKey[];

/**
 * Normalize raw dialogue/explanation text before hashing or TTS export:
 *  - Strips legacy distractor spoiler prefixes (`干扰项！`, `【干扰项】`, etc.)
 *  - Strips leading emoji / UI markers and collapses whitespace
 */
export function normalizeVoiceText(raw: string): string {
    if (!raw) return '';
    return raw
        .replace(/^(?:【\s*干扰项\s*】|干扰项[！!：:\s]*)/g, '')
        .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
        .replace(/[「」『』【】]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
}

/**
 * Deterministic 12-char lowercase hex hash (dual 32-bit FNV-1a with distinct seeds).
 * Pure JS, zero Node/WebCrypto dependency — identical output in Cocos TS, WeChat Mini Game,
 * Node scripts, and Python (when mirrored).
 */
export function hashVoiceText(role: VoiceRole, rawText: string): string {
    const normalized = normalizeVoiceText(rawText);
    const input = `${role}|${normalized}`;

    let h1 = 0x811c9dc5;
    let h2 = 0x9e3779b1;
    for (let i = 0; i < input.length; i++) {
        const c = input.charCodeAt(i);
        h1 ^= c;
        h1 = Math.imul(h1, 0x01000193);
        h2 ^= c ^ ((i & 0xff) << 8);
        h2 = Math.imul(h2, 0x85ebca6b);
    }
    const p1 = (h1 >>> 0).toString(16).padStart(8, '0');
    const p2 = ((h2 >>> 0) & 0xffff).toString(16).padStart(4, '0');
    return `${p1}${p2}`;
}

export function buildSharedVoicePath(key: SharedVoiceKey): string {
    return `audio/voice/shared/${key}.mp3`;
}

export function buildHashedVoicePath(role: VoiceRole, rawText: string): string {
    return `audio/voice/h/${role}_${hashVoiceText(role, rawText)}.mp3`;
}

export function buildLegacyVoicePath(voiceId: string): string {
    return `audio/voice/${voiceId}.mp3`;
}
