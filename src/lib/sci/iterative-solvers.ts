// Iterative solvers for A x = b with sparse matrices (CSR): Jacobi, Gauss-Seidel, SOR, conjugate gradients,
// restarted GMRES and BiCGSTAB, with Jacobi, SSOR and ILU(0) preconditioners, test matrices (Poisson 1D/2D,
// convection-diffusion), condition numbers and the theory of the model problem. Pure TypeScript, no DOM.
export type CSR = { n: number; ptr: Int32Array; idx: Int32Array; val: Float64Array };
export type Vec = Float64Array;

export function fromTriplets(n: number, t: [number, number, number][]): CSR {
  const rows: Map<number, number>[] = Array.from({ length: n }, () => new Map());
  for (const [i, j, v] of t) { if (i < 0 || j < 0 || i >= n || j >= n) throw new Error(`Entry (${i + 1}, ${j + 1}) is outside the ${n} x ${n} matrix.`); rows[i].set(j, (rows[i].get(j) ?? 0) + v); }
  let nnz = 0; for (const r of rows) nnz += r.size;
  const ptr = new Int32Array(n + 1), idx = new Int32Array(nnz), val = new Float64Array(nnz); let k = 0;
  for (let i = 0; i < n; i++) { ptr[i] = k; for (const j of [...rows[i].keys()].sort((a, b) => a - b)) { idx[k] = j; val[k++] = rows[i].get(j)!; } }
  ptr[n] = k; return { n, ptr, idx, val };
}
export function fromDense(rows: number[][]): CSR {
  const n = rows.length; if (!n || rows.some((r) => r.length !== n)) throw new Error('The matrix must be square: as many numbers in each row as there are rows.');
  const t: [number, number, number][] = []; rows.forEach((r, i) => r.forEach((v, j) => { if (v !== 0) t.push([i, j, v]); })); return fromTriplets(n, t);
}
export const nnz = (A: CSR) => A.ptr[A.n];
export function matvec(A: CSR, x: Vec, y: Vec) { for (let i = 0; i < A.n; i++) { let s = 0; for (let k = A.ptr[i]; k < A.ptr[i + 1]; k++) s += A.val[k] * x[A.idx[k]]; y[i] = s; } return y; }
export const dotv = (a: Vec, b: Vec) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
export const norm = (a: Vec) => Math.sqrt(dotv(a, a));
export function diagonal(A: CSR): Vec { const d = new Float64Array(A.n); for (let i = 0; i < A.n; i++) for (let k = A.ptr[i]; k < A.ptr[i + 1]; k++) if (A.idx[k] === i) d[i] = A.val[k]; return d; }
export function toDense(A: CSR): number[][] { const M = Array.from({ length: A.n }, () => new Array(A.n).fill(0)); for (let i = 0; i < A.n; i++) for (let k = A.ptr[i]; k < A.ptr[i + 1]; k++) M[i][A.idx[k]] = A.val[k]; return M; }
export function isSymmetric(A: CSR, tol = 1e-12): boolean {
  const D = new Map<number, number>(); for (let i = 0; i < A.n; i++) for (let k = A.ptr[i]; k < A.ptr[i + 1]; k++) D.set(i * A.n + A.idx[k], A.val[k]);
  let scale = 0; for (const v of A.val) scale = Math.max(scale, Math.abs(v));
  for (let i = 0; i < A.n; i++) for (let k = A.ptr[i]; k < A.ptr[i + 1]; k++) if (Math.abs((D.get(A.idx[k] * A.n + i) ?? 0) - A.val[k]) > tol * (scale || 1)) return false;
  return true;
}

// ---- test matrices ----
/** -u'' on n interior points: tridiagonal (2, -1). */
export function poisson1d(n: number): CSR { const t: [number, number, number][] = []; for (let i = 0; i < n; i++) { t.push([i, i, 2]); if (i > 0) t.push([i, i - 1, -1]); if (i < n - 1) t.push([i, i + 1, -1]); } return fromTriplets(n, t); }
/** The 5-point Laplacian on an m x m grid (n = m^2), natural ordering; optionally with convection (cx, cy) as central differences times h. */
export function poisson2d(m: number, cx = 0, cy = 0): CSR {
  const h = 1 / (m + 1), t: [number, number, number][] = [], ex = (cx * h) / 2, ey = (cy * h) / 2;
  for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) {
    const r = j * m + i; t.push([r, r, 4]);
    if (i > 0) t.push([r, r - 1, -1 - ex]); if (i < m - 1) t.push([r, r + 1, -1 + ex]);
    if (j > 0) t.push([r, r - m, -1 - ey]); if (j < m - 1) t.push([r, r + m, -1 + ey]);
  }
  return fromTriplets(m * m, t);
}
/** Eigenvalue extremes of the model problems, from the exact formulas lambda = 2 - 2cos(k pi/(m+1)) per direction. */
export function poissonSpectrum(m: number, dim: 1 | 2) {
  const l = (k: number) => 2 - 2 * Math.cos((k * Math.PI) / (m + 1)), lo = dim === 1 ? l(1) : 2 * l(1), hi = dim === 1 ? l(m) : 2 * l(m);
  return { lmin: lo, lmax: hi, kappa: hi / lo, jacobiRadius: Math.cos(Math.PI / (m + 1)), omegaOpt: 2 / (1 + Math.sin(Math.PI / (m + 1))) };
}

// ---- parsing ----
export type Format = 'dense' | 'triplets' | 'mm';
export function parseMatrix(text: string, format: Format): CSR {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !(l.startsWith('#') || (format !== 'mm' && l.startsWith('%'))));
  if (!lines.length) throw new Error('Paste a matrix first.');
  const nums = (l: string) => l.split(/[\s,;]+/).filter(Boolean).map((c) => { const v = Number(c); if (!Number.isFinite(v)) throw new Error(`"${c}" is not a number.`); return v; });
  if (format === 'dense') return fromDense(lines.map(nums));
  if (format === 'triplets') { let n = 0; const t = lines.map((l, r) => { const v = nums(l); if (v.length !== 3) throw new Error(`Line ${r + 1}: write row, column, value.`); if (v[0] < 1 || v[1] < 1 || v[0] !== Math.floor(v[0]) || v[1] !== Math.floor(v[1])) throw new Error(`Line ${r + 1}: row and column count from 1.`); n = Math.max(n, v[0], v[1]); return [v[0] - 1, v[1] - 1, v[2]] as [number, number, number]; }); return fromTriplets(n, t); }
  // Matrix Market coordinate format
  const all = text.split(/\r?\n/).map((l) => l.trim()), head = all.find((l) => l.startsWith('%%MatrixMarket'))?.toLowerCase() ?? '';
  if (head && (!head.includes('coordinate') || head.includes('complex'))) throw new Error('Only real coordinate Matrix Market files are read.');
  const sym = head.includes('symmetric'), body = all.filter((l) => l && !l.startsWith('%')), size = nums(body[0]);
  if (size.length < 3) throw new Error('The size line should read: rows columns entries.');
  if (size[0] !== size[1]) throw new Error('The matrix must be square.');
  const t: [number, number, number][] = [];
  for (const l of body.slice(1)) { const v = nums(l); if (v.length < 2) continue; const val = v.length > 2 ? v[2] : 1; t.push([v[0] - 1, v[1] - 1, val]); if (sym && v[0] !== v[1]) t.push([v[1] - 1, v[0] - 1, val]); }
  return fromTriplets(size[0], t);
}
export function parseVector(text: string, n: number): Vec { const v = text.split(/[\s,;]+/).filter(Boolean).map(Number); if (v.length !== n || v.some((x) => !Number.isFinite(x))) throw new Error(`The right-hand side needs exactly ${n} numbers (you gave ${v.length}).`); return Float64Array.from(v); }

// ---- preconditioners: return a function z = M^-1 r ----
export type Precond = { name: string; apply: (r: Vec, z: Vec) => void; setup?: string };
export type PrecKind = 'none' | 'jacobi' | 'ssor' | 'ilu0';
export function ilu0(A: CSR): { L: CSR; U: CSR; apply: (r: Vec, z: Vec) => void } {
  const n = A.n, val = Float64Array.from(A.val), diag = new Int32Array(n), pos = new Int32Array(n).fill(-1);
  for (let i = 0; i < n; i++) { diag[i] = -1; for (let k = A.ptr[i]; k < A.ptr[i + 1]; k++) if (A.idx[k] === i) diag[i] = k; if (diag[i] < 0) throw new Error(`Row ${i + 1} has no diagonal entry, so ILU(0) cannot start.`); }
  for (let i = 0; i < n; i++) {
    for (let k = A.ptr[i]; k < A.ptr[i + 1]; k++) pos[A.idx[k]] = k;
    for (let k = A.ptr[i]; k < A.ptr[i + 1]; k++) {
      const c = A.idx[k]; if (c >= i) break;
      if (val[diag[c]] === 0) throw new Error(`ILU(0) met a zero pivot in row ${c + 1}.`);
      val[k] /= val[diag[c]];
      for (let q = diag[c] + 1; q < A.ptr[c + 1]; q++) { const p = pos[A.idx[q]]; if (p >= 0) val[p] -= val[k] * val[q]; }
    }
    for (let k = A.ptr[i]; k < A.ptr[i + 1]; k++) pos[A.idx[k]] = -1;
    if (val[diag[i]] === 0 || !Number.isFinite(val[diag[i]])) throw new Error(`ILU(0) met a zero pivot in row ${i + 1}.`);
  }
  const apply = (r: Vec, z: Vec) => {
    for (let i = 0; i < n; i++) { let s = r[i]; for (let k = A.ptr[i]; k < diag[i]; k++) s -= val[k] * z[A.idx[k]]; z[i] = s; }
    for (let i = n - 1; i >= 0; i--) { let s = z[i]; for (let k = diag[i] + 1; k < A.ptr[i + 1]; k++) s -= val[k] * z[A.idx[k]]; z[i] = s / val[diag[i]]; }
  };
  return { L: A, U: A, apply };
}
export function makePrecond(A: CSR, kind: PrecKind, omega = 1): Precond {
  const n = A.n;
  if (kind === 'none') return { name: 'none', apply: (r, z) => z.set(r) };
  const d = diagonal(A); for (let i = 0; i < n; i++) if (d[i] === 0 && kind !== 'none') throw new Error(`Row ${i + 1} has a zero on the diagonal, so this preconditioner cannot be built.`);
  if (kind === 'jacobi') return { name: 'Jacobi (diagonal)', apply: (r, z) => { for (let i = 0; i < n; i++) z[i] = r[i] / d[i]; } };
  if (kind === 'ssor') {
    // M = (D + w L) D^-1 (D + w U) / (w (2 - w)); z = w (2 - w) (D + w U)^-1 D (D + w L)^-1 r
    const c = omega * (2 - omega);
    return { name: `SSOR (ω = ${omega})`, apply: (r, z) => {
      for (let i = 0; i < n; i++) { let s = r[i]; for (let k = A.ptr[i]; k < A.ptr[i + 1]; k++) { const j = A.idx[k]; if (j < i) s -= omega * A.val[k] * z[j]; } z[i] = s / d[i]; }
      for (let i = 0; i < n; i++) z[i] *= d[i];
      for (let i = n - 1; i >= 0; i--) { let s = z[i]; for (let k = A.ptr[i]; k < A.ptr[i + 1]; k++) { const j = A.idx[k]; if (j > i) s -= omega * A.val[k] * z[j]; } z[i] = s / d[i]; }
      for (let i = 0; i < n; i++) z[i] *= c;
    } };
  }
  const f = ilu0(A); return { name: 'ILU(0)', apply: f.apply };
}

// ---- solvers ----
export type Result = { name: string; x: Vec; history: number[]; iterations: number; converged: boolean; reason: string; matvecs: number; breakdown?: string };
export type Opts = { tol: number; maxit: number; x0?: Vec; cancel?: () => boolean };
const relres = (A: CSR, b: Vec, x: Vec, bn: number) => { const r = new Float64Array(A.n); matvec(A, x, r); for (let i = 0; i < A.n; i++) r[i] = b[i] - r[i]; return norm(r) / bn; };
export const trueResidual = relres;
function finish(name: string, A: CSR, b: Vec, x: Vec, history: number[], bn: number, o: Opts, matvecs: number, breakdown?: string): Result {
  const last = history[history.length - 1], conv = last <= o.tol;
  return { name, x, history, iterations: history.length - 1, converged: conv, matvecs, breakdown, reason: conv ? 'reached the tolerance' : breakdown ? breakdown : !Number.isFinite(last) || last > 1e100 ? 'blew up (diverged)' : 'stopped at the iteration limit' };
}
function checkDiag(d: Vec) { for (let i = 0; i < d.length; i++) if (d[i] === 0) throw new Error(`Row ${i + 1} has a zero on the diagonal, so Jacobi, Gauss-Seidel and SOR cannot be used.`); }
/** Jacobi (omega = 1 is plain Jacobi), or damped Jacobi. */
export function jacobi(A: CSR, b: Vec, o: Opts, omega = 1): Result {
  const n = A.n, d = diagonal(A); checkDiag(d);
  let x = o.x0 ? Float64Array.from(o.x0) : new Float64Array(n), xn = new Float64Array(n); const bn = norm(b) || 1, hist = [relres(A, b, x, bn)];
  while (hist.length <= o.maxit && hist[hist.length - 1] > o.tol && Number.isFinite(hist[hist.length - 1]) && hist[hist.length - 1] < 1e100) {
    for (let i = 0; i < n; i++) { let s = b[i]; for (let k = A.ptr[i]; k < A.ptr[i + 1]; k++) { const j = A.idx[k]; if (j !== i) s -= A.val[k] * x[j]; } xn[i] = (1 - omega) * x[i] + (omega * s) / d[i]; }
    [x, xn] = [xn, x]; hist.push(relres(A, b, x, bn));
    if (o.cancel?.()) break;
  }
  return finish(omega === 1 ? 'Jacobi' : `Damped Jacobi (ω = ${omega})`, A, b, x, hist, bn, o, hist.length * 2);
}
/** Successive over-relaxation; omega = 1 is Gauss-Seidel. symmetric = true does a forward then a backward sweep (SSOR). */
export function sor(A: CSR, b: Vec, o: Opts, omega = 1): Result {
  const n = A.n, d = diagonal(A); checkDiag(d);
  const x = o.x0 ? Float64Array.from(o.x0) : new Float64Array(n), bn = norm(b) || 1, hist = [relres(A, b, x, bn)];
  while (hist.length <= o.maxit && hist[hist.length - 1] > o.tol && Number.isFinite(hist[hist.length - 1]) && hist[hist.length - 1] < 1e100) {
    for (let i = 0; i < n; i++) { let s = b[i]; for (let k = A.ptr[i]; k < A.ptr[i + 1]; k++) { const j = A.idx[k]; if (j !== i) s -= A.val[k] * x[j]; } x[i] = (1 - omega) * x[i] + (omega * s) / d[i]; }
    hist.push(relres(A, b, x, bn));
    if (o.cancel?.()) break;
  }
  return finish(omega === 1 ? 'Gauss-Seidel' : `SOR (ω = ${sigfig(omega)})`, A, b, x, hist, bn, o, hist.length * 2);
}
const sigfig = (v: number) => String(+v.toPrecision(4));
/** Preconditioned conjugate gradients (symmetric positive definite A, symmetric positive definite M). */
export function cg(A: CSR, b: Vec, o: Opts, M: Precond = makePrecond(A, 'none')): Result {
  const n = A.n, x = o.x0 ? Float64Array.from(o.x0) : new Float64Array(n), r = new Float64Array(n), z = new Float64Array(n), p = new Float64Array(n), Ap = new Float64Array(n);
  const bn = norm(b) || 1; matvec(A, x, r); for (let i = 0; i < n; i++) r[i] = b[i] - r[i];
  M.apply(r, z); p.set(z); let rz = dotv(r, z); const hist = [norm(r) / bn]; let mv = 1, bd: string | undefined;
  while (hist.length <= o.maxit && hist[hist.length - 1] > o.tol && Number.isFinite(hist[hist.length - 1])) {
    matvec(A, p, Ap); mv++; const pAp = dotv(p, Ap);
    if (!(pAp > 0)) { bd = 'broke down: p·Ap is not positive, so A (or the preconditioner) is not symmetric positive definite'; break; }
    const alpha = rz / pAp; for (let i = 0; i < n; i++) { x[i] += alpha * p[i]; r[i] -= alpha * Ap[i]; }
    hist.push(norm(r) / bn); if (hist[hist.length - 1] <= o.tol) break;
    M.apply(r, z); const rz2 = dotv(r, z), beta = rz2 / rz; rz = rz2; for (let i = 0; i < n; i++) p[i] = z[i] + beta * p[i];
    if (o.cancel?.()) break;
  }
  return finish(M.name === 'none' ? 'CG' : `CG + ${M.name}`, A, b, x, hist, bn, o, mv, bd);
}
/** Restarted GMRES(m) with right preconditioning (the residual history is the true residual norm). */
export function gmres(A: CSR, b: Vec, o: Opts, restart = 30, M: Precond = makePrecond(A, 'none')): Result {
  const n = A.n, m = Math.max(1, Math.min(restart, n)), x = o.x0 ? Float64Array.from(o.x0) : new Float64Array(n), bn = norm(b) || 1;
  const r = new Float64Array(n), w = new Float64Array(n), z = new Float64Array(n), hist: number[] = []; let mv = 0, bd: string | undefined;
  matvec(A, x, r); mv++; for (let i = 0; i < n; i++) r[i] = b[i] - r[i]; hist.push(norm(r) / bn);
  outer: while (hist.length <= o.maxit && hist[hist.length - 1] > o.tol && Number.isFinite(hist[hist.length - 1])) {
    const beta = norm(r), V: Vec[] = [Float64Array.from(r, (v) => v / beta)], H: number[][] = [], cs: number[] = [], sn: number[] = [], g = new Array(m + 1).fill(0); g[0] = beta;
    let k = 0;
    for (; k < m && hist.length <= o.maxit; k++) {
      M.apply(V[k], z); matvec(A, z, w); mv++;
      const h = new Array(k + 2).fill(0);
      for (let j = 0; j <= k; j++) { h[j] = dotv(w, V[j]); for (let i = 0; i < n; i++) w[i] -= h[j] * V[j][i]; }
      h[k + 1] = norm(w);
      for (let j = 0; j < k; j++) { const t = cs[j] * h[j] + sn[j] * h[j + 1]; h[j + 1] = -sn[j] * h[j] + cs[j] * h[j + 1]; h[j] = t; }
      const rr = Math.hypot(h[k], h[k + 1]); cs[k] = rr === 0 ? 1 : h[k] / rr; sn[k] = rr === 0 ? 0 : h[k + 1] / rr;
      const hk1 = h[k + 1]; h[k] = rr; h[k + 1] = 0; H.push(h);
      g[k + 1] = -sn[k] * g[k]; g[k] = cs[k] * g[k];
      hist.push(Math.abs(g[k + 1]) / bn);
      const happy = hk1 < 1e-14 * beta;
      if (hist[hist.length - 1] <= o.tol || happy) { k++; break; }
      V.push(Float64Array.from(w, (v) => v / hk1));
      if (o.cancel?.()) { k++; break; }
    }
    // solve the triangular system H y = g and update x = x + M^-1 V y
    const y = new Array(k).fill(0);
    for (let i = k - 1; i >= 0; i--) { let s = g[i]; for (let j = i + 1; j < k; j++) s -= H[j][i] * y[j]; y[i] = s / H[i][i]; }
    const upd = new Float64Array(n); for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) upd[i] += y[j] * V[j][i];
    M.apply(upd, z); for (let i = 0; i < n; i++) x[i] += z[i];
    matvec(A, x, r); mv++; for (let i = 0; i < n; i++) r[i] = b[i] - r[i];
    const tr = norm(r) / bn; if (tr <= o.tol || hist.length > o.maxit || o.cancel?.()) { hist[hist.length - 1] = tr; break outer; }
    if (!(norm(r) > 0)) break;
  }
  return finish(M.name === 'none' ? `GMRES(${m})` : `GMRES(${m}) + ${M.name}`, A, b, x, hist, bn, o, mv, bd);
}
/** Preconditioned BiCGSTAB (van der Vorst 1992), right preconditioning. */
export function bicgstab(A: CSR, b: Vec, o: Opts, M: Precond = makePrecond(A, 'none')): Result {
  const n = A.n, x = o.x0 ? Float64Array.from(o.x0) : new Float64Array(n), r = new Float64Array(n), rh = new Float64Array(n), p = new Float64Array(n), v = new Float64Array(n), s = new Float64Array(n), t = new Float64Array(n), ph = new Float64Array(n), sh = new Float64Array(n);
  const bn = norm(b) || 1; matvec(A, x, r); for (let i = 0; i < n; i++) r[i] = b[i] - r[i]; rh.set(r);
  let rho = 1, alpha = 1, omega = 1, mv = 1, bd: string | undefined; const hist = [norm(r) / bn];
  while (hist.length <= o.maxit && hist[hist.length - 1] > o.tol && Number.isFinite(hist[hist.length - 1])) {
    const rho2 = dotv(rh, r); if (rho2 === 0) { bd = 'broke down: the shadow residual became orthogonal to the residual (rho = 0)'; break; }
    const beta = (rho2 / rho) * (alpha / omega); rho = rho2;
    for (let i = 0; i < n; i++) p[i] = r[i] + beta * (p[i] - omega * v[i]);
    M.apply(p, ph); matvec(A, ph, v); mv++;
    const rv = dotv(rh, v); if (rv === 0) { bd = 'broke down: (r̂, A p) = 0'; break; }
    alpha = rho / rv;
    for (let i = 0; i < n; i++) s[i] = r[i] - alpha * v[i];
    if (norm(s) / bn <= o.tol) { for (let i = 0; i < n; i++) x[i] += alpha * ph[i]; hist.push(norm(s) / bn); break; }
    M.apply(s, sh); matvec(A, sh, t); mv++;
    const tt = dotv(t, t); if (tt === 0) { bd = 'broke down: A s = 0'; break; }
    omega = dotv(t, s) / tt;
    for (let i = 0; i < n; i++) { x[i] += alpha * ph[i] + omega * sh[i]; r[i] = s[i] - omega * t[i]; }
    hist.push(norm(r) / bn);
    if (omega === 0) { bd = 'broke down: omega = 0'; break; }
    if (o.cancel?.()) break;
  }
  return finish(M.name === 'none' ? 'BiCGSTAB' : `BiCGSTAB + ${M.name}`, A, b, x, hist, bn, o, mv, bd);
}

// ---- spectra and condition numbers ----
/** Eigenvalues of a small dense symmetric matrix (cyclic Jacobi rotations). */
export function symEigenvalues(M: number[][]): number[] {
  const n = M.length, a = M.map((r) => r.slice());
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += a[i][j] ** 2;
    if (off < 1e-26) break;
    for (let p = 0; p < n - 1; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(a[p][q]) < 1e-300) continue;
      const th = (a[q][q] - a[p][p]) / (2 * a[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const kp = a[k][p], kq = a[k][q]; a[k][p] = c * kp - s * kq; a[k][q] = s * kp + c * kq; }
      for (let k = 0; k < n; k++) { const pk = a[p][k], qk = a[q][k]; a[p][k] = c * pk - s * qk; a[q][k] = s * pk + c * qk; }
    }
  }
  return a.map((r, i) => r[i]).sort((x, y) => x - y);
}
/** Singular values of a small dense matrix (one-sided Jacobi). */
export function singularValues(M: number[][]): number[] {
  const n = M.length, U = M.map((r) => r.slice());
  for (let sweep = 0; sweep < 60; sweep++) {
    let rot = 0;
    for (let p = 0; p < n - 1; p++) for (let q = p + 1; q < n; q++) {
      let al = 0, be = 0, ga = 0; for (let k = 0; k < n; k++) { al += U[k][p] ** 2; be += U[k][q] ** 2; ga += U[k][p] * U[k][q]; }
      if (Math.abs(ga) <= 1e-15 * Math.sqrt(al * be) || ga === 0) continue; rot++;
      const zt = (be - al) / (2 * ga), t = Math.sign(zt || 1) / (Math.abs(zt) + Math.sqrt(1 + zt * zt)), c = 1 / Math.sqrt(1 + t * t), s = c * t;
      for (let k = 0; k < n; k++) { const up = U[k][p], uq = U[k][q]; U[k][p] = c * up - s * uq; U[k][q] = s * up + c * uq; }
    }
    if (!rot) break;
  }
  return Array.from({ length: n }, (_, j) => Math.sqrt(U.reduce((s, r) => s + r[j] ** 2, 0))).sort((a, b) => a - b);
}
/** Extreme eigenvalues of a symmetric matrix by Lanczos with full reorthogonalisation (k steps). */
export function lanczosExtremes(A: CSR, k = 80): { lmin: number; lmax: number } {
  const n = A.n, steps = Math.min(k, n), V: Vec[] = [], al: number[] = [], be: number[] = [];
  let v = new Float64Array(n); for (let i = 0; i < n; i++) v[i] = Math.sin(i * 12.9898 + 1.234) + 1.5; const nv = norm(v); v = v.map((x) => x / nv); V.push(v);
  const w = new Float64Array(n);
  for (let j = 0; j < steps; j++) {
    matvec(A, V[j], w); const a = dotv(w, V[j]); al.push(a);
    const u = Float64Array.from(w); for (const q of V) { const c = dotv(u, q); for (let i = 0; i < n; i++) u[i] -= c * q[i]; } for (const q of V) { const c = dotv(u, q); for (let i = 0; i < n; i++) u[i] -= c * q[i]; }
    const b2 = norm(u); if (j === steps - 1 || b2 < 1e-12) break; be.push(b2); V.push(u.map((x) => x / b2));
  }
  const m = al.length, T = Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => (i === j ? al[i] : Math.abs(i - j) === 1 ? be[Math.min(i, j)] : 0)));
  const e = symEigenvalues(T); return { lmin: e[0], lmax: e[m - 1] };
}
export type Cond = { kappa: number | null; lmin?: number; lmax?: number; how: string; symmetric: boolean };
export function conditionNumber(A: CSR, grid?: { m: number; dim: 1 | 2 }): Cond {
  const sym = isSymmetric(A);
  if (grid && sym) { const s = poissonSpectrum(grid.m, grid.dim); return { kappa: s.kappa, lmin: s.lmin, lmax: s.lmax, how: 'exact formula for the model problem', symmetric: true }; }
  if (A.n <= 150) {
    if (sym) { const e = symEigenvalues(toDense(A)); return { kappa: e[0] > 0 ? e[e.length - 1] / e[0] : Math.abs(e[e.length - 1]) / Math.min(...e.map(Math.abs)), lmin: e[0], lmax: e[e.length - 1], how: 'from all the eigenvalues', symmetric: true }; }
    const s = singularValues(toDense(A)); return { kappa: s[0] > 0 ? s[s.length - 1] / s[0] : Infinity, how: 'from all the singular values (2-norm condition number)', symmetric: false };
  }
  if (sym) { const e = lanczosExtremes(A, 90); return { kappa: e.lmin > 0 ? e.lmax / e.lmin : null, lmin: e.lmin, lmax: e.lmax, how: 'estimated with 90 Lanczos steps (the smallest eigenvalue is approximate)', symmetric: true }; }
  return { kappa: null, how: 'not computed: the matrix is not symmetric and has more than 150 rows', symmetric: false };
}
/** Residual reduction factor per iteration observed on the tail of a history, and how many iterations cut the residual tenfold. */
export function observedRate(h: number[]) {
  const n = h.length - 1; if (n < 3 || !(h[n] > 0) || !(h[0] > 0)) return null;
  const a = Math.max(1, Math.floor(n / 2)); const rate = Math.pow(h[n] / h[a], 1 / (n - a));
  return { rate, perDecade: rate < 1 && rate > 0 ? -1 / Math.log10(rate) : Infinity };
}
/** Classical CG error bound factor ((sqrt(k) - 1) / (sqrt(k) + 1)); the energy-norm error after j steps is at most 2 * factor^j times the first. */
export const cgFactor = (kappa: number) => (Math.sqrt(kappa) - 1) / (Math.sqrt(kappa) + 1);
export function rhsFor(A: CSR, kind: 'exact' | 'ones' | 'random'): { b: Vec; xstar: Vec | null } {
  const n = A.n;
  if (kind === 'ones') return { b: new Float64Array(n).fill(1), xstar: null };
  if (kind === 'random') { let s = 12345; const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; return { b: Float64Array.from({ length: n }, () => rnd() * 2 - 1), xstar: null }; }
  const xs = new Float64Array(n).fill(1); return { b: matvec(A, xs, new Float64Array(n)), xstar: xs };
}
