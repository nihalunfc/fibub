// Shock tube: the 1D Euler equations of a perfect gas and the Burgers equation. Exact Riemann solver (Toro 2009, ch. 4),
// finite-volume schemes (Godunov with the exact solver, Rusanov, HLL, HLLC, Roe), MUSCL reconstruction with slope limiters
// and SSP-RK2 time stepping, and an exact Burgers solution from the Hopf-Lax formula. Plain TypeScript, no DOM.

export type Prim = { rho: number; u: number; p: number };
export type Scheme = 'godunov' | 'rusanov' | 'hll' | 'hllc' | 'roe';
export type Limiter = 'none' | 'minmod' | 'vanleer' | 'mc' | 'superbee';
export const SCHEMES: Record<Scheme, string> = { godunov: 'Godunov (exact Riemann solver)', rusanov: 'Rusanov (local Lax-Friedrichs)', hll: 'HLL', hllc: 'HLLC', roe: 'Roe (with entropy fix)' };
export const LIMITERS: Record<Limiter, string> = { none: 'none (first order)', minmod: 'minmod', vanleer: 'van Leer', mc: 'monotonised central (MC)', superbee: 'superbee' };

export const soundSpeed = (s: Prim, g: number) => Math.sqrt((g * s.p) / s.rho);

// ---------------------------------------------------------------- exact Riemann solver
export type Exact = {
  g: number; L: Prim; R: Prim; pStar: number; uStar: number; vacuum: boolean;
  rhoStarL: number; rhoStarR: number;
  /** left wave: shock or rarefaction, its speeds (head, tail for a fan) */
  left: { kind: 'shock' | 'rarefaction'; head: number; tail: number };
  right: { kind: 'shock' | 'rarefaction'; head: number; tail: number };
};

function fK(p: number, K: Prim, g: number): number {
  if (p > K.p) { const A = 2 / ((g + 1) * K.rho), B = ((g - 1) / (g + 1)) * K.p; return (p - K.p) * Math.sqrt(A / (p + B)); }
  const c = soundSpeed(K, g);
  return ((2 * c) / (g - 1)) * (Math.pow(p / K.p, (g - 1) / (2 * g)) - 1);
}

export function exactRiemann(L: Prim, R: Prim, g: number): Exact {
  const cL = soundSpeed(L, g), cR = soundSpeed(R, g);
  const vacuum = (2 * (cL + cR)) / (g - 1) <= R.u - L.u;
  if (vacuum) {
    return { g, L, R, pStar: 0, uStar: NaN, vacuum, rhoStarL: 0, rhoStarR: 0,
      left: { kind: 'rarefaction', head: L.u - cL, tail: L.u + (2 * cL) / (g - 1) }, right: { kind: 'rarefaction', head: R.u + cR, tail: R.u - (2 * cR) / (g - 1) } };
  }
  const F = (p: number) => fK(p, L, g) + fK(p, R, g) + (R.u - L.u);
  // F increases with p: bracket the root and bisect with Newton-free safeguarded secant (Brent-like via bisection on log p)
  let lo = Math.min(L.p, R.p) * 1e-12, hi = Math.max(L.p, R.p);
  if (F(lo) > 0) lo = 1e-300;
  while (F(hi) < 0) hi *= 2;
  for (let i = 0; i < 200; i++) { const mid = Math.sqrt(Math.max(lo, 1e-300) * hi) || (lo + hi) / 2; const m = F(mid) < 0 ? (lo = mid) : (hi = mid); void m; if (hi - lo <= 1e-14 * hi) break; }
  let pStar = 0.5 * (lo + hi);
  // polish with Newton steps (derivative by central difference is enough at this precision)
  for (let i = 0; i < 3; i++) { const h = pStar * 1e-6, d = (F(pStar + h) - F(pStar - h)) / (2 * h); if (d > 0) { const n = pStar - F(pStar) / d; if (n > 0 && Math.abs(F(n)) < Math.abs(F(pStar))) pStar = n; } }
  const uStar = 0.5 * (L.u + R.u) + 0.5 * (fK(pStar, R, g) - fK(pStar, L, g));
  const gm = (g - 1) / (g + 1);
  const side = (K: Prim, c: number, sign: 1 | -1) => {
    // sign = -1 for the left wave, +1 for the right wave
    const r = pStar / K.p;
    if (r > 1) {
      const S = K.u + sign * c * Math.sqrt(((g + 1) / (2 * g)) * r + (g - 1) / (2 * g));
      return { wave: { kind: 'shock' as const, head: S, tail: S }, rho: K.rho * ((r + gm) / (gm * r + 1)) };
    }
    const cs = c * Math.pow(r, (g - 1) / (2 * g));
    return { wave: { kind: 'rarefaction' as const, head: K.u + sign * c, tail: uStar + sign * cs }, rho: K.rho * Math.pow(r, 1 / g) };
  };
  const l = side(L, cL, -1), r = side(R, cR, 1);
  return { g, L, R, pStar, uStar, vacuum, rhoStarL: l.rho, rhoStarR: r.rho, left: l.wave, right: r.wave };
}

/** The exact solution at similarity coordinate xi = (x - x0) / t. */
export function sampleExact(s: Exact, xi: number): Prim {
  const { g, L, R } = s;
  const cL = soundSpeed(L, g), cR = soundSpeed(R, g);
  if (s.vacuum) {
    if (xi <= s.left.head) return L;
    if (xi < s.left.tail) { const u = (2 / (g + 1)) * (cL + ((g - 1) / 2) * L.u + xi), c = (2 / (g + 1)) * (cL + ((g - 1) / 2) * (L.u - xi)); return { rho: L.rho * Math.pow(c / cL, 2 / (g - 1)), u, p: L.p * Math.pow(c / cL, (2 * g) / (g - 1)) }; }
    if (xi <= s.right.tail) return { rho: 0, u: 0, p: 0 };
    if (xi < s.right.head) { const u = (2 / (g + 1)) * (-cR + ((g - 1) / 2) * R.u + xi), c = (2 / (g + 1)) * (cR - ((g - 1) / 2) * (R.u - xi)); return { rho: R.rho * Math.pow(c / cR, 2 / (g - 1)), u, p: R.p * Math.pow(c / cR, (2 * g) / (g - 1)) }; }
    return R;
  }
  if (xi <= s.uStar) {
    if (s.left.kind === 'shock') return xi <= s.left.head ? L : { rho: s.rhoStarL, u: s.uStar, p: s.pStar };
    if (xi <= s.left.head) return L;
    if (xi >= s.left.tail) return { rho: s.rhoStarL, u: s.uStar, p: s.pStar };
    const u = (2 / (g + 1)) * (cL + ((g - 1) / 2) * L.u + xi), c = (2 / (g + 1)) * (cL + ((g - 1) / 2) * (L.u - xi));
    return { rho: L.rho * Math.pow(c / cL, 2 / (g - 1)), u, p: L.p * Math.pow(c / cL, (2 * g) / (g - 1)) };
  }
  if (s.right.kind === 'shock') return xi >= s.right.head ? R : { rho: s.rhoStarR, u: s.uStar, p: s.pStar };
  if (xi >= s.right.head) return R;
  if (xi <= s.right.tail) return { rho: s.rhoStarR, u: s.uStar, p: s.pStar };
  const u = (2 / (g + 1)) * (-cR + ((g - 1) / 2) * R.u + xi), c = (2 / (g + 1)) * (cR - ((g - 1) / 2) * (R.u - xi));
  return { rho: R.rho * Math.pow(c / cR, 2 / (g - 1)), u, p: R.p * Math.pow(c / cR, (2 * g) / (g - 1)) };
}

export function exactProfile(s: Exact, x: number[], x0: number, t: number): Prim[] {
  return x.map((xx) => (t > 0 ? sampleExact(s, (xx - x0) / t) : xx < x0 ? s.L : s.R));
}

/** The fastest signal speeds to the left and right (to tell when waves reach the ends of the tube). */
export function waveExtent(s: Exact): [number, number] { return [Math.min(s.left.head, s.left.tail), Math.max(s.right.head, s.right.tail)]; }

// ---------------------------------------------------------------- finite-volume Euler solver
type Cons = [number, number, number];
const toCons = (w: Prim, g: number): Cons => [w.rho, w.rho * w.u, w.p / (g - 1) + 0.5 * w.rho * w.u * w.u];
const fluxP = (w: Prim, g: number): Cons => { const E = w.p / (g - 1) + 0.5 * w.rho * w.u * w.u; return [w.rho * w.u, w.rho * w.u * w.u + w.p, w.u * (E + w.p)]; };

function fluxNum(scheme: Scheme, a: Prim, b: Prim, g: number): Cons {
  const Fa = fluxP(a, g), Fb = fluxP(b, g), Ua = toCons(a, g), Ub = toCons(b, g);
  const ca = soundSpeed(a, g), cb = soundSpeed(b, g);
  if (scheme === 'godunov') {
    const s = exactRiemann(a, b, g); return fluxP(sampleExact(s, 0), g);
  }
  if (scheme === 'rusanov') {
    const sm = Math.max(Math.abs(a.u) + ca, Math.abs(b.u) + cb);
    return [0, 1, 2].map((k) => 0.5 * (Fa[k] + Fb[k]) - 0.5 * sm * (Ub[k] - Ua[k])) as Cons;
  }
  if (scheme === 'hll' || scheme === 'hllc') {
    // Toro's pressure-based wave speed estimates (primitive-variable Riemann solver)
    const rb = 0.5 * (a.rho + b.rho), cbar = 0.5 * (ca + cb);
    const pPvrs = Math.max(0, 0.5 * (a.p + b.p) - 0.5 * (b.u - a.u) * rb * cbar);
    const q = (p: number, K: Prim) => (p <= K.p ? 1 : Math.sqrt(1 + ((g + 1) / (2 * g)) * (p / K.p - 1)));
    const SL = a.u - ca * q(pPvrs, a), SR = b.u + cb * q(pPvrs, b);
    if (scheme === 'hll') {
      if (SL >= 0) return Fa; if (SR <= 0) return Fb;
      return [0, 1, 2].map((k) => (SR * Fa[k] - SL * Fb[k] + SL * SR * (Ub[k] - Ua[k])) / (SR - SL)) as Cons;
    }
    const SS = (b.p - a.p + a.rho * a.u * (SL - a.u) - b.rho * b.u * (SR - b.u)) / (a.rho * (SL - a.u) - b.rho * (SR - b.u));
    const star = (w: Prim, U: Cons, S: number): Cons => {
      const f = w.rho * ((S - w.u) / (S - SS));
      return [f, f * SS, f * (U[2] / w.rho + (SS - w.u) * (SS + w.p / (w.rho * (S - w.u))))];
    };
    if (SL >= 0) return Fa; if (SR <= 0) return Fb;
    if (SS >= 0) { const Us = star(a, Ua, SL); return [0, 1, 2].map((k) => Fa[k] + SL * (Us[k] - Ua[k])) as Cons; }
    const Us = star(b, Ub, SR); return [0, 1, 2].map((k) => Fb[k] + SR * (Us[k] - Ub[k])) as Cons;
  }
  // Roe with Harten's entropy fix
  const sa = Math.sqrt(a.rho), sb = Math.sqrt(b.rho), Ha = (Ua[2] + a.p) / a.rho, Hb = (Ub[2] + b.p) / b.rho;
  const u = (sa * a.u + sb * b.u) / (sa + sb), H = (sa * Ha + sb * Hb) / (sa + sb), c = Math.sqrt(Math.max(1e-300, (g - 1) * (H - 0.5 * u * u))), rho = sa * sb;
  const du = b.u - a.u, dp = b.p - a.p, drho = b.rho - a.rho;
  const al = [(dp - rho * c * du) / (2 * c * c), drho - dp / (c * c), (dp + rho * c * du) / (2 * c * c)];
  const lam = [u - c, u, u + c];
  const eps = 0.1 * c;
  const lamf = lam.map((l) => (Math.abs(l) >= eps ? Math.abs(l) : (l * l + eps * eps) / (2 * eps)));
  const r: Cons[] = [[1, u - c, H - u * c], [1, u, 0.5 * u * u], [1, u + c, H + u * c]];
  return [0, 1, 2].map((k) => 0.5 * (Fa[k] + Fb[k]) - 0.5 * (lamf[0] * al[0] * r[0][k] + lamf[1] * al[1] * r[1][k] + lamf[2] * al[2] * r[2][k])) as Cons;
}

const mm = (a: number, b: number) => (a * b <= 0 ? 0 : Math.abs(a) < Math.abs(b) ? a : b);
export function limitSlope(lim: Limiter, a: number, b: number): number {
  switch (lim) {
    case 'none': return 0;
    case 'minmod': return mm(a, b);
    case 'vanleer': return a * b > 0 ? (2 * a * b) / (a + b) : 0;
    case 'mc': { if (a * b <= 0) return 0; const s = Math.sign(a); return s * Math.min(2 * Math.abs(a), 2 * Math.abs(b), 0.5 * Math.abs(a + b)); }
    case 'superbee': { const s1 = mm(2 * a, b), s2 = mm(a, 2 * b); return Math.abs(s1) > Math.abs(s2) ? s1 : s2; }
  }
}

export type EulerSetup = {
  L: Prim; R: Prim; gamma: number; x0: number; xmin: number; xmax: number; tEnd: number; n: number; cfl: number;
  scheme: Scheme; limiter: Limiter; walls: boolean; maxSteps?: number;
};
export type EulerResult = { x: number[]; rho: number[]; u: number[]; p: number[]; e: number[]; t: number; steps: number; mass0: number; mass: number; energy0: number; energy: number; failed: string };

export function simulateEuler(S: EulerSetup): EulerResult {
  const { n, gamma: g } = S, dx = (S.xmax - S.xmin) / n;
  const x = Array.from({ length: n }, (_, i) => S.xmin + (i + 0.5) * dx);
  const U: Cons[] = x.map((xx) => toCons(xx < S.x0 ? S.L : S.R, g));
  const prim = (c: Cons): Prim => ({ rho: c[0], u: c[1] / c[0], p: (g - 1) * (c[2] - (0.5 * c[1] * c[1]) / c[0]) });
  const tot = () => { let m = 0, e = 0; for (const c of U) { m += c[0] * dx; e += c[2] * dx; } return [m, e]; };
  const [mass0, energy0] = tot();
  const order2 = S.limiter !== 'none';
  const rhs = (Uc: Cons[]): Cons[] | null => {
    const W = Uc.map(prim);
    for (const w of W) if (!(w.rho > 0) || !(w.p > 0) || !Number.isFinite(w.u)) return null;
    const ghost = (w: Prim): Prim => (S.walls ? { rho: w.rho, u: -w.u, p: w.p } : w);
    const ext = (i: number): Prim => (i < 0 ? ghost(W[0]) : i >= n ? ghost(W[n - 1]) : W[i]);
    const slope = (i: number): Prim => {
      if (!order2) return { rho: 0, u: 0, p: 0 };
      const a = ext(i - 1), b = ext(i), c = ext(i + 1);
      return { rho: limitSlope(S.limiter, b.rho - a.rho, c.rho - b.rho), u: limitSlope(S.limiter, b.u - a.u, c.u - b.u), p: limitSlope(S.limiter, b.p - a.p, c.p - b.p) };
    };
    const sl: Prim[] = []; for (let i = -1; i <= n; i++) sl.push(slope(i));
    const edge = (i: number, sgn: number): Prim => {
      const w = ext(i), s = sl[i + 1];
      const r = { rho: w.rho + 0.5 * sgn * s.rho, u: w.u + 0.5 * sgn * s.u, p: w.p + 0.5 * sgn * s.p };
      return r.rho > 0 && r.p > 0 ? r : w;
    };
    const F: Cons[] = [];
    const mir = (w: Prim): Prim => ({ rho: w.rho, u: -w.u, p: w.p });
    for (let i = 0; i <= n; i++) {
      let a = edge(i - 1, 1), b = edge(i, -1);
      if (S.walls && i === 0) a = mir(b);
      if (S.walls && i === n) b = mir(a);
      F.push(fluxNum(S.scheme, a, b, g));
    }
    return Uc.map((_, i) => [-(F[i + 1][0] - F[i][0]) / dx, -(F[i + 1][1] - F[i][1]) / dx, -(F[i + 1][2] - F[i][2]) / dx] as Cons);
  };
  let t = 0, steps = 0, failed = '';
  const maxSteps = S.maxSteps ?? 200000;
  while (t < S.tEnd * (1 - 1e-12) && steps < maxSteps) {
    let smax = 0; for (const c of U) { const w = prim(c); smax = Math.max(smax, Math.abs(w.u) + soundSpeed(w, g)); }
    if (!(smax > 0) || !Number.isFinite(smax)) { failed = 'The gas became unphysical (negative density or pressure). Try a smaller CFL number, a lower-order scheme or a limiter.'; break; }
    let dt = (S.cfl * dx) / smax; if (steps < 5) dt *= 0.2; if (t + dt > S.tEnd) dt = S.tEnd - t;
    const k1 = rhs(U); if (!k1) { failed = 'The gas became unphysical (negative density or pressure). Try a smaller CFL number, a lower-order scheme or a limiter.'; break; }
    if (order2) {
      const U1 = U.map((c, i) => [c[0] + dt * k1[i][0], c[1] + dt * k1[i][1], c[2] + dt * k1[i][2]] as Cons);
      const k2 = rhs(U1); if (!k2) { failed = 'The gas became unphysical (negative density or pressure). Try a smaller CFL number or a different limiter.'; break; }
      for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) U[i][k] = 0.5 * U[i][k] + 0.5 * (U1[i][k] + dt * k2[i][k]);
    } else for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) U[i][k] += dt * k1[i][k];
    t += dt; steps++;
  }
  if (!failed && t < S.tEnd * (1 - 1e-9)) failed = 'Stopped after too many steps; use fewer cells or a shorter time.';
  const [mass, energy] = tot();
  const W = U.map(prim);
  return { x, rho: W.map((w) => w.rho), u: W.map((w) => w.u), p: W.map((w) => w.p), e: W.map((w) => w.p / ((g - 1) * w.rho)), t, steps, mass0, mass, energy0, energy, failed };
}

/** Mean absolute error of a numerical profile against the exact one (the L1 norm per unit length). */
export function l1Error(num: number[], ex: number[]): number { let s = 0; for (let i = 0; i < num.length; i++) s += Math.abs(num[i] - ex[i]); return s / num.length; }

// ---------------------------------------------------------------- tube geometry check
export type TubeCheck = { exactValid: boolean; reason: string };
export function exactIsValid(s: Exact, S: { x0: number; xmin: number; xmax: number; tEnd: number; walls: boolean }): TubeCheck {
  const [vl, vr] = waveExtent(s);
  if (S.tEnd <= 0) return { exactValid: true, reason: '' };
  const reachL = S.x0 + vl * S.tEnd <= S.xmin, reachR = S.x0 + vr * S.tEnd >= S.xmax;
  if (S.walls && (reachL || reachR)) return { exactValid: false, reason: 'A wave has reached an end wall and been reflected, so the exact curve (which assumes an infinite tube) no longer applies.' };
  if (!S.walls && (reachL || reachR)) return { exactValid: true, reason: 'A wave has left through an open end; the exact curve still holds.' };
  return { exactValid: true, reason: '' };
}

// ---------------------------------------------------------------- presets
export type EulerPreset = { id: string; name: string; L: Prim; R: Prim; gamma: number; x0: number; tEnd: number; note: string };
export const EULER_PRESETS: EulerPreset[] = [
  { id: 'sod', name: 'Sod shock tube', L: { rho: 1, u: 0, p: 1 }, R: { rho: 0.125, u: 0, p: 0.1 }, gamma: 1.4, x0: 0.5, tEnd: 0.2, note: 'The classic: a left-moving rarefaction, a contact and a right-moving shock.' },
  { id: 'toro2', name: '123 problem (two rarefactions)', L: { rho: 1, u: -2, p: 0.4 }, R: { rho: 1, u: 2, p: 0.4 }, gamma: 1.4, x0: 0.5, tEnd: 0.15, note: 'Gas flies apart and leaves a near-vacuum in the middle: a hard test of positivity.' },
  { id: 'toro3', name: 'Blast, left half (strong shock)', L: { rho: 1, u: 0, p: 1000 }, R: { rho: 1, u: 0, p: 0.01 }, gamma: 1.4, x0: 0.5, tEnd: 0.012, note: 'Pressure ratio 100000: a very strong shock and a thin contact.' },
  { id: 'toro4', name: 'Colliding shocks', L: { rho: 5.99924, u: 19.5975, p: 460.894 }, R: { rho: 5.99242, u: -6.19633, p: 46.0950 }, gamma: 1.4, x0: 0.4, tEnd: 0.035, note: 'Two streams collide: two shocks and a contact, a stiff test for the smearing of the contact.' },
  { id: 'toro5', name: 'Stationary contact', L: { rho: 1, u: -19.59745, p: 1000 }, R: { rho: 1, u: -19.59745, p: 0.01 }, gamma: 1.4, x0: 0.8, tEnd: 0.012, note: 'A contact that should stay put: a test for diffusion of contacts.' },
  { id: 'lax', name: 'Lax problem', L: { rho: 0.445, u: 0.698, p: 3.528 }, R: { rho: 0.5, u: 0, p: 0.571 }, gamma: 1.4, x0: 0.5, tEnd: 0.14, note: 'A stronger relative of the Sod tube with a moving left state.' },
  { id: 'mach', name: 'Mach 3 shock in still air', L: { rho: 3.857, u: 2.629, p: 10.333 }, R: { rho: 1, u: 0, p: 1 }, gamma: 1.4, x0: 0.3, tEnd: 0.2, note: 'The left state is the gas just behind a Mach 3 shock running into still air.' },
];

// ---------------------------------------------------------------- Burgers equation u_t + (u^2/2)_x = 0
export type BurgersLimiter = Limiter;
export type BurgersScheme = 'godunov' | 'lf' | 'rusanov' | 'lw' | 'muscl';
export const BURGERS_SCHEMES: Record<BurgersScheme, string> = { godunov: 'Godunov', lf: 'Lax-Friedrichs', rusanov: 'Rusanov', lw: 'Lax-Wendroff (no limiter)', muscl: 'MUSCL (with a limiter)' };
export type BurgersIC = { id: string; name: string; f: (x: number) => number; xmin: number; xmax: number; periodic: boolean; tEnd: number; note: string };
export const BURGERS_ICS: BurgersIC[] = [
  { id: 'shock', name: 'Shock (step down)', f: (x) => (x < 0 ? 1 : 0), xmin: -1, xmax: 2, periodic: false, tEnd: 1, note: 'A step down moves as a shock at speed (uL+uR)/2.' },
  { id: 'fan', name: 'Rarefaction fan (step up)', f: (x) => (x < 0 ? 0 : 1), xmin: -1, xmax: 2, periodic: false, tEnd: 1, note: 'A step up spreads into a fan u = x / t.' },
  { id: 'sine', name: 'Sine wave (shock forms at t = 1/pi)', f: (x) => Math.sin(Math.PI * x), xmin: -1, xmax: 1, periodic: true, tEnd: 0.6, note: 'The smooth wave steepens and breaks into a shock at t = 1/pi = 0.318.' },
  { id: 'transonic', name: 'Transonic rarefaction (-1 to 1)', f: (x) => (x < 0 ? -1 : 1), xmin: -1, xmax: 1, periodic: false, tEnd: 0.5, note: 'The sonic point sits inside the fan: first-order Roe-type schemes make an entropy-violating shock here, Godunov does not.' },
  { id: 'hat', name: 'Square pulse (fan and shock)', f: (x) => (x > -0.5 && x < 0 ? 1 : 0), xmin: -1, xmax: 2, periodic: false, tEnd: 1.2, note: 'A fan on the left and a shock on the right; they meet and the pulse decays.' },
];

export type BurgersSetup = { f: (x: number) => number; xmin: number; xmax: number; periodic: boolean; n: number; tEnd: number; cfl: number; scheme: BurgersScheme; limiter: Limiter };
export type BurgersResult = { x: number[]; u: number[]; t: number; steps: number; mass0: number; mass: number; failed: string };

export function simulateBurgers(S: BurgersSetup): BurgersResult {
  const { n } = S, dx = (S.xmax - S.xmin) / n;
  const x = Array.from({ length: n }, (_, i) => S.xmin + (i + 0.5) * dx);
  // cell averages of the initial data by 4-point Gauss-like midpoint sampling
  let u = x.map((xx) => { let s = 0; for (let k = 0; k < 8; k++) s += S.f(xx + ((k + 0.5) / 8 - 0.5) * dx); return s / 8; });
  const mass = (a: number[]) => a.reduce((s, v) => s + v * dx, 0);
  const mass0 = mass(u);
  const at = (a: number[], i: number) => (S.periodic ? a[((i % n) + n) % n] : a[Math.min(n - 1, Math.max(0, i))]);
  const f = (v: number) => 0.5 * v * v;
  const flux = (a: number, b: number, dt: number): number => {
    switch (S.scheme) {
      case 'godunov': { if (a <= b) { if (a >= 0) return f(a); if (b <= 0) return f(b); return 0; } return a + b > 0 ? f(a) : f(b); }
      case 'lf': return 0.5 * (f(a) + f(b)) - (0.5 * dx / dt) * (b - a);
      case 'rusanov': return 0.5 * (f(a) + f(b)) - 0.5 * Math.max(Math.abs(a), Math.abs(b)) * (b - a);
      case 'lw': { const am = 0.5 * (a + b); return 0.5 * (f(a) + f(b)) - 0.5 * (dt / dx) * am * (f(b) - f(a)); }
      default: return 0;
    }
  };
  let t = 0, steps = 0, failed = '';
  const rhsMuscl = (v: number[]): number[] => {
    const sl = v.map((_, i) => limitSlope(S.limiter, at(v, i) - at(v, i - 1), at(v, i + 1) - at(v, i)));
    const sat = (i: number) => (S.periodic ? sl[((i % n) + n) % n] : sl[Math.min(n - 1, Math.max(0, i))]);
    const F: number[] = [];
    for (let i = 0; i <= n; i++) { const a = at(v, i - 1) + 0.5 * sat(i - 1), b = at(v, i) - 0.5 * sat(i); F.push(flux2(a, b)); }
    return v.map((_, i) => -(F[i + 1] - F[i]) / dx);
  };
  const flux2 = (a: number, b: number) => { // Godunov flux for the MUSCL variant
    if (a <= b) { if (a >= 0) return f(a); if (b <= 0) return f(b); return 0; } return a + b > 0 ? f(a) : f(b);
  };
  while (t < S.tEnd * (1 - 1e-12) && steps < 400000) {
    const umax = Math.max(1e-12, ...u.map(Math.abs));
    if (!Number.isFinite(umax) || umax > 1e6) { failed = 'The solution blew up. Use a smaller CFL number or choose a limited scheme.'; break; }
    let dt = (S.cfl * dx) / umax; if (t + dt > S.tEnd) dt = S.tEnd - t;
    if (S.scheme === 'muscl') {
      const k1 = rhsMuscl(u), u1 = u.map((v, i) => v + dt * k1[i]), k2 = rhsMuscl(u1);
      u = u.map((v, i) => 0.5 * v + 0.5 * (u1[i] + dt * k2[i]));
    } else {
      const F: number[] = []; for (let i = 0; i <= n; i++) F.push(flux(at(u, i - 1), at(u, i), dt));
      u = u.map((v, i) => v - (dt / dx) * (F[i + 1] - F[i]));
    }
    t += dt; steps++;
  }
  return { x, u, t, steps, mass0, mass: mass(u), failed };
}

/** Exact entropy solution by the Hopf-Lax formula: u(x,t) = (x - y*) / t where y* minimises U0(y) + (x-y)^2 / (2t). */
export function burgersExact(f: (x: number) => number, xs: number[], t: number, dom: { xmin: number; xmax: number; periodic: boolean }): number[] {
  if (!(t > 0)) return xs.map(f);
  const L = dom.xmax - dom.xmin;
  // sample the initial data on a fine grid over every y that can matter
  let um = 0; for (let i = 0; i <= 400; i++) um = Math.max(um, Math.abs(f(dom.xmin + (L * i) / 400)));
  const pad = um * t * 1.05 + L / 50, y0 = dom.xmin - pad, y1 = dom.xmax + pad, M = 60000, h = (y1 - y0) / M;
  const fe = (y: number) => (dom.periodic ? f(dom.xmin + ((((y - dom.xmin) % L) + L) % L)) : f(y));
  const U0 = new Float64Array(M + 1);
  for (let i = 1; i <= M; i++) U0[i] = U0[i - 1] + 0.5 * h * (fe(y0 + (i - 1) * h) + fe(y0 + i * h));
  return xs.map((x) => {
    const lo = Math.max(0, Math.floor((x - um * t * 1.0 - y0) / h) - 1), hi = Math.min(M, Math.ceil((x + um * t * 1.0 - y0) / h) + 1);
    let best = Infinity, by = x;
    for (let i = lo; i <= hi; i++) { const y = y0 + i * h, v = U0[i] + ((x - y) * (x - y)) / (2 * t); if (v < best) { best = v; by = y; } }
    return (x - by) / t;
  });
}

/** Shock speed from the Rankine-Hugoniot condition for Burgers: (uL + uR) / 2. */
export const burgersShockSpeed = (uL: number, uR: number) => 0.5 * (uL + uR);

// ---------------------------------------------------------------- text helpers
export function describeWaves(s: Exact): string[] {
  const out: string[] = [];
  const w = (name: string, k: { kind: string; head: number; tail: number }) => out.push(k.kind === 'shock' ? `${name}: shock moving at ${k.head.toPrecision(5)}` : `${name}: rarefaction fan from ${k.head.toPrecision(5)} to ${k.tail.toPrecision(5)}`);
  w('Left wave', s.left);
  if (!s.vacuum) out.push(`Contact discontinuity at ${s.uStar.toPrecision(5)}`);
  w('Right wave', s.right);
  return out;
}
