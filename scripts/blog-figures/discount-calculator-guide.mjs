// Figure for src/blog/guides/discount-calculator.md, made with the calculator's own code (src/lib/money3/discount.ts).
// Run: node scripts/blog-figures/discount-calculator-guide.mjs   (rechecks the worked example and rewrites the chart)
import fs from 'node:fs';
import { stack, bxgy, withTax } from '../../src/lib/money3/discount.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/discount-calculator.md', import.meta.url);
const pctFirst = [{ kind: 'pct', value: 30 }, { kind: 'pct', value: 15 }, { kind: 'amt', value: 5 }];
const amtFirst = [{ kind: 'amt', value: 5 }, { kind: 'pct', value: 30 }, { kind: 'pct', value: 15 }];
console.log(JSON.stringify(stack(80, pctFirst)), JSON.stringify(stack(80, amtFirst)));
console.log(JSON.stringify(withTax(42.6, 8)), JSON.stringify(bxgy(12, 3, 1, 50)));

// The same three discounts on prices from 10 to 200: effective % off, in each order.
const P = Array.from({ length: 37 }, (_, i) => 20 + i * 5);
const a = P.map((p) => +stack(p, pctFirst).effective.toFixed(2)), b = P.map((p) => +stack(p, amtFirst).effective.toFixed(2));
console.log('pct first', a.join(','), '\namt first', b.join(','));
const fig = chart({
  title: '30 %, then 15 %, then 5 off: how much is that really?', xLabel: 'Starting price', yLabel: 'Total off (% of price)',
  series: [{ name: 'Percentages first, then 5 off', kind: 'line', x: P, y: a }, { name: '5 off first', kind: 'line', x: P, y: b, dash: '5 4' }],
  xDomain: [20, 200], yDomain: [38, 68], hlines: [{ y: 40.5 }, { y: 45, text: 'adding 30 + 15: 45 % (wrong)' }], height: 280,
  desc: `On a price of 80 the stack takes ${a[12]} % off with the percentages first and ${b[12]} % with the 5 off first; on 20 it is ${a[0]} % and ${b[0]} %; on 200 it is ${a[36]} % and ${b[36]} %.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'order', figure(fig, 'The worked example\'s three discounts on starting prices from 20 to 200, from stack() in the Discount calculator. The fixed 5 off matters most on cheap items and fades towards the lower dashed line, the 40.5 % that the two percentages give alone. Taking the 5 off first always leaves you paying a little more.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
