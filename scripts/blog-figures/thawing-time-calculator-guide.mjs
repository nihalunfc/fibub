// Figure for src/blog/guides/thawing-time-calculator.md, made with the Thawing time calculator's own code
// (src/lib/everyday/thawing-time-calculator.ts: fridgeHours, waterHours, TURKEY_FRIDGE, chart). Fridge and cold-water
// thawing times for a whole turkey of 4 to 24 lb, with the USDA chart's day ranges drawn as dots at each band's top weight.
// Run: node scripts/blog-figures/thawing-time-calculator-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { fridgeHours, waterHours, TURKEY_FRIDGE, chart as usda } from '../../src/lib/everyday/thawing-time-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/thawing-time-calculator.md', import.meta.url);
const lb = Array.from({ length: 41 }, (_, i) => 4 + i * 0.5);
const lo = lb.map((w) => +(fridgeHours(w, 'turkey').lo / 24).toFixed(3));
const hi = lb.map((w) => +(fridgeHours(w, 'turkey').hi / 24).toFixed(3));
const water = lb.map((w) => +(waterHours(w) / 24).toFixed(3));
// USDA chart: "1 to 3 days" etc. at the top weight of each band (12, 16, 20, 24 lb), read through the tool's own chart().
const bands = TURKEY_FRIDGE.map(([max]) => { const t = usda(TURKEY_FRIDGE, max); const [a, b] = t.match(/\d+/g).map(Number); return { max, a, b }; });
console.log(bands, { at13: fridgeHours(13.23, 'turkey'), w13: waterHours(13.23) });

const fig = chart({
  title: 'Thawing a whole turkey: fridge and cold water', xLabel: 'Weight (lb)', yLabel: 'Days',
  series: [
    { name: 'Fridge, 4 lb a day', kind: 'line', x: lb, y: hi },
    { name: 'Fridge, 5 lb a day', kind: 'line', x: lb, y: lo, dash: '5 4' },
    { name: 'Cold water', kind: 'line', x: lb, y: water, colour: 'var(--ink)' },
    { name: 'USDA chart, longest', kind: 'dots', x: bands.map((b) => b.max), y: bands.map((b) => b.b), size: 4, colour: 'var(--muted)' },
  ],
  xDomain: [4, 24], yDomain: [0, 7], xTicks: [4, 8, 12, 16, 20, 24],
  desc: 'Fridge thawing takes about a day for every 4 to 5 lb; cold water takes 30 minutes a pound, so even a 24 lb bird thaws in half a day.', height: 300,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'thaw', figure(fig, 'Figure 1. Thawing times from the calculator\'s own fridgeHours() and waterHours() for a whole turkey of 4 to 24 lb. Grey dots: the longest time in USDA\'s turkey chart for each band (up to 12, 16, 20 and 24 lb), as stored in the tool.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
