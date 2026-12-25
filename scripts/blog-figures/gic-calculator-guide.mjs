// Figure for src/blog/guides/gic-calculator.md, from src/lib/everyday/gic-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/gic-calculator-guide.mjs
import fs from 'node:fs';
import { gic } from '../../src/lib/everyday/gic-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/gic-calculator.md', import.meta.url);
const Y = [1, 2, 3, 4, 5];
const s = (mode) => Y.map((years) => gic({ principal: 10000, ratePct: 4.5, years, mode }).interest);
const ys = { simple: s('simple'), annual: s('annual'), daily: s('daily') };
console.log(JSON.stringify(ys));
const fig = chart({
  title: 'Interest on 10,000 at 4.5%', xLabel: 'Term (years)', yLabel: 'Interest earned',
  series: [{ name: 'Simple, paid at maturity', kind: 'line', x: Y, y: ys.simple }, { name: 'Compounded yearly', kind: 'line', x: Y, y: ys.annual }, { name: 'Compounded daily', kind: 'line', x: Y, y: ys.daily }],
  xDomain: [1, 5], yDomain: [0, 2800], xTicks: Y, height: 280,
  desc: `After 5 years, simple interest gives ${ys.simple[4]}, yearly compounding ${ys.annual[4]} and daily compounding ${ys.daily[4]}.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'terms', figure(fig, 'From gic() in the GIC calculator: 10,000 at 4.5%. After 3 years yearly compounding gives 1,411.66 against 1,350.00 for simple interest. The gap widens with every extra year.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
