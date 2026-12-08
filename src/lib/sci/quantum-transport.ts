// Quantum transport on a square-lattice tight-binding device with two semi-infinite leads (the everyday jobs people open Kwant for):
// recursive Green's functions, lead self-energies by Sancho-Rubio decimation, transmission, local density of states and current maps.
// Plain TypeScript, no DOM. Units: hopping t = 1 (energy), lattice constant 1. H = (4t) sum_i |i><i| + V_i - t sum_<ij> e^{i theta_ij} |i><j|, so E = 0 is the bottom of
// the clean band (continuum-like). Magnetic field: Landau gauge A = (-B y, 0), phi = flux per plaquette in units of h/e, hop (x,y) -> (x+1,y) carries e^{i 2 pi phi y}.
// Conductance G = (2e^2/h) T for spin-degenerate channels (T counts one spin direction).
import { compileExpr } from './topological-bands.ts';

// ---------------------------------------------------------------- small complex matrices (row-major)
export type Mat = { r: number; c: number; re: Float64Array; im: Float64Array };
const mk = (r: number, c: number): Mat => ({ r, c, re: new Float64Array(r * c), im: new Float64Array(r * c) });
const eyeM = (n: number): Mat => { const m = mk(n, n); for (let i = 0; i < n; i++) m.re[i * n + i] = 1; return m; };
function mul(A: Mat, B: Mat): Mat {
  const C = mk(A.r, B.c), n = A.c, m = B.c;
  for (let i = 0; i < A.r; i++) for (let k = 0; k < n; k++) {
    const ar = A.re[i * n + k], ai = A.im[i * n + k]; if (ar === 0 && ai === 0) continue;
    for (let j = 0; j < m; j++) { const br = B.re[k * m + j], bi = B.im[k * m + j]; C.re[i * m + j] += ar * br - ai * bi; C.im[i * m + j] += ar * bi + ai * br; }
  }
  return C;
}
const dag = (A: Mat): Mat => { const B = mk(A.c, A.r); for (let i = 0; i < A.r; i++) for (let j = 0; j < A.c; j++) { B.re[j * A.r + i] = A.re[i * A.c + j]; B.im[j * A.r + i] = -A.im[i * A.c + j]; } return B; };
const add = (A: Mat, B: Mat, s = 1): Mat => { const C = mk(A.r, A.c); for (let i = 0; i < A.re.length; i++) { C.re[i] = A.re[i] + s * B.re[i]; C.im[i] = A.im[i] + s * B.im[i]; } return C; };
function inv(A: Mat): Mat { // Gauss-Jordan with partial pivoting
  const n = A.r, a = mk(n, 2 * n);
  for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) { a.re[i * 2 * n + j] = A.re[i * n + j]; a.im[i * 2 * n + j] = A.im[i * n + j]; } a.re[i * 2 * n + n + i] = 1; }
  const w = 2 * n;
  for (let c = 0; c < n; c++) {
    let p = c, best = -1; for (let r = c; r < n; r++) { const v = Math.hypot(a.re[r * w + c], a.im[r * w + c]); if (v > best) { best = v; p = r; } }
    if (best < 1e-300) throw new Error('singular matrix');
    if (p !== c) for (let j = 0; j < w; j++) { for (const X of [a.re, a.im]) { const t = X[c * w + j]; X[c * w + j] = X[p * w + j]; X[p * w + j] = t; } }
    const pr = a.re[c * w + c], pi = a.im[c * w + c], d = pr * pr + pi * pi, ir = pr / d, ii = -pi / d;
    for (let j = 0; j < w; j++) { const xr = a.re[c * w + j], xi = a.im[c * w + j]; a.re[c * w + j] = xr * ir - xi * ii; a.im[c * w + j] = xr * ii + xi * ir; }
    for (let r = 0; r < n; r++) if (r !== c) { const fr = a.re[r * w + c], fi = a.im[r * w + c]; if (fr === 0 && fi === 0) continue; for (let j = 0; j < w; j++) { const xr = a.re[c * w + j], xi = a.im[c * w + j]; a.re[r * w + j] -= fr * xr - fi * xi; a.im[r * w + j] -= fr * xi + fi * xr; } }
  }
  const B = mk(n, n); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { B.re[i * n + j] = a.re[i * w + n + j]; B.im[i * n + j] = a.im[i * w + n + j]; }
  return B;
}
const trace = (A: Mat): [number, number] => { let r = 0, i = 0; for (let k = 0; k < A.r; k++) { r += A.re[k * A.c + k]; i += A.im[k * A.c + k]; } return [r, i]; };
const maxAbs = (A: Mat) => { let m = 0; for (let i = 0; i < A.re.length; i++) m = Math.max(m, Math.abs(A.re[i]) + Math.abs(A.im[i])); return m; };
const zI = (E: number, eta: number, H: Mat, sub: Mat[] = []): Mat => { // (E + i eta) 1 - H - sum(sub)
  const n = H.r, M = mk(n, n);
  for (let i = 0; i < n * n; i++) { M.re[i] = -H.re[i]; M.im[i] = -H.im[i]; }
  for (let i = 0; i < n; i++) { M.re[i * n + i] += E; M.im[i * n + i] += eta; }
  for (const S of sub) for (let i = 0; i < n * n; i++) { M.re[i] -= S.re[i]; M.im[i] -= S.im[i]; }
  return M;
};

// ---------------------------------------------------------------- device
export type Shape = 'wire' | 'qpc' | 'ring' | 'cross' | 'dot' | 'chain';
export type Params = {
  shape: Shape; L: number; W: number;
  gap?: number;      // qpc / dot: width of the constriction (sites)
  taper?: number;    // qpc: length scale of the smooth narrowing (sites)
  rIn?: number; rOut?: number; // ring radii (sites); leads have the width rOut - rIn
  arm?: number;      // cross: width of the arms
  disorder?: number; // Anderson disorder strength (onsite energies uniform in [-w/2, w/2])
  seed?: number; maskOver?: Uint8Array; formula?: string; phi?: number; t?: number; eps0?: number; Vover?: Float64Array;
};
export type Device = { L: number; W: number; t: number; phi: number; eps0: number; mask: Uint8Array; V: Float64Array; Vclean: Float64Array; cols: number[][]; shape: Shape };
/** Mulberry32 random numbers. */
export function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function buildMask(p: Params): Uint8Array {
  const L = p.L, W = p.W, m = new Uint8Array(L * W), yc = (W - 1) / 2, xc = (L - 1) / 2;
  const set = (x: number, y: number) => { if (x >= 0 && x < L && y >= 0 && y < W) m[x * W + y] = 1; };
  if (p.shape === 'wire' || p.shape === 'chain') { for (let x = 0; x < L; x++) for (let y = 0; y < W; y++) set(x, y); }
  else if (p.shape === 'qpc') { const g = p.gap ?? Math.max(1, Math.round(W / 4)), s = Math.max(0.5, p.taper ?? 5); for (let x = 0; x < L; x++) { const half = (g + (W - g) * (1 - Math.exp(-((x - xc) ** 2) / (2 * s * s)))) / 2; for (let y = 0; y < W; y++) if (Math.abs(y - yc) <= half - 1e-9 + 0.5) set(x, y); } }
  else if (p.shape === 'dot') { const g = p.gap ?? Math.max(1, Math.round(W / 4)), arm = Math.max(2, Math.round(L / 6)); for (let x = 0; x < L; x++) { const inDot = x >= arm && x < L - arm, wall = Math.abs(x - arm) < 1 || Math.abs(x - (L - 1 - arm)) < 1; for (let y = 0; y < W; y++) { const dy = Math.abs(y - yc); if (inDot && !wall) set(x, y); else if (inDot && wall) { if (dy <= g / 2) set(x, y); } else if (dy <= g / 2 + 1e-9) set(x, y); } } }
  else if (p.shape === 'ring') {
    const rO = p.rOut ?? Math.min(W, L) / 2 - 0.5, rI = p.rIn ?? rO / 2, wl = Math.max(1, Math.round(rO - rI));
    for (let x = 0; x < L; x++) for (let y = 0; y < W; y++) { const r = Math.hypot(x - xc, y - yc); if (r >= rI && r <= rO) set(x, y); else if (Math.abs(y - yc) <= wl / 2 - 1e-9 + 0.5 * (wl % 2 === 0 ? 0 : 1) && (x < xc - rI || x > xc + rI)) set(x, y); }
  } else if (p.shape === 'cross') { const a = Math.max(1, p.arm ?? Math.round(W / 3)); for (let x = 0; x < L; x++) for (let y = 0; y < W; y++) { if (Math.abs(y - yc) <= a / 2 - 1e-9 + (a % 2 ? 0.0 : 0) || Math.abs(x - xc) <= a / 2 - 1e-9) set(x, y); } }
  return m;
}
export function buildDevice(p: Params): Device {
  const L = Math.round(p.L), W = Math.round(p.shape === 'chain' ? 1 : p.W), t = p.t ?? 1, eps0 = p.eps0 ?? 4 * t;
  const pp = { ...p, L, W }, mask = p.maskOver ?? buildMask(pp), V = new Float64Array(L * W), Vclean = new Float64Array(L * W);
  const f = p.formula && p.formula.trim() ? compileExpr(p.formula) : null, R = rng(p.seed ?? 1), wD = p.disorder ?? 0;
  for (let x = 0; x < L; x++) for (let y = 0; y < W; y++) {
    const i = x * W + y; let v = 0;
    if (p.Vover) v = p.Vover[i]; else if (f) { const z = f({ x, y, L, W, xc: (L - 1) / 2, yc: (W - 1) / 2 }); if (!Number.isFinite(z[0])) throw new Error('The potential formula gave a non-number at a site.'); v = z[0]; }
    Vclean[i] = eps0 + v; V[i] = eps0 + v + (mask[i] && wD ? wD * (R() - 0.5) : 0);
  }
  const cols: number[][] = []; for (let x = 0; x < L; x++) { const c: number[] = []; for (let y = 0; y < W; y++) if (mask[x * W + y]) c.push(y); cols.push(c); }
  if (!cols[0].length || !cols[L - 1].length) throw new Error('The left and right edges of the device are empty, so no lead can attach. Make the shape reach both ends.');
  for (let x = 0; x < L; x++) if (!cols[x].length) throw new Error('The shape is cut in two (an empty column). Widen the constriction.');
  return { L, W, t, phi: p.phi ?? 0, eps0, mask, V, Vclean, cols, shape: p.shape };
}
/** Hamiltonian block of column x (onsite plus the hops along y), using the clean or the disordered onsite energies. */
function colH(D: Device, x: number, clean = false): Mat {
  const c = D.cols[x], n = c.length, H = mk(n, n), V = clean ? D.Vclean : D.V;
  for (let a = 0; a < n; a++) { H.re[a * n + a] = V[x * D.W + c[a]]; if (a + 1 < n && c[a + 1] === c[a] + 1) { H.re[a * n + a + 1] = -D.t; H.re[(a + 1) * n + a] = -D.t; } }
  return H;
}
/** <column x| H |column x+1>: hops along +x on the sites present in both columns, with the Peierls phase of the field. */
function colT(D: Device, x: number): Mat {
  const a = D.cols[x], b = D.cols[x + 1], T = mk(a.length, b.length);
  for (let i = 0; i < a.length; i++) { const j = b.indexOf(a[i]); if (j >= 0) { const ph = -2 * Math.PI * D.phi * a[i]; T.re[i * b.length + j] = -D.t * Math.cos(ph); T.im[i * b.length + j] = -D.t * Math.sin(ph); } }
  return T;
}
/** Surface Green function of a semi-infinite lead by Sancho-Rubio decimation. `alpha` couples the surface cell to the next cell into the lead. */
export function surfaceG(E: number, eta: number, h: Mat, alpha: Mat): Mat {
  let eps = h, epsS = h, a = alpha, b = dag(alpha);
  for (let it = 0; it < 300; it++) {
    const g = inv(zI(E, eta, eps)), ag = mul(a, g), bg = mul(b, g), agb = mul(ag, b), bga = mul(bg, a);
    epsS = add(epsS, agb); eps = add(add(eps, agb), bga); a = mul(ag, a); b = mul(bg, b);
    if (maxAbs(a) + maxAbs(b) < 1e-13) break;
  }
  return inv(zI(E, eta, epsS));
}
export type Leads = { SL: Mat; SR: Mat; GamL: Mat; GamR: Mat };
export function leadSelfEnergies(D: Device, E: number, eta = 1e-8): Leads {
  const hL = colH(D, 0, true), wL = colT(D, 0), hR = colH(D, D.L - 1, true), wR = D.L > 1 ? colT(D, D.L - 2) : colT(D, 0);
  // lead cells carry the clean column; hopping between lead cells is the x-hop on the lead's own sites
  const sameW = (c: number[]) => { const m = mk(c.length, c.length); for (let i = 0; i < c.length; i++) { const ph = -2 * Math.PI * D.phi * c[i]; m.re[i * c.length + i] = -D.t * Math.cos(ph); m.im[i * c.length + i] = -D.t * Math.sin(ph); } return m; };
  void wL; void wR;
  const w0 = sameW(D.cols[0]), w1 = sameW(D.cols[D.L - 1]);
  const gL = surfaceG(E, eta, hL, dag(w0)), gR = surfaceG(E, eta, hR, w1);
  const SL = mul(mul(dag(w0), gL), w0), SR = mul(mul(w1, gR), dag(w1));
  const gam = (S: Mat) => { const G = mk(S.r, S.c), d = dag(S); for (let i = 0; i < G.re.length; i++) { G.re[i] = -(S.im[i] - d.im[i]); G.im[i] = S.re[i] - d.re[i]; } return G; }; // i (S - S^dag)
  return { SL, SR, GamL: gam(SL), GamR: gam(SR) };
}
export type TResult = { T: number; R: number; N: number; NR: number };
/** Right-connected recursion. Returns G_11 and G_1N and all gR blocks. */
function rightSweep(D: Device, E: number, eta: number, ld: Leads) {
  const L = D.L, gR: Mat[] = new Array(L), Ts: Mat[] = [];
  for (let x = 0; x < L - 1; x++) Ts.push(colT(D, x));
  gR[L - 1] = inv(zI(E, eta, colH(D, L - 1), [ld.SR]));
  for (let x = L - 2; x >= 0; x--) { const self = mul(mul(Ts[x], gR[x + 1]), dag(Ts[x])); gR[x] = inv(zI(E, eta, colH(D, x), x === 0 ? [self, ld.SL] : [self])); }
  return { gR, Ts, G11: gR[0] };
}
/** Transmission from the left to the right lead at energy E, with reflection and the number of open channels (from a clean copy of the lead). */
export function transmission(D: Device, E: number, eta = 1e-8, wantR = true): TResult {
  const ld = leadSelfEnergies(D, E, eta), { gR, Ts, G11 } = rightSweep(D, E, eta, ld);
  let G1N = G11; for (let x = 0; x < D.L - 1; x++) G1N = mul(mul(G1N, Ts[x]), gR[x + 1]);
  const t1 = mul(mul(ld.GamL, G1N), mul(ld.GamR, dag(G1N)));
  const T = trace(t1)[0];
  if (!wantR) return { T, R: NaN, N: NaN, NR: NaN };
  const N = channels(D, E, eta, 'L'), NR = channels(D, E, eta, 'R');
  const gg = trace(mul(mul(ld.GamL, G11), mul(ld.GamL, dag(G11))))[0], z = trace(mul(ld.GamL, add(G11, dag(G11), -1)));
  // R = N - i Tr[Gam (G - G^dag)] + Tr[Gam G Gam G^dag]; the real part of i z is -Im z
  const R = N + z[1] + gg;
  return { T, R, N, NR };
}
/** Number of propagating modes of a lead at energy E: the transmission of a clean piece of the lead's own cross-section. */
export function channels(D: Device, E: number, eta = 1e-8, side: 'L' | 'R' = 'L'): number {
  const x = side === 'L' ? 0 : D.L - 1, c = D.cols[x], W = D.W, mask = new Uint8Array(4 * W), Vc = new Float64Array(4 * W);
  for (let k = 0; k < 4; k++) for (const y of c) { mask[k * W + y] = 1; Vc[k * W + y] = D.Vclean[x * W + y]; }
  const cols = [c, c, c, c], clean: Device = { ...D, L: 4, mask, V: Vc, Vclean: Vc, cols };
  return transmission(clean, E, eta, false).T;
}
/** Transmission over a list of energies. */
export const transmissionCurve = (D: Device, Es: number[], eta = 1e-8) => Es.map((E) => transmission(D, E, eta, false).T);

// ---------------------------------------------------------------- local density of states and current maps
export type Maps = { ldos: Float64Array; jx: Float64Array; jy: Float64Array; T: number };
/** Local density of states (-Im G_ii / pi, all states) and the current density of electrons injected from the left lead, per site, at energy E. */
export function maps(D: Device, E: number, eta = 1e-8, wantCurrent = true): Maps {
  const L = D.L, W = D.W, ld = leadSelfEnergies(D, E, eta), { gR, Ts, G11 } = rightSweep(D, E, eta, ld);
  const gL: Mat[] = new Array(L); gL[0] = inv(zI(E, eta, colH(D, 0), [ld.SL]));
  for (let x = 1; x < L; x++) gL[x] = inv(zI(E, eta, colH(D, x), [mul(mul(dag(Ts[x - 1]), gL[x - 1]), Ts[x - 1])]));
  const ldos = new Float64Array(L * W), jx = new Float64Array(L * W), jy = new Float64Array(L * W);
  for (let x = 0; x < L; x++) {
    const subs: Mat[] = []; if (x > 0) subs.push(mul(mul(dag(Ts[x - 1]), gL[x - 1]), Ts[x - 1])); if (x < L - 1) subs.push(mul(mul(Ts[x], gR[x + 1]), dag(Ts[x])));
    if (x === 0) subs.push(ld.SL); if (x === L - 1) subs.push(ld.SR);
    const G = inv(zI(E, eta, colH(D, x), subs)), c = D.cols[x];
    for (let a = 0; a < c.length; a++) ldos[x * W + c[a]] = -G.im[a * c.length + a] / Math.PI;
  }
  let T = 0;
  if (wantCurrent) {
    // G_{x,1} for every column: G_11, then G_{x+1,1} = gR[x+1] T_x^dag G_{x,1}
    const G1: Mat[] = new Array(L); G1[0] = G11; for (let x = 1; x < L; x++) G1[x] = mul(mul(gR[x], dag(Ts[x - 1])), G1[x - 1]);
    let G1N = G11; for (let x = 0; x < L - 1; x++) G1N = mul(mul(G1N, Ts[x]), gR[x + 1]); T = trace(mul(mul(ld.GamL, G1N), mul(ld.GamR, dag(G1N))))[0];
    // G^n_{ab} = (G_{a1} Gam_L G_{b1}^dag)_ab ; current a -> b: J = 2 Im(H_ba G^n_ab)
    const Gn = (xa: number, xb: number) => mul(mul(G1[xa], ld.GamL), dag(G1[xb]));
    for (let x = 0; x < L; x++) {
      const c = D.cols[x], n = c.length, Gxx = Gn(x, x);
      for (let a = 0; a + 1 < n; a++) if (c[a + 1] === c[a] + 1) { // vertical bond a -> a+1, H = -t real
        const J = 2 * (-D.t) * Gxx.im[a * n + a + 1]; // 2 Im(H_ba G^n_ab), H_ba = -t
        jy[x * W + c[a]] += J / 2; jy[x * W + c[a + 1]] += J / 2;
      }
      if (x < L - 1) {
        const c2 = D.cols[x + 1], Tm = Ts[x], Gb = Gn(x, x + 1), n2 = c2.length;
        for (let a = 0; a < n; a++) { const b = c2.indexOf(c[a]); if (b < 0) continue; // bond (x,a) -> (x+1,b)
          const hr = Tm.re[a * n2 + b], hi = -Tm.im[a * n2 + b]; // H_ba = <x+1|H|x> = conj(T_ab)
          const J = 2 * (hr * Gb.im[a * n2 + b] + hi * Gb.re[a * n2 + b]); // 2 Im(H_ba G^n_ab)
          jx[x * W + c[a]] += x === 0 ? J : J / 2; jx[(x + 1) * W + c2[b]] += x + 1 === L - 1 ? J : J / 2; }
      }
    }
  }
  return { ldos, jx, jy, T };
}

// ---------------------------------------------------------------- 1D chain transfer matrix (independent method)
/** Transmission through a 1D chain with site potentials eps[j] (j = 0..n-1, added to eps0) between two clean chains of site energy eps0, hopping -t, by the transfer matrix. */
export function transfer1D(E: number, eps: number[], t = 1, eps0 = 4): number {
  const ck = (eps0 - E) / (2 * t); if (Math.abs(ck) >= 1) return 0;
  const k = Math.acos(ck);
  // psi_{j+1} = ((eps_j - E)/t) psi_j - psi_{j-1}   (hopping -t: -t psi_{j-1} - t psi_{j+1} + eps_j psi_j = E psi_j)
  // Incoming plane wave on the left: psi_j = e^{ikj} + r e^{-ikj}; outgoing right: tau e^{ik j}. Propagate from the right with tau = 1.
  const n = eps.length; let pA: [number, number] = [Math.cos(k * (n + 1)), Math.sin(k * (n + 1))], pB: [number, number] = [Math.cos(k * n), Math.sin(k * n)]; // psi_{n+1}, psi_n  (site indices 1..n, leads outside)
  // psi_{j-1} = ((eps_j - E)/t) psi_j - psi_{j+1}, for j = n .. 1
  for (let j = n; j >= 1; j--) { const f = (eps0 + eps[j - 1] - E) / t; const nr = f * pB[0] - pA[0], ni = f * pB[1] - pA[1]; pA = pB; pB = [nr, ni]; }
  // now pB = psi_0, pA = psi_1; left lead: psi_j = a e^{ikj} + b e^{-ikj} for j <= 1 (so psi_0 = a + b, psi_1 = a e^{ik} + b e^{-ik})
  const e1: [number, number] = [Math.cos(k), Math.sin(k)], e2: [number, number] = [Math.cos(k), -Math.sin(k)];
  // solve a + b = psi0 ; a e1 + b e2 = psi1  ->  a = (psi1 - psi0 e2)/(e1 - e2)
  const num: [number, number] = [pA[0] - (pB[0] * e2[0] - pB[1] * e2[1]), pA[1] - (pB[0] * e2[1] + pB[1] * e2[0])], den: [number, number] = [e1[0] - e2[0], e1[1] - e2[1]];
  const d = den[0] * den[0] + den[1] * den[1], a: [number, number] = [(num[0] * den[0] + num[1] * den[1]) / d, (num[1] * den[0] - num[0] * den[1]) / d];
  return 1 / (a[0] * a[0] + a[1] * a[1]);
}
/** Open channels of a clean hard-wall wire of W sites at energy E (formula): modes n = 1..W with 2 - 2 cos(n pi/(W+1)) < E < 6 - 2 cos(n pi/(W+1)). */
export function wireChannels(W: number, E: number): number { let n = 0; for (let m = 1; m <= W; m++) { const c = 2 * Math.cos((m * Math.PI) / (W + 1)); if (E > 2 - c && E < 6 - c) n++; } return n; }
export const HOLE_AREA = (rIn: number) => Math.PI * rIn * rIn;

// ---------------------------------------------------------------- presets
export type Preset = { id: string; name: string; p: Params & { formula?: string }; sweep: 'E' | 'phi' | 'V'; from: number; to: number; n: number; E: number; note: string };
export const PRESETS: Preset[] = [
  { id: 'wire', name: 'Clean wire: integer conductance steps', p: { shape: 'wire', L: 12, W: 6 }, sweep: 'E', from: 0, to: 5, n: 200, E: 1.5, note: 'A perfect wire 6 sites wide. The conductance climbs in steps of 2e^2/h as each transverse mode opens.' },
  { id: 'qpc', name: 'Quantum point contact', p: { shape: 'qpc', L: 36, W: 21, gap: 5, taper: 6 }, sweep: 'E', from: 0, to: 1.2, n: 120, E: 0.6, note: 'A smooth constriction in a wide wire. Conductance quantisation: G rises in steps of 2e^2/h as the gap lets more modes through (rounded by reflection at the narrowing).' },
  { id: 'ring', name: 'Aharonov-Bohm ring', p: { shape: 'ring', L: 25, W: 25, rOut: 11, rIn: 8, phi: 0 }, sweep: 'phi', from: 0, to: 0.012, n: 120, E: 0.8, note: 'A ring with two leads. Sweeping the field gives conductance oscillations with a period of one flux quantum h/e through the ring (about 1/area of the ring hole per plaquette).' },
  { id: 'qh', name: 'Quantum Hall wire (plateaus against field)', p: { shape: 'wire', L: 14, W: 30, phi: 0.02 }, sweep: 'phi', from: 0.0, to: 0.07, n: 140, E: 1.2, note: 'A wide wire in a strong field. Conductance plateaus at integer multiples of 2e^2/h show edge channels (Landau levels) below the energy; the plateaus move as the field changes.' },
  { id: 'dbl', name: 'Resonant tunnelling (1D double barrier)', p: { shape: 'chain', L: 40, W: 1, formula: '2.5*(step(0.6-abs(x-12))+step(0.6-abs(x-22)))' }, sweep: 'E', from: 2.02, to: 4, n: 500, E: 3.26, note: 'Two barriers in a 1D chain. Transmission peaks reach 1 at the quasi-bound levels of the well between them; the dashed line is a separate transfer-matrix calculation.' },
  { id: 'cross', name: 'Cross junction', p: { shape: 'cross', L: 25, W: 25, arm: 7 }, sweep: 'E', from: 0.2, to: 2.5, n: 150, E: 1.0, note: 'A wire crossed by a perpendicular arm that ends in a wall. Resonances come from the standing waves in the side arms.' },
  { id: 'dot', name: 'Quantum dot with narrow openings', p: { shape: 'dot', L: 30, W: 14, gap: 2 }, sweep: 'E', from: 0, to: 1.5, n: 300, E: 0.5, note: 'A chamber joined to the leads by narrow openings. Sharp resonances in the conductance mark the dot levels.' },
  { id: 'dis', name: 'Disordered wire (Anderson)', p: { shape: 'wire', L: 40, W: 8, disorder: 1.0, seed: 7 }, sweep: 'E', from: 0, to: 5, n: 160, E: 2, note: 'A wire with random site energies. The steps of the clean wire are smeared out and conductance fluctuates (universal conductance fluctuations).' },
];
