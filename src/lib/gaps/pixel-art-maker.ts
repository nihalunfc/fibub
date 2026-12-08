// Pure logic for the pixel art maker (#T1492). A canvas is { n, px } with px a flat array of n*n colours ('' = transparent, else '#rrggbb').
export type Art = { n: number; px: string[] };
export const SIZES = [8, 16, 24, 32, 48, 64];
export const PALETTES: Record<string, string[]> = {
  'Basic 16': ['#000000', '#ffffff', '#880015', '#ed1c24', '#ff7f27', '#fff200', '#22b14c', '#00a2e8', '#3f48cc', '#a349a4', '#b97a57', '#ffaec9', '#c3c3c3', '#7f7f7f', '#b5e61d', '#99d9ea'],
  'Gameboy': ['#0f380f', '#306230', '#8bac0f', '#9bbc0f'],
  'Pastel': ['#ffd1dc', '#ffb347', '#fdfd96', '#b5ead7', '#aec6cf', '#cdb4db', '#ffffff', '#4a4a4a'],
  'Greys': ['#000000', '#222222', '#444444', '#666666', '#888888', '#aaaaaa', '#cccccc', '#ffffff'],
};

export function create(n: number): Art { return { n, px: Array(n * n).fill('') }; }
export function clone(a: Art): Art { return { n: a.n, px: a.px.slice() }; }
export function inside(a: Art, x: number, y: number): boolean { return x >= 0 && y >= 0 && x < a.n && y < a.n; }
export function get(a: Art, x: number, y: number): string { return inside(a, x, y) ? a.px[y * a.n + x] : ''; }

/** Cells a stroke at (x, y) touches with mirroring: 'x' mirrors left-right, 'y' top-bottom, 'xy' both. */
export function mirrorCells(n: number, x: number, y: number, mode: string): [number, number][] {
  const out: [number, number][] = [[x, y]];
  const mx = mode.includes('x'), my = mode.includes('y');
  if (mx) out.push([n - 1 - x, y]);
  if (my) out.push([x, n - 1 - y]);
  if (mx && my) out.push([n - 1 - x, n - 1 - y]);
  const seen = new Set<string>(); return out.filter(([a, b]) => { const k = a + ',' + b; if (seen.has(k)) return false; seen.add(k); return true; });
}

export function setPixel(a: Art, x: number, y: number, colour: string, mirror = ''): void {
  for (const [cx, cy] of mirrorCells(a.n, x, y, mirror)) if (inside(a, cx, cy)) a.px[cy * a.n + cx] = colour;
}

/** Paint bucket: fills the connected same-colour area (4 directions). Returns how many cells changed. */
export function fill(a: Art, x: number, y: number, colour: string): number {
  if (!inside(a, x, y)) return 0;
  const from = get(a, x, y); if (from === colour) return 0;
  const stack = [[x, y]]; let count = 0;
  while (stack.length) {
    const [cx, cy] = stack.pop()!;
    if (!inside(a, cx, cy) || a.px[cy * a.n + cx] !== from) continue;
    a.px[cy * a.n + cx] = colour; count++;
    stack.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]);
  }
  return count;
}

/** Undo and redo stacks of whole canvases (small, so copying is fine). */
export class History {
  past: Art[] = []; future: Art[] = []; limit = 100;
  push(a: Art): void { this.past.push(clone(a)); if (this.past.length > this.limit) this.past.shift(); this.future = []; }
  undo(cur: Art): Art | null { const p = this.past.pop(); if (!p) return null; this.future.push(clone(cur)); return p; }
  redo(cur: Art): Art | null { const f = this.future.pop(); if (!f) return null; this.past.push(clone(cur)); return f; }
}

const hex = (v: number) => Math.round(v).toString(16).padStart(2, '0');
export function rgbToHex(r: number, g: number, b: number): string { return '#' + hex(r) + hex(g) + hex(b); }
export function hexToRgb(h: string): [number, number, number] { const v = parseInt(h.slice(1), 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; }

/** Shrinks RGBA image data (w x h) onto an n x n grid by averaging each block. Mostly transparent blocks stay empty. */
export function pixelate(rgba: ArrayLike<number>, w: number, h: number, n: number): Art {
  const art = create(n);
  for (let gy = 0; gy < n; gy++) for (let gx = 0; gx < n; gx++) {
    const x0 = Math.floor((gx * w) / n), x1 = Math.max(x0 + 1, Math.floor(((gx + 1) * w) / n));
    const y0 = Math.floor((gy * h) / n), y1 = Math.max(y0 + 1, Math.floor(((gy + 1) * h) / n));
    let r = 0, g = 0, b = 0, aSum = 0, cnt = 0;
    for (let y = y0; y < y1 && y < h; y++) for (let x = x0; x < x1 && x < w; x++) {
      const i = (y * w + x) * 4, al = rgba[i + 3] / 255; r += rgba[i] * al; g += rgba[i + 1] * al; b += rgba[i + 2] * al; aSum += al; cnt++;
    }
    art.px[gy * n + gx] = cnt && aSum / cnt >= 0.5 ? rgbToHex(r / aSum, g / aSum, b / aSum) : '';
  }
  return art;
}

/** Nearest colour in the palette (plain distance in RGB). */
export function nearest(colour: string, palette: string[]): string {
  const [r, g, b] = hexToRgb(colour); let best = palette[0], bd = Infinity;
  for (const p of palette) { const [pr, pg, pb] = hexToRgb(p); const d = (pr - r) ** 2 + (pg - g) ** 2 + (pb - b) ** 2; if (d < bd) { bd = d; best = p; } }
  return best;
}
export function snapToPalette(a: Art, palette: string[]): Art { const o = clone(a); o.px = o.px.map((c) => (c ? nearest(c, palette) : '')); return o; }

/** RGBA bytes of the art scaled up `scale` times (transparent cells stay transparent unless `bg` is given). */
export function toRGBA(a: Art, scale: number, bg = ''): Uint8ClampedArray {
  const W = a.n * scale, out = new Uint8ClampedArray(W * W * 4);
  const b = bg ? hexToRgb(bg) : null;
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const c = a.px[Math.floor(y / scale) * a.n + Math.floor(x / scale)], i = (y * W + x) * 4;
    const rgb = c ? hexToRgb(c) : b; if (!rgb) continue;
    out[i] = rgb[0]; out[i + 1] = rgb[1]; out[i + 2] = rgb[2]; out[i + 3] = 255;
  }
  return out;
}

/** One CSS box-shadow value per painted cell, for a 1 px element scaled by `size` px per cell. */
export function toBoxShadow(a: Art, size = 10): string {
  const parts: string[] = [];
  for (let y = 0; y < a.n; y++) for (let x = 0; x < a.n; x++) { const c = a.px[y * a.n + x]; if (c) parts.push(`${x * size + size}px ${y * size + size}px 0 ${c}`); }
  return parts.length ? `box-shadow: ${parts.join(', ')};` : '';
}
