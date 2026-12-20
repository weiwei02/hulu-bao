import { Color, Graphics, Layers, Node, UITransform } from 'cc';
import { VectorPropId } from './VectorPropKit';

/**
 * Non-core scene synthesizer for 《呼噜宝侦探》.
 * Instead of generating 56 separate bitmap backgrounds, every non-core episode location
 * maps to 1 of 6 cohesive theme presets composed over the 3 core comic base backdrops
 * (office / bakery / town) with subtle atmospheric tinting and reusable vector prop hints.
 */

export type CoreBackdropKey = 'office' | 'bakery' | 'bakery_clean' | 'town';

export type NonCoreThemeId =
  | 'core'
  | 'public_hall'
  | 'museum'
  | 'inn'
  | 'harbor_park'
  | 'train'
  | 'observatory_castle';

export interface SceneThemeSpec {
  id: NonCoreThemeId;
  /** Which core comic backdrop image to layer under this theme. */
  baseBackdrop: CoreBackdropKey;
  /** Subtle warm/cool atmospheric overlay color (alpha kept low to preserve comic linework). */
  tintOverlay: Color;
  /** Header plaque / signage accent color for synthesized non-core themes. */
  accentColor: Color;
  /** Suggested reusable vector props to dress the scene cleanly. */
  propSlots: Array<{ id: VectorPropId; rx: number; ry: number; scale?: number; angleDeg?: number }>;
}

export const SCENE_THEME_PRESETS: Record<NonCoreThemeId, SceneThemeSpec> = {
  core: {
    id: 'core',
    baseBackdrop: 'bakery',
    tintOverlay: new Color(255, 250, 240, 0),
    accentColor: new Color(188, 128, 62, 255),
    propSlots: [],
  },
  public_hall: {
    id: 'public_hall',
    baseBackdrop: 'office',
    tintOverlay: new Color(214, 232, 244, 38),
    accentColor: new Color(76, 126, 168, 255),
    propSlots: [
      { id: 'book', rx: 0.14, ry: 0.78, scale: 0.9 },
      { id: 'clock_gear', rx: 0.86, ry: 0.28, scale: 0.72 },
      { id: 'pencil', rx: 0.26, ry: 0.84, scale: 0.85, angleDeg: -12 },
    ],
  },
  museum: {
    id: 'museum',
    baseBackdrop: 'office',
    tintOverlay: new Color(242, 224, 186, 42),
    accentColor: new Color(172, 124, 58, 255),
    propSlots: [
      { id: 'glass_dome', rx: 0.18, ry: 0.72, scale: 0.92 },
      { id: 'key', rx: 0.82, ry: 0.78, scale: 0.82, angleDeg: 18 },
      { id: 'magnifying_glass', rx: 0.86, ry: 0.3, scale: 0.78 },
    ],
  },
  inn: {
    id: 'inn',
    baseBackdrop: 'bakery_clean',
    tintOverlay: new Color(246, 206, 182, 36),
    accentColor: new Color(186, 98, 72, 255),
    propSlots: [
      { id: 'cup', rx: 0.16, ry: 0.78, scale: 0.92 },
      { id: 'basket', rx: 0.84, ry: 0.76, scale: 0.9 },
      { id: 'bottle', rx: 0.74, ry: 0.82, scale: 0.82 },
    ],
  },
  harbor_park: {
    id: 'harbor_park',
    baseBackdrop: 'town',
    tintOverlay: new Color(172, 226, 236, 42),
    accentColor: new Color(46, 138, 158, 255),
    propSlots: [
      { id: 'crate', rx: 0.14, ry: 0.78, scale: 0.92 },
      { id: 'ribbon', rx: 0.86, ry: 0.32, scale: 0.82, angleDeg: 10 },
      { id: 'bottle', rx: 0.24, ry: 0.82, scale: 0.78 },
    ],
  },
  train: {
    id: 'train',
    baseBackdrop: 'town',
    tintOverlay: new Color(238, 222, 196, 36),
    accentColor: new Color(148, 86, 72, 255),
    propSlots: [
      { id: 'receipt', rx: 0.18, ry: 0.76, scale: 0.9, angleDeg: -10 },
      { id: 'clock_gear', rx: 0.84, ry: 0.26, scale: 0.78 },
      { id: 'crate', rx: 0.82, ry: 0.8, scale: 0.88 },
    ],
  },
  observatory_castle: {
    id: 'observatory_castle',
    baseBackdrop: 'office',
    tintOverlay: new Color(92, 108, 152, 54),
    accentColor: new Color(118, 96, 174, 255),
    propSlots: [
      { id: 'purple_card', rx: 0.16, ry: 0.76, scale: 0.9, angleDeg: -14 },
      { id: 'clock_gear', rx: 0.85, ry: 0.28, scale: 0.82 },
      { id: 'key', rx: 0.78, ry: 0.82, scale: 0.85 },
    ],
  },
};

/**
 * Resolves any of the 59 episode `location` names to either a clean core backdrop
 * or one of the 6 synthesized non-core theme presets.
 */
export function resolveSceneTheme(location: string, fallbackMainScene: CoreBackdropKey): SceneThemeSpec {
  if (location === '呼噜宝事务所') {
    return { ...SCENE_THEME_PRESETS.core, baseBackdrop: 'office' };
  }
  if (/面包屋|甜品屋|糖果工坊/.test(location) && !/博览馆/.test(location)) {
    return { ...SCENE_THEME_PRESETS.core, baseBackdrop: 'bakery' };
  }
  if (/博物馆|博览馆|古生物|珠宝廊|修复室/.test(location)) {
    return SCENE_THEME_PRESETS.museum;
  }
  if (/温泉旅馆/.test(location)) {
    return SCENE_THEME_PRESETS.inn;
  }
  if (/海风|港口|游乐园|水族馆|灯塔|邮轮|马戏团/.test(location)) {
    return SCENE_THEME_PRESETS.harbor_park;
  }
  if (/彩虹|列车|站台|车站/.test(location)) {
    return SCENE_THEME_PRESETS.train;
  }
  if (/天文台|古堡|塔/.test(location)) {
    return SCENE_THEME_PRESETS.observatory_castle;
  }
  if (/图书馆|小学|美术馆|音乐厅|大剧院|钟表铺|书屋|警察局|密室|档案室/.test(location)) {
    return SCENE_THEME_PRESETS.public_hall;
  }
  return { ...SCENE_THEME_PRESETS.core, baseBackdrop: fallbackMainScene };
}

/**
 * Creates a lightweight UI_2D atmospheric tint overlay node placed over the core comic backdrop
 * to synthesize a non-core scene without needing separate bitmap artwork.
 */
export function createThemeTintLayer(spec: SceneThemeSpec, width: number, height: number): Node | null {
  if (spec.id === 'core' || spec.tintOverlay.a <= 0) return null;
  const node = new Node(`SceneThemeTint_${spec.id}`);
  node.layer = Layers.Enum.UI_2D;
  node.addComponent(UITransform).setContentSize(width, height);
  const g = node.addComponent(Graphics);
  g.fillColor = spec.tintOverlay;
  g.rect(-width / 2, -height / 2, width, height);
  g.fill();
  return node;
}
