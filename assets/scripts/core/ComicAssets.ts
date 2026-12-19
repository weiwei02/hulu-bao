/**
 * 呼噜宝 Cocos Creator 3.8.3 漫画场景与透明角色立绘清单
 * 资源统一位于 assets/images/（4 张漫画背景 + 6 张透明角色立绘）
 */
export type ComicSceneKey = 'office' | 'town' | 'bakery' | 'maze';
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
  /** 相对场景宽度的水平位置 (0..1) */
  rx: number;
  /** 相对场景高度的脚底位置 (0..1, 底部=1) */
  footRy: number;
  /** 相对场景高度的立绘高度比例 */
  heightRatio: number;
  flipX?: boolean;
  label: string;
}

/**
 * 统一角色编排配置：
 * - 呼噜宝：用户参考图版本（黑偏分短发 + 千鸟格小帽 + 下巴双瓣屁屁脸 + 放大镜）
 * - 布朗：统一为直立深棕小狗助手（不再出现熊/狗混用）
 */
export const STAGE_PLACEMENTS: Record<'hub' | 'office' | 'town_explore' | 'contradiction', StageActorPlacement[]> = {
  hub: [
    { key: 'char_apprentice', rx: 0.2, footRy: 0.84, heightRatio: 0.48, label: '见习小助手' },
    { key: 'char_pupu', rx: 0.48, footRy: 0.86, heightRatio: 0.62, label: '呼噜宝' },
    { key: 'char_brown', rx: 0.74, footRy: 0.85, heightRatio: 0.5, flipX: true, label: '布朗' },
    { key: 'char_thief', rx: 0.86, footRy: 0.52, heightRatio: 0.28, flipX: true, label: '怪盗 U' },
  ],
  office: [
    { key: 'char_pupu', rx: 0.26, footRy: 0.84, heightRatio: 0.58, label: '呼噜宝' },
    { key: 'char_apprentice', rx: 0.54, footRy: 0.86, heightRatio: 0.54, label: '见习小助手' },
    { key: 'char_brown', rx: 0.8, footRy: 0.84, heightRatio: 0.48, flipX: true, label: '布朗' },
  ],
  town_explore: [
    { key: 'char_pupu', rx: 0.14, footRy: 0.86, heightRatio: 0.52, label: '呼噜宝' },
    { key: 'char_baker', rx: 0.36, footRy: 0.83, heightRatio: 0.46, label: '面包屋老板' },
    { key: 'char_brown', rx: 0.58, footRy: 0.82, heightRatio: 0.44, label: '布朗' },
    { key: 'char_police', rx: 0.8, footRy: 0.83, heightRatio: 0.46, flipX: true, label: '汪汪警官' },
  ],
  contradiction: [
    { key: 'char_pupu', rx: 0.22, footRy: 0.82, heightRatio: 0.58, label: '呼噜宝' },
    { key: 'char_baker', rx: 0.78, footRy: 0.82, heightRatio: 0.54, flipX: true, label: '面包屋老板' },
  ],
};
