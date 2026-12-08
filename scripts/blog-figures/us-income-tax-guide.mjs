// Figure for src/blog/guides/us-income-tax.md, from src/lib/money/us-income-tax.ts (brackets from us-paycheck.ts).
// Run: node --experimental-transform-types scripts/blog-figures/us-income-tax-guide.mjs
import fs from 'node:fs';
import { usIncomeTax } from '../../src/lib/money/us-income-tax.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/us-income-tax.md', import.meta.url);
const X = Array.from({ length: 41 }, (_, i) => i * 10000);
const run = (status, w) => usIncomeTax({ status, wages: w, otherIncome: 0, adjustments: 0, itemized: 0, extraStd: 0, children: 0, withheld: 0 });
const eff = (s) => X.map((w) => +(run(s, w).effectiveOnIncome * 100).toFixed(1));
const marg = X.map((w) => run('single', w).marginal * 100);
console.log(run('single', 80000).tax, eff('single')[8], eff('mfj')[8], marg[8]);
const fig = chart({
  title: 'Marginal and effective tax rate, 2026', xLabel: 'Wages for the year', yLabel: 'Rate of tax',
  series: [
    { name: 'Single, marginal', kind: 'step', x: X, y: marg },
    { name: 'Single, share of all income', kind: 'line', x: X, y: eff('single') },
    { name: 'Married jointly, share of all income', kind: 'line', x: X, y: eff('mfj') },
  ],
  xDomain: [0, 400000], yDomain: [0, 40], xFmt: (t) => t / 1000 + 'k', yFmt: (t) => t + '%', height: 290,
  desc: `Single at 80,000: tax ${run('single', 80000).tax}, marginal 22%, share of income ${eff('single')[8]}%. Married jointly at the same wages: ${eff('mfj')[8]}%.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'rates', figure(fig, 'From usIncomeTax() with the 2026 brackets and standard deduction, wages only, no credits. The marginal rate jumps at each bracket, but the share of all income taxed climbs slowly because lower slices keep their lower rates.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
