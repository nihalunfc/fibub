// Figure for src/blog/guides/cd-calculator.md, from src/lib/everyday/cd-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/cd-calculator-guide.mjs
import fs from 'node:fs';
import { cd } from '../../src/lib/everyday/cd-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/cd-calculator.md', import.meta.url);
const M = [0, 2, 4, 6, 8, 10, 12];
const base = { deposit: 10000, ratePct: 4.5, rateType: 'apy', comp: 'daily', months: 12, penaltyMonths: 3 };
const net = (pm) => M.map((w) => cd({ ...base, penaltyMonths: pm, withdrawMonth: w }).netAtWithdraw - 10000);
const a = net(3), b = net(6);
console.log(a.join(','), b.join(','));
const fig = chart({
  title: 'What you gain or lose by leaving a 12-month CD early', xLabel: 'Month you withdraw', yLabel: 'Gain after penalty',
  series: [{ name: '3 months penalty', kind: 'line', x: M, y: a }, { name: '6 months penalty', kind: 'line', x: M, y: b }],
  xDomain: [0, 12], yDomain: [-300, 400], xTicks: M, height: 280, hlines: [{ y: 0, text: 'break even' }],
  desc: `With a 3 month penalty, withdrawing at month 0 loses ${Math.abs(a[0]).toFixed(0)}; by month 6 you gain ${a[3].toFixed(0)}.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'penalty', figure(fig, 'From cd() in the CD calculator: 10,000 at 4.5% APY, penalty worked out on the deposit at the APR. With 3 months of interest the loss turns into a gain after about month 3; with 6 months, after about month 6. Real penalties are in your CD agreement.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
