// "3D photo" camera moves from one photo and its depth map (0 far .. 1 near, from Depth Anything on the device).
// Each output pixel looks back into the photo, shifted by the camera move times how near that pixel is, so near
// things move more than far things (parallax). Pure functions with no DOM; checked in tests/creator-depth.mjs.

export type Cam = { dx: number; dy: number; zoom: number };
export type Move = { label: string; at: (p: number) => Cam };

const ease = (p: number) => 0.5 - 0.5 * Math.cos(Math.PI * p);
/** Camera moves; p runs 0..1 over the clip. dx, dy are in fractions of the width the nearest point moves. */
export const MOVES: Record<string, Move> = {
  dolly: { label: 'Dolly in (move closer)', at: (p) => ({ dx: 0, dy: 0, zoom: 1 + 0.12 * ease(p) }) },
  swing: { label: 'Swing left to right', at: (p) => ({ dx: -1 + 2 * ease(p), dy: 0, zoom: 1.04 }) },
  circle: { label: 'Circle around', at: (p) => ({ dx: Math.cos(2 * Math.PI * p), dy: 0.6 * Math.sin(2 * Math.PI * p), zoom: 1.05 }) },
  rise: { label: 'Rise up', at: (p) => ({ dx: 0, dy: 1 - 2 * ease(p), zoom: 1.04 }) },
  zoomout: { label: 'Pull back (zoom out)', at: (p) => ({ dx: 0, dy: 0, zoom: 1.14 - 0.12 * ease(p) }) },
};

/** Smooth the depth map a little (box blur of radius r) so edges do not tear. */
export function smoothDepth(d: Float32Array, w: number, h: number, r: number): Float32Array {
  if (r < 1) return d.slice();
  const tmp = new Float32Array(d.length), out = new Float32Array(d.length);
  for (let y = 0; y < h; y++) { let s = 0; const row = y * w; for (let x = -r; x <= r; x++) s += d[row + Math.min(w - 1, Math.max(0, x))]; for (let x = 0; x < w; x++) { tmp[row + x] = s / (2 * r + 1); s += d[row + Math.min(w - 1, x + r + 1)] - d[row + Math.max(0, x - r)]; } }
  for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += tmp[Math.min(h - 1, Math.max(0, y)) * w + x]; for (let y = 0; y < h; y++) { out[y * w + x] = s / (2 * r + 1); s += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x]; } }
  return out;
}

/**
 * Draw one frame: `src` RGBA photo (sw x sh) and its depth (same size) into `dst` RGBA (dw x dh).
 * `amount` is how far the nearest point moves, as a fraction of the output width; `focus` (0..1) is the depth that
 * stays still. Dolly zoom scales near things more than far things.
 */
export function warp(src: Uint8ClampedArray, depth: Float32Array, sw: number, sh: number, dst: Uint8ClampedArray, dw: number, dh: number, cam: Cam, amount: number, focus = 0.5): void {
  const sx = sw / dw, sy = sh / dh, ax = cam.dx * amount * dw, ay = cam.dy * amount * dw;
  const cx = dw / 2, cy = dh / 2, zx = cam.zoom - 1;
  for (let y = 0; y < dh; y++) {
    for (let x = 0; x < dw; x++) {
      // First guess: depth where this pixel would come from with no shift; then one refinement step.
      let u = x, v = y;
      for (let it = 0; it < 2; it++) {
        const di = Math.min(sh - 1, Math.max(0, Math.round(v * sy))) * sw + Math.min(sw - 1, Math.max(0, Math.round(u * sx)));
        const k = depth[di] - focus, z = 1 + zx * (1 + k);
        u = cx + (x - cx) / z - ax * k; v = cy + (y - cy) / z - ay * k;
      }
      const px = Math.min(sw - 1, Math.max(0, u * sx)), py = Math.min(sh - 1, Math.max(0, v * sy));
      const x0 = px | 0, y0 = py | 0, x1 = Math.min(sw - 1, x0 + 1), y1 = Math.min(sh - 1, y0 + 1), fx = px - x0, fy = py - y0;
      const o = (y * dw + x) * 4, a = (y0 * sw + x0) * 4, b = (y0 * sw + x1) * 4, c = (y1 * sw + x0) * 4, e = (y1 * sw + x1) * 4;
      for (let ch = 0; ch < 3; ch++) dst[o + ch] = (src[a + ch] * (1 - fx) + src[b + ch] * fx) * (1 - fy) + (src[c + ch] * (1 - fx) + src[e + ch] * fx) * fy;
      dst[o + 3] = 255;
    }
  }
}
