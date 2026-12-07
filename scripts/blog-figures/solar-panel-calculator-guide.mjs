// Figure for src/blog/guides/solar-panel-calculator.md, made with the Solar panel calculator's own maths
// (src/lib/everyday/solar-panel-calculator.ts: solar).
// Run: node --experimental-transform-types scripts/blog-figures/solar-panel-calculator-guide.mjs
import fs from 'node:fs';
import { solar } from '../../src/lib/everyday/solar-panel-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/solar-panel-calculator.md', import.meta.url);
const home = { useKwh: 3500, sunHours: 2.8, panelW: 430, panelM2: 1.95, roofM2: 15, lossPct: 14, costPerW: 1.8, price: 0.25 };
const a = solar(home), b = solar({ ...home, roofM2: 0 });
const f = (r) => ({ perKw: r.perKw.toFixed(1), needKw: r.needKw.toFixed(2), need: r.needPanels, panels: r.panels, kw: r.kw, kwh: r.yearKwh.toFixed(0), cover: r.cover.toFixed(0), area: r.area.toFixed(2), eff: r.eff.toFixed(1), cost: r.cost.toFixed(0), saving: r.saving.toFixed(0), payback: r.payback.toFixed(1) });
console.log(f(a), f(b));

// Share of the year's use covered as the usable roof grows: solar() fits whole panels and stops at the panels needed.
const R = Array.from({ length: 105 }, (_, i) => +(i * 0.25).toFixed(2)).filter((r) => r >= 1);
const cov = (roof, sun) => +solar({ ...home, sunHours: sun, roofM2: roof }).cover.toFixed(1);
const fig = chart({
  title: 'Share of 3,500 kWh a year the roof can cover', xLabel: 'Usable roof (m²)', yLabel: 'Use covered (%)',
  series: [
    { name: '2.8 sun hours (UK)', kind: 'step', x: R, y: R.map((r) => cov(r, 2.8)) },
    { name: '5.0 sun hours', kind: 'step', x: R, y: R.map((r) => cov(r, 5)), dash: '6 4' },
  ],
  xDomain: [0, 26], yDomain: [0, 125], hlines: [{ y: 100, text: '100% of use' }], vlines: [{ x: 15, text: '15 m²' }], height: 260,
  desc: `At 2.8 sun hours, 15 m² of roof fits 7 panels and covers ${cov(15, 2.8)}% of the use; the tool stops at 10 panels (${cov(25, 2.8)}%) from 19.5 m². At 5 sun hours it stops at 6 panels (${cov(25, 5)}%).`,
});
console.log([5, 10, 15, 19.5, 25].map((r) => [r, cov(r, 2.8), cov(r, 5)]));
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'roof', figure(fig, 'Share of the worked-example household\'s 3,500 kWh made in a year, from the calculator\'s solar(), for usable roofs of 1 to 26 m² (430 W panels of 1.95 m², 14% losses) at 2.8 and 5.0 peak sun hours. Each step is one more whole panel; the line goes flat once the tool has the panels it needs, which rounds up past 100%. Sun hours are examples; look up your own place.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
