// Eigenmodes of the Laplacian (vibrating drum: -Δu = λu, u = 0 on the edge) by finite differences on a square grid,
// solved with shift-invert Lanczos on a banded Cholesky factor. Plus exact results (Bessel zeros, square, rectangle,
// right isosceles triangle), Weyl's law and the isospectral drum pair of Gordon, Webb and Wolpert.
// Pure maths, no DOM.

export type Grid = { nx: number; ny: number; h: number; inside: Uint8Array; /** distance fraction (0..1] to the edge for links that leave the shape (1 = a full cell) */ cut?: Float32Array };

// ---------- Bessel zeros ----------
/** Bessel function J_n(x) for integer n >= 0 (series for small x, asymptotic/recurrence otherwise), good to about 1e-14 for x < 60. */
export function besselJ(n: number, x: number): number {
  if (x === 0) return n === 0 ? 1 : 0;
  if (Math.abs(x) > 12 + n * 0.5) { // Miller's backward recurrence
    const ax = Math.abs(x), m = 2 * Math.floor((Math.max(n, ax) + 30) / 2 + 10); let bjp = 0, bj = 1e-30, sum = 0, ans = 0; const arr: number[] = new Array(m + 2).fill(0);
    for (let j = m; j > 0; j--) { const bjm = (2 * j / ax) * bj - bjp; bjp = bj; bj = bjm; if (Math.abs(bj) > 1e100) { bj *= 1e-100; bjp *= 1e-100; for (let k = j; k <= m; k++) arr[k] *= 1e-100; sum *= 1e-100; } arr[j - 1] = bj; if (j % 2 === 0 || j === 0) { /* even terms add to normalisation */ } }
    // normalise using J0 + 2 sum J_{2k} = 1
    let s = arr[0]; for (let k = 2; k <= m; k += 2) s += 2 * arr[k]; const v = arr[n] / s; return x < 0 && n % 2 ? -v : v;
  }
  let term = Math.pow(x / 2, n), f = 1; for (let i = 2; i <= n; i++) f *= i; term /= f; let sum = term; const q = -(x * x) / 4;
  for (let k = 1; k < 200; k++) { term *= q / (k * (k + n)); sum += term; if (Math.abs(term) < 1e-17 * Math.abs(sum)) break; }
  return sum;
}
/** The k-th positive zero of J_n (k = 1, 2, ...), found by scanning for sign changes then bisection/secant. */
export function besselZero(n: number, k: number): number {
  let x = Math.max(0.5, n * 0.5), prev = besselJ(n, x), found = 0; const dx = 0.05;
  for (; x < 200; x += dx) {
    const cur = besselJ(n, x + dx);
    if (prev === 0 || prev * cur < 0) { found++; if (found === k) { let lo = x, hi = x + dx, flo = prev; for (let i = 0; i < 100; i++) { const mid = (lo + hi) / 2, fm = besselJ(n, mid); if (flo * fm <= 0) hi = mid; else { lo = mid; flo = fm; } } return (lo + hi) / 2; } }
    prev = cur;
  }
  return NaN;
}
export type Mode = { lambda: number; label: string };
/** Exact eigenvalues of the unit-radius circle, sorted: j_{m,k}^2, with m = 0 once and m >= 1 twice (cos and sin). */
export function circleEigenvalues(R: number, count: number): Mode[] {
  const out: Mode[] = [];
  for (let m = 0; m <= 12; m++) for (let k = 1; k <= 8; k++) { const z = besselZero(m, k); if (isFinite(z)) { out.push({ lambda: (z / R) ** 2, label: `J${m}, #${k}` }); if (m > 0) out.push({ lambda: (z / R) ** 2, label: `J${m}, #${k}` }); } }
  return out.sort((a, b) => a.lambda - b.lambda).slice(0, count);
}
/** Exact eigenvalues of an a x b rectangle: pi^2 (m^2/a^2 + n^2/b^2). */
export function rectEigenvalues(a: number, b: number, count: number): Mode[] {
  const out: Mode[] = []; for (let m = 1; m <= 30; m++) for (let n = 1; n <= 30; n++) out.push({ lambda: Math.PI ** 2 * (m * m / (a * a) + n * n / (b * b)), label: `(${m}, ${n})` });
  return out.sort((x, y) => x.lambda - y.lambda).slice(0, count);
}
/** Exact eigenvalues of the right isosceles triangle with legs L: pi^2 (m^2 + n^2) / L^2 with m > n >= 1. */
export function rightTriangleEigenvalues(L: number, count: number): Mode[] {
  const out: Mode[] = []; for (let m = 2; m <= 40; m++) for (let n = 1; n < m; n++) out.push({ lambda: Math.PI ** 2 * (m * m + n * n) / (L * L), label: `(${m}, ${n})` });
  return out.sort((x, y) => x.lambda - y.lambda).slice(0, count);
}
/** Weyl's law with Pleijel's second term: N(lambda) ~ A lambda / (4 pi) - P sqrt(lambda) / (4 pi) for a Dirichlet drum of area A and perimeter P. */
export const weylCount = (lambda: number, area: number, perimeter: number) => (area * lambda) / (4 * Math.PI) - (perimeter * Math.sqrt(lambda)) / (4 * Math.PI);

// ---------- grids for shapes ----------
function fromFn(w: number, hgt: number, n: number, inside: (x: number, y: number) => boolean): Grid {
  // nodes at (i h, j h), i = 0..nx, j = 0..ny with h = 1/n; boundary nodes are the ones outside, which carry u = 0
  const nx = Math.round(w * n) + 1, ny = Math.round(hgt * n) + 1, h = 1 / n, g = new Uint8Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) g[j * nx + i] = inside(i * h, j * h) ? 1 : 0;
  return { nx, ny, h, inside: g };
}
export const squareGrid = (n: number): Grid => fromFn(1, 1, n, (x, y) => x > 1e-9 && x < 1 - 1e-9 && y > 1e-9 && y < 1 - 1e-9);
export const rectGrid = (a: number, b: number, n: number): Grid => fromFn(a, b, n, (x, y) => x > 1e-9 && x < a - 1e-9 && y > 1e-9 && y < b - 1e-9);
/** Unit-square-based L (three unit squares): [0,2]^2 without the top-right square. Area 3. */
export const lGrid = (n: number): Grid => fromFn(2, 2, n, (x, y) => x > 1e-9 && x < 2 - 1e-9 && y > 1e-9 && y < 2 - 1e-9 && !(x >= 1 - 1e-9 && y >= 1 - 1e-9));
/** Right isosceles triangle with legs 1: the hypotenuse x + y = 1 passes through grid nodes, so no staircase error. */
export const triangleGrid = (n: number): Grid => fromFn(1, 1, n, (x, y) => x > 1e-9 && y > 1e-9 && x + y < 1 - 1e-9);
export function circleGrid(R: number, n: number, cutCorrect = true): Grid { // radius R (in units), centre in the middle
  const d = 2 * R; const g = fromFn(d, d, n, (x, y) => Math.hypot(x - R, y - R) < R - 1e-9);
  if (cutCorrect) addCuts(g, (x, y) => Math.hypot(x - R, y - R) - R); return g;
}
export function ellipseGrid(a: number, b: number, n: number, cutCorrect = true): Grid {
  const f = (x: number, y: number) => ((x - a) / a) ** 2 + ((y - b) / b) ** 2 - 1; const g = fromFn(2 * a, 2 * b, n, (x, y) => f(x, y) < 0);
  if (cutCorrect) addCuts(g, (x, y) => f(x, y) / 2 * Math.min(a, b)); return g; // approximate signed distance (the fraction is only used to size a cut, not for the shape)
}
export const ringGrid = (r1: number, r2: number, n: number): Grid => fromFn(2 * r2, 2 * r2, n, (x, y) => { const d = Math.hypot(x - r2, y - r2); return d < r2 - 1e-9 && d > r1 + 1e-9; });
export const stadiumGrid = (len: number, r: number, n: number): Grid => fromFn(len + 2 * r, 2 * r, n, (x, y) => { const cx = Math.min(Math.max(x, r), r + len); return Math.hypot(x - cx, y - r) < r - 1e-9; });
/** From a coarse painted picture (rows of 0/1, row 0 at the top), each painted cell becomes k x k cells; edges stay on grid lines, so no staircase error. A node is inside only if every painted cell touching it is painted. */
export function paintedGrid(cells: number[][], k: number): Grid {
  const R = cells.length, C = cells[0].length, nx = C * k + 1, ny = R * k + 1, inside = new Uint8Array(nx * ny);
  const on = (r: number, c: number) => r >= 0 && r < R && c >= 0 && c < C && cells[R - 1 - r][c] === 1;
  for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const cs = i % k === 0 ? [i / k - 1, i / k] : [Math.floor(i / k)], rs = j % k === 0 ? [j / k - 1, j / k] : [Math.floor(j / k)];
    inside[j * nx + i] = rs.every((r) => cs.every((c) => on(r, c))) ? 1 : 0;
  }
  return { nx, ny, h: 1 / k, inside };
}
/** For each interior node, find how far (0..1 of a cell) each of its four links goes before the shape's edge, using the signed function f (negative inside). Stored as 4 floats per node: E, W, N, S. */
function addCuts(g: Grid, f: (x: number, y: number) => number) {
  const { nx, ny, h } = g; const cut = new Float32Array(nx * ny * 4).fill(1); const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (g.inside[j * nx + i]) for (let d = 0; d < 4; d++) {
    const ii = i + dirs[d][0], jj = j + dirs[d][1]; const out = ii < 0 || jj < 0 || ii >= nx || jj >= ny || !g.inside[jj * nx + ii];
    if (out) { let lo = 0, hi = 1; const x0 = i * h, y0 = j * h; for (let it = 0; it < 40; it++) { const m = (lo + hi) / 2; if (f(x0 + dirs[d][0] * m * h, y0 + dirs[d][1] * m * h) < 0) lo = m; else hi = m; } cut[(j * nx + i) * 4 + d] = Math.max(0.05, (lo + hi) / 2); }
  }
  g.cut = cut;
}
export const count = (g: Grid) => { let c = 0; for (let k = 0; k < g.inside.length; k++) c += g.inside[k]; return c; };
export const gridArea = (g: Grid) => count(g) * g.h * g.h;

// ---------- the eigen-solver ----------
export type Eig = { values: number[]; vectors: Float64Array[]; grid: Grid; iterations: number; n: number; residual: number[] };
/** Smallest `k` eigenvalues (and vectors, full grid size, zero outside) of -Δ with Dirichlet edges on the grid. */
export function eigenmodes(g: Grid, k: number, seedNum = 1): Eig {
  const { nx, ny, h } = g; const idx = new Int32Array(nx * ny).fill(-1); const transpose = nx > ny; let N = 0;
  const A = transpose ? ny : nx, B = transpose ? nx : ny; // order so the fast index runs along the shorter side
  for (let b = 0; b < B; b++) for (let a = 0; a < A; a++) { const i = transpose ? b : a, j = transpose ? a : b; if (g.inside[j * nx + i]) idx[j * nx + i] = N++; }
  if (N === 0) return { values: [], vectors: [], grid: g, iterations: 0, n: 0, residual: [] };
  const nbrs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  // band width
  let bw = 0; const diag = new Float64Array(N); const off: [number, number, number][] = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const p = idx[j * nx + i]; if (p < 0) continue;
    let d = 0; for (let t = 0; t < 4; t++) { const ii = i + nbrs[t][0], jj = j + nbrs[t][1]; const q = ii >= 0 && jj >= 0 && ii < nx && jj < ny ? idx[jj * nx + ii] : -1;
      if (q >= 0) { d += 1; if (q > p) { off.push([p, q, -1]); bw = Math.max(bw, q - p); } } else { const a = g.cut ? g.cut[(j * nx + i) * 4 + t] : 1; d += 1 / a; } }
    diag[p] = d / (h * h); }
  // banded storage: L[p][0..bw] holds A[p][p-bw+..]; use row-oriented lower band: band[p*(bw+1) + (bw - (p-q))] = A[p][q], q <= p
  const W = bw + 1; const band = new Float64Array(N * W);
  for (let p = 0; p < N; p++) band[p * W + bw] = diag[p];
  for (const [p, q] of off) band[q * W + (bw - (q - p))] = -1 / (h * h);
  // banded Cholesky A = L L^T in place
  for (let p = 0; p < N; p++) {
    const q0 = Math.max(0, p - bw);
    for (let q = q0; q <= p; q++) {
      let s = band[p * W + bw - (p - q)];
      const r0 = Math.max(q0, q - bw);
      for (let r = r0; r < q; r++) s -= band[p * W + bw - (p - r)] * band[q * W + bw - (q - r)];
      if (q === p) band[p * W + bw] = Math.sqrt(Math.max(s, 1e-300)); else band[p * W + bw - (p - q)] = s / band[q * W + bw];
    }
  }
  const solve = (b: Float64Array, x: Float64Array) => {
    for (let p = 0; p < N; p++) { let s = b[p]; const q0 = Math.max(0, p - bw); for (let q = q0; q < p; q++) s -= band[p * W + bw - (p - q)] * x[q]; x[p] = s / band[p * W + bw]; }
    for (let p = N - 1; p >= 0; p--) { let s = x[p]; const q1 = Math.min(N - 1, p + bw); for (let q = p + 1; q <= q1; q++) s -= band[q * W + bw - (q - p)] * x[q]; x[p] = s / band[p * W + bw]; }
  };
  const applyA = (x: Float64Array, y: Float64Array) => { for (let p = 0; p < N; p++) y[p] = diag[p] * x[p]; for (const [p, q] of off) { y[p] -= x[q] / (h * h); y[q] -= x[p] / (h * h); } };
  // Lanczos on A^{-1} with full reorthogonalisation
  const m = Math.min(N, Math.max(3 * k + 40, 70)); const V: Float64Array[] = []; const alpha: number[] = [], beta: number[] = [];
  let rng = seedNum; const rnd = () => { rng = (rng * 1664525 + 1013904223) >>> 0; return rng / 4294967296 - 0.5; };
  let v = new Float64Array(N); for (let p = 0; p < N; p++) v[p] = rnd(); let nv = Math.sqrt(dot(v, v)); for (let p = 0; p < N; p++) v[p] /= nv; V.push(v);
  const w = new Float64Array(N); let it = 0;
  for (let j = 0; j < m; j++) {
    it++; solve(V[j], w); const a = dot(w, V[j]); alpha.push(a);
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i <= j; i++) { const c = dot(w, V[i]); for (let p = 0; p < N; p++) w[p] -= c * V[i][p]; }
    const b = Math.sqrt(dot(w, w)); if (j === m - 1 || b < 1e-12) { beta.push(b); break; }
    beta.push(b); const nxt = new Float64Array(N); for (let p = 0; p < N; p++) nxt[p] = w[p] / b; V.push(nxt);
  }
  const mm = alpha.length; const { d, z } = tridiagEigen(alpha.slice(), beta.slice(0, mm - 1));
  const order = d.map((_, i) => i).sort((p, q) => d[q] - d[p]); // largest of A^-1 first
  const values: number[] = [], vectors: Float64Array[] = [], residual: number[] = [];
  for (let t = 0; t < Math.min(k, mm); t++) {
    const col = order[t]; const lam = 1 / d[col]; const vec = new Float64Array(nx * ny); const raw = new Float64Array(N);
    for (let j = 0; j < mm; j++) { const c = z[j][col]; for (let p = 0; p < N; p++) raw[p] += c * V[j][p]; }
    // residual of A v = lambda v
    let nr = 0; for (let p = 0; p < N; p++) nr += raw[p] * raw[p]; nr = Math.sqrt(nr); for (let p = 0; p < N; p++) raw[p] /= nr;
    const Av = new Float64Array(N); applyA(raw, Av); let res = 0; for (let p = 0; p < N; p++) res += (Av[p] - lam * raw[p]) ** 2;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const p = idx[j * nx + i]; if (p >= 0) vec[j * nx + i] = raw[p]; }
    values.push(lam); vectors.push(vec); residual.push(Math.sqrt(res) / lam);
  }
  return { values, vectors, grid: g, iterations: it, n: N, residual };
}
const dot = (a: Float64Array, b: Float64Array) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
/** Eigenvalues and eigenvectors of a symmetric tridiagonal matrix (diagonal d, off-diagonal e) by the implicit QL method. z[row][col]. */
export function tridiagEigen(d: number[], e: number[]): { d: number[]; z: number[][] } {
  const n = d.length; const ee = [...e, 0]; const z: number[][] = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
  for (let l = 0; l < n; l++) {
    let iter = 0, mI;
    do {
      for (mI = l; mI < n - 1; mI++) { const dd = Math.abs(d[mI]) + Math.abs(d[mI + 1]); if (Math.abs(ee[mI]) <= 1e-16 * dd) break; }
      if (mI !== l) {
        if (iter++ > 200) break;
        let g = (d[l + 1] - d[l]) / (2 * ee[l]); let r = Math.hypot(g, 1); g = d[mI] - d[l] + ee[l] / (g + (g >= 0 ? Math.abs(r) : -Math.abs(r)));
        let s = 1, c = 1, p = 0, i;
        for (i = mI - 1; i >= l; i--) {
          let f = s * ee[i]; const b = c * ee[i]; r = Math.hypot(f, g); ee[i + 1] = r;
          if (r === 0) { d[i + 1] -= p; ee[mI] = 0; break; }
          s = f / r; c = g / r; g = d[i + 1] - p; r = (d[i] - g) * s + 2 * c * b; p = s * r; d[i + 1] = g + p; g = c * r - b;
          for (let k = 0; k < n; k++) { f = z[k][i + 1]; z[k][i + 1] = s * z[k][i] + c * f; z[k][i] = c * z[k][i] - s * f; }
        }
        if (r === 0 && i >= l) continue;
        d[l] -= p; ee[l] = g; ee[mI] = 0;
      }
    } while (mI !== l);
  }
  return { d, z };
}

// ---------- the isospectral pair (Gordon, Webb and Wolpert 1992; this version uses seven half-squares, as in Chapman 1995) ----------
type Tri = [[number, number], [number, number], [number, number]];
/** Two drums made of seven right isosceles triangles (legs 1) glued in the two different ways of the Fano plane: points and lines. */
export const ISO_A: Tri[] = [[[0,0],[1,0],[0,1]],[[-1,1],[-1,0],[0,1]],[[1,-1],[1,0],[0,-1]],[[0,0],[-1,0],[0,1]],[[0,0],[1,0],[0,-1]],[[1,-1],[1,-2],[0,-1]],[[1,-1],[1,0],[2,-1]]];
export const ISO_B: Tri[] = [[[0,0],[1,0],[0,1]],[[-1,1],[-1,0],[0,1]],[[-1,-1],[-1,0],[0,-1]],[[0,0],[-1,0],[0,1]],[[0,0],[-1,0],[0,-1]],[[-1,-1],[-1,-2],[0,-1]],[[-1,-1],[-1,-2],[-2,-1]]];
const inTri = (t: Tri, x: number, y: number) => {
  const s = (a: number[], b: number[]) => (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
  const d1 = s(t[0], t[1]), d2 = s(t[1], t[2]), d3 = s(t[2], t[0]); return (d1 > 0 && d2 > 0 && d3 > 0) || (d1 < 0 && d2 < 0 && d3 < 0);
};
/** A grid for a polygon given as a union of lattice triangles (legs on axes and 45-degree edges, so edges run through grid nodes exactly). */
export function triangleUnionGrid(tris: Tri[], n: number): Grid {
  const xs = tris.flat().map((p) => p[0]), ys = tris.flat().map((p) => p[1]); const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, hgt = Math.max(...ys) - y0;
  const dirs = Array.from({ length: 16 }, (_, k) => ((k + 0.37) * 2 * Math.PI) / 16);
  return fromFn(w, hgt, n, (px, py) => { const X = px + x0, Y = py + y0; return dirs.every((a) => { const ox = X + 1e-5 * Math.cos(a), oy = Y + 1e-5 * Math.sin(a); return tris.some((t) => inTri(t, ox, oy)); }); });
}
/** Boundary length of a union of lattice triangles (counts edges that belong to exactly one triangle). */
export function trianglePerimeter(tris: Tri[]): number {
  const key = (a: number[], b: number[]) => (a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]) ? `${a}|${b}` : `${b}|${a}`); const cnt = new Map<string, number>(); const len = new Map<string, number>();
  for (const t of tris) for (let i = 0; i < 3; i++) { const a = t[i], b = t[(i + 1) % 3], k = key(a, b); cnt.set(k, (cnt.get(k) || 0) + 1); len.set(k, Math.hypot(a[0] - b[0], a[1] - b[1])); }
  let p = 0; for (const [k, c] of cnt) if (c === 1) p += len.get(k)!; return p;
}
export const triangleArea = (tris: Tri[]) => tris.length * 0.5;
/** Richardson extrapolation of an eigenvalue computed on grids with n and 2n cells per unit, for an error that falls like h^p (p = 2 smooth, 4/3 at a re-entrant corner). */
export const richardson = (coarse: number, fine: number, p = 2) => { const r = Math.pow(2, p); return (r * fine - coarse) / (r - 1); };
/** Nodal-set (sand) brightness 0..1 for a mode: 1 where |u| is tiny. */
export const sand = (u: number, umax: number, width = 0.06) => { const a = Math.abs(u) / (umax || 1); return a >= width ? 0 : 1 - a / width; };
/** The idealised Chladni figure of a free square plate: cos(m pi x) cos(n pi y) - cos(n pi x) cos(m pi y) on [0,1]^2 (a classical textbook model; real plates obey the biharmonic equation). */
export const chladniSquare = (m: number, n: number, x: number, y: number) => Math.cos(m * Math.PI * x) * Math.cos(n * Math.PI * y) - Math.cos(n * Math.PI * x) * Math.cos(m * Math.PI * y);
