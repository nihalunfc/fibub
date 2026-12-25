// Pure placement maths for the photo watermark. No DOM.
export type Pos = 'tl' | 'tc' | 'tr' | 'ml' | 'mc' | 'mr' | 'bl' | 'bc' | 'br';
export const POSITIONS: Pos[] = ['tl', 'tc', 'tr', 'ml', 'mc', 'mr', 'bl', 'bc', 'br'];

// Top-left corner of a w x h mark placed at `pos` inside a W x H image, with a margin in pixels.
export function anchor(pos: Pos, W: number, H: number, w: number, h: number, margin: number): { x: number; y: number } {
  const hz = pos.endsWith('l') ? 'l' : pos.endsWith('r') ? 'r' : 'c';
  const vt = pos.startsWith('t') ? 't' : pos.startsWith('b') ? 'b' : 'm';
  const x = hz === 'l' ? margin : hz === 'r' ? W - w - margin : (W - w) / 2;
  const y = vt === 't' ? margin : vt === 'b' ? H - h - margin : (H - h) / 2;
  return { x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100 };
}

// Tile centres covering a W x H image when the whole tile layer is turned by `angle` degrees.
// Returns centres in the layer's own (unrotated) coordinates around the image centre.
export function tileCentres(W: number, H: number, w: number, h: number, gap: number, angle: number, cap = 4000): { x: number; y: number }[] {
  const diag = Math.hypot(W, H);
  const sx = Math.max(1, w + gap), sy = Math.max(1, h + gap);
  const nx = Math.ceil(diag / sx / 2) + 1, ny = Math.ceil(diag / sy / 2) + 1;
  const out: { x: number; y: number }[] = [];
  for (let j = -ny; j <= ny; j++) for (let i = -nx; i <= nx; i++) {
    const x = i * sx + (j % 2 ? sx / 2 : 0), y = j * sy;
    out.push({ x, y });
    if (out.length >= cap) return out;
  }
  void angle;
  return out;
}

export function safeName(name: string, used: Set<string>, ext: string): string {
  const base = name.replace(/\.[^.]+$/, '').replace(/[^\w.-]+/g, '_') || 'image';
  let n = `${base}-watermarked.${ext}`, k = 2;
  while (used.has(n)) n = `${base}-watermarked-${k++}.${ext}`;
  used.add(n); return n;
}
