// Device mockups: generic device shapes (no brand logos or trade dress) and the perspective tilt. Plain TypeScript, no DOM.
export type Device = { id: string; name: string; w: number; h: number; screen: { x: number; y: number; w: number; h: number }; body: number; radius: number; screenRadius: number; kind: 'phone' | 'tablet' | 'laptop' | 'monitor' | 'poster'; note: string };
// All numbers are in "design units"; a device is drawn at w x h and scaled to the picture.
export const DEVICES: Device[] = [
  { id: 'phone', name: 'Phone', kind: 'phone', w: 460, h: 960, screen: { x: 24, y: 24, w: 412, h: 912 }, body: 0, radius: 70, screenRadius: 50, note: 'tall phone, 9:19.8 screen' },
  { id: 'tablet', name: 'Tablet', kind: 'tablet', w: 860, h: 1160, screen: { x: 44, y: 44, w: 772, h: 1072 }, body: 0, radius: 56, screenRadius: 24, note: 'portrait tablet, about 3:4' },
  { id: 'laptop', name: 'Laptop', kind: 'laptop', w: 1500, h: 960, screen: { x: 100, y: 46, w: 1300, h: 812 }, body: 0, radius: 36, screenRadius: 10, note: 'laptop open, 16:10 screen' },
  { id: 'monitor', name: 'Monitor', kind: 'monitor', w: 1500, h: 1010, screen: { x: 40, y: 40, w: 1420, h: 800 }, body: 0, radius: 26, screenRadius: 6, note: 'desktop monitor on a stand, 16:9' },
  { id: 'poster', name: 'Poster', kind: 'poster', w: 800, h: 1100, screen: { x: 40, y: 40, w: 720, h: 1020 }, body: 0, radius: 6, screenRadius: 0, note: 'framed poster, 18:25' },
];

/** Where a screenshot of iw x ih lands inside the screen rectangle (cover = fills and crops, contain = whole picture). */
export function placeShot(iw: number, ih: number, sw: number, sh: number, mode: 'cover' | 'contain') {
  const s = mode === 'cover' ? Math.max(sw / iw, sh / ih) : Math.min(sw / iw, sh / ih);
  const w = iw * s, h = ih * s; return { x: (sw - w) / 2, y: (sh - h) / 2, w, h };
}

export type Mat3 = number[]; // row-major 3x3
export const mul = (a: Mat3, b: Mat3): Mat3 => { const o = new Array(9).fill(0); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) for (let k = 0; k < 3; k++) o[r * 3 + c] += a[r * 3 + k] * b[k * 3 + c]; return o; };
export const apply = (m: Mat3, x: number, y: number) => { const w = m[6] * x + m[7] * y + m[8]; return { x: (m[0] * x + m[1] * y + m[2]) / w, y: (m[3] * x + m[4] * y + m[5]) / w }; };
export function invert(m: Mat3): Mat3 {
  const [a, b, c, d, e, f, g, h, i] = m, A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g, det = a * A + b * B + c * C;
  if (Math.abs(det) < 1e-12) throw new Error('flat');
  return [A / det, -(b * i - c * h) / det, (b * f - c * e) / det, B / det, (a * i - c * g) / det, -(a * f - c * d) / det, C / det, -(a * h - b * g) / det, (a * e - b * d) / det];
}

/** Tilt a w x h picture: turn about the vertical axis (yaw) and horizontal axis (pitch), in degrees, seen from a camera at `dist` x the size away. Returns the 3x3 matrix mapping flat picture points to the tilted view (centre kept in place). */
export function tiltMatrix(w: number, h: number, yaw: number, pitch: number, dist = 2.2): Mat3 {
  const f = Math.max(w, h) * dist, ay = (yaw * Math.PI) / 180, ap = (pitch * Math.PI) / 180;
  const cy = Math.cos(ay), sy = Math.sin(ay), cp = Math.cos(ap), sp = Math.sin(ap);
  // point (x,y,0) relative to centre, rotated by yaw about y then pitch about x, then perspective with focal length f
  // X = x*cy ; Z1 = -x*sy ; Y = y*cp - Z1*sp ; Z = y*sp + Z1*cp ; screen = f*X/(f+Z)
  // As a homography on (x, y, 1): numerators X' = cy*x, Y' = cp*y + sy*sp*x, denominator = f + sp*y - sy*cp*x (all times f for scale)
  const m: Mat3 = [f * cy, 0, 0, f * sy * sp, f * cp, 0, -sy * cp, sp, f];
  const toC: Mat3 = [1, 0, -w / 2, 0, 1, -h / 2, 0, 0, 1];
  return mul(m, toC);
}

/** Bounding box of the tilted picture. */
export function tiltedBox(m: Mat3, w: number, h: number) {
  const pts = [[0, 0], [w, 0], [w, h], [0, h]].map(([x, y]) => apply(m, x, y)), xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
  return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys), pts };
}

/** Warp RGBA pixels with a matrix (flat -> tilted), bilinear, into a new picture of ow x oh where the tilted box starts at (ox, oy). */
export function warp(src: Uint8ClampedArray, sw: number, sh: number, m: Mat3, ox: number, oy: number, ow: number, oh: number): Uint8ClampedArray {
  const inv = invert(m), out = new Uint8ClampedArray(ow * oh * 4);
  for (let y = 0; y < oh; y++) for (let x = 0; x < ow; x++) {
    const p = apply(inv, x + ox, y + oy);
    if (!(p.x >= 0 && p.y >= 0 && p.x <= sw - 1 && p.y <= sh - 1)) continue;
    const x0 = Math.floor(p.x), y0 = Math.floor(p.y), x1 = Math.min(sw - 1, x0 + 1), y1 = Math.min(sh - 1, y0 + 1), ax = p.x - x0, ay = p.y - y0, o = (y * ow + x) * 4;
    // premultiplied interpolation so soft edges do not get dark fringes
    let r = 0, g = 0, b = 0, a = 0;
    for (const [xx, yy, wt] of [[x0, y0, (1 - ax) * (1 - ay)], [x1, y0, ax * (1 - ay)], [x0, y1, (1 - ax) * ay], [x1, y1, ax * ay]] as number[][]) {
      const i = (yy * sw + xx) * 4, al = src[i + 3] / 255 * wt; r += src[i] * al; g += src[i + 1] * al; b += src[i + 2] * al; a += al;
    }
    if (a > 0) { out[o] = r / a; out[o + 1] = g / a; out[o + 2] = b / a; out[o + 3] = a * 255; }
  }
  return out;
}
