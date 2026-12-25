// Figures for src/blog/discoveries/ev-ac-charging-losses-kia-e-niro-vw-e-up-single-vs-three-phase.md, made with the maths of the
// EV charging calculator (#T1267, src/lib/everyday/ev-charging-calculator.ts: ev()).
// Run: node scripts/blog-figures/ev-ac-charging-losses-kia-e-niro-vw-e-up-single-vs-three-phase.mjs   (rewrites the charts inside the article)
import fs from 'node:fs';
import { ev, fmtTime } from '../../src/lib/everyday/ev-charging-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/ev-ac-charging-losses-kia-e-niro-vw-e-up-single-vs-three-phase.md', import.meta.url);

// Inputs from the paper: Reick B. et al. (2021), Vehicles 3(4): 736-748, doi:10.3390/vehicles3040043 (CC BY 4.0).
// Kia e-Niro 64 kWh, VW e-Up! 32 kWh; charging efficiency 87.21 % (Kia, 16 A three-phase) and 83.75 % (VW);
// Kia: 79.58 % (10 A one phase), 80.32 % (16 A one phase), 86.98 % (10 A three phases), 87.21 % (16 A three phases).
// Consumption with / without charging losses: Kia 19.34 / 16.9, VW 18.4 / 15.36 kWh per 100 km; ranges 379.4 and 208.3 km.
// Kia per WLTP-style section (kWh/100 km, grid side): 16 A 3-ph 13.54, 13.41, 16.41, 27.55; 10 A 3-ph 13.58, 13.44, 16.46, 27.63;
// 10 A 1-ph 14.84, 14.69, 17.99, 30.19; medium section without losses 11.69. Grid factor 0.471 kg CO2 per kWh.
// Table 11 (t CO2 per 100,000 km, 16 A 3-ph): 6.38, 6.31, 7.73, 12.98; extra for 10 A 1-ph: 0.6, 0.61, 0.74, 1.24.
const EFF = { p1a10: 79.58, p1a16: 80.32, p3a10: 86.98, p3a16: 87.21 };
const KW = { p1a10: 2.3, p1a16: 3.68, p3a10: 6.9, p3a16: 11 }; // 3.68 kW = 230 V x 16 A: OUR calculation, not printed
const SECT = ['Low', 'Medium', 'High', 'Extra high'];
const PAPER = { p3a16: [13.54, 13.41, 16.41, 27.55], p3a10: [13.58, 13.44, 16.46, 27.63], p1a10: [14.84, 14.69, 17.99, 30.19] };
const T11 = [6.38, 6.31, 7.73, 12.98], T11x = [0.6, 0.61, 0.74, 1.24];
// grid kWh per 100 km from the tool: evHome100 with a price of 1 per kWh
const grid100 = (eff, effPct) => ev({ battery: 64, start: 0, target: 100, kw: 11, loss: 100 - effPct, taper: false, home: 1, pub: 1, eff, petrolPrice: 0, lPer100: 0 }).evHome100;
const r2 = (v) => +v.toFixed(2);
// Battery-side use per section, recovered from the 16 A three-phase row (the paper prints only the medium one, 11.69)
const batt = PAPER.p3a16.map((g) => g * EFF.p3a16 / 100);
const pred = Object.fromEntries(Object.keys(PAPER).map((k) => [k, batt.map((b) => r2(grid100(b, EFF[k])))]));
const diffs = Object.keys(PAPER).flatMap((k) => PAPER[k].map((p, i) => r2(pred[k][i] - p)));
const co2 = batt.map((b) => r2(grid100(b, EFF.p3a16) * 1000 * 0.471 / 1000));
const co2x = batt.map((b) => r2((grid100(b, EFF.p1a10) - grid100(b, EFF.p3a16)) * 0.471));
const car = (bat, effBatt, effPct, paperGrid) => {
  const r = ev({ battery: bat, start: 0, target: 100, kw: 11, loss: 100 - effPct, taper: false, home: 1, pub: 1, eff: effBatt, petrolPrice: 0, lPer100: 0 });
  return { grid100: +r.evHome100.toFixed(3), range: +r.rangeKm.toFixed(1), impliedLossPct: +(100 * (1 - effBatt / paperGrid)).toFixed(2) };
};
const times = Object.keys(KW).map((k) => { const r = ev({ battery: 64, start: 10, target: 80, kw: KW[k], loss: 100 - EFF[k], taper: false, home: 0.3, pub: 0.3, eff: 16.9, petrolPrice: 0, lPer100: 0 }); return { k, kw: KW[k], loss: r2(100 - EFF[k]), grid: +r.grid.toFixed(2), hours: +r.hours.toFixed(3), time: fmtTime(r.hours) }; });
const res = {
  kia: car(64, 16.9, EFF.p3a16, 19.34), vw: car(32, 15.36, 83.75, 18.4),
  medium: { p3a16: r2(grid100(11.69, EFF.p3a16)), p3a10: r2(grid100(11.69, EFF.p3a10)), p1a10: r2(grid100(11.69, EFF.p1a10)) },
  batt: batt.map((b) => +b.toFixed(3)), pred, maxAbsDiff: Math.max(...diffs.map(Math.abs)), co2, co2x,
  example: +(3.93 / 4.52 * 100).toFixed(2), spread: r2(EFF.p3a16 - EFF.p1a10), times,
};
console.log(JSON.stringify(res, null, 1));

const xs = [1, 2, 3, 4];
const fig1 = chart({
  title: 'Kia e-Niro: grid energy per 100 km by charging mode', xLabel: 'Driving section (1 low, 2 medium, 3 high, 4 extra high)', yLabel: 'kWh per 100 km (grid)',
  series: [
    { name: '10 A one phase (tool)', kind: 'line', x: xs, y: pred.p1a10 },
    { name: '16 A three phases (tool)', kind: 'line', x: xs, y: pred.p3a16 },
    { name: 'Paper', kind: 'dots', x: [...xs, ...xs], y: [...PAPER.p1a10, ...PAPER.p3a16], colour: 'var(--ink)', size: 3.5 },
  ],
  xDomain: [0.8, 4.2], yDomain: [10, 32], xTicks: [1, 2, 3, 4],
  desc: `Grid-side consumption of the Kia e-Niro in four driving sections. Lines: the EV charging calculator's maths, dividing one battery-side value per section by the charging efficiency (87.21 % three-phase, 79.58 % one-phase). Dots: the paper's printed values. The largest difference in 12 cells is ${res.maxAbsDiff.toFixed(2)} kWh per 100 km.`, height: 260,
});
const fig2 = chart({
  title: 'Kia e-Niro, 10 % to 80 %: hours at the wall socket', xLabel: 'Charging power at the wall (kW)', yLabel: 'Hours',
  series: [{ name: 'Tool', kind: 'line', x: times.map((t) => t.kw), y: times.map((t) => t.hours) }, { name: '', noLegend: true, kind: 'dots', x: times.map((t) => t.kw), y: times.map((t) => t.hours), size: 3.5, colour: 'var(--c-blog)' }],
  xDomain: [0, 12], yDomain: [0, 26],
  desc: `Charging time for 44.8 kWh into a 64 kWh battery from the EV charging calculator, using each mode's measured loss: ${times.map((t) => `${t.kw} kW ${t.time}`).join(', ')}.`, height: 240,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'sections', figure(fig1, 'Figure 1. The paper\'s grid-side consumption for the Kia e-Niro (dots) and the EV charging calculator\'s maths (lines): one battery-side value per driving section, divided by the charging efficiency of each mode. The middle mode, 10 A on three phases, is left out for clarity; it matches as closely. Recomputation from the paper\'s printed values.'));
  md = inject(md, 'times', figure(fig2, 'Figure 2. Our extension: how long a 10 % to 80 % charge of the Kia\'s 64 kWh battery takes at each of the four AC settings, with that setting\'s measured loss. Not measured in the paper.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
