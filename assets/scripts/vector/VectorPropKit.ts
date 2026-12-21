import { Color, Graphics, Layers, Node, UITransform } from 'cc';

/**
 * Watercolor-harmonized storybook vector prop kit for 《呼噜宝侦探》.
 * - Delicate soft sepia ink (rgba(102, 74, 52, 178), ~1.4–1.7px) matching hand-drawn comic backdrops.
 * - Muted earthy watercolor pigments (no flat neon clipart fills).
 * - Built-in elliptical contact shadow & upper-left sunlit highlight pass so props sit naturally on surfaces.
 * - Single Graphics component per prop, UI_2D layer, minimum 54x54 forgiving touch hitbox for 8–12yo kids.
 */

export type VectorPropId =
  | 'paw_print'
  | 'glass_dome'
  | 'empty_plate'
  | 'wooden_spoon'
  | 'flour_sack'
  | 'purple_card'
  | 'receipt'
  | 'newspaper'
  | 'envelope'
  | 'ribbon'
  | 'lens_cap'
  | 'oil_drop'
  | 'screw'
  | 'clock_gear'
  | 'key'
  | 'magnifying_glass'
  | 'basket'
  | 'flower_pot'
  | 'broom'
  | 'pencil'
  | 'bottle'
  | 'cup'
  | 'book'
  | 'crate'
  | 'button'
  | 'watering_can'
  | 'sparkle'
  | 'clock_hand'
  | 'photo'
  | 'glove'
  | 'duck';

export interface VectorPropOptions {
  /** Render scale multiplier (default 1.0). */
  scale?: number;
  /** Optional tipped/rotated visual angle in degrees. */
  angleDeg?: number;
  /** Visual state variant (e.g. stained wooden spoon, tipped dome). */
  stained?: boolean;
  tipped?: boolean;
  /** Accent tint override for ribbons, cards, bottles, etc. */
  accent?: Color;
}

const INK = new Color(76, 50, 32, 224);         // crisp warm espresso-sepia ink (readable in sunlight)
const INK_FAINT = new Color(104, 74, 52, 178);  // inner warm sketch lines
const SHADOW = new Color(56, 38, 24, 76);       // grounded warm ambient contact shadow
const HIGHLIGHT = new Color(255, 250, 236, 92); // upper-left sunlit wash

function strokeInk(g: Graphics, lw = 1.85) {
  g.strokeColor = INK;
  g.lineWidth = lw;
  g.stroke();
}

function drawShadow(g: Graphics, cx: number, cy: number, rx: number, ry: number, alpha = 72) {
  g.fillColor = new Color(68, 48, 34, alpha);
  g.ellipse(cx, cy, rx, ry);
  g.fill();
}

function makePropRoot(id: string, w: number, h: number): { root: Node; g: Graphics } {
  const root = new Node(`VecProp_${id}`);
  root.layer = Layers.Enum.UI_2D;
  root.addComponent(UITransform).setContentSize(Math.max(54, w), Math.max(54, h));
  const g = root.addComponent(Graphics);
  return { root, g };
}

/**
 * Draws a single reusable watercolor-storybook vector prop.
 */
export function buildVectorProp(id: VectorPropId, opts: VectorPropOptions = {}): Node {
  const scale = opts.scale ?? 1;
  const accent = opts.accent;
  let built: { root: Node; g: Graphics };

  switch (id) {
    case 'paw_print': {
      built = makePropRoot(id, 72, 62);
      const { g } = built;
      // Faint flour dust smudge integrated into wood grain
      g.fillColor = new Color(92, 66, 44, 52);
      g.ellipse(0, -1, 29, 22);
      g.fill();
      const fill = accent ?? new Color(236, 224, 200, 238);
      g.fillColor = fill;
      g.ellipse(0, -9, 16, 10.5);
      g.circle(-14, 7, 6.2);
      g.circle(-4.5, 13, 6.2);
      g.circle(5.5, 13, 6.2);
      g.circle(15, 7, 6.2);
      g.fill();
      g.strokeColor = new Color(98, 70, 46, 192);
      g.lineWidth = 1.3;
      g.ellipse(0, -9, 16, 10.5);
      g.circle(-14, 7, 6.2);
      g.circle(-4.5, 13, 6.2);
      g.circle(5.5, 13, 6.2);
      g.circle(15, 7, 6.2);
      g.stroke();
      break;
    }

    case 'glass_dome': {
      built = makePropRoot(id, 108, 96);
      const { g } = built;
      drawShadow(g, 2, -26, 46, 8, 52);
      // Warm ceramic base rim
      g.fillColor = new Color(196, 166, 128, 250);
      g.roundRect(-45, -28, 90, 11, 5.5);
      g.fill();
      g.roundRect(-45, -28, 90, 11, 5.5);
      strokeInk(g, 1.6);
      // Upright glass dome bell via cubic bezier (immune to Cocos arc winding!)
      g.fillColor = new Color(158, 194, 204, 138);
      g.moveTo(-39, -17);
      g.bezierCurveTo(-39, 25, 39, 25, 39, -17);
      g.lineTo(-39, -17);
      g.close();
      g.fill();
      g.moveTo(-39, -17);
      g.bezierCurveTo(-39, 25, 39, 25, 39, -17);
      strokeInk(g, 1.6);
      // Top knob sitting flush on apex
      g.fillColor = new Color(172, 204, 212, 232);
      g.circle(0, 20, 6.8);
      g.fill();
      g.circle(0, 20, 6.8);
      strokeInk(g, 1.5);
      // Soft watercolor glass reflection
      g.strokeColor = new Color(255, 252, 242, 165);
      g.lineWidth = 2.6;
      g.moveTo(-25, -8);
      g.bezierCurveTo(-23, 8, -13, 14, -4, 14);
      g.stroke();
      break;
    }

    case 'empty_plate': {
      built = makePropRoot(id, 104, 56);
      const { g } = built;
      drawShadow(g, 2, -6, 46, 18, 40);
      g.fillColor = new Color(206, 194, 172, 248);
      g.ellipse(0, 0, 46, 20);
      g.fill();
      g.ellipse(0, 0, 46, 20);
      strokeInk(g, 1.5);
      g.strokeColor = INK_FAINT;
      g.lineWidth = 1.2;
      g.ellipse(0, 1, 32, 13);
      g.stroke();
      if (opts.stained) {
        g.fillColor = new Color(138, 96, 148, 175);
        g.ellipse(-10, -2, 8, 4);
        g.circle(12, 3, 3.2);
        g.fill();
      }
      break;
    }

    case 'wooden_spoon': {
      built = makePropRoot(id, 94, 48);
      const { g } = built;
      drawShadow(g, 0, -6, 40, 6, 40);
      g.fillColor = new Color(178, 134, 92, 238);
      g.roundRect(-40, -4.5, 58, 9, 4.5);
      g.fill();
      g.roundRect(-40, -4.5, 58, 9, 4.5);
      strokeInk(g, 1.5);
      g.fillColor = new Color(192, 148, 104, 240);
      g.ellipse(25, 0, 18, 11);
      g.fill();
      g.ellipse(25, 0, 18, 11);
      strokeInk(g, 1.5);
      if (opts.stained) {
        g.fillColor = new Color(136, 86, 144, 195);
        g.ellipse(28, 1, 12, 7.5);
        g.fill();
      }
      break;
    }

    case 'flour_sack': {
      built = makePropRoot(id, 96, 102);
      const { g } = built;
      drawShadow(g, 2, -40, 36, 9, 52);
      g.fillColor = new Color(216, 198, 170, 242);
      g.roundRect(-33, -40, 66, 64, 16);
      g.fill();
      g.roundRect(-33, -40, 66, 64, 16);
      strokeInk(g, 1.6);
      g.fillColor = HIGHLIGHT;
      g.ellipse(-10, -8, 14, 20);
      g.fill();
      g.fillColor = new Color(204, 186, 156, 242);
      g.roundRect(-19, 20, 38, 14, 6);
      g.fill();
      g.roundRect(-19, 20, 38, 14, 6);
      strokeInk(g, 1.5);
      g.strokeColor = new Color(142, 104, 68, 220);
      g.lineWidth = 3.0;
      g.moveTo(-20, 21);
      g.lineTo(20, 21);
      g.stroke();
      break;
    }

    case 'purple_card': {
      built = makePropRoot(id, 78, 56);
      const { g } = built;
      drawShadow(g, 2, -20, 32, 6, 44);
      g.fillColor = accent ?? new Color(148, 118, 166, 232);
      g.roundRect(-32, -20, 64, 40, 5);
      g.fill();
      g.roundRect(-32, -20, 64, 40, 5);
      strokeInk(g, 1.5);
      g.strokeColor = new Color(224, 196, 134, 200);
      g.lineWidth = 1.4;
      g.roundRect(-25, -13, 50, 26, 3);
      g.stroke();
      g.fillColor = new Color(214, 178, 106, 230);
      g.circle(0, 0, 5.8);
      g.fill();
      break;
    }

    case 'receipt': {
      built = makePropRoot(id, 56, 74);
      const { g } = built;
      drawShadow(g, 2, -28, 20, 5, 42);
      g.fillColor = new Color(214, 194, 158, 248);
      g.roundRect(-20, -28, 40, 56, 3);
      g.fill();
      g.roundRect(-20, -28, 40, 56, 3);
      strokeInk(g, 1.3);
      g.strokeColor = INK_FAINT;
      g.lineWidth = 1.3;
      for (const yy of [14, 4, -6, -16]) {
        g.moveTo(-12, yy);
        g.lineTo(yy === -16 ? 4 : 12, yy);
      }
      g.stroke();
      break;
    }

    case 'newspaper': {
      built = makePropRoot(id, 88, 66);
      const { g } = built;
      drawShadow(g, 2, -24, 38, 7, 44);
      g.fillColor = new Color(198, 178, 144, 248);
      g.roundRect(-36, -24, 72, 48, 3);
      g.fill();
      g.roundRect(-36, -24, 72, 48, 3);
      strokeInk(g, 1.4);
      g.fillColor = new Color(188, 176, 154, 210);
      g.rect(-28, 6, 24, 11);
      g.fill();
      g.strokeColor = INK_FAINT;
      g.lineWidth = 1.3;
      for (const yy of [13, 8, -3, -10, -17]) {
        g.moveTo(yy >= 6 ? 2 : -28, yy);
        g.lineTo(28, yy);
      }
      g.stroke();
      break;
    }

    case 'envelope': {
      built = makePropRoot(id, 82, 58);
      const { g } = built;
      drawShadow(g, 2, -22, 34, 6, 42);
      g.fillColor = new Color(212, 190, 154, 248);
      g.roundRect(-34, -22, 68, 44, 4);
      g.fill();
      g.roundRect(-34, -22, 68, 44, 4);
      strokeInk(g, 1.4);
      g.moveTo(-32, 20);
      g.lineTo(0, -1);
      g.lineTo(32, 20);
      strokeInk(g, 1.3);
      g.fillColor = accent ?? new Color(178, 92, 82, 228);
      g.circle(0, -1, 5.2);
      g.fill();
      break;
    }

    case 'ribbon': {
      built = makePropRoot(id, 84, 54);
      const { g } = built;
      drawShadow(g, 0, -16, 26, 5, 36);
      const fill = accent ?? new Color(132, 168, 192, 228);
      g.fillColor = fill;
      g.ellipse(-17, 5, 16, 9);
      g.ellipse(17, 5, 16, 9);
      g.roundRect(-22, -20, 9, 24, 4);
      g.roundRect(13, -20, 9, 24, 4);
      g.fill();
      g.ellipse(-17, 5, 16, 9);
      g.ellipse(17, 5, 16, 9);
      strokeInk(g, 1.4);
      g.fillColor = fill;
      g.circle(0, 5, 6);
      g.fill();
      g.circle(0, 5, 6);
      strokeInk(g, 1.4);
      break;
    }

    case 'lens_cap': {
      built = makePropRoot(id, 58, 58);
      const { g } = built;
      drawShadow(g, 1, -18, 20, 5, 44);
      g.fillColor = new Color(84, 82, 80, 232);
      g.circle(0, 0, 21);
      g.fill();
      g.circle(0, 0, 21);
      strokeInk(g, 1.5);
      g.strokeColor = new Color(148, 144, 138, 180);
      g.lineWidth = 1.4;
      g.circle(0, 0, 15);
      g.stroke();
      g.fillColor = new Color(110, 108, 106, 215);
      g.roundRect(-13, -4, 26, 8, 3);
      g.fill();
      break;
    }

    case 'oil_drop': {
      built = makePropRoot(id, 54, 58);
      const { g } = built;
      g.fillColor = accent ?? new Color(96, 88, 72, 192);
      g.moveTo(0, 20);
      g.bezierCurveTo(15, 2, 17, -18, 0, -18);
      g.bezierCurveTo(-17, -18, -15, 2, 0, 20);
      g.close();
      g.fill();
      g.strokeColor = new Color(82, 68, 52, 140);
      g.lineWidth = 1.2;
      g.moveTo(0, 20);
      g.bezierCurveTo(15, 2, 17, -18, 0, -18);
      g.bezierCurveTo(-17, -18, -15, 2, 0, 20);
      g.stroke();
      g.fillColor = HIGHLIGHT;
      g.ellipse(-5, -3, 3.5, 6.5);
      g.fill();
      break;
    }

    case 'screw': {
      built = makePropRoot(id, 54, 60);
      const { g } = built;
      drawShadow(g, 1, -22, 10, 3.5, 38);
      g.fillColor = new Color(164, 166, 162, 235);
      g.roundRect(-4.5, -22, 9, 34, 2.5);
      g.fill();
      g.roundRect(-4.5, -22, 9, 34, 2.5);
      strokeInk(g, 1.3);
      g.fillColor = new Color(186, 188, 182, 240);
      g.ellipse(0, 12, 12.5, 7);
      g.fill();
      g.ellipse(0, 12, 12.5, 7);
      strokeInk(g, 1.3);
      g.strokeColor = INK;
      g.lineWidth = 1.4;
      g.moveTo(-6, 12);
      g.lineTo(6, 12);
      g.moveTo(0, 8.5);
      g.lineTo(0, 15.5);
      g.stroke();
      break;
    }

    case 'clock_gear': {
      built = makePropRoot(id, 68, 68);
      const { g } = built;
      drawShadow(g, 1, -22, 22, 5, 42);
      g.fillColor = accent ?? new Color(196, 162, 102, 232);
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * 2 * i) / 8;
        g.circle(Math.cos(a) * 21, Math.sin(a) * 21, 5.2);
      }
      g.fill();
      g.circle(0, 0, 19);
      g.fill();
      g.circle(0, 0, 19);
      strokeInk(g, 1.5);
      g.fillColor = new Color(238, 228, 208, 235);
      g.circle(0, 0, 8);
      g.fill();
      g.circle(0, 0, 8);
      strokeInk(g, 1.3);
      break;
    }

    case 'key': {
      built = makePropRoot(id, 80, 54);
      const { g } = built;
      drawShadow(g, 0, -14, 30, 5, 40);
      g.fillColor = accent ?? new Color(202, 168, 96, 236);
      g.circle(-20, 0, 12.5);
      g.roundRect(-8, -3.5, 40, 7, 3);
      g.roundRect(16, -12, 6, 10, 2);
      g.roundRect(26, -10, 5.5, 8, 2);
      g.fill();
      g.circle(-20, 0, 12.5);
      strokeInk(g, 1.5);
      g.fillColor = new Color(240, 230, 210, 235);
      g.circle(-20, 0, 5);
      g.fill();
      g.circle(-20, 0, 5);
      strokeInk(g, 1.2);
      break;
    }

    case 'magnifying_glass': {
      built = makePropRoot(id, 78, 78);
      const { g } = built;
      drawShadow(g, 2, -30, 24, 6, 40);
      g.fillColor = new Color(156, 114, 78, 238);
      g.roundRect(5, -30, 9, 28, 4.5);
      g.fill();
      g.roundRect(5, -30, 9, 28, 4.5);
      strokeInk(g, 1.5);
      g.fillColor = new Color(214, 228, 230, 165);
      g.circle(-5, 9, 20);
      g.fill();
      g.circle(-5, 9, 20);
      g.strokeColor = new Color(178, 142, 86, 235);
      g.lineWidth = 3.8;
      g.stroke();
      g.strokeColor = HIGHLIGHT;
      g.lineWidth = 2.0;
      g.moveTo(-16, 16);
      g.bezierCurveTo(-12, 23, -2, 23, 2, 18);
      g.stroke();
      break;
    }

    case 'basket': {
      built = makePropRoot(id, 92, 72);
      const { g } = built;
      drawShadow(g, 1, -28, 36, 7, 46);
      g.strokeColor = new Color(148, 108, 72, 220);
      g.lineWidth = 4;
      g.moveTo(-28, 2);
      g.bezierCurveTo(-28, 34, 28, 34, 28, 2);
      g.stroke();
      g.fillColor = new Color(198, 162, 112, 242);
      g.roundRect(-36, -26, 72, 32, 9);
      g.fill();
      g.roundRect(-36, -26, 72, 32, 9);
      strokeInk(g, 1.6);
      g.strokeColor = INK_FAINT;
      g.lineWidth = 1.3;
      for (const xx of [-18, 0, 18]) {
        g.moveTo(xx, -24);
        g.lineTo(xx, 4);
      }
      g.moveTo(-34, -10);
      g.lineTo(34, -10);
      g.stroke();
      break;
    }

    case 'flower_pot': {
      built = makePropRoot(id, 72, 84);
      const { g } = built;
      drawShadow(g, 1, -34, 20, 5, 48);
      g.fillColor = new Color(128, 162, 116, 236);
      g.ellipse(-11, 15, 11, 5.5);
      g.ellipse(11, 15, 11, 5.5);
      g.ellipse(0, 23, 7, 11);
      g.fill();
      g.fillColor = accent ?? new Color(216, 146, 142, 238);
      g.circle(0, 26, 8);
      g.fill();
      g.fillColor = new Color(232, 198, 118, 238);
      g.circle(0, 26, 4);
      g.fill();
      g.fillColor = new Color(184, 122, 88, 242);
      g.moveTo(-20, 2);
      g.lineTo(20, 2);
      g.lineTo(14, -32);
      g.lineTo(-14, -32);
      g.close();
      g.fill();
      strokeInk(g, 1.5);
      g.fillColor = new Color(196, 134, 98, 242);
      g.roundRect(-24, 2, 48, 9, 4);
      g.fill();
      g.roundRect(-24, 2, 48, 9, 4);
      strokeInk(g, 1.5);
      break;
    }

    case 'broom': {
      built = makePropRoot(id, 62, 106);
      const { g } = built;
      drawShadow(g, 2, -46, 22, 5.5, 48);
      // Weathered warm oak handle
      g.fillColor = new Color(134, 92, 56, 248);
      g.roundRect(-3.6, -8, 7.2, 54, 3.6);
      g.fill();
      g.roundRect(-3.6, -8, 7.2, 54, 3.6);
      strokeInk(g, 1.4);
      // Soft wheat-straw bristle head
      g.fillColor = new Color(176, 134, 76, 246);
      g.moveTo(-17, -45);
      g.lineTo(17, -45);
      g.lineTo(9, -8);
      g.lineTo(-9, -8);
      g.close();
      g.fill();
      strokeInk(g, 1.4);
      // Subtle straw line details & twine tie
      g.strokeColor = new Color(142, 108, 68, 170);
      g.lineWidth = 1.1;
      for (const bx of [-10, -4, 2, 8]) {
        g.moveTo(bx * 0.6, -12);
        g.lineTo(bx, -43);
      }
      g.stroke();
      g.strokeColor = new Color(146, 102, 68, 210);
      g.lineWidth = 2.6;
      g.moveTo(-10, -13);
      g.lineTo(10, -13);
      g.stroke();
      break;
    }

    case 'pencil': {
      built = makePropRoot(id, 86, 54);
      const { g } = built;
      drawShadow(g, 0, -9, 34, 4, 40);
      g.fillColor = accent ?? new Color(214, 182, 102, 236);
      g.roundRect(-28, -6, 48, 12, 3);
      g.fill();
      g.roundRect(-28, -6, 48, 12, 3);
      strokeInk(g, 1.3);
      g.fillColor = new Color(212, 152, 148, 232);
      g.roundRect(-36, -6, 9, 12, 2.5);
      g.fill();
      g.fillColor = new Color(224, 200, 166, 238);
      g.moveTo(20, 6);
      g.lineTo(35, 0);
      g.lineTo(20, -6);
      g.close();
      g.fill();
      strokeInk(g, 1.3);
      g.fillColor = INK;
      g.moveTo(29, 2.5);
      g.lineTo(35, 0);
      g.lineTo(29, -2.5);
      g.close();
      g.fill();
      break;
    }

    case 'bottle': {
      built = makePropRoot(id, 56, 84);
      const { g } = built;
      drawShadow(g, 1, -33, 20, 5.5, 48);
      // Muted translucent sage sea-glass bottle
      g.fillColor = accent ?? new Color(98, 148, 136, 228);
      g.roundRect(-16, -32, 32, 44, 9);
      g.roundRect(-7, 12, 14, 18, 4);
      g.fill();
      g.roundRect(-16, -32, 32, 44, 9);
      strokeInk(g, 1.4);
      // Cork stopper
      g.fillColor = new Color(172, 132, 92, 238);
      g.roundRect(-7.5, 28, 15, 7, 2.5);
      g.fill();
      g.roundRect(-7.5, 28, 15, 7, 2.5);
      strokeInk(g, 1.2);
      // Aged parchment label with faint line
      g.fillColor = new Color(218, 196, 156, 245);
      g.roundRect(-12, -16, 24, 16, 2);
      g.fill();
      g.strokeColor = INK_FAINT;
      g.lineWidth = 1.0;
      g.moveTo(-8, -8); g.lineTo(8, -8);
      g.stroke();
      // Soft glass sheen
      g.fillColor = HIGHLIGHT;
      g.roundRect(-11, -18, 4, 24, 2);
      g.fill();
      break;
    }

    case 'cup': {
      built = makePropRoot(id, 78, 72);
      const { g } = built;
      drawShadow(g, 2, -24, 30, 6.5, 48);
      g.fillColor = new Color(162, 180, 186, 248);
      g.ellipse(0, -20, 27, 7);
      g.fill();
      g.ellipse(0, -20, 27, 7);
      strokeInk(g, 1.4);
      // Right-side bezier handle
      g.strokeColor = INK;
      g.lineWidth = 3.2;
      g.moveTo(15, 3);
      g.bezierCurveTo(29, 3, 29, -13, 15, -13);
      g.stroke();
      g.fillColor = new Color(138, 166, 176, 250);
      g.roundRect(-19, -20, 36, 32, 7);
      g.fill();
      g.roundRect(-19, -20, 36, 32, 7);
      strokeInk(g, 1.5);
      g.fillColor = HIGHLIGHT;
      g.roundRect(-14, -14, 6, 20, 3);
      g.fill();
      g.fillColor = accent ?? new Color(184, 112, 42, 248);
      g.ellipse(-1, 10, 15, 4.5);
      g.fill();
      g.strokeColor = INK_FAINT;
      g.lineWidth = 1.2;
      g.ellipse(-1, 10, 15, 4.5);
      g.stroke();
      // Faint warm steam wisps
      g.strokeColor = new Color(255, 250, 240, 145);
      g.lineWidth = 1.6;
      g.moveTo(-5, 17); g.bezierCurveTo(-8, 22, -2, 25, -5, 29);
      g.moveTo(4, 17); g.bezierCurveTo(1, 22, 7, 25, 4, 29);
      g.stroke();
      break;
    }

    case 'book': {
      built = makePropRoot(id, 78, 64);
      const { g } = built;
      drawShadow(g, 2, -24, 32, 6, 46);
      g.fillColor = accent ?? new Color(128, 152, 168, 236);
      g.roundRect(-28, -22, 56, 44, 4);
      g.fill();
      g.roundRect(-28, -22, 56, 44, 4);
      strokeInk(g, 1.5);
      g.fillColor = new Color(238, 230, 210, 238);
      g.roundRect(-20, -16, 42, 32, 2.5);
      g.fill();
      g.strokeColor = INK_FAINT;
      g.lineWidth = 1.3;
      g.moveTo(1, -16);
      g.lineTo(1, 16);
      g.stroke();
      break;
    }

    case 'button': {
      built = makePropRoot(id, 54, 54);
      const { g } = built;
      drawShadow(g, 1, -16, 17, 4.5, 42);
      g.fillColor = accent ?? new Color(146, 98, 54, 248);
      g.circle(0, 0, 18); g.fill();
      g.circle(0, 0, 18); strokeInk(g, 1.5);
      g.strokeColor = new Color(142, 102, 58, 160); g.lineWidth = 1.2;
      g.circle(0, 0, 13); g.stroke();
      g.fillColor = INK;
      for (const [hx, hy] of [[-4.2, 4.2], [4.2, 4.2], [-4.2, -4.2], [4.2, -4.2]]) g.circle(hx, hy, 2.1);
      g.fill();
      break;
    }

    case 'watering_can': {
      built = makePropRoot(id, 94, 74);
      const { g } = built;
      drawShadow(g, 2, -25, 32, 6.5, 48);
      // Muted vintage olive-sage garden tin (matches warm watercolor street!)
      const bodyCol = accent ?? new Color(96, 128, 98, 246);
      // Back bezier handle (immune to arc winding!)
      g.strokeColor = INK;
      g.lineWidth = 3.2;
      g.moveTo(-20, 8);
      g.bezierCurveTo(-36, 8, -36, -16, -20, -16);
      g.stroke();
      // Tapered spout
      g.fillColor = new Color(84, 114, 86, 246);
      g.moveTo(19, -8); g.lineTo(40, 11); g.lineTo(35, 16); g.lineTo(19, 4); g.close();
      g.fill(); strokeInk(g, 1.4);
      // Small rose head
      g.fillColor = new Color(182, 156, 118, 232);
      g.ellipse(38, 14, 5, 4); g.fill(); strokeInk(g, 1.2);
      // Can body
      g.fillColor = bodyCol;
      g.roundRect(-22, -23, 44, 38, 7); g.fill();
      g.roundRect(-22, -23, 44, 38, 7); strokeInk(g, 1.5);
      // Soft rim & sunlit wash
      g.fillColor = HIGHLIGHT;
      g.roundRect(-16, -16, 10, 24, 4); g.fill();
      g.fillColor = new Color(122, 138, 116, 210);
      g.ellipse(0, 12, 19, 5); g.fill(); strokeInk(g, 1.2);
      break;
    }

    case 'sparkle': {
      built = makePropRoot(id, 66, 54);
      const { g } = built;
      // Subtle scattered gold-foil paper confetti flat on stone/ground (NOT hovering cartoon stars!)
      const gold1 = accent ?? new Color(186, 132, 42, 244);
      const gold2 = new Color(218, 162, 58, 238);
      for (const [sx, sy, w, h, c] of [
        [-14, -4, 7, 4, gold1],
        [-2, 5, 6, 3.5, gold2],
        [10, -2, 8, 4, gold1],
        [18, 6, 5, 3, gold2],
        [-8, 9, 4.5, 3, gold2],
        [3, -9, 6, 3.5, gold1],
      ] as [number, number, number, number, Color][]) {
        g.fillColor = c;
        g.ellipse(sx, sy, w * 0.5, h * 0.5);
        g.fill();
      }
      break;
    }

    case 'clock_hand': {
      built = makePropRoot(id, 68, 68);
      const { g } = built;
      drawShadow(g, 1, -24, 24, 5, 42);
      g.fillColor = new Color(208, 182, 134, 248);
      g.circle(0, 0, 24); g.fill();
      g.circle(0, 0, 24); strokeInk(g, 1.6);
      g.strokeColor = INK; g.lineWidth = 2.0;
      g.moveTo(0, 0); g.lineTo(0, 15);
      g.moveTo(0, 0); g.lineTo(12, -5);
      g.stroke();
      g.fillColor = new Color(172, 92, 80, 228);
      g.circle(0, 0, 3.2); g.fill();
      break;
    }

    case 'photo': {
      built = makePropRoot(id, 66, 72);
      const { g } = built;
      drawShadow(g, 1, -28, 24, 5, 42);
      g.fillColor = new Color(216, 198, 166, 248);
      g.roundRect(-24, -28, 48, 56, 3); g.fill();
      g.roundRect(-24, -28, 48, 56, 3); strokeInk(g, 1.4);
      g.fillColor = new Color(172, 198, 212, 228);
      g.rect(-19, -9, 38, 30); g.fill();
      g.fillColor = new Color(230, 210, 146, 218);
      g.circle(-7, 10, 5.2); g.fill();
      break;
    }

    case 'glove': {
      built = makePropRoot(id, 64, 68);
      const { g } = built;
      drawShadow(g, 1, -22, 20, 5, 42);
      g.fillColor = accent ?? new Color(168, 134, 146, 232);
      g.roundRect(-16, -18, 32, 38, 14); g.fill();
      g.roundRect(-16, -18, 32, 38, 14); strokeInk(g, 1.4);
      g.ellipse(16, -3, 9, 7); g.fill(); strokeInk(g, 1.3);
      g.fillColor = new Color(238, 230, 216, 236);
      g.roundRect(-18, -22, 36, 9, 4); g.fill(); strokeInk(g, 1.3);
      break;
    }

    case 'duck': {
      built = makePropRoot(id, 64, 62);
      const { g } = built;
      drawShadow(g, 1, -22, 20, 4.5, 40);
      g.fillColor = new Color(224, 192, 108, 236);
      g.ellipse(-2, -9, 19, 13); g.fill(); strokeInk(g, 1.4);
      g.circle(9, 8, 11.5); g.fill(); strokeInk(g, 1.4);
      g.fillColor = new Color(212, 148, 86, 232);
      g.ellipse(21, 7, 7, 4); g.fill(); strokeInk(g, 1.2);
      g.fillColor = INK; g.circle(12, 11, 2.0); g.fill();
      break;
    }

    case 'crate': {
      built = makePropRoot(id, 82, 72);
      const { g } = built;
      drawShadow(g, 2, -29, 36, 6, 46);
      g.fillColor = new Color(188, 152, 108, 238);
      g.roundRect(-34, -28, 68, 56, 4);
      g.fill();
      g.roundRect(-34, -28, 68, 56, 4);
      strokeInk(g, 1.5);
      g.strokeColor = INK_FAINT;
      g.lineWidth = 1.4;
      g.moveTo(-34, -9); g.lineTo(34, -9);
      g.moveTo(-34, 9); g.lineTo(34, 9);
      g.moveTo(-30, -24); g.lineTo(30, 24);
      g.stroke();
      break;
    }
  }

  built.root.setScale(scale, scale, 1);
  if (opts.tipped) built.root.angle = opts.angleDeg ?? -22;
  else if (opts.angleDeg) built.root.angle = opts.angleDeg;
  return built.root;
}

/**
 * Matches Chinese clue/distractor labels from EpisodeData.ts to a reusable vector prop ID.
 */
export function resolveVectorPropFromLabel(label: string): VectorPropId {
  // 1. Prints, tracks & surface impressions
  if (/爪印|脚印|鞋印|靴印|腿印|肉垫|粉印|轮印|指纹|压痕|手印|潮汐线|泥印/.test(label)) return 'paw_print';
  // 2. Glassware, domes, plates, cups, bottles & liquids
  if (/玻璃罩|甜品罩|防尘罩/.test(label)) return 'glass_dome';
  if (/空盘|瓷盘|餐盘|烤盘|碟/.test(label)) return 'empty_plate';
  if (/杯|茶杯|咖啡|保温壶/.test(label)) return 'cup';
  if (/瓶|药水|香水|罐|糖浆|胶水|香精|浓缩液|液|盐霜|松香|结晶|粉末|面粉|石膏/.test(label)) return 'bottle';
  if (/喷壶|水壶|水桶|虹吸管/.test(label)) return 'watering_can';
  if (/油滴|水渍|油渍|颜料|薯泥|漆|擦痕|滴痕|蜡/.test(label)) return 'oil_drop';
  // 3. Kitchen utensils & food props
  if (/木勺|汤勺|竹勺|叉子|筷|棉花糖签/.test(label)) return 'wooden_spoon';
  if (/画筒|卷筒|图纸筒|快递筒|纸筒|夹层/.test(label)) return 'envelope';
  if (/面粉袋|沙袋|布袋|纸袋|快递袋|封箱带|手提箱|行李|箱|宝箱|裱花嘴|奶油袋|袋/.test(label)) return 'flour_sack';
  if (/藤篮|篮子|果篮|贝壳盒|金属盒|蒸笼|竹筒|盒/.test(label)) return 'basket';
  if (/花盆|盆栽|花朵|花瓣|花泥|竹叶|花茎|蜘蛛网/.test(label)) return 'flower_pot';
  if (/橡皮鸭|鸭|糖纸|糖霜|红薯派|派/.test(label)) return 'duck';
  // 4. Documents, cards, receipts, tickets & books
  if (/预告卡|紫卡|卡片|借阅证|门禁卡|语音卡|票根|车票|门票|茶水票|荧光贴|数字贴|贴纸|名片/.test(label)) return 'purple_card';
  if (/小票|签收单|账单|发票|标签|邮票|收据|时刻表|草稿|草图|调音单|乐谱|谱纸|包装袋|回执|日志|记录|清单|合约|保险单|借条|投诉条|投诉信|催款单|封条|档案|星历表|巡逻表|便条|预告函|复印函/.test(label)) return 'receipt';
  if (/报纸|传单|海报|地图|结局页|真页|剪页/.test(label)) return 'newspaper';
  if (/信封|信件|情书|纸条|暗码|水印纸|纸鹤|信/.test(label)) return 'envelope';
  if (/书|日记|手册|笔记|借阅卡|书衣|总谱|指南/.test(label)) return 'book';
  // 5. Fabric, ribbons, gloves, costumes & hats
  if (/丝带|蝴蝶结|羽毛|尾羽|丝巾|徽章|挂坠|海绵|发夹|披风|雨衣|围巾|毛发|围裙|绳|线轴|线扣|钢丝|绳结|链条|带|帽子|帽徽|纸折|碎屑|泡沫/.test(label)) return 'ribbon';
  if (/手套|纤维|衣架|假人|袖口/.test(label)) return 'glove';
  if (/纽扣|暗扣|铜币|硬币/.test(label)) return 'button';
  // 6. Optical, clock, tech & mechanical gadgets
  if (/镜头盖|相机盖|快门线|相机|老花镜|眼镜|三脚架|扫描仪|挡光/.test(label)) return 'lens_cap';
  if (/放大镜|观察|透镜/.test(label)) return 'magnifying_glass';
  if (/时针|表盘|时钟|怀表|秒表|节拍器/.test(label)) return 'clock_hand';
  if (/齿轮|发条|钟表|开关|推杆|升降|活板|同步器|遥控器|干扰器|风速仪|温控表|导航仪|对讲机|磁铁|磁性|保险丝|机关|烟雾|诱饵|录音|暖风片|挡板|测试结果/.test(label)) return 'clock_gear';
  if (/螺丝|螺母|钉子|插栓|钓线|锯齿|抓手|抓物夹|钳|剪刀|刀|金属|针|指挥棒|拐杖|哨子/.test(label)) return 'screw';
  if (/钥匙|撬锁|电池盖|锁/.test(label)) return 'key';
  if (/扫帚|拖把/.test(label)) return 'broom';
  if (/铅笔|彩笔|斜头|毛笔|笔迹|笔|打孔屑/.test(label)) return 'pencil';
  if (/闪光|夜光|纸屑|亮片|蜡烛|灯|手电筒|冰柱|蜘蛛|蛋壳|南瓜/.test(label)) return 'sparkle';
  if (/反光|误拍|照片|橱窗|画板|伞|鹅卵石|石头|灰尘|缝隙|蜂蜡|瓜子/.test(label)) return 'photo';
  return 'magnifying_glass';
}
