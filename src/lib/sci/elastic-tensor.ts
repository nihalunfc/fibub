// Elastic tensor basics: Voigt-Reuss-Hill averages, Born stability, directional Young's, shear and linear
// compressibility, Poisson's ratio, Christoffel sound speeds, anisotropy indices. Plain TypeScript, no DOM.
// Voigt notation: 1 = xx, 2 = yy, 3 = zz, 4 = yz, 5 = xz, 6 = xy; stiffness C in any pressure unit (GPa below).
export type Mat = number[][];
export type Vec = number[];

export const PAIRS: [number, number][] = [[0, 0], [1, 1], [2, 2], [1, 2], [0, 2], [0, 1]];
export const vIndex = (i: number, j: number) => (i === j ? i : 6 - i - j);

export const zeros = (n: number): Mat => Array.from({ length: n }, () => new Array(n).fill(0));
export function matVec(M: Mat, v: Vec): Vec { return M.map((r) => r.reduce((s, x, j) => s + x * v[j], 0)); }
export const dot = (a: Vec, b: Vec) => a.reduce((s, x, i) => s + x * b[i], 0);

/** Inverse by Gauss-Jordan elimination with partial pivoting; null when singular. */
export function inverse(M: Mat): Mat | null {
  const n = M.length, A = M.map((r, i) => [...r, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]);
  const scale = Math.max(...M.flat().map(Math.abs)) || 1;
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    if (Math.abs(A[p][c]) < 1e-13 * scale) return null;
    [A[c], A[p]] = [A[p], A[c]];
    const d = A[c][c];
    for (let j = 0; j < 2 * n; j++) A[c][j] /= d;
    for (let r = 0; r < n; r++) if (r !== c) { const f = A[r][c]; if (f) for (let j = 0; j < 2 * n; j++) A[r][j] -= f * A[c][j]; }
  }
  return A.map((r) => r.slice(n));
}

/** Eigenvalues (ascending) and eigenvectors (columns of `vectors`) of a symmetric matrix, cyclic Jacobi. */
export function jacobi(S: Mat): { values: Vec; vectors: Mat } {
  const n = S.length, A = S.map((r) => r.slice()), V = zeros(n);
  for (let i = 0; i < n; i++) V[i][i] = 1;
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += A[i][j] * A[i][j];
    if (off < 1e-30) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(A[p][q]) < 1e-300) continue;
      const th = (A[q][q] - A[p][p]) / (2 * A[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const x = A[k][p], y = A[k][q]; A[k][p] = c * x - s * y; A[k][q] = s * x + c * y; }
      for (let k = 0; k < n; k++) { const x = A[p][k], y = A[q][k]; A[p][k] = c * x - s * y; A[q][k] = s * x + c * y; }
      for (let k = 0; k < n; k++) { const x = V[k][p], y = V[k][q]; V[k][p] = c * x - s * y; V[k][q] = s * x + c * y; }
    }
  }
  const idx = A.map((_, i) => i).sort((a, b) => A[a][a] - A[b][b]);
  return { values: idx.map((i) => A[i][i]), vectors: V.map((r) => idx.map((i) => r[i])) };
}

// ---------- input ----------
export const SYSTEMS: Record<string, { n: number; names: string; note: string }> = {
  isotropic: { n: 2, names: 'E ν', note: "Young's modulus and Poisson's ratio" },
  cubic: { n: 3, names: 'C11 C12 C44', note: '3 constants' },
  hexagonal: { n: 5, names: 'C11 C12 C13 C33 C44', note: '5 constants, C66 = (C11 − C12)/2' },
  trigonal: { n: 6, names: 'C11 C12 C13 C14 C33 C44', note: '6 constants (classes 32, 3m, -3m), C66 = (C11 − C12)/2' },
  tetragonal: { n: 6, names: 'C11 C12 C13 C33 C44 C66', note: '6 constants (classes 4mm, 422, -42m, 4/mmm)' },
  orthorhombic: { n: 9, names: 'C11 C22 C33 C12 C13 C23 C44 C55 C66', note: '9 constants' },
};

function fill(pairs: [number, number, number][]): Mat {
  const C = zeros(6);
  for (const [i, j, v] of pairs) { C[i - 1][j - 1] = v; C[j - 1][i - 1] = v; }
  return C;
}
export function fromSystem(sys: string, v: Vec): Mat {
  const spec = SYSTEMS[sys];
  if (!spec) throw new Error(`Unknown crystal system "${sys}". Use ${Object.keys(SYSTEMS).join(', ')}.`);
  if (v.length !== spec.n) throw new Error(`${sys[0].toUpperCase() + sys.slice(1)} needs ${spec.n} numbers (${spec.names}), you gave ${v.length}.`);
  switch (sys) {
    case 'isotropic': { const [E, nu] = v, l = (E * nu) / ((1 + nu) * (1 - 2 * nu)), m = E / (2 * (1 + nu)); return fill([[1, 1, l + 2 * m], [2, 2, l + 2 * m], [3, 3, l + 2 * m], [1, 2, l], [1, 3, l], [2, 3, l], [4, 4, m], [5, 5, m], [6, 6, m]]); }
    case 'cubic': { const [a, b, c] = v; return fill([[1, 1, a], [2, 2, a], [3, 3, a], [1, 2, b], [1, 3, b], [2, 3, b], [4, 4, c], [5, 5, c], [6, 6, c]]); }
    case 'hexagonal': { const [a, b, c, d, e] = v; return fill([[1, 1, a], [2, 2, a], [3, 3, d], [1, 2, b], [1, 3, c], [2, 3, c], [4, 4, e], [5, 5, e], [6, 6, (a - b) / 2]]); }
    case 'trigonal': { const [a, b, c, f, d, e] = v; return fill([[1, 1, a], [2, 2, a], [3, 3, d], [1, 2, b], [1, 3, c], [2, 3, c], [1, 4, f], [2, 4, -f], [5, 6, f], [4, 4, e], [5, 5, e], [6, 6, (a - b) / 2]]); }
    case 'tetragonal': { const [a, b, c, d, e, g] = v; return fill([[1, 1, a], [2, 2, a], [3, 3, d], [1, 2, b], [1, 3, c], [2, 3, c], [4, 4, e], [5, 5, e], [6, 6, g]]); }
    default: { const [c11, c22, c33, c12, c13, c23, c44, c55, c66] = v; return fill([[1, 1, c11], [2, 2, c22], [3, 3, c33], [1, 2, c12], [1, 3, c13], [2, 3, c23], [4, 4, c44], [5, 5, c55], [6, 6, c66]]); }
  }
}

/** Reads a pasted stiffness matrix (36 numbers in 6 rows, or a triangle of 21) or a line such as "cubic 168.4 121.4 75.4". */
export function parseStiffness(text: string): { C: Mat; note: string } | { error: string } {
  const lines = text.split(/\r?\n/).map((l) => l.replace(/#.*$/, '').trim()).filter(Boolean);
  if (!lines.length) return { error: 'Paste a 6 × 6 stiffness matrix, or write a line such as "cubic 168.4 121.4 75.4".' };
  const first = lines[0].split(/[\s,;]+/);
  if (/^[A-Za-z]/.test(first[0])) {
    const sys = first[0].toLowerCase(), vals = first.slice(1).map(Number);
    if (!SYSTEMS[sys]) return { error: `"${first[0]}" is not a crystal system I know. Use ${Object.keys(SYSTEMS).join(', ')}.` };
    if (vals.some((x) => !Number.isFinite(x))) return { error: `After "${sys}", give numbers only: ${SYSTEMS[sys].names}.` };
    try { return { C: fromSystem(sys, vals), note: `Built from ${sys} constants (${SYSTEMS[sys].names}).` }; } catch (e) { return { error: (e as Error).message }; }
  }
  const rows: number[][] = [];
  for (const l of lines) {
    const t = l.split(/[\s,;|]+/).filter(Boolean).map(Number);
    if (t.some((x) => !Number.isFinite(x))) return { error: `Row ${rows.length + 1} has something that is not a number. Use plain numbers separated by spaces, tabs or commas.` };
    rows.push(t);
  }
  const lens = rows.map((r) => r.length);
  const C = zeros(6);
  const same = (a: number[]) => a.length === rows.length && a.every((x, i) => x === rows[i].length);
  let note = '';
  if (rows.length === 6 && lens.every((x) => x === 6)) {
    let asym = 0;
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) C[i][j] = rows[i][j];
    const sc = Math.max(...C.flat().map(Math.abs)) || 1;
    for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) asym = Math.max(asym, Math.abs(C[i][j] - C[j][i]));
    if (asym > 1e-3 * sc) return { error: `The matrix is not symmetric (largest difference ${+asym.toPrecision(3)}). A stiffness matrix must satisfy Cij = Cji; check for a typo or a transposed row.` };
    for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) { const a = (C[i][j] + C[j][i]) / 2; C[i][j] = a; C[j][i] = a; }
    note = '6 × 6 matrix read.';
  } else if (same([6, 5, 4, 3, 2, 1])) {
    rows.forEach((r, i) => r.forEach((x, k) => { C[i][i + k] = x; C[i + k][i] = x; })); note = 'Upper triangle read; the rest follows from Cij = Cji.';
  } else if (same([1, 2, 3, 4, 5, 6])) {
    rows.forEach((r, i) => r.forEach((x, k) => { C[i][k] = x; C[k][i] = x; })); note = 'Lower triangle read; the rest follows from Cij = Cji.';
  } else return { error: `I need 6 rows of 6 numbers (or a triangle of 6, 5, 4, 3, 2, 1 numbers), but found ${rows.length} row${rows.length === 1 ? '' : 's'} with ${lens.join(', ')} numbers.` };
  return { C, note };
}

// ---------- averages and stability ----------
export type Averages = {
  KV: number; GV: number; KR: number; GR: number; KH: number; GH: number;
  EV: number; EH: number; ER: number; nuV: number; nuR: number; nuH: number; lambdaH: number;
  AU: number; AL: number; pugh: number; hv: number;
};
const E_of = (K: number, G: number) => (9 * K * G) / (3 * K + G);
const nu_of = (K: number, G: number) => (3 * K - 2 * G) / (2 * (3 * K + G));

export function averages(C: Mat, S: Mat): Averages {
  const KV = (C[0][0] + C[1][1] + C[2][2] + 2 * (C[0][1] + C[0][2] + C[1][2])) / 9;
  const GV = (C[0][0] + C[1][1] + C[2][2] - (C[0][1] + C[0][2] + C[1][2]) + 3 * (C[3][3] + C[4][4] + C[5][5])) / 15;
  const KR = 1 / (S[0][0] + S[1][1] + S[2][2] + 2 * (S[0][1] + S[0][2] + S[1][2]));
  const GR = 15 / (4 * (S[0][0] + S[1][1] + S[2][2]) - 4 * (S[0][1] + S[0][2] + S[1][2]) + 3 * (S[3][3] + S[4][4] + S[5][5]));
  const KH = (KV + KR) / 2, GH = (GV + GR) / 2, k = GH / KH;
  return {
    KV, GV, KR, GR, KH, GH, EV: E_of(KV, GV), ER: E_of(KR, GR), EH: E_of(KH, GH), nuV: nu_of(KV, GV), nuR: nu_of(KR, GR), nuH: nu_of(KH, GH), lambdaH: KH - (2 * GH) / 3,
    AU: 5 * (GV / GR) + KV / KR - 6,
    AL: Math.sqrt(Math.log(KV / KR) ** 2 + 5 * Math.log(GV / GR) ** 2),
    pugh: KH / GH,
    hv: 2 * Math.pow(k * k * GH, 0.585) - 3,
  };
}

export type Stability = { stable: boolean; eigen: Vec; minEig: number; rule?: string; ruleOk?: boolean };
export function stability(C: Mat): Stability {
  const eigen = jacobi(C).values;
  const out: Stability = { stable: eigen[0] > 0, eigen, minEig: eigen[0] };
  const sc = Math.max(...C.flat().map(Math.abs)), t = 1e-9 * sc;
  const eq = (a: number, b: number) => Math.abs(a - b) <= t;
  const zero = (a: number) => Math.abs(a) <= t;
  const cubic = eq(C[0][0], C[1][1]) && eq(C[0][0], C[2][2]) && eq(C[0][1], C[0][2]) && eq(C[0][1], C[1][2]) && eq(C[3][3], C[4][4]) && eq(C[3][3], C[5][5]) &&
    C.every((r, i) => r.every((x, j) => (i < 3 && j < 3) || (i === j) || zero(x)));
  if (cubic) { const [a, b, c] = [C[0][0], C[0][1], C[3][3]]; out.rule = 'Cubic criteria: C11 > |C12|, C11 + 2·C12 > 0, C44 > 0'; out.ruleOk = a > Math.abs(b) && a + 2 * b > 0 && c > 0; }
  return out;
}

// ---------- directional properties ----------
export const unit = (v: Vec): Vec => { const n = Math.hypot(v[0], v[1], v[2]); return [v[0] / n, v[1] / n, v[2] / n]; };
export const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const bvec = (n: Vec): Vec => [n[0] * n[0], n[1] * n[1], n[2] * n[2], n[1] * n[2], n[0] * n[2], n[0] * n[1]];
const quad = (S: Mat, a: Vec, b: Vec) => { let s = 0; for (let i = 0; i < 6; i++) { let t = 0; for (let j = 0; j < 6; j++) t += S[i][j] * b[j]; s += a[i] * t; } return s; };
const tvec = (n: Vec, m: Vec): Vec => [n[0] * m[0], n[1] * m[1], n[2] * m[2], (n[1] * m[2] + n[2] * m[1]) / 2, (n[0] * m[2] + n[2] * m[0]) / 2, (n[0] * m[1] + n[1] * m[0]) / 2];

/** Young's modulus along unit vector n: 1/E = S_ijkl n_i n_j n_k n_l. */
export function young(S: Mat, n: Vec): number { const b = bvec(n); return 1 / quad(S, b, b); }
/** Linear compressibility along n (per pressure unit): S_ijkk n_i n_j. */
export function linComp(S: Mat, n: Vec): number { const b = bvec(n), s = S.map((r) => r[0] + r[1] + r[2]); return dot(b, s); }
/** Shear modulus for shear along m on the plane with normal n (n perpendicular to m): 1/(4 S_ijkl n_i m_j n_k m_l). */
export function shear(S: Mat, n: Vec, m: Vec): number { const t = tvec(n, m); return 1 / (4 * quad(S, t, t)); }
/** Poisson's ratio for load along n, strain along m (perpendicular): −S_ijkl n_i n_j m_k m_l / S_ijkl n_i n_j n_k n_l. */
export function poisson(S: Mat, n: Vec, m: Vec): number { const bn = bvec(n), bm = bvec(m); return -quad(S, bn, bm) / quad(S, bn, bn); }

/** A unit vector perpendicular to n at angle chi around it. */
export function perp(n: Vec, chi: number): Vec {
  const a: Vec = Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
  const e1 = unit(cross(n, a)), e2 = cross(n, e1);
  return [Math.cos(chi) * e1[0] + Math.sin(chi) * e2[0], Math.cos(chi) * e1[1] + Math.sin(chi) * e2[1], Math.cos(chi) * e1[2] + Math.sin(chi) * e2[2]];
}
export function shearRange(S: Mat, n: Vec, steps = 36): [number, number] {
  let lo = Infinity, hi = -Infinity;
  for (let k = 0; k < steps; k++) { const g = shear(S, n, perp(n, (Math.PI * k) / steps)); if (g < lo) lo = g; if (g > hi) hi = g; }
  return [lo, hi];
}
export function poissonRange(S: Mat, n: Vec, steps = 36): [number, number] {
  let lo = Infinity, hi = -Infinity;
  for (let k = 0; k < steps; k++) { const v = poisson(S, n, perp(n, (Math.PI * k) / steps)); if (v < lo) lo = v; if (v > hi) hi = v; }
  return [lo, hi];
}

/** Christoffel matrix Γ_ik = C_ijkl n_j n_l (same unit as C). */
export function christoffel(C: Mat, n: Vec): Mat {
  const G = zeros(3);
  for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) { let s = 0; for (let j = 0; j < 3; j++) for (let l = 0; l < 3; l++) s += C[vIndex(i, j)][vIndex(k, l)] * n[j] * n[l]; G[i][k] = s; }
  return G;
}
export type Waves = { v: Vec; pol: Vec[]; lamda: Vec; longitudinality: Vec };
/** Phase velocities of the three acoustic waves along n, fastest first. C in GPa, rho in kg/m3, speeds in m/s. */
export function waves(C: Mat, rho: number, n: Vec): Waves {
  const e = jacobi(christoffel(C, n)), order = [2, 1, 0];
  const lamda = order.map((k) => e.values[k]);
  const pol = order.map((k) => [e.vectors[0][k], e.vectors[1][k], e.vectors[2][k]]);
  return { v: lamda.map((l) => Math.sqrt(Math.max(l, 0) * 1e9 / rho)), pol, lamda, longitudinality: pol.map((p) => Math.abs(dot(p, n))) };
}

export type Extremes = { E: [number, number]; beta: [number, number]; G: [number, number]; nu: [number, number]; dirs: { Emin: Vec; Emax: Vec } };
/** Smallest and largest value of each directional property over all directions: a grid search on a hemisphere,
 *  then a local pattern search from the best grid point so the extremes are found to many digits. */
export function extremes(S: Mat, nTheta = 60): Extremes {
  const dirOf = (th: number, ph: number): Vec => [Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)];
  type P3 = [number, number, number];
  const fns: ((p: P3) => number)[] = [
    (p) => young(S, dirOf(p[0], p[1])), (p) => linComp(S, dirOf(p[0], p[1])),
    (p) => { const n = dirOf(p[0], p[1]); return shear(S, n, perp(n, p[2])); },
    (p) => { const n = dirOf(p[0], p[1]); return poisson(S, n, perp(n, p[2])); },
  ];
  // best[f][0] = minimum, best[f][1] = maximum, each with its position
  const best = fns.map(() => [{ v: Infinity, p: [0, 0, 0] as P3 }, { v: -Infinity, p: [0, 0, 0] as P3 }]);
  const upd = (f: number, v: number, p: P3) => { if (v < best[f][0].v) best[f][0] = { v, p }; if (v > best[f][1].v) best[f][1] = { v, p }; };
  for (let a = 0; a <= nTheta; a++) {
    const th = (Math.PI / 2) * (a / nTheta), nph = a === 0 ? 1 : 4 * a;
    for (let b = 0; b < nph; b++) {
      const ph = (2 * Math.PI * b) / nph, n = dirOf(th, ph);
      upd(0, young(S, n), [th, ph, 0]); upd(1, linComp(S, n), [th, ph, 0]);
      if (a % 2 === 0) for (let k = 0; k < 12; k++) { const chi = (Math.PI * k) / 12, m = perp(n, chi); upd(2, shear(S, n, m), [th, ph, chi]); upd(3, poisson(S, n, m), [th, ph, chi]); }
    }
  }
  const out: [number, number][] = [], dirs: Vec[] = [];
  best.forEach((bb, f) => {
    const res: number[] = [];
    [0, 1].forEach((side) => {
      const sgn = side === 0 ? -1 : 1;
      let p = bb[side].p.slice() as P3, v = fns[f](p), h = 0.04;
      for (let it = 0; it < 40 && h > 1e-9; it++) {
        let moved = false;
        for (let d = 0; d < 3; d++) for (const dd of [h, -h]) { const q = p.slice() as P3; q[d] += dd; const w = fns[f](q); if (sgn * w > sgn * v + 1e-15 * Math.abs(v)) { p = q; v = w; moved = true; } }
        if (!moved) h /= 2;
      }
      res.push(v); if (f === 0) dirs[side] = dirOf(p[0], p[1]);
    });
    out.push([res[0], res[1]]);
  });
  return { E: out[0], beta: out[1], G: out[2], nu: out[3], dirs: { Emin: dirs[0], Emax: dirs[1] } };
}

// ---------- averages needing density ----------
export const H_PLANCK = 6.62607015e-34, K_B = 1.380649e-23, N_A = 6.02214076e23;
/** Anderson's Debye temperature from the Hill averages: K, G in GPa, rho in kg/m3, M in g/mol per formula unit, n atoms per formula unit. */
export function debye(KH: number, GH: number, rho: number, M?: number, nAtoms?: number) {
  const vt = Math.sqrt((GH * 1e9) / rho), vl = Math.sqrt(((KH + (4 * GH) / 3) * 1e9) / rho);
  const vm = Math.pow((2 / (vt ** 3) + 1 / (vl ** 3)) / 3, -1 / 3);
  const theta = M && nAtoms ? (H_PLANCK / K_B) * Math.pow(((3 * nAtoms) / (4 * Math.PI)) * ((N_A * rho) / (M * 1e-3)), 1 / 3) * vm : undefined;
  return { vl, vt, vm, theta };
}

// ---------- plane cuts ----------
export type Prop = 'E' | 'beta' | 'G' | 'nu' | 'v';
export function planeBasis(normal: Vec): [Vec, Vec] {
  const p = unit(normal), ax = [Math.abs(p[0]), Math.abs(p[1]), Math.abs(p[2])];
  if (ax[2] > 0.999999) return [[1, 0, 0], [0, 1, 0]];
  if (ax[1] > 0.999999) return [[1, 0, 0], [0, 0, 1]];
  if (ax[0] > 0.999999) return [[0, 1, 0], [0, 0, 1]];
  const e1 = unit(cross(p, [0, 0, 1])), e2 = cross(p, e1);
  return [e1, e2];
}
/** Values of a property around the circle in the plane with the given normal, at `steps` angles. Series are named. */
export function planeCut(prop: Prop, S: Mat, C: Mat, rho: number | undefined, normal: Vec, steps = 181): { theta: number[]; series: { name: string; r: number[] }[] } {
  const [e1, e2] = planeBasis(normal), theta: number[] = [], pts: Vec[] = [];
  for (let k = 0; k < steps; k++) { const t = (2 * Math.PI * k) / (steps - 1); theta.push(t); pts.push([0, 1, 2].map((i) => Math.cos(t) * e1[i] + Math.sin(t) * e2[i])); }
  const p = unit(normal);
  switch (prop) {
    case 'E': return { theta, series: [{ name: "Young's modulus", r: pts.map((n) => young(S, n)) }] };
    case 'beta': return { theta, series: [{ name: 'Linear compressibility', r: pts.map((n) => linComp(S, n)) }] };
    case 'G': { const mn: number[] = [], mx: number[] = []; pts.forEach((n) => { const [a, b] = shearRange(S, n, 24); mn.push(a); mx.push(b); }); return { theta, series: [{ name: 'Shear modulus, largest', r: mx }, { name: 'Shear modulus, smallest', r: mn }] }; }
    case 'nu': { const mn: number[] = [], mx: number[] = []; pts.forEach((n) => { const [a, b] = poissonRange(S, n, 24); mn.push(a); mx.push(b); }); return { theta, series: [{ name: "Poisson's ratio, largest", r: mx }, { name: "Poisson's ratio, smallest", r: mn }] }; }
    default: { void p; const w = pts.map((n) => waves(C, rho ?? 1, n)); return { theta, series: [{ name: 'Fastest wave', r: w.map((x) => x.v[0]) }, { name: 'Middle wave', r: w.map((x) => x.v[1]) }, { name: 'Slowest wave', r: w.map((x) => x.v[2]) }] }; }
  }
}
/** Value of one named quantity along unit vector n, for the map. kind: E, beta, Gmax, Gmin, numax, numin, v1, v2, v3. */
export function valueAt(kind: string, S: Mat, C: Mat, rho: number | undefined, n: Vec): number {
  switch (kind) {
    case 'E': return young(S, n);
    case 'beta': return linComp(S, n);
    case 'Gmax': return shearRange(S, n, 18)[1];
    case 'Gmin': return shearRange(S, n, 18)[0];
    case 'numax': return poissonRange(S, n, 18)[1];
    case 'numin': return poissonRange(S, n, 18)[0];
    default: return waves(C, rho ?? 1, n).v[kind === 'v1' ? 0 : kind === 'v2' ? 1 : 2];
  }
}

export type Analysis = { C: Mat; S: Mat; av: Averages; st: Stability; ext: Extremes };
export function analyse(C: Mat): Analysis | { error: string } {
  const S = inverse(C);
  if (!S) return { error: 'This matrix cannot be inverted (some stiffness is missing or two rows are dependent), so there is no compliance and no moduli.' };
  const st = stability(C);
  if (!st.stable) return { error: `The material is mechanically unstable: the smallest eigenvalue of the stiffness matrix is ${+st.minEig.toPrecision(4)}, not positive (Born criterion). Check the constants, their signs and the Voigt order (1 = xx, 2 = yy, 3 = zz, 4 = yz, 5 = xz, 6 = xy).` };
  return { C, S, av: averages(C, S), st, ext: extremes(S) };
}

export const PRESETS: { id: string; name: string; sys: string; vals: number[]; rho: number; M: number; n: number }[] = [
  { id: 'cu', name: 'Copper (cubic)', sys: 'cubic', vals: [168.4, 121.4, 75.4], rho: 8960, M: 63.546, n: 1 },
  { id: 'al', name: 'Aluminium (cubic)', sys: 'cubic', vals: [108.2, 61.3, 28.5], rho: 2698, M: 26.982, n: 1 },
  { id: 'fe', name: 'Iron, bcc (cubic)', sys: 'cubic', vals: [231.4, 134.7, 116.4], rho: 7874, M: 55.845, n: 1 },
  { id: 'si', name: 'Silicon (cubic)', sys: 'cubic', vals: [165.7, 63.9, 79.6], rho: 2329, M: 28.086, n: 1 },
  { id: 'c', name: 'Diamond (cubic)', sys: 'cubic', vals: [1076, 125, 577], rho: 3515, M: 12.011, n: 1 },
  { id: 'mgo', name: 'Magnesium oxide (cubic)', sys: 'cubic', vals: [296, 95, 156], rho: 3584, M: 40.304, n: 2 },
  { id: 'mg', name: 'Magnesium (hexagonal)', sys: 'hexagonal', vals: [59.3, 25.7, 21.4, 61.5, 16.4], rho: 1738, M: 24.305, n: 1 },
  { id: 'ti', name: 'Titanium, alpha (hexagonal)', sys: 'hexagonal', vals: [162.4, 92.0, 69.0, 180.7, 46.7], rho: 4506, M: 47.867, n: 1 },
  { id: 'zn', name: 'Zinc (hexagonal)', sys: 'hexagonal', vals: [165, 31.1, 50, 61.8, 39.6], rho: 7140, M: 65.38, n: 1 },
  { id: 'qz', name: 'Alpha quartz (trigonal)', sys: 'trigonal', vals: [86.8, 7.0, 11.9, -18.0, 105.8, 58.2], rho: 2650, M: 60.084, n: 3 },
  { id: 'sap', name: 'Sapphire (trigonal)', sys: 'trigonal', vals: [497, 164, 111, -23, 498, 147], rho: 3987, M: 101.96, n: 5 },
  { id: 'steel', name: 'Structural steel (isotropic: E, ν)', sys: 'isotropic', vals: [210, 0.3], rho: 7850, M: 55.845, n: 1 },
];
