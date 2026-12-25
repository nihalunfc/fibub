// Circle inversion, Apollonian gaskets (Descartes), Steiner chains, Pappus chains and Ford circles. Plain maths, no DOM.
export type P2 = [number, number];
export type Circle = { cx: number; cy: number; r: number };
/** A line n . x = d with |n| = 1. */
export type Line = { nx: number; ny: number; d: number };
export type Shape = ({ kind: 'circle' } & Circle) | ({ kind: 'line' } & Line);
const EPS = 1e-9;

/** Image of a point; null at the centre (it goes to infinity). */
export function invertPoint(p: P2, o: Circle): P2 | null {
  const dx = p[0] - o.cx, dy = p[1] - o.cy, s = dx * dx + dy * dy;
  if (s < 1e-24) return null;
  const k = (o.r * o.r) / s;
  return [o.cx + dx * k, o.cy + dy * k];
}
/** Image of a circle or a line in the circle o. A circle through the centre becomes a line and a line not through it becomes a circle through it. */
export function invertShape(s: Shape, o: Circle, tol = EPS): Shape {
  const R2 = o.r * o.r;
  if (s.kind === 'circle') {
    const dx = s.cx - o.cx, dy = s.cy - o.cy, dd = dx * dx + dy * dy, pw = dd - s.r * s.r;
    if (Math.abs(pw) < tol * Math.max(1, dd)) {
      const dist = Math.sqrt(dd), nx = dx / dist, ny = dy / dist;
      return { kind: 'line', nx, ny, d: nx * o.cx + ny * o.cy + R2 / (2 * s.r) };
    }
    return { kind: 'circle', cx: o.cx + (R2 * dx) / pw, cy: o.cy + (R2 * dy) / pw, r: (R2 * s.r) / Math.abs(pw) };
  }
  const h = s.d - (s.nx * o.cx + s.ny * o.cy);
  if (Math.abs(h) < tol) return { ...s };
  return { kind: 'circle', cx: o.cx + (R2 / (2 * h)) * s.nx, cy: o.cy + (R2 / (2 * h)) * s.ny, r: R2 / (2 * Math.abs(h)) };
}
/** Inversive distance of two circles: (d^2 - r1^2 - r2^2) / (2 r1 r2). It does not change under inversion. */
export function inversiveDistance(a: Circle, b: Circle): number {
  const d2 = (a.cx - b.cx) ** 2 + (a.cy - b.cy) ** 2;
  return (d2 - a.r * a.r - b.r * b.r) / (2 * a.r * b.r);
}
/** True when the two circles cross at a right angle. */
export const orthogonal = (a: Circle, b: Circle) => Math.abs(inversiveDistance(a, b)) < 1e-9;
export const dist = (a: P2, b: P2) => Math.hypot(a[0] - b[0], a[1] - b[1]);

// ---------- Descartes ----------
/** Descartes' circle theorem: k4 = k1 + k2 + k3 +- 2 sqrt(k1k2 + k2k3 + k3k1). null when the root is imaginary. */
export function descartes(k1: number, k2: number, k3: number): { disc: number; k4: [number, number] | null } {
  const disc = k1 * k2 + k2 * k3 + k3 * k1, s = k1 + k2 + k3;
  if (disc < -1e-12) return { disc, k4: null };
  const r = 2 * Math.sqrt(Math.max(0, disc));
  return { disc, k4: [s + r, s - r] };
}
export type KC = { k: number; x: number; y: number };
const cmul = (a: P2, b: P2): P2 => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
function csqrt(a: P2): P2 { const m = Math.hypot(a[0], a[1]); if (m === 0) return [0, 0]; const re = Math.sqrt((m + a[0]) / 2), im = Math.sqrt(Math.max(0, (m - a[0]) / 2)); return [re, a[1] < 0 ? -im : im]; }
/** Both circles tangent to three mutually tangent circles (complex Descartes theorem). Curvature is signed: negative for a circle that holds the others inside. */
export function fourthCircles(a: KC, b: KC, c: KC): KC[] {
  const za: P2 = [a.x, a.y], zb: P2 = [b.x, b.y], zc: P2 = [c.x, c.y];
  const sum: P2 = [a.k * a.x + b.k * b.x + c.k * c.x, a.k * a.y + b.k * b.y + c.k * c.y];
  const t1 = cmul(cmul(za, zb), [a.k * b.k, 0]), t2 = cmul(cmul(zb, zc), [b.k * c.k, 0]), t3 = cmul(cmul(za, zc), [a.k * c.k, 0]);
  const root = csqrt([t1[0] + t2[0] + t3[0], t1[1] + t2[1] + t3[1]]);
  const d = descartes(a.k, b.k, c.k); if (!d.k4) return [];
  const out: KC[] = [];
  for (const sg of [1, -1]) {
    const k4 = a.k + b.k + c.k + sg * 2 * Math.sqrt(Math.max(0, d.disc));
    if (Math.abs(k4) < 1e-12) continue;
    // the square root of a complex number has two signs and they are not tied to the sign of the real root: keep the centre that touches all three
    let best: KC | null = null, bestErr = Infinity;
    for (const s2 of [1, -1]) {
      const q: KC = { k: k4, x: (sum[0] + s2 * 2 * root[0]) / k4, y: (sum[1] + s2 * 2 * root[1]) / k4 };
      const err = [a, b, c].reduce((m, t) => { const dd = Math.hypot(q.x - t.x, q.y - t.y), ra = 1 / Math.abs(q.k), rb = 1 / Math.abs(t.k); return Math.max(m, Math.abs(dd - (q.k * t.k < 0 ? Math.abs(ra - rb) : ra + rb))); }, 0);
      if (err < bestErr) { bestErr = err; best = q; }
    }
    out.push(best!);
  }
  return out;
}
export const kcCircle = (c: KC): Circle => ({ cx: c.x, cy: c.y, r: 1 / Math.abs(c.k) });
export const tangent = (a: KC, b: KC, tol = 1e-8) => { const d = Math.hypot(a.x - b.x, a.y - b.y), ra = 1 / Math.abs(a.k), rb = 1 / Math.abs(b.k); return Math.abs(d - (a.k * b.k < 0 ? Math.abs(ra - rb) : ra + rb)) < tol * Math.max(1, ra, rb); };

/** The four circles at the root of an integer-style gasket: outer curvature k0 < 0 (centre at 0), then k1, k2 and k3 (the one that matches Descartes). */
export function gasketRoot(k0: number, k1: number, k2: number, k3: number): KC[] {
  const R = -1 / k0, r1 = 1 / k1, r2 = 1 / k2;
  const a: KC = { k: k0, x: 0, y: 0 }, b: KC = { k: k1, x: -(R - r1), y: 0 };
  // circle 2 touches the outer circle (distance R - r2 from 0) and circle 1 (distance r1 + r2)
  const d1 = R - r1, A = R - r2, B = r1 + r2;
  // place by the law of cosines about the origin: |p| = A, |p - c1| = B with c1 = (-d1, 0)
  const px = (B * B - A * A - d1 * d1) / (2 * d1), py = Math.sqrt(Math.max(0, A * A - px * px));
  const c: KC = { k: k2, x: px, y: py };
  const cands = fourthCircles(a, b, c);
  const want = k3;
  const best = cands.reduce((m, q) => (Math.abs(q.k - want) < Math.abs(m.k - want) ? q : m), cands[0]);
  return [a, b, c, best];
}
export const GASKET_ROOTS: [number, number, number, number][] = [[-1, 2, 2, 3], [-2, 3, 6, 7], [-3, 4, 12, 13], [-3, 5, 8, 8], [-4, 8, 9, 9], [-6, 10, 15, 19]];
/** Gasket circles by generation. Generation 0 is the root four. New circles k' = 2(k1+k2+k3) - k4, kz' = 2(sum kz) - kz4 (no square roots). */
export function gasket(root: KC[], depth: number, minR = 0): { circles: KC[]; gen: number[] } {
  const circles = root.slice(), gen = root.map(() => 0);
  type Q = [KC, KC, KC, KC];
  const walk = (q: Q, g: number, skip: number) => {
    if (g > depth) return;
    for (let i = 0; i < 4; i++) {
      if (i === skip) continue;
      const o = q.filter((_, j) => j !== i), kz = [0, 0];
      let k = 0; for (const c of o) { k += c.k; kz[0] += c.k * c.x; kz[1] += c.k * c.y; }
      const nk = 2 * k - q[i].k, nx = (2 * kz[0] - q[i].k * q[i].x) / nk, ny = (2 * kz[1] - q[i].k * q[i].y) / nk, nc: KC = { k: nk, x: nx, y: ny };
      if (1 / Math.abs(nk) < minR) continue;
      circles.push(nc); gen.push(g);
      const nq = q.slice() as Q; nq[i] = nc; walk(nq, g + 1, i);
    }
  };
  walk(root.slice() as Q, 1, -1);
  return { circles, gen };
}

// ---------- Steiner chains ----------
/** Inversive distance (as an angle delta) of an outer circle (radius R, centre 0) and an inner circle (radius r, centre at distance d): cosh(delta) = (R^2 + r^2 - d^2)/(2Rr). */
export const nestedDelta = (R: number, r: number, d: number) => { const c = (R * R + r * r - d * d) / (2 * R * r); return c < 1 ? 0 : Math.acosh(c); };
/** Angle step (in the concentric picture) of a chain between circles with inversive distance delta: theta = 2 asin(tanh(delta/2)). */
export const chainStep = (delta: number) => 2 * Math.asin(Math.tanh(delta / 2));
/** How many times n circles wind round: n theta / 2 pi. The chain closes when this is a whole number. */
export const chainWraps = (R: number, r: number, d: number, n: number) => (n * chainStep(nestedDelta(R, r, d))) / (2 * Math.PI);
/** Offset d that makes n circles close after t turns for circles of radii R and r; null when r is too big (then no offset works). */
export function closingOffset(R: number, r: number, n: number, t: number): number | null {
  const tau = Math.sin((Math.PI * t) / n), ch = (1 + tau * tau) / (1 - tau * tau), d2 = R * R + r * r - 2 * R * r * ch;
  if (d2 < -1e-12) return null; return Math.sqrt(Math.max(0, d2));
}
/** Ratio R/r of two concentric circles that close after t turns with n circles: (1 + sin(pi t/n)) / (1 - sin(pi t/n)). */
export const concentricRatio = (n: number, t = 1) => { const s = Math.sin((Math.PI * t) / n); return (1 + s) / (1 - s); };
/** The two limiting points of the circle pair (outer R at 0, inner r at (d,0)): points that are mirror images in both. */
export function limitPoints(R: number, r: number, d: number): [number, number] {
  const B = R * R + d * d - r * r, disc = Math.sqrt(Math.max(0, B * B - 4 * d * d * R * R));
  return [(B - disc) / (2 * d), (B + disc) / (2 * d)];
}
/** n circles, each touching the next and both given circles, started at angle phi. Returns the circles plus the leftover gap in turns (0 when the chain closes). */
export function steinerChain(R: number, r: number, d: number, n: number, phi = 0): { circles: Circle[]; wraps: number; gapTurns: number; closes: boolean } {
  const wraps = chainWraps(R, r, d, n), nearest = Math.round(wraps), gapTurns = wraps - nearest, closes = nearest >= 1 && Math.abs(gapTurns) < 1e-5;
  const circles: Circle[] = [];
  const build = (Rb: number, rs: number, ox: number, oy: number, inv: Circle | null) => {
    const rho = (Rb - rs) / 2, m = (Rb + rs) / 2, th = 2 * Math.asin(Math.min(1, rho / m));
    for (let j = 0; j < n; j++) {
      const a = phi + j * th, c: Shape = { kind: 'circle', cx: ox + m * Math.cos(a), cy: oy + m * Math.sin(a), r: rho };
      const s = inv ? invertShape(c, inv) : c; if (s.kind === 'circle') circles.push({ cx: s.cx, cy: s.cy, r: s.r });
    }
  };
  if (d < 1e-9) build(R, r, 0, 0, null);
  else {
    const L = limitPoints(R, r, d)[0], inv: Circle = { cx: L, cy: 0, r: 1 };
    const o = invertShape({ kind: 'circle', cx: 0, cy: 0, r: R }, inv), i = invertShape({ kind: 'circle', cx: d, cy: 0, r }, inv);
    if (o.kind === 'circle' && i.kind === 'circle') { const big = o.r > i.r ? o : i, small = o.r > i.r ? i : o; build(big.r, small.r, big.cx, big.cy, inv); }
  }
  return { circles, wraps, gapTurns, closes };
}

// ---------- Pappus chain ----------
/** Circle n of the Pappus chain in the arbelos on A = (0,0), B = (1,0), C = (r,0): between the big semicircle AB and the small one AC, starting from the circle on CB (n = 0). */
export function pappusCircle(r: number, n: number): Circle {
  const D = n * n * (1 - r) * (1 - r) + r;
  return { cx: (r * (1 + r)) / (2 * D), cy: (n * r * (1 - r)) / D, r: ((1 - r) * r) / (2 * D) };
}

// ---------- Ford circles ----------
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
/** Farey sequence of order N on [0,1] as [p, q] pairs. */
export function farey(N: number): [number, number][] {
  const out: [number, number][] = []; let a = 0, b = 1, c = 1, d = N; out.push([a, b]);
  while (c <= N) { const k = Math.floor((N + b) / d); [a, b, c, d] = [c, d, k * c - a, k * d - b]; out.push([a, b]); if (a === 1 && b === 1) break; }
  return out;
}
export const fordCircle = (p: number, q: number): Circle => ({ cx: p / q, cy: 1 / (2 * q * q), r: 1 / (2 * q * q) });
