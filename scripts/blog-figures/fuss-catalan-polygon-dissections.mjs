// Figures for src/blog/discoveries/fuss-catalan-polygon-dissections.md, made with the maths of the
// Catalan objects tool (src/lib/sci/catalan-objects.ts: binom, catalan, dyckAll, tree, triangulation, narayana).
// Run: node scripts/blog-figures/fuss-catalan-polygon-dissections.mjs   (rewrites the charts inside the article)
import fs from 'node:fs';
import { binom, catalan, dyckAll, isDyck, tree, triangulation, diagonals, validTriangulation, narayana, peaks, chords, noCrossing, brackets, approx, ratio, ratioSeries } from '../../src/lib/sci/catalan-objects.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/fuss-catalan-polygon-dissections.md', import.meta.url);

// The paper's formula, written with the tool's own binomial coefficient.
const fuss = (m, n) => binom((m + 1) * n, n) / BigInt(m * n + 1);

// --- 1. m = 1 must be the Catalan numbers --------------------------------------------------
let catOk = true; for (let n = 0; n <= 40; n++) if (fuss(1, n) !== catalan(n)) catOk = false;

// --- 2. exhaustive check of the m = 1 case of the paper's size theorem ----------------------
// Every Dyck word of length 2n is turned into a triangulation of the (n + 2)-gon and checked.
const rows = [];
for (let n = 1; n <= 9; n++) {
  const W = dyckAll(n), tris = W.map((w) => triangulation(tree(w)));
  const keys = new Set(tris.map((t) => diagonals(t, n).map((d) => d.join('-')).sort().join(' ')));
  rows.push({
    n, gon: n + 2, cn: catalan(n), words: W.length, allDyck: W.every(isDyck),
    allValid: tris.every((t) => validTriangulation(t, n)),
    distinct: keys.size, diagonals: [...new Set(tris.map((t) => diagonals(t, n).length))],
    nonCrossing: W.every((w) => noCrossing(chords(w))),
  });
}

// --- 3. the Narayana refinement the paper does not give -------------------------------------
const narRows = [4, 6, 8].map((n) => {
  const hist = new Array(n).fill(0);
  for (const w of dyckAll(n)) hist[peaks(w) - 1]++;
  const nar = Array.from({ length: n }, (_, i) => Number(narayana(n, i + 1)));
  return { n, measured: hist, narayana: nar, agree: hist.join() === nar.join(), sum: hist.reduce((a, b) => a + b, 0), cn: Number(catalan(n)) };
});

// --- 4. independent brute force for m = 2 and m = 3 -----------------------------------------
// The number of rooted (m+1)-ary trees with n internal nodes, counted by the obvious recursion.
const aryCount = (deg, n) => {
  const memo = new Map();
  const f = (k) => {
    if (k === 0) return 1n;
    if (memo.has(k)) return memo.get(k);
    let s = 0n;
    const walk = (left, slots, prod) => { if (slots === 0) { if (left === 0) s += prod; return; } for (let a = 0; a <= left; a++) walk(left - a, slots - 1, prod * f(a)); };
    walk(k - 1, deg, 1n); memo.set(k, s); return s;
  };
  return f(n);
};
const bruteRows = [2, 3].map((m) => ({ m, brute: [1, 2, 3, 4, 5, 6].map((n) => String(aryCount(m + 1, n))), formula: [1, 2, 3, 4, 5, 6].map((n) => String(fuss(m, n))) }));
bruteRows.forEach((r) => (r.agree = r.brute.join() === r.formula.join()));

// --- 5. how fast the classes grow -----------------------------------------------------------
const base = (m) => ((m + 1) ** (m + 1)) / m ** m;
const firstOver = (m, limit) => { for (let n = 1; n <= 400; n++) if (fuss(m, n) > limit) return n; return null; };
const growth = [1, 2, 3, 4, 5].map((m) => ({ m, base: +base(m).toFixed(3), over1e9: firstOver(m, 10n ** 9n), over1e12: firstOver(m, 10n ** 12n), vertices: (n) => m * n + 2 }));

// --- charts ---------------------------------------------------------------------------------
const NN = Array.from({ length: 14 }, (_, i) => i + 1);
const fig1 = chart({
  title: 'How many dissections there are', xLabel: 'n (number of pieces)', yLabel: 'number of dissections (log scale)',
  series: [1, 2, 3, 4].map((m) => ({ name: `m = ${m}`, kind: 'line', x: NN, y: NN.map((n) => +Math.log10(Number(fuss(m, n))).toFixed(3)) })),
  xDomain: [1, 14], yDomain: [0, 16], yFmt: (t) => (Number.isInteger(t) ? '1e' + t : ''),
  desc: 'The number of ways to cut a polygon into n pieces of m + 2 sides each, for m = 1 to 4 and n up to 14, on a log scale. Each line is close to a straight line, with slope log10 of (m+1)^(m+1)/m^m.',
  height: 270,
});
const n8 = narRows.find((r) => r.n === 8);
const fig2 = chart({
  title: 'Triangulations of a 10-gon by number of ears', xLabel: 'ears (triangles using two sides of the polygon)', yLabel: 'triangulations',
  series: [
    { name: 'counted one by one', kind: 'dots', x: NN.slice(0, 8), y: n8.measured, size: 4 },
    { name: 'Narayana formula', kind: 'line', x: NN.slice(0, 8), y: n8.narayana },
  ],
  xDomain: [1, 8], yDomain: [0, 540],
  desc: 'The 1430 triangulations of a 10-gon split by how many ears they have: 1, 28, 196, 490, 490, 196, 28, 1. The dots are counted one triangulation at a time and the line is the Narayana formula.',
  height: 260,
});

console.log(JSON.stringify({ catOk, rows: rows.map((r) => ({ ...r, cn: String(r.cn) })), narRows, bruteRows, growth: growth.map((g) => ({ m: g.m, base: g.base, over1e9: g.over1e9, over1e12: g.over1e12, verticesAt10: g.vertices(10) })), c30: String(catalan(30)), ratio50: +ratio(50).toFixed(5), series50: +ratioSeries(50).toFixed(5), ratio200: +ratio(200).toFixed(5), series200: +ratioSeries(200).toFixed(5), approx200: approx(200) }, null, 1));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'growth', figure(fig1, 'Figure 1. The size of each class, from the paper\'s Fuss-Catalan formula worked out with the Catalan objects tool\'s exact binomial coefficients. m = 1 is triangulations, m = 2 quadrangulations, m = 3 pentangulations, m = 4 hexangulations. The polygon has mn + 2 corners, so the lines are not comparable at equal n: they compare equal numbers of pieces.'));
  md = inject(md, 'narayana', figure(fig2, 'Figure 2. The paper\'s class for m = 1, n = 8 split by a statistic it does not use. Every one of the 1430 triangulations of the 10-gon was built from its Dyck word and its ears counted; the line is the Narayana formula N(8, k).'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
