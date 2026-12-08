// Figures for src/blog/discoveries/hyperoctahedral-grid-labellings-burnside.md, made with the maths of the
// Symmetry counting tool (src/lib/sci/burnside-counting.ts: burnside, burnsideSum, classes, cycleIndexText, square).
// Run: node scripts/blog-figures/hyperoctahedral-grid-labellings-burnside.mjs   (rewrites the charts inside the article)
import fs from 'node:fs';
import { burnside, burnsideSum, classes, cycleIndexText, naive, square } from '../../src/lib/sci/burnside-counting.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/hyperoctahedral-grid-labellings-burnside.md', import.meta.url);

// The hyperoctahedral group B_d (all signed permutations of the d coordinates) acting on the m^d cells of a
// d-dimensional grid of side m. OUR construction; the tool supplies the Burnside machinery it is fed to.
function hyperoctahedral(d, m) {
  const cells = [];
  (function rec(k, v) { if (k === d) { cells.push(v.slice()); return; } for (let i = 0; i < m; i++) { v.push(i); rec(k + 1, v); v.pop(); } })(0, []);
  const idx = new Map(cells.map((c, i) => [c.join(','), i]));
  const orders = (a) => (a.length <= 1 ? [a] : a.flatMap((x, i) => orders([...a.slice(0, i), ...a.slice(i + 1)]).map((r) => [x, ...r])));
  const perms = [], names = [];
  for (const p of orders([...Array(d).keys()])) for (let s = 0; s < (1 << d); s++) {
    const move = (c) => c.map((_, j) => ((s >> j) & 1 ? m - 1 - c[p[j]] : c[p[j]]));
    perms.push(cells.map((c) => idx.get(move(c).join(','))));
    names.push('axes ' + p.join('') + ', flips ' + s.toString(2).padStart(d, '0'));
  }
  return { perms, names, n: cells.length };
}
const fact = (k) => (k <= 1 ? 1 : k * fact(k - 1));
const order = (d) => 2 ** d * fact(d);

// The paper's three stated group orders.
const ORDERS = [2, 3, 4].map((d) => ({ d, paper: [8, 48, 384][d - 2], formula: order(d), built: d <= 3 ? hyperoctahedral(d, 3).perms.length : null }));

const QS = [2, 3, 4, 5, 6, 8, 10, 12, 16, 20];
const CASES = [
  { id: 'd=2, m=3', G: hyperoctahedral(2, 3), cells: 9, group: 8 },
  { id: 'd=2, m=4', G: hyperoctahedral(2, 4), cells: 16, group: 8 },
  { id: 'd=3, m=3', G: hyperoctahedral(3, 3), cells: 27, group: 48 },
];
for (const c of CASES) c.rows = QS.map((q) => {
  const orbits = burnside(c.G.perms, q), total = BigInt(q) ** BigInt(c.cells);
  return { q, orbits, total, factor: Number(total) / Number(orbits) };
});

// Where the Burnside sum comes from, for d = 3, m = 3, q = 2.
const G33 = CASES[2].G, sum33 = burnsideSum(G33.perms, 2);
const CLS = classes(G33.perms, G33.names, 2).map((c) => ({ type: c.type, count: c.count, fixed: c.fixed, share: (Number(c.count) * Number(c.fixed)) / Number(sum33) }));

// Cross-check: the tool's own square() gives the same group and the same count for the 3 by 3 board.
const sq = square(3, true);
const CROSS = { toolOrbits: burnside(sq.perms, 2).toString(), ourOrbits: burnside(hyperoctahedral(2, 3).perms, 2).toString(), toolOrder: sq.perms.length };

// ---- figure 1: how much of the group order the symmetry reduction actually buys
const fig1 = chart({
  title: 'What symmetry really saves, against the number of labels', xLabel: 'number of labels q', yLabel: 'labellings per orbit',
  series: [
    { name: 'd=2 m=3', kind: 'line', x: QS, y: CASES[0].rows.map((r) => r.factor) },
    { name: 'd=2 m=4', kind: 'line', x: QS, y: CASES[1].rows.map((r) => r.factor) },
    { name: 'd=3 m=3', kind: 'line', x: QS, y: CASES[2].rows.map((r) => r.factor), colour: 'var(--ink)' },
  ],
  yFmt: (v) => String(+v.toFixed(1)),
  hlines: [{ y: 8, text: '|B2| = 8' }, { y: 48, text: '|B3| = 48' }],
  yDomain: [0, 54],
  desc: 'Total labellings divided by the exact number of orbits, against the number of labels. The saving rises towards the group order from below, and at two labels on a 3 by 3 grid it is only 5.02 out of a possible 8.',
  height: 290,
});

// ---- figure 2: how the group order itself grows
const DD = [1, 2, 3, 4, 5, 6, 7, 8];
const fig2 = chart({
  title: 'Order of the hyperoctahedral group B_d', xLabel: 'dimension d', yLabel: 'log₁₀ |B_d|',
  series: [
    { name: '', noLegend: true, kind: 'line', x: DD, y: DD.map((d) => Math.log10(order(d))) },
    { name: '', noLegend: true, kind: 'dots', x: [2, 3, 4], y: [8, 48, 384].map(Math.log10), size: 5, colour: 'var(--c-tools)', label: { text: '8, 48, 384 (the paper)', dx: 8, dy: 14 } },
  ],
  xTicks: DD,
  desc: 'Base-ten logarithm of the order of B_d against dimension. The paper quotes 8, 48 and 384 for d = 2, 3 and 4; by d = 8 the same formula gives over ten million.',
  height: 250,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'saving', figure(fig1, 'Figure 1. Exact labellings-per-orbit from Burnside’s lemma, against the number of labels. The dashed lines are the group orders 8 and 48, which the saving can approach but never reach. Our construction of the group, the tool’s counting.'));
md = inject(md, 'order', figure(fig2, 'Figure 2. The order of B_d is 2^d d!. The paper’s three quoted constants sit on the curve; the "fixed constant" is fixed only once d is.'));
fs.writeFileSync(ART, md);

console.log('group orders:', ORDERS.map((o) => `d=${o.d}: paper ${o.paper}, 2^d d! = ${o.formula}, built ${o.built}`).join(' | '));
console.log('cross-check 3x3 board:', JSON.stringify(CROSS));
console.log('cycle index d=3 m=3:', cycleIndexText(G33.perms));
for (const c of CASES) { console.log('\n' + c.id, '(' + c.cells + ' cells, |G| = ' + c.group + ')');
  for (const r of c.rows.slice(0, 5)) console.log('  q=' + r.q, 'total', r.total.toString(), 'orbits', r.orbits.toString(), 'per orbit', r.factor.toFixed(4), 'naive', naive(c.cells, r.q, c.group).toExponential(4)); }
console.log('\nBurnside sum for d=3, m=3, q=2:', sum33.toString(), ' orbits', burnside(G33.perms, 2).toString());
for (const c of CLS) console.log('  ', c.type.padEnd(14), 'count', String(c.count).padStart(3), 'fixed', c.fixed.toString().padStart(10), 'share', (c.share * 100).toFixed(4) + '%');
console.log('\nidentity share x |G| =', (CLS[0].share * 48).toFixed(4), ' = the labellings-per-orbit at q=2');
console.log('DR Code: |C3 x C3 : D4| =', 9 * 8, ' layouts 2592, so orbits >= 2592/72 =', 2592 / 72);
