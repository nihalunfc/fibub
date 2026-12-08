// Photonic circuits: linear-optics quantum networks. Unitaries from beam splitters and phase shifters, Fock-state output probabilities from
// permanents (boson sampling), the Hong-Ou-Mandel dip, Mach-Zehnder fringes, and the Reck and Clements decompositions of any unitary into
// a mesh of Mach-Zehnder interferometers. Pure TypeScript, no DOM.
export type C = [number, number];
export type CMat = C[][];
const cm = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cadd = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]];
const cconj = (a: C): C => [a[0], -a[1]];
const cabs = (a: C) => Math.hypot(a[0], a[1]);
const cexp = (t: number): C => [Math.cos(t), Math.sin(t)];
export const identity = (n: number): CMat => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j): C => [i === j ? 1 : 0, 0]));
export const matmul = (A: CMat, B: CMat): CMat => A.map((row) => B[0].map((_, j) => row.reduce<C>((s, a, k) => cadd(s, cm(a, B[k][j])), [0, 0])));
export const dagger = (A: CMat): CMat => A[0].map((_, j) => A.map((row) => cconj(row[j])));
export const matvec = (A: CMat, v: C[]): C[] => A.map((row) => row.reduce<C>((s, a, k) => cadd(s, cm(a, v[k])), [0, 0]));
/** Largest entry of |U†U − 1|: 0 for a unitary. */
export function unitarityError(U: CMat): number { const P = matmul(dagger(U), U); let e = 0; for (let i = 0; i < P.length; i++) for (let j = 0; j < P.length; j++) e = Math.max(e, cabs([P[i][j][0] - (i === j ? 1 : 0), P[i][j][1]])); return e; }
export const maxDiff = (A: CMat, B: CMat) => { let e = 0; for (let i = 0; i < A.length; i++) for (let j = 0; j < A.length; j++) e = Math.max(e, cabs([A[i][j][0] - B[i][j][0], A[i][j][1] - B[i][j][1]])); return e; };

// ---------------------------------------------------------------- elements
/** Beam splitter with power reflectivity R (symmetric: transmission amplitude sqrt(1-R), reflection i sqrt(R)). */
export const beamSplitter = (R: number): CMat => { const t = Math.sqrt(1 - R), r = Math.sqrt(R); return [[[t, 0], [0, r]], [[0, r], [t, 0]]]; };
/** Mach-Zehnder interferometer: beam splitter R1, phase phi in the upper arm, beam splitter R2. */
export const mzi = (phi: number, R1 = 0.5, R2 = 0.5): CMat => matmul(beamSplitter(R2), matmul([[cexp(phi), [0, 0]], [[0, 0], [1, 0]]], beamSplitter(R1)));
/** Fourier (DFT) interferometer on m modes. */
export const dft = (m: number): CMat => Array.from({ length: m }, (_, j) => Array.from({ length: m }, (_, k): C => { const a = (2 * Math.PI * j * k) / m, s = 1 / Math.sqrt(m); return [s * Math.cos(a), s * Math.sin(a)]; }));
/** A random unitary from the Haar measure (QR of a complex Gaussian matrix, with the phases of R fixed). */
export function haar(m: number, rng: () => number): CMat {
  let spare: number | null = null; const gauss = () => { if (spare !== null) { const v = spare; spare = null; return v; } let u = 0; while (u < 1e-300) u = rng(); const v = rng(), r = Math.sqrt(-2 * Math.log(u)); spare = r * Math.sin(2 * Math.PI * v); return r * Math.cos(2 * Math.PI * v); };
  const Z: CMat = Array.from({ length: m }, () => Array.from({ length: m }, (): C => [gauss(), gauss()])), Q: C[][] = []; // Gram-Schmidt on columns
  for (let j = 0; j < m; j++) {
    let v: C[] = Z.map((r) => r[j]);
    for (let k = 0; k < j; k++) { let d: C = [0, 0]; for (let i = 0; i < m; i++) d = cadd(d, cm(cconj(Q[k][i]), v[i])); v = v.map((x, i) => { const p = cm(d, Q[k][i]); return [x[0] - p[0], x[1] - p[1]] as C; }); }
    const nrm = Math.sqrt(v.reduce((s, x) => s + x[0] * x[0] + x[1] * x[1], 0)); Q.push(v.map((x) => [x[0] / nrm, x[1] / nrm] as C));
  }
  return Array.from({ length: m }, (_, i) => Q.map((col) => col[i]));
}
/** Parse a matrix typed as rows (new lines or semicolons) of complex numbers like 0.5+0.5i, -i, 1/sqrt(2) is not supported: use decimals. */
export function parseMatrix(text: string): CMat | string {
  const rows = text.split(/[\n;]+/).map((r) => r.trim()).filter(Boolean); if (!rows.length) return 'Type a matrix: one row per line, numbers like 0.5, -0.5i or 0.5+0.5i.';
  const out: CMat = [];
  for (const [ri, row] of rows.entries()) {
    const cells = row.replace(/\s*([+-])\s*/g, '$1').replace(/^\+/, '').split(/[\s,]+/).filter(Boolean), r: C[] = [];
    for (const c of cells) {
      const m = c.match(/^([+-]?[\d.]+(?:e[+-]?\d+)?)?(?:([+-]?[\d.]*(?:e[+-]?\d+)?)i)?$/i); if (!m || (m[1] === undefined && m[2] === undefined)) return `Row ${ri + 1}: "${c}" is not a number. Use forms like 0.5, -0.5i or 0.5+0.5i.`;
      const re = m[1] !== undefined ? Number(m[1]) : 0; let im = 0; if (m[2] !== undefined) im = m[2] === '' || m[2] === '+' ? 1 : m[2] === '-' ? -1 : Number(m[2]);
      if (!Number.isFinite(re) || !Number.isFinite(im)) return `Row ${ri + 1}: "${c}" is not a number.`; r.push([re, im]);
    }
    out.push(r);
  }
  if (out.some((r) => r.length !== out.length)) return `The matrix must be square: ${out.length} rows need ${out.length} numbers in each.`;
  return out;
}

// ---------------------------------------------------------------- permanents and Fock probabilities
/** Permanent by Glynn's formula with Gray-code updates, O(2^n n). */
export function permanent(M: CMat): C {
  const n = M.length; if (n === 0) return [1, 0]; if (n === 1) return M[0][0];
  const delta = new Int8Array(n).fill(1), colSum: C[] = Array.from({ length: n }, (_, j) => M.reduce<C>((s, r) => cadd(s, r[j]), [0, 0]));
  let total: C = [0, 0], sign = 1; const prodOf = () => colSum.reduce<C>((p, c) => cm(p, c), [1, 0]);
  total = prodOf(); // all delta = +1 (delta_0 stays +1)
  for (let g = 1; g < 1 << (n - 1); g++) {
    const k = ctz(g) + 1; // flip delta_k (k = 1..n-1)
    delta[k] = -delta[k] as 1 | -1; for (let j = 0; j < n; j++) { const a = M[k][j], s = 2 * delta[k]; colSum[j] = [colSum[j][0] + s * a[0], colSum[j][1] + s * a[1]]; }
    sign = -sign; // parity of the product of deltas flips each step
    const p = prodOf(); total = [total[0] + sign * p[0], total[1] + sign * p[1]];
  }
  const s = 1 / (1 << (n - 1)); return [total[0] * s, total[1] * s];
}
const ctz = (x: number) => { let c = 0; while (!(x & 1)) { x >>= 1; c++; } return c; };
const fact = (n: number) => { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; };
/** All ways to put n photons in m modes. */
export function configs(m: number, n: number): number[][] {
  const out: number[][] = [], cur = new Array(m).fill(0);
  const rec = (i: number, left: number) => { if (i === m - 1) { cur[i] = left; out.push(cur.slice()); return; } for (let k = left; k >= 0; k--) { cur[i] = k; rec(i + 1, left - k); } };
  rec(0, n); return out;
}
export const countConfigs = (m: number, n: number) => { let c = 1; for (let i = 1; i <= n; i++) c = (c * (m - 1 + i)) / i; return Math.round(c); };
const expand = (occ: number[]) => occ.flatMap((k, i) => Array(k).fill(i));
/** Probability of the output occupation `out` for the input occupation `inp` through the network U (bosons): |perm|^2 / (prod s! prod t!). */
export function fockProb(U: CMat, inp: number[], out: number[]): number {
  const ri = expand(out), ci = expand(inp); if (ri.length !== ci.length) return 0;
  const P = permanent(ri.map((r) => ci.map((c) => U[r][c]))); return (P[0] * P[0] + P[1] * P[1]) / (inp.reduce((a, k) => a * fact(k), 1) * out.reduce((a, k) => a * fact(k), 1));
}
/** The same probability for distinguishable (classical) particles: the permanent of |U|^2 over the same rows and columns. */
export function classicalProb(U: CMat, inp: number[], out: number[]): number {
  const ri = expand(out), ci = expand(inp); const M: CMat = ri.map((r) => ci.map((c) => [U[r][c][0] ** 2 + U[r][c][1] ** 2, 0] as C));
  return permanent(M)[0] / (inp.reduce((a, k) => a * fact(k), 1) * out.reduce((a, k) => a * fact(k), 1));
}
export type Outcome = { occ: number[]; p: number; pc: number };
/** The full output distribution, most likely first. */
export function distribution(U: CMat, inp: number[]): Outcome[] {
  const m = U.length, n = inp.reduce((a, b) => a + b, 0); return configs(m, n).map((occ) => ({ occ, p: fockProb(U, inp, occ), pc: classicalProb(U, inp, occ) })).sort((a, b) => b.p - a.p);
}
/** Draw shots from an exact distribution. */
export function sample(d: Outcome[], shots: number, rng: () => number): number[] {
  const cdf: number[] = []; let s = 0; for (const o of d) { s += o.p; cdf.push(s); } const counts = new Array(d.length).fill(0);
  for (let i = 0; i < shots; i++) { const u = rng() * s; let lo = 0, hi = d.length - 1; while (lo < hi) { const mid = (lo + hi) >> 1; if (cdf[mid] < u) lo = mid + 1; else hi = mid; } counts[lo]++; }
  return counts;
}
export const occLabel = (o: number[]) => '|' + o.join(' ') + '⟩';
export function mulberry(seed: number) { let t = seed >>> 0; return () => { t = (t + 0x6d2b79f5) >>> 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; }

// ---------------------------------------------------------------- Hong-Ou-Mandel
/** Coincidence probability for one photon in each input of a beam splitter with reflectivity R, when the photons overlap with probability `overlap` (1 = identical, 0 = distinguishable). */
export const homCoincidence = (R: number, overlap: number) => R * R + (1 - R) * (1 - R) - 2 * R * (1 - R) * overlap;
/** Spectral overlap |<psi1|psi2>|^2 of two photons with the same Gaussian spectrum (intensity standard deviation sigma, rad/s) delayed by tau (s). */
export const homOverlap = (sigma: number, tau: number) => Math.exp(-sigma * sigma * tau * tau);
export const C0 = 299792458;
/** Intensity-spectrum standard deviation (rad/s) from a central wavelength and a full width at half maximum in wavelength (both in metres). */
export const sigmaFromWavelength = (lambda: number, fwhm: number) => ((2 * Math.PI * C0 * fwhm) / (lambda * lambda)) / (2 * Math.sqrt(2 * Math.LN2));
export type Hom = { delays: number[]; coinc: number[]; min: number; visibility: number; fwhm: number; coherenceTime: number };
export function homScan(R: number, sigma: number, V: number, span: number, n = 241): Hom {
  const delays = Array.from({ length: n }, (_, i) => -span + (2 * span * i) / (n - 1)), coinc = delays.map((t) => homCoincidence(R, V * homOverlap(sigma, t))), max = R * R + (1 - R) * (1 - R), min = homCoincidence(R, V);
  return { delays, coinc, min, visibility: (max - min) / max, fwhm: (2 * Math.sqrt(Math.LN2)) / sigma, coherenceTime: 1 / sigma };
}
/** Overlap of two photons with the same flat-top (rectangular) spectrum of full width dnu (Hz), delayed by tau: sinc^2(pi dnu tau). */
export const homOverlapFlat = (dnu: number, tau: number) => { const x = Math.PI * dnu * tau; return x === 0 ? 1 : (Math.sin(x) / x) ** 2; };
/** Flat-top spectral width in Hz from the central wavelength and the full width in wavelength (metres). */
export const widthFromWavelength = (lambda: number, dlambda: number) => (C0 * dlambda) / (lambda * lambda);
/** Same as homScan for a flat-top spectrum (an interference filter); the dip is a sinc^2 with half width where sinc^2(x) = 1/2, x = 1.39156. */
export function homScanFlat(R: number, dnu: number, V: number, span: number, n = 241): Hom {
  const delays = Array.from({ length: n }, (_, i) => -span + (2 * span * i) / (n - 1)), coinc = delays.map((t) => homCoincidence(R, V * homOverlapFlat(dnu, t))), max = R * R + (1 - R) * (1 - R), min = homCoincidence(R, V);
  return { delays, coinc, min, visibility: (max - min) / max, fwhm: (2 * 1.3915574) / (Math.PI * dnu), coherenceTime: 1 / dnu };
}
/** The probabilities of the three outputs (2,0), (1,1), (0,2) for two photons entering a beam splitter in modes 0 and 1. */
export const homOutputs = (R: number) => { const U = beamSplitter(R); return [[2, 0], [1, 1], [0, 2]].map((o) => fockProb(U, [1, 1], o)); };

// ---------------------------------------------------------------- Mach-Zehnder scan
export function mziScan(inp: [number, number], R1: number, R2: number, n = 181, span = 4 * Math.PI) {
  const phis = Array.from({ length: n }, (_, i) => (span * i) / (n - 1)), N = inp[0] + inp[1], outs = configs(2, N).sort((a, b) => b[0] - a[0]);
  return { phis, outs, p: outs.map((o) => phis.map((f) => fockProb(mzi(f, R1, R2), inp, o))) };
}

// ---------------------------------------------------------------- Reck and Clements decompositions
export type Mzi = { m: number; theta: number; phi: number; col: number };
export type Mesh = { kind: 'clements' | 'reck'; n: number; mzis: Mzi[]; phases: number[]; depth: number };
const T = (n: number, m: number, theta: number, phi: number): CMat => { const A = identity(n), c = Math.cos(theta), s = Math.sin(theta), e = cexp(phi); A[m][m] = [e[0] * c, e[1] * c]; A[m][m + 1] = [-s, 0]; A[m + 1][m] = [e[0] * s, e[1] * s]; A[m + 1][m + 1] = [c, 0]; return A; };
export const mziMatrix = T;
/** Rebuild the unitary from a mesh: the element list is in the order the light meets it, then the output phases. */
export function meshMatrix(mesh: Mesh): CMat {
  let U = identity(mesh.n); for (const z of mesh.mzis) U = matmul(T(mesh.n, z.m, z.theta, z.phi), U);
  return matmul(diagFrom(mesh.phases), U);
}
const diagFrom = (ph: number[]): CMat => ph.map((p, i) => ph.map((_, j): C => (i === j ? cexp(p) : [0, 0])));
const schedule = (list: { m: number }[], n: number) => { const last = new Array(n).fill(0); return list.map((z) => { const c = Math.max(last[z.m], last[z.m + 1]) + 1; last[z.m] = last[z.m + 1] = c; return c; }); };
const mulRight = (U: CMat, m: number, A: C[][]) => { for (const row of U) { const a = row[m], b = row[m + 1]; row[m] = cadd(cm(a, A[0][0]), cm(b, A[1][0])); row[m + 1] = cadd(cm(a, A[0][1]), cm(b, A[1][1])); } };
const mulLeft = (U: CMat, m: number, A: C[][]) => { for (let j = 0; j < U.length; j++) { const a = U[m][j], b = U[m + 1][j]; U[m][j] = cadd(cm(A[0][0], a), cm(A[0][1], b)); U[m + 1][j] = cadd(cm(A[1][0], a), cm(A[1][1], b)); } };
const T2 = (theta: number, phi: number): C[][] => { const c = Math.cos(theta), s = Math.sin(theta), e = cexp(phi); return [[[e[0] * c, e[1] * c], [-s, 0]], [[e[0] * s, e[1] * s], [c, 0]]]; };
const T2inv = (theta: number, phi: number): C[][] => { const t = T2(theta, phi); return [[cconj(t[0][0]), cconj(t[1][0])], [cconj(t[0][1]), cconj(t[1][1])]]; };
/** Clements et al. (2016): a rectangular mesh of n(n-1)/2 MZIs of depth n. */
export function clements(Uin: CMat): Mesh {
  const N = Uin.length, U: CMat = Uin.map((r) => r.map((x) => [x[0], x[1]] as C)), right: { m: number; theta: number; phi: number }[] = [], left: { m: number; theta: number; phi: number }[] = [];
  for (let i = 1; i <= N - 1; i++) {
    if (i % 2 === 1) for (let j = 0; j < i; j++) { const r = N - 1 - j, m = i - 1 - j, a = U[r][m], b = U[r][m + 1], theta = Math.atan2(cabs(a), cabs(b)), phi = Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]); right.push({ m, theta: cabs(a) + cabs(b) === 0 ? 0 : theta, phi: cabs(a) * cabs(b) === 0 ? 0 : phi }); mulRight(U, m, T2inv(right[right.length - 1].theta, right[right.length - 1].phi)); }
    else for (let j = 1; j <= i; j++) { const m = N + j - i - 2, c = j - 1, a = U[m][c], b = U[m + 1][c], theta = Math.atan2(cabs(b), cabs(a)), phi = Math.PI + Math.atan2(b[1], b[0]) - Math.atan2(a[1], a[0]); left.push({ m, theta: cabs(a) + cabs(b) === 0 ? 0 : theta, phi: cabs(a) * cabs(b) === 0 ? 0 : phi }); mulLeft(U, m, T2(left[left.length - 1].theta, left[left.length - 1].phi)); }
  }
  // now T_left ... U ... T_right^-1 = D (diagonal): U = L1^-1 ... Lk^-1 D R_p ... R_1. Move D to the left through each L^-1: L^-1 D = D' T'.
  let d: C[] = Array.from({ length: N }, (_, i) => U[i][i]); const conv: { m: number; theta: number; phi: number }[] = [];
  for (let k = left.length - 1; k >= 0; k--) {
    const L = left[k], Li = T2inv(L.theta, L.phi), a = d[L.m], b = d[L.m + 1], Mx: C[][] = [[cm(Li[0][0], a), cm(Li[0][1], b)], [cm(Li[1][0], a), cm(Li[1][1], b)]];
    const c = cabs(Mx[0][0]), s = cabs(Mx[0][1]), theta = Math.atan2(s, c); let phi: number, na: C, nb: C;
    if (s < 1e-14) { phi = 0; na = Mx[0][0]; nb = Mx[1][1]; } else if (c < 1e-14) { nb = [1, 0]; phi = Math.atan2(Mx[1][0][1], Mx[1][0][0]); na = [-Mx[0][1][0], -Mx[0][1][1]]; } else { phi = Math.atan2(Mx[1][0][1], Mx[1][0][0]) - Math.atan2(Mx[1][1][1], Mx[1][1][0]); na = cm(Mx[0][1], [-1 / s, 0]); nb = [Mx[1][1][0] / c, Mx[1][1][1] / c]; }
    d = d.slice(); d[L.m] = na; d[L.m + 1] = nb; conv.push({ m: L.m, theta, phi });
  }
  // light meets R_1..R_p first, then T'_k ... T'_1 (conv is already in the order k = last..first)
  const list = [...right, ...conv], cols = schedule(list, N);
  return { kind: 'clements', n: N, mzis: list.map((z, i) => ({ ...z, col: cols[i] })), phases: d.map((x) => Math.atan2(x[1], x[0])), depth: Math.max(0, ...cols) };
}
/** Reck et al. (1994): a triangular mesh of n(n-1)/2 MZIs, depth 2n - 3. */
export function reck(Uin: CMat): Mesh {
  const N = Uin.length, U: CMat = Uin.map((r) => r.map((x) => [x[0], x[1]] as C)), list: { m: number; theta: number; phi: number }[] = [];
  for (let r = N - 1; r >= 1; r--) for (let c = 0; c < r; c++) { const a = U[r][c], b = U[r][c + 1], theta = cabs(a) + cabs(b) === 0 ? 0 : Math.atan2(cabs(a), cabs(b)), phi = cabs(a) * cabs(b) === 0 ? 0 : Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]); list.push({ m: c, theta, phi }); mulRight(U, c, T2inv(theta, phi)); }
  const cols = schedule(list, N); return { kind: 'reck', n: N, mzis: list.map((z, i) => ({ ...z, col: cols[i] })), phases: Array.from({ length: N }, (_, i) => Math.atan2(U[i][i][1], U[i][i][0])), depth: Math.max(0, ...cols) };
}
/** Physical settings of one MZI built from two 50:50 couplers: internal phase 2*theta and external phase phi (up to a global phase). */
export const mziSettings = (z: Mzi) => ({ internal: 2 * z.theta, external: z.phi });
export function validateUnitary(U: CMat, tol = 1e-6): string {
  if (U.length < 2) return 'Use at least 2 modes.'; if (U.length > 16) return 'At most 16 modes.';
  const e = unitarityError(U); return e > tol ? `This matrix is not unitary: U†U differs from the identity by up to ${e.toExponential(1)}. Rows and columns must be orthonormal.` : '';
}
