// DMRG solver: finite-size two-site density-matrix renormalisation group with matrix product states (MPS) and operators (MPO)
// for open spin-1/2 and spin-1 chains. Plain TypeScript, no DOM. Real arithmetic only (all models here have real matrices).
// Hamiltonian (spin operators S, hbar = 1; the same convention as spin-chains.ts):
//   H = sum_i [Jx SxSx + Jy SySy + Jz SzSz + bq (S.S)^2]_(i,i+1) + J2 * [Jx SxSx + Jy SySy + Jz SzSz]_(i,i+2)
//       + sum_i [hx Sx_i + hz Sz_i + D (Sz_i)^2] + hd Sz_1
// The bond terms are cut into sums of products A_k (x) B_k (operator Schmidt decomposition), which builds the MPO automatically.
// Method: White (1992) Phys. Rev. Lett. 69, 2863; Schollwock (2011) Ann. Phys. 326, 96 (two-site update, Lanczos, SVD truncation).
import { symEig, conservesSz, fitCentralCharge, type Model } from './spin-chains.ts';

export type DModel = Model & { bq: number };
export const dmodel = (S: 0.5 | 1, L: number, p: Partial<DModel>): DModel => ({ S, L, periodic: false, Jx: 0, Jy: 0, Jz: 0, J2: 0, hx: 0, hz: 0, D: 0, hd: 0, bq: 0, ...p });
export const MAX = { L: 120, chi: 128, sweeps: 40 };

export function validate(m: DModel, chi: number, sweeps: number): string {
  if (!(m.S === 0.5 || m.S === 1)) return 'Choose spin 1/2 or spin 1.';
  if (!Number.isInteger(m.L) || m.L < 4) return 'Use at least 4 sites.';
  if (m.L > MAX.L) return `Up to ${MAX.L} sites, please.`;
  for (const k of ['Jx', 'Jy', 'Jz', 'J2', 'hx', 'hz', 'D', 'hd', 'bq'] as const) if (!Number.isFinite(m[k])) return `Type a number for ${k}.`;
  if (m.S === 0.5 && (m.D !== 0 || m.bq !== 0)) return 'The single-ion term D and the biquadratic term need spin 1 (for spin 1/2 they are only constants).';
  if (!Number.isInteger(chi) || chi < 2 || chi > MAX.chi) return `The bond dimension must be a whole number from 2 to ${MAX.chi}.`;
  if (!Number.isInteger(sweeps) || sweeps < 1 || sweeps > MAX.sweeps) return `Sweeps must be a whole number from 1 to ${MAX.sweeps}.`;
  if (m.Jx === 0 && m.Jy === 0 && m.Jz === 0 && m.J2 === 0 && m.bq === 0 && m.hx === 0 && m.hz === 0 && m.D === 0 && m.hd === 0) return 'All couplings are zero. Set at least one coupling or field.';
  return '';
}

// ---------------------------------------------------------------- small dense helpers (row-major)
type F = Float64Array;
/** C (m x n) = A (m x k) B (k x n), or C += when acc. */
function mm(A: F, B: F, C: F, m: number, k: number, n: number, acc = false) {
  if (!acc) C.fill(0, 0, m * n);
  for (let i = 0; i < m; i++) {
    const ci = i * n;
    for (let p = 0; p < k; p++) {
      const a = A[i * k + p]; if (a === 0) continue;
      const bp = p * n;
      for (let j = 0; j < n; j++) C[ci + j] += a * B[bp + j];
    }
  }
}
/** C (m x n) = A^T B with A (k x m), B (k x n). */
function mmTN(A: F, B: F, C: F, k: number, m: number, n: number, acc = false) {
  if (!acc) C.fill(0, 0, m * n);
  for (let p = 0; p < k; p++) {
    const ap = p * m, bp = p * n;
    for (let i = 0; i < m; i++) {
      const a = A[ap + i]; if (a === 0) continue;
      const ci = i * n;
      for (let j = 0; j < n; j++) C[ci + j] += a * B[bp + j];
    }
  }
}
/** C (m x n) = A B^T with A (m x k), B (n x k). */
function mmNT(A: F, B: F, C: F, m: number, k: number, n: number, acc = false) {
  if (!acc) C.fill(0, 0, m * n);
  for (let i = 0; i < m; i++) {
    const ai = i * k;
    for (let j = 0; j < n; j++) {
      let s = 0; const bj = j * k;
      for (let p = 0; p < k; p++) s += A[ai + p] * B[bj + p];
      C[i * n + j] += s;
    }
  }
}
const dot = (a: F, b: F) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };

// ---------------------------------------------------------------- spin operators and the MPO
type Mat = F; // d x d row-major, op[s'*d + s] = <s'|O|s>; basis index a has m = S - a
export function spinOps(S: number) {
  const d = Math.round(2 * S + 1), z = new Float64Array(d * d), p = new Float64Array(d * d), mi = new Float64Array(d * d), x = new Float64Array(d * d), z2 = new Float64Array(d * d), id = new Float64Array(d * d);
  for (let a = 0; a < d; a++) {
    const m = S - a; z[a * d + a] = m; z2[a * d + a] = m * m; id[a * d + a] = 1;
    if (a > 0) p[(a - 1) * d + a] = Math.sqrt(S * (S + 1) - m * (m + 1));
    if (a < d - 1) mi[(a + 1) * d + a] = Math.sqrt(S * (S + 1) - m * (m - 1));
  }
  for (let i = 0; i < d * d; i++) x[i] = 0;
  for (let a = 0; a < d; a++) for (let b = 0; b < d; b++) x[a * d + b] = (p[a * d + b] + mi[a * d + b]) / 2;
  return { d, z, p, m: mi, x, z2, id };
}
const kron = (A: F, B: F, d: number) => { const n = d * d, K = new Float64Array(n * n); for (let a = 0; a < d; a++) for (let b = 0; b < d; b++) for (let c = 0; c < d; c++) for (let e = 0; e < d; e++) K[(a * d + c) * n + (b * d + e)] = A[a * d + b] * B[c * d + e]; return K; };

/** The two-site bond operator (d^2 x d^2) of the model, with the couplings scaled by w (and the biquadratic term when bq). */
export function bondMatrix(m: DModel, o: ReturnType<typeof spinOps>, w: number, withBq: boolean): F {
  const d = o.d, n = d * d, H = new Float64Array(n * n);
  const add = (c: number, A: F, B: F) => { if (!c) return; const K = kron(A, B, d); for (let i = 0; i < n * n; i++) H[i] += c * K[i]; };
  const pp = ((m.Jx + m.Jy) / 4) * w, qq = ((m.Jx - m.Jy) / 4) * w;
  add(pp, o.p, o.m); add(pp, o.m, o.p); add(qq, o.p, o.p); add(qq, o.m, o.m); add(m.Jz * w, o.z, o.z);
  if (withBq && m.bq) {
    const SS = new Float64Array(n * n);
    const k1 = kron(o.z, o.z, d), k2 = kron(o.p, o.m, d), k3 = kron(o.m, o.p, d);
    for (let i = 0; i < n * n; i++) SS[i] = k1[i] + 0.5 * (k2[i] + k3[i]);
    const S2 = new Float64Array(n * n); mm(SS, SS, S2, n, n, n);
    for (let i = 0; i < n * n; i++) H[i] += m.bq * S2[i];
  }
  return H;
}
/** Operator Schmidt decomposition: H = sum_k A_k (x) B_k. */
export function schmidtTerms(H: F, d: number): { A: Mat; B: Mat }[] {
  const n = d * d, M = new Float64Array(n * n); // M[(s1,s1')][(s2,s2')]
  for (let s1 = 0; s1 < d; s1++) for (let s2 = 0; s2 < d; s2++) for (let t1 = 0; t1 < d; t1++) for (let t2 = 0; t2 < d; t2++) M[(s1 * d + t1) * n + (s2 * d + t2)] = H[(s1 * d + s2) * n + (t1 * d + t2)];
  const G = new Float64Array(n * n); mmNT(M, M, G, n, n, n);
  const e = symEig(G, n, true), out: { A: Mat; B: Mat }[] = [];
  let smax = 0; for (const v of e.values) smax = Math.max(smax, Math.sqrt(Math.max(0, v)));
  for (let k = n - 1; k >= 0; k--) {
    const s = Math.sqrt(Math.max(0, e.values[k])); if (s <= 1e-12 * Math.max(smax, 1e-300) || s < 1e-14) continue;
    const A = new Float64Array(n), B = new Float64Array(n);
    for (let i = 0; i < n; i++) A[i] = e.vectors![i * n + k];
    for (let j = 0; j < n; j++) { let t = 0; for (let i = 0; i < n; i++) t += M[i * n + j] * A[i]; B[j] = t; }
    out.push({ A, B });
  }
  return out;
}

type Entry = { b: number; g: number; rows: Int32Array; cols: Int32Array; vals: F };
export type MPO = { L: number; d: number; Dw: number; sites: Entry[][] };
const sparse = (op: F, d: number, b: number, g: number, scale = 1): Entry | null => {
  const r: number[] = [], c: number[] = [], v: number[] = [];
  for (let i = 0; i < d; i++) for (let j = 0; j < d; j++) { const x = op[i * d + j] * scale; if (Math.abs(x) > 1e-15) { r.push(i); c.push(j); v.push(x); } }
  return r.length ? { b, g, rows: Int32Array.from(r), cols: Int32Array.from(c), vals: Float64Array.from(v) } : null;
};
/** The Hamiltonian as an MPO. With a sector (total Sz = target), a penalty lambda (sum Sz - target)^2 is added (without its constant). */
export function buildMPO(m: DModel, penalty?: { lambda: number; target: number }): MPO {
  const o = spinOps(m.S), d = o.d, L = m.L;
  const nn = schmidtTerms(bondMatrix(m, o, 1, true), d);
  const nnn = m.J2 ? schmidtTerms(bondMatrix(m, o, m.J2, false), d) : [];
  const K1 = nn.length, K2 = nnn.length;
  // channels: 0 start, 1..K1 nearest-neighbour, then 2 per next-nearest term, then the penalty channel, last = end
  const c1 = 1, c2 = 1 + K1, cp = c2 + 2 * K2, hasP = !!penalty, end = cp + (hasP ? 1 : 0) + 0, Dw = end + 1;
  const sites: Entry[][] = [];
  for (let i = 0; i < L; i++) {
    const E: Entry[] = [], push = (e: Entry | null) => { if (e) E.push(e); };
    push(sparse(o.id, d, 0, 0)); push(sparse(o.id, d, end, end));
    nn.forEach((t, k) => { push(sparse(t.A, d, 0, c1 + k)); push(sparse(t.B, d, c1 + k, end)); });
    nnn.forEach((t, k) => { push(sparse(t.A, d, 0, c2 + 2 * k)); push(sparse(o.id, d, c2 + 2 * k, c2 + 2 * k + 1)); push(sparse(t.B, d, c2 + 2 * k + 1, end)); });
    // on-site terms (exact copy of the hd convention: a field on the second site)
    const on = new Float64Array(d * d);
    for (let a = 0; a < d * d; a++) on[a] = m.hx * o.x[a] + (m.hz + (i === 1 ? m.hd : 0)) * o.z[a] + m.D * o.z2[a];
    if (penalty) for (let a = 0; a < d * d; a++) on[a] += penalty.lambda * o.z2[a] - 2 * penalty.lambda * penalty.target * o.z[a];
    push(sparse(on, d, 0, end));
    if (penalty) { push(sparse(o.z, d, 0, cp)); push(sparse(o.id, d, cp, cp)); push(sparse(o.z, d, cp, end, 2 * penalty.lambda)); }
    sites.push(E);
  }
  return { L, d, Dw, sites };
}

// ---------------------------------------------------------------- MPS
export type MPS = { L: number; d: number; A: F[]; chi: number[] }; // A[i] has shape chi[i] x d x chi[i+1]

/** A product state with total Sz = target (as near to Neel as possible). Site digit a means m = S - a. */
export function productState(S: 0.5 | 1, L: number, target: number): { digits: number[]; reached: boolean } {
  const d = Math.round(2 * S + 1), digits: number[] = [];
  if (S === 0.5) {
    const nUp = Math.round(L / 2 + target); const up = Math.max(0, Math.min(L, nUp));
    // alternate up and down, then fill the surplus
    const a = new Array(L).fill(1); let have = 0;
    for (let i = 0; i < L && have < up; i += 2) { a[i] = 0; have++; }
    for (let i = 1; i < L && have < up; i += 2) { a[i] = 0; have++; }
    return { digits: a, reached: up === nUp };
  }
  // spin 1: start from +1,-1,+1,-1 ... (a = 0, 2), then raise or lower single sites until the sum is right
  const m = Array.from({ length: L }, (_, i) => (i % 2 === 0 ? 1 : -1));
  if (L % 2) m[L - 1] = 0;
  let tot = m.reduce((s, v) => s + v, 0);
  let guard = 0;
  while (Math.abs(tot - target) > 1e-9 && guard++ < 10 * L) {
    const up = tot < target;
    // change the site that keeps the pattern balanced: the one in the middle of the allowed range
    let idx = -1;
    for (let i = 0; i < L; i++) { const j = up ? i : L - 1 - i; if ((up && m[j] < 1) || (!up && m[j] > -1)) { if (idx < 0 || Math.abs(m[j]) < Math.abs(m[idx])) idx = j; } }
    if (idx < 0) break;
    m[idx] += up ? 1 : -1; tot += up ? 1 : -1;
  }
  for (let i = 0; i < L; i++) digits.push(1 - m[i]);
  return { digits, reached: Math.abs(tot - target) < 1e-9 };
  void d;
}
function mpsFromDigits(digits: number[], d: number): MPS {
  const L = digits.length, A: F[] = [];
  for (let i = 0; i < L; i++) { const t = new Float64Array(d); t[digits[i]] = 1; A.push(t); }
  return { L, d, A, chi: new Array(L + 1).fill(1) };
}

// ---------------------------------------------------------------- environments
type Env = F[]; // one chi x chi matrix per MPO channel; left envs are [bra][ket], right envs are stored [ket][bra]
/** New left environment after site tensor A (cl x d x cr). */
function growLeft(Lb: Env, A: F, cl: number, d: number, cr: number, site: Entry[], Dw: number): Env {
  const T: F[] = new Array(Dw), U: (F | undefined)[] = new Array(Dw);
  for (let b = 0; b < Dw; b++) { if (!Lb[b]) continue; T[b] = new Float64Array(cl * d * cr); mm(Lb[b], A, T[b], cl, cl, d * cr); }
  for (const e of site) {
    const t = T[e.b]; if (!t) continue;
    const u = (U[e.g] ??= new Float64Array(cl * d * cr));
    for (let q = 0; q < e.vals.length; q++) { const sp = e.rows[q], s = e.cols[q], v = e.vals[q]; for (let a = 0; a < cl; a++) { const o1 = (a * d + sp) * cr, o2 = (a * d + s) * cr; for (let b = 0; b < cr; b++) u[o1 + b] += v * t[o2 + b]; } }
  }
  const out: Env = new Array(Dw);
  for (let g = 0; g < Dw; g++) { const u = U[g]; if (!u) continue; const r = new Float64Array(cr * cr); mmTN(A, u, r, cl * d, cr, cr); out[g] = r; }
  return out;
}
/** New right environment after site tensor A (cl x d x cr); stored transposed ([ket][bra]) so that it multiplies contiguously. */
function growRight(Rt: Env, A: F, cl: number, d: number, cr: number, site: Entry[], Dw: number): Env {
  const T: F[] = new Array(Dw), V: (F | undefined)[] = new Array(Dw);
  for (let g = 0; g < Dw; g++) { if (!Rt[g]) continue; T[g] = new Float64Array(cl * d * cr); mm(A, Rt[g], T[g], cl * d, cr, cr); } // T[(a s)][b'] = sum_b A[(a s)][b] Rt[b][b']
  for (const e of site) {
    const t = T[e.g]; if (!t) continue;
    const v = (V[e.b] ??= new Float64Array(cl * d * cr));
    for (let q = 0; q < e.vals.length; q++) { const sp = e.rows[q], s = e.cols[q], w = e.vals[q]; for (let a = 0; a < cl; a++) { const o1 = (a * d + sp) * cr, o2 = (a * d + s) * cr; for (let b = 0; b < cr; b++) v[o1 + b] += w * t[o2 + b]; } }
  }
  const out: Env = new Array(Dw);
  for (let b = 0; b < Dw; b++) { const v = V[b]; if (!v) continue; const r = new Float64Array(cl * cl); mmNT(A, v, r, cl, d * cr, cl); /* r[a'][a] */ const rt = new Float64Array(cl * cl); for (let i = 0; i < cl; i++) for (let j = 0; j < cl; j++) rt[j * cl + i] = r[i * cl + j]; out[b] = rt; }
  return out;
}

// ---------------------------------------------------------------- effective Hamiltonian and Lanczos
function applyHeff(x: F, y: F, Lb: Env, Rt: Env, W1: Entry[], W2: Entry[], cl: number, d: number, cr: number, Dw: number) {
  const n2 = d * d * cr, T1: (F | undefined)[] = new Array(Dw), T2: (F | undefined)[] = new Array(Dw), T3: (F | undefined)[] = new Array(Dw);
  for (let b = 0; b < Dw; b++) if (Lb[b]) { if (b === 0 && isIdentity(Lb[0], cl)) { T1[0] = x; continue; } const t = (T1[b] = new Float64Array(cl * n2)); mm(Lb[b], x, t, cl, cl, n2); }
  // W1 acts on s1: index ((a, s1), s2 b) -> T[(a*d + s1) * (d*cr) + s2*cr + b]
  const blk = d * cr;
  for (const e of W1) {
    const t = T1[e.b]; if (!t) continue; const u = (T2[e.g] ??= new Float64Array(cl * n2));
    for (let q = 0; q < e.vals.length; q++) { const sp = e.rows[q], s = e.cols[q], v = e.vals[q]; for (let a = 0; a < cl; a++) { const o1 = (a * d + sp) * blk, o2 = (a * d + s) * blk; for (let k = 0; k < blk; k++) u[o1 + k] += v * t[o2 + k]; } }
  }
  for (const e of W2) {
    const t = T2[e.b]; if (!t) continue; const u = (T3[e.g] ??= new Float64Array(cl * n2));
    for (let q = 0; q < e.vals.length; q++) { const sp = e.rows[q], s = e.cols[q], v = e.vals[q]; for (let a = 0; a < cl * d; a++) { const o1 = a * blk + sp * cr, o2 = a * blk + s * cr; for (let k = 0; k < cr; k++) u[o1 + k] += v * t[o2 + k]; } }
  }
  y.fill(0);
  for (let g = 0; g < Dw; g++) { const t = T3[g]; if (!t || !Rt[g]) continue; if (g === Dw - 1 && isIdentity(Rt[g], cr)) { for (let i = 0; i < y.length; i++) y[i] += t[i]; } else mm(t, Rt[g], y, cl * d * d, cr, cr, true); }
}
function isIdentity(M: F, n: number): boolean { for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (Math.abs(M[i * n + j] - (i === j ? 1 : 0)) > 1e-11) return false; return true; }

/** Lowest eigenpair of a symmetric operator by Lanczos with full re-orthogonalisation and restarts. */
export function lowestEig(apply: (x: F, y: F) => void, x0: F, tol = 1e-9, kmax = 30): { e: number; v: F; iters: number } {
  const n = x0.length;
  if (n <= 48) {
    const H = new Float64Array(n * n), ei = new Float64Array(n), col = new Float64Array(n);
    for (let j = 0; j < n; j++) { ei.fill(0); ei[j] = 1; apply(ei, col); for (let i = 0; i < n; i++) H[i * n + j] = col[i]; }
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const a = (H[i * n + j] + H[j * n + i]) / 2; H[i * n + j] = H[j * n + i] = a; }
    const r = symEig(H, n, true), v = new Float64Array(n); for (let i = 0; i < n; i++) v[i] = r.vectors![i * n];
    return { e: r.values[0], v, iters: n };
  }
  let start = Float64Array.from(x0), nrm = Math.sqrt(dot(start, start));
  if (!(nrm > 0)) { start = Float64Array.from({ length: n }, (_, i) => Math.sin(1 + i * 0.37)); nrm = Math.sqrt(dot(start, start)); }
  for (let i = 0; i < n; i++) start[i] /= nrm;
  let total = 0, bestE = 0, best = start;
  for (let rs = 0; rs < 4; rs++) {
    const V: F[] = [start], alpha: number[] = [], beta: number[] = [], w = new Float64Array(n);
    let ritz: F | null = null, e = 0, done = false;
    for (let j = 0; j < kmax; j++) {
      apply(V[j], w); total++;
      const a = dot(w, V[j]); alpha.push(a);
      for (let i = 0; i < n; i++) w[i] -= a * V[j][i] + (j > 0 ? beta[j - 1] * V[j - 1][i] : 0);
      for (let pass = 0; pass < 2; pass++) for (let k = 0; k <= j; k++) { const c = dot(w, V[k]); if (c !== 0) for (let i = 0; i < n; i++) w[i] -= c * V[k][i]; }
      const b = Math.sqrt(dot(w, w)); beta.push(b);
      const m = j + 1, T = new Float64Array(m * m);
      for (let i = 0; i < m; i++) { T[i * m + i] = alpha[i]; if (i + 1 < m) T[i * m + i + 1] = T[(i + 1) * m + i] = beta[i]; }
      const r = symEig(T, m, true); e = r.values[0];
      const res = Math.abs(b * r.vectors![(m - 1) * m]);
      if (res < tol || b < 1e-13 || j === kmax - 1 || m >= n) {
        ritz = new Float64Array(n);
        for (let k = 0; k < m; k++) { const c = r.vectors![k * m]; for (let i = 0; i < n; i++) ritz[i] += c * V[k][i]; }
        done = res < tol || b < 1e-13 || m >= n; break;
      }
      V.push(Float64Array.from(w, (x) => x / b));
    }
    const rn = Math.sqrt(dot(ritz!, ritz!)); for (let i = 0; i < n; i++) ritz![i] /= rn;
    best = ritz!; bestE = e;
    if (done) break;
    start = ritz!;
  }
  return { e: bestE, v: best, iters: total };
}

// ---------------------------------------------------------------- truncated splitting
/** theta (nr x nc) = U R with U (nr x m) orthonormal columns, the Schmidt weights, and the discarded weight. */
export function splitRight(theta: F, nr: number, nc: number, chiMax: number, cutoff: number): { U: F; R: F; m: number; w: Float64Array; trunc: number } {
  const small = Math.min(nr, nc), G = new Float64Array(small * small);
  if (nr <= nc) mmNT(theta, theta, G, nr, nc, nr); else mmTN(theta, theta, G, nr, nc, nc);
  const ev = symEig(G, small, true), ord: number[] = []; for (let k = small - 1; k >= 0; k--) ord.push(k);
  let tot = 0; for (let k = 0; k < small; k++) tot += Math.max(0, ev.values[k]);
  let m = 0, kept = 0;
  for (const k of ord) { const lam = Math.max(0, ev.values[k]); if (m >= chiMax || (m >= 1 && (lam < cutoff * tot || lam < 1e-15 * tot))) break; m++; kept += lam; }
  m = Math.max(m, 1);
  const U = new Float64Array(nr * m), w = new Float64Array(m);
  for (let c = 0; c < m; c++) w[c] = Math.max(0, ev.values[ord[c]]) / (tot || 1);
  if (nr <= nc) { for (let c = 0; c < m; c++) for (let i = 0; i < nr; i++) U[i * m + c] = ev.vectors![i * nr + ord[c]]; }
  else {
    const Vk = new Float64Array(nc * m); for (let c = 0; c < m; c++) for (let i = 0; i < nc; i++) Vk[i * m + c] = ev.vectors![i * nc + ord[c]];
    mm(theta, Vk, U, nr, nc, m);
    // normalise and re-orthogonalise (modified Gram-Schmidt, twice)
    for (let c = 0; c < m; c++) {
      for (let pass = 0; pass < 2; pass++) for (let p = 0; p < c; p++) { let s = 0; for (let i = 0; i < nr; i++) s += U[i * m + c] * U[i * m + p]; for (let i = 0; i < nr; i++) U[i * m + c] -= s * U[i * m + p]; }
      let s = 0; for (let i = 0; i < nr; i++) s += U[i * m + c] ** 2; s = Math.sqrt(s) || 1; for (let i = 0; i < nr; i++) U[i * m + c] /= s;
    }
  }
  const R = new Float64Array(m * nc); mmTN(U, theta, R, nr, m, nc);
  const trunc = tot > 0 ? Math.max(0, 1 - kept / tot) : 0;
  // renormalise the kept weights and the state
  let sw = 0; for (let c = 0; c < m; c++) sw += w[c]; if (sw > 0) { for (let c = 0; c < m; c++) w[c] /= sw; const f = 1 / Math.sqrt(sw); for (let i = 0; i < R.length; i++) R[i] *= f; }
  // tot may differ from 1 only by rounding; make R unit norm
  return { U, R, m, w, trunc };
}

// ---------------------------------------------------------------- the solver
export type SweepInfo = { sweep: number; energy: number; dE: number; trunc: number; chi: number; lanczos: number; seconds: number };
export type RunOpts = { chi: number; sweeps: number; cutoff?: number; sector?: number | null; lambda?: number; tol?: number; chiStart?: number };

export class Dmrg {
  m: DModel; mpo: MPO; phys: MPO; mps: MPS; opts: Required<Omit<RunOpts, 'sector'>> & { sector: number | null };
  Lenv: Env[]; Renv: Env[]; bondS: number[]; bondW: Float64Array[]; shift: number;
  sweep = 0; bondIndex = 0; dir: 1 | -1 = 1; pass = 0; maxTrunc = 0; lastE = 0; lanczos = 0; t0 = 0; sweepStart = 0;
  history: SweepInfo[] = []; sectorNote = '';
  readonly bondsPerSweep: number;

  constructor(m: DModel, o: RunOpts) {
    const msg = validate(m, o.chi, o.sweeps); if (msg) throw new Error(msg);
    this.m = m;
    const cons = conservesSz(m);
    let sector: number | null = null;
    if (cons) sector = o.sector === undefined || o.sector === null ? ((m.S === 0.5 ? m.L / 2 : 0) % 1 === 0 ? 0 : 0.5) : o.sector;
    if (cons && m.S === 0.5 && o.sector === undefined) sector = m.L % 2 ? 0.5 : 0;
    if (sector !== null) {
      const maxSz = m.S * m.L;
      if (Math.abs(sector) > maxSz + 1e-9) throw new Error(`Total Sz = ${sector} is not possible for ${m.L} sites of spin ${m.S}.`);
      const frac = Math.abs(sector - Math.round(sector));
      const needHalf = m.S === 0.5 && m.L % 2 === 1;
      if (m.S === 1 && frac > 1e-9) throw new Error('For spin 1 the total Sz must be a whole number.');
      if (m.S === 0.5 && (needHalf ? Math.abs(frac - 0.5) > 1e-9 : frac > 1e-9)) throw new Error(`For ${m.L} spin-1/2 sites the total Sz must be ${needHalf ? 'a half-odd number such as 1/2' : 'a whole number such as 0 or 1'}.`);
    } else if (o.sector !== undefined && o.sector !== null) this.sectorNote = 'This model does not conserve the total Sz (Jx differs from Jy, or there is a transverse field), so a sector cannot be chosen.';
    const scale = Math.max(Math.abs(m.Jx), Math.abs(m.Jy), Math.abs(m.Jz), Math.abs(m.J2) * Math.max(Math.abs(m.Jx), Math.abs(m.Jz), 1), Math.abs(m.hz), Math.abs(m.D), 1e-3);
    this.opts = { chi: o.chi, sweeps: o.sweeps, cutoff: o.cutoff ?? 1e-12, lambda: o.lambda ?? 3 * scale, tol: o.tol ?? 1e-10, chiStart: o.chiStart ?? Math.min(o.chi, 16), sector };
    this.phys = buildMPO(m);
    const baseSector = m.S === 0.5 && m.L % 2 ? 0.5 : 0;
    const usePen = sector !== null && (Math.abs(sector - baseSector) > 1e-9 || m.Jx + m.Jy < 0 || m.Jz < 0 || m.hz !== 0);
    const pen = usePen ? { lambda: this.opts.lambda, target: sector } : undefined;
    this.mpo = pen ? buildMPO(m, pen) : this.phys;
    this.shift = pen ? pen.lambda * pen.target * pen.target : 0; // E_physical = E_penalised + lambda M^2 for a state exactly in the sector
    const { digits, reached } = productState(m.S, m.L, sector ?? (m.S === 0.5 ? (m.L % 2 ? 0.5 : 0) : 0));
    if (!reached) this.sectorNote = 'The requested total Sz cannot be reached by a product state; the nearest one is used.';
    this.mps = mpsFromDigits(digits, this.mpo.d);
    const L = m.L, Dw = this.mpo.Dw;
    this.Lenv = new Array(L + 1); this.Renv = new Array(L + 1);
    const l0: Env = new Array(Dw); l0[0] = Float64Array.of(1); this.Lenv[0] = l0;
    const rl: Env = new Array(Dw); rl[Dw - 1] = Float64Array.of(1); this.Renv[L] = rl;
    for (let i = L - 1; i >= 2; i--) this.Renv[i] = growRight(this.Renv[i + 1], this.mps.A[i], 1, this.mpo.d, 1, this.mpo.sites[i], Dw);
    this.bondS = new Array(L - 1).fill(0); this.bondW = new Array(L - 1);
    for (let i = 0; i < L - 1; i++) this.bondW[i] = Float64Array.of(1);
    this.bondsPerSweep = 2 * (L - 1);
    this.t0 = Date.now(); this.sweepStart = this.t0;
  }

  get done() { return this.sweep >= this.opts.sweeps; }
  /** Bond dimension allowed in the current sweep: ramps up from chiStart so the early sweeps are cheap. */
  get chiNow() { const { chi, chiStart, sweeps } = this.opts; if (sweeps <= 2) return chi; const f = Math.min(1, this.sweep / Math.max(1, Math.min(sweeps - 2, 4))); return Math.max(2, Math.min(chi, Math.round(chiStart + f * (chi - chiStart)))); }

  /** One two-site update. Returns the sweep summary when this update finished a full sweep (right pass then left pass). */
  step(): SweepInfo | null {
    const { L } = this.m, d = this.mpo.d, Dw = this.mpo.Dw, mps = this.mps;
    const i = this.dir === 1 ? this.bondIndex : L - 2 - this.bondIndex;
    const cl = mps.chi[i], cr = mps.chi[i + 2];
    const th = new Float64Array(cl * d * d * cr);
    mm(mps.A[i], mps.A[i + 1], th, cl * d, mps.chi[i + 1], d * cr);
    const W1 = this.mpo.sites[i], W2 = this.mpo.sites[i + 1], Lb = this.Lenv[i], Rt = this.Renv[i + 2];
    const r = lowestEig((x, y) => applyHeff(x, y, Lb, Rt, W1, W2, cl, d, cr, Dw), th, 1e-7, 28);
    this.lanczos += r.iters; this.lastE = r.e + this.shift;
    const chiMax = this.chiNow;
    if (this.dir === 1) {
      const s = splitRight(r.v, cl * d, d * cr, chiMax, this.opts.cutoff);
      mps.A[i] = s.U; mps.A[i + 1] = s.R; mps.chi[i + 1] = s.m; this.record(i, s);
      this.Lenv[i + 1] = growLeft(Lb, s.U, cl, d, s.m, W1, Dw);
    } else {
      // move left: split the transpose
      const nr = cl * d, nc = d * cr, tt = new Float64Array(nc * nr);
      for (let a = 0; a < nr; a++) for (let b = 0; b < nc; b++) tt[b * nr + a] = r.v[a * nc + b];
      const s = splitRight(tt, nc, nr, chiMax, this.opts.cutoff);
      const Bt = new Float64Array(s.m * nc); for (let c = 0; c < s.m; c++) for (let b = 0; b < nc; b++) Bt[c * nc + b] = s.U[b * s.m + c];
      const Al = new Float64Array(nr * s.m); for (let c = 0; c < s.m; c++) for (let a = 0; a < nr; a++) Al[a * s.m + c] = s.R[c * nr + a];
      mps.A[i + 1] = Bt; mps.A[i] = Al; mps.chi[i + 1] = s.m; this.record(i, s);
      this.Renv[i + 1] = growRight(Rt, Bt, s.m, d, cr, W2, Dw);
    }
    this.bondIndex++;
    if (this.bondIndex >= L - 1) {
      this.bondIndex = 0;
      if (this.dir === 1) { this.dir = -1; }
      else {
        this.dir = 1;
        const now = Date.now(), info: SweepInfo = { sweep: this.sweep + 1, energy: this.lastE, dE: this.history.length ? this.lastE - this.history[this.history.length - 1].energy : NaN, trunc: this.maxTrunc, chi: Math.max(...mps.chi), lanczos: this.lanczos, seconds: (now - this.sweepStart) / 1000 };
        this.history.push(info); this.sweep++; this.maxTrunc = 0; this.lanczos = 0; this.sweepStart = now;
        // after the left pass the centre is at site 0 and the left environments are stale: rebuild lazily for the next right pass
        this.Lenv.length = 1;
        return info;
      }
    }
    return null;
  }
  private record(i: number, s: { w: Float64Array; trunc: number }) {
    this.maxTrunc = Math.max(this.maxTrunc, s.trunc);
    let ent = 0; for (const x of s.w) if (x > 1e-300) ent -= x * Math.log(x);
    this.bondS[i] = ent; this.bondW[i] = s.w;
  }
  /** Run all sweeps (blocking). */
  run(onSweep?: (s: SweepInfo) => void, stop?: () => boolean): SweepInfo[] {
    while (!this.done) {
      const s = this.step();
      if (s) { onSweep?.(s); if (this.history.length >= 2 && Math.abs(s.dE) < this.opts.tol * Math.max(1, Math.abs(s.energy)) && s.trunc < 1e-9 && s.chi >= Math.min(this.opts.chi, this.chiNow)) { /* converged */ break; } }
      if (stop?.()) break;
    }
    return this.history;
  }
}

// ---------------------------------------------------------------- measurements (general contraction; the MPS need not be canonical)
function mpoExpect(mps: MPS, mpo: MPO): number {
  const L = mps.L, d = mps.d; let Lb: Env = new Array(mpo.Dw); Lb[0] = Float64Array.of(1);
  for (let i = 0; i < L; i++) Lb = growLeft(Lb, mps.A[i], mps.chi[i], d, mps.chi[i + 1], mpo.sites[i], mpo.Dw);
  return Lb[mpo.Dw - 1][0];
}
type Mx = F; // chi x chi [bra][ket]
const idMat = (n: number) => { const I = new Float64Array(n * n); for (let i = 0; i < n; i++) I[i * n + i] = 1; return I; };
function leftStep(E: Mx, A: F, cl: number, d: number, cr: number, op: F | null): Mx {
  const T = new Float64Array(cl * d * cr); mm(E, A, T, cl, cl, d * cr);
  let T2 = T;
  if (op) { T2 = new Float64Array(cl * d * cr); for (let sp = 0; sp < d; sp++) for (let s = 0; s < d; s++) { const v = op[sp * d + s]; if (v === 0) continue; for (let a = 0; a < cl; a++) { const o1 = (a * d + sp) * cr, o2 = (a * d + s) * cr; for (let b = 0; b < cr; b++) T2[o1 + b] += v * T[o2 + b]; } } }
  const out = new Float64Array(cr * cr); mmTN(A, T2, out, cl * d, cr, cr); return out;
}
function rightStep(E: Mx, A: F, cl: number, d: number, cr: number, op: F | null): Mx {
  const T = new Float64Array(cl * d * cr); mmNT(A, E, T, cl * d, cr, cr); // T[(a s)][b'] = sum_b A[(a s)][b] E[b'][b]
  let T2 = T;
  if (op) { T2 = new Float64Array(cl * d * cr); for (let sp = 0; sp < d; sp++) for (let s = 0; s < d; s++) { const v = op[sp * d + s]; if (v === 0) continue; for (let a = 0; a < cl; a++) { const o1 = (a * d + sp) * cr, o2 = (a * d + s) * cr; for (let b = 0; b < cr; b++) T2[o1 + b] += v * T[o2 + b]; } } }
  const out = new Float64Array(cl * cl); mmNT(A, T2, out, cl, d * cr, cl); return out;
}
const trace2 = (a: Mx, b: Mx) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };

export type Measure = {
  energy: number; perSite: number; perBond: number; norm: number; bondE: number[]; bulk: number; sz: number[]; sx: number[]; szTot: number;
  entropy: number[]; central: { c: number; offset: number; r2: number; points: number } | null; maxChi: number; trunc: number;
};
export function lids(mps: MPS): { Lm: Mx[]; Rm: Mx[]; norm: number } {
  const { L, d, chi } = mps, Lm: Mx[] = new Array(L + 1), Rm: Mx[] = new Array(L + 1);
  Lm[0] = Float64Array.of(1); Rm[L] = Float64Array.of(1);
  for (let i = 0; i < L; i++) Lm[i + 1] = leftStep(Lm[i], mps.A[i], chi[i], d, chi[i + 1], null);
  for (let i = L - 1; i >= 0; i--) Rm[i] = rightStep(Rm[i + 1], mps.A[i], chi[i], d, chi[i + 1], null);
  return { Lm, Rm, norm: Lm[L][0] };
}
/** Everything the page shows from the final state. */
export function measure(dm: Dmrg): Measure {
  const { mps, m } = dm, { L, d, chi } = mps, o = spinOps(m.S);
  const { Lm, Rm, norm } = lids(mps);
  const energy = mpoExpect(mps, dm.phys) / norm;
  // bond energies from the operator Schmidt terms
  const nn = schmidtTerms(bondMatrix(m, o, 1, true), d), bondE: number[] = [];
  for (let i = 0; i < L - 1; i++) {
    let e = 0;
    for (const t of nn) { const E1 = leftStep(Lm[i], mps.A[i], chi[i], d, chi[i + 1], t.A), E2 = leftStep(E1, mps.A[i + 1], chi[i + 1], d, chi[i + 2], t.B); e += trace2(E2, Rm[i + 2]); }
    bondE.push(e / norm);
  }
  const local = (i: number, op: F) => trace2(leftStep(Lm[i], mps.A[i], chi[i], d, chi[i + 1], op), Rm[i + 1]) / norm;
  const sz = Array.from({ length: L }, (_, i) => local(i, o.z)), sx = Array.from({ length: L }, (_, i) => local(i, o.x));
  const entropy = dm.bondS.slice();
  const mid = bondE.slice(Math.floor(L / 4), Math.ceil((3 * L) / 4) - 0);
  const bulk = mid.length ? mid.reduce((a, b) => a + b, 0) / mid.length : NaN;
  // the Friedel oscillations of an open chain average out over an even number of bonds
  const bulkEven = mid.length % 2 && mid.length > 1 ? mid.slice(0, -1).reduce((a, b) => a + b, 0) / (mid.length - 1) : bulk;
  return { energy, perSite: energy / L, perBond: energy / (L - 1), norm, bondE, bulk: bulkEven, sz, sx, szTot: sz.reduce((a, b) => a + b, 0), entropy, central: L >= 8 ? fitCentralCharge(entropy, L, false, Math.max(2, Math.round(L / 8))) : null, maxChi: Math.max(...chi), trunc: Math.max(0, ...dm.history.map((h) => h.trunc)) };
}

function reverseMPS(mps: MPS): MPS {
  const { L, d, chi } = mps, A: F[] = [];
  for (let i = L - 1; i >= 0; i--) { const cl = chi[i], cr = chi[i + 1], t = new Float64Array(cl * d * cr); for (let a = 0; a < cl; a++) for (let s = 0; s < d; s++) for (let b = 0; b < cr; b++) t[(b * d + s) * cl + a] = mps.A[i][(a * d + s) * cr + b]; A.push(t); }
  return { L, d, A, chi: chi.slice().reverse() };
}
export type CorrKind = 'zz' | 'xx' | 'pm' | 'string';
function corrOneSide(mps: MPS, ref: number, A: F, mid: F | null, B: F[], weights: number[]): number[] {
  const { L, d, chi } = mps, { Lm, Rm, norm } = lids(mps), out = new Array(L).fill(NaN);
  let E = leftStep(Lm[ref], mps.A[ref], chi[ref], d, chi[ref + 1], A);
  for (let j = ref + 1; j < L; j++) {
    let v = 0; B.forEach((op, k) => { v += weights[k] * trace2(leftStep(E, mps.A[j], chi[j], d, chi[j + 1], op), Rm[j + 1]); });
    out[j] = v / norm;
    E = leftStep(E, mps.A[j], chi[j], d, chi[j + 1], mid);
  }
  return out;
}
/** Correlation <O_ref O_j> for every site j. 'pm' is <(S+_ref S-_j + S-_ref S+_j)/2>; 'string' (spin 1) is <Sz_ref exp(i pi sum Sz) Sz_j> with the string strictly between. */
export function correlation(mps: MPS, S: 0.5 | 1, ref: number, kind: CorrKind): number[] {
  const o = spinOps(S), L = mps.L, d = o.d;
  const P = new Float64Array(d * d); for (let a = 0; a < d; a++) P[a * d + a] = Math.round(S - a) === S - a ? (((S - a) % 2) ? -1 : 1) : NaN; // (-1)^m for integer m
  const prod = (A: F, B: F) => { const C = new Float64Array(d * d); mm(A, B, C, d, d, d); return C; };
  let opA: F, opB: F[], w = [1];
  if (kind === 'zz') { opA = o.z; opB = [o.z]; }
  else if (kind === 'xx') { opA = o.x; opB = [o.x]; }
  else if (kind === 'string') { if (S !== 1) throw new Error('The string order needs spin 1.'); opA = o.z; opB = [o.z]; }
  else { opA = o.p; opB = [o.m]; }
  const mid = kind === 'string' ? P : null;
  const side = (mps2: MPS, r: number, A: F, B: F[], wts: number[]) => corrOneSide(mps2, r, A, mid, B, wts);
  const run = (A: F, B: F[], wts: number[]) => {
    const right = side(mps, ref, A, B, wts), left = side(reverseMPS(mps), L - 1 - ref, A, B, wts).reverse();
    const out = new Array(L).fill(NaN); for (let j = 0; j < L; j++) out[j] = j > ref ? right[j] : j < ref ? left[j] : NaN;
    // j = ref: the product of the two operators on one site
    const { Lm, Rm, norm } = lids(mps); const one = prod(B[0], A);
    if (kind !== 'string') out[ref] = trace2(leftStep(Lm[ref], mps.A[ref], mps.chi[ref], d, mps.chi[ref + 1], one), Rm[ref + 1]) / norm;
    return out;
  };
  const r1 = run(opA, opB, w);
  if (kind !== 'pm') return r1;
  // the other ordering S-_ref S+_j
  const r2 = run(o.m, [o.p], [1]);
  return r1.map((v, j) => 0.5 * (v + r2[j]));
}

// ---------------------------------------------------------------- spin gap
/** Total Sz target for the lowest state of a given sector. */
export const sectorOptions = (m: DModel): number[] => { const out: number[] = [], step = 1, base = m.S === 0.5 && m.L % 2 ? 0.5 : 0; for (let k = 0; k < 4; k++) out.push(base + k * step); return out; };

// ---------------------------------------------------------------- exact references (used by the checks)
/** Ground-state energy of the open transverse-field Ising chain H = -J sum sz sz - g sum sx (Pauli matrices), L sites, by free fermions. */
export function tfimOpenExact(L: number, J: number, g: number): number {
  // single-particle energies are the singular values of the L x L bidiagonal matrix T (T_ii = 2g, T_i,i+1 = 2J); E0 = -(1/2) sum eps
  const T = new Float64Array(L * L); for (let i = 0; i < L; i++) { T[i * L + i] = 2 * g; if (i + 1 < L) T[i * L + i + 1] = 2 * J; }
  const G = new Float64Array(L * L); mmNT(T, T, G, L, L, L);
  const ev = symEig(G, L, false).values; let s = 0; for (const x of ev) s += Math.sqrt(Math.max(0, x));
  return -s / 2;
}

export type Preset = { id: string; name: string; note: string; m: DModel; chi: number; sweeps: number; sector?: number; corr: CorrKind; ref: number };
export const PRESETS: Preset[] = [
  { id: 'heis', name: 'Heisenberg chain, spin 1/2 (L = 32)', note: 'Gapless antiferromagnet. Energy per site tends to 1/4 - ln 2 = -0.4431 (Bethe 1931); central charge 1; correlations fall as a power law.', m: dmodel(0.5, 32, { Jx: 1, Jy: 1, Jz: 1 }), chi: 32, sweeps: 6, corr: 'zz', ref: 8 },
  { id: 'xxz', name: 'XXZ chain, Delta = 0.5 (L = 40)', note: 'Luttinger liquid with Jz/J = 0.5: gapless, central charge 1, power-law correlations that decay faster than in the Heisenberg chain.', m: dmodel(0.5, 40, { Jx: 1, Jy: 1, Jz: 0.5 }), chi: 32, sweeps: 6, corr: 'zz', ref: 10 },
  { id: 'xxz2', name: 'XXZ chain, Delta = 2 (L = 40)', note: 'Gapped Neel phase: Jz/J = 2. The entropy saturates away from the ends and the correlations decay exponentially.', m: dmodel(0.5, 40, { Jx: 1, Jy: 1, Jz: 2 }), chi: 24, sweeps: 6, corr: 'zz', ref: 10 },
  { id: 'tfim', name: 'Transverse-field Ising, critical (L = 60)', note: 'H = -sum sigma^z sigma^z - g sum sigma^x with g = 1 (written with spin operators: Jz = -4, hx = -2g). Central charge 1/2; the free-fermion energy is exact.', m: dmodel(0.5, 60, { Jz: -4, hx: -2 }), chi: 32, sweeps: 6, corr: 'zz', ref: 15 },
  { id: 'tfim-para', name: 'Transverse-field Ising, paramagnet g = 2 (L = 40)', note: 'Gapped, short-range correlations, a nearly product state: the entropy is small everywhere.', m: dmodel(0.5, 40, { Jz: -4, hx: -4 }), chi: 16, sweeps: 5, corr: 'zz', ref: 10 },
  { id: 'j1j2', name: 'J1-J2 chain at J2 = 0.2411 (L = 48)', note: 'The J1-J2 chain at the critical J2/J1 = 0.2411 where the Heisenberg chain’s marginal term vanishes (Eggert 1996): the cleanest logarithms and the best central-charge fit.', m: dmodel(0.5, 48, { Jx: 1, Jy: 1, Jz: 1, J2: 0.2411 }), chi: 32, sweeps: 6, corr: 'zz', ref: 12 },
  { id: 'mg', name: 'J1-J2 chain at J2 = 0.5, Majumdar-Ghosh (L = 40)', note: 'Dimerised ground state of singlets: energy -3/8 per site (plus an end term), a gap, and an entropy that alternates between 0 and ln 2 along the chain.', m: dmodel(0.5, 40, { Jx: 1, Jy: 1, Jz: 1, J2: 0.5 }), chi: 32, sweeps: 8, corr: 'zz', ref: 10 },
  { id: 'haldane', name: 'Spin-1 Heisenberg (Haldane) chain (L = 40)', note: 'Gapped with gap about 0.41 J and a hidden string order (about -0.374). The open ends carry spin-1/2 edge states, so the gap is the difference of the S_z = 2 and 1 sectors.', m: dmodel(1, 40, { Jx: 1, Jy: 1, Jz: 1 }), chi: 40, sweeps: 8, corr: 'string', ref: 10 },
  { id: 'aklt', name: 'AKLT chain, spin 1 (L = 30)', note: 'S.S + (S.S)^2/3 on every bond: the exact ground state has energy -2/3 per bond, correlation length 1/ln 3 and string order -4/9. Bond dimension 2 is enough.', m: dmodel(1, 30, { Jx: 1, Jy: 1, Jz: 1, bq: 1 / 3 }), chi: 8, sweeps: 5, corr: 'string', ref: 8 },
  { id: 'spin1D', name: 'Spin-1 with large D (L = 30)', note: 'D = 3: the single-ion term wins and every spin sits in the m = 0 state: a trivial gapped product-like phase with no string order.', m: dmodel(1, 30, { Jx: 1, Jy: 1, Jz: 1, D: 3 }), chi: 16, sweeps: 5, corr: 'string', ref: 8 },
];
