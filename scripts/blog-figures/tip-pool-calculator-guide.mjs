// Chart for src/blog/guides/tip-pool-calculator.md, made with src/lib/everyday/tip-pool-calculator.ts (the tool's own maths).
// Run: node --experimental-transform-types scripts/blog-figures/tip-pool-calculator-guide.mjs
import fs from 'node:fs';
import { splitTips } from '../../src/lib/everyday/tip-pool-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/tip-pool-calculator.md', import.meta.url);
const P = [{ name: 'Ana', role: 'Server', hours: 30, points: 1 }, { name: 'Ben', role: 'Server', hours: 20, points: 1 }, { name: 'Cy', role: 'Bartender', hours: 25, points: 1.5 }, { name: 'Di', role: 'Busser', hours: 25, points: 0.5 }];
const RP = { Server: 50, Bartender: 30, Busser: 20 };
const run = (m) => splitTips(1000, P, m, 0, RP).shares.map((s) => s.cents / 100);
const by = { hours: run('hours'), points: run('points'), percent: run('percent') };
console.log(JSON.stringify(by));
const x = [1, 2, 3, 4];
const fig = chart({
  title: 'Who gets what from a 1,000 pool', xLabel: 'Ana, Ben, Cy (bartender), Di (busser)', yLabel: 'Share of the pool', xDomain: [0.5, 4.5], yDomain: [0, 400],
  xTicks: x, xFmt: (t) => ['Ana', 'Ben', 'Cy', 'Di'][t - 1] ?? '',
  series: [{ name: 'By hours', kind: 'dots', size: 5, x, y: by.hours }, { name: 'By points', kind: 'dots', size: 5, x: x.map((v) => v + 0.12), y: by.points }, { name: 'By role percent', kind: 'dots', size: 5, x: x.map((v) => v - 0.12), y: by.percent }],
  desc: `The same 1,000 pool split three ways: by hours ${by.hours.join(', ')}; by points ${by.points.join(', ')}; by role percent ${by.percent.join(', ')}.`, height: 300,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'methods', figure(fig, 'Figure 1. One pool, four people, three rules, from the tool\'s own code. Hours treat Cy and Di alike; points and role percents pay Cy more and Di less. Each set adds up to exactly 1,000.'));
fs.writeFileSync(ART, md); console.log('chart', (fig.length / 1024).toFixed(1), 'KB');
