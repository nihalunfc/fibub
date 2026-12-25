// Figure for src/blog/guides/hsa-calculator.md, made with the HSA calculator's own maths (src/lib/money/hsa.ts: hsa, hsaLimit).
// Run: node --experimental-transform-types scripts/blog-figures/hsa-calculator-guide.mjs
import fs from 'node:fs';
import { hsa, hsaLimit } from '../../src/lib/money/hsa.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/hsa-calculator.md', import.meta.url);
// Worked example: a married couple filing jointly, family cover, older partner 56, $120,000 pay, employer adds $1,000.
const ex = { family: true, age: 56, pay: 120000, status: 'mfj', contrib: 8750, viaPayroll: true, statePct: 0, medical: 2500, ret: 6, years: 15, employer: 1000, invest: true };
console.log('limit', hsaLimit(true, 56), JSON.stringify(hsa(ex)));
console.log('not payroll', JSON.stringify(hsa({ ...ex, viaPayroll: false })));
console.log('spend from HSA', JSON.stringify(hsa({ ...ex, invest: false })));
console.log('state 5%', JSON.stringify(hsa({ ...ex, statePct: 5 })));

// Figure: HSA balance (invested, nothing spent) against the same after-tax money in a normal account, year by year.
const Y = Array.from({ length: 31 }, (_, i) => i);
const run = (y) => hsa({ ...ex, years: y });
const bal = Y.map((y) => +(run(y).bal / 1000).toFixed(1)), plain = Y.map((y) => +(run(y).plain / 1000).toFixed(1));
console.log('HSA k', bal.join(','), '\nplain k', plain.join(','));
const fig = chart({
  title: 'HSA against the same take-home money in a normal account', xLabel: 'Years', yLabel: 'Balance ($ thousands)',
  series: [{ name: 'HSA (pre-tax money in)', kind: 'line', x: Y, y: bal }, { name: 'Normal account (after-tax money)', kind: 'line', x: Y, y: plain, dash: '5 4' }],
  xDomain: [0, 30], yDomain: [0, Math.ceil(bal.at(-1) / 100) * 100], height: 270,
  desc: `Family cover, $9,750 a year in at 6 %: after 15 years the HSA holds about $${Math.round(run(15).bal).toLocaleString('en-US')} and the normal account about $${Math.round(run(15).plain).toLocaleString('en-US')}.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'growth', figure(fig, 'The worked example (family cover, $8,750 from pay plus $1,000 from the employer, 6 % a year, nothing spent) run through hsa() from the HSA calculator for 0 to 30 years. The normal account starts with the take-home pay the HSA deposit really cost and ignores tax on its growth, so the true gap is wider.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
