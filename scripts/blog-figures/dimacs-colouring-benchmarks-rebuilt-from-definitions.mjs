// Figures for src/blog/discoveries/dimacs-colouring-benchmarks-rebuilt-from-definitions.md, made with the maths of the
// Graph colouring tool (src/lib/sci/graph-colouring.ts): Mycielskian and queen graphs rebuilt from their definitions,
// then exact chromatic numbers by branch and bound.
// Run: node scripts/blog-figures/dimacs-colouring-benchmarks-rebuilt-from-definitions.mjs
// Set FAST=1 to skip queen8_8, which needs about three minutes and 8.1 million search nodes.
import fs from 'node:fs';
import { makeGraph, edgesOf, maxDegree, degeneracy, brooks, dsatur, colourCount, chromatic, cliqueNumber, chromaticPolynomial, polyText, evalPoly, parseGraph, grotzschText, MAX_VERTICES } from '../../src/lib/sci/graph-colouring.ts';
import { chart, figure, inject } from './svg.mjs';

const FAST = process.env.FAST === '1';
const PAGE_BUDGET = 300_000;   // what the tool page passes to chromatic()
const LIB_BUDGET = 3_000_000;  // the library default

// --- the two families, built from their definitions only ---
const cycle = (n) => makeGraph(Array.from({ length: n }, (_, i) => 'c' + (i + 1)), Array.from({ length: n }, (_, i) => [i, (i + 1) % n]));
/** Mycielskian: keep G on v_i, add a twin u_i joined to every neighbour of v_i, and one w joined to every u_i. */
function mycielskian(g) {
  const n = g.names.length, names = [];
  for (let i = 0; i < n; i++) names.push('v' + (i + 1));
  for (let i = 0; i < n; i++) names.push('u' + (i + 1));
  names.push('w');
  const E = [...edgesOf(g)];
  for (let i = 0; i < n; i++) for (const j of g.adj[i]) E.push([i, n + j]);
  for (let i = 0; i < n; i++) E.push([n + i, 2 * n]);
  return makeGraph(names, E);
}
/** Queen graph: one vertex per square of an n x n board, joined when a queen moves between them. */
function queen(n) {
  const names = [], idx = (r, c) => r * n + c;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) names.push(`${r + 1}:${c + 1}`);
  const E = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) for (let r2 = r; r2 < n; r2++) for (let c2 = 0; c2 < n; c2++) {
    if (r2 === r && c2 <= c) continue;
    if (r2 === r || c2 === c || Math.abs(r2 - r) === Math.abs(c2 - c)) E.push([idx(r, c), idx(r2, c2)]);
  }
  return makeGraph(names, E);
}

// Table I of the paper, for the rows whose graph is defined by its name.
const PAPER = {
  myciel3: [11, 20, 4], myciel4: [23, 71, 5], myciel5: [47, 236, 6], myciel6: [95, 755, 7],
  queen5_5: [25, 160, 5], queen6_6: [36, 290, 7], queen7_7: [49, 476, 7], queen8_8: [64, 728, 9],
};
const SHORT = { myciel3: 'm3', myciel4: 'm4', myciel5: 'm5', myciel6: 'm6', queen5_5: 'q5', queen6_6: 'q6', queen7_7: 'q7', queen8_8: 'q8' };

const graphs = [];
let m = cycle(5);
for (let k = 3; k <= 6; k++) { m = mycielskian(m); graphs.push(['myciel' + k, m]); }
for (let n = 5; n <= 8; n++) graphs.push([`queen${n}_${n}`, queen(n)]);

// Mycielskian counting rule: |V| -> 2|V| + 1 and |E| -> 3|E| + |V|.
let vv = 5, ee = 5;
const rule = [];
for (let k = 3; k <= 6; k++) { const v2 = 2 * vv + 1, e2 = 3 * ee + vv; rule.push(['myciel' + k, v2, e2]); vv = v2; ee = e2; }
console.log('Mycielskian rule from C5:', rule.map(([n, v, e]) => `${n} ${v}/${e}`).join('  '));
// Queen edge count from the board: rows + columns + both diagonal directions.
const C2 = (n) => (n * (n - 1)) / 2;
for (let n = 5; n <= 8; n++) {
  let d = 0; for (let L = 1; L <= n; L++) d += (L === n ? 1 : 2) * C2(L);
  console.log(`queen${n}_${n} from the board: V=${n * n} E=${2 * n * C2(n) + 2 * d}`);
}

const rows = [];
for (const [name, g] of graphs) {
  const V = g.names.length, E = edgesOf(g).length, [pV, pE, pChi] = PAPER[name];
  const om = cliqueNumber(g, 2_000_000), ds = colourCount(dsatur(g));
  let chi = null, exact = false, nodes = null, ms = null;
  if (!(name === 'myciel6' || (name === 'queen8_8' && FAST))) {
    const t = Date.now();
    const r = chromatic(g, name === 'queen8_8' ? 12_000_000 : LIB_BUDGET);
    chi = r.chi; exact = r.exact; nodes = r.nodes; ms = Date.now() - t;
  }
  let pageExact = null;
  if (V <= MAX_VERTICES && name !== 'myciel6') pageExact = chromatic(g, PAGE_BUDGET).exact;
  rows.push({ name, V, E, pV, pE, pChi, omega: om.omega, ds, chi, exact, nodes, pageExact, fits: V <= MAX_VERTICES, deg: maxDegree(g), dgn: degeneracy(g), brooks: brooks(g).bound });
  console.log(`${name}: V=${V} (paper ${pV}) E=${E} (paper ${pE}) | omega=${om.omega} DSatur=${ds} exact chi=${chi} proved=${exact} nodes=${nodes} ms=${ms} | page budget proves it: ${pageExact} | maxdeg=${maxDegree(g)} Brooks<=${brooks(g).bound} degeneracy=${degeneracy(g)} | paper chi=${pChi}`);
}
console.log('V and E match the paper on', rows.filter((r) => r.V === r.pV && r.E === r.pE).length, 'of', rows.length, 'rows');
console.log('exact chi matches the paper on', rows.filter((r) => r.chi !== null && r.chi === r.pChi).length, 'of', rows.filter((r) => r.chi !== null).length, 'rows we could settle');

// The tool's own Grötzsch preset against myciel3.
const pg = parseGraph(grotzschText());
const g3 = graphs[0][1];
const polyA = chromaticPolynomial(g3, 200_000), polyB = pg.ok ? chromaticPolynomial(pg.graph, 200_000) : null;
console.log('Grötzsch preset: V=' + (pg.ok ? pg.graph.names.length : '?'), 'E=' + (pg.ok ? edgesOf(pg.graph).length : '?'),
  'same chromatic polynomial as our myciel3:', polyA && polyB ? polyA.join(',') === polyB.join(',') : 'n/a');
console.log('myciel3 P(G, k) =', polyA ? polyText(polyA) : '-');
if (polyA) console.log('myciel3 P(G,3) =', evalPoly(polyA, 3).toString(), 'P(G,4) =', evalPoly(polyA, 4).toString(), 'P(G,5) =', evalPoly(polyA, 5).toString());
console.log('myciel4 chromatic polynomial within the page budget (60000 calls):', chromaticPolynomial(graphs[1][1], 60_000) ? 'yes' : 'no');

// --- figures ---
const xs = rows.map((_, i) => i + 1);
let md = fs.readFileSync(new URL('../../src/blog/discoveries/dimacs-colouring-benchmarks-rebuilt-from-definitions.md', import.meta.url), 'utf8');

md = inject(md, 'chi', figure(chart({
  title: 'Colours needed: the paper\'s value, the tool\'s proof, and DSatur alone',
  xLabel: 'benchmark (m = Mycielski, q = queen)', yLabel: 'colours',
  xTicks: xs, xFmt: (v) => SHORT[rows[v - 1].name], yDomain: [1.5, 14], yTicks: [2, 4, 6, 8, 10, 12, 14],
  series: [
    { name: 'DSatur', x: xs, y: rows.map((r) => r.ds), kind: 'dots', size: 3.4 },
    { name: 'exact', x: xs.filter((_, i) => rows[i].chi !== null), y: rows.filter((r) => r.chi !== null).map((r) => r.chi), kind: 'line' },
    { name: 'paper', x: xs, y: rows.map((r) => r.pChi), kind: 'dots', size: 2 },
    { name: 'clique', x: xs, y: rows.map((r) => r.omega), kind: 'line', dash: '4 3' },
  ],
  desc: 'For each rebuilt benchmark: the colours DSatur uses, the exact chromatic number proved by the tool, the value the paper lists as known, and the clique number.',
}), 'The exact chromatic number (solid) sits on the paper’s listed value at every benchmark we could settle. DSatur on its own is right on the Mycielski graphs and up to four colours too high on the queen graphs, which is what a search method is for. The clique number (dashed) is a useless lower bound on the Mycielski family: they are triangle-free, so it is 2 whatever the chromatic number.'));

const nodeRows = rows.filter((r) => r.nodes !== null);
md = inject(md, 'nodes', figure(chart({
  title: 'Search nodes needed to prove the answer optimal',
  xLabel: 'vertices', yLabel: 'search nodes, log scale',
  yDomain: [-0.2, 7.4], yTicks: [0, 1, 2, 3, 4, 5, 6, 7], yFmt: (v) => (v === 0 ? '1' : '10' + '⁰¹²³⁴⁵⁶⁷'[v]),
  series: [{ name: 'nodes', x: nodeRows.map((r) => r.V), y: nodeRows.map((r) => Math.log10(Math.max(r.nodes, 1))), kind: 'dots', size: 3.4, noLegend: true }],
  hlines: [{ y: Math.log10(PAGE_BUDGET), text: 'tool page budget' }, { y: Math.log10(LIB_BUDGET), text: 'library default' }],
  vlines: [{ x: MAX_VERTICES, text: '60-vertex limit', left: true }],
  desc: 'Branch-and-bound nodes used to prove each chromatic number optimal, against the number of vertices, with the tool page and library search budgets marked.',
}), 'Nodes of the branch-and-bound search needed to prove each answer optimal. Three of these cost almost nothing; myciel5 needs 377,373, just past what the tool page allows, and queen8_8 needs 8.1 million and 64 vertices, past both limits.'));

fs.writeFileSync(new URL('../../src/blog/discoveries/dimacs-colouring-benchmarks-rebuilt-from-definitions.md', import.meta.url), md);
console.log('charts written');
