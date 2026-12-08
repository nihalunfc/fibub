// Figures for src/blog/discoveries/rank-5-determinant-4-lattices-root-sums.md, made with the maths of the
// Lattice packings tool (src/lib/sci/lattice-packings.ts: analyseLattice, det, gramDensity, cartan, roots, ballVolume).
// Run: node scripts/blog-figures/rank-5-determinant-4-lattices-root-sums.mjs   (rewrites the charts inside the article)
import fs from 'node:fs';
import { analyseLattice, det, gramDensity, cartan, roots, ballVolume, highDimensions } from '../../src/lib/sci/lattice-packings.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/rank-5-determinant-4-lattices-root-sums.md', import.meta.url);

// The five lattices named in Theorem 1 of Zhao, Li, Gong and Li (2025), Axioms 14(8): 577 (CC BY 4.0),
// written as explicit bases in R^5. Only the NAMES come from the paper; the coordinates are ours.
const e = (i) => { const v = [0, 0, 0, 0, 0]; v[i] = 1; return v; };
const LATTICES = [
  { name: '2Z+Z4', label: '2Z ⊥ Z⁴', basis: [[2, 0, 0, 0, 0], e(1), e(2), e(3), e(4)] },
  { name: '2A1+Z3', label: 'A₁ ⊥ A₁ ⊥ Z³', basis: [[1, -1, 0, 0, 0], [1, 1, 0, 0, 0], e(2), e(3), e(4)] },
  { name: 'A3+Z2', label: 'A₃ ⊥ Z²', basis: [[1, -1, 0, 0, 0], [0, 1, -1, 0, 0], [0, 1, 1, 0, 0], e(3), e(4)] },
  { name: 'D4+Z', label: 'D₄ ⊥ Z', basis: [[1, -1, 0, 0, 0], [0, 1, -1, 0, 0], [0, 0, 1, -1, 0], [0, 0, 1, 1, 0], e(4)] },
  { name: 'D5', label: 'D₅', basis: [[1, -1, 0, 0, 0], [0, 1, -1, 0, 0], [0, 0, 1, -1, 0], [0, 0, 0, 1, -1], [0, 0, 0, 1, 1]] },
];
const gram = (B) => B.map((r) => B.map((s) => r.reduce((a, x, i) => a + x * s[i], 0)));

// Counts of lattice vectors of squared length 1, 2, 3, 4 (the start of the theta series), by enumeration
// over the same bases. Coefficients run from -4 to 4, far enough for squared length at most 4.
function theta(B, maxN) {
  const n = B.length, c = new Array(maxN + 1).fill(0);
  const rec = (k, v) => {
    if (k === n) { const s = Math.round(v.reduce((a, x) => a + x * x, 0)); if (s > 0 && s <= maxN) c[s]++; return; }
    for (let t = -4; t <= 4; t++) rec(k + 1, v.map((x, i) => x + t * B[k][i]));
  };
  rec(0, new Array(n).fill(0));
  return c;
}

const rows = LATTICES.map((L) => {
  const info = analyseLattice(L.basis), G = gram(L.basis);
  return { ...L, info, gramDet: det(G), minSq: Math.round(info.minNorm ** 2), kissing: info.kissing,
    density: gramDensity(G, Math.round(info.minNorm ** 2)), theta: theta(L.basis, 4) };
});

// The completeness search: every orthogonal sum of rank-1 integral lattices [m] and irreducible root
// lattices with total rank 5 and Gram determinant 4. Blocks carry (rank, determinant).
const BLOCKS = [
  ...[1, 2, 3, 4].map((m) => ({ id: m === 1 ? 'Z' : m === 2 ? 'A1' : '[' + m + ']', rank: 1, d: m })),
  { id: 'A2', rank: 2, d: 3 }, { id: 'A3', rank: 3, d: 4 }, { id: 'A4', rank: 4, d: 5 }, { id: 'A5', rank: 5, d: 6 },
  { id: 'D4', rank: 4, d: 4 }, { id: 'D5', rank: 5, d: 4 }, { id: 'E6', rank: 6, d: 3 }, { id: 'E7', rank: 7, d: 2 }, { id: 'E8', rank: 8, d: 1 },
];
const found = [];
const search = (start, rank, d, used) => {
  if (rank === 5) { if (d === 4) found.push(used.join(' + ')); return; }
  for (let i = start; i < BLOCKS.length; i++) {
    const b = BLOCKS[i];
    if (rank + b.rank <= 5 && d * b.d <= 4 && 4 % (d * b.d) === 0) search(i, rank + b.rank, d * b.d, [...used, b.id]);
  }
};
search(0, 0, 1, []);

// ---- figure 1: the start of each theta series
const fig1 = chart({
  title: 'How many lattice vectors of each length', xLabel: 'squared length of the vector', yLabel: 'number of vectors',
  series: rows.map((r) => ({ name: r.name, kind: 'line', x: [1, 2, 3, 4], y: r.theta.slice(1, 5) })),
  xTicks: [1, 2, 3, 4], xDomain: [1, 4],
  desc: 'Counts of vectors of squared length 1 to 4 in the five rank-5 lattices of determinant 4. The counts at squared length 1 are 8, 6, 4, 2 and 0, so that one number already tells the five apart.',
  height: 290,
});

// ---- figure 2: density against the number of unit vectors, with the two closed-form levels
const fig2 = chart({
  title: 'Packing density of the five lattices', xLabel: 'vectors of squared length 1', yLabel: 'packing density',
  series: [{ name: '', noLegend: true, kind: 'dots', x: rows.map((r) => r.theta[1]), y: rows.map((r) => r.density), size: 5 },
    ...rows.map((r) => ({ name: '', noLegend: true, kind: 'dots', x: [r.theta[1]], y: [r.density], size: 0.1, label: { text: r.name, dx: r.name === 'D5' ? 8 : 8, dy: -8 } }))],
  xDomain: [-2, 10], yDomain: [0, 0.55],
  hlines: [{ y: Math.PI ** 2 / 120, text: 'pi^2/120' }, { y: Math.PI ** 2 / (15 * Math.SQRT2), text: 'pi^2/(15 sqrt 2)' }],
  desc: 'Packing density against the number of unit vectors. Four of the five lattices sit on pi squared over 120; only D5, which has no unit vector, reaches pi squared over fifteen root two.',
  height: 280,
});

// ---- figure 3: best lattice packing density by dimension, from the tool's own table
const hd = highDimensions().filter((r) => r.dim <= 8);
const fig3 = chart({
  title: 'Best known lattice packing, dimensions 1 to 8', xLabel: 'dimension', yLabel: 'packing density',
  series: [{ name: '', noLegend: true, kind: 'line', x: hd.map((r) => r.dim), y: hd.map((r) => r.density) },
    { name: '', noLegend: true, kind: 'dots', x: [5], y: [hd.find((r) => r.dim === 5).density], size: 5, colour: 'var(--c-tools)', label: { text: 'D5', dx: 8, dy: -6 } }],
  xTicks: [1, 2, 3, 4, 5, 6, 7, 8], yDomain: [0, 1.05],
  desc: 'Density of the best known lattice packing in dimensions 1 to 8, with dimension 5 marked: D5, one of the paper five, is the record holder there.',
  height: 250,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'theta', figure(fig1, 'Figure 1. Vectors of squared length 1, 2, 3 and 4 in each of the five lattices, counted from the bases we wrote down. At squared length 1 the counts are 8, 6, 4, 2 and 0: twice the number of copies of Z that split off. Our enumeration, not a table from the paper.'));
md = inject(md, 'density', figure(fig2, 'Figure 2. Packing density against the number of unit vectors, from the Lattice packings maths. Four of the five share the density pi squared over 120 because their shortest vector has length 1; only D5 climbs to pi squared over fifteen root two, which is 4 root 2 times larger.'));
md = inject(md, 'dims', figure(fig3, "Figure 3. The tool's own table of best known lattice packings, dimensions 1 to 8. D5, one of the five lattices the paper classifies, is the densest known lattice packing in five dimensions."));
fs.writeFileSync(ART, md);

console.log('name      gramDet minSq kiss density            theta(1..4)');
for (const r of rows) console.log(r.name.padEnd(9), r.gramDet.toFixed(6), r.minSq, String(r.kissing).padStart(3), r.density.toFixed(9), r.theta.slice(1, 5).join('/'));
console.log('closed forms: pi^2/120 =', (Math.PI ** 2 / 120).toFixed(9), ' pi^2/(15 sqrt2) =', (Math.PI ** 2 / (15 * Math.SQRT2)).toFixed(9), ' ratio =', (Math.PI ** 2 / (15 * Math.SQRT2)) / (Math.PI ** 2 / 120), '= 4 sqrt 2 =', 4 * Math.SQRT2);
console.log('ballVolume(5) =', ballVolume(5), ' 8 pi^2/15 =', (8 * Math.PI ** 2) / 15);
console.log('root data:', [['A', 1], ['A', 3], ['D', 4], ['D', 5]].map(([t, n]) => `${t}${n}: det ${Math.round(det(cartan(t, n)))}, roots ${roots(cartan(t, n)).length}`).join('; '));
console.log('completeness search found', found.length, 'sums:', found.join('  |  '));
