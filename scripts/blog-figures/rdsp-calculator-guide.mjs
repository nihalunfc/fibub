// Figure for src/blog/guides/rdsp-calculator.md, made with the RDSP calculator's own maths (src/lib/money/rdsp-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/rdsp-calculator-guide.mjs
import fs from 'node:fs';
import { rdsp, grantOn, bondFactor } from '../../src/lib/money/rdsp-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/rdsp-calculator.md', import.meta.url);
const ex = rdsp({ age: 20, income: 50000, perYear: 1500, rate: 4, balance: 0, unusedGrantYears: 0, unusedBondYears: 0, stopAge: 49 });
console.log(ex.balance.toFixed(2), ex.own, ex.grants, ex.bonds.toFixed(2), ex.growth.toFixed(2), ex.rows[0].bond.toFixed(2));
// Government money paid in one year for a $1,500 contribution, by family net income.
const I = Array.from({ length: 33 }, (_, i) => i * 5000);
const grant = I.map((inc) => Math.round(grantOn(1500, inc)));
const bond = I.map((inc) => Math.round(1000 * bondFactor(inc)));
const both = I.map((_, i) => grant[i] + bond[i]);
console.log(both.join(','));
const X = I.map((x) => x / 1000);
const fig = chart({
  title: 'Grant and bond in one year by family income', xLabel: 'Family net income', yLabel: 'Paid in one year ($)',
  series: [{ name: 'Grant plus bond', kind: 'line', x: X, y: both }, { name: 'Grant only', kind: 'line', x: X, y: grant, dash: '5 4' }],
  xDomain: [0, 160], yDomain: [0, 5000], xFmt: (t) => '$' + t + 'k', height: 280, vlines: [{ x: 117.045, text: '$117,045' }],
  desc: `With $1,500 put in, the grant is $${grant[0]} up to $117,045 of family income and $1,000 above it; the bond is $${bond[0]} at low income and nil from $58,523.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'income', figure(fig, 'Grant and bond paid in one year when $1,500 is put in, for family net incomes from $0 to $160,000, from grantOn() and bondFactor() in the RDSP calculator, using the 2026 thresholds. The bond slides down between $38,237 and $58,523; the grant drops at $117,045. Check the official source for later years.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
