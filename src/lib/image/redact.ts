// Hide a rectangle of a picture by blurring, pixelating or covering it. Works on RGBA arrays, no DOM.
export interface Box { x: number; y: number; w: number; h: number }
export type Mode = 'blur' | 'pixel' | 'black';

const clampBox = (b: Box, W: number, H: number): Box => {
  const x = Math.max(0, Math.min(W, Math.round(b.x))), y = Math.max(0, Math.min(H, Math.round(b.y)));
  return { x, y, w: Math.max(0, Math.min(W - x, Math.round(b.w))), h: Math.max(0, Math.min(H - y, Math.round(b.h))) };
};

export function blackBox(d: Uint8ClampedArray, W: number, H: number, box: Box) {
  const b = clampBox(box, W, H);
  for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) { const i = (y * W + x) * 4; d[i] = 0; d[i + 1] = 0; d[i + 2] = 0; d[i + 3] = 255; }
}

/** Average colour of each block x block square, so the detail is gone. */
export function pixelate(d: Uint8ClampedArray, W: number, H: number, box: Box, block: number) {
  const b = clampBox(box, W, H); const s = Math.max(2, Math.round(block));
  for (let by = b.y; by < b.y + b.h; by += s) for (let bx = b.x; bx < b.x + b.w; bx += s) {
    const ex = Math.min(b.x + b.w, bx + s), ey = Math.min(b.y + b.h, by + s);
    let r = 0, g = 0, bl = 0, a = 0, n = 0;
    for (let y = by; y < ey; y++) for (let x = bx; x < ex; x++) { const i = (y * W + x) * 4; r += d[i]; g += d[i + 1]; bl += d[i + 2]; a += d[i + 3]; n++; }
    if (!n) continue; r /= n; g /= n; bl /= n; a /= n;
    for (let y = by; y < ey; y++) for (let x = bx; x < ex; x++) { const i = (y * W + x) * 4; d[i] = r; d[i + 1] = g; d[i + 2] = bl; d[i + 3] = a; }
  }
}

/** Three box-blur passes inside the box (a close match for a Gaussian blur). Edge pixels use the nearest pixel inside the box. */
export function blur(d: Uint8ClampedArray, W: number, H: number, box: Box, radius: number) {
  const b = clampBox(box, W, H); const r = Math.max(1, Math.round(radius));
  if (b.w < 2 || b.h < 2) return;
  const tmp = new Float32Array(b.w * b.h * 4), src = new Float32Array(b.w * b.h * 4);
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) for (let c = 0; c < 4; c++) src[(y * b.w + x) * 4 + c] = d[((b.y + y) * W + b.x + x) * 4 + c];
  const pass = (a: Float32Array, o: Float32Array, horiz: boolean) => {
    const len = horiz ? b.w : b.h, lines = horiz ? b.h : b.w, step = horiz ? 4 : b.w * 4;
    for (let l = 0; l < lines; l++) {
      const base = (horiz ? l * b.w : l) * 4;
      for (let c = 0; c < 4; c++) {
        let sum = 0;
        for (let i = -r; i <= r; i++) sum += a[base + Math.min(len - 1, Math.max(0, i)) * step + c];
        for (let i = 0; i < len; i++) {
          o[base + i * step + c] = sum / (2 * r + 1);
          sum += a[base + Math.min(len - 1, i + r + 1) * step + c] - a[base + Math.max(0, i - r) * step + c];
        }
      }
    }
  };
  let a = src, o = tmp;
  for (let k = 0; k < 3; k++) { pass(a, o, true); [a, o] = [o, a]; pass(a, o, false); [a, o] = [o, a]; }
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) for (let c = 0; c < 4; c++) d[((b.y + y) * W + b.x + x) * 4 + c] = a[(y * b.w + x) * 4 + c];
}

/** strength 1 to 100. Blur radius and pixel size grow with the box, so small and large boxes both end up unreadable at high strength. */
export function applyBox(d: Uint8ClampedArray, W: number, H: number, box: Box, mode: Mode, strength: number) {
  const m = Math.min(box.w, box.h), s = Math.max(1, Math.min(100, strength)) / 100;
  if (mode === 'black') blackBox(d, W, H, box);
  else if (mode === 'pixel') pixelate(d, W, H, box, 2 + s * 0.3 * m);
  else blur(d, W, H, box, 1 + s * 0.25 * m);
}
