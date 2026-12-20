export type CharacterSourceMode = 'local' | 'cos';

export interface CosRemoteConfig {
    protocol: 'https' | 'http';
    bucket: string;
    region: string;
    domainSuffix: string;
    prefix: string;
    version: string;
    /**
     * Controls which main cast character sprites are rendered:
     * - 'local': use built-in open-source original character sprites (default for GitHub)
     * - 'cos': load custom main cast overrides on demand from COS (falls back to 'local' if unavailable)
     */
    characterSource: CharacterSourceMode;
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
    customCharacterPath: 'characters_custom',
    heroDisplayName: '呼噜宝侦探',
    sidekickDisplayName: '橡果小熊',
};
