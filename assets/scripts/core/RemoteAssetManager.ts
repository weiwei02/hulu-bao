import { assetManager, ImageAsset, SpriteFrame, Texture2D } from 'cc';
import { COS_CONFIG } from '../config/cos.config.local';

export { COS_CONFIG };

export function getRemoteBaseUrl(): string {
    const host = `${COS_CONFIG.bucket}.cos.${COS_CONFIG.region}.${COS_CONFIG.domainSuffix}`;
    return `${COS_CONFIG.protocol}://${host}/${COS_CONFIG.prefix}`;
}

export type RemoteSceneKey =
    | 'library'
    | 'museum'
    | 'theater_backstage'
    | 'harbor'
    | 'train_dining'
    | 'observatory'
    | 'amusement_park'
    | 'school'
    | 'flower_shop'
    | 'candy_kitchen'
    | 'clock_shop'
    | 'hotspring_inn'
    | 'secret_vault'
    | 'post_department'
    | 'carrot_tower';

export const REMOTE_SCENES: Record<RemoteSceneKey, { path: string; ext: string; label: string }> = {
    library: { path: 'scenes/library_comic.jpg', ext: '.jpg', label: '图书馆/档案室/古堡书房' },
    museum: { path: 'scenes/museum_comic.jpg', ext: '.jpg', label: '博物馆/美术馆/珠宝廊' },
    theater_backstage: { path: 'scenes/theater_backstage_comic.jpg', ext: '.jpg', label: '大剧院/音乐厅/马戏团后台' },
    harbor: { path: 'scenes/harbor_comic.jpg', ext: '.jpg', label: '港口码头/灯塔/海滩口' },
    train_dining: { path: 'scenes/train_dining_comic.jpg', ext: '.jpg', label: '特快餐车/旅馆餐厅/邮轮餐厅' },
    observatory: { path: 'scenes/observatory_comic.jpg', ext: '.jpg', label: '天文台/观测室/古堡' },
    amusement_park: { path: 'scenes/amusement_park_comic.jpg', ext: '.jpg', label: '游乐园广场/甜品亭' },
    school: { path: 'scenes/school_comic.jpg', ext: '.jpg', label: '绿叶小学/操场/庭院' },
    flower_shop: { path: 'scenes/flower_shop_comic.jpg', ext: '.jpg', label: '绿叶商业街花铺' },
    candy_kitchen: { path: 'scenes/candy_kitchen_comic.jpg', ext: '.jpg', label: '糖果工坊厨房/甜品屋' },
    clock_shop: { path: 'scenes/clock_shop_comic.jpg', ext: '.jpg', label: '老街钟表铺' },
    hotspring_inn: { path: 'scenes/hotspring_inn_comic.jpg', ext: '.jpg', label: '山谷温泉旅馆' },
    secret_vault: { path: 'scenes/secret_vault_comic.jpg', ext: '.jpg', label: '老街地下密室入口' },
    post_department: { path: 'scenes/post_department_comic.jpg', ext: '.jpg', label: '邮局街口/商业街百货廊' },
    carrot_tower: { path: 'scenes/carrot_tower_comic.jpg', ext: '.jpg', label: '绿叶镇幸福胡萝卜塔' },
};

/** 现有体积较大的本地背景与角色图，上传 COS 后可按需切换远端拉取 */
export const REMOTE_HEAVY_ASSETS: Record<string, { path: string; ext: string }> = {
    bakery_clean: { path: 'scenes/bakery_clean_comic.jpg', ext: '.jpg' },
    bakery_scene: { path: 'scenes/bakery_scene_comic.jpg', ext: '.jpg' },
    maze_chase: { path: 'scenes/maze_chase_comic.jpg', ext: '.jpg' },
    town_street: { path: 'scenes/town_street_comic.jpg', ext: '.jpg' },
    office: { path: 'scenes/office_comic.jpg', ext: '.jpg' },
    char_thief: { path: 'characters/char_thief.png', ext: '.png' },
    char_brown: { path: 'characters/char_brown.png', ext: '.png' },
    char_baker: { path: 'characters/char_baker.png', ext: '.png' },
    char_pupu: { path: 'characters/char_pupu.png', ext: '.png' },
    char_apprentice: { path: 'characters/char_apprentice.png', ext: '.png' },
    char_police: { path: 'characters/char_police.png', ext: '.png' },
};

/**
 * 60 话 1-to-1 远端专属勘查场景路径表（59 个唯一地点；ep01/ep02/ep03/ep04/ep54 使用本地核心底图）。
 */
export const EPISODE_REMOTE_SCENE_PATHS: Record<number, string> = {
    5: 'scenes/flower_shop_comic.jpg',
    6: 'scenes/library_comic.jpg',
    7: 'scenes/candy_kitchen_comic.jpg',
    8: 'scenes/ep08_comic.jpg',
    9: 'scenes/post_department_comic.jpg',
    10: 'scenes/ep10_comic.jpg',
    11: 'scenes/ep11_comic.jpg',
    12: 'scenes/ep12_comic.jpg',
    13: 'scenes/clock_shop_comic.jpg',
    14: 'scenes/ep14_comic.jpg',
    15: 'scenes/school_comic.jpg',
    16: 'scenes/ep16_comic.jpg',
    17: 'scenes/ep17_comic.jpg',
    18: 'scenes/ep18_comic.jpg',
    19: 'scenes/ep19_comic.jpg',
    20: 'scenes/ep20_comic.jpg',
    21: 'scenes/museum_comic.jpg',
    22: 'scenes/hotspring_inn_comic.jpg',
    23: 'scenes/ep23_comic.jpg',
    24: 'scenes/ep24_comic.jpg',
    25: 'scenes/ep25_comic.jpg',
    26: 'scenes/ep26_comic.jpg',
    27: 'scenes/ep27_comic.jpg',
    28: 'scenes/ep28_comic.jpg',
    29: 'scenes/ep29_comic.jpg',
    30: 'scenes/ep30_comic.jpg',
    31: 'scenes/amusement_park_comic.jpg',
    32: 'scenes/harbor_comic.jpg',
    33: 'scenes/ep33_comic.jpg',
    34: 'scenes/ep34_comic.jpg',
    35: 'scenes/ep35_comic.jpg',
    36: 'scenes/ep36_comic.jpg',
    37: 'scenes/ep37_comic.jpg',
    38: 'scenes/ep38_comic.jpg',
    39: 'scenes/ep39_comic.jpg',
    40: 'scenes/ep40_comic.jpg',
    41: 'scenes/train_dining_comic.jpg',
    42: 'scenes/observatory_comic.jpg',
    43: 'scenes/ep43_comic.jpg',
    44: 'scenes/ep44_comic.jpg',
    45: 'scenes/ep45_comic.jpg',
    46: 'scenes/ep46_comic.jpg',
    47: 'scenes/ep47_comic.jpg',
    48: 'scenes/ep48_comic.jpg',
    49: 'scenes/ep49_comic.jpg',
    50: 'scenes/ep50_comic.jpg',
    51: 'scenes/ep51_comic.jpg',
    52: 'scenes/ep52_comic.jpg',
    53: 'scenes/ep53_comic.jpg',
    55: 'scenes/ep55_comic.jpg',
    56: 'scenes/theater_backstage_comic.jpg',
    57: 'scenes/ep57_comic.jpg',
    58: 'scenes/secret_vault_comic.jpg',
    59: 'scenes/ep59_comic.jpg',
    60: 'scenes/carrot_tower_comic.jpg',
};

/**
 * 根据案件 ID / 地点文案匹配远端勘查漫画背景相对路径。
 */
export function resolveEpisodeRemoteScenePath(epId: number, location: string, fallbackKey: string): string | null {
    if (epId in EPISODE_REMOTE_SCENE_PATHS) {
        return EPISODE_REMOTE_SCENE_PATHS[epId];
    }
    if (epId >= 61 && epId <= 300) {
        const season = Math.max(7, Math.min(30, Math.floor((epId - 1) / 10) + 1));
        return `scenes/s${String(season).padStart(2, '0')}_comic.jpg`;
    }
    const key = resolveRemoteSceneKey(location, fallbackKey);
    return key ? REMOTE_SCENES[key].path : null;
}

/**
 * 根据案件地点文案匹配远端漫画背景键名（向后兼容旧调用）。
 */
export function resolveRemoteSceneKey(location: string, fallbackKey: string): RemoteSceneKey | null {
    const loc = (location || '').trim();
    if (!loc) return null;

    if (/图书馆|书屋|阅览室|档案室|书房/.test(loc)) return 'library';
    if (/博物馆|美术馆|古生物|珠宝廊|博览馆|展厅/.test(loc)) return 'museum';
    if (/剧院|音乐厅|马戏团|后台|剧场/.test(loc)) return 'theater_backstage';
    if (/港口|码头|灯塔|海滩|货运区|海湾/.test(loc)) return 'harbor';
    if (/餐车|特快|旅馆餐厅|邮轮餐厅|列车/.test(loc)) return 'train_dining';
    if (/天文台|观测室|星空|古堡/.test(loc)) return 'observatory';
    if (/游乐园|甜品亭|摩天轮|嘉年华|广场/.test(loc)) return 'amusement_park';
    if (/小学|校园|教学楼|操场|庭院|教室/.test(loc)) return 'school';
    if (/花铺|花店/.test(loc)) return 'flower_shop';
    if (/糖果工坊|甜品屋/.test(loc)) return 'candy_kitchen';
    if (/钟表铺/.test(loc)) return 'clock_shop';
    if (/温泉旅馆/.test(loc)) return 'hotspring_inn';
    if (/地下密室|密室入口/.test(loc)) return 'secret_vault';
    if (/邮局|百货廊/.test(loc)) return 'post_department';
    if (/胡萝卜塔/.test(loc)) return 'carrot_tower';

    if (fallbackKey in REMOTE_SCENES) {
        return fallbackKey as RemoteSceneKey;
    }
    return null;
}

/** 非勘查功能页与侦探事务所远端场景（1280x720） */
export const UI_SCENE_REMOTE_PATHS: Readonly<Record<string, string>> = {
    office_day: 'scenes/ui_detective_office_day.jpg',
    office_night: 'scenes/ui_detective_office_night.jpg',
    deduction: 'scenes/ui_deduction_board.jpg',
    suspect_lineup: 'scenes/ui_suspect_gallery.jpg',
    episodes: 'scenes/ui_episodes_archive.jpg',
    playground: 'scenes/ui_playground_hall.jpg',
    result_win: 'scenes/ui_result_win.jpg',
    result_fail: 'scenes/ui_result_fail.jpg',
};

/** 20 张多阶段剧本场景（开场剧场 / 证言走访 / 当面对质 / 迷宫与机关） */
export const STAGE_SCENE_REMOTE_PATHS: Readonly<Record<string, string>> = {
    story_village_morning: 'scenes/stage_story_village_morning.jpg',
    story_campus_garden: 'scenes/stage_story_campus_garden.jpg',
    story_museum_plaza: 'scenes/stage_story_museum_plaza.jpg',
    story_harbor_carnival: 'scenes/stage_story_harbor_carnival.jpg',
    story_twilight_station: 'scenes/stage_story_twilight_station.jpg',
    story_grand_theater: 'scenes/stage_story_grand_theater.jpg',

    explore_bakery_lane: 'scenes/stage_explore_bakery_lane.jpg',
    explore_library_corridor: 'scenes/stage_explore_library_corridor.jpg',
    explore_gallery_hall: 'scenes/stage_explore_gallery_hall.jpg',
    explore_harbor_boardwalk: 'scenes/stage_explore_harbor_boardwalk.jpg',
    explore_observatory_terrace: 'scenes/stage_explore_observatory_terrace.jpg',
    explore_lantern_alley: 'scenes/stage_explore_lantern_alley.jpg',

    contra_day_court: 'scenes/stage_contra_day_court.jpg',
    contra_night_spotlight: 'scenes/stage_contra_night_spotlight.jpg',

    maze_garden_hedge: 'scenes/stage_maze_garden_hedge.jpg',
    maze_clockwork_attic: 'scenes/stage_maze_clockwork_attic.jpg',
    maze_museum_vault: 'scenes/stage_maze_museum_vault.jpg',
    maze_harbor_dock: 'scenes/stage_maze_harbor_dock.jpg',
    maze_starlight_tower: 'scenes/stage_maze_starlight_tower.jpg',
    maze_theater_labyrinth: 'scenes/stage_maze_theater_labyrinth.jpg',
};

/** 2/8 开场剧场：按剧本季节与地点选景，与接案/走访/勘查严格区分 */
export function resolveStoryScenePath(season: number, location: string): string {
    const loc = location || '';
    if (/剧院|音乐厅|马戏团|舞台|胡萝卜塔/.test(loc)) return STAGE_SCENE_REMOTE_PATHS.story_grand_theater;
    if (/天文台|观测|列车|餐车|特快|古堡|密室|夜/.test(loc)) return STAGE_SCENE_REMOTE_PATHS.story_twilight_station;
    if (/港口|码头|灯塔|海滩|游乐园|摩天轮|嘉年华|海/.test(loc)) return STAGE_SCENE_REMOTE_PATHS.story_harbor_carnival;
    if (/博物馆|美术馆|展览|珠宝|温泉|古生物/.test(loc)) return STAGE_SCENE_REMOTE_PATHS.story_museum_plaza;
    if (/小学|校园|教室|图书馆|书房|操场|钟表/.test(loc)) return STAGE_SCENE_REMOTE_PATHS.story_campus_garden;
    const s = ((Math.max(1, season) - 1) % 6) + 1;
    if (s === 2) return STAGE_SCENE_REMOTE_PATHS.story_campus_garden;
    if (s === 3) return STAGE_SCENE_REMOTE_PATHS.story_museum_plaza;
    if (s === 4) return STAGE_SCENE_REMOTE_PATHS.story_harbor_carnival;
    if (s === 5) return STAGE_SCENE_REMOTE_PATHS.story_twilight_station;
    if (s === 6) return STAGE_SCENE_REMOTE_PATHS.story_grand_theater;
    return STAGE_SCENE_REMOTE_PATHS.story_village_morning;
}

/** 3/8 证言走访：按剧本季节与地点选景 */
export function resolveExploreScenePath(season: number, location: string): string {
    const loc = location || '';
    if (/剧院|密室|地下|暗室|后台|老街/.test(loc)) return STAGE_SCENE_REMOTE_PATHS.explore_lantern_alley;
    if (/天文台|观测|列车|特快|古堡/.test(loc)) return STAGE_SCENE_REMOTE_PATHS.explore_observatory_terrace;
    if (/港口|码头|灯塔|海滩|游乐园|广场|嘉年华/.test(loc)) return STAGE_SCENE_REMOTE_PATHS.explore_harbor_boardwalk;
    if (/博物馆|美术馆|展厅|温泉|百货/.test(loc)) return STAGE_SCENE_REMOTE_PATHS.explore_gallery_hall;
    if (/图书馆|书屋|档案|小学|校园|教室/.test(loc)) return STAGE_SCENE_REMOTE_PATHS.explore_library_corridor;
    const s = ((Math.max(1, season) - 1) % 6) + 1;
    if (s === 2) return STAGE_SCENE_REMOTE_PATHS.explore_library_corridor;
    if (s === 3) return STAGE_SCENE_REMOTE_PATHS.explore_gallery_hall;
    if (s === 4) return STAGE_SCENE_REMOTE_PATHS.explore_harbor_boardwalk;
    if (s === 5) return STAGE_SCENE_REMOTE_PATHS.explore_observatory_terrace;
    if (s === 6) return STAGE_SCENE_REMOTE_PATHS.explore_lantern_alley;
    return STAGE_SCENE_REMOTE_PATHS.explore_bakery_lane;
}

/** 7/8 当面对质：日间议事厅 vs 夜间聚光舞台 */
export function resolveContraScenePath(season: number): string {
    const s = ((Math.max(1, season) - 1) % 6) + 1;
    return s >= 5
        ? STAGE_SCENE_REMOTE_PATHS.contra_night_spotlight
        : STAGE_SCENE_REMOTE_PATHS.contra_day_court;
}

/** 8/8 终极机关/迷宫 & 30关游乐场：按主题或益智分类动态切换 */
export function resolveMazeScenePath(season: number, location: string, puzzleCategory?: string): string {
    const loc = location || '';
    if (puzzleCategory) {
        switch (puzzleCategory) {
            case 'logic':
                return STAGE_SCENE_REMOTE_PATHS.maze_clockwork_attic;
            case 'memory':
                return STAGE_SCENE_REMOTE_PATHS.maze_starlight_tower;
            case 'spatial':
                return STAGE_SCENE_REMOTE_PATHS.maze_garden_hedge;
            case 'math':
                return STAGE_SCENE_REMOTE_PATHS.maze_museum_vault;
            case 'observation':
                return STAGE_SCENE_REMOTE_PATHS.maze_harbor_dock;
            case 'reflex':
                return STAGE_SCENE_REMOTE_PATHS.maze_theater_labyrinth;
            default:
                break;
        }
    }
    if (/剧院|音乐厅|马戏团|胡萝卜塔/.test(loc)) return STAGE_SCENE_REMOTE_PATHS.maze_theater_labyrinth;
    if (/天文台|观测|列车|星空|古堡/.test(loc)) return STAGE_SCENE_REMOTE_PATHS.maze_starlight_tower;
    if (/港口|码头|灯塔|海滩|游乐园/.test(loc)) return STAGE_SCENE_REMOTE_PATHS.maze_harbor_dock;
    if (/博物馆|美术馆|密室|展厅|温泉/.test(loc)) return STAGE_SCENE_REMOTE_PATHS.maze_museum_vault;
    if (/钟表|工坊|百货|机关|小学/.test(loc)) return STAGE_SCENE_REMOTE_PATHS.maze_clockwork_attic;
    const s = ((Math.max(1, season) - 1) % 6) + 1;
    if (s === 2) return STAGE_SCENE_REMOTE_PATHS.maze_clockwork_attic;
    if (s === 3) return STAGE_SCENE_REMOTE_PATHS.maze_museum_vault;
    if (s === 4) return STAGE_SCENE_REMOTE_PATHS.maze_harbor_dock;
    if (s === 5) return STAGE_SCENE_REMOTE_PATHS.maze_starlight_tower;
    if (s === 6) return STAGE_SCENE_REMOTE_PATHS.maze_theater_labyrinth;
    return STAGE_SCENE_REMOTE_PATHS.maze_garden_hedge;
}

/** 高频配角 NPC 漫画立绘别名表（共享同一张贴图与缓存） */
export const NPC_ALIASES: Readonly<Record<string, string>> = {
    npc_penguin: 'npc_postman',
};

/** 29 个全量配角 NPC 远端漫画立绘路径表（512x512 RGBA，底部锚定 padBottom=8） */
export const NPC_REMOTE_PATHS: Readonly<Record<string, string>> = {
    npc_fox: 'characters/npc_fox.png',
    npc_squirrel: 'characters/npc_squirrel.png',
    npc_tanuki: 'characters/npc_tanuki.png',
    npc_owl: 'characters/npc_owl.png',
    npc_raccoon: 'characters/npc_raccoon.png',
    npc_turtle: 'characters/npc_turtle.png',
    npc_rabbit: 'characters/npc_rabbit.png',
    npc_postman: 'characters/npc_postman.png',
    npc_penguin: 'characters/npc_postman.png',
    npc_bear: 'characters/npc_bear.png',
    npc_koala: 'characters/npc_koala.png',
    npc_panda: 'characters/npc_panda.png',
    npc_hedgehog: 'characters/npc_hedgehog.png',
    npc_deer: 'characters/npc_deer.png',
    npc_goat: 'characters/npc_goat.png',
    npc_hippo: 'characters/npc_hippo.png',
    npc_shiba: 'characters/npc_shiba.png',
    npc_zebra: 'characters/npc_zebra.png',
    npc_otter: 'characters/npc_otter.png',
    npc_parrot: 'characters/npc_parrot.png',
    npc_ferret: 'characters/npc_ferret.png',
    npc_chief: 'characters/npc_chief.png',
    npc_polar_bear: 'characters/npc_polar_bear.png',
    npc_sloth: 'characters/npc_sloth.png',
    npc_firefly: 'characters/npc_firefly.png',
    npc_camel: 'characters/npc_camel.png',
    npc_octopus: 'characters/npc_octopus.png',
    npc_elk: 'characters/npc_elk.png',
    npc_chameleon: 'characters/npc_chameleon.png',
    npc_mouse: 'characters/npc_mouse.png',
};

/**
 * 归一化角色标识（如 s_61_fox -> npc_fox，npc_penguin -> npc_postman），
 * 解决扩展剧本 EP61-EP300 嫌疑人 ID 无法命中立绘与矢量兜底的问题。
 */
export function resolveCanonicalCharKey(key: string): string {
    if (!key) return '';
    if (NPC_ALIASES[key]) return NPC_ALIASES[key];
    if (NPC_REMOTE_PATHS[key]) return key;
    const m = /^s_\d+_(.+)$/.exec(key);
    if (m) {
        const raw = m[1];
        if (NPC_ALIASES[raw]) return NPC_ALIASES[raw];
        if (NPC_REMOTE_PATHS[raw]) return raw;
        const asNpc = raw.startsWith('npc_') ? raw : `npc_${raw}`;
        if (NPC_ALIASES[asNpc]) return NPC_ALIASES[asNpc];
        if (NPC_REMOTE_PATHS[asNpc]) return asNpc;
        const asChar = raw.startsWith('char_') ? raw : `char_${raw}`;
        return REMOTE_HEAVY_ASSETS[asChar] ? asChar : asNpc;
    }
    return key;
}

export function resolveNpcRemotePath(key: string): string | null {
    const canonical = resolveCanonicalCharKey(key);
    return NPC_REMOTE_PATHS[canonical] ?? NPC_REMOTE_PATHS[key] ?? null;
}

class RemoteAssetManager {
    public static readonly MAX_SCENE_TEXTURES = 6;
    public static readonly MAX_CHAR_TEXTURES = 16;

    private cache = new Map<string, SpriteFrame>();
    private sceneLru: string[] = [];
    private charLru: string[] = [];
    private pinned = new Set<string>();
    private inflight = new Map<string, Promise<SpriteFrame | null>>();
    private failedUrls = new Set<string>();
    private customBaseUrl: string | null = null;

    public isUsableFrame(sf: SpriteFrame | null | undefined): sf is SpriteFrame {
        if (!sf || !sf.isValid) return false;
        const tex = sf.texture as Texture2D | null | undefined;
        if (!tex) return false;
        if (typeof tex.isValid === 'boolean' && !tex.isValid) return false;
        return true;
    }

    public clearPinned(): void {
        this.pinned.clear();
    }

    public pin(relativePath: string | null | undefined): void {
        if (relativePath) {
            this.pinned.add(relativePath);
        }
    }

    public unpin(relativePath: string | null | undefined): void {
        if (relativePath) {
            this.pinned.delete(relativePath);
        }
    }

    private removeFromLru(relativePath: string): void {
        const isScene = relativePath.startsWith('scenes/');
        const list = isScene ? this.sceneLru : this.charLru;
        const idx = list.indexOf(relativePath);
        if (idx >= 0) list.splice(idx, 1);
    }

    private touchLru(relativePath: string): void {
        const isScene = relativePath.startsWith('scenes/');
        const list = isScene ? this.sceneLru : this.charLru;
        const max = isScene ? RemoteAssetManager.MAX_SCENE_TEXTURES : RemoteAssetManager.MAX_CHAR_TEXTURES;
        const idx = list.indexOf(relativePath);
        if (idx >= 0) list.splice(idx, 1);
        list.push(relativePath);
        while (list.length > max) {
            const victimIdx = list.findIndex((key) => !this.pinned.has(key) && key !== relativePath);
            if (victimIdx < 0) break;
            const [victim] = list.splice(victimIdx, 1);
            if (!victim) break;
            const sf = this.cache.get(victim);
            this.cache.delete(victim);
            if (sf) {
                // Defer GPU texture destruction to the next macrotask so Batcher2D never
                // renders a Sprite whose Texture2D was destroyed mid-frame.
                setTimeout(() => {
                    if (this.pinned.has(victim) || this.cache.get(victim) === sf) return;
                    try {
                        if (sf.isValid) {
                            sf.texture?.destroy();
                            sf.destroy();
                        }
                    } catch {
                        // ignore in headless test environment
                    }
                }, 0);
            }
        }
    }

    public getCacheStats(): { total: number; scenes: number; chars: number; maxScenes: number; maxChars: number } {
        return {
            total: this.cache.size,
            scenes: this.sceneLru.length,
            chars: this.charLru.length,
            maxScenes: RemoteAssetManager.MAX_SCENE_TEXTURES,
            maxChars: RemoteAssetManager.MAX_CHAR_TEXTURES,
        };
    }

    /** 可在启动时注入签名 URL 前缀或灰度 CDN 域名 */
    public setBaseUrl(url: string): void {
        this.customBaseUrl = url ? url.replace(/\/+$/, '') : null;
    }

    public getBaseUrl(): string {
        return this.customBaseUrl || getRemoteBaseUrl();
    }

    public buildUrl(relativePath: string): string {
        const clean = relativePath.replace(/^\/+/, '');
        return `${this.getBaseUrl()}/${clean}?v=${COS_CONFIG.version}`;
    }

    public hasCached(relativePath: string): boolean {
        const sf = this.cache.get(relativePath);
        if (!this.isUsableFrame(sf)) {
            if (sf) {
                this.cache.delete(relativePath);
                this.removeFromLru(relativePath);
            }
            return false;
        }
        return true;
    }

    public getCached(relativePath: string): SpriteFrame | null {
        const sf = this.cache.get(relativePath) || null;
        if (!this.isUsableFrame(sf)) {
            if (sf) {
                this.cache.delete(relativePath);
                this.removeFromLru(relativePath);
            }
            return null;
        }
        this.touchLru(relativePath);
        return sf;
    }

    /** 按需下载远端场景背景并缓存 SpriteFrame */
    public loadRemoteScene(sceneKey: RemoteSceneKey): Promise<SpriteFrame | null> {
        const meta = REMOTE_SCENES[sceneKey];
        if (!meta) return Promise.resolve(null);
        return this.loadSpriteFrame(meta.path, meta.ext);
    }

    /**
     * 解析某个角色的实际来源：优先读取 `COS_CONFIG.characterSources[key]`，
     * 其次回退到全局默认 `COS_CONFIG.characterSource`。
     */
    public resolveCharacterSource(key: string): 'local' | 'cos' {
        const canonical = resolveCanonicalCharKey(key);
        const perChar = COS_CONFIG.characterSources;
        if (perChar) {
            if (perChar[key]) return perChar[key]!;
            if (canonical && perChar[canonical]) return perChar[canonical]!;
        }
        return COS_CONFIG.characterSource;
    }

    /** 指定角色是否应从 COS 按需加载（需要配置 bucket 与 prefix） */
    public shouldUseRemoteCharacter(key: string): boolean {
        return this.resolveCharacterSource(key) === 'cos' && Boolean(COS_CONFIG.bucket) && Boolean(COS_CONFIG.prefix);
    }

    /** 是否存在任意需要从 COS 覆盖的主角立绘（兼容旧调用） */
    public shouldUseRemoteMainCast(): boolean {
        if (!COS_CONFIG.bucket || !COS_CONFIG.prefix) return false;
        if (COS_CONFIG.characterSource === 'cos') return true;
        const perChar = COS_CONFIG.characterSources;
        if (!perChar) return false;
        return Object.values(perChar).some((mode) => mode === 'cos');
    }

    /** 按需下载 COS 自定义主角立绘（用于覆盖本地开源默认立绘，失败时静默回退本地） */
    public loadCustomMainCastSprite(key: string): Promise<SpriteFrame | null> {
        if (!this.shouldUseRemoteCharacter(key)) {
            return Promise.resolve(null);
        }
        const dir = (COS_CONFIG.customCharacterPath || 'characters_custom').replace(/^\/+|\/+$/g, '');
        return this.loadSpriteFrame(`${dir}/${key}.png`, '.png');
    }

    /** 按需下载大体积背景/角色贴图并缓存 SpriteFrame */
    public loadHeavyAsset(assetKey: string): Promise<SpriteFrame | null> {
        const meta = REMOTE_HEAVY_ASSETS[assetKey];
        if (!meta) return Promise.resolve(null);
        return this.loadSpriteFrame(meta.path, meta.ext);
    }

    /** 按需下载高频 NPC 漫画立绘（支持通过 characterSources 单独切回 local 矢量兜底） */
    public loadRemoteNpc(key: string): Promise<SpriteFrame | null> {
        if (!this.shouldUseRemoteCharacter(key) && COS_CONFIG.characterSources) {
            const canonical = resolveCanonicalCharKey(key);
            if (COS_CONFIG.characterSources[key] === 'local' || COS_CONFIG.characterSources[canonical] === 'local') {
                return Promise.resolve(null);
            }
        }
        const rel = resolveNpcRemotePath(key);
        if (!rel) return Promise.resolve(null);
        return this.loadSpriteFrame(rel, '.png');
    }

    /** 预加载指定场景列表（静默失败，不阻断主流程） */
    public preloadScenes(sceneKeys: RemoteSceneKey[]): void {
        for (const key of sceneKeys) {
            void this.loadRemoteScene(key);
        }
    }

    public loadSpriteFrame(relativePath: string, ext: string): Promise<SpriteFrame | null> {
        const cached = this.cache.get(relativePath);
        if (this.isUsableFrame(cached)) {
            this.touchLru(relativePath);
            return Promise.resolve(cached);
        }
        if (cached) {
            this.cache.delete(relativePath);
            this.removeFromLru(relativePath);
        }

        const existing = this.inflight.get(relativePath);
        if (existing) {
            return existing;
        }

        const url = this.buildUrl(relativePath);
        if (this.failedUrls.has(url)) {
            return Promise.resolve(null);
        }

        const task = new Promise<SpriteFrame | null>((resolve) => {
            assetManager.loadRemote<ImageAsset>(url, { ext }, (err, imageAsset) => {
                this.inflight.delete(relativePath);
                if (err || !imageAsset) {
                    this.failedUrls.add(url);
                    console.warn(`[RemoteAssetManager] Failed to load remote asset: ${relativePath}`, err);
                    resolve(null);
                    return;
                }
                const texture = new Texture2D();
                texture.image = imageAsset;
                const sf = new SpriteFrame();
                sf.texture = texture;
                this.cache.set(relativePath, sf);
                this.touchLru(relativePath);
                resolve(sf);
            });
        });

        this.inflight.set(relativePath, task);
        return task;
    }

    /** 允许在网络恢复后重试之前失败的资源 */
    public clearFailedCache(): void {
        this.failedUrls.clear();
    }
}

export const remoteAssets = new RemoteAssetManager();
