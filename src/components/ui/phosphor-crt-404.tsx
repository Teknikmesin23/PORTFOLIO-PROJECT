import * as React from 'react';

/**
 * Engineering Phosphor CRT — a round-dot phosphor oscilloscope screen styled
 * for mechanical engineering & signal diagnostics, tuned to the portfolio's
 * vermilion/copper accent palette.
 *
 * Interactive controls:
 * - Central steel pedestal links home / retries connection (`homeHref` / `onHome`).
 * - Clicking anywhere on the glass changes the diagnostic channel with
 *   authentic static, vertical roll, and torn scanlines.
 * - Pointer leaves a phosphor afterglow trail with whole-pixel parallax.
 * - Top-right power switch collapses the beam to a dot and boots again.
 * - Honors `prefers-reduced-motion` and pauses when off-screen or tab hidden.
 */

export const COLS = 200;
export const ROWS = 150;

const G = { w: COLS, h: ROWS };

export function gridSize(width: number, height: number): number[] {
  const aspect = width > 0 && height > 0 ? width / height : COLS / ROWS;
  if (aspect >= COLS / ROWS) return [Math.min(420, Math.round(ROWS * aspect)), ROWS];
  const cols = Math.max(176, Math.min(COLS, Math.round(ROWS * aspect * 1.5)));
  return [cols, Math.min(560, Math.round(cols / aspect))];
}

export function messageChars(cols: number): number {
  return Math.max(8, Math.min(26, Math.floor((cols - 36) / 6)));
}

// 5 x 7 crisp engineering bitmap font
const FONT: Record<string, number[]> = {
  A: [0x0e, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  B: [0x1e, 0x11, 0x11, 0x1e, 0x11, 0x11, 0x1e],
  C: [0x0e, 0x11, 0x10, 0x10, 0x10, 0x11, 0x0e],
  D: [0x1c, 0x12, 0x11, 0x11, 0x11, 0x12, 0x1c],
  E: [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x1f],
  F: [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x10],
  G: [0x0e, 0x11, 0x10, 0x17, 0x11, 0x11, 0x0f],
  H: [0x11, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  I: [0x0e, 0x04, 0x04, 0x04, 0x04, 0x04, 0x0e],
  J: [0x07, 0x02, 0x02, 0x02, 0x02, 0x12, 0x0c],
  K: [0x11, 0x12, 0x14, 0x18, 0x14, 0x12, 0x11],
  L: [0x10, 0x10, 0x10, 0x10, 0x10, 0x10, 0x1f],
  M: [0x11, 0x1b, 0x15, 0x15, 0x11, 0x11, 0x11],
  N: [0x11, 0x11, 0x19, 0x15, 0x13, 0x11, 0x11],
  O: [0x0e, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  P: [0x1e, 0x11, 0x11, 0x1e, 0x10, 0x10, 0x10],
  Q: [0x0e, 0x11, 0x11, 0x11, 0x15, 0x12, 0x0d],
  R: [0x1e, 0x11, 0x11, 0x1e, 0x14, 0x12, 0x11],
  S: [0x0f, 0x10, 0x10, 0x0e, 0x01, 0x01, 0x1e],
  T: [0x1f, 0x04, 0x04, 0x04, 0x04, 0x04, 0x04],
  U: [0x11, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  V: [0x11, 0x11, 0x11, 0x11, 0x11, 0x0a, 0x04],
  W: [0x11, 0x11, 0x11, 0x15, 0x15, 0x15, 0x0a],
  X: [0x11, 0x11, 0x0a, 0x04, 0x0a, 0x11, 0x11],
  Y: [0x11, 0x11, 0x11, 0x0a, 0x04, 0x04, 0x04],
  Z: [0x1f, 0x01, 0x02, 0x04, 0x08, 0x10, 0x1f],
  '0': [0x0e, 0x11, 0x13, 0x15, 0x19, 0x11, 0x0e],
  '1': [0x04, 0x0c, 0x04, 0x04, 0x04, 0x04, 0x0e],
  '2': [0x0e, 0x11, 0x01, 0x02, 0x04, 0x08, 0x1f],
  '3': [0x1f, 0x02, 0x04, 0x02, 0x01, 0x11, 0x0e],
  '4': [0x02, 0x06, 0x0a, 0x12, 0x1f, 0x02, 0x02],
  '5': [0x1f, 0x10, 0x1e, 0x01, 0x01, 0x11, 0x0e],
  '6': [0x06, 0x08, 0x10, 0x1e, 0x11, 0x11, 0x0e],
  '7': [0x1f, 0x01, 0x02, 0x04, 0x08, 0x08, 0x08],
  '8': [0x0e, 0x11, 0x11, 0x0e, 0x11, 0x11, 0x0e],
  '9': [0x0e, 0x11, 0x11, 0x0f, 0x01, 0x02, 0x0c],
  ' ': [0, 0, 0, 0, 0, 0, 0],
  '!': [0x04, 0x04, 0x04, 0x04, 0x04, 0x00, 0x04],
  '?': [0x0e, 0x11, 0x01, 0x02, 0x04, 0x00, 0x04],
  '.': [0x00, 0x00, 0x00, 0x00, 0x00, 0x0c, 0x0c],
  ',': [0x00, 0x00, 0x00, 0x00, 0x0c, 0x04, 0x08],
  "'": [0x04, 0x04, 0x08, 0x00, 0x00, 0x00, 0x00],
  '-': [0x00, 0x00, 0x00, 0x1f, 0x00, 0x00, 0x00],
  ':': [0x00, 0x0c, 0x0c, 0x00, 0x0c, 0x0c, 0x00],
  '/': [0x01, 0x01, 0x02, 0x04, 0x08, 0x10, 0x10],
  '&': [0x0c, 0x12, 0x14, 0x08, 0x15, 0x12, 0x0d],
  '#': [0x0a, 0x0a, 0x1f, 0x0a, 0x1f, 0x0a, 0x0a],
  '<': [0x02, 0x04, 0x08, 0x10, 0x08, 0x04, 0x02],
  '>': [0x08, 0x04, 0x02, 0x01, 0x02, 0x04, 0x08],
  '(': [0x02, 0x04, 0x08, 0x08, 0x08, 0x04, 0x02],
  ')': [0x08, 0x04, 0x02, 0x02, 0x02, 0x04, 0x08],
  '+': [0x00, 0x04, 0x04, 0x1f, 0x04, 0x04, 0x00],
  '=': [0x00, 0x00, 0x1f, 0x00, 0x1f, 0x00, 0x00],
  _: [0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x1f],
};

// Thick 7 x 9 extruded block digits & common engineering status letters
const BIG: Record<string, string[]> = {
  '0': ['0111110', '1111111', '1100011', '1100011', '1100011', '1100011', '1100011', '1111111', '0111110'],
  '1': ['0001100', '0011100', '0111100', '0001100', '0001100', '0001100', '0001100', '0111111', '0111111'],
  '2': ['0111110', '1111111', '1100011', '0000111', '0011110', '0111100', '1110000', '1111111', '1111111'],
  '3': ['1111110', '1111111', '0000011', '0011110', '0011110', '0000011', '0000011', '1111111', '1111110'],
  '4': ['0001110', '0011110', '0110110', '1100110', '1111111', '1111111', '0000110', '0000110', '0000110'],
  '5': ['1111111', '1111111', '1100000', '1111110', '1111111', '0000011', '0000011', '1111111', '1111110'],
  '6': ['0111110', '1111110', '1100000', '1111110', '1111111', '1100011', '1100011', '1111111', '0111110'],
  '7': ['1111111', '1111111', '0000011', '0000110', '0001100', '0011000', '0011000', '0011000', '0011000'],
  '8': ['0111110', '1111111', '1100011', '1111111', '0111110', '1100011', '1100011', '1111111', '0111110'],
  '9': ['0111110', '1111111', '1100011', '1100011', '1111111', '0111111', '0000011', '0111111', '0111110'],
  E: ['1111111', '1111111', '1100000', '1111110', '1111110', '1100000', '1100000', '1111111', '1111111'],
  R: ['1111110', '1111111', '1100011', '1111111', '1111110', '1101100', '1100110', '1100011', '1100011'],
  O: ['0111110', '1111111', '1100011', '1100011', '1100011', '1100011', '1100011', '1111111', '0111110'],
  F: ['1111111', '1111111', '1100000', '1111110', '1111110', '1100000', '1100000', '1100000', '1100000'],
};

const ARROW_R = ['100', '110', '111', '110', '100'];
const ARROW_L = ['001', '011', '111', '011', '001'];

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export function bayer(x: number, y: number): number {
  return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}

export function ditherTone(v: number, x: number, y: number): number {
  const t = Math.floor(v + bayer(x, y));
  return t < 0 ? 0 : t > 4 ? 4 : t;
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function normalizeText(s: string, max: number): string {
  let out = '';
  for (const ch of String(s || '').toUpperCase()) out += FONT[ch] ? ch : ' ';
  return out.replace(/\s+/g, ' ').trim().slice(0, Math.max(0, max)).trim();
}

export function textWidth(s: string): number {
  return s.length ? s.length * 6 - 1 : 0;
}

export function hexToRgb(hex: string): number[] {
  let h = String(hex || '').trim().replace(/^#/, '');
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  if (!/^[0-9a-f]{6}$/i.test(h)) return [59, 130, 246];
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mix(a: number[], b: number[], t: number): number[] {
  return [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * t));
}

/**
 * Five phosphor tones plus cool midnight-navy CRT backing tuned to the
 * simplified blue diagnostic palette. Tone 0 is unlit glass; tone 4 runs crisp icy blue.
 */
export function toneRamp(phosphor: string): { tones: number[][]; glass: number[] } {
  const p = hexToRgb(phosphor);
  const dark = [8, 12, 22];
  return {
    tones: [
      mix(dark, p, 0.06),
      mix(dark, p, 0.24),
      mix(dark, p, 0.50),
      mix(dark, p, 0.84),
      mix(p, [232, 244, 255], 0.52),
    ],
    glass: mix(dark, p, 0.04),
  };
}

export type Rect = { x: number; y: number; w: number; h: number };
export type SceneLayout = {
  cols: number;
  rows: number;
  cx: number;
  dy: number;
  by: number;
  mountain: { topY: number; baseY: number; topW: number; baseW: number };
  label: { x: number; y: number; w: number; h: number; text: string };
  hit: Rect;
};

const LABEL_Y = 120;
const BUTTON_TOP = 109;
const BUTTON_BOTTOM = 136;

export function layoutScene(label: string, cols = COLS, rows = ROWS): SceneLayout {
  const cx = Math.round(cols / 2);
  const by = Math.max(0, rows - ROWS);
  const dy = Math.round(by * 0.48);
  const w = textWidth(label);
  const boxW = Math.min(cols - 16, Math.max(96, w + 34));
  const lx = Math.round(cx - w / 2);
  return {
    cols,
    rows,
    cx,
    dy,
    by,
    mountain: { topY: BUTTON_TOP + by, baseY: BUTTON_BOTTOM + by, topW: boxW, baseW: boxW },
    label: { x: lx, y: LABEL_Y + by, w, h: 7, text: label },
    hit: {
      x: Math.round(cx - boxW / 2),
      y: BUTTON_TOP + by,
      w: boxW,
      h: BUTTON_BOTTOM - BUTTON_TOP + 1,
    },
  };
}

export type Scene = {
  t: number;
  code: string;
  eyebrow: string;
  message: string;
  label: string;
  hover: number;
  px: number;
  py: number;
  osd: string;
};

function plot(buf: Uint8Array, x: number, y: number, tone: number) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 0 || y < 0 || x >= G.w || y >= G.h) return;
  buf[y * G.w + x] = tone;
}

function brighten(buf: Uint8Array, x: number, y: number, tone: number) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 0 || y < 0 || x >= G.w || y >= G.h) return;
  const i = y * G.w + x;
  if (buf[i] < tone) buf[i] = tone;
}

function drawLine(buf: Uint8Array, x0: number, y0: number, x1: number, y1: number, tone: number) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const steps = Math.max(Math.abs(dx), Math.abs(dy), 1);
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    plot(buf, x0 + dx * f, y0 + dy * f, tone);
  }
}

function drawText(buf: Uint8Array, s: string, x: number, y: number, tone: number) {
  for (let c = 0; c < s.length; c++) {
    const rows = FONT[s[c]] || FONT[' '];
    for (let r = 0; r < 7; r++) {
      for (let b = 0; b < 5; b++) if (rows[r] & (16 >> b)) plot(buf, x + c * 6 + b, y + r, tone);
    }
  }
}

function drawSprite(buf: Uint8Array, rows: string[], x: number, y: number, tone: number) {
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < rows[r].length; c++) if (rows[r][c] === '1') plot(buf, x + c, y + r, tone);
  }
}

function bigGlyph(ch: string): string[] {
  if (BIG[ch]) return BIG[ch];
  const rows = FONT[ch] || FONT[' '];
  const out = ['0000000'];
  for (const r of rows) {
    let line = '0';
    for (let b = 0; b < 5; b++) line += r & (16 >> b) ? '1' : '0';
    out.push(line + '0');
  }
  return out.concat(['0000000']);
}

export function codeScale(code: string): number {
  const n = Math.max(1, code.length);
  for (let s = 4; s > 1; s--) if (n * 7 * s + (n - 1) * (s + 2) <= 150) return s;
  return 1;
}

function drawCode(buf: Uint8Array, code: string, cx: number, y: number) {
  const s = codeScale(code);
  const gap = s + 2;
  const total = code.length * 7 * s + (code.length - 1) * gap;
  const x0 = Math.round(cx - total / 2);
  const depth = s + 2;
  const glyphs = [...code].map(bigGlyph);
  const at = (g: string[], gx: number, gy: number) =>
    gy >= 0 && gy < 9 && gx >= 0 && gx < 7 && g[gy][gx] === '1';

  // Extruded machined bevel falling down-right
  for (let d = depth; d >= 1; d--) {
    const tone = d === depth ? 1 : d % 2 ? 2 : 1;
    const ox = Math.ceil(d * 0.5);
    glyphs.forEach((g, i) => {
      const gx0 = x0 + i * (7 * s + gap);
      for (let gy = 0; gy < 9; gy++) {
        for (let gx = 0; gx < 7; gx++) {
          if (!at(g, gx, gy)) continue;
          for (let sy = 0; sy < s; sy++) {
            for (let sx = 0; sx < s; sx++) plot(buf, gx0 + gx * s + sx + ox, y + gy * s + sy + d, tone);
          }
        }
      }
    });
  }

  // Face with razor top/outer bevel highlight
  glyphs.forEach((g, i) => {
    const gx0 = x0 + i * (7 * s + gap);
    for (let gy = 0; gy < 9; gy++) {
      for (let gx = 0; gx < 7; gx++) {
        if (!at(g, gx, gy)) continue;
        const topEdge = !at(g, gx, gy - 1);
        const leftEdge = !at(g, gx - 1, gy) && ![...g[gy].slice(0, gx)].includes('1');
        for (let sy = 0; sy < s; sy++) {
          for (let sx = 0; sx < s; sx++) {
            const hot = (topEdge && sy === 0) || (leftEdge && sx === 0);
            plot(buf, gx0 + gx * s + sx, y + gy * s + sy, hot ? 4 : 3);
          }
        }
      }
    }
  });
}

/** Minimal clean rectangular button pedestal (Home / Reconnect). */
function drawPedestal(buf: Uint8Array, L: SceneLayout, hover: number, ox: number, oy: number) {
  const { topY, baseY, topW } = L.mountain;
  const x0 = Math.round(L.cx - topW / 2);
  const x1 = Math.round(L.cx + topW / 2);
  const radius = 3;

  for (let y = topY; y <= baseY; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = Math.max(0, x0 + radius - x, x - (x1 - radius));
      const dy = Math.max(0, topY + radius - y, y - (baseY - radius));
      if (dx * dx + dy * dy > radius * radius + 0.5) continue;
      const isBorder =
        y === topY ||
        y === baseY ||
        x === x0 ||
        x === x1 ||
        dx * dx + dy * dy > (radius - 0.95) * (radius - 0.95);
      if (hover > 0.35) {
        plot(buf, x + ox, y + oy, isBorder ? 4 : 3);
      } else {
        plot(buf, x + ox, y + oy, isBorder ? 3 : 1);
      }
    }
  }

  // Crisp high-contrast text: dark ink when filled on hover, icy white-blue when quiet outline
  drawText(buf, L.label.text, L.label.x + ox, L.label.y + oy, hover > 0.35 ? 0 : 4);
}

/** Quiet minimal horizon line and subtle blueprint floor grid. */
function drawHorizon(buf: Uint8Array, L: SceneLayout, ox: number) {
  const horizonY = L.rows - 10;
  for (let x = 12; x < L.cols - 12; x += 2) {
    brighten(buf, x, horizonY, 1);
  }
  const spokeCount = Math.max(6, Math.round(L.cols / 36));
  for (let i = -spokeCount; i <= spokeCount; i++) {
    const topX = L.cx + i * 18;
    const botX = L.cx + i * 32;
    drawLine(buf, topX + Math.round(ox * 0.25), horizonY, botX + ox, L.rows, 1);
  }
}

const PINGS = (() => {
  const rnd = mulberry32(404);
  const out: number[][] = [];
  for (let i = 0; i < 36; i++) out.push([rnd(), rnd(), rnd() * 6.28]);
  return out;
})();

export function composeScene(buf: Uint8Array, scene: Scene, L: SceneLayout) {
  G.w = L.cols;
  G.h = L.rows;
  buf.fill(0);
  const { t, px, py } = scene;
  const off = (k: number, down = L.dy) => [Math.round(px * k), Math.round(py * k * 0.45) + down];
  const skyRows = L.mountain.topY - 8;

  // Clean subtle corner reticles
  for (let i = 0; i < 7; i++) {
    plot(buf, 5 + i, 5, 2);
    plot(buf, 5, 5 + i, 2);
    plot(buf, L.cols - 6 - i, 5, 2);
    plot(buf, L.cols - 6, 5 + i, 2);
    plot(buf, 5 + i, L.rows - 6, 1);
    plot(buf, 5, L.rows - 6 - i, 1);
    plot(buf, L.cols - 6 - i, L.rows - 6, 1);
    plot(buf, L.cols - 6, L.rows - 6 - i, 1);
  }

  // Sparse calm ambient dots in sky
  {
    const [ox, oy] = off(0.35, 0);
    const n = Math.min(PINGS.length, Math.round((L.cols * skyRows) / 2200));
    for (let i = 0; i < n; i++) {
      const [u, v, ph] = PINGS[i];
      const x = Math.round(10 + u * (L.cols - 20));
      const y = Math.round(10 + v * (skyRows - 10));
      if (Math.abs(x - L.cx) < 88 && y > L.dy + 6 && y < L.dy + 96) continue;
      const tw = Math.sin(t * 1.4 + ph * 3);
      plot(buf, x + ox, y + oy, tw > 0.45 ? 2 : 1);
    }
  }

  // Eyebrow with clean single flanking rules
  if (scene.eyebrow) {
    const [ox, oy] = off(1.2);
    const w = textWidth(scene.eyebrow);
    const x = Math.round(L.cx - w / 2) + ox;
    const y = 16 + oy;
    drawText(buf, scene.eyebrow, x, y, 4);
    for (let i = 0; i < 10; i++) {
      plot(buf, x - 5 - i, y + 3, 2);
      plot(buf, x + w + 4 + i, y + 3, 2);
    }
  }

  // Crisp extruded full error code (e.g. ERROR, 404, OFF)
  {
    const [ox, oy] = off(1.8);
    drawCode(buf, scene.code, L.cx + ox, 34 + oy);
  }

  // Quiet single-line diagnostic message
  if (scene.message) {
    const [ox, oy] = off(1.1);
    const w = textWidth(scene.message);
    const x = Math.round(L.cx - w / 2) + ox;
    const y = 86 + oy;
    drawText(buf, scene.message, x, y, 3);
  }

  // Subtle floor grid horizon
  {
    const [ox] = off(1.0, 0);
    drawHorizon(buf, L, ox);
  }

  // Clean simple central action button
  {
    const [ox, oy] = off(0.7, 0);
    drawPedestal(buf, L, scene.hover, ox, oy);
    if (scene.hover > 0.5 && (t * 2.4) % 1 < 0.68) {
      drawSprite(buf, ARROW_R, L.label.x - 8 + ox, L.label.y + 1 + oy, 0);
      drawSprite(buf, ARROW_L, L.label.x + L.label.w + 5 + ox, L.label.y + 1 + oy, 0);
    }
  }

  // Top-left CRT channel readout (e.g. CH 04)
  if (scene.osd) {
    drawText(buf, scene.osd, 12, 10, 3);
    for (let i = 0; i < textWidth(scene.osd); i++) brighten(buf, 12 + i, 18, 2);
  }
}

export function applySignal(
  src: Uint8Array,
  dst: Uint8Array,
  strength: number,
  t: number,
  seed: number,
  cols = G.w,
  rows = G.h
) {
  if (strength <= 0) {
    dst.set(src);
    return;
  }
  const rnd = mulberry32(seed);
  const roll = Math.round(strength * strength * rows * 0.35);
  for (let y = 0; y < rows; y++) {
    let tear = Math.round(Math.sin(y * 0.21 + t * 37) * strength * 7);
    if (rnd() < strength * 0.14) tear += Math.round((rnd() - 0.5) * 34 * strength);
    const sy = (y + roll) % rows;
    const bar = Math.abs(((t * 3) % 1) * rows - y) < 3 && strength > 0.3;
    for (let x = 0; x < cols; x++) {
      const sx = (((x - tear) % cols) + cols) % cols;
      let v = src[sy * cols + sx];
      if (rnd() < strength * 0.85) {
        const r = rnd();
        v = r < 0.45 ? 0 : r < 0.7 ? 1 : r < 0.86 ? 2 : r < 0.95 ? 3 : 4;
      }
      if (bar && v < 4) v++;
      dst[y * cols + x] = v;
    }
  }
}

export function staticEnvelope(e: number): number {
  if (e < 0 || e >= 1) return 0;
  return e < 0.15 ? e / 0.15 : Math.pow(1 - (e - 0.15) / 0.85, 1.5);
}

export function osdLabel(channel: number): string {
  const n = ((Math.round(channel) % 100) + 100) % 100;
  return 'CH ' + (n < 10 ? '0' : '') + n;
}

const DEFAULT_MESSAGES = [
  'SIGNAL LOST',
  'LINK INTERRUPTED',
  'TRY ANOTHER CHANNEL',
  'RETURN TO BASE',
];
const RETUNE_SECONDS = 0.62;
const BOOT_SECONDS = 0.9;
const OSD_SECONDS = 2.4;

const CSS =
  '.p4c-root{--p4c-glow:#3b82f6}' +
  '.p4c-pic{transform-origin:50% 50%}' +
  '.p4c-pic[data-power=on]{animation:p4c-on .9s cubic-bezier(.2,.7,.2,1) both}' +
  '.p4c-pic[data-power=off]{animation:p4c-off .55s cubic-bezier(.6,0,.9,.4) both}' +
  '@keyframes p4c-on{0%{transform:scale(.002,.004);opacity:0;filter:brightness(4)}12%{transform:scale(1,.004);opacity:1;filter:brightness(4)}46%{transform:scale(1,1);filter:brightness(1.8)}100%{transform:scale(1,1);filter:brightness(1)}}' +
  '@keyframes p4c-off{0%{transform:scale(1,1);filter:brightness(1)}40%{transform:scale(1,.006);filter:brightness(3)}75%{transform:scale(.004,.006);opacity:1;filter:brightness(5)}100%{transform:scale(0,0);opacity:0}}' +
  '.p4c-dot{opacity:0}' +
  '.p4c-dot[data-power=off]{animation:p4c-dot 1.8s .45s ease-out both}' +
  '@keyframes p4c-dot{0%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(.4)}}' +
  '.p4c-flicker{animation:p4c-flicker .13s steps(2) infinite}' +
  '@keyframes p4c-flicker{0%{opacity:1}100%{opacity:.975}}' +
  '.p4c-roll{animation:p4c-roll 7.5s linear infinite}' +
  '@keyframes p4c-roll{0%{transform:translateY(-40%)}100%{transform:translateY(360%)}}' +
  '.p4c-knob{transition:transform .18s cubic-bezier(.2,.7,.2,1)}' +
  '.p4c-knob:active{transform:translateY(1px) scale(.97)}' +
  '.p4c-knob:focus-visible,.p4c-link:focus-visible{outline:2px dashed var(--p4c-glow);outline-offset:3px}' +
  '.p4c-led[data-busy=true]{animation:p4c-led .12s steps(2) 5}' +
  '@keyframes p4c-led{0%{opacity:1}100%{opacity:.25}}' +
  '@media (prefers-reduced-motion:reduce){.p4c-pic[data-power],.p4c-dot[data-power],.p4c-flicker,.p4c-roll,.p4c-led[data-busy=true]{animation:none}.p4c-pic[data-power=off]{opacity:0}}';

let audioCtx: AudioContext | null = null;

function playStatic(kind: 'tune' | 'off' | 'on', volume: number) {
  try {
    if (!audioCtx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      audioCtx = new Ctor();
    }
    const ctx = audioCtx;
    if (ctx.state === 'suspended') void ctx.resume();
    const now = ctx.currentTime;
    const dur = kind === 'tune' ? 0.36 : 0.2;
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = kind === 'off' ? 'lowpass' : 'bandpass';
    filter.frequency.value = kind === 'off' ? 780 : 2200;
    filter.Q.value = 0.8;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    noise.connect(filter).connect(gain).connect(ctx.destination);
    noise.start(now);
    noise.stop(now + dur);
  } catch {
    // Audio unavailable is fine.
  }
}

function rgb(c: number[], a = 1) {
  return a === 1 ? `rgb(${c.join(',')})` : `rgba(${c.join(',')},${a})`;
}

export type PhosphorCrt404Props = {
  code?: string;
  eyebrow?: string;
  messages?: string[];
  homeLabel?: string;
  homeHref?: string;
  onHome?: (event: { preventDefault: () => void }) => void;
  onDismiss?: () => void;
  onRetune?: (index: number) => void;
  phosphor?: string;
  channel?: number;
  brand?: string;
  hint?: string;
  dismissLabel?: string;
  sound?: boolean;
  height?: string;
  className?: string;
  style?: React.CSSProperties;
};

export default function PhosphorCrt404({
  code = '404',
  eyebrow = 'SIGNAL LOST',
  messages = DEFAULT_MESSAGES,
  homeLabel = 'TAKE ME HOME',
  homeHref = '/',
  onHome,
  onDismiss,
  onRetune,
  phosphor = '#3b82f6',
  channel = 4,
  brand = 'ZAIN TELEMETRY',
  hint = 'Click the screen to change the channel',
  dismissLabel = 'Dismiss',
  sound = true,
  height = '100svh',
  className = '',
  style,
}: PhosphorCrt404Props) {
  const screenRef = React.useRef<HTMLElement | null>(null);
  const fitRef = React.useRef<HTMLDivElement | null>(null);
  const dotRef = React.useRef<HTMLCanvasElement | null>(null);
  const lowRef = React.useRef<HTMLCanvasElement | null>(null);

  const [msgIndex, setMsgIndex] = React.useState(0);
  const [ch, setCh] = React.useState(channel);
  const [power, setPower] = React.useState(true);
  const [busy, setBusy] = React.useState(0);
  const [dims, setDims] = React.useState([COLS, ROWS]);
  const [cols, rows] = dims;

  const cleanCode = normalizeText(code, 5).replace(/ /g, '') || '404';
  const cleanEyebrow = normalizeText(eyebrow, 24);
  const cleanLabel = normalizeText(homeLabel, 18) || 'HOME';
  const list = (messages && messages.length ? messages : DEFAULT_MESSAGES).map((m) =>
    normalizeText(m, messageChars(cols))
  );
  const layout = React.useMemo(() => layoutScene(cleanLabel, cols, rows), [cleanLabel, cols, rows]);
  const ramp = React.useMemo(() => toneRamp(phosphor), [phosphor]);
  const titleId = React.useId();

  const live = React.useRef({
    code: cleanCode,
    eyebrow: cleanEyebrow,
    list,
    layout,
    ramp,
    sound,
    msg: 0,
    ch: channel,
    power: true,
    onRetune,
  });
  live.current = { ...live.current, code: cleanCode, eyebrow: cleanEyebrow, list, layout, ramp, sound, onRetune };

  const st = React.useRef({
    hover: 0,
    hoverTarget: 0,
    px: 0,
    py: 0,
    tpx: 0,
    tpy: 0,
    retuneAt: -1,
    swapped: true,
    bootAt: 0,
    osdUntil: 0,
    offAt: -1,
    reduced: false,
    start: 0,
  });

  const retune = React.useCallback(() => {
    const s = st.current;
    const l = live.current;
    if (!l.power) return;
    const now = performance.now() / 1000;
    if (s.reduced) {
      l.msg = (l.msg + 1) % l.list.length;
      l.ch = l.ch + 1;
      setMsgIndex(l.msg);
      setCh(l.ch);
      s.osdUntil = now + OSD_SECONDS;
      l.onRetune?.(l.msg);
    } else {
      s.retuneAt = now;
      s.swapped = false;
    }
    setBusy((b) => b + 1);
    if (l.sound) playStatic('tune', 0.06);
  }, []);

  const togglePower = React.useCallback(() => {
    const s = st.current;
    const l = live.current;
    const now = performance.now() / 1000;
    l.power = !l.power;
    setPower(l.power);
    if (l.power) {
      s.bootAt = now;
      s.osdUntil = now + OSD_SECONDS;
      s.offAt = -1;
    } else s.offAt = now;
    if (l.sound) playStatic(l.power ? 'on' : 'off', 0.07);
  }, []);

  React.useEffect(() => {
    const screen = screenRef.current;
    const fit = fitRef.current;
    const dot = dotRef.current;
    const low = lowRef.current;
    if (!screen || !fit || !dot || !low) return;
    const dctx = dot.getContext('2d');
    const lctx = low.getContext('2d');
    if (!dctx || !lctx) return;

    const s = st.current;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    s.reduced = mq.matches;
    const onMotion = () => {
      s.reduced = mq.matches;
    };
    mq.addEventListener('change', onMotion);

    let gw = 0;
    let gh = 0;
    let image = lctx.createImageData(1, 1);
    let scene = new Uint8Array(0);
    let out = new Uint8Array(0);
    let trail = new Float32Array(0);

    const mask = document.createElement('canvas');
    const mctx = mask.getContext('2d');

    const resize = () => {
      const r = screen.getBoundingClientRect();
      if (r.width < 4 || r.height < 4 || !mctx) return;
      const [c, h] = gridSize(r.width, r.height);
      if (c !== gw || h !== gh) {
        gw = c;
        gh = h;
        low.width = gw;
        low.height = gh;
        image = lctx.createImageData(gw, gh);
        scene = new Uint8Array(gw * gh);
        out = new Uint8Array(gw * gh);
        trail = new Float32Array(gw * gh);
        setDims([gw, gh]);
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const scale = Math.max(r.width / gw, r.height / gh) * 1.01;
      fit.style.width = `${gw * scale}px`;
      fit.style.height = `${gh * scale}px`;
      dot.width = mask.width = Math.max(gw, Math.round(gw * scale * dpr));
      dot.height = mask.height = Math.max(gh, Math.round(gh * scale * dpr));
      const cw = dot.width / gw;
      const chh = dot.height / gh;
      mctx.clearRect(0, 0, mask.width, mask.height);
      mctx.fillStyle = '#fff';
      if (cw >= 3) {
        const rad = Math.min(cw, chh) * 0.45;
        mctx.beginPath();
        for (let y = 0; y < gh; y++) {
          for (let x = 0; x < gw; x++) {
            const cx = (x + 0.5) * cw;
            const cy = (y + 0.5) * chh;
            mctx.moveTo(cx + rad, cy);
            mctx.arc(cx, cy, rad, 0, Math.PI * 2);
          }
        }
        mctx.fill();
      } else {
        for (let y = 0; y < gh; y++) {
          for (let x = 0; x < gw; x++) mctx.fillRect(x * cw, y * chh, cw * 0.7, chh * 0.7);
        }
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(screen);

    let visible = true;
    const io = new IntersectionObserver((e) => {
      visible = e[0]?.isIntersecting ?? true;
    });
    io.observe(screen);

    const onMove = (e: PointerEvent) => {
      const fr = fit.getBoundingClientRect();
      if (!live.current.power || fr.width < 1 || fr.height < 1) return;
      const gx = ((e.clientX - fr.left) / fr.width) * gw;
      const gy = ((e.clientY - fr.top) / fr.height) * gh;
      const R = 6;
      for (let y = Math.floor(gy - R); y <= gy + R; y++) {
        for (let x = Math.floor(gx - R); x <= gx + R; x++) {
          if (x < 0 || y < 0 || x >= gw || y >= gh) continue;
          const v = 1 - Math.hypot(x - gx, y - gy) / R;
          const i = y * gw + x;
          if (v > trail[i]) trail[i] = v;
        }
      }
      const rr = screen.getBoundingClientRect();
      s.tpx = Math.max(-1, Math.min(1, ((e.clientX - rr.left) / rr.width) * 2 - 1));
      s.tpy = Math.max(-1, Math.min(1, ((e.clientY - rr.top) / rr.height) * 2 - 1));
    };

    const onLeave = () => {
      s.tpx = 0;
      s.tpy = 0;
    };

    screen.addEventListener('pointermove', onMove);
    screen.addEventListener('pointerleave', onLeave);

    s.start = performance.now() / 1000;
    s.bootAt = s.start;
    s.osdUntil = s.start + OSD_SECONDS;
    let raf = 0;
    let last = 0;
    let frameNo = 0;

    const frame = (ms: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden || ms - last < 1000 / 30 - 2) return;
      const l = live.current;
      if (l.layout.cols !== gw || l.layout.rows !== gh) return;
      last = ms;
      frameNo++;
      const now = ms / 1000;
      if (!l.power && s.offAt > 0 && now - s.offAt > 0.7) return;
      const reduced = s.reduced;
      const t = reduced ? 1.3 : now - s.start;

      s.hover += (s.hoverTarget - s.hover) * (reduced ? 1 : 0.28);
      s.px += ((reduced ? 0 : s.tpx) - s.px) * 0.12;
      s.py += ((reduced ? 0 : s.tpy) - s.py) * 0.12;

      let strength = 0;
      if (s.retuneAt > 0) {
        const e = (now - s.retuneAt) / RETUNE_SECONDS;
        strength = staticEnvelope(e);
        if (!s.swapped && e >= 0.3) {
          s.swapped = true;
          l.msg = (l.msg + 1) % l.list.length;
          l.ch = l.ch + 1;
          s.osdUntil = now + OSD_SECONDS;
          setMsgIndex(l.msg);
          setCh(l.ch);
          l.onRetune?.(l.msg);
        }
        if (e >= 1) s.retuneAt = -1;
      }
      if (!reduced) {
        const b = (now - s.bootAt) / BOOT_SECONDS;
        if (b < 1) strength = Math.max(strength, (1 - b) * (1 - b) * 0.65);
      }

      const osdLeft = s.osdUntil - now;
      const osd =
        osdLeft > 0 && (osdLeft > 0.6 || reduced || (osdLeft * 4) % 1 > 0.35) ? osdLabel(l.ch) : '';

      composeScene(
        scene,
        {
          t,
          code: l.code,
          eyebrow: l.eyebrow,
          message: l.list[l.msg % l.list.length] || '',
          label: l.layout.label.text,
          hover: s.hover,
          px: s.px,
          py: s.py,
          osd,
        },
        l.layout
      );
      applySignal(scene, out, reduced ? 0 : strength, t, frameNo * 7919 + 1, gw, gh);

      const shimmer = reduced ? null : mulberry32(frameNo);
      for (let i = 0; i < out.length; i++) {
        const v = trail[i];
        if (v > 0.01) {
          if (v > 0.7 && out[i] < 2) out[i] = 2;
          else if (v > 0.2 && out[i] < 4) out[i]++;
          trail[i] = v * 0.86;
        } else if (v) trail[i] = 0;
        if (shimmer && out[i] && out[i] < 4 && shimmer() < 0.003) out[i]++;
      }

      const tones = l.ramp.tones;
      const d = image.data;
      for (let i = 0, j = 0; i < out.length; i++, j += 4) {
        const c = tones[out[i]];
        d[j] = c[0];
        d[j + 1] = c[1];
        d[j + 2] = c[2];
        d[j + 3] = 255;
      }
      lctx.putImageData(image, 0, 0);

      dctx.globalCompositeOperation = 'copy';
      dctx.imageSmoothingEnabled = false;
      dctx.drawImage(low, 0, 0, dot.width, dot.height);
      dctx.globalCompositeOperation = 'destination-in';
      dctx.drawImage(mask, 0, 0);
      dctx.globalCompositeOperation = 'source-over';
    };

    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      mq.removeEventListener('change', onMotion);
      screen.removeEventListener('pointermove', onMove);
      screen.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  const hit = layout.hit;
  const ink = hexToRgb(phosphor);
  const glow = rgb(ink);
  const message = list[msgIndex % list.length] || '';
  const pillStyle: React.CSSProperties = {
    color: rgb(ink, 0.92),
    background: 'rgba(13, 14, 18, 0.62)',
    boxShadow: `inset 0 1px 0 rgba(255,255,255,0.12), 0 0 0 1px ${rgb(ink, 0.34)}, 0 8px 20px rgba(0,0,0,0.48)`,
  };

  return (
    <section
      ref={screenRef}
      data-testid="phosphor-crt-404"
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('a, button')) return;
        retune();
      }}
      className={`p4c-root relative w-full cursor-pointer overflow-hidden ${className}`}
      style={{
        height,
        background: rgb(ramp.glass),
        isolation: 'isolate',
        ['--p4c-glow' as string]: glow,
        ...style,
      }}
      aria-labelledby={titleId}
    >
      <style>{CSS}</style>
      <h1 id={titleId} className="sr-only">
        {`Error ${cleanCode} — ${(cleanEyebrow || 'signal lost').toLowerCase()}`}
      </h1>
      <p className="sr-only" aria-live="polite">
        {power ? `${osdLabel(ch)}: ${message.toLowerCase()}` : 'Screen off'}
      </p>

      {/* Dot-Matrix Phosphor Screen */}
      <div className="p4c-pic absolute inset-0 flex items-center justify-center" data-power={power ? 'on' : 'off'}>
        <div className="p4c-flicker relative shrink-0" ref={fitRef}>
          <canvas
            ref={dotRef}
            aria-hidden
            className="absolute left-0 top-0 block"
            style={{ width: '100%', height: '100%', maxWidth: 'none' }}
          />
          <canvas
            ref={lowRef}
            aria-hidden
            className="pointer-events-none absolute left-0 top-0 block"
            style={{
              width: '100%',
              height: '100%',
              maxWidth: 'none',
              filter: 'blur(5px) saturate(1.25) contrast(1.32)',
              mixBlendMode: 'screen',
              opacity: 0.62,
            }}
          />
          <a
            href={homeHref}
            data-testid="crt-home-link"
            onClick={(e) => onHome?.(e)}
            onPointerEnter={() => {
              st.current.hoverTarget = 1;
            }}
            onPointerLeave={() => {
              st.current.hoverTarget = 0;
            }}
            onFocus={() => {
              st.current.hoverTarget = 1;
            }}
            onBlur={() => {
              st.current.hoverTarget = 0;
            }}
            className="p4c-link absolute block rounded-md"
            style={{
              left: `${(hit.x / cols) * 100}%`,
              top: `${(hit.y / rows) * 100}%`,
              width: `${(hit.w / cols) * 100}%`,
              height: `${(hit.h / rows) * 100}%`,
            }}
          >
            <span className="sr-only">{homeLabel}</span>
          </a>
        </div>
      </div>

      {/* Beam collapse afterglow */}
      <div
        aria-hidden
        className="p4c-dot pointer-events-none absolute left-1/2 top-1/2 -ml-[1.5vmin] -mt-[1.5vmin] h-[3vmin] w-[3vmin] rounded-full"
        data-power={power ? 'on' : 'off'}
        style={{ background: `radial-gradient(closest-side, #fff, ${glow} 40%, transparent)` }}
      />

      {/* Refresh band, glass vignette, subtle reflection */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="p4c-roll absolute inset-x-0 top-0 h-[22%] motion-reduce:hidden"
          style={{
            background: `linear-gradient(180deg, transparent, ${rgb(ink, power ? 0.05 : 0)}, transparent)`,
          }}
        />
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(130% 125% at 50% 50%, transparent 52%, rgba(0,0,0,.4) 78%, rgba(0,0,0,.8) 100%)',
          boxShadow: 'inset 0 0 90px rgba(0,0,0,.68), inset 0 0 16px rgba(0,0,0,.82)',
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(165deg, rgba(255,255,255,.065) 0%, rgba(255,255,255,.018) 20%, transparent 36%), radial-gradient(55% 28% at 28% 4%, rgba(255,255,255,.045), transparent 70%)',
        }}
      />

      {/* Top-right hardware controls */}
      <div className="absolute right-0 top-0 z-10 flex flex-col items-end gap-2 p-4 sm:p-6">
        <div className="flex items-center gap-2.5">
          {brand ? (
            <span
              className="mr-1.5 hidden select-none font-mono text-[10px] font-semibold uppercase tracking-[0.3em] sm:inline"
              style={{ color: rgb(ink, 0.56) }}
            >
              {brand}
            </span>
          ) : null}

          <span
            key={busy}
            aria-hidden
            className="p4c-led mr-0.5 block h-[7px] w-[7px] rounded-full"
            data-busy={busy > 0 ? 'true' : 'false'}
            style={{
              background: power ? glow : '#2d2f36',
              boxShadow: power
                ? `0 0 8px ${glow}, 0 0 2px #fff inset`
                : 'inset 0 1px 1px rgba(0,0,0,.6)',
            }}
          />

          {onDismiss && (
            <button
              type="button"
              data-testid="crt-dismiss-btn"
              onClick={onDismiss}
              className="p4c-knob inline-flex h-8 select-none items-center justify-center rounded-full px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] backdrop-blur-md"
              style={pillStyle}
            >
              {dismissLabel}
            </button>
          )}

          <button
            type="button"
            data-testid="crt-power-btn"
            onClick={togglePower}
            aria-label={power ? 'Turn the screen off' : 'Turn the screen on'}
            aria-pressed={power}
            className="p4c-knob inline-flex h-8 w-8 select-none items-center justify-center rounded-full backdrop-blur-md"
            style={pillStyle}
          >
            <svg
              viewBox="0 0 16 16"
              width="14"
              height="14"
              aria-hidden
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <path d="M5 4.2a5 5 0 1 0 6 0" />
              <path d="M8 2.2v5.2" />
            </svg>
          </button>
        </div>

        {hint ? (
          <span
            className="pointer-events-none hidden select-none font-mono text-[10px] uppercase tracking-[0.22em] md:block"
            style={{ color: rgb(ink, 0.56) }}
          >
            {hint}
          </span>
        ) : null}
      </div>
    </section>
  );
}
