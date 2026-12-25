// Figure for src/blog/guides/ev-charging-calculator.md, made with the calculator's own code
// (src/lib/everyday/ev-charging-calculator.ts: ev, fmtTime, the 80% slowdown rule of thumb).
// Run: node --experimental-transform-types scripts/blog-figures/ev-charging-calculator-guide.mjs
import fs from 'node:fs';
import { ev, fmtTime } from '../../src/lib/everyday/ev-charging-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/ev-charging-calculator.md', import.meta.url);
const base = { battery: 75, start: 10, target: 90, kw: 50, loss: 10, taper: true, home: 0.12, pub: 0.55, eff: 18, petrolPrice: 1.6, lPer100: 7.5 };
const a = ev(base), b = ev({ ...base, taper: false }), c = ev({ ...base, target: 80 }), h = ev({ ...base, kw: 7.4, taper: false });
const s = ev({ ...base, start: 50, target: 60, kw: 1.4, taper: false });
console.log({ added: a.added, grid: a.grid.toFixed(2), km: a.rangeKm.toFixed(0), noTaper: fmtTime(b.hours), taper: fmtTime(a.hours), to80: fmtTime(c.hours), home74: fmtTime(h.hours), pub: a.pubCost.toFixed(2), home: a.homeCost.toFixed(2), evHome100: a.evHome100.toFixed(2), evPub100: a.evPub100.toFixed(2), petrol100: a.petrol100.toFixed(2), socket: fmtTime(s.hours), socketKm: s.rangeKm.toFixed(0) });
const targets = Array.from({ length: 81 }, (_, i) => 20 + i);
const mins = (o) => targets.map((t) => +(ev({ ...base, ...o, target: t }).hours * 60).toFixed(1));
const tap = mins({}), flat = mins({ taper: false });
const svg = chart({
  title: '75 kWh car on a 50 kW charger, from 10%', xLabel: 'Charge to (%)', yLabel: 'Minutes',
  series: [{ name: 'With the slowdown above 80%', kind: 'line', x: targets, y: tap }, { name: 'Steady 50 kW', kind: 'line', x: targets, y: flat, dash: '6 4' }],
  xDomain: [20, 100], yDomain: [0, 140], height: 260, vlines: [{ x: 80, text: '80%', left: true }],
  desc: `Charging from 10%, the tool's rule of thumb gives ${tap[60]} minutes to 80%, ${tap[70]} to 90% and ${tap[80]} to 100%, against ${flat[80]} minutes to 100% at a steady 50 kW.`,
});
console.log(tap[60], tap[70], tap[80], flat[80]);
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'taper', figure(svg, 'Minutes to charge a 75 kWh battery from 10% to each target on a 50 kW charger with 10% losses, with and without the tool\'s labelled slowdown (each kWh above 80% takes three times as long). Worked out with the calculator\'s ev() function; a rule of thumb, not a real car\'s curve.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
