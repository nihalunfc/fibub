// Photonic band structure by plane-wave expansion (the basics people open MPB for): 2D square and triangular lattices of rods or holes,
// TE and TM light, 1D Bragg stacks with the exact dispersion relation to compare. Plain TypeScript, no DOM.
// Units: lattice constant a = 1, wave vectors in units of 2 pi / a, frequency in units of c / a (so omega a / 2 pi c, as MPB prints it).
// TM (E along the rods):  sum_G' eps(G - G') E(G') lambda = |k + G|^2 E(G)            (generalised problem, solved through a Cholesky factor of eps)
// TE (H along the rods):  sum_G' eta(G - G') (k + G).(k + G') H(G') = lambda H(G)      with eta = 1/eps in one of two ways (Ho, Chan and Soukoulis 1990):
//   'matrix'  : eta = inverse of the matrix eps(G - G'), the "inverse rule" that converges fastest across a dielectric edge;
//   'fourier' : eta(G) = Fourier components of the function 1/eps(r).
// lambda = (omega / c)^2 in these units, so the frequency is sqrt(lambda) / (2 pi) with G and k in 2 pi / a; here G and k already carry the 2 pi, frequency = sqrt(lambda).

export type Lattice = 'square' | 'triangular';
export type Pol = 'TM' | 'TE';
export type Spec = { lattice: Lattice; r: number; epsIn: number; epsOut: number; pol: Pol; N: number; inverse?: 'matrix' | 'fourier' };

// ---------- symmetric eigenproblem: Householder + implicit QL (the EISPACK tred2 / tql2 pair) ----------
export function eigSym(A: number[][], vectors = true): { values: number[]; vectors: number[][] | null } {
  const n = A.length, V = A.map((r) => r.slice()), d = new Array(n).fill(0), e = new Array(n).fill(0);
  for (let j = 0; j < n; j++) d[j] = V[n - 1][j];
  for (let i = n - 1; i > 0; i--) {
    let scale = 0, h = 0;
    for (let k = 0; k < i; k++) scale += Math.abs(d[k]);
    if (scale === 0) { e[i] = d[i - 1]; for (let j = 0; j < i; j++) { d[j] = V[i - 1][j]; V[i][j] = 0; V[j][i] = 0; } }
    else {
      for (let k = 0; k < i; k++) { d[k] /= scale; h += d[k] * d[k]; }
      let f = d[i - 1], g = Math.sqrt(h); if (f > 0) g = -g;
      e[i] = scale * g; h -= f * g; d[i - 1] = f - g;
      for (let j = 0; j < i; j++) e[j] = 0;
      for (let j = 0; j < i; j++) {
        f = d[j]; V[j][i] = f; g = e[j] + V[j][j] * f;
        for (let k = j + 1; k <= i - 1; k++) { g += V[k][j] * d[k]; e[k] += V[k][j] * f; }
        e[j] = g;
      }
      f = 0;
      for (let j = 0; j < i; j++) { e[j] /= h; f += e[j] * d[j]; }
      const hh = f / (h + h);
      for (let j = 0; j < i; j++) e[j] -= hh * d[j];
      for (let j = 0; j < i; j++) { f = d[j]; g = e[j]; for (let k = j; k <= i - 1; k++) V[k][j] -= f * e[k] + g * d[k]; d[j] = V[i - 1][j]; V[i][j] = 0; }
    }
    d[i] = h;
  }
  for (let i = 0; i < n - 1; i++) {
    V[n - 1][i] = V[i][i]; V[i][i] = 1;
    const h = d[i + 1];
    if (h !== 0) {
      for (let k = 0; k <= i; k++) d[k] = V[k][i + 1] / h;
      for (let j = 0; j <= i; j++) { let g = 0; for (let k = 0; k <= i; k++) g += V[k][i + 1] * V[k][j]; for (let k = 0; k <= i; k++) V[k][j] -= g * d[k]; }
    }
    for (let k = 0; k <= i; k++) V[k][i + 1] = 0;
  }
  for (let j = 0; j < n; j++) { d[j] = V[n - 1][j]; V[n - 1][j] = 0; }
  V[n - 1][n - 1] = 1; e[0] = 0;
  // tql2
  for (let i = 1; i < n; i++) e[i - 1] = e[i];
  e[n - 1] = 0;
  let f = 0, tst1 = 0; const eps = Math.pow(2, -52);
  for (let l = 0; l < n; l++) {
    tst1 = Math.max(tst1, Math.abs(d[l]) + Math.abs(e[l]));
    let m = l; while (m < n) { if (Math.abs(e[m]) <= eps * tst1) break; m++; }
    if (m > l) {
      let iter = 0;
      do {
        iter++;
        let g = d[l], p = (d[l + 1] - g) / (2 * e[l]), r = Math.hypot(p, 1); if (p < 0) r = -r;
        d[l] = e[l] / (p + r); d[l + 1] = e[l] * (p + r);
        const dl1 = d[l + 1]; let h = g - d[l];
        for (let i = l + 2; i < n; i++) d[i] -= h;
        f += h; p = d[m];
        let c = 1, c2 = c, c3 = c; const el1 = e[l + 1]; let s = 0, s2 = 0;
        for (let i = m - 1; i >= l; i--) {
          c3 = c2; c2 = c; s2 = s;
          g = c * e[i]; h = c * p; r = Math.hypot(p, e[i]);
          e[i + 1] = s * r; s = e[i] / r; c = p / r; p = c * d[i] - s * g; d[i + 1] = h + s * (c * g + s * d[i]);
          if (vectors) for (let k = 0; k < n; k++) { h = V[k][i + 1]; V[k][i + 1] = s * V[k][i] + c * h; V[k][i] = c * V[k][i] - s * h; }
        }
        p = (-s * s2 * c3 * el1 * e[l]) / dl1; e[l] = s * p; d[l] = c * p;
      } while (Math.abs(e[l]) > eps * tst1 && iter < 200);
    }
    d[l] += f; e[l] = 0;
  }
  const order = d.map((_, i) => i).sort((a, b) => d[a] - d[b]);
  return { values: order.map((i) => d[i]), vectors: vectors ? V.map((row) => order.map((i) => row[i])) : null };
}

/** Bessel J1 by the periodic trapezoid rule on its integral form (exponentially accurate). */
export function besselJ1(x: number): number {
  if (Math.abs(x) < 1e-8) return x / 2;
  const n = Math.max(64, Math.ceil(Math.abs(x) * 2 + 40));
  let s = 0; for (let j = 0; j < n; j++) { const t = (2 * Math.PI * j) / n; s += Math.cos(t - x * Math.sin(t)); }
  return s / n;
}

// ---------- lattice ----------
const S3 = Math.sqrt(3);
export const cellArea = (l: Lattice) => (l === 'square' ? 1 : S3 / 2);
/** Real-space lattice vectors a1, a2 and reciprocal vectors b1, b2 (in units 1/a, without 2 pi). */
export function vectors(l: Lattice): { a: [number, number][]; b: [number, number][] } {
  return l === 'square' ? { a: [[1, 0], [0, 1]], b: [[1, 0], [0, 1]] } : { a: [[1, 0], [0.5, S3 / 2]], b: [[1, -1 / S3], [0, 2 / S3]] };
}
/** Maximum radius (in a) for non-overlapping circles. */
export const maxRadius = (l: Lattice) => 0.5;
export type KPoint = { label: string; k: [number, number] };
export function kPath(l: Lattice): KPoint[] {
  return l === 'square'
    ? [{ label: 'Γ', k: [0, 0] }, { label: 'X', k: [0.5, 0] }, { label: 'M', k: [0.5, 0.5] }, { label: 'Γ', k: [0, 0] }]
    : [{ label: 'Γ', k: [0, 0] }, { label: 'M', k: [0.5, 1 / (2 * S3)] }, { label: 'K', k: [1 / 3, 1 / S3] }, { label: 'Γ', k: [0, 0] }];
}

function gList(l: Lattice, N: number): { g: [number, number][] } {
  const { b } = vectors(l), g: [number, number][] = [];
  for (let m = -N; m <= N; m++) for (let n = -N; n <= N; n++) g.push([m * b[0][0] + n * b[1][0], m * b[0][1] + n * b[1][1]]);
  return { g };
}
/** Fourier components of a two-valued disc pattern (value vin inside the disc of radius r, vout outside) at the reciprocal vector Gdiff (units 1/a). */
function fourier(l: Lattice, r: number, vin: number, vout: number, G: [number, number]): number {
  const f = (Math.PI * r * r) / cellArea(l), g = Math.hypot(G[0], G[1]);
  if (g < 1e-12) return vout + (vin - vout) * f;
  const x = 2 * Math.PI * g * r;
  return (vin - vout) * f * (2 * besselJ1(x)) / x;
}
function toeplitz(spec: Spec, g: [number, number][], vin: number, vout: number): number[][] {
  const n = g.length, cache = new Map<string, number>(), M: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
    const dx = g[i][0] - g[j][0], dy = g[i][1] - g[j][1], key = `${Math.round(Math.abs(dx) * 1e6)},${Math.round(Math.abs(dy) * 1e6)}`;
    let v = cache.get(key); if (v === undefined) { v = fourier(spec.lattice, spec.r, vin, vout, [dx, dy]); cache.set(key, v); }
    M[i][j] = v; M[j][i] = v;
  }
  return M;
}
function cholesky(A: number[][]): number[][] | null {
  const n = A.length, L: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
    let s = A[i][j]; for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k];
    if (i === j) { if (s <= 0) return null; L[i][i] = Math.sqrt(s); } else L[i][j] = s / L[j][j];
  }
  return L;
}
function lowerInverse(L: number[][]): number[][] {
  const n = L.length, X: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) { X[i][i] = 1 / L[i][i]; for (let j = 0; j < i; j++) { let s = 0; for (let k = j; k < i; k++) s += L[i][k] * X[k][j]; X[i][j] = -s / L[i][i]; } }
  return X;
}
/** Prepared matrices for a spec (everything except the wave vector). */
export type Prepared = { spec: Spec; g: [number, number][]; Linv?: number[][]; eta?: number[][] };
export function prepare(spec: Spec): Prepared {
  if (!(spec.epsIn > 0 && spec.epsOut > 0)) throw new Error('Dielectric constants must be above 0.');
  if (!(spec.r >= 0 && spec.r < 0.5 + 1e-9)) throw new Error('The radius must be between 0 and 0.5 (in units of the lattice constant).');
  const { g } = gList(spec.lattice, spec.N);
  if (spec.pol === 'TM') {
    const L = cholesky(toeplitz(spec, g, spec.epsIn, spec.epsOut));
    if (!L) throw new Error('The dielectric matrix is not positive definite; use more plane waves.');
    return { spec, g, Linv: lowerInverse(L) };
  }
  if ((spec.inverse ?? 'matrix') === 'fourier') return { spec, g, eta: toeplitz(spec, g, 1 / spec.epsIn, 1 / spec.epsOut) };
  const L = cholesky(toeplitz(spec, g, spec.epsIn, spec.epsOut));
  if (!L) throw new Error('The dielectric matrix is not positive definite; use more plane waves.');
  const Li = lowerInverse(L), n = g.length, eta: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { let s = 0; for (let k = Math.max(i, j); k < n; k++) s += Li[k][i] * Li[k][j]; eta[i][j] = s; eta[j][i] = s; }
  return { spec, g, eta };
}
/** Eigenproblem matrix at k; the TM matrix is Linv diag(|k+G|^2) Linv^T, the TE matrix eta (k+G).(k+G'). */
function matrixAt(P: Prepared, k: [number, number]): number[][] {
  const n = P.g.length, q = P.g.map((G) => [k[0] + G[0], k[1] + G[1]]);
  const M: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  if (P.spec.pol === 'TE') {
    for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { const v = P.eta![i][j] * (q[i][0] * q[j][0] + q[i][1] * q[j][1]) * 4 * Math.PI * Math.PI; M[i][j] = v; M[j][i] = v; }
    return M;
  }
  const a = q.map((v) => (v[0] * v[0] + v[1] * v[1]) * 4 * Math.PI * Math.PI), Li = P.Linv!;
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { let s = 0; for (let m = 0; m <= j; m++) s += Li[i][m] * a[m] * Li[j][m]; M[i][j] = s; M[j][i] = s; }
  return M;
}
/** The lowest nb frequencies (omega a / 2 pi c) at wave vector k (units 2 pi / a). */
export function bandsAt(P: Prepared, k: [number, number], nb: number): number[] {
  const { values } = eigSym(matrixAt(P, k), false);
  return values.slice(0, Math.min(nb, values.length)).map((v) => Math.sqrt(Math.max(0, v)) / (2 * Math.PI));
}
export type BandPath = { labels: { label: string; x: number }[]; x: number[]; k: [number, number][]; bands: number[][] };
export function bandPath(spec: Spec, nb: number, perSeg: number, onProgress?: (f: number) => void): BandPath {
  const P = prepare(spec), pts = kPath(spec.lattice), x: number[] = [], ks: [number, number][] = [], labels = [{ label: pts[0].label, x: 0 }], bands: number[][] = Array.from({ length: nb }, () => []);
  let acc = 0; const total = (pts.length - 1) * perSeg + 1; let done = 0;
  for (let s = 0; s < pts.length - 1; s++) {
    const a = pts[s].k, b = pts[s + 1].k, len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let i = (s === 0 ? 0 : 1); i <= perSeg; i++) {
      const t = i / perSeg, k: [number, number] = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
      x.push(acc + t * len); ks.push(k);
      const f = bandsAt(P, k, nb); f.forEach((v, j) => bands[j].push(v)); done++; onProgress?.(done / total);
    }
    acc += len; labels.push({ label: pts[s + 1].label, x: acc });
  }
  return { labels, x, k: ks, bands };
}
export type Gap = { lower: number; upper: number; min: number; max: number; mid: number; ratio: number };
/** Complete gaps between neighbouring bands: band n's top below band n+1's bottom over all wave vectors. */
export function findGaps(bands: number[][]): Gap[] {
  const g: Gap[] = [];
  for (let n = 0; n + 1 < bands.length; n++) {
    const top = Math.max(...bands[n]), bot = Math.min(...bands[n + 1]);
    if (bot - top > 1e-3 * (top + bot) / 2) g.push({ lower: n + 1, upper: n + 2, min: top, max: bot, mid: (top + bot) / 2, ratio: (bot - top) / ((top + bot) / 2) });
  }
  return g;
}
/** Gaps against radius: for each r the gaps along the path (fewer k points). */
export function gapMap(spec: Spec, rs: number[], nb: number, perSeg: number, onProgress?: (f: number) => void): { r: number; gaps: Gap[] }[] {
  return rs.map((r, i) => { const bp = bandPath({ ...spec, r }, nb, perSeg); onProgress?.((i + 1) / rs.length); return { r, gaps: findGaps(bp.bands) }; });
}
/** Real-space field (Re part) of band `band` (0-based) at wave vector k over [-L, L]^2 (units of a). */
export function field(spec: Spec, k: [number, number], band: number, nx: number, L = 1): { values: Float64Array; nx: number; L: number } {
  const P = prepare(spec), M = matrixAt(P, k), { vectors: V } = eigSym(M, true), n = P.g.length;
  let c = V!.map((row) => row[band]);
  if (spec.pol === 'TM') { const Li = P.Linv!; c = c.map((_, i) => { let s = 0; for (let m = i; m < n; m++) s += Li[m][i] * V![m][band]; return s; }); }
  const out = new Float64Array(nx * nx); let mx = 0;
  for (let iy = 0; iy < nx; iy++) for (let ix = 0; ix < nx; ix++) {
    const x = -L + (2 * L * ix) / (nx - 1), y = -L + (2 * L * iy) / (nx - 1); let re = 0;
    for (let i = 0; i < n; i++) { const ph = 2 * Math.PI * ((k[0] + P.g[i][0]) * x + (k[1] + P.g[i][1]) * y); re += c[i] * Math.cos(ph); }
    out[iy * nx + ix] = re; mx = Math.max(mx, Math.abs(re));
  }
  if (mx > 0) for (let i = 0; i < out.length; i++) out[i] /= mx;
  return { values: out, nx, L };
}

// ---------- 1D Bragg stack ----------
export type Bragg = { eps1: number; eps2: number; f: number };
/** PWE bands of a 1D stack (layer 1 of width f, layer 2 of width 1 - f, period 1) at K (units 2 pi / a). */
export function bragg1D(b: Bragg, K: number, N: number, nb: number, fourierEta = false): number[] {
  const n = 2 * N + 1, comp = (v1: number, v2: number, m: number) => (m === 0 ? b.f * v1 + (1 - b.f) * v2 : ((v1 - v2) * Math.sin(Math.PI * m * b.f)) / (Math.PI * m));
  const E: number[][] = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => comp(b.eps1, b.eps2, i - j)));
  const L = cholesky(E)!, Li = lowerInverse(L), a = Array.from({ length: n }, (_, i) => ((K + i - N) * 2 * Math.PI) ** 2);
  const M: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { let s = 0; for (let m = 0; m <= j; m++) s += Li[i][m] * a[m] * Li[j][m]; M[i][j] = s; M[j][i] = s; }
  void fourierEta;
  return eigSym(M, false).values.slice(0, nb).map((v) => Math.sqrt(Math.max(0, v)) / (2 * Math.PI));
}
/** Exact dispersion of the stack at normal incidence: cos(2 pi K) = cos(p1) cos(p2) - (n1/n2 + n2/n1)/2 sin(p1) sin(p2), p_i = 2 pi n_i d_i w. Returns the nb lowest w at K. */
export function braggExact(b: Bragg, K: number, nb: number): number[] {
  const n1 = Math.sqrt(b.eps1), n2 = Math.sqrt(b.eps2), d1 = b.f, d2 = 1 - b.f, target = Math.cos(2 * Math.PI * K);
  const F = (w: number) => Math.cos(2 * Math.PI * n1 * d1 * w) * Math.cos(2 * Math.PI * n2 * d2 * w) - 0.5 * (n1 / n2 + n2 / n1) * Math.sin(2 * Math.PI * n1 * d1 * w) * Math.sin(2 * Math.PI * n2 * d2 * w) - target;
  const roots: number[] = [], h = 1e-4; let w0 = 1e-9, f0 = F(w0);
  for (let w = h; roots.length < nb && w < 20; w += h) {
    const f1 = F(w);
    if (f0 === 0 || f0 * f1 < 0) { let lo = w - h, hi = w; for (let it = 0; it < 60; it++) { const mid = (lo + hi) / 2; if (F(lo) * F(mid) <= 0) hi = mid; else lo = mid; } roots.push((lo + hi) / 2); }
    w0 = w; f0 = f1;
  }
  return roots;
}
export function braggPath(b: Bragg, N: number, nb: number, nk: number): { K: number[]; bands: number[][]; exact: number[][] } {
  const K = Array.from({ length: nk }, (_, i) => (0.5 * i) / (nk - 1)), bands: number[][] = Array.from({ length: nb }, () => []), exact: number[][] = Array.from({ length: nb }, () => []);
  K.forEach((k) => { const p = bragg1D(b, k, N, nb), e = braggExact(b, k, nb); for (let j = 0; j < nb; j++) { bands[j].push(p[j]); exact[j].push(e[j] ?? NaN); } });
  return { K, bands, exact };
}
