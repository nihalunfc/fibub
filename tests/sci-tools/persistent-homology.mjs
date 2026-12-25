// Paper checks for src/lib/sci/persistent-homology.ts (tested 2026-12-08, paper-tests/persistent-homology.md).
import * as H from '../../src/lib/sci/persistent-homology.ts';
export default async (check) => {
  const betti = (D, n, eps, thresh) => { const r = H.computePH(D, n, { maxDim: 2, thresh }); return [0, 1, 2].map((k) => H.bettiAt(r.bars, k, eps)).join(','); };
  // Torus grids T(m,m) with the l1 (graph) metric, Vietoris-Rips at scale k: results of arXiv 2502.07134.
  const torus = (m, k) => { const n = m * m, D = new Float64Array(n * n), d1 = (a, b) => Math.min(Math.abs(a - b), m - Math.abs(a - b));
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) D[i * n + j] = d1(Math.floor(i / m), Math.floor(j / m)) + d1(i % m, j % m); return betti(D, n, k, k + 0.5); };
  check('ph: VR(T7;1) is a wedge of 50 circles (n^2 + 1)', torus(7, 1) === '1,50,0');
  check('ph: VR(T7;2) and VR(T8;2) have the Betti numbers of a torus', torus(7, 2) === '1,2,1' && torus(8, 2) === '1,2,1');
  check('ph: VR(T6;2) is a wedge of 23 two-spheres (6n^2 - 1, n = 2)', torus(6, 2) === '1,0,23');
  // Hypercube graphs, arXiv 2606.20784: scale 1 is the graph, b1 = (n - 2) 2^(n-1) + 1; scale 2 has only H3.
  const cube = (q) => { const n = 1 << q, D = new Float64Array(n * n), pc = (x) => { let c = 0; while (x) { c += x & 1; x >>= 1; } return c; }; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) D[i * n + j] = pc(i ^ j); return [betti(D, n, 1, 3), betti(D, n, 2, 3)]; };
  check('ph: Q5 at scale 1 has b1 = 49, at scale 2 no H1 or H2', cube(5).join(' ') === '1,49,0 1,0,0');
  // Platonic solids, arXiv 2302.14388: dodecahedron at its five distinct distances: 11 circles, S^2, nine S^3, S^9, point (Betti 0 to 2 shown).
  const phi = (1 + Math.sqrt(5)) / 2, P = [], sg = (a) => { for (const s of [[1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1], [-1, 1, 1], [-1, 1, -1], [-1, -1, 1], [-1, -1, -1]]) { const v = a.map((x, i) => x * s[i]); if (!P.some((p) => p.every((x, i) => Math.abs(x - v[i]) < 1e-9))) P.push(v); } };
  sg([1, 1, 1]); for (const a of [[0, 1 / phi, phi], [1 / phi, phi, 0], [phi, 0, 1 / phi]]) sg(a);
  const n = P.length, D = new Float64Array(n * n); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) D[i * n + j] = +Math.hypot(...P[i].map((v, k) => v - P[j][k])).toFixed(6);
  const ds = [...new Set([...D].filter((v) => v > 0))].sort((a, b) => a - b);
  check('ph: dodecahedron has 20 vertices and 5 distances', n === 20 && ds.length === 5);
  check('ph: dodecahedron Betti numbers at the five scales', ds.map((e) => betti(D, n, e)).join(' ') === '1,11,0 1,0,1 1,0,0 1,0,0 1,0,0');
  // H3 (added 2026-12-08): Galetto et al. (arXiv 2606.20784): Q4 at scale 2 has nine 3-spheres, Q5 forty-nine.
  const b3 = (q) => { const n = 1 << q, D = new Float64Array(n * n), pc = (x) => { let c = 0; while (x) { c += x & 1; x >>= 1; } return c; }; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) D[i * n + j] = pc(i ^ j); const r = H.computePH(D, n, { maxDim: 3, thresh: 3 }); return H.bettiAt(r.bars, 3, 2); };
  check('ph: H3 of Q4 at scale 2 is 9 and of Q5 is 49 (Galetto et al. 2026)', b3(4) === 9 && b3(5) === 49);
};
