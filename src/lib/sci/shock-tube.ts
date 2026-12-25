// Shock tube: the 1D Euler equations of a perfect gas and the Burgers equation. Exact Riemann solver (Toro 2009, ch. 4),
// finite-volume schemes (Godunov with the exact solver, Rusanov, HLL, HLLC, Roe), MUSCL reconstruction with slope limiters
// and SSP-RK2 time stepping, and an exact Burgers solution from the Hopf-Lax formula. Plain TypeScript, no DOM.

export type Prim = { rho: number; u: number; p: number };
export type Scheme = 'godunov' | 'rusanov' | 'hll' | 'hllc' | 'roe';
export type Limiter = 'none' | 'minmod' | 'vanleer' | 'mc' | 'superbee';
export const SCHEMES: Record<Scheme, string> = { godunov: 'Godunov (exact Riemann solver)', rusanov: 'Rusanov (local Lax-Friedrichs)', hll: 'HLL', hllc: 'HLLC', roe: 'Roe (with entropy fix)' };
export const LIMITERS: Record<Limiter, string> = { none: 'none (first order)', minmod: 'minmod', vanleer: 'van Leer', mc: 'monotonised central (MC)', superbee: 'superbee' };

/** Sound speed. `pinf` is the stiffened-gas constant p∞ (0 for an ideal gas): c^2 = γ (p + p∞) / ρ. */
export const soundSpeed = (s: Prim, g: number, pinf = 0) => Math.sqrt((g * (s.p + pinf)) / s.rho);

// ---------------------------------------------------------------- exact Riemann solver
// Stiffened-gas equation of state p = (γ - 1) ρ e - γ p∞ (p∞ = 0 is the ideal gas). Each side of the diaphragm may be a
// different material (its own γ and p∞), as in a water-air tube. Toro's method works unchanged in the shifted pressure P = p + p∞.
export type Eos = { g: number; pinf: number };
export type Exact = {
  g: number; gR: number; pinf: number; pinfR: number; L: Prim; R: Prim; pStar: number; uStar: number; vacuum: boolean;
  rhoStarL: number; rhoStarR: number;
  /** left wave: shock or rarefaction, its speeds (head, tail for a fan) */
  left: { kind: 'shock' | 'rarefaction'; head: number; tail: number };
  right: { kind: 'shock' | 'rarefaction'; head: number; tail: number };
};
export type ExactOpts = { pinf?: number; gammaR?: number; pinfR?: number };

/** Velocity change across the wave on one side as a function of the star pressure; P and PK are the shifted pressures p + p∞. */
function fK(p: number, P: number, K: Prim, g: number, pinf: number): number {
  const PK = K.p + pinf;
  if (p > K.p) { const A = 2 / ((g + 1) * K.rho), B = ((g - 1) / (g + 1)) * K.p + (2 * g * pinf) / (g + 1); return (p - K.p) * Math.sqrt(A / (p + B)); }
  const c = soundSpeed(K, g, pinf);
  return ((2 * c) / (g - 1)) * (Math.pow(P / PK, (g - 1) / (2 * g)) - 1);
}

export function exactRiemann(L: Prim, R: Prim, g: number, o: ExactOpts = {}): Exact {
  const pinf = o.pinf ?? 0, gR = o.gammaR ?? g, pinfR = o.pinfR ?? pinf;
  const cL = soundSpeed(L, g, pinf), cR = soundSpeed(R, gR, pinfR);
  const vacuum = 2 * (cL / (g - 1) + cR / (gR - 1)) <= R.u - L.u;
  if (vacuum) {
    return { g, gR, pinf, pinfR, L, R, pStar: 0, uStar: NaN, vacuum, rhoStarL: 0, rhoStarR: 0,
      left: { kind: 'rarefaction', head: L.u - cL, tail: L.u + (2 * cL) / (g - 1) }, right: { kind: 'rarefaction', head: R.u + cR, tail: R.u - (2 * cR) / (gR - 1) } };
  }
  // Solve in s = p + min(p∞L, p∞R) > 0 so that the shifted pressures stay positive and the search is on a log scale.
  const pm = Math.min(pinf, pinfR), oL = pinf - pm, oR = pinfR - pm;
  const F = (s: number) => fK(s - pm, s + oL, L, g, pinf) + fK(s - pm, s + oR, R, gR, pinfR) + (R.u - L.u);
  // F increases with s: bracket the root and bisect on log s
  let lo = Math.min(L.p + pm, R.p + pm) * 1e-12, hi = Math.max(L.p + pm, R.p + pm);
  if (F(lo) > 0) lo = 1e-300;
  while (F(hi) < 0) hi *= 2;
  for (let i = 0; i < 200; i++) { const mid = Math.sqrt(Math.max(lo, 1e-300) * hi) || (lo + hi) / 2; const m = F(mid) < 0 ? (lo = mid) : (hi = mid); void m; if (hi - lo <= 1e-14 * hi) break; }
  let s = 0.5 * (lo + hi);
  // polish with Newton steps (derivative by central difference is enough at this precision)
  for (let i = 0; i < 3; i++) { const h = s * 1e-6, d = (F(s + h) - F(s - h)) / (2 * h); if (d > 0) { const n = s - F(s) / d; if (n > 0 && Math.abs(F(n)) < Math.abs(F(s))) s = n; } }
  const pStar = s - pm;
  const uStar = 0.5 * (L.u + R.u) + 0.5 * (fK(pStar, s + oR, R, gR, pinfR) - fK(pStar, s + oL, L, g, pinf));
  const side = (K: Prim, c: number, sign: 1 | -1, gk: number, pk: number, off: number) => {
    // sign = -1 for the left wave, +1 for the right wave
    const gm = (gk - 1) / (gk + 1);
    const r = (s + off) / (K.p + pk);
    if (pStar > K.p) {
      const S = K.u + sign * c * Math.sqrt(((gk + 1) / (2 * gk)) * r + (gk - 1) / (2 * gk));
      return { wave: { kind: 'shock' as const, head: S, tail: S }, rho: K.rho * ((r + gm) / (gm * r + 1)) };
    }
    const cs = c * Math.pow(r, (gk - 1) / (2 * gk));
    return { wave: { kind: 'rarefaction' as const, head: K.u + sign * c, tail: uStar + sign * cs }, rho: K.rho * Math.pow(r, 1 / gk) };
  };
  const l = side(L, cL, -1, g, pinf, oL), r = side(R, cR, 1, gR, pinfR, oR);
  return { g, gR, pinf, pinfR, L, R, pStar, uStar, vacuum, rhoStarL: l.rho, rhoStarR: r.rho, left: l.wave, right: r.wave };
}

/** The exact solution at similarity coordinate xi = (x - x0) / t. */
export function sampleExact(s: Exact, xi: number): Prim {
  const { g, gR, pinf, pinfR, L, R } = s;
  const cL = soundSpeed(L, g, pinf), cR = soundSpeed(R, gR, pinfR);
  const fanL = () => { const u = (2 / (g + 1)) * (cL + ((g - 1) / 2) * L.u + xi), c = (2 / (g + 1)) * (cL + ((g - 1) / 2) * (L.u - xi)); return { rho: L.rho * Math.pow(c / cL, 2 / (g - 1)), u, p: (L.p + pinf) * Math.pow(c / cL, (2 * g) / (g - 1)) - pinf }; };
  const fanR = () => { const u = (2 / (gR + 1)) * (-cR + ((gR - 1) / 2) * R.u + xi), c = (2 / (gR + 1)) * (cR - ((gR - 1) / 2) * (R.u - xi)); return { rho: R.rho * Math.pow(c / cR, 2 / (gR - 1)), u, p: (R.p + pinfR) * Math.pow(c / cR, (2 * gR) / (gR - 1)) - pinfR }; };
  if (s.vacuum) {
    if (xi <= s.left.head) return L;
    if (xi < s.left.tail) return fanL();
    if (xi <= s.right.tail) return { rho: 0, u: 0, p: 0 };
    if (xi < s.right.head) return fanR();
    return R;
  }
  if (xi <= s.uStar) {
    if (s.left.kind === 'shock') return xi <= s.left.head ? L : { rho: s.rhoStarL, u: s.uStar, p: s.pStar };
    if (xi <= s.left.head) return L;
    if (xi >= s.left.tail) return { rho: s.rhoStarL, u: s.uStar, p: s.pStar };
    return fanL();
  }
  if (s.right.kind === 'shock') return xi >= s.right.head ? R : { rho: s.rhoStarR, u: s.uStar, p: s.pStar };
  if (xi >= s.right.head) return R;
  if (xi <= s.right.tail) return { rho: s.rhoStarR, u: s.uStar, p: s.pStar };
  return fanR();
}

export function exactProfile(s: Exact, x: number[], x0: number, t: number): Prim[] {
  return x.map((xx) => (t > 0 ? sampleExact(s, (xx - x0) / t) : xx < x0 ? s.L : s.R));
}

/** Internal energy per unit mass e = (p + γ p∞) / ((γ - 1) ρ) of the exact solution at xi (left material left of the contact, right material right of it). */
export function exactEnergy(s: Exact, xi: number, w: Prim): number {
  if (!(w.rho > 0)) return 0;
  const left = s.vacuum ? xi < (s.left.tail + s.right.tail) / 2 : xi <= s.uStar;
  const g = left ? s.g : s.gR, pinf = left ? s.pinf : s.pinfR;
  return (w.p + g * pinf) / ((g - 1) * w.rho);
}

/** The fastest signal speeds to the left and right (to tell when waves reach the ends of the tube). */
export function waveExtent(s: Exact): [number, number] { return [Math.min(s.left.head, s.left.tail), Math.max(s.right.head, s.right.tail)]; }

// ---------------------------------------------------------------- finite-volume Euler solver
type Cons = [number, number, number];
const toCons = (w: Prim, e: Eos): Cons => [w.rho, w.rho * w.u, (w.p + e.g * e.pinf) / (e.g - 1) + 0.5 * w.rho * w.u * w.u];
const fluxP = (w: Prim, e: Eos): Cons => { const E = (w.p + e.g * e.pinf) / (e.g - 1) + 0.5 * w.rho * w.u * w.u; return [w.rho * w.u, w.rho * w.u * w.u + w.p, w.u * (E + w.p)]; };

/** Numerical flux across a face between a (left state, material ea) and b (right, eb), and the face velocity used to carry the material. */
function fluxNum(scheme: Scheme, a: Prim, b: Prim, ea: Eos, eb: Eos): { F: Cons; uf: number } {
  const Fa = fluxP(a, ea), Fb = fluxP(b, eb), Ua = toCons(a, ea), Ub = toCons(b, eb);
  const ca = soundSpeed(a, ea.g, ea.pinf), cb = soundSpeed(b, eb.g, eb.pinf);
  const upwindU = (F: Cons) => (F[0] >= 0 ? F[0] / a.rho : F[0] / b.rho);
  if (scheme === 'godunov') {
    const s = exactRiemann(a, b, ea.g, { pinf: ea.pinf, gammaR: eb.g, pinfR: eb.pinf });
    const m = sampleExact(s, 0), F = m.rho > 0 ? fluxP(m, s.uStar >= 0 ? ea : eb) : ([0, 0, 0] as Cons);
    return { F, uf: s.vacuum ? 0.5 * (a.u + b.u) : s.uStar };
  }
  if (scheme === 'rusanov') {
    const sm = Math.max(Math.abs(a.u) + ca, Math.abs(b.u) + cb);
    const F = [0, 1, 2].map((k) => 0.5 * (Fa[k] + Fb[k]) - 0.5 * sm * (Ub[k] - Ua[k])) as Cons; return { F, uf: upwindU(F) };
  }
  const same = ea.g === eb.g && ea.pinf === eb.pinf;
  if (scheme === 'hll' || scheme === 'hllc' || (scheme === 'roe' && !same)) {
    // Toro's pressure-based wave speed estimates (primitive-variable Riemann solver), in the shifted pressure p + p∞
    const rb = 0.5 * (a.rho + b.rho), cbar = 0.5 * (ca + cb);
    const Pa = a.p + ea.pinf, Pb = b.p + eb.pinf;
    const pPvrs = Math.max(0, 0.5 * (Pa + Pb) - 0.5 * (b.u - a.u) * rb * cbar);
    const q = (p: number, P: number, g: number) => (p <= P ? 1 : Math.sqrt(1 + ((g + 1) / (2 * g)) * (p / P - 1)));
    const SL = a.u - ca * q(pPvrs, Pa, ea.g), SR = b.u + cb * q(pPvrs, Pb, eb.g);
    if (scheme === 'hll') {
      if (SL >= 0) return { F: Fa, uf: a.u }; if (SR <= 0) return { F: Fb, uf: b.u };
      const F = [0, 1, 2].map((k) => (SR * Fa[k] - SL * Fb[k] + SL * SR * (Ub[k] - Ua[k])) / (SR - SL)) as Cons; return { F, uf: upwindU(F) };
    }
    const SS = (b.p - a.p + a.rho * a.u * (SL - a.u) - b.rho * b.u * (SR - b.u)) / (a.rho * (SL - a.u) - b.rho * (SR - b.u));
    const star = (w: Prim, U: Cons, S: number): Cons => {
      const f = w.rho * ((S - w.u) / (S - SS));
      return [f, f * SS, f * (U[2] / w.rho + (SS - w.u) * (SS + w.p / (w.rho * (S - w.u))))];
    };
    if (SL >= 0) return { F: Fa, uf: a.u }; if (SR <= 0) return { F: Fb, uf: b.u };
    if (SS >= 0) { const Us = star(a, Ua, SL); return { F: [0, 1, 2].map((k) => Fa[k] + SL * (Us[k] - Ua[k])) as Cons, uf: SS }; }
    const Us = star(b, Ub, SR); return { F: [0, 1, 2].map((k) => Fb[k] + SR * (Us[k] - Ub[k])) as Cons, uf: SS };
  }
  // Roe with Harten's entropy fix (one material on both sides: for a stiffened gas c^2 = (γ - 1)(H - u^2/2) still holds)
  const g = ea.g;
  const sa = Math.sqrt(a.rho), sb = Math.sqrt(b.rho), Ha = (Ua[2] + a.p) / a.rho, Hb = (Ub[2] + b.p) / b.rho;
  const u = (sa * a.u + sb * b.u) / (sa + sb), H = (sa * Ha + sb * Hb) / (sa + sb), c = Math.sqrt(Math.max(1e-300, (g - 1) * (H - 0.5 * u * u))), rho = sa * sb;
  const du = b.u - a.u, dp = b.p - a.p, drho = b.rho - a.rho;
  const al = [(dp - rho * c * du) / (2 * c * c), drho - dp / (c * c), (dp + rho * c * du) / (2 * c * c)];
  const lam = [u - c, u, u + c];
  const eps = 0.1 * c;
  const lamf = lam.map((l) => (Math.abs(l) >= eps ? Math.abs(l) : (l * l + eps * eps) / (2 * eps)));
  const r: Cons[] = [[1, u - c, H - u * c], [1, u, 0.5 * u * u], [1, u + c, H + u * c]];
  const F = [0, 1, 2].map((k) => 0.5 * (Fa[k] + Fb[k]) - 0.5 * (lamf[0] * al[0] * r[0][k] + lamf[1] * al[1] * r[1][k] + lamf[2] * al[2] * r[2][k])) as Cons;
  return { F, uf: upwindU(F) };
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
  /** stiffened gas: p∞ of the left material (default 0 = ideal gas), and γ and p∞ of the right material (default: same as the left) */
  pinf?: number; gammaR?: number; pinfR?: number;
};
export type EulerResult = { x: number[]; rho: number[]; u: number[]; p: number[]; e: number[]; t: number; steps: number; mass0: number; mass: number; energy0: number; energy: number; failed: string };

export function simulateEuler(S: EulerSetup): EulerResult {
  const { n } = S, dx = (S.xmax - S.xmin) / n;
  const eL: Eos = { g: S.gamma, pinf: S.pinf ?? 0 }, eR: Eos = { g: S.gammaR ?? S.gamma, pinf: S.pinfR ?? S.pinf ?? 0 };
  const multi = eL.g !== eR.g || eL.pinf !== eR.pinf;
  const x = Array.from({ length: n }, (_, i) => S.xmin + (i + 0.5) * dx);
  const U: Cons[] = x.map((xx) => toCons(xx < S.x0 ? S.L : S.R, xx < S.x0 ? eL : eR));
  // With two materials, Gam = 1/(γ - 1) and Pi = γ p∞ / (γ - 1) are carried with the flow (they only move, they do not mix),
  // which keeps pressure and velocity steady across a material interface (Abgrall 1996; Saurel and Abgrall 1999).
  const Gam = x.map((xx) => 1 / ((xx < S.x0 ? eL : eR).g - 1)), Pi = x.map((xx) => { const e = xx < S.x0 ? eL : eR; return (e.g * e.pinf) / (e.g - 1); });
  const eosOf = (G: number[], P: number[], i: number): Eos => { if (!multi) return eL; const g = 1 + 1 / G[i]; return { g, pinf: P[i] / (G[i] + 1) }; };
  const primOf = (c: Cons, e: Eos): Prim => ({ rho: c[0], u: c[1] / c[0], p: (e.g - 1) * (c[2] - (0.5 * c[1] * c[1]) / c[0]) - e.g * e.pinf });
  const tot = () => { let m = 0, e = 0; for (const c of U) { m += c[0] * dx; e += c[2] * dx; } return [m, e]; };
  const [mass0, energy0] = tot();
  const order2 = S.limiter !== 'none';
  type Rhs = { dU: Cons[]; dG: number[]; dP: number[] };
  const rhs = (Uc: Cons[], G: number[], P: number[]): Rhs | null => {
    const E = Uc.map((_, i) => eosOf(G, P, i));
    const W = Uc.map((c, i) => primOf(c, E[i]));
    for (let i = 0; i < n; i++) { const w = W[i]; if (!(w.rho > 0) || !(w.p + E[i].pinf > 0) || !Number.isFinite(w.u)) return null; }
    const ghost = (w: Prim): Prim => (S.walls ? { rho: w.rho, u: -w.u, p: w.p } : w);
    const ext = (i: number): Prim => (i < 0 ? ghost(W[0]) : i >= n ? ghost(W[n - 1]) : W[i]);
    const eext = (i: number): Eos => E[Math.min(n - 1, Math.max(0, i))];
    const slope = (i: number): Prim => {
      if (!order2) return { rho: 0, u: 0, p: 0 };
      const a = ext(i - 1), b = ext(i), c = ext(i + 1);
      return { rho: limitSlope(S.limiter, b.rho - a.rho, c.rho - b.rho), u: limitSlope(S.limiter, b.u - a.u, c.u - b.u), p: limitSlope(S.limiter, b.p - a.p, c.p - b.p) };
    };
    const sl: Prim[] = []; for (let i = -1; i <= n; i++) sl.push(slope(i));
    const edge = (i: number, sgn: number): Prim => {
      const w = ext(i), s = sl[i + 1];
      const r = { rho: w.rho + 0.5 * sgn * s.rho, u: w.u + 0.5 * sgn * s.u, p: w.p + 0.5 * sgn * s.p };
      return r.rho > 0 && r.p + eext(i).pinf > 0 ? r : w;
    };
    const F: Cons[] = [], UF: number[] = [];
    const mir = (w: Prim): Prim => ({ rho: w.rho, u: -w.u, p: w.p });
    for (let i = 0; i <= n; i++) {
      let a = edge(i - 1, 1), b = edge(i, -1);
      if (S.walls && i === 0) a = mir(b);
      if (S.walls && i === n) b = mir(a);
      const r = fluxNum(S.scheme, a, b, eext(i - 1), eext(i));
      F.push(r.F); UF.push(r.uf);
    }
    const dU = Uc.map((_, i) => [-(F[i + 1][0] - F[i][0]) / dx, -(F[i + 1][1] - F[i][1]) / dx, -(F[i + 1][2] - F[i][2]) / dx] as Cons);
    if (!multi) return { dU, dG: [], dP: [] };
    // transport of Gam and Pi: d(phi)/dt = -[ (u phi)_up,right - (u phi)_up,left - phi (u_right - u_left) ] / dx
    const tr = (phi: number[]) => phi.map((v, i) => {
      const up = (f: number) => { const l = phi[Math.max(0, f - 1)], r = phi[Math.min(n - 1, f)]; return UF[f] >= 0 ? l : r; };
      const wl = S.walls && i === 0 ? 0 : UF[i], wr = S.walls && i === n - 1 ? 0 : UF[i + 1];
      return -(wr * up(i + 1) - wl * up(i) - v * (wr - wl)) / dx;
    });
    return { dU, dG: tr(G), dP: tr(P) };
  };
  let t = 0, steps = 0, failed = '';
  const maxSteps = S.maxSteps ?? 200000;
  const BAD1 = 'The gas became unphysical (negative density or pressure). Try a smaller CFL number, a lower-order scheme or a limiter.';
  while (t < S.tEnd * (1 - 1e-12) && steps < maxSteps) {
    let smax = 0; for (let i = 0; i < n; i++) { const e = eosOf(Gam, Pi, i), w = primOf(U[i], e); smax = Math.max(smax, Math.abs(w.u) + soundSpeed(w, e.g, e.pinf)); }
    if (!(smax > 0) || !Number.isFinite(smax)) { failed = BAD1; break; }
    let dt = (S.cfl * dx) / smax; if (steps < 5) dt *= 0.2; if (t + dt > S.tEnd) dt = S.tEnd - t;
    const k1 = rhs(U, Gam, Pi); if (!k1) { failed = BAD1; break; }
    if (order2) {
      const U1 = U.map((c, i) => [c[0] + dt * k1.dU[i][0], c[1] + dt * k1.dU[i][1], c[2] + dt * k1.dU[i][2]] as Cons);
      const G1 = multi ? Gam.map((v, i) => v + dt * k1.dG[i]) : Gam, P1 = multi ? Pi.map((v, i) => v + dt * k1.dP[i]) : Pi;
      const k2 = rhs(U1, G1, P1); if (!k2) { failed = 'The gas became unphysical (negative density or pressure). Try a smaller CFL number or a different limiter.'; break; }
      for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) U[i][k] = 0.5 * U[i][k] + 0.5 * (U1[i][k] + dt * k2.dU[i][k]); if (multi) { Gam[i] = 0.5 * Gam[i] + 0.5 * (G1[i] + dt * k2.dG[i]); Pi[i] = 0.5 * Pi[i] + 0.5 * (P1[i] + dt * k2.dP[i]); } }
    } else for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) U[i][k] += dt * k1.dU[i][k]; if (multi) { Gam[i] += dt * k1.dG[i]; Pi[i] += dt * k1.dP[i]; } }
    t += dt; steps++;
  }
  if (!failed && t < S.tEnd * (1 - 1e-9)) failed = 'Stopped after too many steps; use fewer cells or a shorter time.';
  const [mass, energy] = tot();
  const EE = U.map((_, i) => eosOf(Gam, Pi, i)), W = U.map((c, i) => primOf(c, EE[i]));
  return { x, rho: W.map((w) => w.rho), u: W.map((w) => w.u), p: W.map((w) => w.p), e: W.map((w, i) => (w.p + EE[i].g * EE[i].pinf) / ((EE[i].g - 1) * w.rho)), t, steps, mass0, mass, energy0, energy, failed };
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
export type EulerPreset = { id: string; name: string; L: Prim; R: Prim; gamma: number; x0: number; tEnd: number; note: string; pinf?: number; gammaR?: number; pinfR?: number };
export const EULER_PRESETS: EulerPreset[] = [
  { id: 'sod', name: 'Sod shock tube', L: { rho: 1, u: 0, p: 1 }, R: { rho: 0.125, u: 0, p: 0.1 }, gamma: 1.4, x0: 0.5, tEnd: 0.2, note: 'The classic: a left-moving rarefaction, a contact and a right-moving shock.' },
  { id: 'toro2', name: '123 problem (two rarefactions)', L: { rho: 1, u: -2, p: 0.4 }, R: { rho: 1, u: 2, p: 0.4 }, gamma: 1.4, x0: 0.5, tEnd: 0.15, note: 'Gas flies apart and leaves a near-vacuum in the middle: a hard test of positivity.' },
  { id: 'toro3', name: 'Blast, left half (strong shock)', L: { rho: 1, u: 0, p: 1000 }, R: { rho: 1, u: 0, p: 0.01 }, gamma: 1.4, x0: 0.5, tEnd: 0.012, note: 'Pressure ratio 100000: a very strong shock and a thin contact.' },
  { id: 'toro4', name: 'Colliding shocks', L: { rho: 5.99924, u: 19.5975, p: 460.894 }, R: { rho: 5.99242, u: -6.19633, p: 46.0950 }, gamma: 1.4, x0: 0.4, tEnd: 0.035, note: 'Two streams collide: two shocks and a contact, a stiff test for the smearing of the contact.' },
  { id: 'toro5', name: 'Stationary contact', L: { rho: 1, u: -19.59745, p: 1000 }, R: { rho: 1, u: -19.59745, p: 0.01 }, gamma: 1.4, x0: 0.8, tEnd: 0.012, note: 'A contact that should stay put: a test for diffusion of contacts.' },
  { id: 'lax', name: 'Lax problem', L: { rho: 0.445, u: 0.698, p: 3.528 }, R: { rho: 0.5, u: 0, p: 0.571 }, gamma: 1.4, x0: 0.5, tEnd: 0.14, note: 'A stronger relative of the Sod tube with a moving left state.' },
  { id: 'mach', name: 'Mach 3 shock in still air', L: { rho: 3.857, u: 2.629, p: 10.333 }, R: { rho: 1, u: 0, p: 1 }, gamma: 1.4, x0: 0.3, tEnd: 0.2, note: 'The left state is the gas just behind a Mach 3 shock running into still air.' },
  { id: 'water-air', name: 'Water and air tube (stiffened gas)', L: { rho: 1000, u: 0, p: 1e9 }, R: { rho: 50, u: 0, p: 1e5 }, gamma: 4.4, pinf: 6e8, gammaR: 1.4, pinfR: 0, x0: 0.7, tEnd: 229e-6, note: 'SI units, tube 1 m long: compressed water (γ = 4.4, p∞ = 6e8 Pa) against dense air, the classic two-material test: a rarefaction runs into the water, a shock into the air, and the contact between them is the water surface.' },
  { id: 'water-water', name: 'Water shock tube (stiffened gas)', L: { rho: 1000, u: 0, p: 1e9 }, R: { rho: 1000, u: 0, p: 1e5 }, gamma: 4.4, pinf: 6e8, x0: 0.5, tEnd: 1.5e-4, note: 'One material, water at 10 000 atm on the left and at 1 atm on the right. Water is so stiff that the waves are fast (about 2.6 km/s) and the density barely changes.' },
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
