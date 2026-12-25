// #T1479 Drawing pad: pure logic (flood fill, colours, pressure, undo stack). No DOM.
export type RGBA = [number, number, number, number];

export function hexToRgba(hex: string, alpha = 255): RGBA {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return [0, 0, 0, alpha];
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, alpha];
}

// Scanline flood fill on RGBA pixel data, changed in place. Pixels within `tol` (0 to 255, per channel)
// of the colour under the start point are filled. Returns how many pixels changed.
export function floodFill(data: Uint8ClampedArray, w: number, h: number, sx: number, sy: number, fill: RGBA, tol = 0): number {
  sx = Math.floor(sx); sy = Math.floor(sy);
  if (sx < 0 || sy < 0 || sx >= w || sy >= h) return 0;
  const at = (x: number, y: number) => (y * w + x) * 4;
  const s = at(sx, sy);
  const t: RGBA = [data[s], data[s + 1], data[s + 2], data[s + 3]];
  if (t[0] === fill[0] && t[1] === fill[1] && t[2] === fill[2] && t[3] === fill[3]) return 0;
  const seen = new Uint8Array(w * h);
  const match = (x: number, y: number) => {
    const i = at(x, y);
    return Math.abs(data[i] - t[0]) <= tol && Math.abs(data[i + 1] - t[1]) <= tol && Math.abs(data[i + 2] - t[2]) <= tol && Math.abs(data[i + 3] - t[3]) <= tol;
  };
  const stack: number[] = [sx, sy];
  let count = 0;
  while (stack.length) {
    const y = stack.pop()!, x0 = stack.pop()!;
    if (seen[y * w + x0] || !match(x0, y)) continue;
    let x1 = x0, x2 = x0;
    while (x1 > 0 && !seen[y * w + x1 - 1] && match(x1 - 1, y)) x1--;
    while (x2 < w - 1 && !seen[y * w + x2 + 1] && match(x2 + 1, y)) x2++;
    for (let x = x1; x <= x2; x++) {
      seen[y * w + x] = 1;
      const i = at(x, y);
      data[i] = fill[0]; data[i + 1] = fill[1]; data[i + 2] = fill[2]; data[i + 3] = fill[3];
      count++;
    }
    for (const ny of [y - 1, y + 1]) {
      if (ny < 0 || ny >= h) continue;
      let inRun = false;
      for (let x = x1; x <= x2; x++) {
        const ok = !seen[ny * w + x] && match(x, ny);
        if (ok && !inRun) { stack.push(x, ny); inRun = true; } else if (!ok) inRun = false;
      }
    }
  }
  return count;
}

// Brush width for a pen: light pressure gives a thin line, full pressure the full size.
// Mouse and finger have no real pressure, so they always draw at the full size.
export function brushWidth(size: number, pressure: number, pointerType: string, usePressure: boolean): number {
  if (!usePressure || pointerType !== 'pen' || !(pressure > 0)) return size;
  return Math.max(0.5, size * (0.15 + 0.85 * Math.min(1, pressure)));
}

// Keep at most `limit` items, dropping the oldest.
export function pushLimited<T>(stack: T[], item: T, limit: number): T[] {
  const r = [...stack, item];
  return r.length > limit ? r.slice(r.length - limit) : r;
}
// How many snapshots fit in about 80 MB for a canvas of this size.
export function snapshotLimit(w: number, h: number): number {
  return Math.max(5, Math.min(40, Math.floor(80e6 / Math.max(1, w * h * 4))));
}
// Size to draw an opened image at: shrink to fit `max` on the long side, never enlarge.
export function fitSize(w: number, h: number, max: number): [number, number] {
  const k = Math.min(1, max / Math.max(w, h));
  return [Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))];
}
