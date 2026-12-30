// Spin chains: exact diagonalisation of spin-1/2 and spin-1 chains (Lanczos and dense), plus entanglement, correlations,
// level statistics and quench dynamics. Plain TypeScript, no DOM. Units: hbar = 1, spin operators S (for spin 1/2, sigma = 2S).
// H = sum_bonds [Jx SxSx + Jy SySy + Jz SzSz] + J2 * (same on next-nearest neighbours) + sum_i [hx Sx_i + hz Sz_i + D (Sz_i)^2] + hd Sz_1.

// ---------------------------------------------------------------- dense symmetric eigensolver (Householder + QL, after EISPACK/JAMA)
export function symEig(a: Float64Array, n: number, vectors: boolean): { values: Float64Array; vectors: Float64Array | null } {
  const V = Float64Array.from(a), d = new Float64Array(n), e = new Float64Array(n);
  if (n === 1) return { values: Float64Array.of(a[0]), vectors: vectors ? Float64Array.of(1) : null };
  const at = (i: number, j: number) => i * n + j;
  for (let j = 0; j < n; j++) d[j] = V[at(n - 1, j)];
  for (let i = n - 1; i > 0; i--) {
    let scale = 0, h = 0;
    for (let k = 0; k < i; k++) scale += Math.abs(d[k]);
    if (scale === 0) {
      e[i] = d[i - 1];
      for (let j = 0; j < i; j++) { d[j] = V[at(i - 1, j)]; V[at(i, j)] = 0; V[at(j, i)] = 0; }
    } else {
      for (let k = 0; k < i; k++) { d[k] /= scale; h += d[k] * d[k]; }
      let f = d[i - 1], g = Math.sqrt(h); if (f > 0) g = -g;
      e[i] = scale * g; h -= f * g; d[i - 1] = f - g;
      for (let j = 0; j < i; j++) e[j] = 0;
      for (let j = 0; j < i; j++) {
        f = d[j]; V[at(j, i)] = f; g = e[j] + V[at(j, j)] * f;
        for (let k = j + 1; k <= i - 1; k++) { g += V[at(k, j)] * d[k]; e[k] += V[at(k, j)] * f; }
        e[j] = g;
      }
      f = 0;
      for (let j = 0; j < i; j++) { e[j] /= h; f += e[j] * d[j]; }
      const hh = f / (h + h);
      for (let j = 0; j < i; j++) e[j] -= hh * d[j];
      for (let j = 0; j < i; j++) {
        f = d[j]; g = e[j];
        for (let k = j; k <= i - 1; k++) V[at(k, j)] -= f * e[k] + g * d[k];
        d[j] = V[at(i - 1, j)]; V[at(i, j)] = 0;
      }
    }
    d[i] = h;
  }
  if (vectors) {
    for (let i = 0; i < n - 1; i++) {
      V[at(n - 1, i)] = V[at(i, i)]; V[at(i, i)] = 1;
      const h = d[i + 1];
      if (h !== 0) {
        for (let k = 0; k <= i; k++) d[k] = V[at(k, i + 1)] / h;
        for (let j = 0; j <= i; j++) {
          let g = 0;
          for (let k = 0; k <= i; k++) g += V[at(k, i + 1)] * V[at(k, j)];
          for (let k = 0; k <= i; k++) V[at(k, j)] -= g * d[k];
        }
      }
      for (let k = 0; k <= i; k++) V[at(k, i + 1)] = 0;
    }
    for (let j = 0; j < n; j++) { d[j] = V[at(n - 1, j)]; V[at(n - 1, j)] = 0; }
    V[at(n - 1, n - 1)] = 1;
  } else {
    for (let k = 0; k < n; k++) d[k] = V[at(k, k)];
  }
  e[0] = 0;
  tql2(d, e, n, vectors ? V : null);
  return { values: d, vectors: vectors ? V : null };
}

/** Eigenvalues (and optionally vectors, columns of V accumulated onto the matrix given) of a symmetric tridiagonal matrix: d diagonal, e[1..n-1] sub-diagonal (e[0] unused). Sorted ascending. */
export function tql2(d: Float64Array, e: Float64Array, n: number, V: Float64Array | null) {
  for (let i = 1; i < n; i++) e[i - 1] = e[i];
  e[n - 1] = 0;
  let f = 0, tst1 = 0;
  const eps = Math.pow(2, -52);
  for (let l = 0; l < n; l++) {
    tst1 = Math.max(tst1, Math.abs(d[l]) + Math.abs(e[l]));
    let m = l;
    while (m < n) { if (Math.abs(e[m]) <= eps * tst1) break; m++; }
    if (m > l) {
      let iter = 0;
      do {
        iter++;
        let g = d[l], p = (d[l + 1] - g) / (2 * e[l]), r = Math.hypot(p, 1);
        if (p < 0) r = -r;
        d[l] = e[l] / (p + r); d[l + 1] = e[l] * (p + r);
        const dl1 = d[l + 1]; let h = g - d[l];
        for (let i = l + 2; i < n; i++) d[i] -= h;
        f += h;
        p = d[m];
        let c = 1, c2 = c, c3 = c; const el1 = e[l + 1]; let s = 0, s2 = 0;
        for (let i = m - 1; i >= l; i--) {
          c3 = c2; c2 = c; s2 = s;
          g = c * e[i]; h = c * p; r = Math.hypot(p, e[i]);
          e[i + 1] = s * r; s = e[i] / r; c = p / r;
          p = c * d[i] - s * g; d[i + 1] = h + s * (c * g + s * d[i]);
          if (V) for (let k = 0; k < n; k++) { h = V[k * n + i + 1]; V[k * n + i + 1] = s * V[k * n + i] + c * h; V[k * n + i] = c * V[k * n + i] - s * h; }
        }
        p = -s * s2 * c3 * el1 * e[l] / dl1; e[l] = s * p; d[l] = c * p;
      } while (Math.abs(e[l]) > eps * tst1 && iter < 200);
    }
    d[l] += f; e[l] = 0;
  }
  // sort ascending
  for (let i = 0; i < n - 1; i++) {
    let k = i, p = d[i];
    for (let j = i + 1; j < n; j++) if (d[j] < p) { k = j; p = d[j]; }
    if (k !== i) {
      d[k] = d[i]; d[i] = p;
      if (V) for (let j = 0; j < n; j++) { const t = V[j * n + i]; V[j * n + i] = V[j * n + k]; V[j * n + k] = t; }
    }
  }
}

// ---------------------------------------------------------------- random numbers
export function rng(seed: number) {
  let a = seed >>> 0 || 1;
  const u = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return u;
}

// ---------------------------------------------------------------- model
export type Model = {
  S: 0.5 | 1; L: number; periodic: boolean;
  Jx: number; Jy: number; Jz: number; J2: number; hx: number; hz: number; D: number; hd: number;
  /** Bond alternation: neighbour bonds are (1 + alt), (1 - alt), (1 + alt), ... times Jx, Jy, Jz, starting strong at sites 1-2. */
  alt?: number;
};
export const MAX_L = { half: 16, one: 10 };
export function validate(m: Model): string {
  if (!(m.S === 0.5 || m.S === 1)) return 'Choose spin 1/2 or spin 1.';
  if (!Number.isInteger(m.L) || m.L < 2) return 'Use at least 2 sites.';
  if (m.S === 0.5 && m.L > MAX_L.half) return `Spin 1/2 chains are limited to ${MAX_L.half} sites in the browser.`;
  if (m.S === 1 && m.L > MAX_L.one) return `Spin 1 chains are limited to ${MAX_L.one} sites in the browser.`;
  for (const k of ['Jx', 'Jy', 'Jz', 'J2', 'hx', 'hz', 'D', 'hd'] as const) if (!Number.isFinite(m[k])) return `Type a number for ${k}.`;
  if (m.alt !== undefined && !Number.isFinite(m.alt)) return 'Type a number for the bond alternation.';
  if (m.alt && m.periodic && m.L % 2) return 'Alternating bonds on a ring need an even number of sites.';
  if (m.L === 2 && m.periodic) return 'A periodic chain needs at least 3 sites (2 sites would double the bond). Use open ends for 2 sites.';
  return '';
}
export const conservesSz = (m: Model) => m.hx === 0 && Math.abs(m.Jx - m.Jy) < 1e-14;

type Op = number[][][]; // op[a] = list of [aNew, value] for old digit a
function ops(S: number) {
  const d = Math.round(2 * S + 1), sz: Op = [], sp: Op = [], sm: Op = [], sx: Op = [], sz2: Op = [];
  for (let a = 0; a < d; a++) {
    const m = S - a;
    sz[a] = [[a, m]]; sz2[a] = [[a, m * m]];
    sp[a] = a > 0 ? [[a - 1, Math.sqrt(S * (S + 1) - m * (m + 1))]] : [];
    sm[a] = a < d - 1 ? [[a + 1, Math.sqrt(S * (S + 1) - m * (m - 1))]] : [];
    sx[a] = [...sp[a], ...sm[a]].map(([b, v]) => [b, v / 2]);
  }
  return { d, sz, sp, sm, sx, sz2 };
}
type Term = { c: number; i: number; A: Op; j: number; B: Op | null };
function termsOf(m: Model): Term[] {
  const o = ops(m.S), T: Term[] = [], L = m.L;
  const bond = (i: number, j: number, w: number) => {
    const pp = (m.Jx + m.Jy) / 4 * w, qq = (m.Jx - m.Jy) / 4 * w;
    if (pp) { T.push({ c: pp, i, A: o.sp, j, B: o.sm }); T.push({ c: pp, i, A: o.sm, j, B: o.sp }); }
    if (qq) { T.push({ c: qq, i, A: o.sp, j, B: o.sp }); T.push({ c: qq, i, A: o.sm, j, B: o.sm }); }
    if (m.Jz * w) T.push({ c: m.Jz * w, i, A: o.sz, j, B: o.sz });
  };
  for (let i = 0; i < L; i++) {
    const w = 1 + (i % 2 ? -1 : 1) * (m.alt ?? 0);
    if (i + 1 < L) bond(i, i + 1, w); else if (m.periodic && L > 2) bond(i, 0, w);
    if (m.J2) { if (i + 2 < L) bond(i, i + 2, m.J2); else if (m.periodic && L > 4) bond(i, (i + 2) % L, m.J2); }
    if (m.hx) T.push({ c: m.hx, i, A: o.sx, j: -1, B: null });
    const hz = m.hz + (i === 1 ? m.hd : 0);
    if (hz) T.push({ c: hz, i, A: o.sz, j: -1, B: null });
    if (m.D) T.push({ c: m.D, i, A: o.sz2, j: -1, B: null });
  }
  return T;
}

// ---------------------------------------------------------------- basis: digit a = S - m, site 0 most significant
export type Basis = { L: number; d: number; n: number; states: Int32Array; index: Int32Array; label: string; S: number };
export function makeBasis(S: number, L: number, mz2: number | null): Basis {
  const d = Math.round(2 * S + 1), total = d ** L;
  const K = mz2 === null ? null : Math.round(L * S - mz2 / 2); // sum of digits
  const index = new Int32Array(total).fill(-1);
  const list: number[] = [];
  for (let s = 0; s < total; s++) {
    if (K !== null) { let x = s, sum = 0; for (let i = 0; i < L; i++) { sum += x % d; x = (x - (x % d)) / d; } if (sum !== K) continue; }
    index[s] = list.length; list.push(s);
  }
  return { L, d, n: list.length, states: Int32Array.from(list), index, S, label: mz2 === null ? 'all sectors' : `total Sz = ${fmtHalf(mz2)}` };
}
const fmtHalf = (mz2: number) => (mz2 % 2 === 0 ? String(mz2 / 2) : `${mz2}/2`);

export type CSR = { n: number; diag: Float64Array; ptr: Int32Array; col: Int32Array; val: Float64Array; norm: number };
export function buildH(m: Model, B: Basis): CSR {
  const T = termsOf(m), L = m.L, d = B.d, pw = new Array(L).fill(0).map((_, i) => d ** (L - 1 - i));
  const diag = new Float64Array(B.n), ptr = new Int32Array(B.n + 1);
  const cols: number[] = [], vals: number[] = [];
  for (let r = 0; r < B.n; r++) {
    const s = B.states[r];
    for (const t of T) {
      const a = Math.floor(s / pw[t.i]) % d;
      if (t.B === null) {
        for (const [a2, v] of t.A[a]) {
          if (a2 === a) diag[r] += t.c * v;
          else { const s2 = s + (a2 - a) * pw[t.i], r2 = B.index[s2]; if (r2 >= 0) { cols.push(r2); vals.push(t.c * v); } }
        }
      } else {
        const b = Math.floor(s / pw[t.j]) % d;
        for (const [a2, v] of t.A[a]) for (const [b2, w] of t.B[b]) {
          if (a2 === a && b2 === b) diag[r] += t.c * v * w;
          else { const s2 = s + (a2 - a) * pw[t.i] + (b2 - b) * pw[t.j], r2 = B.index[s2]; if (r2 >= 0) { cols.push(r2); vals.push(t.c * v * w); } }
        }
      }
    }
    ptr[r + 1] = cols.length;
  }
  let norm = 0;
  for (let r = 0; r < B.n; r++) { let s = Math.abs(diag[r]); for (let k = ptr[r]; k < ptr[r + 1]; k++) s += Math.abs(vals[k]); norm = Math.max(norm, s); }
  return { n: B.n, diag, ptr, col: Int32Array.from(cols), val: Float64Array.from(vals), norm };
}
export function matvec(H: CSR, x: Float64Array, y: Float64Array) {
  for (let r = 0; r < H.n; r++) {
    let s = H.diag[r] * x[r];
    for (let k = H.ptr[r], e = H.ptr[r + 1]; k < e; k++) s += H.val[k] * x[H.col[k]];
    y[r] = s;
  }
}
export function toDense(H: CSR): Float64Array {
  const a = new Float64Array(H.n * H.n);
  for (let r = 0; r < H.n; r++) { a[r * H.n + r] += H.diag[r]; for (let k = H.ptr[r]; k < H.ptr[r + 1]; k++) a[r * H.n + H.col[k]] += H.val[k]; }
  return a;
}

// ---------------------------------------------------------------- Lanczos (full re-orthogonalisation) for the lowest k levels
export type Low = { values: number[]; vectors: Float64Array[] | null; dense: boolean; iterations: number; converged: boolean };
export function lowest(H: CSR, k: number, vectors: boolean, seed = 1, denseMax = 700): Low {
  const n = H.n;
  if (n <= denseMax) {
    const r = symEig(toDense(H), n, vectors), kk = Math.min(k, n);
    return { values: Array.from(r.values.slice(0, kk)), vectors: vectors ? Array.from({ length: kk }, (_, c) => Float64Array.from({ length: n }, (_, i) => r.vectors![i * n + c])) : null, dense: true, iterations: 0, converged: true };
  }
  const u = rng(seed), mMax = Math.max(40, Math.min(300, Math.floor(1.2e7 / n))), V: Float64Array[] = [];
  let v = new Float64Array(n); for (let i = 0; i < n; i++) v[i] = u() - 0.5;
  let nv = Math.hypot(...[0]) || 0; nv = 0; for (let i = 0; i < n; i++) nv += v[i] * v[i]; nv = Math.sqrt(nv); for (let i = 0; i < n; i++) v[i] /= nv;
  const alpha: number[] = [], beta: number[] = [0], w = new Float64Array(n);
  let theta: Float64Array | null = null, S: Float64Array | null = null, conv = false, m = 0;
  const kk = Math.min(k, n), tol = 1e-10 * Math.max(1, H.norm);
  const solveT = (mm: number) => {
    const dd = Float64Array.from(alpha.slice(0, mm)), ee = new Float64Array(mm), Z = new Float64Array(mm * mm);
    for (let i = 0; i < mm; i++) Z[i * mm + i] = 1;
    for (let i = 1; i < mm; i++) ee[i] = beta[i];
    tql2(dd, ee, mm, Z); theta = dd; S = Z;
  };
  for (let j = 0; j < mMax; j++) {
    V.push(v); matvec(H, v, w);
    let a = 0; for (let i = 0; i < n; i++) a += w[i] * v[i];
    alpha.push(a);
    for (let pass = 0; pass < 2; pass++) for (let q = 0; q < V.length; q++) { const vq = V[q]; let dot = 0; for (let i = 0; i < n; i++) dot += w[i] * vq[i]; for (let i = 0; i < n; i++) w[i] -= dot * vq[i]; }
    let b = 0; for (let i = 0; i < n; i++) b += w[i] * w[i]; b = Math.sqrt(b);
    m = j + 1;
    const last = b < 1e-11 * Math.max(1, H.norm) || m === mMax;
    if ((m >= kk + 2 && m % 6 === 0) || last) {
      solveT(m);
      let ok = m >= kk; for (let i = 0; i < Math.min(kk, m) && ok; i++) if (Math.abs(b * S![(m - 1) * m + i]) > tol) ok = false;
      if (ok || b < 1e-11 * Math.max(1, H.norm)) { conv = true; break; }
      if (last) break;
    }
    beta.push(b); v = new Float64Array(n); for (let i = 0; i < n; i++) v[i] = w[i] / b;
  }
  const kOut = Math.min(kk, m), values = Array.from(theta!.slice(0, kOut));
  let vecs: Float64Array[] | null = null;
  if (vectors) {
    vecs = [];
    for (let c = 0; c < kOut; c++) { const x = new Float64Array(n); for (let q = 0; q < m; q++) { const s = S![q * m + c]; const vq = V[q]; for (let i = 0; i < n; i++) x[i] += s * vq[i]; } let nn = 0; for (let i = 0; i < n; i++) nn += x[i] * x[i]; nn = Math.sqrt(nn); for (let i = 0; i < n; i++) x[i] /= nn; vecs.push(x); }
  }
  return { values, vectors: vecs, dense: false, iterations: m, converged: conv };
}

// ---------------------------------------------------------------- observables
/** Entanglement entropy S(l) of the first l sites, l = 1..L-1 (natural log), for a real state in the basis. */
export function entropyCuts(B: Basis, psi: Float64Array): number[] {
  const { L, d } = B, out: number[] = new Array(L - 1).fill(0);
  for (let l = 1; l <= Math.floor(L / 2); l++) {
    const dA = d ** l, dB = d ** (L - l), M = new Float64Array(dA * dB);
    for (let r = 0; r < B.n; r++) { const s = B.states[r]; M[Math.floor(s / dB) * dB + (s % dB)] = psi[r]; }
    out[l - 1] = out[L - l - 1] = entropyOfMatrix(M, dA, dB);
  }
  return out;
}
/** Von Neumann entropy of a (real) matrix M with unit Frobenius norm: -sum s^2 ln s^2 over singular values s. */
export function entropyOfMatrix(M: Float64Array, dA: number, dB: number): number {
  const small = Math.min(dA, dB), G = new Float64Array(small * small);
  if (dA <= dB) { for (let i = 0; i < dA; i++) for (let j = i; j < dA; j++) { let s = 0; for (let k = 0; k < dB; k++) s += M[i * dB + k] * M[j * dB + k]; G[i * dA + j] = G[j * dA + i] = s; } }
  else { for (let i = 0; i < dB; i++) for (let j = i; j < dB; j++) { let s = 0; for (let k = 0; k < dA; k++) s += M[k * dB + i] * M[k * dB + j]; G[i * dB + j] = G[j * dB + i] = s; } }
  const ev = symEig(G, small, false).values; let S = 0;
  for (const x of ev) if (x > 1e-14) S -= x * Math.log(x);
  return S;
}
/** Fit S(l) = (c/3) ln[(L/pi) sin(pi l/L)] + const (periodic) or (c/6) ln[(2L/pi) sin(pi l/L)] + const (open) for the central charge c. */
export function fitCentralCharge(S: number[], L: number, periodic: boolean, skipEnds = 1) {
  const xs: number[] = [], ys: number[] = [];
  for (let l = 1; l < L; l++) { if (l <= skipEnds - 1 || l >= L - skipEnds + 1) continue; xs.push(Math.log((periodic ? L : 2 * L) / Math.PI * Math.sin(Math.PI * l / L))); ys.push(S[l - 1]); }
  const n = xs.length, mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
  let sxx = 0, sxy = 0, syy = 0; for (let i = 0; i < n; i++) { sxx += (xs[i] - mx) ** 2; sxy += (xs[i] - mx) * (ys[i] - my); syy += (ys[i] - my) ** 2; }
  const slope = sxy / sxx, off = my - slope * mx, r2 = syy > 0 ? sxy * sxy / (sxx * syy) : 1;
  return { c: slope * (periodic ? 3 : 6), offset: off, r2, points: n };
}
function apply2(B: Basis, psi: Float64Array, i: number, j: number, A: Op, Bo: Op, re?: Float64Array): number {
  // <psi| A_i B_j |psi>
  const d = B.d, L = B.L, pi = d ** (L - 1 - i), pj = d ** (L - 1 - j);
  let tot = 0;
  for (let r = 0; r < B.n; r++) {
    const s = B.states[r], a = Math.floor(s / pi) % d, b = Math.floor(s / pj) % d;
    for (const [a2, v] of A[a]) { if (i === j) { for (const [b2, w] of Bo[a2]) { const s2 = s + (b2 - a) * pi, r2 = B.index[s2]; if (r2 >= 0) tot += psi[r] * psi[r2] * v * w; } continue; } for (const [b2, w] of Bo[b]) { const s2 = s + (a2 - a) * pi + (b2 - b) * pj, r2 = B.index[s2]; if (r2 >= 0) tot += psi[r] * psi[r2] * v * w; } }
  }
  return tot;
}
/** <Sz_i Sz_j> and the transverse <(S+_i S-_j + S-_i S+_j)/2> (or <Sx_i Sx_j> without Sz conservation) for j = 0..L-1, i = site. */
export function correlations(B: Basis, psi: Float64Array, site: number, transverse: 'xy' | 'xx') {
  const o = ops(B.S), zz: number[] = [], tr: number[] = [];
  for (let j = 0; j < B.L; j++) {
    zz.push(apply2(B, psi, site, j, o.sz, o.sz));
    tr.push(transverse === 'xy' ? 0.5 * (apply2(B, psi, site, j, o.sp, o.sm) + apply2(B, psi, site, j, o.sm, o.sp)) : apply2(B, psi, site, j, o.sx, o.sx));
  }
  return { zz, tr };
}
export function siteMoments(B: Basis, psi: Float64Array) {
  const o = ops(B.S), sz: number[] = [], sx: number[] = [];
  for (let i = 0; i < B.L; i++) { sz.push(apply1(B, psi, i, o.sz)); sx.push(apply1(B, psi, i, o.sx)); }
  return { sz, sx };
}
function apply1(B: Basis, psi: Float64Array, i: number, A: Op): number {
  const d = B.d, p = d ** (B.L - 1 - i); let tot = 0;
  for (let r = 0; r < B.n; r++) { const s = B.states[r], a = Math.floor(s / p) % d; for (const [a2, v] of A[a]) { const r2 = B.index[s + (a2 - a) * p]; if (r2 >= 0) tot += psi[r] * psi[r2] * v; } }
  return tot;
}
/** Mean of min(r, 1/r) over the middle two-thirds of the sorted levels, r = (E_{n+1}-E_n)/(E_n-E_{n-1}). Poisson 0.3863, GOE 0.5307, GUE 0.5996. */
export function levelRatio(E: ArrayLike<number>, frac = 2 / 3) {
  const n = E.length, lo = Math.floor(n * (1 - frac) / 2), hi = n - lo; let s = 0, c = 0;
  for (let i = Math.max(lo, 1); i < hi - 1; i++) { const a = E[i] - E[i - 1], b = E[i + 1] - E[i]; if (a > 1e-10 && b > 1e-10) { s += Math.min(a / b, b / a); c++; } }
  return c ? { value: s / c, count: c } : null;
}

// ---------------------------------------------------------------- one full analysis
export type Analysis = {
  model: Model; dim: number; sector: string; levels: number[]; e0: number; e0PerSite: number; gap: number | null; spinGap: number | null;
  method: string; converged: boolean; iterations: number; ent: number[] | null; central: ReturnType<typeof fitCentralCharge> | null;
  zz: number[] | null; tr: number[] | null; trLabel: string; sz: number[] | null; sx: number[] | null; magSz: number | null; ratio: { value: number; count: number } | null; ratioNote: string; allLevels: number[] | null;
  mz2: number | null;
};
export type Opts = { mz2?: number | 'auto'; k?: number; ent?: boolean; corr?: boolean; ratio?: boolean; spinGap?: boolean; site?: number; seed?: number };
export function autoSector(m: Model): number | null { if (!conservesSz(m)) return null; return Math.round(2 * m.S * m.L) % 2; }
export function analyse(m: Model, o: Opts = {}): Analysis {
  const bad = validate(m); if (bad) throw new Error(bad);
  const cons = conservesSz(m);
  let mz2: number | null = null;
  if (cons) { const auto = o.mz2 === undefined || o.mz2 === 'auto'; mz2 = auto ? autoSector(m) : o.mz2;
    // A z field moves the ground state to the sector with the spin pointing against it: walk towards that side while the lowest level keeps falling.
    if (auto && (m.hz !== 0 || m.hd !== 0)) {
      const top = Math.round(2 * m.S * m.L), dir = (m.hz !== 0 ? m.hz : m.hd) > 0 ? -2 : 2, e = (z: number) => lowest(buildH(m, makeBasis(m.S, m.L, z)), 1, false, o.seed ?? 1, 700).values[0];
      let cur = mz2!, ec = e(cur);
      for (let it = 0; it < top; it++) { const nx = cur + dir; if (Math.abs(nx) > top) break; const en = e(nx); if (en < ec - 1e-12) { cur = nx; ec = en; } else break; }
      mz2 = cur;
    }
    if (Math.abs(mz2!) > 2 * m.S * m.L || ((mz2! + 2 * m.S * m.L) % 2 !== 0)) throw new Error(`Total Sz = ${mz2! / 2} is not possible for ${m.L} spin-${m.S === 1 ? '1' : '1/2'} sites.`); }
  const B = makeBasis(m.S, m.L, mz2), H = buildH(m, B), want = Math.max(1, Math.min(o.k ?? 4, B.n));
  const needVec = !!(o.ent || o.corr);
  let allLevels: number[] | null = null, low: Low, ratioNote = '';
  const wantRatio = !!o.ratio && B.n >= 12;
  const denseCap = wantRatio ? 1500 : 700;
  if (wantRatio && B.n <= denseCap) {
    const r = symEig(toDense(H), B.n, needVec); allLevels = Array.from(r.values);
    low = { values: allLevels.slice(0, want), vectors: needVec ? [Float64Array.from({ length: B.n }, (_, i) => r.vectors![i * B.n])] : null, dense: true, iterations: 0, converged: true };
  } else {
    low = lowest(H, want, needVec, o.seed ?? 1, 700);
    if (wantRatio) ratioNote = `The level-spacing ratio needs every level, so the sector must have at most ${denseCap} states (this one has ${B.n}); use fewer sites.`;
  }
  const E = low.values, e0 = E[0];
  let gap: number | null = null;
  if (E.length > 1) gap = E[1] - E[0];
  let spinGap: number | null = null;
  if (o.spinGap && cons && mz2 !== null && mz2 + 2 <= 2 * m.S * m.L) {
    const B2 = makeBasis(m.S, m.L, mz2 + 2), l2 = lowest(buildH(m, B2), 1, false, o.seed ?? 1, 700); spinGap = l2.values[0] - e0;
  }
  const out: Analysis = { model: m, dim: B.n, sector: B.label, levels: E, e0, e0PerSite: e0 / m.L, gap, spinGap, method: low.dense ? 'full diagonalisation' : `Lanczos (${low.iterations} steps)`, converged: low.converged, iterations: low.iterations, ent: null, central: null, zz: null, tr: null, trLabel: cons ? 'transverse <(S+S- + S-S+)/2>' : '<Sx Sx>', sz: null, sx: null, magSz: null, ratio: null, ratioNote, allLevels, mz2 };
  if (wantRatio && allLevels) out.ratio = levelRatio(allLevels);
  if (needVec && low.vectors) {
    const psi = low.vectors[0];
    if (o.ent) { out.ent = entropyCuts(B, psi); out.central = m.L >= 6 ? fitCentralCharge(out.ent, m.L, m.periodic) : null; }
    if (o.corr) {
      const c = correlations(B, psi, Math.min(o.site ?? 0, m.L - 1), cons ? 'xy' : 'xx'); out.zz = c.zz; out.tr = c.tr;
      const mo = siteMoments(B, psi); out.sz = mo.sz; out.sx = mo.sx; out.magSz = mo.sz.reduce((a, b) => a + b, 0) / m.L;
    }
  }
  return out;
}

export type Preset = { id: string; name: string; S: 0.5 | 1; periodic: boolean; L: number; p: Partial<Model>; note: string };
export const PRESETS: Preset[] = [
  { id: 'heis', name: 'Heisenberg chain (periodic, L = 14)', S: 0.5, periodic: true, L: 14, p: { Jx: 1, Jy: 1, Jz: 1 }, note: 'Spin-1/2 antiferromagnet. Ground-state energy per site tends to 1/4 - ln 2 = -0.4431 (Bethe, 1931); gapless, central charge 1.' },
  { id: 'xx', name: 'XX chain (periodic, L = 16)', S: 0.5, periodic: true, L: 16, p: { Jx: 1, Jy: 1, Jz: 0 }, note: 'Free fermions: Jz = 0. Central charge 1.' },
  { id: 'tfim', name: 'Transverse-field Ising, critical (periodic, L = 16)', S: 0.5, periodic: true, L: 16, p: { Jx: 0, Jy: 0, Jz: -4, hx: -2 }, note: 'H = -sum sigma^z sigma^z - g sum sigma^x with sigma = 2S and g = 1 (Jz = -4, hx = -2g). Critical point of the Ising universality class: central charge 1/2.' },
  { id: 'tfim-g2', name: 'Transverse-field Ising, paramagnet g = 2 (L = 14)', S: 0.5, periodic: true, L: 14, p: { Jx: 0, Jy: 0, Jz: -4, hx: -4 }, note: 'Gapped paramagnet: gap 2(g - 1) = 2 in sigma units.' },
  { id: 'xxz', name: 'XXZ chain with Delta = 0.5 (open, L = 14)', S: 0.5, periodic: false, L: 14, p: { Jx: 1, Jy: 1, Jz: 0.5 }, note: 'Gapless for -1 < Delta <= 1 (Luttinger liquid); open ends give a visible even-odd pattern in the entropy.' },
  { id: 'j1j2', name: 'J1-J2 chain at J2 = 0.5 (periodic, L = 14)', S: 0.5, periodic: true, L: 14, p: { Jx: 1, Jy: 1, Jz: 1, J2: 0.5 }, note: 'Majumdar-Ghosh point: the ground state is a product of singlets, energy per site -3/8.' },
  { id: 'dimer', name: 'Dimerised chain, alternation 0.11 (periodic, L = 14)', S: 0.5, periodic: true, L: 14, p: { Jx: 1, Jy: 1, Jz: 1, alt: 0.11 }, note: 'Bonds alternate between 1.11 J and 0.89 J, as in a spin-Peierls material. The alternation opens a spin gap; at 14 sites it is still above its long-chain value of about 0.38 J.' },
  { id: 'chaos', name: 'Chaotic XXZ with a defect (open, L = 12)', S: 0.5, periodic: false, L: 12, p: { Jx: 1, Jy: 1, Jz: 0.5, J2: 0.5, hd: 0.9 }, note: 'Next-nearest couplings plus a field on site 2 break integrability and the reflection symmetry: the level-spacing ratio moves from Poisson (0.386) towards GOE (0.531).' },
  { id: 'aklt', name: 'Spin-1 AKLT-like chain (open, L = 8)', S: 1, periodic: false, L: 8, p: { Jx: 1, Jy: 1, Jz: 1 }, note: 'Spin-1 Heisenberg (Haldane) chain: gapped, with a gap of about 0.41 J in the thermodynamic limit.' },
  { id: 'heis-field', name: 'Heisenberg ring with a uniform field (L = 5, h = 1 in sigma units)', S: 0.5, periodic: true, L: 5, p: { Jx: 4, Jy: 4, Jz: 4, hz: 2 }, note: 'H = sum sigma.sigma + h sum sigma^z with h = 1 (sigma = 2S; set Couplings in to Pauli matrices to read it as Jx = Jy = Jz = 1, hz = 1). An odd ring has total spin 1/2, so the field lowers the ground energy from -7.4721 to -8.4721 (an even ring is a singlet and does not feel it: -11.2111 for 6 sites).' },
];
/** Pauli-sigma convention for spin 1/2 (as in most papers): H = sum Jx sx sx + ... + hx sum sx + hz sum sz, with sigma = 2 S. Converts a model entered in sigma units to the S units used inside: couplings (J, D) times 4, fields times 2 (the next-nearest ratio J2 is unchanged). */
export const SIGMA_FACTOR: Record<'Jx' | 'Jy' | 'Jz' | 'J2' | 'hx' | 'hz' | 'D' | 'hd' | 'alt', number> = { Jx: 4, Jy: 4, Jz: 4, J2: 1, alt: 1, hx: 2, hz: 2, D: 4, hd: 2 };
export const fromSigma = (m: Model): Model => { const o = { ...m }; for (const k of Object.keys(SIGMA_FACTOR) as (keyof typeof SIGMA_FACTOR)[]) { const v = m[k]; if (v !== undefined) o[k] = v * SIGMA_FACTOR[k]; }; return o; };
export const toSigma = (m: Model): Model => { const o = { ...m }; for (const k of Object.keys(SIGMA_FACTOR) as (keyof typeof SIGMA_FACTOR)[]) { const v = m[k]; if (v !== undefined) o[k] = v / SIGMA_FACTOR[k]; }; return o; };
export const modelFrom = (S: 0.5 | 1, L: number, periodic: boolean, p: Partial<Model>): Model => ({ S, L, periodic, Jx: 0, Jy: 0, Jz: 0, J2: 0, hx: 0, hz: 0, D: 0, hd: 0, alt: 0, ...p });

// ---------------------------------------------------------------- real-time quench
export type QuenchInit = 'neel' | 'xpol' | 'wall';
export type Quench = { t: number[]; stagger: number[]; sz0: number[]; ent: number[]; loschmidt: number[]; energy: number[]; szGrid: number[][] };
function lanczosStep(H: CSR, x: Float64Array, dt: number, m: number): { re: Float64Array; im: Float64Array } {
  const n = H.n; let nrm = 0; for (let i = 0; i < n; i++) nrm += x[i] * x[i]; nrm = Math.sqrt(nrm);
  const re = new Float64Array(n), im = new Float64Array(n);
  if (nrm < 1e-300) return { re, im };
  const V: Float64Array[] = [], al: number[] = [], be: number[] = [0], w = new Float64Array(n);
  let v = Float64Array.from(x, (z) => z / nrm), mm = 0;
  for (let j = 0; j < Math.min(m, n); j++) {
    V.push(v); matvec(H, v, w);
    let a = 0; for (let i = 0; i < n; i++) a += w[i] * v[i]; al.push(a);
    for (let q = 0; q < V.length; q++) { let dot = 0; for (let i = 0; i < n; i++) dot += w[i] * V[q][i]; for (let i = 0; i < n; i++) w[i] -= dot * V[q][i]; }
    let b = 0; for (let i = 0; i < n; i++) b += w[i] * w[i]; b = Math.sqrt(b); mm = j + 1;
    if (b < 1e-12) break; be.push(b); v = Float64Array.from(w, (z) => z / b);
  }
  const dd = Float64Array.from(al), ee = new Float64Array(mm), Z = new Float64Array(mm * mm);
  for (let i = 0; i < mm; i++) Z[i * mm + i] = 1; for (let i = 1; i < mm; i++) ee[i] = be[i];
  tql2(dd, ee, mm, Z);
  for (let q = 0; q < mm; q++) {
    let cr = 0, ci = 0; for (let k = 0; k < mm; k++) { const z = Z[q * mm + k] * Z[0 * mm + k]; cr += z * Math.cos(dd[k] * dt); ci -= z * Math.sin(dd[k] * dt); }
    cr *= nrm; ci *= nrm; const vq = V[q];
    for (let i = 0; i < n; i++) { re[i] += cr * vq[i]; im[i] += ci * vq[i]; }
  }
  return { re, im };
}
export function quench(m: Model, init: QuenchInit, tEnd: number, nt: number, cut?: number): Quench {
  const bad = validate(m); if (bad) throw new Error(bad);
  const cons = conservesSz(m), L = m.L, d = Math.round(2 * m.S + 1);
  if (m.S !== 0.5) throw new Error('Quench dynamics is available for spin 1/2.');
  if (L > 14) throw new Error('Quench dynamics is limited to 14 sites.');
  if (init === 'xpol' && L > 12) throw new Error('The x-polarised start needs the whole space: use 12 sites or fewer.');
  // digits: 0 = up
  const digits = (init === 'neel' ? Array.from({ length: L }, (_, i) => i % 2) : init === 'wall' ? Array.from({ length: L }, (_, i) => (i < L / 2 ? 0 : 1)) : null);
  const sumK = digits ? digits.reduce((a, b) => a + b, 0) : 0;
  const mz2 = cons || init !== 'xpol' ? (digits ? L - 2 * sumK : null) : null;
  if (init !== 'xpol' && !cons) throw new Error('This Hamiltonian does not conserve total Sz; use the x-polarised start, or set the x field to 0.');
  const B = makeBasis(0.5, L, init === 'xpol' ? null : mz2), H = buildH(m, B), o = ops(0.5);
  let psi = new Float64Array(B.n);
  if (init === 'xpol') psi.fill(1 / Math.sqrt(B.n)); else { let s = 0; for (const x of digits!) s = s * 2 + x; psi[B.index[s]] = 1; }
  const psi0 = Float64Array.from(psi);
  let re = psi, im = new Float64Array(B.n);
  const ct = cut ?? Math.floor(L / 2), out: Quench = { t: [], stagger: [], sz0: [], ent: [], loschmidt: [], energy: [], szGrid: [] };
  const rec = (t: number) => {
    const n = B.n, sz: number[] = [];
    for (let i = 0; i < L; i++) {
      const p = 2 ** (L - 1 - i); let s = 0;
      for (let r = 0; r < n; r++) { const a = Math.floor(B.states[r] / p) % 2; s += (re[r] * re[r] + im[r] * im[r]) * (a === 0 ? 0.5 : -0.5); }
      sz.push(s);
    }
    out.t.push(t); out.szGrid.push(sz); out.sz0.push(sz[0]);
    out.stagger.push(sz.reduce((a, b, i) => a + (i % 2 ? -b : b), 0) / L);
    // overlap and energy
    let ovR = 0, ovI = 0; for (let r = 0; r < n; r++) { ovR += psi0[r] * re[r]; ovI += psi0[r] * im[r]; }
    out.loschmidt.push(ovR * ovR + ovI * ovI);
    const hr = new Float64Array(n), hi = new Float64Array(n); matvec(H, re, hr); matvec(H, im, hi);
    let en = 0; for (let r = 0; r < n; r++) en += re[r] * hr[r] + im[r] * hi[r]; out.energy.push(en);
    // entropy through the real embedding [[A,-B],[B,A]]
    const dA = 2 ** ct, dB = 2 ** (L - ct), R = new Float64Array(4 * dA * dB), W = 2 * dB;
    for (let r = 0; r < n; r++) { const s = B.states[r], i = Math.floor(s / dB), j = s % dB; R[i * W + j] = re[r]; R[i * W + dB + j] = -im[r]; R[(dA + i) * W + j] = im[r]; R[(dA + i) * W + dB + j] = re[r]; }
    out.ent.push(entropyOfMatrix(R, 2 * dA, 2 * dB) / 2);
  };
  void d; void o;
  rec(0);
  const dt = tEnd / nt, subs = Math.max(1, Math.ceil(H.norm * dt / 8));
  for (let s = 1; s <= nt; s++) {
    for (let q = 0; q < subs; q++) {
      const a = lanczosStep(H, re, dt / subs, 32), b = lanczosStep(H, im, dt / subs, 32);
      // U(a + i b) = Ua + i Ub
      const nr = new Float64Array(B.n), ni = new Float64Array(B.n);
      for (let i = 0; i < B.n; i++) { nr[i] = a.re[i] - b.im[i]; ni[i] = a.im[i] + b.re[i]; }
      re = nr; im = ni;
    }
    rec(s * dt);
  }
  return out;
}

/** Exact reference: spectrum of the transverse-field Ising ring H = -J sum sz sz - g sum sx (Pauli) from free fermions, L sites, all sectors. */
export function tfimExact(L: number, J: number, g: number, periodic: boolean): number[] {
  // even-parity sector uses antiperiodic momenta k = (2n+1) pi / L, odd sector periodic k = 2 n pi / L.
  if (!periodic) throw new Error('only periodic');
  const sector = (anti: boolean) => {
    const eps: number[] = [];
    for (let n = 0; n < L; n++) { const k = ((anti ? 2 * n + 1 : 2 * n) * Math.PI) / L; eps.push(2 * Math.sqrt(J * J + g * g - 2 * J * g * Math.cos(k))); }
    return eps;
  };
  const gs: number[] = [];
  const evenEps = sector(true), oddEps = sector(false);
  gs.push(-evenEps.reduce((a, b) => a + b, 0) / 2); // even parity ground state (even fermion number)
  // odd sector: the k = 0 mode energy 2(J - g) enters with sign
  const e0 = oddEps.reduce((a, b, i) => a + (i === 0 ? 0 : b), 0);
  gs.push(-e0 / 2 - (g - J)); // odd-parity ground state (k=0 mode: eps0 = 2(g-J) with sign)
  return gs;
}
