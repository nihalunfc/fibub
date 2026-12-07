// Eigen visualiser (#T1284): eigenvalues, eigenvectors, defective and ill-conditioned cases, SVD (2x2 closed form,
// 3x3 through the symmetric Jacobi method), the power method, the trace-determinant regions and polynomial roots. No DOM.
export type Mat = number[][];
export type C = { re: number; im: number };
const hyp = Math.hypot;

export const trace = (A: Mat) => A.reduce((s, r, i) => s + r[i], 0);
export function det(A: Mat): number {
  if (A.length === 2) return A[0][0] * A[1][1] - A[0][1] * A[1][0];
  const [a, b, c] = A[0], [d, e, f] = A[1], [g, h, i] = A[2];
  return a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
}
export const mul = (A: Mat, x: number[]) => A.map((r) => r.reduce((s, v, j) => s + v * x[j], 0));
const norm1 = (A: Mat) => A.reduce((s, r) => s + r.reduce((t, v) => t + Math.abs(v), 0), 0);

/** Coefficients of det(λI − A) from the highest power: [1, −tr, ...]. */
export function charPoly(A: Mat): number[] {
  if (A.length === 2) return [1, -trace(A), det(A)];
  const m2 = (A[0][0] * A[1][1] - A[0][1] * A[1][0]) + (A[0][0] * A[2][2] - A[0][2] * A[2][0]) + (A[1][1] * A[2][2] - A[1][2] * A[2][1]);
  return [1, -trace(A), m2, -det(A)];
}
/** Roots of a polynomial of degree 2 or 3 with real coefficients, largest real part first. */
export function polyRoots(c: number[]): C[] {
  let r: C[];
  if (c.length === 3) {
    const [, b, cc] = c, disc = b * b - 4 * cc;
    if (disc >= 0) { const s = Math.sqrt(disc), q = b >= 0 ? -(b + s) / 2 : -(b - s) / 2; const r1 = q, r2 = q !== 0 ? cc / q : 0; r = [{ re: r1, im: 0 }, { re: r2, im: 0 }]; if (b === 0 && disc === 0) r = [{ re: 0, im: 0 }, { re: 0, im: 0 }]; }
    else { const s = Math.sqrt(-disc) / 2; r = [{ re: -b / 2, im: s }, { re: -b / 2, im: -s }]; }
  } else {
    // Cardano on the depressed cubic, then a few Newton steps for accuracy.
    const [, a, b, d] = c, p = b - (a * a) / 3, q = (2 * a ** 3) / 27 - (a * b) / 3 + d, sh = -a / 3, D = (q * q) / 4 + (p ** 3) / 27;
    const sc = Math.max(1, Math.abs(a), Math.sqrt(Math.abs(b)), Math.cbrt(Math.abs(d)));
    if (Math.abs(D) < 1e-14 * sc ** 6) {
      if (Math.abs(p) < 1e-12 * sc * sc) r = [{ re: sh, im: 0 }, { re: sh, im: 0 }, { re: sh, im: 0 }];
      else { const u = Math.cbrt(-q / 2); r = [{ re: 2 * u + sh, im: 0 }, { re: -u + sh, im: 0 }, { re: -u + sh, im: 0 }]; }
    } else if (D > 0) {
      const sq = Math.sqrt(D), u = Math.cbrt(-q / 2 + sq), v = Math.cbrt(-q / 2 - sq);
      r = [{ re: u + v + sh, im: 0 }, { re: -(u + v) / 2 + sh, im: (Math.sqrt(3) / 2) * (u - v) }, { re: -(u + v) / 2 + sh, im: -(Math.sqrt(3) / 2) * (u - v) }];
    } else {
      const m = 2 * Math.sqrt(-p / 3), ph = Math.acos(Math.max(-1, Math.min(1, ((3 * q) / (p * m))))) / 3;
      r = [0, 1, 2].map((k) => ({ re: m * Math.cos(ph - (2 * Math.PI * k) / 3) + sh, im: 0 }));
    }
    // Newton polish on real roots
    r = r.map((z) => { if (z.im !== 0) return z; let x = z.re; for (let i = 0; i < 3; i++) { const f = ((x + a) * x + b) * x + d, g = (3 * x + 2 * a) * x + b; if (Math.abs(g) > 1e-12) { const nx = x - f / g; if (Math.abs(nx - x) < 1e-3 * sc) x = nx; } } return { re: x, im: 0 }; });
  }
  return r.sort((x, y) => y.re - x.re || y.im - x.im);
}

// ---------- Symmetric eigen (Jacobi) ----------
export function jacobi(S: Mat): { values: number[]; vectors: Mat } {
  const n = S.length, A = S.map((r) => r.slice()), V: Mat = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += A[i][j] ** 2;
    if (off < 1e-30) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(A[p][q]) < 1e-300) continue;
      const th = (A[q][q] - A[p][p]) / (2 * A[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const akp = A[k][p], akq = A[k][q]; A[k][p] = c * akp - s * akq; A[k][q] = s * akp + c * akq; }
      for (let k = 0; k < n; k++) { const apk = A[p][k], aqk = A[q][k]; A[p][k] = c * apk - s * aqk; A[q][k] = s * apk + c * aqk; }
      for (let k = 0; k < n; k++) { const vkp = V[k][p], vkq = V[k][q]; V[k][p] = c * vkp - s * vkq; V[k][q] = s * vkp + c * vkq; }
    }
  }
  const idx = A.map((_, i) => i).sort((i, j) => A[j][j] - A[i][i]);
  return { values: idx.map((i) => A[i][i]), vectors: idx.map((i) => V.map((r) => r[i])) }; // vectors[i] is the i-th eigenvector
}

// ---------- Full eigen-analysis ----------
export type Group = { value: C; mult: number; vectors: number[][]; geo: number; defective: boolean };
export type Analysis = {
  n: number; tr: number; det: number; poly: number[]; values: C[]; groups: Group[];
  defective: boolean; scalar: boolean; complex: boolean; singular: boolean;
  condV: number | null; // condition number of the eigenvector matrix (null when not diagonalisable)
  nearlyDefective: boolean; scale: number;
};
const unit = (v: number[]) => { const m = hyp(...v); return m > 0 ? v.map((x) => x / m) : v; };
export function nullVectors(M: Mat, tol: number): number[][] {
  const n = M.length, S: Mat = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => M.reduce((s, r) => s + r[i] * r[j], 0)));
  const { values, vectors } = jacobi(S);
  const out: number[][] = []; values.forEach((v, i) => { if (Math.sqrt(Math.max(0, v)) <= tol) out.push(vectors[i]); });
  return out;
}
export function analyze(A: Mat): Analysis {
  const n = A.length, scale = Math.max(norm1(A), 1e-300), poly = charPoly(A), values = polyRoots(poly);
  const tolC = (n === 2 ? 1e-7 : 1e-4) * scale;
  const groups: Group[] = [];
  const used = new Array(n).fill(false);
  values.forEach((v, i) => {
    if (used[i]) return; used[i] = true;
    if (v.im !== 0) { if (v.im > 0) groups.push({ value: v, mult: 1, vectors: [], geo: 0, defective: false }); return; }
    let re = v.re, m = 1;
    values.forEach((w, j) => { if (!used[j] && w.im === 0 && Math.abs(w.re - v.re) < tolC) { used[j] = true; re += w.re; m++; } });
    re /= m;
    const M = A.map((r, a) => r.map((x, b) => x - (a === b ? re : 0)));
    const vecs = nullVectors(M, 1e-7 * scale).slice(0, m).map(unit);
    groups.push({ value: { re, im: 0 }, mult: m, vectors: vecs, geo: vecs.length, defective: vecs.length < m });
  });
  const complex = values.some((v) => v.im !== 0), defective = groups.some((g) => g.defective);
  const scalar = n === 2 ? A[0][1] === 0 && A[1][0] === 0 && A[0][0] === A[1][1] : false;
  let condV: number | null = null, nearly = false;
  const real = groups.filter((g) => g.value.im === 0);
  if (!complex && !defective && real.reduce((s, g) => s + g.geo, 0) === n) {
    const cols = real.flatMap((g) => g.vectors);
    if (n === 2) { const [u, w] = cols, d = Math.abs(u[0] * w[1] - u[1] * w[0]); condV = d > 0 ? (1 + Math.abs(u[0] * w[0] + u[1] * w[1])) / d : Infinity; condV = Math.max(1, condV); }
    else { const V: Mat = [0, 1, 2].map((i) => cols.map((c) => c[i])), s = jacobi(V.map((_, i) => V.map((__, j) => V.reduce((t, r) => t + r[i] * r[j], 0)))).values; condV = Math.sqrt(Math.max(...s) / Math.max(1e-300, Math.min(...s))); }
    nearly = condV > 1e3;
  }
  return { n, tr: trace(A), det: det(A), poly, values, groups, defective, scalar, complex, singular: Math.abs(det(A)) < 1e-12 * scale ** n, condV, nearlyDefective: nearly, scale };
}

/** How much eigenvalues and eigenvectors of a 2x2 matrix move when the lower-left entry changes by eps. */
export function perturb(A: Mat, eps: number): { dLambda: number; dAngle: number } {
  const B = A.map((r) => r.slice()); B[B.length - 1][0] += eps;
  const a = analyze(A), b = analyze(B);
  const va = a.values.map((v) => v.re).sort((x, y) => x - y), vb = b.values.map((v) => (v.im ? NaN : v.re)).sort((x, y) => x - y);
  let dl = 0; va.forEach((x, i) => { dl = Math.max(dl, Math.abs(x - vb[i])); });
  if (b.complex) dl = Math.max(...b.values.map((v) => Math.abs(v.im)), 0) || dl;
  const ang = (g: Group[]) => g.flatMap((x) => x.vectors).map((v) => Math.atan2(v[1], v[0]));
  const pa = ang(a.groups), pb = ang(b.groups); let da = 0;
  if (pa.length && pb.length) { const pairs = Math.min(pa.length, pb.length); for (let i = 0; i < pairs; i++) { let d = Math.abs(pa[i] - pb[i]) % Math.PI; d = Math.min(d, Math.PI - d); da = Math.max(da, d); } }
  return { dLambda: dl, dAngle: da };
}

// ---------- SVD ----------
/** 2x2 SVD as rotation, stretch, rotation: A = R(phi) diag(s1, s2) R(theta). s2 is negative when det A < 0. */
export function svd2(A: Mat): { s1: number; s2: number; phi: number; theta: number } {
  const [a, b] = A[0], [c, d] = A[1], E = (a + d) / 2, F = (a - d) / 2, G = (c + b) / 2, Hh = (c - b) / 2;
  const Q = hyp(E, Hh), R = hyp(F, G), a1 = Math.atan2(G, F), a2 = Math.atan2(Hh, E);
  return { s1: Q + R, s2: Q - R, theta: (a2 - a1) / 2, phi: (a2 + a1) / 2 };
}
export const rot = (t: number): Mat => [[Math.cos(t), -Math.sin(t)], [Math.sin(t), Math.cos(t)]];
export function svdN(A: Mat): { sigma: number[]; V: number[][]; U: number[][] } {
  const n = A.length, AtA: Mat = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => A.reduce((s, r) => s + r[i] * r[j], 0)));
  const { values, vectors } = jacobi(AtA), sigma = values.map((v) => Math.sqrt(Math.max(0, v)));
  const U = vectors.map((v, i) => (sigma[i] > 1e-12 * Math.max(1, sigma[0]) ? mul(A, v).map((x) => x / sigma[i]) : new Array(n).fill(0)));
  return { sigma, V: vectors, U };
}

// ---------- Power method ----------
export type PowerStep = { x: number[]; err: number };
/** Normalised iterates of x_{k+1} = A x_k and the angle (radians, between lines) to the target direction. */
export function power(A: Mat, x0: number[], k: number, target: number[] | null): PowerStep[] {
  const out: PowerStep[] = []; let x = unit(x0);
  for (let i = 0; i <= k; i++) {
    let err = NaN;
    if (target) { const t = unit(target); let d = x.reduce((s, v, j) => s + v * t[j], 0); const sg = d < 0 ? -1 : 1; d *= sg; err = Math.atan2(hyp(...x.map((v, j) => sg * v - d * t[j])), d); }
    out.push({ x, err });
    const y = mul(A, x), m = hyp(...y); if (!(m > 1e-300)) break; x = y.map((v) => v / m);
  }
  return out;
}
/** Convergence rate of the power method: second largest modulus over the largest, or null when no single dominant real eigenvalue exists. */
export function powerRate(an: Analysis): { rate: number; dominant: Group | null; why: string } {
  const mods = an.values.map((v) => hyp(v.re, v.im)).sort((a, b) => b - a);
  if (mods[0] < 1e-300) return { rate: NaN, dominant: null, why: 'A sends everything to zero.' };
  if (an.complex && Math.abs(an.values[0].im) > 0 && hyp(an.values[0].re, an.values[0].im) >= mods[0] - 1e-12 * mods[0]) return { rate: 1, dominant: null, why: 'The biggest eigenvalues are a complex pair of equal size, so the direction keeps turning and never settles.' };
  if (Math.abs(mods[0] - mods[1]) <= 1e-12 * mods[0]) return { rate: 1, dominant: null, why: 'The two biggest eigenvalues have the same size, so there is no single winner and the direction does not settle.' };
  const dom = an.groups.filter((g) => g.value.im === 0).sort((a, b) => Math.abs(b.value.re) - Math.abs(a.value.re))[0] ?? null;
  return { rate: mods[1] / mods[0], dominant: dom && dom.vectors.length ? dom : null, why: dom && dom.defective ? 'The dominant eigenvalue is defective, so convergence is only like 1/k.' : '' };
}

// ---------- Trace-determinant plane ----------
export type Region = { name: string; stable: string };
export function region(tr: number, dt: number, scale = 1): Region {
  const eps = 1e-9 * Math.max(1, scale * scale), disc = tr * tr / 4 - dt;
  if (Math.abs(dt) <= eps) return { name: Math.abs(tr) <= 1e-9 * Math.max(1, scale) ? 'all points rest or shear (a zero matrix or a shear)' : 'line of rest points (determinant 0)', stable: tr < 0 ? 'stable along one direction' : tr > 0 ? 'unstable along one direction' : 'neutral' };
  if (dt < 0) return { name: 'saddle', stable: 'unstable' };
  if (Math.abs(tr) <= 1e-9 * Math.max(1, scale)) return { name: 'centre', stable: 'neutral: loops, neither grows nor decays' };
  if (Math.abs(disc) <= eps) return { name: tr > 0 ? 'unstable degenerate (or star) node' : 'stable degenerate (or star) node', stable: tr > 0 ? 'unstable' : 'stable' };
  if (disc < 0) return { name: tr > 0 ? 'unstable spiral' : 'stable spiral', stable: tr > 0 ? 'unstable' : 'stable' };
  return { name: tr > 0 ? 'unstable node' : 'stable node', stable: tr > 0 ? 'unstable' : 'stable' };
}

export const PRESETS2: Record<string, { name: string; A: string[][]; note: string; broken?: boolean }> = {
  stretch: { name: 'Stretch and squash', A: [['2', '0'], ['0', '0.5']], note: 'A diagonal matrix: the circle becomes an ellipse along the axes, and the axes are the eigenvectors with eigenvalues 2 and 0.5.' },
  sym: { name: 'Symmetric [[2, 1], [1, 2]]', A: [['2', '1'], ['1', '2']], note: 'Symmetric matrices have perpendicular eigenvectors (here along the diagonals, eigenvalues 3 and 1) and equal eigenvectors and singular vectors.' },
  fib: { name: 'Fibonacci [[1, 1], [1, 0]]', A: [['1', '1'], ['1', '0']], note: 'Eigenvalues are the golden ratio 1.618 and −0.618. Repeated multiplication of (1, 0) gives the Fibonacci numbers, and the ratio of neighbours converges to 1.618 at the rate |λ2/λ1| = 0.382.' },
  markov: { name: 'Markov chain', A: [['0.9', '0.5'], ['0.1', '0.5']], note: 'Columns add to 1. The eigenvalue 1 has the steady state eigenvector (5, 1)/6, and the other eigenvalue 0.4 is how fast any start settles into it.' },
  saddle: { name: 'Saddle [[2, 0], [0, −1]]', A: [['2', '0'], ['0', '-1']], note: 'One stretching direction and one flipping direction: the flow dx/dt = Ax is a saddle. Determinant negative.' },
  spiral: { name: 'Spiral [[0.5, −1], [1, 0.5]]', A: [['0.5', '-1'], ['1', '0.5']], note: 'No real eigenvector: complex eigenvalues 0.5 ± i. Every direction turns, and the flow spirals outwards.', broken: true },
  rotate: { name: 'Rotation by 45°', A: [['cos(pi/4)', '-sin(pi/4)'], ['sin(pi/4)', 'cos(pi/4)']], note: 'BROKEN for real eigenvectors: a rotation turns every direction, so no line stays put. The eigenvalues are the complex numbers cos 45° ± i sin 45°, of size 1.', broken: true },
  jordan: { name: 'Shear (defective) [[1, 1], [0, 1]]', A: [['1', '1'], ['0', '1']], note: 'BROKEN: eigenvalue 1 twice but only ONE eigenvector (the x axis). A Jordan block: it cannot be diagonalised, and the power method crawls (error shrinks like 1/k, not geometrically).', broken: true },
  singular: { name: 'Singular [[1, 2], [2, 4]]', A: [['1', '2'], ['2', '4']], note: 'BROKEN: the determinant is 0, so the whole plane collapses onto a line. One eigenvalue is 0 (that direction is crushed), the other is the trace, 5.', broken: true },
  nearly: { name: 'Nearly defective', A: [['1', '1'], ['0', '1.0001']], note: 'BROKEN in practice: eigenvalues 1 and 1.0001 are different, but the eigenvectors are almost parallel (about 0.006° apart), so they are extremely sensitive. A change of one part in ten million in an entry moves them visibly; see the sensitivity box.', broken: true },
};
export const PRESETS3: Record<string, { name: string; A: string[][]; note: string; broken?: boolean }> = {
  sym3: { name: 'Symmetric 3×3', A: [['2', '1', '0'], ['1', '2', '1'], ['0', '1', '2']], note: 'Eigenvalues 2 + √2, 2 and 2 − √2 with perpendicular eigenvectors: the unit sphere becomes an ellipsoid whose axes are the eigenvectors.' },
  rot3: { name: 'Spin and stretch', A: [['0.8', '-0.6', '0'], ['0.6', '0.8', '0'], ['0', '0', '2']], note: 'A turn about the z axis combined with a stretch of 2 along it: one real eigenvector (z) and a complex pair for the turning part.' },
  jordan3: { name: 'Jordan block 3×3', A: [['1', '1', '0'], ['0', '1', '1'], ['0', '0', '1']], note: 'BROKEN: eigenvalue 1 three times with a single eigenvector. Not diagonalisable.', broken: true },
  sing3: { name: 'Singular 3×3 (flattens)', A: [['1', '0', '0'], ['0', '1', '0'], ['1', '1', '0']], note: 'BROKEN: determinant 0. The sphere is squashed flat into a disc (an ellipse in a plane); one singular value is 0.', broken: true },
};
