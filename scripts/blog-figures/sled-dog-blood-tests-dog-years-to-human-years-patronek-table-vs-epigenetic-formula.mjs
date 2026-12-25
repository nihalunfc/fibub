// Figures and numbers for src/blog/discoveries/sled-dog-blood-tests-dog-years-to-human-years-patronek-table-vs-epigenetic-formula.md,
// made with the Dog age calculator's own maths (src/lib/everyday/dog-age-calculator.ts: dogFormula, dogChart).
// Run: node scripts/blog-figures/sled-dog-blood-tests-dog-years-to-human-years-patronek-table-vs-epigenetic-formula.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { dogFormula, dogChart } from '../../src/lib/everyday/dog-age-calculator.ts';
const ART = new URL('../../src/blog/discoveries/sled-dog-blood-tests-dog-years-to-human-years-patronek-table-vs-epigenetic-formula.md', import.meta.url);

// Paper: Connolly et al. (2020), PLOS ONE 15(8): e0237706, doi:10.1371/journal.pone.0237706 (CC BY 4.0).
// Conversion table printed in its Methods (after Patronek et al. 1997, mixed-breed dogs of 23 to 34 kg); 11 and 12 years pooled as 11.5.
const PAT = [[1, 15], [2, 21], [3, 27], [4, 32], [5, 37], [6, 42], [7, 46], [8, 51], [9, 55], [10, 59], [11.5, 65]];
// Abstract: plateau ages for calcium, phosphorus and white cells, and the glucose minimum, with the paper's human years.
const ABS = [['calcium plateau', 6.6, 44], ['phosphorus plateau', 3.1, 27], ['white cell plateau', 6.9, 46], ['glucose lowest', 7.8, 50]];
const f = (v, d = 1) => v.toFixed(d);
const pat = (a) => { for (let i = 0; i < PAT.length - 1; i++) { const [x0, y0] = PAT[i], [x1, y1] = PAT[i + 1]; if (a >= x0 && a <= x1) return y0 + (y1 - y0) * (a - x0) / (x1 - x0); } return null; };

// 1. Does straight-line reading of the printed table reproduce the abstract's four human ages?
for (const [k, a, h] of ABS) console.log(k, a, 'y: paper', h, '| table read linearly', f(pat(a), 2), '| AVMA medium', f(dogChart(a, 1), 2), '| AVMA large', f(dogChart(a, 2), 2), '| 16 ln + 31', f(dogFormula(a), 2), '| x7', f(7 * a, 1));
// Mean absolute difference from the paper's four numbers, per conversion.
const mad = (fn) => ABS.reduce((s, [, a, h]) => s + Math.abs(fn(a) - h), 0) / ABS.length;
console.log('mean |diff| vs paper: table', f(mad(pat), 2), 'medium', f(mad((a) => dogChart(a, 1)), 2), 'large', f(mad((a) => dogChart(a, 2)), 2), 'Wang', f(mad(dogFormula), 2), 'x7', f(mad((a) => 7 * a), 2));
// 2. Whole table against the tool's conversions, year by year.
for (const [a, h] of PAT) console.log('dog', a, 'paper table', h, '| medium', f(dogChart(a, 1)), '| large', f(dogChart(a, 2)), '| Wang', f(dogFormula(a)));
// Biggest gap between Wang and the table, and where the two cross.
let cross = null; for (let a = 0.25; a <= 11.5; a += 0.001) { const d = dogFormula(a) - pat(Math.max(1, a)); if (a >= 1 && cross === null && d < 0) cross = a; }
console.log('Wang minus table at 1, 2, 3, 6.6 y:', [1, 2, 3, 6.6].map((a) => f(dogFormula(a) - pat(a))).join(', '), '| first age where Wang drops below table:', cross && f(cross, 2));
// Wang formula inverted: dog age that Wang calls 44, 27, 46, 50 human years.
for (const [k, a, h] of ABS) console.log('Wang inverse of', h, '->', f(Math.exp((h - 31) / 16), 2), 'dog years (paper age', a + ')');
// Span between conversions at 6.6 years.
const v = [pat(6.6), dogChart(6.6, 1), dogChart(6.6, 2), dogFormula(6.6)];
console.log('spread at 6.6 y:', f(Math.min(...v)), 'to', f(Math.max(...v)), '=', f(Math.max(...v) - Math.min(...v)), 'human years');
// Check-it-yourself: years + months as the page takes them.
for (const [y, m, s] of [[6, 7, 1], [6, 7, 2], [3, 1, 1], [7, 10, 1]]) { const a = y + m / 12; console.log(`tool ${y} y ${m} m size ${s}: chart`, Math.round(dogChart(a, s) * 10) / 10, 'formula', Math.round(dogFormula(a) * 10) / 10); }

// Figure: the paper's table, the AVMA medium and large columns and the DNA-ageing formula, with the abstract's four points.
const xs = Array.from({ length: 106 }, (_, i) => 1 + i * 0.1);
const fig1 = chart({
  title: 'Dog years to human years: four conversions',
  xLabel: 'Dog age (years)', yLabel: 'Human years',
  series: [
    { name: 'Paper table (Patronek, 23-34 kg)', kind: 'line', x: PAT.map((p) => p[0]), y: PAT.map((p) => p[1]) },
    { name: 'AVMA medium', kind: 'line', x: xs, y: xs.map((a) => +dogChart(a, 1).toFixed(2)), dash: '6 4' },
    { name: 'AVMA large', kind: 'line', x: xs, y: xs.map((a) => +dogChart(a, 2).toFixed(2)), dash: '2 3' },
    { name: '16 ln(age) + 31', kind: 'line', x: xs, y: xs.map((a) => +dogFormula(a).toFixed(2)), colour: 'var(--muted)' },
    { name: 'Abstract', kind: 'dots', x: ABS.map((r) => r[1]), y: ABS.map((r) => r[2]), size: 4, colour: 'var(--ink)', noLegend: true },
  ],
  xDomain: [1, 11.5], yDomain: [10, 80], xTicks: [1, 3, 5, 7, 9, 11], yTicks: [10, 20, 30, 40, 50, 60, 70, 80],
  desc: `Human-year conversions for dogs aged 1 to 11.5 years. The paper's table and the AVMA medium column stay close; the AVMA large column runs up to 4 years higher by 7.8 years; the DNA-ageing formula is ${f(dogFormula(1) - 15)} years above at age 1 and ${f(dogFormula(6.6) - pat(6.6))} above at 6.6 years. The abstract's four ages sit on the table line.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'conv', figure(fig1, `Figure 1. Four ways to turn a sled dog's age into human years, drawn with the Dog age calculator's own functions and the table printed in the paper. The black dots are the abstract's four ages (calcium, phosphorus and white-cell plateaus, glucose minimum); they sit on the paper's table, within 1.5 years of the AVMA medium column and 14 to 22 years below the DNA-ageing formula.`));
fs.writeFileSync(ART, md);
console.log('figure bytes', fig1.length);
