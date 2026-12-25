// Figure for src/blog/guides/cost-per-wear.md, from costAt() in src/lib/everyday/cost-per-wear.ts.
// Run: node --experimental-transform-types scripts/blog-figures/cost-per-wear-guide.mjs
import fs from 'node:fs';
import { costAt, cpw, compare } from '../../src/lib/everyday/cost-per-wear.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/cost-per-wear.md', import.meta.url);
const N = []; for (let n = 5; n <= 200; n += 5) N.push(n);
const S = [['60 coat', { price: 60, resale: 0, care: 0 }], ['200 coat (30 resale, 40 care)', { price: 200, resale: 30, care: 40 }], ['400 coat (100 resale, 40 care)', { price: 400, resale: 100, care: 40 }]];
const series = S.map(([name, it]) => ({ name, kind: 'line', x: N, y: N.map((n) => +costAt(it, n).toFixed(3)) }));
const a = { name: 'a', price: 200, perMonth: 8, months: 24, resale: 30, care: 40 }, b = { name: 'b', price: 60, perMonth: 8, months: 6, resale: 0, care: 0 };
console.log(JSON.stringify(cpw(a)), JSON.stringify(cpw(b)), JSON.stringify(compare(a, b)), S.map(([, it]) => [costAt(it, 50), costAt(it, 100), costAt(it, 200)].map((v) => v.toFixed(2)).join('/')).join(' | '));
const fig = chart({
  title: 'Cost per wear falls as you wear it more', xLabel: 'Number of wears', yLabel: 'Cost per wear',
  series, xDomain: [5, 200], yDomain: [0, 12], xTicks: [5, 50, 100, 150, 200], yTicks: [0, 2, 4, 6, 8, 10, 12], height: 300,
  desc: 'Cost per wear for three coats from 5 to 200 wears: the cheap coat starts low but reaches 0.30 at 200 wears; the 200 and 400 coats reach 1.05 and 1.70.',
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'main', figure(fig, 'costAt() for three example coats: (price + care - resale) divided by the number of wears. The curves never reach zero, and most of the fall happens in the first 50 wears.'));
fs.writeFileSync(ART, md);
