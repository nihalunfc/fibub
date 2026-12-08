// Mode decomposition of snapshot data: singular value decomposition (POD), the optimal hard threshold of
// Gavish and Donoho (2014), and exact dynamic mode decomposition (Tu et al. 2014) with forward-backward and
// total-least-squares variants for noisy data. Plain TypeScript, no DOM.

export type Mat = number[][]; // row-major
export interface Cx { re: number; im: number }

// ---------------------------------------------------------------- SVD (one-sided Jacobi)

export interface Svd { U: Float64Array[]; S: number[]; V: Float64Array[] } // U: k columns of length m; V: k columns of length n

/** Thin SVD A = U diag(S) V^T by one-sided Jacobi (Hestenes), singular values in falling order. */
export function svd(A: Mat): Svd {
  const m = A.length, n = A[0]?.length ?? 0;
  if (!m || !n) return { U: [], S: [], V: [] };
  if (m < n) { const t = svd(transpose(A)); return { U: t.V, S: t.S, V: t.U }; }
  const W = Array.from({ length: n }, (_, j) => Float64Array.from({ length: m }, (_, i) => A[i][j]));
  const V = Array.from({ length: n }, (_, j) => { const v = new Float64Array(n); v[j] = 1; return v; });
  const eps = 1e-15;
  for (let sweep = 0; sweep < 60; sweep++) {
    let rotated = false;
    for (let p = 0; p < n - 1; p++) for (let q = p + 1; q < n; q++) {
      const a = W[p], b = W[q]; let alpha = 0, beta = 0, gamma = 0;
      for (let i = 0; i < m; i++) { alpha += a[i] * a[i]; beta += b[i] * b[i]; gamma += a[i] * b[i]; }
      if (Math.abs(gamma) <= eps * Math.sqrt(alpha * beta) || gamma === 0) continue;
      rotated = true;
      const zeta = (beta - alpha) / (2 * gamma), t = Math.sign(zeta || 1) / (Math.abs(zeta) + Math.sqrt(1 + zeta * zeta)), c = 1 / Math.sqrt(1 + t * t), s = c * t;
      for (let i = 0; i < m; i++) { const x = a[i], y = b[i]; a[i] = c * x - s * y; b[i] = s * x + c * y; }
      const va = V[p], vb = V[q];
      for (let i = 0; i < n; i++) { const x = va[i], y = vb[i]; va[i] = c * x - s * y; vb[i] = s * x + c * y; }
    }
    if (!rotated) break;
  }
  const norms = W.map((c) => Math.sqrt(c.reduce((s, v) => s + v * v, 0)));
  const order = norms.map((_, i) => i).sort((i, j) => norms[j] - norms[i]);
  const S = order.map((i) => norms[i]);
  const U = order.map((i) => (norms[i] > 0 ? W[i].map((v) => v / norms[i]) : new Float64Array(m)));
  return { U, S, V: order.map((i) => V[i]) };
}

export const transpose = (A: Mat): Mat => (A[0] ?? []).map((_, j) => A.map((r) => r[j]));
export const frob = (A: Mat) => Math.sqrt(A.reduce((s, r) => s + r.reduce((a, v) => a + v * v, 0), 0));

// ---------------------------------------------------------------- Gavish-Donoho optimal hard threshold

/** Median of the Marchenko-Pastur distribution with aspect ratio beta (0 < beta <= 1). */
export function mpMedian(beta: number): number {
  const lo = (1 - Math.sqrt(beta)) ** 2, hi = (1 + Math.sqrt(beta)) ** 2;
  // integrate in u with x = lo + (hi - lo) sin^2 u: the integrand (hi - lo)^2 sin^2 u cos^2 u / (pi beta x) is smooth, also when lo = 0
  const g = (u: number) => { const s2 = Math.sin(u) ** 2, c2 = Math.cos(u) ** 2, w = hi - lo; if (lo < 1e-14) return (w * c2) / (Math.PI * beta); if (s2 === 0) return 0; return (w * w * s2 * c2) / (Math.PI * beta * (lo + w * s2)); };
  const cdf = (x: number) => {
    if (x <= lo) return 0;
    const u1 = Math.asin(Math.sqrt(Math.min(1, (x - lo) / (hi - lo)))), N = 2000;
    let s = 0;
    for (let i = 0; i <= N; i++) s += (i === 0 || i === N ? 1 : i % 2 ? 4 : 2) * g((u1 * i) / N);
    return (s * u1) / (3 * N);
  };
  let a = lo, b = hi;
  for (let i = 0; i < 60; i++) { const mid = (a + b) / 2; if (cdf(mid) < 0.5) a = mid; else b = mid; }
  return (a + b) / 2;
}

/** omega(beta): the optimal hard-threshold coefficient for unknown noise level, tau = omega * median singular value. */
export function omegaBeta(beta: number): number {
  const lam = Math.sqrt(2 * (beta + 1) + (8 * beta) / ((beta + 1) + Math.sqrt(beta * beta + 14 * beta + 1)));
  return lam / Math.sqrt(mpMedian(beta));
}

/** Optimal hard threshold for singular values of an m x n matrix (Gavish and Donoho 2014, IEEE Trans. Inf. Theory 60, 5040). */
export function optimalThreshold(S: number[], m: number, n: number, sigma?: number): { tau: number; rank: number } {
  const lo = Math.min(m, n), hi = Math.max(m, n), beta = lo / hi;
  let tau: number;
  if (sigma && sigma > 0) tau = Math.sqrt(2 * (beta + 1) + (8 * beta) / ((beta + 1) + Math.sqrt(beta * beta + 14 * beta + 1))) * Math.sqrt(hi) * sigma;
  else { const sorted = [...S].sort((a, b) => a - b), med = sorted.length % 2 ? sorted[(sorted.length - 1) / 2] : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2; tau = omegaBeta(beta) * med; }
  tau = Math.max(tau, (S[0] || 0) * 1e-10); // clean low-rank data: the median is rounding noise, so never count values below 1e-10 of the largest
  return { tau, rank: S.filter((s) => s > tau).length };
}

// ---------------------------------------------------------------- complex eigenvalues of a real matrix

const cmul = (a: Cx, b: Cx): Cx => ({ re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re });
const cdiv = (a: Cx, b: Cx): Cx => { const d = b.re * b.re + b.im * b.im; return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d }; };
const cabs = (a: Cx) => Math.hypot(a.re, a.im);
const csqrt = (a: Cx): Cx => { const r = cabs(a); if (r === 0) return { re: 0, im: 0 }; const re = Math.sqrt((r + a.re) / 2), im = Math.sqrt(Math.max(0, (r - a.re) / 2)); return { re, im: a.im < 0 ? -im : im }; };

/**
 * CONVENTION: `vectors[k]` is the eigenvector for `values[k]`, stored as a ROW (one array per eigenvalue, length n, unit length). MATLAB, Octave, numpy and the
 * fibub matrix-console tool's `[V,D] = eig(A)` put eigenvectors in the COLUMNS of V instead, so V[:,k] there equals vectors[k] here. Mixing the two gives a plausible but wrong result.
 */
export interface Eig { values: Cx[]; vectors: Cx[][] }

/** Eigenvalues and eigenvectors of a real square matrix: Hessenberg reduction, shifted complex QR to Schur form, back-substitution. */
export function eig(A: Mat): Eig {
  const n = A.length;
  if (n === 0) return { values: [], vectors: [] };
  // real Hessenberg by Householder
  const H = A.map((r) => Float64Array.from(r)), Q = Array.from({ length: n }, (_, i) => { const r = new Float64Array(n); r[i] = 1; return r; });
  for (let k = 0; k < n - 2; k++) {
    let alpha = 0; for (let i = k + 1; i < n; i++) alpha += H[i][k] ** 2; alpha = Math.sqrt(alpha);
    if (alpha === 0) continue;
    if (H[k + 1][k] > 0) alpha = -alpha;
    const v = new Float64Array(n); v[k + 1] = H[k + 1][k] - alpha; for (let i = k + 2; i < n; i++) v[i] = H[i][k];
    const vn = v.reduce((s, x) => s + x * x, 0); if (vn === 0) continue;
    for (let j = 0; j < n; j++) { let s = 0; for (let i = k + 1; i < n; i++) s += v[i] * H[i][j]; s = (2 * s) / vn; for (let i = k + 1; i < n; i++) H[i][j] -= s * v[i]; }
    for (let i = 0; i < n; i++) { let s = 0; for (let j = k + 1; j < n; j++) s += H[i][j] * v[j]; s = (2 * s) / vn; for (let j = k + 1; j < n; j++) H[i][j] -= s * v[j]; }
    for (let i = 0; i < n; i++) { let s = 0; for (let j = k + 1; j < n; j++) s += Q[i][j] * v[j]; s = (2 * s) / vn; for (let j = k + 1; j < n; j++) Q[i][j] -= s * v[j]; }
  }
  // complex storage
  const Tr = H.map((r) => Float64Array.from(r)), Ti = H.map(() => new Float64Array(n));
  const Zr = Q.map((r) => Float64Array.from(r)), Zi = Q.map(() => new Float64Array(n));
  const get = (i: number, j: number): Cx => ({ re: Tr[i][j], im: Ti[i][j] });
  let hi = n - 1, iter = 0, total = 0;
  while (hi > 0 && total < 500 * n) {
    let l = hi;
    while (l > 0) { const s = Math.abs(Tr[l - 1][l - 1]) + Math.abs(Ti[l - 1][l - 1]) + Math.abs(Tr[l][l]) + Math.abs(Ti[l][l]) || 1; if (Math.hypot(Tr[l][l - 1], Ti[l][l - 1]) < 1e-16 * s) { Tr[l][l - 1] = 0; Ti[l][l - 1] = 0; break; } l--; }
    if (l === hi) { hi--; iter = 0; continue; }
    iter++; total++;
    // Wilkinson shift from the trailing 2 x 2 block
    const a = get(hi - 1, hi - 1), b = get(hi - 1, hi), c = get(hi, hi - 1), d = get(hi, hi);
    let mu: Cx;
    if (iter % 11 === 10) mu = { re: d.re + Math.hypot(c.re, c.im), im: d.im };
    else {
      const half = { re: (a.re - d.re) / 2, im: (a.im - d.im) / 2 }, bc = cmul(b, c);
      const disc = csqrt({ re: half.re * half.re - half.im * half.im + bc.re, im: 2 * half.re * half.im + bc.im });
      const mean = { re: (a.re + d.re) / 2, im: (a.im + d.im) / 2 };
      const m1 = { re: mean.re + disc.re, im: mean.im + disc.im }, m2 = { re: mean.re - disc.re, im: mean.im - disc.im };
      mu = cabs({ re: m1.re - d.re, im: m1.im - d.im }) < cabs({ re: m2.re - d.re, im: m2.im - d.im }) ? m1 : m2;
    }
    for (let i = l; i <= hi; i++) { Tr[i][i] -= mu.re; Ti[i][i] -= mu.im; }
    const rot: { c: number; s: Cx }[] = [];
    for (let k = l; k < hi; k++) {
      const x = get(k, k), y = get(k + 1, k), ax = cabs(x), r = Math.hypot(ax, cabs(y));
      let cc: number, s: Cx;
      if (r === 0) { cc = 1; s = { re: 0, im: 0 }; }
      else if (ax === 0) { cc = 0; const by = cabs(y); s = { re: y.re / by, im: -y.im / by }; }
      else { cc = ax / r; const ph = { re: x.re / ax, im: x.im / ax }; s = cmul(ph, { re: y.re / r, im: -y.im / r }); }
      rot.push({ c: cc, s });
      for (let j = k; j < n; j++) { // rows k, k+1: [c s; -conj(s) c]
        const u = get(k, j), v = get(k + 1, j), su = cmul(s, v), tsu = cmul({ re: s.re, im: -s.im }, u);
        Tr[k][j] = cc * u.re + su.re; Ti[k][j] = cc * u.im + su.im; Tr[k + 1][j] = -tsu.re + cc * v.re; Ti[k + 1][j] = -tsu.im + cc * v.im;
      }
    }
    for (let k = l; k < hi; k++) {
      const { c: cc, s } = rot[k - l], cs = { re: s.re, im: -s.im };
      const rowEnd = Math.min(k + 2, hi);
      const rightRot = (Mr: Float64Array[], Mi: Float64Array[], upto: number) => {
        for (let i = 0; i <= upto; i++) {
          const u = { re: Mr[i][k], im: Mi[i][k] }, v = { re: Mr[i][k + 1], im: Mi[i][k + 1] }, a1 = cmul(cs, v), b1 = cmul(s, u);
          Mr[i][k] = cc * u.re + a1.re; Mi[i][k] = cc * u.im + a1.im; Mr[i][k + 1] = -b1.re + cc * v.re; Mi[i][k + 1] = -b1.im + cc * v.im;
        }
      };
      rightRot(Tr, Ti, rowEnd); rightRot(Zr, Zi, n - 1);
    }
    for (let i = l; i <= hi; i++) { Tr[i][i] += mu.re; Ti[i][i] += mu.im; }
  }
  const values: Cx[] = Array.from({ length: n }, (_, i) => get(i, i));
  const vectors: Cx[][] = [];
  const scale = Math.max(1e-300, ...values.map(cabs));
  for (let k = 0; k < n; k++) {
    const y: Cx[] = new Array(n).fill(null).map(() => ({ re: 0, im: 0 })); y[k] = { re: 1, im: 0 };
    for (let j = k - 1; j >= 0; j--) {
      let sr = 0, si = 0; for (let m2 = j + 1; m2 <= k; m2++) { const p = cmul(get(j, m2), y[m2]); sr += p.re; si += p.im; }
      let den = { re: Tr[j][j] - values[k].re, im: Ti[j][j] - values[k].im };
      if (cabs(den) < 1e-14 * scale) den = { re: 1e-14 * scale, im: 0 };
      y[j] = cdiv({ re: -sr, im: -si }, den);
    }
    const v: Cx[] = Array.from({ length: n }, (_, i) => { let re = 0, im = 0; for (let j = 0; j <= k; j++) { re += Zr[i][j] * y[j].re - Zi[i][j] * y[j].im; im += Zr[i][j] * y[j].im + Zi[i][j] * y[j].re; } return { re, im }; });
    const nr = Math.sqrt(v.reduce((s, c) => s + c.re * c.re + c.im * c.im, 0)) || 1;
    vectors.push(v.map((c) => ({ re: c.re / nr, im: c.im / nr })));
  }
  return { values, vectors };
}

/** Solve the complex linear system M x = b by Gaussian elimination with partial pivoting (M is n x n, modified copy). */
export function csolve(M: Cx[][], b: Cx[]): Cx[] {
  const n = M.length, A = M.map((r, i) => [...r.map((c) => ({ ...c })), { ...b[i] }]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (cabs(A[r][c]) > cabs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]];
    if (cabs(A[c][c]) < 1e-300) A[c][c] = { re: 1e-300, im: 0 };
    for (let r = c + 1; r < n; r++) { const f = cdiv(A[r][c], A[c][c]); for (let j = c; j <= n; j++) { const t = cmul(f, A[c][j]); A[r][j] = { re: A[r][j].re - t.re, im: A[r][j].im - t.im }; } }
  }
  const x = new Array<Cx>(n);
  for (let r = n - 1; r >= 0; r--) { let s = { ...A[r][n] }; for (let j = r + 1; j < n; j++) { const t = cmul(A[r][j], x[j]); s = { re: s.re - t.re, im: s.im - t.im }; } x[r] = cdiv(s, A[r][r]); }
  return x;
}

// ---------------------------------------------------------------- dynamic mode decomposition

export type DmdMethod = 'exact' | 'fb' | 'tls';
export interface DmdOptions { rank: number; dt: number; method?: DmdMethod; amplitudes?: 'first' | 'all'; delays?: number; cache?: { svd?: Svd; stack?: Svd } }
export interface DmdMode { lambda: Cx; omega: Cx; freq: number; growth: number; period: number; amp: Cx; ampAbs: number; phi: Cx[] }
export interface Dmd { rank: number; modes: DmdMode[]; S: number[]; Atilde: Mat }

const cols = (X: Mat, a: number, b: number): Mat => X.map((r) => r.slice(a, b));
function mulMat(A: Mat, B: Mat): Mat { const n = A.length, k = B.length, p = B[0].length; return Array.from({ length: n }, (_, i) => { const row = new Array<number>(p).fill(0); for (let l = 0; l < k; l++) { const a = A[i][l]; if (a !== 0) for (let j = 0; j < p; j++) row[j] += a * B[l][j]; } return row; }); }

/** Pseudo-inverse of a small matrix through its SVD. */
function pinv(A: Mat): Mat {
  const { U, S, V } = svd(A), tol = (S[0] || 0) * Math.max(A.length, A[0].length) * 2.2e-16;
  const m = A.length, n = A[0].length, out: Mat = Array.from({ length: n }, () => new Array<number>(m).fill(0));
  S.forEach((s, k) => { if (s > tol) for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) out[i][j] += (V[k][i] * U[k][j]) / s; });
  return out;
}
function inverse(A: Mat): Mat { return pinv(A); }

/** Matrix square root (principal) of a real matrix through its eigendecomposition; the real part is returned. */
function sqrtm(M: Mat): { R: Mat; complexLeft: number } {
  const n = M.length, { values, vectors } = eig(M);
  const Vm: Cx[][] = Array.from({ length: n }, (_, i) => vectors.map((v) => v[i]));
  const sq = values.map(csqrt);
  // R = V diag(sq) V^{-1}: solve V^T-style systems column by column of the identity
  const R: Mat = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  let imag = 0;
  for (let j = 0; j < n; j++) {
    const e: Cx[] = Array.from({ length: n }, (_, i) => ({ re: i === j ? 1 : 0, im: 0 }));
    const y = csolve(Vm, e).map((c, k) => cmul(c, sq[k]));
    for (let i = 0; i < n; i++) { let re = 0, im = 0; for (let k = 0; k < n; k++) { const p = cmul(Vm[i][k], y[k]); re += p.re; im += p.im; } R[i][j] = re; imag = Math.max(imag, Math.abs(im)); }
  }
  return { R, complexLeft: imag };
}

/** Dynamic mode decomposition of snapshots X (rows = space, columns = time, equal time step dt). */
export function dmd(Xin: Mat, o: DmdOptions): Dmd {
  const d = Math.max(1, Math.round(o.delays ?? 1)), m0 = Xin.length;
  if (Xin[0].length < d + 2) throw new Error('Need at least 3 snapshots after the time delays are stacked.');
  const X = d === 1 ? Xin : embed(Xin, d), m = X.length, nt = X[0].length;
  if (nt < 3) throw new Error('Need at least 3 snapshots.');
  let X1 = cols(X, 0, nt - 1), X2 = cols(X, 1, nt);
  const method = o.method ?? 'exact';
  if (method === 'tls') { // project both onto the leading right singular vectors of the stacked data (Hemati et al. 2017)
    const st = (o.cache && (o.cache.stack ??= svd([...X1, ...X2]))) || svd([...X1, ...X2]), r0 = Math.max(1, Math.min(o.rank, st.S.length)), P = (Y: Mat): Mat => Y.map((row) => { const out = new Array<number>(nt - 1).fill(0); for (let k = 0; k < r0; k++) { let d = 0; for (let j = 0; j < nt - 1; j++) d += row[j] * st.V[k][j]; for (let j = 0; j < nt - 1; j++) out[j] += d * st.V[k][j]; } return out; });
    X1 = P(X1); X2 = P(X2);
  }
  const { U, S, V } = (method !== 'tls' && o.cache && (o.cache.svd ??= svd(X1))) || svd(X1);
  const r = Math.max(1, Math.min(o.rank, S.filter((s) => s > S[0] * 1e-13).length));
  const Ur = U.slice(0, r), Vr = V.slice(0, r), Sr = S.slice(0, r);
  const Um: Mat = Array.from({ length: m }, (_, i) => Ur.map((u) => u[i]));
  const UmT = transpose(Um);
  let Atilde: Mat;
  const P1 = mulMat(UmT, X1), P2 = mulMat(UmT, X2);
  if (method === 'fb') {
    const Af = mulMat(P2, pinv(P1)), Ab = mulMat(P1, pinv(P2));
    Atilde = sqrtm(mulMat(Af, inverse(Ab))).R;
  } else {
    // A~ = U^T X2 V S^-1
    const VS: Mat = Array.from({ length: nt - 1 }, (_, j) => Vr.map((v, k) => v[j] / Sr[k]));
    Atilde = mulMat(P2, VS);
  }
  const { values, vectors } = eig(Atilde);
  // exact modes: Phi = X2 V S^-1 W ; projected-mode fallback for the fb variant uses Phi = U W
  const modes: DmdMode[] = [];
  const phis: Cx[][] = vectors.map((w) => {
    if (method === 'fb') return Array.from({ length: m }, (_, i) => { let re = 0, im = 0; for (let k = 0; k < r; k++) { re += Um[i][k] * w[k].re; im += Um[i][k] * w[k].im; } return { re, im }; });
    // X2 V S^-1 w
    const z = Vr.map((v, k) => ({ re: w[k].re / Sr[k], im: w[k].im / Sr[k] })), t = new Array<Cx>(nt - 1);
    for (let j = 0; j < nt - 1; j++) { let re = 0, im = 0; for (let k = 0; k < r; k++) { re += v_(Vr, k, j) * z[k].re; im += v_(Vr, k, j) * z[k].im; } t[j] = { re, im }; }
    return Array.from({ length: m }, (_, i) => { let re = 0, im = 0; for (let j = 0; j < nt - 1; j++) { re += X2[i][j] * t[j].re; im += X2[i][j] * t[j].im; } return { re, im }; });
  });
  // amplitudes
  let amps: Cx[];
  if ((o.amplitudes ?? 'all') === 'first') amps = ampFit(phis, [X.map((r2) => r2[0])]);
  else amps = ampFitAll(phis, X, values);
  values.forEach((lam, k) => {
    const mag = cabs(lam), ang = Math.atan2(lam.im, lam.re);
    const omega = { re: Math.log(mag || 1e-300) / o.dt, im: ang / o.dt };
    const pn = Math.sqrt(phis[k].reduce((s, c) => s + c.re * c.re + c.im * c.im, 0)) || 1;
    modes.push({ lambda: lam, omega, freq: omega.im / (2 * Math.PI), growth: omega.re, period: omega.im !== 0 ? Math.abs((2 * Math.PI) / omega.im) : Infinity, amp: amps[k], ampAbs: cabs(amps[k]) * pn, phi: phis[k].map((c) => ({ re: c.re / pn, im: c.im / pn })) });
    // amplitudes refer to the unnormalised phi, so keep phi unnormalised for reconstruction
    modes[k].phi = phis[k];
  });
  if (d > 1) for (const md of modes) md.phi = md.phi.slice(0, m0);
  return { rank: r, modes: modes.sort((a, b) => b.ampAbs - a.ampAbs), S, Atilde };
}

/** Stack d consecutive snapshots into one tall snapshot (Hankel / time-delay embedding): column j = [x_j; x_{j+1}; ...; x_{j+d-1}]. */
export function embed(X: Mat, d: number): Mat {
  const nt = X[0].length;
  return Array.from({ length: X.length * d }, (_, r) => { const i = r % X.length, k = Math.floor(r / X.length); return X[i].slice(k, nt - d + 1 + k); });
}
const v_ = (V: Float64Array[], k: number, j: number) => V[k][j];

/** Least-squares amplitudes b with sum_k b_k phi_k ~ x for each given snapshot (complex normal equations with a tiny ridge). */
function ampFit(phis: Cx[][], snaps: number[][]): Cx[] {
  const r = phis.length, m = phis[0].length;
  const G: Cx[][] = Array.from({ length: r }, () => Array.from({ length: r }, () => ({ re: 0, im: 0 })));
  const g: Cx[] = Array.from({ length: r }, () => ({ re: 0, im: 0 }));
  for (let a = 0; a < r; a++) for (let b = 0; b < r; b++) { let re = 0, im = 0; for (let i = 0; i < m; i++) { re += phis[a][i].re * phis[b][i].re + phis[a][i].im * phis[b][i].im; im += phis[a][i].re * phis[b][i].im - phis[a][i].im * phis[b][i].re; } G[a][b] = { re, im }; }
  for (const x of snaps) for (let a = 0; a < r; a++) { let re = 0, im = 0; for (let i = 0; i < m; i++) { re += phis[a][i].re * x[i]; im -= phis[a][i].im * x[i]; } g[a] = { re: g[a].re + re, im: g[a].im + im }; }
  const tr = G.reduce((s, row, i) => s + row[i].re, 0) / r; for (let a = 0; a < r; a++) G[a][a] = { re: G[a][a].re + 1e-12 * tr, im: 0 };
  return csolve(G, g);
}
/** Amplitudes that fit every snapshot: minimise sum_j || x_j - Phi diag(lambda^j) b ||^2. */
function ampFitAll(phis: Cx[][], X: Mat, lambdas: Cx[]): Cx[] {
  const r = phis.length, m = phis[0].length, nt = X[0].length;
  // Gram of phi once; the weighted sum over time of conj(lambda_a^j) lambda_b^j
  const PG: Cx[][] = Array.from({ length: r }, () => Array.from({ length: r }, () => ({ re: 0, im: 0 })));
  for (let a = 0; a < r; a++) for (let b = 0; b < r; b++) { let re = 0, im = 0; for (let i = 0; i < m; i++) { re += phis[a][i].re * phis[b][i].re + phis[a][i].im * phis[b][i].im; im += phis[a][i].re * phis[b][i].im - phis[a][i].im * phis[b][i].re; } PG[a][b] = { re, im }; }
  const pw: Cx[][] = lambdas.map((l) => { const out: Cx[] = [{ re: 1, im: 0 }]; for (let j = 1; j < nt; j++) out.push(cmul(out[j - 1], l)); return out; });
  const G: Cx[][] = Array.from({ length: r }, (_, a) => Array.from({ length: r }, (_, b) => { let re = 0, im = 0; for (let j = 0; j < nt; j++) { const p = cmul({ re: pw[a][j].re, im: -pw[a][j].im }, pw[b][j]); re += p.re; im += p.im; } return cmul(PG[a][b], { re, im }); }));
  // rhs_a = sum_j conj(lambda_a^j) phi_a^H x_j
  const g: Cx[] = Array.from({ length: r }, (_, a) => { let re = 0, im = 0; for (let j = 0; j < nt; j++) { let pr = 0, pi = 0; for (let i = 0; i < m; i++) { pr += phis[a][i].re * X[i][j]; pi -= phis[a][i].im * X[i][j]; } const p = cmul({ re: pw[a][j].re, im: -pw[a][j].im }, { re: pr, im: pi }); re += p.re; im += p.im; } return { re, im }; });
  const tr = G.reduce((s, row, i) => s + row[i].re, 0) / r; for (let a = 0; a < r; a++) G[a][a] = { re: G[a][a].re + 1e-12 * tr, im: G[a][a].im };
  return csolve(G, g);
}

/** Reconstruction (and forecast) x_j = Re sum_k b_k lambda_k^j phi_k for j = 0 .. steps - 1; rows = space. */
export function reconstruct(d: Dmd, m: number, steps: number, use?: number[]): Mat {
  const out: Mat = Array.from({ length: m }, () => new Array<number>(steps).fill(0));
  const ids = use ?? d.modes.map((_, i) => i);
  for (const k of ids) {
    const md = d.modes[k]; let p: Cx = { re: 1, im: 0 };
    for (let j = 0; j < steps; j++) {
      const c = cmul(md.amp, p);
      for (let i = 0; i < m; i++) out[i][j] += c.re * md.phi[i].re - c.im * md.phi[i].im;
      p = cmul(p, md.lambda);
    }
  }
  return out;
}

export const relError = (X: Mat, Y: Mat, n = X[0].length) => { let a = 0, b = 0; for (let i = 0; i < X.length; i++) for (let j = 0; j < n; j++) { a += (X[i][j] - Y[i][j]) ** 2; b += X[i][j] ** 2; } return b > 0 ? Math.sqrt(a / b) : 0; };

// ---------------------------------------------------------------- POD

export interface Pod { S: number[]; energy: number[]; cumulative: number[]; U: Float64Array[]; V: Float64Array[]; mean: number[] }

/** Proper orthogonal decomposition: SVD of the snapshots (optionally with the time mean at every point removed). */
export function pod(X: Mat, removeMean: boolean): Pod {
  const m = X.length, nt = X[0].length, mean = X.map((r) => (removeMean ? r.reduce((a, b) => a + b, 0) / nt : 0));
  const Y = X.map((r, i) => r.map((v) => v - mean[i]));
  const { U, S, V } = svd(Y), tot = S.reduce((a, s) => a + s * s, 0) || 1;
  const energy = S.map((s) => (s * s) / tot); let c = 0;
  void m;
  return { S, energy, cumulative: energy.map((e) => (c += e)), U, V, mean };
}

/**
 * Relative error of the rank-r POD truncation, from the singular values: sqrt(sum_{k>r} s_k^2 / sum s_k^2).
 * It normalises by the sum of the squares of WHATEVER spectrum S you pass. If S holds only the leading modes (a truncated spectrum), the denominator is missing
 * the discarded energy and the error comes out too large; pass the full spectrum, or work out the total energy yourself. A spectrum that contains negative
 * numbers (eigenvalues of a non-positive-semidefinite matrix rather than singular values) is squared like any other, which is almost never what you want.
 */
export const podError = (S: number[], r: number) => { const tot = S.reduce((a, s) => a + s * s, 0) || 1; return Math.sqrt(S.slice(r).reduce((a, s) => a + s * s, 0) / tot); };

// ---------------------------------------------------------------- examples

export interface Example { id: string; name: string; note: string; dt: number; nx: number; ny: number; noise: number; delays: number; truth: string; build: () => Mat }
const grid = (nx: number, nt: number, f: (i: number, j: number) => number): Mat => Array.from({ length: nx }, (_, i) => Array.from({ length: nt }, (_, j) => f(i, j)));

export const EXAMPLES: Example[] = [
  { id: 'waves', name: 'Travelling plus standing wave', dt: 0.1, nx: 128, ny: 1, noise: 0, delays: 2,
    note: 'u(x,t) = sin(3x - 2t) + 0.8 sin(x) cos(3.4t) on 128 points, 200 snapshots 0.1 apart. A standing wave has one spatial shape, so DMD needs time delays (2 here) to see its frequency.',
    truth: 'Two oscillating pairs: angular frequencies 2.0 and 3.4 (0.3183 and 0.5411 per time unit), no growth; rank 4.',
    build: () => grid(128, 200, (i, j) => { const x = (2 * Math.PI * i) / 128, t = 0.1 * j; return Math.sin(3 * x - 2 * t) + 0.8 * Math.sin(x) * Math.cos(3.4 * t); }) },
  { id: 'decay', name: 'Decaying oscillations in 1D', dt: 0.05, nx: 100, ny: 1, noise: 0, delays: 1,
    note: 'Two damped waves on 100 points, 150 snapshots 0.05 apart: e^(-0.2t) [cos(2.5t) sin(pi x) + sin(2.5t) sin(2 pi x)] + 0.6 e^(-0.05t) [cos(6t) sin(3 pi x) + sin(6t) sin(4 pi x)].',
    truth: 'Growth rates -0.2 and -0.05, angular frequencies 2.5 and 6.0 (0.3979 and 0.9549 per time unit); rank 4.',
    build: () => grid(100, 150, (i, j) => { const x = (i + 0.5) / 100, t = 0.05 * j, a = Math.exp(-0.2 * t), b = 0.6 * Math.exp(-0.05 * t); return a * (Math.cos(2.5 * t) * Math.sin(Math.PI * x) + Math.sin(2.5 * t) * Math.sin(2 * Math.PI * x)) + b * (Math.cos(6 * t) * Math.sin(3 * Math.PI * x) + Math.sin(6 * t) * Math.sin(4 * Math.PI * x)); }) },
  { id: 'wake', name: 'Vortex-street-like 2D field', dt: 0.2, nx: 40, ny: 20, noise: 0, delays: 1,
    note: 'A synthetic wake on a 40 x 20 grid: a steady mean flow, a travelling vortex street at angular frequency 2.0 and its second harmonic (4.0), 120 snapshots 0.2 apart. Made up, not a Navier-Stokes solution.',
    truth: 'Frequencies 0, 2.0 and 4.0 (0, 0.3183 and 0.6366 per time unit); rank 5.',
    build: () => { const nx = 40, ny = 20; return grid(nx * ny, 120, (p, j) => { const ix = p % nx, iy = Math.floor(p / nx), x = (ix / (nx - 1)) * 8, y = (iy / (ny - 1)) * 4 - 2, t = 0.2 * j, env = 1 - Math.exp(-x / 2); return 1 - 0.5 * Math.exp(-y * y) * env + env * (Math.exp(-y * y) * Math.sin(1.5 * x - 2 * t) * 0.6 * y + 0.25 * Math.exp(-(y * y) / 2) * Math.cos(3 * x - 4 * t)); }); } },
  { id: 'noisy', name: 'Noisy travelling plus standing wave', dt: 0.1, nx: 128, ny: 1, noise: 20, delays: 2,
    note: 'The first example with 20 % Gaussian noise (of the data spread) added: the optimal threshold should still find the right rank.',
    truth: 'Same as the first example: angular frequencies 2.0 and 3.4, rank 4.', build: () => EXAMPLES[0].build() },
];

export function addNoise(X: Mat, pct: number, seed: number): Mat {
  if (!(pct > 0)) return X;
  let a = seed >>> 0; const u = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const all = X.flat(), mu = all.reduce((s, v) => s + v, 0) / all.length, sd = Math.sqrt(all.reduce((s, v) => s + (v - mu) ** 2, 0) / all.length);
  return X.map((r) => r.map((v) => v + (pct / 100) * sd * Math.sqrt(-2 * Math.log(u() || 1e-12)) * Math.cos(2 * Math.PI * u())));
}
