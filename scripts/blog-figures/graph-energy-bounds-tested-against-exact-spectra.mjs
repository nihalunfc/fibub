// Figures for src/blog/discoveries/graph-energy-bounds-tested-against-exact-spectra.md.
// Every graph comes from a constructor in src/lib/sci/graph-spectra.ts (the module behind the Graph spectra tool)
// and every eigenvalue from its symEigen. The eight degree-based matrices of Sevgi et al. (2022) are built here
// from the tool's adjacency matrix and degree sequence.
// Run: node scripts/blog-figures/graph-energy-bounds-tested-against-exact-spectra.mjs
import fs from 'node:fs';
import { adjacency, degrees, symEigen, components, pathGraph, cycleGraph, completeGraph, starGraph, gridGraph, petersenGraph, barbellGraph, randomGraph } from '../../src/lib/sci/graph-spectra.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/graph-energy-bounds-tested-against-exact-spectra.md', import.meta.url);
const sum = (a) => a.reduce((x, y) => x + y, 0);

/** The paper's eight matrices, built from the tool's adjacency matrix and degree sequence. */
export function degreeMatrix(g, kind) {
  const A = adjacency(g), d = degrees(g), n = g.n;
  const X = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    if (i === j) continue;
    if (kind === 'DS') { X[i][j] = d[i] + d[j]; continue; }
    if (kind === 'DSS') { X[i][j] = d[i] * d[i] + d[j] * d[j]; continue; }
    if (!A[i][j]) continue;
    X[i][j] = kind === 'M' ? Math.max(d[i], d[j]) : kind === 'm' ? Math.min(d[i], d[j])
      : kind === 'R' ? 1 / Math.sqrt(d[i] * d[j]) : kind === 'SC' ? 1 / Math.sqrt(d[i] + d[j])
        : kind === 'Z1' ? d[i] + d[j] : d[i] * d[j];
  }
  return X;
}
export const rho = (X) => Math.max(...symEigen(X).values.map(Math.abs));
export const energy = (X) => sum(symEigen(X).values.map(Math.abs));
const connected = (g) => { const c = components(g); return c.every((x) => x === c[0]); };

// ---- Figure 1: the minimum degree matrix of a path, against the two values the paper's upper bound can take
const ns = [], rhos = [];
for (let n = 4; n <= 20; n++) { ns.push(n); rhos.push(rho(degreeMatrix(pathGraph(n), 'm'))); }
const fig1 = figure(chart({
  title: 'Minimum degree matrix of the path on n vertices',
  xLabel: 'n (vertices in the path)', yLabel: 'Spectral radius',
  xDomain: [4, 20], yDomain: [2.2, 4.3], xTicks: [4, 6, 8, 10, 12, 14, 16, 18, 20], width: 560, height: 300,
  series: [{ name: 'spectral radius', kind: 'dots', size: 3.4, x: ns, y: rhos }],
  hlines: [{ y: 4, text: 'largest row sum = 4' }, { y: 3, text: 'row sum next to an end = 3' }],
  desc: 'The spectral radius of the minimum degree matrix of the path on n vertices, for n from 4 to 20, with the two values the paper’s Theorem 2.2 upper bound can take marked as horizontal lines at 3 and 4.',
}), 'Figure 1. Theorem 2.2 bounds the spectral radius of the minimum degree matrix by the sum of the neighbours’ degrees at "vertex 1". On a path every interior vertex has the maximum degree, so that sum is 4 in the middle and 3 next to an end. The spectral radius is exactly 3 at P₅ and above it from P₆ on, so one permitted choice of vertex gives a false bound and the other does not.');

// ---- Figure 2: the two closed-form looseness ratios
const kn = [], knR = [], knF = [], st = [], stR = [], stF = [];
for (let n = 3; n <= 14; n++) {
  const d = n - 1;
  kn.push(n); knR.push((n * d * d) / energy(degreeMatrix(completeGraph(n), 'M'))); knF.push(n / 2);
  st.push(n); stR.push((n * d * d) / energy(degreeMatrix(starGraph(n), 'M'))); stF.push((n * Math.sqrt(d)) / 2);
}
const fig2 = figure(chart({
  title: 'How loose Theorem 3.1 is, and its closed forms',
  xLabel: 'n (vertices)', yLabel: 'Bound / true energy',
  xDomain: [3, 14], xTicks: [4, 6, 8, 10, 12, 14], width: 560, height: 300,
  series: [
    { name: 'star, n sqrt(n-1)/2', x: st, y: stF },
    { name: 'complete, n/2', x: kn, y: knF },
    { name: 'tool', kind: 'dots', size: 3.2, x: [...st, ...kn], y: [...stR, ...knR], colour: 'var(--ink)' },
  ],
  desc: 'The ratio of the Theorem 3.1 energy bound to the true maximum-degree energy, for complete graphs and stars on 3 to 14 vertices. The tool’s values sit exactly on the closed forms n/2 and n times the square root of n minus 1, over 2.',
}), 'Figure 2. The looseness of Theorem 3.1 has a closed form on both of these families: exactly n/2 for the complete graph and n√(n−1)/2 for the star. The dots are the tool’s computed ratios and they land on the curves to ten decimal places.');

// ---- Figure 3: Theorem 2.5 on random graphs as the edge probability rises
const ps = [], lo = [], mid = [], hi = [];
for (let k = 6; k <= 38; k++) {
  const p = k / 40; let a = 0, b = 0, c = 0, cnt = 0;
  for (let seed = 1; seed <= 24; seed++) {
    const g = randomGraph(16, p, seed * 97 + k);
    if (!connected(g)) continue;
    const d = degrees(g), n = g.n, mE = g.edges.length, D = Math.max(...d), de = Math.min(...d);
    if (!mE) continue;
    a += (de * (n - 2) + 2 * mE) / (2 * mE); b += rho(degreeMatrix(g, 'DS')) / (2 * mE); c += (D * (n - 2) + 2 * mE) / (2 * mE); cnt++;
  }
  if (cnt < 8) continue;
  ps.push(p); lo.push(a / cnt); mid.push(b / cnt); hi.push(c / cnt);
}
const fig3 = figure(chart({
  title: 'Theorem 2.5 on random graphs with 16 vertices',
  xLabel: 'Edge probability', yLabel: 'Value / 2m',
  width: 560, height: 300,
  series: [
    { name: 'upper bound', x: ps, y: hi },
    { name: 'spectral radius', x: ps, y: mid },
    { name: 'lower bound', x: ps, y: lo },
  ],
  desc: 'The Theorem 2.5 interval for the spectral radius of the degree sum matrix, averaged over up to 24 connected random graphs on 16 vertices at each edge probability from 0.15 to 0.95, with all three quantities divided by twice the edge count.',
}), 'Figure 3. The one interval in the paper that is exactly Lemma 1.1, on random graphs with 16 vertices. Dividing by 2m puts the three curves on one axis. The interval is tight where the graph is dense and the degrees are even, and widens as the graph thins out and the degree spread grows relative to 2m.');

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'path', fig1);
md = inject(md, 'ratios', fig2);
md = inject(md, 'sandwich', fig3);
fs.writeFileSync(ART, md);

// ---- the numbers quoted in the article
const A6 = adjacency(pathGraph(6));
console.log('P6 adjacency eigenvalues', symEigen(A6).values.map((v) => v.toFixed(4)).join(' '), 'energy', energy(A6).toFixed(4));
for (const n of [5, 6, 7]) {
  const g = pathGraph(n), d = degrees(g), A = adjacency(g);
  const maxv = d.map((v, i) => i).filter((i) => d[i] === Math.max(...d));
  const nbr = (i) => sum(d.map((x, j) => (A[i][j] ? x : 0)));
  console.log(`P${n}: rho(m)=${rho(degreeMatrix(g, 'm')).toFixed(4)} rho(Z1)=${rho(degreeMatrix(g, 'Z1')).toFixed(4)} rho(Z2)=${rho(degreeMatrix(g, 'Z2')).toFixed(4)}`,
    '| neighbour-degree sums at the max-degree vertices', maxv.map(nbr).join('/'),
    '| Z1 bound', maxv.map((v) => Math.max(...d) ** 2 + nbr(v)).join('/'), '| Z2 bound', maxv.map((v) => Math.max(...d) * nbr(v)).join('/'));
}
console.log('Petersen adjacency energy', energy(adjacency(petersenGraph())).toFixed(4), 'n*l1/E =', (10 * rho(adjacency(petersenGraph())) / energy(adjacency(petersenGraph()))).toFixed(6));
console.log('K7 maximum-degree energy', energy(degreeMatrix(completeGraph(7), 'M')).toFixed(4), 'bound 252, ratio', (252 / energy(degreeMatrix(completeGraph(7), 'M'))).toFixed(4));
console.log('star10 adjacency energy', energy(adjacency(starGraph(10))).toFixed(6));
let worstR = 0;
const bank = [pathGraph(7), cycleGraph(9), completeGraph(6), starGraph(8), petersenGraph(), gridGraph(3, 4), barbellGraph(4)];
for (let s = 1; s <= 30; s++) bank.push(randomGraph(11, 0.35, s));
for (const g of bank) if (connected(g)) worstR = Math.max(worstR, Math.abs(rho(degreeMatrix(g, 'R')) - 1));
console.log('worst |rho(Randic) - 1| over', bank.filter(connected).length, 'connected graphs =', worstR.toExponential(2));
console.log('Randic energy of K_n:', [2, 3, 5, 9, 12].map((n) => `K${n}=${energy(degreeMatrix(completeGraph(n), 'R')).toFixed(10)}`).join(' '));
