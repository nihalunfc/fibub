// Figure for src/blog/guides/emergency-fund-calculator.md. The emergency fund maths lives only inside
// src/tools/emergency-fund-calculator/Tool.astro (run()), so the lines below are copied from it line for line.
// Run: node scripts/blog-figures/emergency-fund-calculator-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/emergency-fund-calculator.md', import.meta.url);
// --- copied from Tool.astro ---
const mo = (n) => n < 12 ? `${n} month${n === 1 ? '' : 's'}` : `${Math.floor(n / 12)} year${n >= 24 ? 's' : ''}` + (n % 12 ? ` ${n % 12} month${n % 12 === 1 ? '' : 's'}` : '');
function calc(costs, mon, have, add) {
  const cost = costs.reduce((a, b) => a + b, 0);
  const tgt = cost * mon, gap = Math.max(0, tgt - have), n = add > 0 ? Math.ceil(gap / add) : Infinity;
  return { cost, tgt, gap, n, covered: have / cost };
}
// --- end of copy ---

// Worked example (our own numbers): a freelance designer.
const costs = [1350, 180, 520, 160, 140, 0, 0];
for (const [mon, add] of [[9, 600], [9, 900], [6, 600], [12, 600]]) { const r = calc(costs, mon, 3500, add); console.log(mon, add, r, mo(r.n)); }

// Figure: months to the goal against the monthly saving, for 6, 9 and 12 months of cover.
const adds = Array.from({ length: 27 }, (_, i) => 200 + i * 50);
const series = [6, 9, 12].map((mon) => ({ name: `${mon} months of cover`, kind: 'line', x: adds, y: adds.map((a) => calc(costs, mon, 3500, a).n) }));
const fig = chart({
  title: 'Saving more each month shortens the wait, but less each time', xLabel: 'Saved each month', yLabel: 'Months to reach the target',
  series, xDomain: [200, 1500], yDomain: [0, 130], height: 280, xFmt: (t) => t.toLocaleString('en'),
  hlines: [{ y: 24, text: '2 years' }],
  desc: 'For essential costs of 2,350 a month and 3,500 already saved, the months needed fall steeply as the monthly saving rises from 200 to about 800, then flatten.',
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'months', figure(fig, 'Figure 1. Months to reach the target for the example (essential costs 2,350 a month, 3,500 already saved), using the calculator\'s own steps: target = costs x months, gap = target - saved, months = gap / saving, rounded up. Any currency.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
