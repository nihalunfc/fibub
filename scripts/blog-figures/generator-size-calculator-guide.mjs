// Figure for src/blog/guides/generator-size-calculator.md, from the tool's own maths (src/lib/everyday/generator-size-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/generator-size-calculator-guide.mjs
import fs from 'node:fs';
import { APPLIANCES, totals, need, nextSize } from '../../src/lib/everyday/generator-size-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/generator-size-calculator.md', import.meta.url);
const ids = ['lights', 'router', 'tv', 'fridge', 'sump'];
const X = [], run = [], peak = [], naive = [];
ids.forEach((id, i) => {
  const lines = ids.slice(0, i + 1).map((d) => APPLIANCES.find((a) => a.id === d));
  const t = totals(lines.map((a) => ({ qty: 1, run: a.run, start: a.start })));
  X.push(i + 1); run.push(t.run); peak.push(need(t)); naive.push(lines.reduce((s, a) => s + a.start, 0));
  console.log(i + 1, ids[i], t, need(t), nextSize(need(t)));
});
const fig = chart({
  title: 'Watts needed as appliances are added', xLabel: 'Appliances added (lights, router, TV, fridge, sump pump)', yLabel: 'Watts',
  series: [{ name: 'Running total', kind: 'line', x: X, y: run }, { name: 'Size to buy (peak or run/0.8)', kind: 'line', x: X, y: peak }, { name: 'Adding every starting watt', kind: 'line', x: X, y: naive, dash: '5 4' }],
  xDomain: [1, 5], yDomain: [0, 4000], xTicks: [1, 2, 3, 4, 5], xFmt: (t) => String(t), height: 280,
  desc: `With all five appliances the running total is ${run[4]} W, the size to buy is ${peak[4]} W and adding every starting watt would wrongly give ${naive[4]} W.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'adding', figure(fig, `The five appliances of the worked example added one by one, from the generator size calculator's totals() and need(). The solid lines show how the size to buy jumps when the sump pump joins, because only its surge (1,600 W extra) is added once. The dashed line adds every starting watt, which over-sizes the generator by about ${naive[4] - peak[4]} W. Appliance watts are typical examples.`));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
