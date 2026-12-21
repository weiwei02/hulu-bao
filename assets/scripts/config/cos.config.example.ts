export type CharacterSourceMode = 'local' | 'cos';

export interface CosRemoteConfig {
    protocol: 'https' | 'http';
    bucket: string;
    region: string;
    domainSuffix: string;
    prefix: string;
    version: string;
    /**
     * Global default source for character sprites:
     * - 'local': use built-in open-source original character sprites (default for GitHub)
     * - 'cos': load custom character overrides on demand from COS (falls back to 'local' if unavailable)
     */
    characterSource: CharacterSourceMode;
    /**
     * Optional per-character source overrides (takes precedence over `characterSource`).
     * Supports main cast keys (e.g. 'char_pupu', 'char_brown', 'char_baker', 'char_apprentice',
     * 'char_police', 'char_thief') as well as NPC keys (e.g. 'npc_fox').
     */
    characterSources?: Partial<Record<string, CharacterSourceMode>>;
    /** Relative directory under `{prefix}/` on COS containing custom main cast PNGs */
    customCharacterPath?: string;
    /** Optional protagonist display name override */
    heroDisplayName?: string;
    /** Optional sidekick display name override */
    sidekickDisplayName?: string;
}

/**
 * Copy this file to `cos.config.local.ts` (gitignored) and adjust values locally.
 */
export const COS_CONFIG: CosRemoteConfig = {
    protocol: 'https',
    bucket: 'your-bucket-1250000000',
    region: 'ap-chongqing',
    domainSuffix: 'myqcloud.com',
    prefix: 'your-prefix',
    version: 'v5',
    characterSource: 'local',
    characterSources: {
        // char_pupu: 'local',
        // char_brown: 'local',
        // char_baker: 'local',
        // char_apprentice: 'local',
        // char_police: 'local',
        // char_thief: 'local',
    },
    customCharacterPath: 'characters_custom',
    heroDisplayName: '呼噜宝侦探',
    sidekickDisplayName: '小熊布朗',
};
