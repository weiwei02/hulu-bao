import { Color, Graphics, Layers, Node, UITransform } from 'cc';

const DESIGN_W = 1280;
const DESIGN_H = 720;
const INK = new Color(61, 43, 31, 255);

export interface VectorScenePropRef {
  clueId: string;
  label: string;
  node: Node;
  rx: number;
  ry: number;
}

export interface VectorSceneResult {
  root: Node;
  interactiveProps: VectorScenePropRef[];
}

function makeGfxNode(parent: Node, name: string, w: number, h: number, x = 0, y = 0): { node: Node; g: Graphics } {
  const n = new Node(name);
  n.layer = Layers.Enum.UI_2D;
  n.setParent(parent);
  n.setPosition(x, y, 0);
  n.addComponent(UITransform).setContentSize(w, h);
  const g = n.addComponent(Graphics);
  return { node: n, g };
}

function strokeAndFillRect(g: Graphics, x: number, y: number, w: number, h: number, r: number, fill: Color, lw = 3) {
  g.fillColor = fill;
  g.roundRect(x, y, w, h, r);
  g.fill();
  g.strokeColor = INK;
  g.lineWidth = lw;
  g.roundRect(x, y, w, h, r);
  g.stroke();
}

/**
 * Builds the modular, data-driven EP01 Carrot Bakery vector scene:
 * - Architecture layer: wall, wood floor, shelves, hanging utensils
 * - Furniture layer: brick oven, wooden counter, back cabinet
 * - Interactive props & traces layer: each prop carries its OWN node-bound hitbox
 *   (Single Source of Truth — zero hand-typed coordinate drift or overlap!).
 */
export function buildVectorBakeryScene(
  parent: Node,
  options: {
    interactive: boolean;
    inspectedIds?: Record<string, boolean>;
    hintClueId?: string | null;
    onInspectClue?: (clueId: string) => void;
    onEmptyTap?: () => void;
  }
): VectorSceneResult {
  const root = new Node('VecScene_Bakery');
  root.layer = Layers.Enum.UI_2D;
  root.setParent(parent);
  root.addComponent(UITransform).setContentSize(DESIGN_W, DESIGN_H);

  // 1. Architecture layer: warm cream wall + wood plank floor
  const bg = makeGfxNode(root, 'Layer_Architecture', DESIGN_W, DESIGN_H);
  bg.g.fillColor = new Color(252, 240, 210, 255);
  bg.g.rect(-DESIGN_W / 2, -60, DESIGN_W, DESIGN_H / 2 + 60);
  bg.g.fill();

  bg.g.fillColor = new Color(198, 152, 102, 255);
  bg.g.rect(-DESIGN_W / 2, -DESIGN_H / 2, DESIGN_W, DESIGN_H / 2 - 60);
  bg.g.fill();

  // Floor planks
  bg.g.strokeColor = new Color(138, 96, 56, 150);
  bg.g.lineWidth = 2.2;
  for (let py = -100; py >= -340; py -= 52) {
    bg.g.moveTo(-DESIGN_W / 2, py);
    bg.g.lineTo(DESIGN_W / 2, py);
  }
  for (let px = -520; px <= 560; px += 180) {
    bg.g.moveTo(px, -60);
    bg.g.lineTo(px - 90, -360);
  }
  bg.g.stroke();

  if (options.interactive && options.onEmptyTap) {
    bg.node.on(Node.EventType.TOUCH_END, () => {
      options.onEmptyTap!();
    });
  }

  // 2. Furniture layer: back cabinet, shelves, brick oven, main wooden counter
  const furn = makeGfxNode(root, 'Layer_Furniture', DESIGN_W, DESIGN_H);
  // Back cabinet
  strokeAndFillRect(furn.g, -40, -10, 240, 120, 6, new Color(206, 162, 114, 255), 3);
  strokeAndFillRect(furn.g, -52, 104, 264, 18, 4, new Color(224, 184, 134, 255), 3);
  // Shelf on back wall
  strokeAndFillRect(furn.g, 20, 210, 170, 16, 4, new Color(188, 138, 92, 255), 2.8);
  strokeAndFillRect(furn.g, 42, 226, 42, 34, 8, new Color(224, 176, 114, 255), 2.2);
  strokeAndFillRect(furn.g, 100, 226, 28, 36, 5, new Color(206, 98, 118, 255), 2.2);
  strokeAndFillRect(furn.g, 136, 226, 28, 36, 5, new Color(238, 198, 98, 255), 2.2);

  // Brick oven (right side)
  strokeAndFillRect(furn.g, 206, -12, 270, 210, 26, new Color(204, 118, 82, 255), 3.6);
  strokeAndFillRect(furn.g, 270, 184, 142, 176, 10, new Color(194, 106, 72, 255), 3.4);
  // Oven arch opening
  furn.g.fillColor = new Color(72, 54, 46, 255);
  furn.g.ellipse(341, 78, 72, 62);
  furn.g.fill();
  furn.g.strokeColor = INK;
  furn.g.lineWidth = 3.4;
  furn.g.ellipse(341, 78, 72, 62);
  furn.g.stroke();

  // Main wooden bakery counter
  strokeAndFillRect(furn.g, -430, -210, 880, 195, 10, new Color(176, 122, 74, 255), 3.8);
  strokeAndFillRect(furn.g, -448, -32, 916, 46, 8, new Color(220, 172, 116, 255), 3.8);
  // Front wood panels
  strokeAndFillRect(furn.g, -396, -184, 240, 130, 6, new Color(162, 110, 64, 255), 2.6);
  strokeAndFillRect(furn.g, -118, -184, 240, 130, 6, new Color(162, 110, 64, 255), 2.6);
  strokeAndFillRect(furn.g, 160, -184, 240, 130, 6, new Color(162, 110, 64, 255), 2.6);

  // Decorative flour dusting on counter (NO paw prints on the counter!)
  furn.g.fillColor = new Color(255, 252, 244, 190);
  furn.g.ellipse(-285, -8, 62, 10);
  furn.g.ellipse(275, -14, 48, 8);
  furn.g.fill();

  const interactiveProps: VectorScenePropRef[] = [];

  const bindProp = (clueId: string, label: string, node: Node, rx: number, ry: number) => {
    const inspected = Boolean(options.inspectedIds && options.inspectedIds[clueId]);
    const hinted = options.hintClueId === clueId;

    if (options.interactive) {
      node.on(Node.EventType.TOUCH_END, (e: { propagationStopped: boolean }) => {
        e.propagationStopped = true;
        if (options.onInspectClue) options.onInspectClue(clueId);
      });
    }

    if (inspected || hinted) {
      const w = node.getComponent(UITransform)?.width ?? 80;
      const h = node.getComponent(UITransform)?.height ?? 80;
      const ring = makeGfxNode(node, `Highlight_${clueId}`, w + 18, h + 18);
      ring.g.strokeColor = hinted ? new Color(241, 196, 15, 255) : new Color(46, 134, 193, 255);
      ring.g.lineWidth = hinted ? 4.5 : 3.5;
      ring.g.roundRect(-w / 2 - 6, -h / 2 - 6, w + 12, h + 12, 14);
      ring.g.stroke();
    }

    interactiveProps.push({ clueId, label, node, rx, ry });
  };

  // --- Interactive Prop 1: ep1_c4 — Wide White Flour Paw Print Trail on FLOOR ---
  const pawTrail = makeGfxNode(root, 'Prop_ep1_c4_PawTrail', 440, 100, -340, -280);
  const pawOffsets = [-170, -85, 0, 85, 170];
  for (const ox of pawOffsets) {
    const pg = pawTrail.g;
    pg.fillColor = new Color(255, 252, 245, 238);
    pg.ellipse(ox, -6, 18, 12);
    pg.circle(ox - 16, 10, 6);
    pg.circle(ox - 5, 16, 6.5);
    pg.circle(ox + 7, 15, 6.5);
    pg.circle(ox + 17, 9, 6);
    pg.fill();
  }
  bindProp('ep1_c4', '木地板上的宽大面粉爪印', pawTrail.node, 0.23, 0.89);

  // --- Interactive Prop 2: ep1_c3 — Tipped Burlap Flour Sack ---
  const sack = makeGfxNode(root, 'Prop_ep1_c3_FlourSack', 150, 110, -405, -165);
  // Spilled flour puddle
  sack.g.fillColor = new Color(255, 252, 245, 235);
  sack.g.ellipse(42, -24, 42, 16);
  sack.g.fill();
  // Burlap sack body
  strokeAndFillRect(sack.g, -62, -22, 86, 64, 24, new Color(218, 194, 156, 255), 3.2);
  sack.g.fillColor = new Color(255, 252, 245, 255);
  sack.g.ellipse(22, -6, 16, 20);
  sack.g.fill();
  bindProp('ep1_c3', '倒地的粗布面粉袋', sack.node, 0.18, 0.73);

  // --- Interactive Prop 3: ep1_d1 — Tipped Left Wicker Basket + Blue Ribbon ---
  const leftBasket = makeGfxNode(root, 'Prop_ep1_d1_RibbonBasket', 130, 190, -340, -28);
  // Blue bow ribbon draping over counter edge
  leftBasket.g.strokeColor = new Color(68, 134, 204, 255);
  leftBasket.g.lineWidth = 10;
  leftBasket.g.moveTo(-26, 26);
  leftBasket.g.lineTo(-42, -46);
  leftBasket.g.lineTo(-18, -86);
  leftBasket.g.stroke();
  leftBasket.g.strokeColor = INK;
  leftBasket.g.lineWidth = 2.0;
  leftBasket.g.moveTo(-26, 26);
  leftBasket.g.lineTo(-42, -46);
  leftBasket.g.lineTo(-18, -86);
  leftBasket.g.stroke();
  // Small tipped wicker basket
  strokeAndFillRect(leftBasket.g, -22, 18, 68, 52, 14, new Color(198, 152, 92, 255), 3.0);
  bindProp('ep1_d1', '台面左侧垂落的蓝丝带与小藤篮', leftBasket.node, 0.24, 0.54);

  // --- Interactive Prop 4: ep1_c1 — Upright Glass Dome + Tipped Dome + Empty Plate ---
  const domes = makeGfxNode(root, 'Prop_ep1_c1_DomesAndPlate', 360, 130, -35, 22);
  // Left upright glass dome on pedestal
  strokeAndFillRect(domes.g, -148, -32, 72, 10, 4, new Color(216, 228, 236, 255), 2.4);
  domes.g.fillColor = new Color(224, 244, 252, 150);
  domes.g.ellipse(-112, -2, 34, 34);
  domes.g.fill();
  domes.g.strokeColor = new Color(128, 156, 174, 255);
  domes.g.lineWidth = 2.8;
  domes.g.ellipse(-112, -2, 34, 34);
  domes.g.stroke();
  // Middle tipped glass dome with separated lid
  domes.g.fillColor = new Color(224, 244, 252, 150);
  domes.g.ellipse(-28, -4, 32, 26);
  domes.g.fill();
  domes.g.strokeColor = new Color(128, 156, 174, 255);
  domes.g.lineWidth = 2.8;
  domes.g.ellipse(-28, -4, 32, 26);
  domes.g.stroke();
  // Right empty white ceramic plate with crumbs
  domes.g.fillColor = new Color(252, 250, 245, 255);
  domes.g.ellipse(128, -22, 46, 14);
  domes.g.fill();
  domes.g.strokeColor = INK;
  domes.g.lineWidth = 2.6;
  domes.g.ellipse(128, -22, 46, 14);
  domes.g.stroke();
  domes.g.fillColor = new Color(198, 148, 86, 255);
  domes.g.circle(116, -22, 3);
  domes.g.circle(140, -24, 2.5);
  domes.g.fill();
  bindProp('ep1_c1', '完好歪倒的玻璃甜品罩与空盘', domes.node, 0.47, 0.47);

  // --- Interactive Prop 5: ep1_c2 — Wooden Spoon in Wet Purple Potato Mash ---
  const spoon = makeGfxNode(root, 'Prop_ep1_c2_SpoonMash', 96, 72, 16, -6);
  spoon.g.fillColor = new Color(168, 92, 208, 235);
  spoon.g.ellipse(-4, -8, 28, 12);
  spoon.g.circle(16, -12, 7);
  spoon.g.fill();
  // Wooden spoon handle
  spoon.g.strokeColor = new Color(138, 88, 48, 255);
  spoon.g.lineWidth = 7;
  spoon.g.moveTo(-6, -4);
  spoon.g.lineTo(36, 18);
  spoon.g.stroke();
  bindProp('ep1_c2', '沾着湿润紫薯泥的木勺', spoon.node, 0.51, 0.51);

  // --- Interactive Prop 6: ep1_d2 — Right EMPTY Glass Dome (NO bread, NO base!) ---
  const rightDome = makeGfxNode(root, 'Prop_ep1_d2_EmptyGlassDome', 100, 96, 252, 8);
  rightDome.g.fillColor = new Color(224, 244, 252, 145);
  rightDome.g.ellipse(0, -4, 38, 34);
  rightDome.g.fill();
  rightDome.g.strokeColor = new Color(128, 156, 174, 255);
  rightDome.g.lineWidth = 3.0;
  rightDome.g.ellipse(0, -4, 38, 34);
  rightDome.g.stroke();
  // Knob on top
  rightDome.g.fillColor = new Color(216, 236, 246, 255);
  rightDome.g.circle(0, 32, 6);
  rightDome.g.fill();
  bindProp('ep1_d2', '右侧完好的空玻璃罩', rightDome.node, 0.70, 0.49);

  // Decorative non-clue tipped basket spilling flour on far right (clearly separate from ep1_d2!)
  const rightBasket = makeGfxNode(root, 'Decor_RightFlourBasket', 120, 88, 388, 2);
  rightBasket.g.fillColor = new Color(255, 252, 245, 235);
  rightBasket.g.ellipse(-18, -22, 34, 12);
  rightBasket.g.fill();
  strokeAndFillRect(rightBasket.g, -4, -18, 56, 48, 14, new Color(198, 152, 92, 255), 3.0);

  return { root, interactiveProps };
}
