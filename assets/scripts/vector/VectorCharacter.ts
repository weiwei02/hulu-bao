import { Color, Graphics, Layers, Node, UITransform, Vec3 } from 'cc';

export type AnimalBase = 'bear' | 'dog' | 'rabbit' | 'penguin' | 'cat' | 'boy';
export type CharacterExpression = 'calm' | 'smile' | 'worried' | 'surprised' | 'smirk';
export type HatStyle = 'none' | 'chef_hat' | 'police_cap' | 'postal_cap' | 'top_hat' | 'plaid_cap' | 'beret' | 'deerstalker';
export type OutfitStyle = 'chef_apron' | 'police_uniform' | 'postal_uniform' | 'phantom_cape' | 'overalls' | 'pastry_apron' | 'detective_coat' | 'reporter_cape';
export type PropStyle = 'none' | 'empty_tray' | 'purple_pie' | 'gold_pie' | 'receipt' | 'camera' | 'notebook' | 'magnifying_glass' | 'flour_whisk';
export type TraceTag = 'shoe_flour' | 'apron_mash' | 'cape_thread';

export interface VectorCharacterConfig {
  id: string;
  species: AnimalBase;
  skinColor: Color;
  accentColor: Color;
  outfit: OutfitStyle;
  outfitColor: Color;
  hat: HatStyle;
  hatColor: Color;
  shoeColor: Color;
  expression: CharacterExpression;
  prop: PropStyle;
  traces?: TraceTag[];
}

const INK = new Color(61, 43, 31, 255);

/** Base design dimensions of a full-body modular vector character (origin at feet center). */
export const CHAR_BASE_W = 180;
export const CHAR_BASE_H = 260;

/**
 * Single reusable character template registry.
 * Every species has ONE base template; outfit, hat, shoes, expression, held prop,
 * and dynamic clue traces are all composed from independent vector layers.
 */
export const VECTOR_CHARACTER_PRESETS: Record<string, VectorCharacterConfig> = {
  char_pupu: {
    id: 'char_pupu',
    species: 'boy',
    skinColor: new Color(248, 214, 186, 255),
    accentColor: new Color(235, 178, 148, 255),
    outfit: 'detective_coat',
    outfitColor: new Color(204, 168, 108, 255),
    hat: 'deerstalker',
    hatColor: new Color(138, 102, 64, 255),
    shoeColor: new Color(92, 62, 42, 255),
    expression: 'smile',
    prop: 'magnifying_glass',
    traces: [],
  },
  char_baker: {
    id: 'char_baker',
    species: 'dog',
    skinColor: new Color(214, 168, 118, 255),
    accentColor: new Color(246, 224, 196, 255),
    outfit: 'chef_apron',
    outfitColor: new Color(132, 98, 74, 255),
    hat: 'chef_hat',
    hatColor: new Color(252, 248, 238, 255),
    shoeColor: new Color(102, 68, 44, 255),
    expression: 'worried',
    // Empty tray by default during case investigation (no golden-pie visual conflict!)
    prop: 'empty_tray',
    traces: ['shoe_flour'],
  },
  char_police: {
    id: 'char_police',
    species: 'dog',
    skinColor: new Color(232, 182, 120, 255),
    accentColor: new Color(252, 238, 214, 255),
    outfit: 'police_uniform',
    outfitColor: new Color(64, 92, 134, 255),
    hat: 'police_cap',
    hatColor: new Color(52, 76, 112, 255),
    shoeColor: new Color(48, 42, 40, 255),
    expression: 'smile',
    prop: 'none',
    traces: [],
  },
  char_brown: {
    id: 'char_brown',
    species: 'bear',
    skinColor: new Color(168, 118, 78, 255),
    accentColor: new Color(224, 192, 154, 255),
    outfit: 'overalls',
    outfitColor: new Color(106, 136, 164, 255),
    hat: 'plaid_cap',
    hatColor: new Color(96, 112, 128, 255),
    shoeColor: new Color(104, 68, 46, 255),
    expression: 'calm',
    prop: 'notebook',
    traces: [],
  },
  char_apprentice: {
    id: 'char_apprentice',
    species: 'boy',
    skinColor: new Color(248, 216, 188, 255),
    accentColor: new Color(234, 184, 152, 255),
    outfit: 'reporter_cape',
    outfitColor: new Color(188, 210, 146, 255),
    hat: 'beret',
    hatColor: new Color(168, 132, 92, 255),
    shoeColor: new Color(118, 78, 48, 255),
    expression: 'smile',
    prop: 'camera',
    traces: [],
  },
  npc_rabbit: {
    id: 'npc_rabbit',
    species: 'rabbit',
    skinColor: new Color(246, 238, 228, 255),
    accentColor: new Color(244, 192, 196, 255),
    outfit: 'pastry_apron',
    outfitColor: new Color(118, 196, 142, 255),
    hat: 'none',
    hatColor: new Color(255, 255, 255, 255),
    shoeColor: new Color(120, 88, 68, 255),
    expression: 'smile',
    prop: 'flour_whisk',
    traces: [],
  },
  npc_postman: {
    id: 'npc_postman',
    species: 'penguin',
    skinColor: new Color(64, 84, 108, 255),
    accentColor: new Color(250, 248, 242, 255),
    outfit: 'postal_uniform',
    outfitColor: new Color(36, 148, 136, 255),
    hat: 'postal_cap',
    hatColor: new Color(26, 118, 110, 255),
    shoeColor: new Color(236, 154, 48, 255),
    expression: 'calm',
    prop: 'receipt',
    traces: [],
  },
  char_thief: {
    id: 'char_thief',
    species: 'boy',
    skinColor: new Color(244, 214, 190, 255),
    accentColor: new Color(232, 182, 154, 255),
    outfit: 'phantom_cape',
    outfitColor: new Color(56, 48, 72, 255),
    hat: 'top_hat',
    hatColor: new Color(46, 40, 56, 255),
    shoeColor: new Color(42, 36, 48, 255),
    expression: 'smirk',
    // Clean empty hands — ZERO stolen-pie spoiler!
    prop: 'none',
    traces: [],
  },
};

function makeLayer(parent: Node, name: string, w = CHAR_BASE_W, h = CHAR_BASE_H): { node: Node; g: Graphics } {
  const n = new Node(name);
  n.layer = Layers.Enum.UI_2D;
  n.setParent(parent);
  n.addComponent(UITransform).setContentSize(w, h);
  const g = n.addComponent(Graphics);
  return { node: n, g };
}

function drawOutlinedCircle(g: Graphics, cx: number, cy: number, r: number, fill: Color, lineWidth = 3.2) {
  g.fillColor = fill;
  g.circle(cx, cy, r);
  g.fill();
  g.strokeColor = INK;
  g.lineWidth = lineWidth;
  g.circle(cx, cy, r);
  g.stroke();
}

function drawOutlinedEllipse(g: Graphics, cx: number, cy: number, rx: number, ry: number, fill: Color, lineWidth = 3.2) {
  g.fillColor = fill;
  g.ellipse(cx, cy, rx, ry);
  g.fill();
  g.strokeColor = INK;
  g.lineWidth = lineWidth;
  g.ellipse(cx, cy, rx, ry);
  g.stroke();
}

function drawOutlinedRect(g: Graphics, x: number, y: number, w: number, h: number, r: number, fill: Color, lineWidth = 3.0) {
  g.fillColor = fill;
  g.roundRect(x, y, w, h, r);
  g.fill();
  g.strokeColor = INK;
  g.lineWidth = lineWidth;
  g.roundRect(x, y, w, h, r);
  g.stroke();
}

function drawBaseSpecies(g: Graphics, cfg: VectorCharacterConfig) {
  // Tail behind body
  if (cfg.species === 'dog') {
    drawOutlinedEllipse(g, 42, 68, 12, 22, cfg.skinColor);
  } else if (cfg.species === 'bear') {
    drawOutlinedCircle(g, 42, 62, 12, cfg.skinColor);
  } else if (cfg.species === 'rabbit') {
    drawOutlinedCircle(g, 40, 62, 14, new Color(252, 250, 246, 255));
  }

  // Legs
  drawOutlinedRect(g, -30, 14, 22, 46, 10, cfg.skinColor);
  drawOutlinedRect(g, 8, 14, 22, 46, 10, cfg.skinColor);

  // Torso base
  drawOutlinedEllipse(g, 0, 96, 44, 54, cfg.skinColor);
  if (cfg.species === 'penguin') {
    // Cream penguin belly
    g.fillColor = cfg.accentColor;
    g.ellipse(0, 92, 30, 42);
    g.fill();
  }

  // Arms / wings
  if (cfg.species === 'penguin') {
    drawOutlinedEllipse(g, -46, 100, 12, 30, cfg.skinColor);
    drawOutlinedEllipse(g, 46, 100, 12, 30, cfg.skinColor);
  } else {
    drawOutlinedEllipse(g, -46, 102, 13, 28, cfg.skinColor);
    drawOutlinedEllipse(g, 46, 102, 13, 28, cfg.skinColor);
  }

  // Ears behind head
  if (cfg.species === 'bear') {
    drawOutlinedCircle(g, -38, 212, 16, cfg.skinColor);
    drawOutlinedCircle(g, -38, 212, 8, cfg.accentColor, 1.5);
    drawOutlinedCircle(g, 38, 212, 16, cfg.skinColor);
    drawOutlinedCircle(g, 38, 212, 8, cfg.accentColor, 1.5);
  } else if (cfg.species === 'dog') {
    drawOutlinedEllipse(g, -46, 198, 14, 26, cfg.skinColor);
    drawOutlinedEllipse(g, 46, 198, 14, 26, cfg.skinColor);
  } else if (cfg.species === 'rabbit') {
    // Iconic lop ears
    drawOutlinedEllipse(g, -46, 192, 14, 34, cfg.skinColor);
    g.fillColor = cfg.accentColor;
    g.ellipse(-46, 192, 7, 22);
    g.fill();
    drawOutlinedEllipse(g, 46, 192, 14, 34, cfg.skinColor);
    g.fillColor = cfg.accentColor;
    g.ellipse(46, 192, 7, 22);
    g.fill();
  }

  // Head
  drawOutlinedEllipse(g, 0, 182, 50, 44, cfg.skinColor, 3.6);

  // Species facial markings
  if (cfg.species === 'penguin') {
    g.fillColor = cfg.accentColor;
    g.ellipse(0, 174, 36, 28);
    g.fill();
    // Orange beak
    g.fillColor = new Color(242, 162, 52, 255);
    g.moveTo(-10, 172);
    g.lineTo(10, 172);
    g.lineTo(0, 158);
    g.close();
    g.fill();
    g.strokeColor = INK;
    g.lineWidth = 2.4;
    g.moveTo(-10, 172);
    g.lineTo(10, 172);
    g.lineTo(0, 158);
    g.close();
    g.stroke();
  } else if (cfg.species === 'dog' || cfg.species === 'bear') {
    drawOutlinedEllipse(g, 0, 168, 22, 15, cfg.accentColor, 2.2);
    // Nose
    g.fillColor = new Color(68, 46, 36, 255);
    g.ellipse(0, 173, 7, 5);
    g.fill();
  } else if (cfg.species === 'rabbit') {
    g.fillColor = cfg.accentColor;
    g.ellipse(0, 171, 6, 4);
    g.fill();
  } else if (cfg.species === 'boy') {
    // Soft cheek blush
    g.fillColor = new Color(244, 154, 148, 120);
    g.ellipse(-28, 168, 9, 5);
    g.ellipse(28, 168, 9, 5);
    g.fill();
  }
}

function drawOutfit(g: Graphics, cfg: VectorCharacterConfig) {
  const c = cfg.outfitColor;
  if (cfg.outfit === 'detective_coat') {
    drawOutlinedRect(g, -42, 62, 84, 78, 14, c);
    // Collar + brass button
    g.strokeColor = INK;
    g.lineWidth = 2.4;
    g.moveTo(-18, 138);
    g.lineTo(0, 114);
    g.lineTo(18, 138);
    g.stroke();
    drawOutlinedCircle(g, 0, 96, 5, new Color(238, 194, 78, 255), 1.8);
    drawOutlinedCircle(g, 0, 78, 5, new Color(238, 194, 78, 255), 1.8);
  } else if (cfg.outfit === 'chef_apron' || cfg.outfit === 'pastry_apron') {
    drawOutlinedRect(g, -42, 88, 84, 52, 14, new Color(252, 248, 238, 255));
    drawOutlinedRect(g, -34, 56, 68, 66, 10, c);
    // Apron strings & pocket
    g.strokeColor = INK;
    g.lineWidth = 2.2;
    g.moveTo(-22, 122);
    g.lineTo(-22, 138);
    g.moveTo(22, 122);
    g.lineTo(22, 138);
    g.stroke();
    drawOutlinedRect(g, -18, 66, 36, 18, 4, new Color(255, 250, 238, 190), 1.8);
  } else if (cfg.outfit === 'police_uniform' || cfg.outfit === 'postal_uniform') {
    drawOutlinedRect(g, -42, 58, 84, 82, 12, c);
    // Belt
    drawOutlinedRect(g, -42, 74, 84, 12, 3, new Color(56, 46, 40, 255), 2.0);
    drawOutlinedRect(g, -9, 73, 18, 14, 3, new Color(242, 198, 72, 255), 1.8);
    // Badge
    drawOutlinedCircle(g, 20, 114, 7, new Color(244, 204, 78, 255), 1.8);
    // Postal crossbody bag strap
    if (cfg.outfit === 'postal_uniform') {
      g.strokeColor = new Color(138, 86, 44, 255);
      g.lineWidth = 7;
      g.moveTo(-30, 136);
      g.lineTo(28, 72);
      g.stroke();
      drawOutlinedRect(g, 16, 56, 26, 24, 5, new Color(164, 104, 52, 255), 2.2);
    }
  } else if (cfg.outfit === 'overalls') {
    drawOutlinedRect(g, -42, 92, 84, 48, 14, new Color(252, 246, 234, 255));
    drawOutlinedRect(g, -36, 44, 72, 68, 10, c);
    drawOutlinedCircle(g, -22, 108, 4.5, new Color(230, 190, 92, 255), 1.6);
    drawOutlinedCircle(g, 22, 108, 4.5, new Color(230, 190, 92, 255), 1.6);
  } else if (cfg.outfit === 'reporter_cape') {
    drawOutlinedRect(g, -40, 62, 80, 74, 12, new Color(248, 240, 222, 255));
    // Cape
    g.fillColor = c;
    g.moveTo(-48, 132);
    g.lineTo(48, 132);
    g.lineTo(60, 68);
    g.lineTo(-60, 68);
    g.close();
    g.fill();
    g.strokeColor = INK;
    g.lineWidth = 3;
    g.moveTo(-48, 132);
    g.lineTo(48, 132);
    g.lineTo(60, 68);
    g.lineTo(-60, 68);
    g.close();
    g.stroke();
    // Blue scarf + star clasp
    drawOutlinedRect(g, -32, 126, 64, 14, 7, new Color(110, 168, 212, 255), 2.2);
    drawOutlinedCircle(g, 0, 128, 7, new Color(248, 208, 76, 255), 1.8);
  } else if (cfg.outfit === 'phantom_cape') {
    // Flowing dark cape with purple inner lining
    g.fillColor = new Color(122, 82, 158, 255);
    g.moveTo(-46, 136);
    g.lineTo(46, 136);
    g.lineTo(68, 48);
    g.lineTo(-68, 48);
    g.close();
    g.fill();
    drawOutlinedRect(g, -38, 56, 76, 82, 10, c);
    // Domino mask over eyes on top of head
    drawOutlinedRect(g, -38, 180, 76, 20, 10, new Color(44, 38, 52, 255), 2.2);
  }
}

function drawShoesAndTraces(g: Graphics, cfg: VectorCharacterConfig) {
  drawOutlinedEllipse(g, -20, 12, 18, 10, cfg.shoeColor);
  drawOutlinedEllipse(g, 20, 12, 18, 10, cfg.shoeColor);

  const traces = cfg.traces || [];
  if (traces.indexOf('shoe_flour') >= 0) {
    // Dynamic flour dust overlay directly on the shoes!
    g.fillColor = new Color(255, 252, 245, 235);
    g.ellipse(-24, 14, 9, 5);
    g.ellipse(16, 15, 10, 5);
    g.circle(-14, 10, 4);
    g.circle(26, 11, 4);
    g.fill();
  }
  if (traces.indexOf('apron_mash') >= 0) {
    g.fillColor = new Color(172, 96, 212, 230);
    g.ellipse(-8, 78, 12, 7);
    g.circle(6, 74, 5);
    g.fill();
  }
  if (traces.indexOf('cape_thread') >= 0) {
    g.strokeColor = new Color(142, 68, 173, 255);
    g.lineWidth = 3;
    g.moveTo(28, 66);
    g.lineTo(44, 56);
    g.stroke();
  }
}

function drawEyesAndMouth(g: Graphics, cfg: VectorCharacterConfig) {
  // Eyes
  const eyeY = cfg.species === 'penguin' ? 186 : 190;
  const eyeColor = cfg.outfit === 'phantom_cape' ? new Color(255, 252, 245, 255) : INK;
  g.fillColor = eyeColor;
  g.circle(-17, eyeY, 5.2);
  g.circle(17, eyeY, 5.2);
  g.fill();

  if (cfg.outfit === 'phantom_cape') {
    g.fillColor = INK;
    g.circle(-17, eyeY, 2.8);
    g.circle(17, eyeY, 2.8);
    g.fill();
  }

  // Mouth expression
  g.strokeColor = INK;
  g.lineWidth = 2.6;
  const my = cfg.species === 'penguin' ? 152 : 162;
  if (cfg.expression === 'smile') {
    g.arc(0, my + 4, 11, Math.PI * 1.15, Math.PI * 1.85, true);
    g.stroke();
  } else if (cfg.expression === 'smirk') {
    g.moveTo(-10, my);
    g.lineTo(12, my + 6);
    g.stroke();
  } else if (cfg.expression === 'worried') {
    g.arc(0, my - 4, 10, Math.PI * 0.15, Math.PI * 0.85, false);
    g.stroke();
    // Sweat drop
    g.fillColor = new Color(128, 206, 246, 240);
    g.ellipse(38, 194, 4.5, 7);
    g.fill();
    g.strokeColor = INK;
    g.lineWidth = 1.6;
    g.ellipse(38, 194, 4.5, 7);
    g.stroke();
  } else if (cfg.expression === 'surprised') {
    g.circle(0, my, 6);
    g.stroke();
  } else {
    g.moveTo(-8, my);
    g.lineTo(8, my);
    g.stroke();
  }
}

function drawHat(g: Graphics, cfg: VectorCharacterConfig) {
  const c = cfg.hatColor;
  if (cfg.hat === 'none') return;
  if (cfg.hat === 'chef_hat') {
    drawOutlinedRect(g, -28, 214, 56, 20, 4, c);
    drawOutlinedCircle(g, -18, 238, 16, c);
    drawOutlinedCircle(g, 0, 244, 19, c);
    drawOutlinedCircle(g, 18, 238, 16, c);
  } else if (cfg.hat === 'police_cap' || cfg.hat === 'postal_cap') {
    drawOutlinedEllipse(g, 0, 224, 38, 16, c);
    drawOutlinedRect(g, -30, 212, 60, 12, 4, new Color(42, 48, 58, 255), 2.4);
    drawOutlinedCircle(g, 0, 226, 7, new Color(244, 204, 78, 255), 1.8);
  } else if (cfg.hat === 'top_hat') {
    drawOutlinedEllipse(g, 0, 218, 48, 10, c);
    drawOutlinedRect(g, -32, 218, 64, 40, 5, c);
    drawOutlinedRect(g, -32, 224, 64, 10, 2, new Color(138, 86, 176, 255), 2.0);
  } else if (cfg.hat === 'plaid_cap' || cfg.hat === 'deerstalker') {
    drawOutlinedEllipse(g, 0, 220, 42, 16, c);
    drawOutlinedRect(g, -38, 212, 34, 8, 4, c, 2.2);
    g.strokeColor = new Color(244, 236, 220, 180);
    g.lineWidth = 1.6;
    g.moveTo(-24, 220);
    g.lineTo(24, 220);
    g.moveTo(0, 206);
    g.lineTo(0, 234);
    g.stroke();
  } else if (cfg.hat === 'beret') {
    drawOutlinedEllipse(g, 8, 224, 32, 14, c);
    drawOutlinedCircle(g, 8, 238, 4, c, 2.0);
  }
}

function drawProp(g: Graphics, prop: PropStyle) {
  if (prop === 'none') return;
  if (prop === 'empty_tray') {
    // Clean empty wooden serving tray — zero pie!
    drawOutlinedRect(g, -44, 88, 88, 14, 5, new Color(196, 148, 96, 255), 2.6);
    g.strokeColor = new Color(140, 98, 56, 255);
    g.lineWidth = 2.0;
    g.moveTo(-34, 95);
    g.lineTo(34, 95);
    g.stroke();
  } else if (prop === 'purple_pie' || prop === 'gold_pie') {
    const fill = prop === 'purple_pie' ? new Color(156, 86, 198, 255) : new Color(244, 186, 72, 255);
    drawOutlinedRect(g, -44, 86, 88, 12, 5, new Color(196, 148, 96, 255), 2.4);
    drawOutlinedEllipse(g, 0, 102, 28, 11, fill, 2.6);
  } else if (prop === 'magnifying_glass') {
    g.strokeColor = new Color(138, 92, 48, 255);
    g.lineWidth = 6;
    g.moveTo(46, 100);
    g.lineTo(66, 78);
    g.stroke();
    drawOutlinedCircle(g, 42, 108, 16, new Color(214, 240, 252, 190), 3.4);
  } else if (prop === 'camera') {
    drawOutlinedRect(g, -22, 92, 44, 30, 6, new Color(172, 142, 108, 255), 2.6);
    drawOutlinedCircle(g, 0, 106, 10, new Color(76, 88, 102, 255), 2.4);
    drawOutlinedCircle(g, 0, 106, 4.5, new Color(180, 224, 248, 230), 1.4);
  } else if (prop === 'notebook') {
    drawOutlinedRect(g, -26, 90, 44, 34, 4, new Color(246, 232, 196, 255), 2.4);
    g.strokeColor = new Color(138, 110, 78, 200);
    g.lineWidth = 1.6;
    g.moveTo(-18, 112);
    g.lineTo(10, 112);
    g.moveTo(-18, 104);
    g.lineTo(10, 104);
    g.stroke();
  } else if (prop === 'receipt') {
    drawOutlinedRect(g, -64, 92, 34, 42, 4, new Color(255, 252, 242, 255), 2.2);
    g.strokeColor = new Color(96, 118, 134, 220);
    g.lineWidth = 1.8;
    g.moveTo(-58, 120);
    g.lineTo(-36, 120);
    g.moveTo(-58, 112);
    g.lineTo(-36, 112);
    g.moveTo(-58, 104);
    g.lineTo(-42, 104);
    g.stroke();
  } else if (prop === 'flour_whisk') {
    g.strokeColor = new Color(156, 112, 68, 255);
    g.lineWidth = 5;
    g.moveTo(48, 92);
    g.lineTo(54, 126);
    g.stroke();
    drawOutlinedEllipse(g, 55, 136, 9, 13, new Color(220, 226, 232, 255), 2.2);
  }
}

/**
 * Builds a complete, UI_2D-safe, layered modular vector character node.
 * Origin (0,0) is at the bottom-center of the character's feet.
 */
export function buildVectorCharacter(
  presetOrKey: string | VectorCharacterConfig,
  override?: Partial<VectorCharacterConfig>
): Node | null {
  const base = typeof presetOrKey === 'string'
    ? VECTOR_CHARACTER_PRESETS[presetOrKey]
    : presetOrKey;
  if (!base) return null;

  const cfg: VectorCharacterConfig = { ...base, ...(override || {}) };
  const root = new Node(`VecChar_${cfg.id}`);
  root.layer = Layers.Enum.UI_2D;
  root.addComponent(UITransform).setContentSize(CHAR_BASE_W, CHAR_BASE_H);

  // Separate child UI_2D Graphics nodes (strictly ONE UIRenderer per node!)
  drawBaseSpecies(makeLayer(root, 'Layer_Base').g, cfg);
  drawOutfit(makeLayer(root, 'Layer_Outfit').g, cfg);
  drawShoesAndTraces(makeLayer(root, 'Layer_ShoesTraces').g, cfg);
  drawEyesAndMouth(makeLayer(root, 'Layer_Face').g, cfg);
  drawHat(makeLayer(root, 'Layer_Hat').g, cfg);
  drawProp(makeLayer(root, 'Layer_Prop').g, cfg.prop);

  return root;
}

/**
 * Convenience helper to fit a modular vector character inside a portrait box.
 */
export function mountVectorPortrait(
  parent: Node,
  key: string,
  x: number,
  y: number,
  boxW: number,
  boxH: number,
  override?: Partial<VectorCharacterConfig>
): Node | null {
  const ch = buildVectorCharacter(key, override);
  if (!ch) return null;
  ch.setParent(parent);
  const scale = Math.min((boxW - 8) / CHAR_BASE_W, (boxH - 8) / CHAR_BASE_H);
  ch.setScale(new Vec3(scale, scale, 1));
  ch.setPosition(x, y - (CHAR_BASE_H * scale) / 2, 0);
  return ch;
}


/**
 * Only supporting/guest NPCs without dedicated 2D comic PNGs use polished
 * storybook vector art — ALL main protagonists keep their high-detail 2D comic sprites!
 */
export const SUPPORTING_VECTOR_KEYS: Record<string, boolean> = {
  npc_rabbit: true,
  npc_postman: true,
  npc_penguin: true,
  npc_fox: true,
  npc_squirrel: true,
  npc_tanuki: true,
  npc_owl: true,
  npc_raccoon: true,
  npc_turtle: true,
  npc_bear: true,
  npc_koala: true,
  npc_panda: true,
  npc_hedgehog: true,
  npc_deer: true,
  npc_goat: true,
};

const SEPIA = new Color(74, 51, 36, 255); // warm comic ink matching bakery_scene_comic.jpg

function inkShape(g: Graphics, lw = 2.8) {
  g.strokeColor = SEPIA;
  g.lineWidth = lw;
  g.stroke();
}

function glossyEye(g: Graphics, cx: number, cy: number, rx = 5.5, ry = 6.2) {
  // Pupil
  g.fillColor = new Color(56, 38, 28, 255);
  g.ellipse(cx, cy, rx, ry);
  g.fill();
  // Top-left white catchlight
  g.fillColor = new Color(255, 253, 248, 245);
  g.circle(cx - 1.8, cy + 2.2, 2.0);
  g.circle(cx + 1.4, cy - 2.0, 1.0);
  g.fill();
}

/**
 * Storybook-polished Lop-Eared Rabbit Pastry Chef (垂耳兔甜点师).
 * Layered shading, curved lop ears, glossy catchlight eyes, ruffled sage apron & whisk.
 */
function buildPolishedRabbit(): Node {
  const root = new Node('VecChar_npc_rabbit');
  root.layer = Layers.Enum.UI_2D;
  const rt = root.addComponent(UITransform);
  rt.setContentSize(CHAR_BASE_W, CHAR_BASE_H);
  rt.setAnchorPoint(0.5, 0);

  // Layer 1: Warm cream body, fluffy tail, curved lop ears & head shading
  const l1 = makeLayer(root, 'Layer_Base').g;
  // Fluffy tail
  l1.fillColor = new Color(252, 248, 240, 255);
  l1.circle(38, 66, 15);
  l1.fill();
  l1.circle(38, 66, 15);
  inkShape(l1, 2.4);

  // Soft slippers & legs
  l1.fillColor = new Color(164, 118, 92, 255);
  l1.ellipse(-20, 12, 18, 10);
  l1.ellipse(20, 12, 18, 10);
  l1.fill();
  l1.ellipse(-20, 12, 18, 10);
  l1.ellipse(20, 12, 18, 10);
  inkShape(l1, 2.4);

  l1.fillColor = new Color(246, 236, 222, 255);
  l1.roundRect(-28, 16, 18, 42, 9);
  l1.roundRect(10, 16, 18, 42, 9);
  l1.fill();
  l1.roundRect(-28, 16, 18, 42, 9);
  l1.roundRect(10, 16, 18, 42, 9);
  inkShape(l1, 2.4);

  // Rounded torso
  l1.fillColor = new Color(249, 240, 226, 255);
  l1.ellipse(0, 98, 40, 52);
  l1.fill();
  l1.ellipse(0, 98, 40, 52);
  inkShape(l1, 2.6);

  // Arms
  l1.fillColor = new Color(249, 240, 226, 255);
  l1.ellipse(-44, 106, 12, 28);
  l1.ellipse(44, 106, 12, 28);
  l1.fill();
  l1.ellipse(-44, 106, 12, 28);
  l1.ellipse(44, 106, 12, 28);
  inkShape(l1, 2.4);

  // Curved iconic lop ears (behind head)
  const drawLopEar = (dir: number) => {
    l1.fillColor = new Color(244, 232, 214, 255);
    l1.moveTo(dir * 26, 210);
    l1.bezierCurveTo(dir * 66, 206, dir * 70, 152, dir * 48, 134);
    l1.bezierCurveTo(dir * 34, 124, dir * 24, 148, dir * 30, 180);
    l1.close();
    l1.fill();
    // Soft inner pink ear
    l1.fillColor = new Color(242, 188, 188, 210);
    l1.moveTo(dir * 34, 194);
    l1.bezierCurveTo(dir * 56, 188, dir * 56, 156, dir * 44, 146);
    l1.bezierCurveTo(dir * 36, 140, dir * 30, 160, dir * 34, 194);
    l1.close();
    l1.fill();
    // Sepia outline
    l1.moveTo(dir * 26, 210);
    l1.bezierCurveTo(dir * 66, 206, dir * 70, 152, dir * 48, 134);
    l1.bezierCurveTo(dir * 34, 124, dir * 24, 148, dir * 30, 180);
    l1.close();
    inkShape(l1, 2.6);
  };
  drawLopEar(-1);
  drawLopEar(1);

  // Chubby cheeked rabbit head
  l1.fillColor = new Color(252, 244, 232, 255);
  l1.ellipse(0, 184, 48, 42);
  l1.fill();
  // Warm lower-cheek shading
  l1.fillColor = new Color(236, 220, 202, 110);
  l1.ellipse(0, 162, 36, 14);
  l1.fill();
  l1.ellipse(0, 184, 48, 42);
  inkShape(l1, 2.8);

  // Cute tuft on top of head
  l1.fillColor = new Color(252, 244, 232, 255);
  l1.moveTo(-10, 224);
  l1.bezierCurveTo(-6, 236, 4, 238, 10, 224);
  l1.fill();
  l1.moveTo(-10, 224);
  l1.bezierCurveTo(-6, 236, 4, 238, 10, 224);
  inkShape(l1, 2.2);

  // Layer 2: Cream blouse + pastel sage-green ruffled pastry apron
  const l2 = makeLayer(root, 'Layer_Outfit').g;
  l2.fillColor = new Color(255, 251, 242, 255);
  l2.roundRect(-38, 92, 76, 46, 14);
  l2.fill();
  l2.roundRect(-38, 92, 76, 46, 14);
  inkShape(l2, 2.4);

  // Apron skirt
  l2.fillColor = new Color(132, 196, 152, 255);
  l2.moveTo(-32, 118);
  l2.lineTo(32, 118);
  l2.lineTo(42, 56);
  l2.lineTo(-42, 56);
  l2.close();
  l2.fill();
  // Apron shadow hem
  l2.fillColor = new Color(102, 168, 124, 180);
  l2.roundRect(-41, 56, 82, 10, 4);
  l2.fill();
  l2.moveTo(-32, 118);
  l2.lineTo(32, 118);
  l2.lineTo(42, 56);
  l2.lineTo(-42, 56);
  l2.close();
  inkShape(l2, 2.6);

  // Apron straps & front pocket with stitching
  l2.fillColor = new Color(132, 196, 152, 255);
  l2.roundRect(-24, 118, 9, 24, 4);
  l2.roundRect(15, 118, 9, 24, 4);
  l2.fill();
  l2.roundRect(-24, 118, 9, 24, 4);
  l2.roundRect(15, 118, 9, 24, 4);
  inkShape(l2, 2.0);
  l2.fillColor = new Color(252, 248, 236, 235);
  l2.roundRect(-18, 68, 36, 22, 6);
  l2.fill();
  l2.roundRect(-18, 68, 36, 22, 6);
  inkShape(l2, 1.8);

  // Layer 3: Expressive face with glossy catchlights, blush & bunny ω smile
  const l3 = makeLayer(root, 'Layer_Face').g;
  // Soft rosy blush
  l3.fillColor = new Color(244, 166, 166, 130);
  l3.ellipse(-28, 172, 10, 6);
  l3.ellipse(28, 172, 10, 6);
  l3.fill();
  // Glossy eyes
  glossyEye(l3, -18, 188, 5.2, 6.2);
  glossyEye(l3, 18, 188, 5.2, 6.2);
  // Soft arched eyebrows
  l3.moveTo(-24, 200);
  l3.bezierCurveTo(-19, 205, -13, 204, -10, 200);
  l3.moveTo(10, 200);
  l3.bezierCurveTo(13, 204, 19, 205, 24, 200);
  inkShape(l3, 1.8);
  // Pink triangle nose
  l3.fillColor = new Color(238, 152, 162, 255);
  l3.ellipse(0, 174, 5.5, 4);
  l3.fill();
  // Cute ω bunny smile
  l3.moveTo(0, 170);
  l3.lineTo(0, 164);
  l3.moveTo(-10, 165);
  l3.bezierCurveTo(-7, 157, -1, 158, 0, 164);
  l3.bezierCurveTo(1, 158, 7, 157, 10, 165);
  inkShape(l3, 2.0);

  // Layer 4: Mini pastel hair ribbon + wooden pastry whisk
  const l4 = makeLayer(root, 'Layer_Props').g;
  // Small bow on left ear base
  l4.fillColor = new Color(242, 152, 166, 255);
  l4.ellipse(-34, 212, 11, 6);
  l4.ellipse(-20, 212, 11, 6);
  l4.fill();
  l4.circle(-27, 212, 4.5);
  l4.fill();
  l4.circle(-27, 212, 4.5);
  inkShape(l4, 1.8);

  // Whisk handle + wire loops
  l4.fillColor = new Color(188, 134, 84, 255);
  l4.roundRect(45, 92, 9, 34, 4);
  l4.fill();
  l4.roundRect(45, 92, 9, 34, 4);
  inkShape(l4, 1.8);
  l4.strokeColor = new Color(128, 138, 148, 255);
  l4.lineWidth = 2.0;
  l4.ellipse(49.5, 140, 10, 16);
  l4.ellipse(49.5, 140, 5, 16);
  l4.stroke();

  return root;
}

/**
 * Storybook-polished Penguin Postman (企鹅邮差).
 * Rounded slate-blue coat, cream belly, orange beak, teal postal cap & leather mailbag.
 */
function buildPolishedPenguin(): Node {
  const root = new Node('VecChar_npc_postman');
  root.layer = Layers.Enum.UI_2D;
  const pt = root.addComponent(UITransform);
  pt.setContentSize(CHAR_BASE_W, CHAR_BASE_H);
  pt.setAnchorPoint(0.5, 0);

  // Layer 1: Orange webbed feet, slate-blue body, flippers, cream belly
  const l1 = makeLayer(root, 'Layer_Base').g;
  l1.fillColor = new Color(242, 158, 52, 255);
  l1.ellipse(-20, 12, 19, 9);
  l1.ellipse(20, 12, 19, 9);
  l1.fill();
  l1.ellipse(-20, 12, 19, 9);
  l1.ellipse(20, 12, 19, 9);
  inkShape(l1, 2.4);

  // Flippers
  l1.fillColor = new Color(66, 92, 122, 255);
  l1.ellipse(-46, 104, 13, 34);
  l1.ellipse(46, 104, 13, 34);
  l1.fill();
  l1.ellipse(-46, 104, 13, 34);
  l1.ellipse(46, 104, 13, 34);
  inkShape(l1, 2.6);

  // Rounded penguin torso
  l1.fillColor = new Color(72, 98, 130, 255);
  l1.ellipse(0, 96, 46, 58);
  l1.fill();
  l1.ellipse(0, 96, 46, 58);
  inkShape(l1, 2.8);

  // Soft cream belly patch
  l1.fillColor = new Color(252, 248, 240, 255);
  l1.ellipse(0, 92, 31, 44);
  l1.fill();

  // Head
  l1.fillColor = new Color(72, 98, 130, 255);
  l1.ellipse(0, 182, 46, 42);
  l1.fill();
  l1.ellipse(0, 182, 46, 42);
  inkShape(l1, 2.8);

  // Cream heart-shaped face mask
  l1.fillColor = new Color(252, 248, 240, 255);
  l1.ellipse(-14, 178, 22, 24);
  l1.ellipse(14, 178, 22, 24);
  l1.ellipse(0, 168, 28, 20);
  l1.fill();

  // Layer 2: Teal postal vest, gold buttons, crossbody leather mailbag
  const l2 = makeLayer(root, 'Layer_Outfit').g;
  l2.fillColor = new Color(42, 152, 140, 255);
  l2.roundRect(-42, 82, 84, 54, 14);
  l2.fill();
  l2.roundRect(-42, 82, 84, 54, 14);
  inkShape(l2, 2.6);

  // Cream collar V + brass buttons
  l2.fillColor = new Color(252, 248, 240, 255);
  l2.moveTo(-16, 136);
  l2.lineTo(16, 136);
  l2.lineTo(0, 114);
  l2.close();
  l2.fill();
  l2.fillColor = new Color(246, 206, 82, 255);
  l2.circle(0, 102, 4.2);
  l2.circle(0, 90, 4.2);
  l2.fill();

  // Crossbody strap & leather mailbag
  l2.strokeColor = new Color(152, 92, 48, 255);
  l2.lineWidth = 7;
  l2.moveTo(-28, 134);
  l2.lineTo(26, 76);
  l2.stroke();
  l2.fillColor = new Color(176, 112, 58, 255);
  l2.roundRect(14, 58, 30, 26, 6);
  l2.fill();
  l2.roundRect(14, 58, 30, 26, 6);
  inkShape(l2, 2.2);
  l2.fillColor = new Color(246, 206, 82, 255);
  l2.roundRect(25, 68, 8, 6, 2);
  l2.fill();

  // Layer 3: Glossy eyes, blush & layered orange beak
  const l3 = makeLayer(root, 'Layer_Face').g;
  l3.fillColor = new Color(244, 166, 154, 120);
  l3.ellipse(-26, 168, 8, 5);
  l3.ellipse(26, 168, 8, 5);
  l3.fill();
  glossyEye(l3, -17, 186, 5.2, 6.2);
  glossyEye(l3, 17, 186, 5.2, 6.2);

  // Cute layered beak
  l3.fillColor = new Color(246, 172, 56, 255);
  l3.moveTo(-12, 172);
  l3.lineTo(12, 172);
  l3.lineTo(0, 156);
  l3.close();
  l3.fill();
  l3.moveTo(-12, 172);
  l3.lineTo(12, 172);
  l3.lineTo(0, 156);
  l3.close();
  inkShape(l3, 2.2);

  // Layer 4: Teal postal cap + stamped delivery receipt
  const l4 = makeLayer(root, 'Layer_HatProp').g;
  l4.fillColor = new Color(36, 134, 126, 255);
  l4.ellipse(0, 224, 38, 16);
  l4.fill();
  l4.ellipse(0, 224, 38, 16);
  inkShape(l4, 2.4);
  l4.fillColor = new Color(46, 58, 72, 255);
  l4.roundRect(-28, 212, 56, 10, 4);
  l4.fill();
  l4.fillColor = new Color(246, 206, 82, 255);
  l4.circle(0, 226, 7);
  l4.fill();

  // Clipboard receipt in left wing
  l4.fillColor = new Color(172, 122, 74, 255);
  l4.roundRect(-68, 92, 34, 44, 5);
  l4.fill();
  l4.roundRect(-68, 92, 34, 44, 5);
  inkShape(l4, 2.0);
  l4.fillColor = new Color(255, 252, 244, 255);
  l4.roundRect(-63, 97, 24, 32, 3);
  l4.fill();
  l4.strokeColor = new Color(96, 124, 138, 220);
  l4.lineWidth = 1.8;
  l4.moveTo(-59, 121);
  l4.lineTo(-43, 121);
  l4.moveTo(-59, 113);
  l4.lineTo(-43, 113);
  l4.moveTo(-59, 105);
  l4.lineTo(-48, 105);
  l4.stroke();

  return root;
}

/**
 * Renders ONLY supporting/guest NPCs with storybook-polished vector art.
 */

function makeSupportingRoot(name: string): Node {
  const root = new Node(name);
  root.layer = Layers.Enum.UI_2D;
  const rt = root.addComponent(UITransform);
  rt.setContentSize(CHAR_BASE_W, CHAR_BASE_H);
  rt.setAnchorPoint(0.5, 0);
  return root;
}

/** Red Fox Magician (红狐魔术师) — 19 episodes. */
function buildPolishedFox(): Node {
  const root = makeSupportingRoot('VecChar_npc_fox');
  const l1 = makeLayer(root, 'Layer_Base').g;
  // Fluffy white-tipped tail
  l1.fillColor = new Color(216, 108, 48, 255);
  l1.moveTo(22, 56);
  l1.bezierCurveTo(72, 62, 82, 128, 48, 134);
  l1.bezierCurveTo(32, 136, 20, 104, 22, 56);
  l1.close();
  l1.fill();
  inkShape(l1, 2.5);
  l1.fillColor = new Color(252, 246, 232, 255);
  l1.circle(55, 126, 13);
  l1.fill();

  // Shoes & legs
  l1.fillColor = new Color(56, 42, 38, 255);
  l1.ellipse(-18, 12, 16, 9);
  l1.ellipse(18, 12, 16, 9);
  l1.fill();
  inkShape(l1, 2.2);
  l1.fillColor = new Color(64, 52, 68, 255);
  l1.roundRect(-26, 16, 16, 42, 7);
  l1.roundRect(10, 16, 16, 42, 7);
  l1.fill();
  inkShape(l1, 2.2);

  // Body & burgundy magician vest
  l1.fillColor = new Color(218, 112, 52, 255);
  l1.ellipse(0, 98, 36, 48);
  l1.fill();
  inkShape(l1, 2.5);
  l1.fillColor = new Color(142, 42, 58, 255);
  l1.roundRect(-30, 62, 60, 74, 14);
  l1.fill();
  inkShape(l1, 2.4);

  // Arms
  l1.fillColor = new Color(218, 112, 52, 255);
  l1.ellipse(-40, 108, 11, 25);
  l1.ellipse(40, 108, 11, 25);
  l1.fill();
  inkShape(l1, 2.2);

  // Pointed fox ears with dark tips
  const l2 = makeLayer(root, 'Layer_Head').g;
  l2.fillColor = new Color(218, 112, 52, 255);
  l2.moveTo(-34, 198); l2.lineTo(-42, 242); l2.lineTo(-10, 212); l2.close(); l2.fill(); inkShape(l2, 2.4);
  l2.moveTo(34, 198); l2.lineTo(42, 242); l2.lineTo(10, 212); l2.close(); l2.fill(); inkShape(l2, 2.4);
  l2.fillColor = new Color(56, 38, 32, 255);
  l2.moveTo(-38, 224); l2.lineTo(-42, 242); l2.lineTo(-27, 228); l2.close(); l2.fill();
  l2.moveTo(38, 224); l2.lineTo(42, 242); l2.lineTo(27, 228); l2.close(); l2.fill();

  // Head + cream cheek tufts
  l2.fillColor = new Color(224, 118, 56, 255);
  l2.ellipse(0, 180, 44, 38);
  l2.fill();
  inkShape(l2, 2.6);
  l2.fillColor = new Color(252, 244, 228, 255);
  l2.ellipse(-20, 168, 22, 16);
  l2.ellipse(20, 168, 22, 16);
  l2.ellipse(0, 162, 18, 14);
  l2.fill();

  // Face & glossy eyes
  const l3 = makeLayer(root, 'Layer_Face').g;
  glossyEye(l3, -15, 182, 5.2, 5.8);
  glossyEye(l3, 15, 182, 5.2, 5.8);
  l3.fillColor = new Color(56, 38, 32, 255);
  l3.ellipse(0, 168, 6.5, 4.5);
  l3.fill();
  l3.strokeColor = SEPIA; l3.lineWidth = 2.0;
  l3.arc(0, 162, 7, Math.PI * 1.15, Math.PI * 1.85, false);
  l3.stroke();

  // Mini magician hat, gold bowtie & star wand
  const l4 = makeLayer(root, 'Layer_Props').g;
  l4.fillColor = new Color(46, 38, 52, 255);
  l4.roundRect(-24, 212, 48, 30, 5);
  l4.roundRect(-34, 208, 68, 8, 4);
  l4.fill();
  inkShape(l4, 2.0);
  l4.fillColor = new Color(236, 188, 74, 255);
  l4.rect(-23, 215, 46, 6);
  l4.fill();
  // Bowtie
  l4.fillColor = new Color(236, 188, 74, 255);
  l4.moveTo(-12, 136); l4.lineTo(0, 130); l4.lineTo(-12, 124); l4.close(); l4.fill();
  l4.moveTo(12, 136); l4.lineTo(0, 130); l4.lineTo(12, 124); l4.close(); l4.fill();
  // Magic wand
  l4.fillColor = new Color(48, 42, 46, 255);
  l4.roundRect(42, 96, 6, 48, 3);
  l4.fill();
  l4.fillColor = new Color(248, 212, 82, 255);
  l4.circle(45, 148, 8.5);
  l4.fill();
  inkShape(l4, 1.8);
  return root;
}

/** Squirrel Watchmaker (松鼠钟表匠) — 18 episodes. */
function buildPolishedSquirrel(): Node {
  const root = makeSupportingRoot('VecChar_npc_squirrel');
  const l1 = makeLayer(root, 'Layer_Base').g;
  // Big curled chestnut tail
  l1.fillColor = new Color(172, 106, 56, 255);
  l1.moveTo(16, 48);
  l1.bezierCurveTo(84, 52, 90, 178, 38, 188);
  l1.bezierCurveTo(18, 192, 16, 152, 34, 142);
  l1.bezierCurveTo(48, 134, 48, 84, 16, 78);
  l1.close();
  l1.fill();
  inkShape(l1, 2.5);

  // Shoes & legs
  l1.fillColor = new Color(102, 68, 42, 255);
  l1.ellipse(-18, 12, 16, 9);
  l1.ellipse(18, 12, 16, 9);
  l1.fill();
  inkShape(l1, 2.2);
  l1.fillColor = new Color(186, 120, 68, 255);
  l1.roundRect(-24, 16, 15, 38, 7);
  l1.roundRect(9, 16, 15, 38, 7);
  l1.fill();
  inkShape(l1, 2.2);

  // Body & leather watchmaker apron
  l1.fillColor = new Color(188, 122, 68, 255);
  l1.ellipse(0, 96, 36, 48);
  l1.fill();
  inkShape(l1, 2.5);
  l1.fillColor = new Color(138, 92, 54, 255);
  l1.roundRect(-28, 56, 56, 76, 12);
  l1.fill();
  inkShape(l1, 2.4);

  // Arms
  l1.fillColor = new Color(188, 122, 68, 255);
  l1.ellipse(-40, 104, 11, 24);
  l1.ellipse(40, 104, 11, 24);
  l1.fill();
  inkShape(l1, 2.2);

  // Ears & head
  const l2 = makeLayer(root, 'Layer_Head').g;
  l2.fillColor = new Color(188, 122, 68, 255);
  l2.ellipse(-28, 214, 11, 18);
  l2.ellipse(28, 214, 11, 18);
  l2.fill();
  inkShape(l2, 2.4);
  l2.ellipse(0, 178, 43, 39);
  l2.fill();
  inkShape(l2, 2.6);
  l2.fillColor = new Color(248, 232, 206, 255);
  l2.ellipse(-18, 166, 20, 16);
  l2.ellipse(18, 166, 20, 16);
  l2.fill();

  // Face + brass jeweler loupe
  const l3 = makeLayer(root, 'Layer_Face').g;
  glossyEye(l3, -14, 180, 5.4, 6.0);
  glossyEye(l3, 14, 180, 5.4, 6.0);
  l3.strokeColor = new Color(214, 168, 62, 255);
  l3.lineWidth = 3.2;
  l3.circle(14, 180, 11);
  l3.stroke();
  l3.fillColor = new Color(84, 54, 34, 255);
  l3.ellipse(0, 166, 5.5, 4);
  l3.fill();
  l3.strokeColor = SEPIA; l3.lineWidth = 2.0;
  l3.arc(0, 160, 6.5, Math.PI * 1.15, Math.PI * 1.85, false);
  l3.stroke();

  // Pocket watch chain + tiny brass gear prop
  const l4 = makeLayer(root, 'Layer_Props').g;
  l4.strokeColor = new Color(224, 180, 74, 255);
  l4.lineWidth = 2.2;
  l4.arc(0, 96, 18, Math.PI * 1.1, Math.PI * 1.9, false);
  l4.stroke();
  l4.fillColor = new Color(228, 182, 76, 255);
  l4.circle(44, 118, 13);
  l4.fill();
  inkShape(l4, 2.0);
  l4.fillColor = new Color(248, 240, 224, 255);
  l4.circle(44, 118, 5);
  l4.fill();
  return root;
}

/** Tanuki Prop Master (狸猫道具师) — 16 episodes. */
function buildPolishedTanuki(): Node {
  const root = makeSupportingRoot('VecChar_npc_tanuki');
  const l1 = makeLayer(root, 'Layer_Base').g;
  // Striped tail
  l1.fillColor = new Color(172, 136, 102, 255);
  l1.ellipse(38, 66, 22, 14);
  l1.fill();
  inkShape(l1, 2.4);
  l1.fillColor = new Color(86, 62, 46, 255);
  l1.roundRect(30, 54, 7, 24, 3);
  l1.roundRect(44, 56, 7, 20, 3);
  l1.fill();

  // Shoes & legs
  l1.fillColor = new Color(86, 62, 46, 255);
  l1.ellipse(-18, 12, 16, 9);
  l1.ellipse(18, 12, 16, 9);
  l1.fill();
  inkShape(l1, 2.2);
  l1.fillColor = new Color(166, 132, 98, 255);
  l1.roundRect(-24, 16, 15, 38, 7);
  l1.roundRect(9, 16, 15, 38, 7);
  l1.fill();
  inkShape(l1, 2.2);

  // Body & olive utility vest
  l1.fillColor = new Color(176, 140, 106, 255);
  l1.ellipse(0, 96, 39, 48);
  l1.fill();
  inkShape(l1, 2.5);
  l1.fillColor = new Color(122, 142, 96, 255);
  l1.roundRect(-32, 58, 64, 74, 14);
  l1.fill();
  inkShape(l1, 2.4);

  // Arms
  l1.fillColor = new Color(176, 140, 106, 255);
  l1.ellipse(-42, 104, 11, 24);
  l1.ellipse(42, 104, 11, 24);
  l1.fill();
  inkShape(l1, 2.2);

  // Rounded ears & head
  const l2 = makeLayer(root, 'Layer_Head').g;
  l2.fillColor = new Color(102, 74, 52, 255);
  l2.circle(-32, 206, 13);
  l2.circle(32, 206, 13);
  l2.fill();
  inkShape(l2, 2.4);
  l2.fillColor = new Color(184, 148, 112, 255);
  l2.ellipse(0, 178, 44, 38);
  l2.fill();
  inkShape(l2, 2.6);
  // Iconic dark tanuki eye patches
  l2.fillColor = new Color(86, 62, 46, 235);
  l2.ellipse(-16, 180, 15, 11);
  l2.ellipse(16, 180, 15, 11);
  l2.fill();

  // Face
  const l3 = makeLayer(root, 'Layer_Face').g;
  glossyEye(l3, -15, 180, 5.0, 5.5);
  glossyEye(l3, 15, 180, 5.0, 5.5);
  l3.fillColor = new Color(64, 44, 32, 255);
  l3.ellipse(0, 166, 6.0, 4.2);
  l3.fill();
  l3.strokeColor = SEPIA; l3.lineWidth = 2.0;
  l3.arc(0, 160, 7, Math.PI * 1.15, Math.PI * 1.85, false);
  l3.stroke();

  // Canvas beret + tool wrench
  const l4 = makeLayer(root, 'Layer_Props').g;
  l4.fillColor = new Color(166, 114, 72, 255);
  l4.ellipse(-6, 214, 34, 13);
  l4.fill();
  inkShape(l4, 2.2);
  l4.fillColor = new Color(164, 172, 180, 255);
  l4.roundRect(42, 92, 7, 46, 3);
  l4.circle(45.5, 140, 9);
  l4.fill();
  inkShape(l4, 1.8);
  return root;
}

/** Owl Museum Curator (猫头鹰馆长) — 14 episodes. */
function buildPolishedOwl(): Node {
  const root = makeSupportingRoot('VecChar_npc_owl');
  const l1 = makeLayer(root, 'Layer_Base').g;
  // Little talons
  l1.fillColor = new Color(214, 156, 58, 255);
  l1.ellipse(-18, 10, 15, 8);
  l1.ellipse(18, 10, 15, 8);
  l1.fill();
  inkShape(l1, 2.2);

  // Feathered oval cloak body
  l1.fillColor = new Color(116, 86, 72, 255);
  l1.ellipse(0, 102, 46, 66);
  l1.fill();
  inkShape(l1, 2.6);
  // Scalloped cream belly
  l1.fillColor = new Color(246, 234, 212, 255);
  l1.ellipse(0, 94, 30, 48);
  l1.fill();
  l1.strokeColor = new Color(172, 144, 118, 220);
  l1.lineWidth = 2.0;
  for (const yy of [112, 96, 80]) {
    l1.arc(-10, yy, 7, Math.PI, Math.PI * 2, false);
    l1.arc(10, yy, 7, Math.PI, Math.PI * 2, false);
  }
  l1.stroke();

  // Wings
  l1.fillColor = new Color(98, 72, 60, 255);
  l1.ellipse(-44, 108, 14, 36);
  l1.ellipse(44, 108, 14, 36);
  l1.fill();
  inkShape(l1, 2.4);

  // Head & ear tufts
  const l2 = makeLayer(root, 'Layer_Head').g;
  l2.fillColor = new Color(116, 86, 72, 255);
  l2.moveTo(-36, 200); l2.lineTo(-44, 232); l2.lineTo(-18, 214); l2.close(); l2.fill(); inkShape(l2, 2.2);
  l2.moveTo(36, 200); l2.lineTo(44, 232); l2.lineTo(18, 214); l2.close(); l2.fill(); inkShape(l2, 2.2);
  l2.ellipse(0, 182, 46, 40);
  l2.fill();
  inkShape(l2, 2.6);
  l2.fillColor = new Color(246, 234, 212, 255);
  l2.circle(-16, 182, 18);
  l2.circle(16, 182, 18);
  l2.fill();

  // Face + gold curator spectacles
  const l3 = makeLayer(root, 'Layer_Face').g;
  glossyEye(l3, -16, 182, 6.2, 6.6);
  glossyEye(l3, 16, 182, 6.2, 6.6);
  l3.strokeColor = new Color(214, 172, 68, 255);
  l3.lineWidth = 2.8;
  l3.circle(-16, 182, 13);
  l3.circle(16, 182, 13);
  l3.moveTo(-3, 182); l3.lineTo(3, 182);
  l3.stroke();
  l3.fillColor = new Color(236, 164, 52, 255);
  l3.moveTo(-7, 172); l3.lineTo(7, 172); l3.lineTo(0, 158); l3.close();
  l3.fill();
  inkShape(l3, 1.8);

  // Burgundy bow tie & catalog book
  const l4 = makeLayer(root, 'Layer_Props').g;
  l4.fillColor = new Color(152, 48, 56, 255);
  l4.moveTo(-12, 146); l4.lineTo(0, 140); l4.lineTo(-12, 134); l4.close(); l4.fill();
  l4.moveTo(12, 146); l4.lineTo(0, 140); l4.lineTo(12, 134); l4.close(); l4.fill();
  l4.fillColor = new Color(102, 134, 168, 255);
  l4.roundRect(32, 92, 24, 32, 4);
  l4.fill();
  inkShape(l4, 2.0);
  return root;
}

/** Raccoon Night Guard (浣熊夜班保安) — 14 episodes. */
function buildPolishedRaccoon(): Node {
  const root = makeSupportingRoot('VecChar_npc_raccoon');
  const l1 = makeLayer(root, 'Layer_Base').g;
  // Ringed tail
  l1.fillColor = new Color(138, 142, 148, 255);
  l1.ellipse(40, 68, 22, 13);
  l1.fill();
  inkShape(l1, 2.2);
  l1.fillColor = new Color(64, 68, 74, 255);
  l1.roundRect(30, 56, 7, 24, 3);
  l1.roundRect(45, 58, 7, 20, 3);
  l1.fill();

  // Boots & legs
  l1.fillColor = new Color(52, 56, 66, 255);
  l1.ellipse(-18, 12, 17, 9);
  l1.ellipse(18, 12, 17, 9);
  l1.fill();
  inkShape(l1, 2.2);
  l1.fillColor = new Color(64, 82, 118, 255);
  l1.roundRect(-24, 16, 16, 40, 7);
  l1.roundRect(8, 16, 16, 40, 7);
  l1.fill();
  inkShape(l1, 2.2);

  // Navy security uniform body
  l1.fillColor = new Color(64, 86, 128, 255);
  l1.roundRect(-34, 58, 68, 78, 16);
  l1.fill();
  inkShape(l1, 2.5);
  l1.fillColor = new Color(238, 198, 86, 255);
  l1.circle(0, 108, 4);
  l1.circle(0, 92, 4);
  l1.circle(0, 76, 4);
  l1.fill();

  // Arms
  l1.fillColor = new Color(138, 144, 152, 255);
  l1.ellipse(-42, 106, 11, 25);
  l1.ellipse(42, 106, 11, 25);
  l1.fill();
  inkShape(l1, 2.2);

  // Ears & head
  const l2 = makeLayer(root, 'Layer_Head').g;
  l2.fillColor = new Color(138, 144, 152, 255);
  l2.circle(-31, 206, 13);
  l2.circle(31, 206, 13);
  l2.fill();
  inkShape(l2, 2.4);
  l2.ellipse(0, 178, 44, 38);
  l2.fill();
  inkShape(l2, 2.6);
  // Charcoal bandit mask
  l2.fillColor = new Color(64, 68, 76, 240);
  l2.roundRect(-34, 170, 68, 20, 10);
  l2.fill();

  // Face
  const l3 = makeLayer(root, 'Layer_Face').g;
  glossyEye(l3, -15, 180, 5.2, 5.8);
  glossyEye(l3, 15, 180, 5.2, 5.8);
  l3.fillColor = new Color(46, 48, 52, 255);
  l3.ellipse(0, 164, 6, 4.2);
  l3.fill();

  // Security cap + flashlight
  const l4 = makeLayer(root, 'Layer_Props').g;
  l4.fillColor = new Color(56, 74, 112, 255);
  l4.roundRect(-28, 210, 56, 20, 8);
  l4.roundRect(-34, 206, 68, 8, 4);
  l4.fill();
  inkShape(l4, 2.0);
  l4.fillColor = new Color(242, 202, 82, 255);
  l4.circle(0, 220, 5.5);
  l4.fill();
  // Flashlight
  l4.fillColor = new Color(72, 78, 86, 255);
  l4.roundRect(40, 104, 10, 28, 4);
  l4.fill();
  l4.fillColor = new Color(252, 234, 116, 245);
  l4.ellipse(45, 134, 8, 5);
  l4.fill();
  return root;
}

/** Turtle Antique Dealer (乌龟古董商) — 14 episodes. */
function buildPolishedTurtle(): Node {
  const root = makeSupportingRoot('VecChar_npc_turtle');
  const l1 = makeLayer(root, 'Layer_Base').g;
  // Domed hexagonal shell peeking behind shoulders
  l1.fillColor = new Color(128, 106, 62, 255);
  l1.ellipse(0, 112, 48, 52);
  l1.fill();
  inkShape(l1, 2.6);
  l1.strokeColor = new Color(188, 158, 92, 220);
  l1.lineWidth = 2.0;
  l1.circle(0, 112, 26);
  l1.stroke();

  // Stubby legs & flippers
  l1.fillColor = new Color(118, 162, 104, 255);
  l1.ellipse(-20, 12, 17, 10);
  l1.ellipse(20, 12, 17, 10);
  l1.fill();
  inkShape(l1, 2.2);
  l1.roundRect(-26, 16, 18, 36, 8);
  l1.roundRect(8, 16, 18, 36, 8);
  l1.fill();
  inkShape(l1, 2.2);

  // Tweed vest front
  l1.fillColor = new Color(172, 146, 106, 255);
  l1.roundRect(-34, 54, 68, 76, 16);
  l1.fill();
  inkShape(l1, 2.4);

  // Arms
  l1.fillColor = new Color(124, 168, 108, 255);
  l1.ellipse(-42, 100, 12, 22);
  l1.ellipse(42, 100, 12, 22);
  l1.fill();
  inkShape(l1, 2.2);

  // Friendly rounded turtle head
  const l2 = makeLayer(root, 'Layer_Head').g;
  l2.fillColor = new Color(132, 176, 114, 255);
  l2.ellipse(0, 176, 41, 36);
  l2.fill();
  inkShape(l2, 2.6);

  // Face + round brass spectacles
  const l3 = makeLayer(root, 'Layer_Face').g;
  glossyEye(l3, -15, 178, 5.2, 5.6);
  glossyEye(l3, 15, 178, 5.2, 5.6);
  l3.strokeColor = new Color(212, 168, 72, 255);
  l3.lineWidth = 2.6;
  l3.circle(-15, 178, 11);
  l3.circle(15, 178, 11);
  l3.moveTo(-4, 178); l3.lineTo(4, 178);
  l3.stroke();
  l3.strokeColor = SEPIA; l3.lineWidth = 2.0;
  l3.arc(0, 162, 10, Math.PI * 1.1, Math.PI * 1.9, false);
  l3.stroke();

  // Antique magnifier prop
  const l4 = makeLayer(root, 'Layer_Props').g;
  l4.fillColor = new Color(156, 106, 62, 255);
  l4.roundRect(42, 94, 7, 24, 3);
  l4.fill();
  l4.fillColor = new Color(216, 242, 250, 210);
  l4.circle(45.5, 128, 12);
  l4.fill();
  l4.strokeColor = new Color(204, 158, 72, 255);
  l4.lineWidth = 3.0;
  l4.stroke();
  return root;
}


/** Toy Shop Bear Owner (玩具店熊老板) — EP02. */
function buildPolishedBear(): Node {
  const root = makeSupportingRoot('VecChar_npc_bear');
  const l1 = makeLayer(root, 'Layer_Base').g;
  l1.fillColor = new Color(118, 82, 56, 255);
  l1.ellipse(-20, 12, 18, 10); l1.ellipse(20, 12, 18, 10); l1.fill(); inkShape(l1, 2.2);
  l1.fillColor = new Color(162, 114, 76, 255);
  l1.roundRect(-28, 16, 18, 40, 8); l1.roundRect(10, 16, 18, 40, 8); l1.fill(); inkShape(l1, 2.2);
  l1.ellipse(0, 98, 42, 52); l1.fill(); inkShape(l1, 2.6);
  // Warm cream shop apron
  l1.fillColor = new Color(248, 224, 174, 255);
  l1.roundRect(-30, 56, 60, 74, 12); l1.fill(); inkShape(l1, 2.4);
  l1.fillColor = new Color(162, 114, 76, 255);
  l1.ellipse(-44, 106, 12, 26); l1.ellipse(44, 106, 12, 26); l1.fill(); inkShape(l1, 2.2);

  const l2 = makeLayer(root, 'Layer_Head').g;
  l2.circle(-32, 208, 14); l2.circle(32, 208, 14); l2.fill();
  l2.fillColor = new Color(162, 114, 76, 255);
  l2.circle(-32, 208, 14); l2.circle(32, 208, 14); l2.fill(); inkShape(l2, 2.4);
  l2.ellipse(0, 178, 45, 40); l2.fill(); inkShape(l2, 2.6);
  l2.fillColor = new Color(242, 214, 180, 255);
  l2.ellipse(0, 166, 22, 16); l2.fill();

  const l3 = makeLayer(root, 'Layer_Face').g;
  glossyEye(l3, -16, 182, 5.2, 5.8);
  glossyEye(l3, 16, 182, 5.2, 5.8);
  l3.fillColor = new Color(68, 46, 34, 255);
  l3.ellipse(0, 170, 7.5, 5.2); l3.fill();
  l3.strokeColor = SEPIA; l3.lineWidth = 2.0;
  l3.arc(0, 162, 8, Math.PI * 1.15, Math.PI * 1.85, false); l3.stroke();

  // Red bowtie + mini toy wind-up key
  const l4 = makeLayer(root, 'Layer_Props').g;
  l4.fillColor = new Color(206, 78, 68, 255);
  l4.moveTo(-12, 136); l4.lineTo(0, 130); l4.lineTo(-12, 124); l4.close(); l4.fill();
  l4.moveTo(12, 136); l4.lineTo(0, 130); l4.lineTo(12, 124); l4.close(); l4.fill();
  l4.fillColor = new Color(236, 186, 72, 255);
  l4.circle(46, 118, 9); l4.roundRect(43, 98, 6, 16, 3); l4.fill(); inkShape(l4, 1.8);
  return root;
}

/** Koala Librarian (考拉管理员) — EP03, EP06. */
function buildPolishedKoala(): Node {
  const root = makeSupportingRoot('VecChar_npc_koala');
  const l1 = makeLayer(root, 'Layer_Base').g;
  l1.fillColor = new Color(96, 102, 112, 255);
  l1.ellipse(-18, 12, 16, 9); l1.ellipse(18, 12, 16, 9); l1.fill(); inkShape(l1, 2.2);
  l1.fillColor = new Color(168, 176, 186, 255);
  l1.roundRect(-24, 16, 16, 38, 7); l1.roundRect(8, 16, 16, 38, 7); l1.fill(); inkShape(l1, 2.2);
  // Sage knit cardigan
  l1.fillColor = new Color(122, 158, 142, 255);
  l1.roundRect(-34, 58, 68, 76, 16); l1.fill(); inkShape(l1, 2.5);
  l1.fillColor = new Color(168, 176, 186, 255);
  l1.ellipse(-42, 106, 11, 24); l1.ellipse(42, 106, 11, 24); l1.fill(); inkShape(l1, 2.2);

  // Big fluffy koala ears
  const l2 = makeLayer(root, 'Layer_Head').g;
  l2.fillColor = new Color(168, 176, 186, 255);
  l2.circle(-40, 198, 22); l2.circle(40, 198, 22); l2.fill(); inkShape(l2, 2.4);
  l2.fillColor = new Color(242, 240, 236, 255);
  l2.circle(-38, 196, 13); l2.circle(38, 196, 13); l2.fill();
  l2.fillColor = new Color(168, 176, 186, 255);
  l2.ellipse(0, 178, 43, 38); l2.fill(); inkShape(l2, 2.6);

  const l3 = makeLayer(root, 'Layer_Face').g;
  glossyEye(l3, -17, 184, 5.0, 5.6);
  glossyEye(l3, 17, 184, 5.0, 5.6);
  // Iconic big oval charcoal koala nose
  l3.fillColor = new Color(62, 66, 74, 255);
  l3.ellipse(0, 168, 11, 14); l3.fill();
  l3.fillColor = new Color(255, 255, 255, 160);
  l3.ellipse(-3, 174, 3, 4.5); l3.fill();

  // Library clipboard card
  const l4 = makeLayer(root, 'Layer_Props').g;
  l4.fillColor = new Color(248, 240, 218, 255);
  l4.roundRect(30, 88, 28, 36, 4); l4.fill(); inkShape(l4, 2.0);
  l4.strokeColor = new Color(142, 128, 108, 220); l4.lineWidth = 2.0;
  l4.moveTo(35, 114); l4.lineTo(52, 114);
  l4.moveTo(35, 104); l4.lineTo(52, 104);
  l4.stroke();
  return root;
}

/** Panda Chef (熊猫大厨) — EP04. */
function buildPolishedPanda(): Node {
  const root = makeSupportingRoot('VecChar_npc_panda');
  const l1 = makeLayer(root, 'Layer_Base').g;
  l1.fillColor = new Color(56, 56, 62, 255);
  l1.ellipse(-20, 12, 18, 10); l1.ellipse(20, 12, 18, 10); l1.fill(); inkShape(l1, 2.2);
  l1.roundRect(-26, 16, 18, 40, 8); l1.roundRect(8, 16, 18, 40, 8); l1.fill(); inkShape(l1, 2.2);
  l1.fillColor = new Color(250, 248, 242, 255);
  l1.ellipse(0, 98, 44, 52); l1.fill(); inkShape(l1, 2.6);
  // Crisp white chef apron
  l1.fillColor = new Color(238, 242, 246, 255);
  l1.roundRect(-32, 56, 64, 72, 14); l1.fill(); inkShape(l1, 2.4);
  l1.fillColor = new Color(56, 56, 62, 255);
  l1.ellipse(-44, 106, 12, 26); l1.ellipse(44, 106, 12, 26); l1.fill(); inkShape(l1, 2.2);

  const l2 = makeLayer(root, 'Layer_Head').g;
  l2.fillColor = new Color(56, 56, 62, 255);
  l2.circle(-32, 208, 14); l2.circle(32, 208, 14); l2.fill(); inkShape(l2, 2.4);
  l2.fillColor = new Color(250, 248, 242, 255);
  l2.ellipse(0, 178, 46, 40); l2.fill(); inkShape(l2, 2.6);
  // Panda eye patches
  l2.fillColor = new Color(56, 56, 62, 240);
  l2.ellipse(-16, 182, 13, 10); l2.ellipse(16, 182, 13, 10); l2.fill();

  const l3 = makeLayer(root, 'Layer_Face').g;
  glossyEye(l3, -15, 182, 4.8, 5.4);
  glossyEye(l3, 15, 182, 4.8, 5.4);
  l3.fillColor = new Color(56, 56, 62, 255);
  l3.ellipse(0, 168, 6.5, 4.5); l3.fill();
  l3.strokeColor = SEPIA; l3.lineWidth = 2.0;
  l3.arc(0, 160, 7, Math.PI * 1.15, Math.PI * 1.85, false); l3.stroke();

  // Fluffy chef hat + bamboo ladle
  const l4 = makeLayer(root, 'Layer_Props').g;
  l4.fillColor = new Color(252, 250, 246, 255);
  l4.roundRect(-26, 210, 52, 16, 6);
  l4.circle(-16, 232, 14); l4.circle(0, 238, 15); l4.circle(16, 232, 14);
  l4.fill(); inkShape(l4, 2.2);
  l4.fillColor = new Color(188, 152, 92, 255);
  l4.roundRect(42, 92, 6, 44, 3); l4.ellipse(45, 138, 11, 7); l4.fill(); inkShape(l4, 1.8);
  return root;
}

/** Hedgehog Florist (刺猬花艺师) — EP05. */
function buildPolishedHedgehog(): Node {
  const root = makeSupportingRoot('VecChar_npc_hedgehog');
  const l1 = makeLayer(root, 'Layer_Base').g;
  l1.fillColor = new Color(118, 86, 62, 255);
  l1.ellipse(-18, 12, 15, 9); l1.ellipse(18, 12, 15, 9); l1.fill(); inkShape(l1, 2.2);
  l1.fillColor = new Color(238, 214, 184, 255);
  l1.roundRect(-24, 16, 15, 38, 7); l1.roundRect(9, 16, 15, 38, 7); l1.fill(); inkShape(l1, 2.2);
  // Spiky brown back ruff
  l1.fillColor = new Color(138, 96, 66, 255);
  l1.ellipse(0, 112, 48, 42); l1.fill(); inkShape(l1, 2.4);
  // Sage florist apron
  l1.fillColor = new Color(142, 188, 138, 255);
  l1.roundRect(-30, 56, 60, 74, 14); l1.fill(); inkShape(l1, 2.4);
  l1.fillColor = new Color(238, 214, 184, 255);
  l1.ellipse(-40, 104, 11, 22); l1.ellipse(40, 104, 11, 22); l1.fill(); inkShape(l1, 2.2);

  // Spiky head halo + cream face
  const l2 = makeLayer(root, 'Layer_Head').g;
  l2.fillColor = new Color(138, 96, 66, 255);
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * 0.1 + (Math.PI * 0.8 * i) / 8;
    const x1 = Math.cos(a) * 38;
    const y1 = 180 + Math.sin(a) * 36;
    const x2 = Math.cos(a) * 56;
    const y2 = 180 + Math.sin(a) * 54;
    l2.moveTo(x1 - 8, y1); l2.lineTo(x2, y2); l2.lineTo(x1 + 8, y1); l2.close();
  }
  l2.fill(); inkShape(l2, 2.0);
  l2.fillColor = new Color(246, 224, 196, 255);
  l2.ellipse(0, 176, 40, 35); l2.fill(); inkShape(l2, 2.5);

  const l3 = makeLayer(root, 'Layer_Face').g;
  glossyEye(l3, -14, 180, 5.2, 5.8);
  glossyEye(l3, 14, 180, 5.2, 5.8);
  l3.fillColor = new Color(68, 46, 34, 255);
  l3.circle(0, 166, 5.5); l3.fill();
  l3.strokeColor = SEPIA; l3.lineWidth = 2.0;
  l3.arc(0, 160, 7, Math.PI * 1.15, Math.PI * 1.85, false); l3.stroke();

  // Sunflower hair accent + tiny watering stem
  const l4 = makeLayer(root, 'Layer_Props').g;
  l4.fillColor = new Color(248, 206, 64, 255);
  l4.circle(-28, 206, 11); l4.fill(); inkShape(l4, 1.8);
  l4.fillColor = new Color(118, 76, 42, 255);
  l4.circle(-28, 206, 5); l4.fill();
  l4.fillColor = new Color(102, 168, 98, 255);
  l4.roundRect(41, 96, 6, 34, 3); l4.fill();
  l4.fillColor = new Color(246, 142, 162, 255);
  l4.circle(44, 134, 9); l4.fill(); inkShape(l4, 1.8);
  return root;
}

/** Spotted Deer Painter (梅花鹿画家) — EP05. */
function buildPolishedDeer(): Node {
  const root = makeSupportingRoot('VecChar_npc_deer');
  const l1 = makeLayer(root, 'Layer_Base').g;
  l1.fillColor = new Color(96, 64, 42, 255);
  l1.ellipse(-18, 12, 14, 9); l1.ellipse(18, 12, 14, 9); l1.fill(); inkShape(l1, 2.2);
  l1.fillColor = new Color(224, 174, 122, 255);
  l1.roundRect(-24, 16, 14, 42, 7); l1.roundRect(10, 16, 14, 42, 7); l1.fill(); inkShape(l1, 2.2);
  // Warm cream artist smock
  l1.fillColor = new Color(248, 236, 214, 255);
  l1.roundRect(-34, 56, 68, 78, 14); l1.fill(); inkShape(l1, 2.5);
  // Paint spots on smock
  l1.fillColor = new Color(238, 126, 132, 220); l1.circle(-14, 82, 5); l1.fill();
  l1.fillColor = new Color(108, 168, 224, 220); l1.circle(12, 92, 4.5); l1.fill();
  l1.fillColor = new Color(224, 174, 122, 255);
  l1.ellipse(-42, 106, 10, 24); l1.ellipse(42, 106, 10, 24); l1.fill(); inkShape(l1, 2.2);

  // Antlers + ears + head
  const l2 = makeLayer(root, 'Layer_Head').g;
  l2.strokeColor = new Color(118, 82, 54, 255); l2.lineWidth = 4.2;
  l2.moveTo(-22, 212); l2.lineTo(-32, 246); l2.moveTo(-27, 230); l2.lineTo(-16, 240);
  l2.moveTo(22, 212); l2.lineTo(32, 246); l2.moveTo(27, 230); l2.lineTo(16, 240);
  l2.stroke();
  l2.fillColor = new Color(224, 174, 122, 255);
  l2.ellipse(-36, 198, 14, 8); l2.ellipse(36, 198, 14, 8); l2.fill(); inkShape(l2, 2.0);
  l2.ellipse(0, 178, 39, 36); l2.fill(); inkShape(l2, 2.6);
  // White spots on forehead
  l2.fillColor = new Color(252, 248, 240, 230);
  l2.circle(-16, 200, 3.5); l2.circle(0, 205, 4); l2.circle(16, 200, 3.5); l2.fill();

  const l3 = makeLayer(root, 'Layer_Face').g;
  glossyEye(l3, -14, 178, 5.2, 5.8);
  glossyEye(l3, 14, 178, 5.2, 5.8);
  l3.fillColor = new Color(76, 52, 38, 255);
  l3.ellipse(0, 164, 5.8, 4.2); l3.fill();
  l3.strokeColor = SEPIA; l3.lineWidth = 2.0;
  l3.arc(0, 158, 6.5, Math.PI * 1.15, Math.PI * 1.85, false); l3.stroke();

  // Artist beret & paintbrush
  const l4 = makeLayer(root, 'Layer_Props').g;
  l4.fillColor = new Color(188, 76, 86, 255);
  l4.ellipse(-8, 214, 28, 11); l4.fill(); inkShape(l4, 2.0);
  l4.fillColor = new Color(168, 118, 74, 255);
  l4.roundRect(42, 92, 6, 44, 3); l4.fill();
  l4.fillColor = new Color(96, 168, 226, 255);
  l4.ellipse(45, 138, 7, 10); l4.fill(); inkShape(l4, 1.8);
  return root;
}

/** Old Goat Professor (山羊老教授) — EP06. */
function buildPolishedGoat(): Node {
  const root = makeSupportingRoot('VecChar_npc_goat');
  const l1 = makeLayer(root, 'Layer_Base').g;
  l1.fillColor = new Color(86, 68, 56, 255);
  l1.ellipse(-18, 12, 16, 9); l1.ellipse(18, 12, 16, 9); l1.fill(); inkShape(l1, 2.2);
  l1.fillColor = new Color(242, 236, 224, 255);
  l1.roundRect(-24, 16, 15, 38, 7); l1.roundRect(9, 16, 15, 38, 7); l1.fill(); inkShape(l1, 2.2);
  // Tweed professor coat
  l1.fillColor = new Color(142, 114, 88, 255);
  l1.roundRect(-34, 56, 68, 78, 14); l1.fill(); inkShape(l1, 2.5);
  l1.fillColor = new Color(242, 236, 224, 255);
  l1.ellipse(-42, 106, 11, 24); l1.ellipse(42, 106, 11, 24); l1.fill(); inkShape(l1, 2.2);

  // Curved horns + head + white goatee beard
  const l2 = makeLayer(root, 'Layer_Head').g;
  l2.strokeColor = new Color(172, 144, 108, 255); l2.lineWidth = 5.5;
  l2.arc(-20, 214, 16, Math.PI * 0.2, Math.PI * 1.1, false);
  l2.arc(20, 214, 16, -Math.PI * 0.1, Math.PI * 0.8, false);
  l2.stroke();
  l2.fillColor = new Color(246, 240, 228, 255);
  l2.ellipse(0, 178, 41, 38); l2.fill(); inkShape(l2, 2.6);
  // White goatee beard
  l2.moveTo(-14, 146); l2.lineTo(0, 122); l2.lineTo(14, 146); l2.close(); l2.fill(); inkShape(l2, 2.0);

  const l3 = makeLayer(root, 'Layer_Face').g;
  glossyEye(l3, -15, 182, 5.0, 5.5);
  glossyEye(l3, 15, 182, 5.0, 5.5);
  l3.strokeColor = new Color(208, 166, 68, 255); l3.lineWidth = 2.4;
  l3.circle(-15, 182, 10.5); l3.circle(15, 182, 10.5);
  l3.moveTo(-4.5, 182); l3.lineTo(4.5, 182); l3.stroke();
  l3.fillColor = new Color(96, 76, 68, 255);
  l3.ellipse(0, 166, 5.5, 4); l3.fill();

  // Rolled star scroll prop
  const l4 = makeLayer(root, 'Layer_Props').g;
  l4.fillColor = new Color(248, 238, 206, 255);
  l4.roundRect(38, 92, 14, 42, 6); l4.fill(); inkShape(l4, 2.0);
  l4.fillColor = new Color(188, 68, 62, 255);
  l4.rect(38, 110, 14, 6); l4.fill();
  return root;
}

export function buildSupportingVectorCharacter(key: string): Node | null {
  if (key === 'npc_rabbit') return buildPolishedRabbit();
  if (key === 'npc_postman' || key === 'npc_penguin') return buildPolishedPenguin();
  if (key === 'npc_fox') return buildPolishedFox();
  if (key === 'npc_squirrel') return buildPolishedSquirrel();
  if (key === 'npc_tanuki') return buildPolishedTanuki();
  if (key === 'npc_owl') return buildPolishedOwl();
  if (key === 'npc_raccoon') return buildPolishedRaccoon();
  if (key === 'npc_turtle') return buildPolishedTurtle();
  if (key === 'npc_bear') return buildPolishedBear();
  if (key === 'npc_koala') return buildPolishedKoala();
  if (key === 'npc_panda') return buildPolishedPanda();
  if (key === 'npc_hedgehog') return buildPolishedHedgehog();
  if (key === 'npc_deer') return buildPolishedDeer();
  if (key === 'npc_goat') return buildPolishedGoat();
  return null;
}

export function mountSupportingVectorPortrait(
  parent: Node,
  key: string,
  x: number,
  y: number,
  boxW: number,
  boxH: number
): Node | null {
  const ch = buildSupportingVectorCharacter(key);
  if (!ch) return null;
  ch.setParent(parent);
  const scale = Math.min((boxW - 8) / CHAR_BASE_W, (boxH - 8) / CHAR_BASE_H);
  ch.setScale(new Vec3(scale, scale, 1));
  ch.setPosition(x, y - (CHAR_BASE_H * scale) / 2, 0);
  return ch;
}
