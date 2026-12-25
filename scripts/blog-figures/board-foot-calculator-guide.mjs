// Figure for src/blog/guides/board-foot-calculator.md. The calculator's maths lives only in
// src/tools/board-foot-calculator/Tool.astro, so its size table (SZ) and board-foot line ((t * w * l) / 12) are copied from there.
// Run: node scripts/blog-figures/board-foot-calculator-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/board-foot-calculator.md', import.meta.url);
// --- copied from Tool.astro: nominal label, nominal thickness, nominal width, actual thickness, actual width (inches) ---
const SZ = [['1 × 2', 1, 2, 0.75, 1.5], ['1 × 3', 1, 3, 0.75, 2.5], ['1 × 4', 1, 4, 0.75, 3.5], ['1 × 6', 1, 6, 0.75, 5.5], ['1 × 8', 1, 8, 0.75, 7.25], ['1 × 10', 1, 10, 0.75, 9.25], ['1 × 12', 1, 12, 0.75, 11.25], ['2 × 2', 2, 2, 1.5, 1.5], ['2 × 4', 2, 4, 1.5, 3.5], ['2 × 6', 2, 6, 1.5, 5.5], ['2 × 8', 2, 8, 1.5, 7.25], ['2 × 10', 2, 10, 1.5, 9.25], ['2 × 12', 2, 12, 1.5, 11.25], ['4 × 4', 4, 4, 3.5, 3.5], ['6 × 6', 6, 6, 5.5, 5.5]];
const bf = (t, w, l) => (t * w * l) / 12;
// --- end of copy ---
// The worked example: 6 x 2x6 x 12 ft and 3 x 1x12 x 6 ft, 15 % waste.
const pieces = [[9, 12, 6, 1.5, 'bf'], [6, 6, 3, 4, 'lf']];
let nom = 0, act = 0, cost = 0;
for (const [i, l, q, p, per] of pieces) { const s = SZ[i], e = bf(s[1], s[2], l); nom += e * q; act += bf(s[3], s[4], l) * q; cost += p * (per === 'bf' ? e * q : l * q); console.log(s[0], e, e * q); }
console.log('nominal', nom, 'm3', (nom * 0.00235974).toFixed(4), 'with waste', (nom * 1.15).toFixed(2), 'cost', cost, (cost * 1.15).toFixed(2), 'actual', act.toFixed(2), (act / nom * 100).toFixed(1) + '%');
const pct = SZ.map((s) => +(100 * bf(s[3], s[4], 1) / bf(s[1], s[2], 1)).toFixed(1));
console.log(SZ.map((s, i) => `${s[0]} ${pct[i]}`).join(', '));
const svg = chart({
  title: 'Wood you get as a share of the size you pay for', xLabel: 'Nominal size (inches)', yLabel: 'Actual ÷ nominal volume (%)',
  series: [{ name: 'Share kept', kind: 'dots', x: pct.map((_, i) => i + 1), y: pct, size: 4.5 }],
  xTicks: pct.map((_, i) => i + 1), xFmt: (t) => (SZ[t - 1]?.[0] ?? '').replace(' × ', 'x'), xDomain: [0.5, 15.5], yDomain: [50, 90], yTicks: [50, 60, 70, 80, 90],
  desc: `From ${Math.min(...pct)} % for a 1 x 2 to ${Math.max(...pct)} % for a 6 x 6.`, height: 270, width: 600,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'nominal', figure(svg, 'Actual (dressed, dry) volume as a percentage of nominal volume for each size in the calculator\'s table, from the PS 20 sizes it uses. Length is not reduced, so the share is the same for any length.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
