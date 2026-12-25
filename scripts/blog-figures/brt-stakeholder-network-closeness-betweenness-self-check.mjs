// Figures for src/blog/discoveries/brt-stakeholder-network-closeness-betweenness-self-check.md, made with the
// maths of the Social network analysis tool (src/lib/sci/sna.ts: buildGraph, density, betweenness, closeness,
// eigenvector). Run: node scripts/blog-figures/brt-stakeholder-network-closeness-betweenness-self-check.mjs
import fs from 'node:fs';
import { buildGraph, density, betweenness, closeness, eigenvector, measures } from '../../src/lib/sci/sna.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/brt-stakeholder-network-closeness-betweenness-self-check.md', import.meta.url);

// ---------------------------------------------------------------------------
// The paper: Toding K, Ramli MI, Adisasmita SA, Abdurrahman A (2026), "A Framework for the Communication and
// Coordination of Mamminasata BRT Services Using Social Network Analysis", Engineering, Technology & Applied
// Science Research 16(1): 31172-31180, doi:10.48084/etasr.15430, CC BY 4.0.
// Columns typed in from its Table IV (digital framework) and Table VII (development framework):
// [label, degree, betweenness, the column headed "closeness", eigenvector].
const T4 = [['S18', 16, 21.757, 22, 0.319], ['S7', 15, 15.583, 23, 0.305], ['S8', 13, 7.329, 25, 0.291], ['S3', 12, 3.539, 26, 0.287], ['S6', 12, 4.866, 26, 0.276], ['S20', 12, 6.887, 26, 0.271], ['S2', 11, 3.798, 27, 0.254], ['S1', 11, 4.625, 27, 0.244], ['S14', 10, 3.94, 28, 0.236], ['S9', 11, 6.398, 27, 0.233], ['S10', 10, 5.288, 28, 0.216], ['S19', 8, 0.322, 30, 0.213], ['S5', 8, 1.865, 30, 0.184], ['S17', 7, 1.776, 31, 0.164], ['S15', 6, 0.56, 33, 0.142], ['S4', 6, 1.183, 32, 0.135], ['S16', 6, 1.661, 32, 0.132], ['S12', 6, 0.998, 32, 0.13], ['S11', 6, 1.064, 32, 0.125], ['S13', 6, 1.561, 33, 0.114]];
const T7 = [['S18', 17, 15.299, 21, 0.299], ['S7', 17, 11.448, 21, 0.309], ['S8', 16, 9.343, 22, 0.297], ['S10', 14, 5.325, 24, 0.272], ['S3', 14, 4.879, 24, 0.274], ['S9', 13, 6.427, 25, 0.233], ['S20', 13, 4.161, 25, 0.255], ['S6', 13, 3.298, 25, 0.259], ['S1', 12, 2.459, 26, 0.24], ['S2', 12, 2.12, 26, 0.245], ['S14', 11, 3.915, 27, 0.206], ['S17', 9, 2.029, 29, 0.172], ['S5', 9, 1.231, 29, 0.181], ['S15', 9, 0.672, 29, 0.187], ['S19', 9, 0.672, 29, 0.203], ['S16', 8, 1.511, 30, 0.159], ['S12', 7, 1.054, 31, 0.128], ['S13', 7, 1.033, 31, 0.121], ['S4', 7, 0.944, 31, 0.14], ['S11', 7, 0.852, 31, 0.127]];
const DENS = { manual: 0.2947, digital: 0.5053, development: 0.5895 };
const SD = { manual: 0.4559, digital: 0.5000, development: 0.4919 };
const EDGES_PRINTED = { manual: 386, digital: 718, development: 840 };

const N = 20, PAIRS = (N * (N - 1)) / 2;
const sum = (a) => a.reduce((s, v) => s + v, 0);

function audit(name, T, printedDensity, printedSd) {
  const deg = T.map((r) => r[1]), far = T.map((r) => r[3]), bet = T.map((r) => r[2]), ev = T.map((r) => r[4]);
  const m = sum(deg) / 2, p = m / PAIRS;
  const pairDist = sum(far) / 2;
  const d3 = pairDist - m - 2 * (PAIRS - m), d2 = PAIRS - m - d3;
  return {
    name, deg, far, bet, ev, m, p, pairDist, d2, d3,
    densityGap: p - printedDensity,
    bernoulliSd: Math.sqrt(p * (1 - p)), printedSd,
    betSum: sum(bet), betIdentity: d2 + 2 * d3,
    evNorm: Math.hypot(...ev), evSumSq: sum(ev.map((x) => x * x)),
    farMismatch: T.filter((r) => 38 - r[1] !== r[3]).map((r) => `${r[0]} (degree ${r[1]}, printed ${r[3]}, 38-d gives ${38 - r[1]})`),
  };
}
const A4 = audit('digital', T4, DENS.digital, SD.digital), A7 = audit('development', T7, DENS.development, SD.development);

// Bounds on the leading eigenvalue from the printed eigenvector alone: lambda x_i is the sum of the
// neighbours' x, so it is between the d_i smallest and the d_i largest other entries, divided by x_i.
function lambdaBound(T) {
  let lo = 0, hi = Infinity;
  for (const r of T) {
    const others = T.filter((q) => q !== r).map((q) => q[4]).sort((a, b) => b - a), d = r[1];
    hi = Math.min(hi, sum(others.slice(0, d)) / r[4]);
    lo = Math.max(lo, sum(others.slice(-d)) / r[4]);
  }
  return [lo, hi];
}

// ---------------------------------------------------------------------------
// Reconstruction: a simple graph on 20 nodes with the printed degree sequence and the distance profile the
// printed "closeness" column implies. Havel-Hakimi, then degree-preserving double-edge swaps until the
// profile matches. The graph is OURS; only the degree sequence and the distance profile come from the paper.
const rng = (s) => () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
function havelHakimi(deg) {
  const n = deg.length, A = Array.from({ length: n }, () => new Set()), rem = deg.slice();
  for (let step = 0; step < n; step++) {
    const order = rem.map((d, i) => [d, i]).sort((a, b) => b[0] - a[0]), [d, v] = order[0];
    if (d === 0) break;
    rem[v] = 0;
    let k = 0;
    for (const [, u] of order.slice(1)) { if (k >= d) break; if (rem[u] <= 0) continue; A[v].add(u); A[u].add(v); rem[u]--; k++; }
    if (k < d) throw new Error('degree sequence is not graphical');
  }
  return A;
}
function swaps(A, rnd, steps) {
  const n = A.length, edges = () => { const e = []; for (let i = 0; i < n; i++) for (const j of A[i]) if (i < j) e.push([i, j]); return e; };
  for (let t = 0; t < steps; t++) {
    const e = edges(), [a, b] = e[Math.floor(rnd() * e.length)], [c, d] = e[Math.floor(rnd() * e.length)];
    if (new Set([a, b, c, d]).size < 4 || A[a].has(d) || A[c].has(b)) continue;
    A[a].delete(b); A[b].delete(a); A[c].delete(d); A[d].delete(c);
    A[a].add(d); A[d].add(a); A[c].add(b); A[b].add(c);
  }
  return A;
}
function profile(A) {
  const n = A.length, cnt = {}; const far = new Array(n).fill(0);
  for (let s = 0; s < n; s++) {
    const d = new Array(n).fill(-1); d[s] = 0; const q = [s];
    for (let h = 0; h < q.length; h++) for (const w of A[q[h]]) if (d[w] < 0) { d[w] = d[q[h]] + 1; q.push(w); }
    for (let i = 0; i < n; i++) { if (i === s) continue; if (d[i] < 0) return null; far[s] += d[i]; if (i > s) cnt[d[i]] = (cnt[d[i]] || 0) + 1; }
  }
  return { cnt, far };
}
function reconstruct(deg, wantD3, seed0 = 1) {
  for (let seed = seed0; seed < seed0 + 5000; seed++) {
    const A = swaps(havelHakimi(deg), rng(seed), 400), p = profile(A);
    if (!p) continue;
    if ((p.cnt[3] || 0) === wantD3 && !(p.cnt[4] || 0)) return { A, p, seed };
  }
  throw new Error('no graph found with that distance profile');
}
function toolRow(A, labels) {
  const pairs = []; for (let i = 0; i < A.length; i++) for (const j of A[i]) if (i < j) pairs.push([labels[i], labels[j]]);
  const g = buildGraph(pairs, false, labels);
  const bt = betweenness(g), cl = closeness(g), ev = eigenvector(g), scale = ((A.length - 1) * (A.length - 2)) / 2;
  const deg = g.names.map((_, i) => g.out[i].length);
  const lambda = (() => { let t = 0; for (let i = 0; i < A.length; i++) for (const j of g.out[i]) t += ev.x[i] * ev.x[j]; return t; })();
  return { g, deg, raw: bt.map((x) => x * scale), farness: cl.map((c) => (A.length - 1) / c), ev: ev.x, lambda, density: density(g), measures: measures(g) };
}
const labels = Array.from({ length: N }, (_, i) => `S${i + 1}`);
const R7 = reconstruct(A7.deg, 0), R4 = reconstruct(A4.deg, 1, 1);
const tool7 = toolRow(R7.A, labels), tool4 = toolRow(R4.A, labels);

// A 10-node worked example for "Check it yourself": diameter 2, so farness = 2 x 9 - degree.
const SMALL = [['A', 'B'], ['A', 'C'], ['A', 'D'], ['A', 'E'], ['A', 'F'], ['A', 'G'], ['A', 'H'], ['A', 'I'], ['A', 'J'],
  ['B', 'C'], ['C', 'D'], ['D', 'E'], ['E', 'F'], ['F', 'G'], ['G', 'H'], ['H', 'I'], ['I', 'J'], ['J', 'B']];
const smallG = buildGraph(SMALL, false);
const smallM = measures(smallG);
const smallBt = betweenness(smallG), smallCl = closeness(smallG);
const smallScale = (9 * 8) / 2;

// ---------------------------------------------------------------------------
const f = (x, d = 4) => Number(x.toFixed(d));
console.log('digital: edges', A4.m, 'density', f(A4.p, 6), 'printed', DENS.digital, '| Bernoulli SD', f(A4.bernoulliSd, 6), 'printed', SD.digital);
console.log('digital: distance profile 1/2/3 =', A4.m, A4.d2, A4.d3, '| betweenness sum', f(A4.betSum, 3), 'identity', A4.betIdentity, '| eigen L2', f(A4.evNorm, 6));
console.log('digital: farness mismatches', A4.farMismatch.join('; '), '| lambda in', lambdaBound(T4).map((x) => f(x, 3)).join(' to '));
console.log('development: edges', A7.m, 'density', f(A7.p, 6), 'printed', DENS.development, '| Bernoulli SD', f(A7.bernoulliSd, 6), 'printed', SD.development);
console.log('development: distance profile', A7.m, A7.d2, A7.d3, '| betweenness sum', f(A7.betSum, 3), 'identity', A7.betIdentity, 'excess', f(A7.betSum - A7.betIdentity, 3), '| eigen L2', f(A7.evNorm, 6));
console.log('development: lambda in', lambdaBound(T7).map((x) => f(x, 3)).join(' to '));
console.log('printed "edges"', JSON.stringify(EDGES_PRINTED), 'most a 20-node simple graph can have', PAIRS);
console.log('mean tie strength if the column is a strength sum:', f(EDGES_PRINTED.manual / 112, 2), f(EDGES_PRINTED.digital / 192, 2), f(EDGES_PRINTED.development / 224, 2));
console.log('tool, development reconstruction: density', f(tool7.density, 6), 'betweenness total', f(sum(tool7.raw), 6), 'lambda', f(tool7.lambda, 4), 'profile', JSON.stringify(R7.p.cnt), 'seed', R7.seed);
console.log('tool, digital reconstruction: density', f(tool4.density, 6), 'betweenness total', f(sum(tool4.raw), 6), 'lambda', f(tool4.lambda, 4), 'profile', JSON.stringify(R4.p.cnt), 'seed', R4.seed);
console.log('tool farness equals 38 - degree, development:', tool7.farness.every((v, i) => Math.abs(v - (38 - tool7.deg[i])) < 1e-9));
const sevens = tool7.raw.filter((_, i) => tool7.deg[i] === 7);
console.log('tool betweenness at degree 7 (development):', sevens.map((x) => f(x, 2)).join(', '));
console.log('small example: density', f(density(smallG), 6), 'betweenness total', f(sum(smallBt) * smallScale, 4), 'farness', smallCl.map((c) => f(9 / c, 4)).join(', '));
console.log('small example rows:', smallM.rows.slice(0, 3).map((r) => JSON.stringify(r)).join(' '));

// ---------------------------------------------------------------------------
const c1 = chart({
  title: 'The "closeness" column is 38 minus the degree',
  xLabel: 'Degree (number of ties)', yLabel: 'Printed closeness column',
  desc: 'The published closeness column plotted against degree for both frameworks, with the line 38 minus degree through it. Every point sits on the line except two nodes of degree six, which are one higher.',
  series: [
    { name: '38 - degree', x: [5, 18], y: [33, 20], kind: 'line', colour: 'var(--muted)', dash: '4 4' },
    { name: 'Digital framework', x: A4.deg, y: A4.far, kind: 'dots', size: 3.4 },
    { name: 'Development framework', x: A7.deg, y: A7.far, kind: 'dots', size: 3.4 },
  ],
  xTicks: [6, 8, 10, 12, 14, 16, 18],
});

const cum = (a) => a.reduce((acc, v) => (acc.push((acc[acc.length - 1] ?? 0) + v), acc), []);
const c2 = chart({
  title: 'Betweenness adds up to a number the other columns fix',
  xLabel: 'Rows of the table, in order', yLabel: 'Running total of betweenness',
  desc: 'Running totals of the printed betweenness column for both frameworks. The digital framework finishes at exactly 95, the value the density and closeness columns require; the development framework finishes at 78.672 against a required 78.',
  series: [
    { name: 'Digital framework', x: A4.bet.map((_, i) => i + 1), y: cum(A4.bet), kind: 'line' },
    { name: 'Development framework', x: A7.bet.map((_, i) => i + 1), y: cum(A7.bet), kind: 'line' },
  ],
  hlines: [{ y: A4.betIdentity, text: 'required 95' }, { y: A7.betIdentity, text: 'required 78' }],
});

const c3 = chart({
  title: 'Betweenness is not a function of degree',
  xLabel: 'Degree (number of ties)', yLabel: 'Betweenness (pairs brokered)',
  desc: 'Betweenness against degree for the published development framework and for a graph with the same degree sequence and the same distance profile, measured by the tool. At a degree of seven the tool spreads from 0.7 to 1.8, so individual values are not recoverable even though the total is.',
  series: [
    { name: 'Printed (development)', x: A7.deg, y: A7.bet, kind: 'dots', size: 3.4 },
    { name: 'Tool, same degrees', x: tool7.deg, y: tool7.raw, kind: 'dots', size: 3.4 },
  ],
  xTicks: [7, 9, 11, 13, 15, 17],
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'farness', figure(c1, 'Figure 1. The published column headed closeness, against degree, for both frameworks. Under a diameter of two the sum of a node’s distances to the other nineteen must be 38 minus its degree, the dashed line. Two nodes of degree six in the digital framework sit one above it, which is where the network’s one three-step pair lives.'));
md = inject(md, 'between', figure(c2, 'Figure 2. Running totals of the printed betweenness columns. The horizontal lines are the totals forced by the density and closeness columns of the same tables: 95 and 78. The digital framework lands on 95 exactly; the development framework overshoots 78 by 0.672, which is one of its own printed values.'));
md = inject(md, 'spread', figure(c3, 'Figure 3. Betweenness against degree, printed and as the Social network analysis tool measures it on a graph built to have the same degree sequence and the same distance profile. The spread at a fixed degree is why only the total can be checked.'));
fs.writeFileSync(ART, md);
console.log('charts written into', ART.pathname);
