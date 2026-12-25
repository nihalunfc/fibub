// Figures for src/blog/discoveries/taro-flour-protein-rise-after-blanching-is-concentration.md.
// Maths: src/lib/sci/nitrogen-estimation.ts (kjeldahl, the Kjeldahl shortcut % N = 1.4 b M V / m), which powers
// the Nitrogen estimation tool. Everything else is arithmetic on the values printed in the paper's Tables 1 and 2.
// Run: node scripts/blog-figures/taro-flour-protein-rise-after-blanching-is-concentration.mjs
import fs from 'node:fs';
import { kjeldahl } from '../../src/lib/sci/nitrogen-estimation.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/taro-flour-protein-rise-after-blanching-is-concentration.md', import.meta.url);

// From the paper: Rindiani et al. (2026), BIO Web of Conferences 210: 02006, doi:10.1051/bioconf/202621002006 (CC BY 4.0).
// Table 2 (g/100 g of flour) and Table 1 (flour yield, % of fresh taro).
const T = [
  { id: 'Drying', tag: 'P1', moisture: 5.92, ash: 2.67, protein: 2.85, fat: 0.15, carb: 88.41, yield: 21.91 },
  { id: 'Blanching', tag: 'P2', moisture: 6.86, ash: 2.85, protein: 3.26, fat: 0.22, carb: 86.82, yield: 19.13 },
  { id: 'Fermentation', tag: 'P3', moisture: 5.34, ash: 1.47, protein: 2.38, fat: 0.16, carb: 90.64, yield: 18.37 },
];
const FACTOR = 6.25; // the paper's stated nitrogen-to-protein factor
const amount = (r, k) => (r.yield * r[k]) / 100; // grams per 100 g of fresh taro

// Audit 1: carbohydrate by difference.
const byDiff = T.map((r) => 100 - (r.moisture + r.ash + r.protein + r.fat));
// Audit 2: nitrogen behind each protein figure, and the titre that gives it (inverting the tool's own function).
const titre = (pctN, m, M, b) => { let lo = 0, hi = 500; for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; kjeldahl(m, M, mid, b).pct < pctN ? (lo = mid) : (hi = mid); } return (lo + hi) / 2; };
const rows = T.map((r, i) => {
  const pctN = r.protein / FACTOR;
  return { ...r, byDiff: byDiff[i], pctN, v1: titre(pctN, 1.0, 0.1, 2), v875: titre(pctN, 8.75, 0.1, 2) };
});
const stepN = kjeldahl(1.0, 0.1, 0.05, 2).pct;      // one 0.05 mL burette step on a 1.000 g sample
const massFor = (0.05 * 1.4 * 2 * 0.1) / (0.01 / FACTOR); // sample mass that makes 0.05 mL worth 0.01 protein points

// Figure 1: concentration against amount.
const x = [1, 2, 3];
const fig1 = chart({
  title: 'Taro flour: in the flour, and per 100 g of fresh taro', xLabel: 'Treatment', yLabel: 'Per cent of flour, or g per 100 g fresh taro',
  series: [
    { name: 'Protein in flour (%)', kind: 'line', x, y: T.map((r) => r.protein) },
    { name: 'Protein per 100 g fresh (g)', kind: 'line', x, y: T.map((r) => +amount(r, 'protein').toFixed(4)), dash: '5 4' },
    { name: 'Ash in flour (%)', kind: 'line', x, y: T.map((r) => r.ash) },
    { name: 'Ash per 100 g fresh (g)', kind: 'line', x, y: T.map((r) => +amount(r, 'ash').toFixed(4)), dash: '5 4' },
  ],
  xDomain: [0.9, 3.1], yDomain: [0, 3.6], xTicks: x, xFmt: (v) => ['', 'Drying', 'Blanching', 'Fermentation'][Math.round(v)] ?? '',
  desc: 'Protein and ash in taro flour, as a percentage of the flour and as grams per 100 g of fresh taro. The percentages rise from drying to blanching while the amounts per 100 g of fresh taro stay flat or fall.',
  height: 290,
});

// Figure 2: the Kjeldahl titration behind the protein column.
const vv = Array.from({ length: 121 }, (_, i) => i * 0.025); // 0 to 3 mL
const fig2 = chart({
  title: 'Crude protein from a Kjeldahl titre (1.000 g, 0.1 M H₂SO₄)', xLabel: 'Titre of 0.1 M H₂SO₄ (mL)', yLabel: 'Crude protein, N × 6.25 (%)',
  series: [{ name: '', noLegend: true, kind: 'line', x: vv, y: vv.map((v) => +(kjeldahl(1.0, 0.1, v, 2).pct * FACTOR).toFixed(4)) }],
  xDomain: [0, 3], yDomain: [0, 5.3],
  hlines: rows.map((r) => ({ y: r.protein, text: `${r.tag} ${r.protein} %` })),
  vlines: rows.map((r) => ({ x: +r.v1.toFixed(3), text: `${r.v1.toFixed(2)} mL`, dy: r.tag === 'P2' ? 0 : r.tag === 'P1' ? 16 : 32, left: r.tag === 'P3' })),
  desc: 'Crude protein against the titre of 0.1 M sulfuric acid for a 1.000 g sample, with the three taro flours marked. The whole span of the paper’s protein column is half a millilitre of titrant.',
  height: 290,
});

// Figure 3: how the nitrogen-to-protein factor moves the table.
const ff = Array.from({ length: 61 }, (_, i) => 5.0 + i * 0.025);
const p2 = T[1];
const fig3 = chart({
  title: 'What the nitrogen-to-protein factor moves', xLabel: 'Nitrogen-to-protein factor', yLabel: 'Change from the printed value (percentage points)',
  series: [
    { name: 'Protein (blanched flour)', kind: 'line', x: ff, y: ff.map((f) => +((p2.protein / FACTOR) * f - p2.protein).toFixed(4)) },
    { name: 'Carbohydrate by difference', kind: 'line', x: ff, y: ff.map((f) => +(p2.protein - (p2.protein / FACTOR) * f).toFixed(4)) },
  ],
  xDomain: [5, 6.5], yDomain: [-0.85, 0.85], hlines: [{ y: 0, text: '' }], vlines: [{ x: 6.25, text: 'the paper’s 6.25', left: true }],
  desc: 'Changing the nitrogen-to-protein factor moves the protein figure and the carbohydrate-by-difference figure by equal and opposite amounts, so the sum of the table stays at 100 per cent.',
  height: 280,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'amounts', figure(fig1, 'Figure 1. Protein and ash in the three taro flours, read two ways: as a percentage of the flour (solid) and as grams per 100 g of the fresh taro the flour was made from (dashed), using the flour yields in the paper’s Table 1. Recomputed from the paper’s printed values.'));
md = inject(md, 'titre', figure(fig2, 'Figure 2. The Kjeldahl titration behind a crude-protein figure, drawn with the Nitrogen estimation tool’s own function for a 1.000 g sample and 0.1 M sulfuric acid. Dashed lines mark the three flours. Our reconstruction: the paper gives no titration details.'));
md = inject(md, 'factor', figure(fig3, 'Figure 3. The nitrogen-to-protein factor moves the protein figure and the carbohydrate-by-difference figure by equal and opposite amounts. Blanched flour shown; the other two behave the same way.'));
fs.writeFileSync(ART, md);

console.log('carb by difference:', rows.map((r) => `${r.tag} ${r.byDiff.toFixed(4)} vs ${r.carb}`).join(' | '));
console.log('nitrogen:', rows.map((r) => `${r.tag} ${r.pctN.toFixed(4)} % N, titre ${r.v1.toFixed(4)} mL (1 g) / ${r.v875.toFixed(3)} mL (8.75 g)`).join(' | '));
console.log('one 0.05 mL step on 1.000 g =', stepN.toFixed(6), '% N =', (stepN * FACTOR).toFixed(4), 'protein points; mass needed =', massFor.toFixed(2), 'g');
console.log('amounts per 100 g fresh:', T.map((r) => `${r.tag} protein ${amount(r, 'protein').toFixed(4)} ash ${amount(r, 'ash').toFixed(4)} carb ${amount(r, 'carb').toFixed(4)} fat ${amount(r, 'fat').toFixed(4)} water ${amount(r, 'moisture').toFixed(4)}`).join(' | '));
console.log('P2/P1 protein amount ratio', (amount(T[1], 'protein') / amount(T[0], 'protein')).toFixed(5), ' P3/P1', (amount(T[2], 'protein') / amount(T[0], 'protein')).toFixed(5));
console.log('fat amount ratios P2/P1', (amount(T[1], 'fat') / amount(T[0], 'fat')).toFixed(4), 'P3/P1', (amount(T[2], 'fat') / amount(T[0], 'fat')).toFixed(4));
console.log('ash amount P3/P1', (amount(T[2], 'ash') / amount(T[0], 'ash')).toFixed(4));
console.log('N per 100 g fresh:', T.map((r) => (amount(r, 'protein') / FACTOR).toFixed(5)).join(' '));
console.log('loss P1->P3 (g per 100 g fresh):', ['moisture', 'ash', 'protein', 'fat', 'carb'].map((k) => `${k} ${(amount(T[2], k) - amount(T[0], k)).toFixed(4)}`).join(' | '));
console.log('sizes:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' kB').join(' '));
