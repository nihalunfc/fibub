// #T1332 Quaternion fractals: quaternion algebra, 3D slices of 4D Julia sets, the Mandelbulb, and ray marching.
// Pure maths, no DOM, so a Web Worker can import it.

export type Q = [number, number, number, number]; // [w, x, y, z] = w + x i + y j + z k

export const qmul = (a: Q, b: Q): Q => [
  a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
  a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
  a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
  a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0],
];
export const qadd = (a: Q, b: Q): Q => [a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3]];
export const qconj = (a: Q): Q => [a[0], -a[1], -a[2], -a[3]];
export const qnorm = (a: Q) => Math.hypot(a[0], a[1], a[2], a[3]);
export const qinv = (a: Q): Q => { const n2 = a[0] ** 2 + a[1] ** 2 + a[2] ** 2 + a[3] ** 2; return [a[0] / n2, -a[1] / n2, -a[2] / n2, -a[3] / n2]; };
export const qsq = (a: Q): Q => { const t = 2 * a[0]; return [a[0] * a[0] - a[1] * a[1] - a[2] * a[2] - a[3] * a[3], t * a[1], t * a[2], t * a[3]]; };
export const qeq = (a: Q, b: Q, tol = 1e-12) => a.every((x, i) => Math.abs(x - b[i]) < tol);
export function qstr(a: Q, digits = 4): string {
  const parts: string[] = [], names = ['', 'i', 'j', 'k'];
  a.forEach((x, k) => {
    const r = Number(x.toFixed(digits)); if (r === 0) return;
    const s = `${Math.abs(r)}${names[k]}`;
    parts.push(parts.length ? `${r < 0 ? '−' : '+'} ${s}` : `${r < 0 ? '−' : ''}${s}`);
  });
  return parts.join(' ') || '0';
}
/** Rotation of the 3D vector v by the unit quaternion u: u v u^-1. */
export function qrotate(u: Q, v: [number, number, number]): [number, number, number] {
  const r = qmul(qmul(u, [0, v[0], v[1], v[2]]), qinv(u)); return [r[1], r[2], r[3]];
}

// ---------- Julia sets of q -> q^2 + c ----------
export type JuliaOpts = { c: Q; slice: number; maxIter: number; bail?: number };
/**
 * Escape-time distance estimate for the quaternion Julia set of q -> q^2 + c at the point p = (px, py, pz) of the
 * slice whose fourth coordinate is `slice` (the real part is the fixed one: q = slice + px i + py j + pz k).
 * Returns the estimate and the iteration count; the estimate is 0.5 |q| ln|q| / |q'| after escape (Hubbard-Douady), 0 inside.
 */
export function juliaDE(px: number, py: number, pz: number, o: JuliaOpts): { d: number; it: number } {
  let w = o.slice, x = px, y = py, z = pz;
  let dw = 1, dx = 0, dy = 0, dz = 0; // derivative q' with q'_0 = 1
  const cw = o.c[0], cx = o.c[1], cy = o.c[2], cz = o.c[3], bail2 = (o.bail ?? 16) ** 2;
  let it = 0, n2 = w * w + x * x + y * y + z * z;
  while (it < o.maxIter) {
    // q' <- 2 q q'
    const nw = 2 * (w * dw - x * dx - y * dy - z * dz);
    const nx = 2 * (w * dx + x * dw + y * dz - z * dy);
    const ny = 2 * (w * dy - x * dz + y * dw + z * dx);
    const nz = 2 * (w * dz + x * dy - y * dx + z * dw);
    dw = nw; dx = nx; dy = ny; dz = nz;
    // q <- q^2 + c
    const t = 2 * w;
    const qw = w * w - x * x - y * y - z * z + cw, qx = t * x + cx, qy = t * y + cy, qz = t * z + cz;
    w = qw; x = qx; y = qy; z = qz;
    n2 = w * w + x * x + y * y + z * z;
    it++;
    if (n2 > bail2) break;
  }
  if (n2 <= bail2) return { d: 0, it };
  const r = Math.sqrt(n2), dr = Math.hypot(dw, dx, dy, dz);
  return { d: (0.5 * r * Math.log(r)) / dr, it };
}
/** Plain escape test: does q stay bounded after maxIter steps? */
export function juliaBounded(q0: Q, c: Q, maxIter = 200): boolean {
  let q = q0;
  for (let i = 0; i < maxIter; i++) { q = qadd(qsq(q), c); if (qnorm(q) > 2 + qnorm(c)) return false; }
  return true;
}

// ---------- Mandelbulb ----------
/** The triplex power of White and Nylander: (x,y,z)^n = r^n (sin(n th) cos(n ph), sin(n th) sin(n ph), cos(n th)), th = arccos(z/r), ph = atan2(y,x). */
export function triplexPow(x: number, y: number, z: number, n: number): [number, number, number] {
  const r = Math.hypot(x, y, z); if (r === 0) return [0, 0, 0];
  const th = Math.acos(Math.max(-1, Math.min(1, z / r))), ph = Math.atan2(y, x), rn = Math.pow(r, n);
  return [rn * Math.sin(n * th) * Math.cos(n * ph), rn * Math.sin(n * th) * Math.sin(n * ph), rn * Math.cos(n * th)];
}
/** Mandelbulb distance estimate: 0.5 ln r r / dr, with dr -> n r^(n-1) dr + 1 (Hart, Quilez). */
export function bulbDE(px: number, py: number, pz: number, power: number, maxIter: number): { d: number; it: number } {
  let x = px, y = py, z = pz, dr = 1, r = 0, it = 0;
  for (; it < maxIter; it++) {
    r = Math.hypot(x, y, z);
    if (r > 2) break;
    const th = Math.acos(Math.max(-1, Math.min(1, z / r))), ph = Math.atan2(y, x), rn1 = Math.pow(r, power - 1);
    dr = rn1 * power * dr + 1;
    const rn = rn1 * r, st = Math.sin(power * th);
    x = rn * st * Math.cos(power * ph) + px; y = rn * st * Math.sin(power * ph) + py; z = rn * Math.cos(power * th) + pz;
  }
  if (it >= maxIter) return { d: 0, it };
  return { d: (0.5 * Math.log(r) * r) / dr, it };
}
/** Quaternion Mandelbrot slice: q -> q^2 + p with q_0 = 0 and p = (slice, px, py, pz). */
export function mandelbrotDE(px: number, py: number, pz: number, slice: number, maxIter: number): { d: number; it: number } {
  let w = 0, x = 0, y = 0, z = 0, dw = 0, dx = 0, dy = 0, dz = 0, it = 0, n2 = 0;
  for (; it < maxIter; it++) {
    // q' <- 2 q q' + 1
    const nw = 2 * (w * dw - x * dx - y * dy - z * dz) + 1;
    const nx = 2 * (w * dx + x * dw + y * dz - z * dy);
    const ny = 2 * (w * dy - x * dz + y * dw + z * dx);
    const nz = 2 * (w * dz + x * dy - y * dx + z * dw);
    dw = nw; dx = nx; dy = ny; dz = nz;
    const t = 2 * w;
    const qw = w * w - x * x - y * y - z * z + slice, qx = t * x + px, qy = t * y + py, qz = t * z + pz;
    w = qw; x = qx; y = qy; z = qz;
    n2 = w * w + x * x + y * y + z * z;
    if (n2 > 256) break;
  }
  if (n2 <= 256) return { d: 0, it };
  const r = Math.sqrt(n2); return { d: (0.5 * r * Math.log(r)) / Math.hypot(dw, dx, dy, dz), it };
}

// ---------- ray marching ----------
export type Kind = 'julia' | 'bulb' | 'mandel';
export type Scene = {
  kind: Kind; c: Q; slice: number; power: number; iter: number;
  yaw: number; pitch: number; zoom: number; cut: boolean;
};
export function distance(s: Scene, x: number, y: number, z: number): { d: number; it: number } {
  if (s.kind === 'julia') return juliaDE(x, y, z, { c: s.c, slice: s.slice, maxIter: s.iter });
  if (s.kind === 'mandel') return mandelbrotDE(x, y, z, s.slice, s.iter);
  return bulbDE(x, y, z, s.power, s.iter);
}


/** Render rows [y0, y1) of a w x h picture into rgba (Uint8ClampedArray of size w * (y1 - y0) * 4). Orthographic-ish perspective camera orbiting the origin. */
export function renderRows(s: Scene, w: number, h: number, y0: number, y1: number, dark: boolean, out: Uint8ClampedArray) {
  const cy = Math.cos(s.yaw), sy = Math.sin(s.yaw), cp = Math.cos(s.pitch), sp = Math.sin(s.pitch);
  const camD = 4.2, fov = 1.0 / s.zoom; // image plane half-width at distance 1
  const rot = (x: number, y: number, z: number): [number, number, number] => { // pitch about x then yaw about y
    const y1 = cp * y - sp * z, z1 = sp * y + cp * z;
    return [cy * x + sy * z1, y1, -sy * x + cy * z1];
  };
  const half = 0.5 * fov, eps0 = (2 * half * camD) / Math.max(w, h);
  const bg = dark ? [10, 10, 10] : [255, 255, 255];
  const L = (() => { const l = rot(-0.5, 0.8, 0.9); const n = Math.hypot(...l); return [l[0] / n, l[1] / n, l[2] / n]; })();
  const ro = rot(0, 0, camD);
  const nrm = [ro[0] / camD, ro[1] / camD, ro[2] / camD]; // plane through the centre facing the camera
  const cutDist = (x: number, y: number, z: number, d: number) => (s.cut ? Math.max(d, x * nrm[0] + y * nrm[1] + z * nrm[2]) : d); // slice away the near half to look inside
  const fixed = s.kind === 'julia' || s.kind === 'mandel';
  const reach = fixed ? 2.4 : 1.8;
  let o = 0;
  for (let j = y0; j < y1; j++) for (let i = 0; i < w; i++) {
    const u = ((i + 0.5) / w - 0.5) * 2 * half, v = -((j + 0.5) / h - 0.5) * 2 * half;
    const rd = rot(u, v, -1); const rl = Math.hypot(rd[0], rd[1], rd[2]); rd[0] /= rl; rd[1] /= rl; rd[2] /= rl;
    // start where the ray enters a bounding sphere
    const b = ro[0] * rd[0] + ro[1] * rd[1] + ro[2] * rd[2], cc = ro[0] ** 2 + ro[1] ** 2 + ro[2] ** 2 - reach * reach, disc = b * b - cc;
    let hit = false, t = 0, steps = 0, col: [number, number, number] = [bg[0], bg[1], bg[2]];
    if (disc > 0) {
      t = -b - Math.sqrt(disc); const tmax = -b + Math.sqrt(disc);
      for (; steps < 140 && t < tmax; steps++) {
        const px = ro[0] + rd[0] * t, py = ro[1] + rd[1] * t, pz = ro[2] + rd[2] * t;
        const r = distance(s, px, py, pz), d = cutDist(px, py, pz, r.d);
        const eps = eps0 * 0.5 * (t / camD);
        if (d < eps) { hit = true; break; }
        t += d * 0.9;
      }
      if (hit) {
        const px = ro[0] + rd[0] * t, py = ro[1] + rd[1] * t, pz = ro[2] + rd[2] * t, e = eps0 * (t / camD);
        const gx = cutDist(px + e, py, pz, distance(s, px + e, py, pz).d) - cutDist(px - e, py, pz, distance(s, px - e, py, pz).d);
        const gy = cutDist(px, py + e, pz, distance(s, px, py + e, pz).d) - cutDist(px, py - e, pz, distance(s, px, py - e, pz).d);
        const gz = cutDist(px, py, pz + e, distance(s, px, py, pz + e).d) - cutDist(px, py, pz - e, distance(s, px, py, pz - e).d);
        const gl = Math.hypot(gx, gy, gz) || 1, n = [gx / gl, gy / gl, gz / gl];
        const diff = Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]);
        const ao = 1 - Math.min(1, steps / 90);
        const lit = 0.25 + 0.75 * diff, shade = lit * (0.45 + 0.55 * ao);
        // colour by distance from the centre: a cool-to-warm map that survives colour blindness (blue to orange)
        const rr = Math.min(1, Math.hypot(px, py, pz) / 1.6);
        const stops = [[40, 110, 190], [235, 225, 200], [213, 94, 0]], f = rr * 2, k = Math.min(1, Math.floor(f)), m = f - k;
        const base = [0, 1, 2].map((c) => stops[k][c] + (stops[k + 1][c] - stops[k][c]) * m) as [number, number, number];
        col = [base[0] * shade, base[1] * shade, base[2] * shade];
      }
    }
    out[o++] = col[0]; out[o++] = col[1]; out[o++] = col[2]; out[o++] = 255;
  }
}

/** Escape-time picture of the flat 2D slice of the Julia set (q = a + b i, with j and k parts fixed to 0 and the real part `slice`...). Returns iteration counts. */
export function juliaPlane(c: Q, w0: number, z0: number, cx: number, cy: number, half: number, n: number, maxIter: number): Uint8Array {
  const out = new Uint8Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = cx + ((i + 0.5) / n - 0.5) * 2 * half, y = cy - ((j + 0.5) / n - 0.5) * 2 * half;
    let q: Q = [w0, x, y, z0], k = 0;
    for (; k < maxIter; k++) { q = qadd(qsq(q), c); if (q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3] > 16) break; }
    out[j * n + i] = k >= maxIter ? 0 : 1 + Math.floor((254 * k) / maxIter);
  }
  return out;
}
