// Figure for src/blog/guides/salary-hike-calculator.md. The salary hike maths lives only inside
// src/tools/salary-hike-calculator/Tool.astro (function run()); the lines below are copied from it line for line.
// Run: node scripts/blog-figures/salary-hike-calculator-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/salary-hike-calculator.md', import.meta.url);
// Copied from Tool.astro run():
//   nw = old * (1 + pct / 100);
//   const real = ((1 + pct / 100) / (1 + inf / 100) - 1) * 100;
//   gp = (g / old - 1) * 100, fromNew = (g / nw - 1) * 100;
const newPay = (old, pct) => old * (1 + pct / 100);
const realRaise = (pct, inf) => ((1 + pct / 100) / (1 + inf / 100) - 1) * 100;
const need = (g, from) => (g / from - 1) * 100;

// Worked example (our own numbers): 45,000 a month, 7 % raise, 4.5 % inflation, aiming for 55,000 a month.
const old = 45000, pct = 7, inf = 4.5, goal = 55000, nw = newPay(old, pct);
console.log(JSON.stringify({ nw, perYear: [old * 12, nw * 12], gain: nw - old, real: +realRaise(pct, inf).toFixed(4), naive: pct - inf, keepUp: old * (1 + inf / 100), gp: +need(goal, old).toFixed(4), fromNew: +need(goal, nw).toFixed(4) }));
// Ten years of 7 % raises against 4.5 % inflation: buying power index.
let idx = 100; const yrs = [0], bp = [100]; for (let y = 1; y <= 10; y++) { idx *= 1 + realRaise(pct, inf) / 100; yrs.push(y); bp.push(+idx.toFixed(2)); }
console.log('buying power after 10 years', bp.at(-1));

const infl = Array.from({ length: 25 }, (_, i) => i * 0.5); // 0 to 12 %
const fig = chart({
  title: 'Real raise for three offers as inflation changes', xLabel: 'Inflation over the year (%)', yLabel: 'Real raise (%)',
  series: [3, 7, 10].map((p) => ({ name: `${p} % raise`, kind: 'line', x: infl, y: infl.map((i) => +realRaise(p, i).toFixed(3)) })),
  xDomain: [0, 12], yDomain: [-10, 10], hlines: [{ y: 0, text: 'pay keeps up' }], height: 280,
  desc: 'A 3 percent raise turns into a real cut once inflation passes 3 percent; a 7 percent raise does so past 7 percent and a 10 percent raise past 10 percent. Each line falls a little less than one point per point of inflation.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'real', figure(fig, 'Real raise = (1 + raise) / (1 + inflation) - 1, the formula copied from the salary hike calculator, for raises of 3, 7 and 10 percent. Each line crosses zero where inflation equals the raise.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
