// Figure for src/blog/guides/sleep-debt-calculator.md, made with src/lib/everyday/sleep-debt-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/sleep-debt-calculator-guide.mjs
import fs from 'node:fs';
import { nightsToRepay, debt } from '../../src/lib/everyday/sleep-debt-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/sleep-debt-calculator.md', import.meta.url);
const X = Array.from({ length: 10 }, (_, i) => 15 + i * 5);
const line = (h, name, dash) => ({ name, kind: 'line', x: X, y: X.map((m) => nightsToRepay(h, m)), dash });
console.log(debt(8, [6, 6.5, 7, 5.5, 8, 9, 7]).net, nightsToRepay(7, 60), nightsToRepay(7, 45), nightsToRepay(3, 30), nightsToRepay(10, 30));
const fig = chart({
  title: 'Nights to pay back a sleep debt', xLabel: 'Extra sleep per night (minutes)', yLabel: 'Nights',
  series: [line(3, '3 hours', '2 3'), line(7, '7 hours'), line(10, '10 hours', '5 4')],
  xDomain: [15, 60], yDomain: [0, 45],
  desc: 'A 7 hour debt takes 7 nights at 60 extra minutes a night, 10 nights at 45 and 28 nights at 15.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'repay', figure(fig, 'Nights from nightsToRepay() in src/lib/everyday/sleep-debt-calculator.ts: debt in hours times 60, divided by the extra minutes, rounded up. Halve the extra sleep and the catch-up takes twice as long.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
