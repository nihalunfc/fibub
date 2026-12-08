// Image to ASCII: pure maths on RGBA arrays (Uint8ClampedArray + width/height). No DOM.
// Every ramp runs from the DENSEST (darkest) character to the lightest.
export const RAMPS: Record<string, string> = {
  simple: '@%#*+=-:. ',
  detailed: '$@B%8&WM#*oahkbdpqwmZO0QLCJUYXzcvunxrjft/\\|()1{}[]?-_+~<>i!lI;:,"^`\'. ',
  blocks: '█▓▒░ ',
  binary: '10',
};
export const PRESET_LABELS: { id: string; label: string }[] = [
  { id: 'simple', label: 'Simple (10 characters)' },
  { id: 'detailed', label: 'Detailed (70 characters)' },
  { id: 'blocks', label: 'Blocks (█ ▓ ▒ ░)' },
  { id: 'binary', label: 'Binary (1 and 0)' },
  { id: 'custom', label: 'Custom (type your own)' },
];

/** The ramp for a preset id; "custom" uses the typed text (darkest first), falling back to simple. */
export function getRamp(preset: string, custom = ''): string[] {
  const s = preset === 'custom' ? custom : RAMPS[preset] ?? RAMPS.simple;
  const chars = [...s];
  return chars.length >= 2 ? chars : [...RAMPS.simple];
}

/** Columns x rows for a picture. Characters are taller than wide, so rows = h/w * cols * aspect (default 0.5). */
export function gridSize(w: number, h: number, cols: number, aspect = 0.5): { cols: number; rows: number } {
  const c = Math.max(1, Math.round(cols));
  return { cols: c, rows: Math.max(1, Math.round((h / w) * c * aspect)) };
}

/** Area-average an RGBA picture down (or up) to cols x rows. Transparent pixels count as white. */
export function resample(rgba: Uint8ClampedArray, w: number, h: number, cols: number, rows: number): Uint8ClampedArray {
  const out = new Uint8ClampedArray(cols * rows * 4);
  for (let r = 0; r < rows; r++) {
    const y0 = Math.floor((r * h) / rows), y1 = Math.max(y0 + 1, Math.floor(((r + 1) * h) / rows));
    for (let c = 0; c < cols; c++) {
      const x0 = Math.floor((c * w) / cols), x1 = Math.max(x0 + 1, Math.floor(((c + 1) * w) / cols));
      let R = 0, G = 0, B = 0, n = 0;
      for (let y = y0; y < y1 && y < h; y++) for (let x = x0; x < x1 && x < w; x++) {
        const i = (y * w + x) * 4, a = rgba[i + 3] / 255;
        R += rgba[i] * a + 255 * (1 - a); G += rgba[i + 1] * a + 255 * (1 - a); B += rgba[i + 2] * a + 255 * (1 - a); n++;
      }
      const o = (r * cols + c) * 4;
      n = n || 1;
      out[o] = Math.round(R / n); out[o + 1] = Math.round(G / n); out[o + 2] = Math.round(B / n); out[o + 3] = 255;
    }
  }
  return out;
}

/** Brightness 0..255 after contrast (-100..100) and optional invert. */
export function brightness(r: number, g: number, b: number, contrast = 0, invert = false): number {
  let l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const c = Math.max(-100, Math.min(100, contrast));
  const f = (259 * (c + 255)) / (255 * (259 - c));
  l = Math.max(0, Math.min(255, f * (l - 128) + 128));
  return invert ? 255 - l : l;
}

export type AsciiOpts = { cols: number; aspect: number; ramp: string[]; contrast: number; invert: boolean };
export type AsciiResult = { lines: string[]; text: string; cols: number; rows: number; colors: Uint8ClampedArray };

/** Convert a picture to text. Dark pixels get the first (densest) character, light ones the last. */
export function toAscii(rgba: Uint8ClampedArray, w: number, h: number, o: AsciiOpts): AsciiResult {
  const { cols, rows } = gridSize(w, h, o.cols, o.aspect);
  const px = resample(rgba, w, h, cols, rows);
  const n = o.ramp.length;
  const lines: string[] = [];
  for (let r = 0; r < rows; r++) {
    let line = '';
    for (let c = 0; c < cols; c++) {
      const i = (r * cols + c) * 4;
      const l = brightness(px[i], px[i + 1], px[i + 2], o.contrast, o.invert);
      line += o.ramp[Math.min(n - 1, Math.round((l / 255) * (n - 1)))];
    }
    lines.push(line);
  }
  return { lines, text: lines.join('\n'), cols, rows, colors: px };
}

const esc = (ch: string) => (ch === '&' ? '&amp;' : ch === '<' ? '&lt;' : ch === '>' ? '&gt;' : ch);

/** Coloured HTML: runs of characters with the same colour share one span. Characters are escaped. */
export function toColourHtml(res: AsciiResult): string {
  const rows: string[] = [];
  for (let r = 0; r < res.rows; r++) {
    let html = '', run = '', cur = '';
    const flush = () => { if (run) html += `<span style="color:${cur}">${run}</span>`; run = ''; };
    for (let c = 0; c < res.cols; c++) {
      const i = (r * res.cols + c) * 4;
      const col = '#' + [0, 1, 2].map((k) => res.colors[i + k].toString(16).padStart(2, '0')).join('');
      if (col !== cur) { flush(); cur = col; }
      run += esc(res.lines[r][c] ?? ' ');
    }
    flush(); rows.push(html);
  }
  return rows.join('\n');
}
