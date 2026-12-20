/**
 * 呼噜宝 Cocos Creator 3.8.3 漫画场景与透明角色立绘清单（统一小熊布朗 + 用户版呼噜宝）
 */
export type ComicSceneKey = 'office' | 'town' | 'bakery' | 'bakery_clean' | 'maze';
export type CharacterSpriteKey =
  | 'char_pupu'
  | 'char_brown'
  | 'char_baker'
  | 'char_thief'
  | 'char_apprentice'
  | 'char_police';

export const COMIC_SCENE_PATHS: Record<ComicSceneKey, string> = {
  office: 'images/office_comic/spriteFrame',
  town: 'images/town_street_comic/spriteFrame',
  bakery: 'images/bakery_scene_comic/spriteFrame',
  bakery_clean: 'images/bakery_clean_comic/spriteFrame',
  maze: 'images/maze_chase_comic/spriteFrame',
};

export const CHARACTER_SPRITE_PATHS: Record<CharacterSpriteKey, string> = {
  char_pupu: 'images/char_pupu/spriteFrame',
  char_brown: 'images/char_brown/spriteFrame',
  char_baker: 'images/char_baker/spriteFrame',
  char_thief: 'images/char_thief/spriteFrame',
  char_apprentice: 'images/char_apprentice/spriteFrame',
  char_police: 'images/char_police/spriteFrame',
};

export interface StageActorPlacement {
  key: CharacterSpriteKey;
  rx: number;
  footRy: number;
  heightRatio: number;
  flipX?: boolean;
  label: string;
}

export const STAGE_PLACEMENTS: Record<'hub' | 'office' | 'town_explore' | 'contradiction', StageActorPlacement[]> = {
  hub: [
    { key: 'char_apprentice', rx: 0.2, footRy: 0.86, heightRatio: 0.46, label: '见习小助手' },
    { key: 'char_pupu', rx: 0.46, footRy: 0.88, heightRatio: 0.56, label: '呼噜宝' },
    { key: 'char_brown', rx: 0.7, footRy: 0.87, heightRatio: 0.48, flipX: true, label: '小熊布朗' },
    { key: 'char_thief', rx: 0.88, footRy: 0.86, heightRatio: 0.42, flipX: true, label: '怪盗 U' },
  ],
  office: [
    { key: 'char_pupu', rx: 0.22, footRy: 0.88, heightRatio: 0.54, label: '呼噜宝' },
    { key: 'char_apprentice', rx: 0.52, footRy: 0.88, heightRatio: 0.48, label: '见习小助手' },
    { key: 'char_brown', rx: 0.82, footRy: 0.88, heightRatio: 0.48, flipX: true, label: '小熊布朗' },
  ],
  town_explore: [
    { key: 'char_pupu', rx: 0.14, footRy: 0.86, heightRatio: 0.48, label: '呼噜宝' },
    { key: 'char_baker', rx: 0.36, footRy: 0.86, heightRatio: 0.44, label: '面包屋老板' },
    { key: 'char_brown', rx: 0.58, footRy: 0.86, heightRatio: 0.44, label: '小熊布朗' },
    { key: 'char_police', rx: 0.8, footRy: 0.86, heightRatio: 0.44, flipX: true, label: '汪汪警官' },
  ],
  contradiction: [
    { key: 'char_pupu', rx: 0.18, footRy: 0.87, heightRatio: 0.5, label: '呼噜宝' },
    { key: 'char_baker', rx: 0.82, footRy: 0.87, heightRatio: 0.46, flipX: true, label: '面包屋老板' },
  ],
};

/**
 * 11×9 迷宫机关数据（# 墙, . 路, S 起点, G 终点怪盗U, B 挖机开关, D 蓝漆铁门, P 紫薯派, M 呼噜印记）
 */
export const MAZE_GRID: string[] = [
  '###########',
  '#S..#P....#',
  '#.#.#.###.#',
  '#.#B..#...#',
  '#.###.#.#D#',
  '#..M..#.#.#',
  '###.###.#.#',
  '#P..#...#G#',
  '###########',
];
export const MAZE_W = 11;
export const MAZE_H = 9;
export const MAZE_START = { x: 1, y: 1 };
export const MAZE_GOAL = { x: 9, y: 7 };
export const MAZE_SWITCH = { x: 3, y: 3 };
export const MAZE_GATE = { x: 9, y: 4 };
