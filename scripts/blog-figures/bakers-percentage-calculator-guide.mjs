// Figure for src/blog/guides/bakers-percentage-calculator.md, made with the Baker's percentage calculator's own maths
// (src/lib/everyday/bakers-percentage-calculator.ts: fromDough, fromFlour, totalPct, parseExtras).
// Run: node scripts/blog-figures/bakers-percentage-calculator-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { fromDough, fromFlour, totalPct, parseExtras } from '../../src/lib/everyday/bakers-percentage-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/bakers-percentage-calculator.md', import.meta.url);
const r1 = (v) => (v < 20 ? Math.round(v * 10) / 10 : Math.round(v)); // the page's own rounding: 0.1 g under 20 g, else whole grams

// Worked example: 2 loaves of 900 g, 75% water, 2% salt, no yeast, 25% starter at 100%, seeds 8%.
const F = { hydration: 75, salt: 2, yeast: 0, starter: 25, starterHyd: 100, extras: parseExtras('seeds 8') };
const x = fromDough(2 * 900, F);
console.log(JSON.stringify({ total: totalPct(F), flour: r1(x.flour), water: r1(x.water), salt: r1(x.salt), seeds: r1(x.extras[0].g), starter: r1(x.starter), sFlour: r1(x.starterFlour), sWater: r1(x.starterWater), mixFlour: r1(x.mixFlour), mixWater: r1(x.mixWater), dough: r1(x.dough) }));
// The same 25% starter added on top of a plain 75% dough without taking its flour and water off.
const plain = fromFlour(x.flour, { ...F, starter: 0 });
console.log(JSON.stringify({ onTopHyd: +(100 * (plain.water + x.starterWater) / (plain.flour + x.starterFlour)).toFixed(1), onTopDough: r1(plain.dough + x.starter) }));

// Chart: real hydration of the finished dough, 1000 g at 70%, as the starter grows from 0 to 40% of the flour.
const pct = Array.from({ length: 41 }, (_, i) => i);
const hyd = (s, sh, onTop) => {
  const f = { hydration: 70, salt: 2, yeast: 0, starter: s, starterHyd: sh, extras: [] }, r = fromDough(1000, f);
  if (!onTop) return (100 * (r.mixWater + r.starterWater)) / (r.mixFlour + r.starterFlour);
  const p = fromFlour(r.flour, { ...f, starter: 0 });
  return (100 * (p.water + r.starterWater)) / (p.flour + r.starterFlour);
};
const svg = chart({
  title: 'Real hydration of a 70% dough as the starter grows', xLabel: 'Starter (% of total flour)', yLabel: 'Water as % of all flour',
  series: [
    { name: 'Starter folded in (the tool)', kind: 'line', x: pct, y: pct.map((s) => +hyd(s, 100, false).toFixed(2)) },
    { name: '100% starter added on top', kind: 'line', x: pct, y: pct.map((s) => +hyd(s, 100, true).toFixed(2)), dash: '5 4' },
    { name: '50% starter added on top', kind: 'line', x: pct, y: pct.map((s) => +hyd(s, 50, true).toFixed(2)), dash: '2 3' },
  ],
  xDomain: [0, 40], yDomain: [60, 80],
  desc: `Folded in, the dough stays at 70%. Added on top, a 40% liquid starter lifts it to ${hyd(40, 100, true).toFixed(1)}% and a stiff one drops it to ${hyd(40, 50, true).toFixed(1)}%.`, height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'starter', figure(svg, 'Water as a percent of all the flour in a 70% dough, when the starter\'s own flour and water are taken off the mix (solid) and when the starter is simply added to an unchanged dough (dashed, for a 100% and a 50% hydration starter). Worked out with the tool\'s own fromDough() and fromFlour().'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
