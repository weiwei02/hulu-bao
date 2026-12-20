export interface CosRemoteConfig {
    protocol: 'https' | 'http';
    bucket: string;
    region: string;
    domainSuffix: string;
    prefix: string;
    version: string;
}

/**
 * Copy this file to `cos.config.local.ts` (gitignored) and fill in your COS bucket details.
 */
export const COS_CONFIG: CosRemoteConfig = {
    protocol: 'https',
    bucket: 'your-bucket-1250000000',
    region: 'ap-chongqing',
    domainSuffix: 'myqcloud.com',
    prefix: 'your-prefix',
    version: 'v5',
};
