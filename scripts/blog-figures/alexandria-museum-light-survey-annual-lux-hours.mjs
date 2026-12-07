// Figures for src/blog/discoveries/alexandria-museum-light-survey-annual-lux-hours.md, made with the maths of the
// Light exposure tool (src/lib/sci/lightbudget.ts) and the Heritage climate checker (src/lib/sci/heritageclimate.ts).
// Run: node scripts/blog-figures/alexandria-museum-light-survey-annual-lux-hours.mjs
import fs from 'node:fs';
import * as L from '../../src/lib/sci/lightbudget.ts';
import { dewPoint, relRate } from '../../src/lib/sci/heritageclimate.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/alexandria-museum-light-survey-annual-lux-hours.md', import.meta.url);

// From the running text of Elnaggar, Said, Krasevec, Said, Grau-Bove and Moubarak (2024), Heritage Science 12: 59,
// doi:10.1186/s40494-024-01170-z (CC BY 4.0).
const HOURS = 6;            // the museum's stated opening hours, 9 am to 3 pm
const DAYS = 365;           // OUR assumption: open every day
const GROUND = 130;         // average measured illuminance on ground-floor objects (lux)
const PAINTINGS = [450, 650]; // maximum measured on first-floor paintings (lux)
const CAP = 150;            // the conservation benchmark the paper quotes (lux)
const COMFORT = 300;        // the human-comfort level the paper quotes (lux)
const T = [16.41, 28.76];   // measured indoor temperature range (degrees C)
const RH = [45.9, 83.78];   // measured indoor relative humidity range (%)
// OUR illustrative yearly budgets, for the three broad classes of light sensitivity. The tool recommends none.
const BUDGETS = [50000, 150000, 600000];

const year = (lux) => L.luxHours(lux, HOURS, DAYS);
const lx = Array.from({ length: 141 }, (_, i) => i * 5);

const fig1 = chart({
  title: 'A year of light at the museum’s own opening hours',
  xLabel: 'Light level at the object (lux)', yLabel: 'Exposure in one year (thousand lux-hours)',
  series: [{ name: '', noLegend: true, kind: 'line', x: lx, y: lx.map((v) => year(v) / 1000) }],
  xDomain: [0, 700], yDomain: [0, 1600],
  hlines: BUDGETS.map((b) => ({ y: b / 1000, text: b.toLocaleString('en-GB') + ' lux-hours a year' })),
  vlines: [{ x: GROUND, text: '130 lux', dy: 0 }, { x: CAP, text: '150', dy: 16 }, { x: PAINTINGS[1], text: '650 lux', left: true }],
  desc: 'Annual exposure rises in a straight line with the light level. At 130 lux it is 285 thousand lux-hours a year, at 650 lux 1.42 million, against three illustrative budgets of 50, 150 and 600 thousand.',
  height: 290,
});

const fig2 = chart({
  title: 'Days a year an object can be shown, for three budgets',
  xLabel: 'Light level at the object (lux)', yLabel: 'Days a year at 6 hours a day',
  series: BUDGETS.map((b) => ({ name: b.toLocaleString('en-GB') + ' lux-hours', kind: 'line', x: lx.slice(4), y: lx.slice(4).map((v) => Math.min(400, L.allowedDays(b, v, HOURS))) })),
  xDomain: [20, 700], yDomain: [0, 400],
  hlines: [{ y: 365, text: 'open all year' }],
  vlines: [{ x: GROUND, text: '130 lux' }, { x: PAINTINGS[1], text: '650 lux', left: true }],
  desc: 'With a 50 thousand lux-hour budget, 130 lux allows 64 days a year and 650 lux allows 12.8. Only a 600 thousand budget lets 130 lux run all year.',
  height: 290,
});

const o = { ea: 100, tRef: 20, rhRef: 50, rhExp: 1 };
const tt = Array.from({ length: 121 }, (_, i) => 14 + i * 0.15);
const fig3 = chart({
  title: 'Relative rate of chemical decay across the measured range',
  xLabel: 'Temperature (°C)', yLabel: 'Decay rate relative to 20 °C and 50 % RH',
  series: [
    { name: '46 % RH', kind: 'line', x: tt, y: tt.map((t) => relRate(t, RH[0], o)) },
    { name: '65 % RH', kind: 'line', x: tt, y: tt.map((t) => relRate(t, 65, o)) },
    { name: '84 % RH', kind: 'line', x: tt, y: tt.map((t) => relRate(t, RH[1], o)) },
  ],
  xDomain: [14, 32], yDomain: [0, 6.5],
  vlines: [{ x: T[0], text: '16.4 °C' }, { x: T[1], text: '28.8 °C', left: true }],
  hlines: [{ y: 1, text: 'the reference' }],
  desc: 'The decay rate at the mildest measured corner is 0.55 and at the harshest 5.51, a tenfold swing, of which temperature contributes 5.5 and humidity 1.8.',
  height: 300,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'year', figure(fig1, 'Figure 1. Annual light exposure against the light level at the object, for the museum’s stated 9 am to 3 pm day over a full year, worked out with the Light exposure tool’s maths. The dashed lines are three illustrative yearly budgets, not recommendations.'));
md = inject(md, 'days', figure(fig2, 'Figure 2. How many days a year an object can be shown at each light level, for the same three illustrative budgets, at 6 hours of lighting a day.'));
md = inject(md, 'decay', figure(fig3, 'Figure 3. The Heritage climate checker’s relative decay rate (Arrhenius in temperature, linear in relative humidity) over the temperature and humidity the paper measured, with its default 100 kJ/mol, 20 °C and 50 % RH reference and humidity exponent 1.'));
fs.writeFileSync(ART, md);

for (const v of [GROUND, CAP, COMFORT, ...PAINTINGS]) console.log(v, 'lux ->', year(v).toLocaleString('en-GB'), 'lux-hours a year');
console.log('650 / 150 =', (PAINTINGS[1] / CAP).toFixed(2));
for (const b of BUDGETS) console.log('budget', b.toLocaleString('en-GB'), '-> days at 130:', L.allowedDays(b, GROUND, HOURS).toFixed(1), '| 150:', L.allowedDays(b, CAP, HOURS).toFixed(1), '| 450:', L.allowedDays(b, 450, HOURS).toFixed(1), '| 650:', L.allowedDays(b, PAINTINGS[1], HOURS).toFixed(1), '| steady lux all year:', L.allowedLux(b, HOURS, DAYS).toFixed(1));
console.log('same dose as the 150 lux cap, run at 300 lux:', L.allowedDays(year(CAP), COMFORT, HOURS).toFixed(1), 'days, or', (year(CAP) / (COMFORT * DAYS)).toFixed(2), 'hours a day');
for (const uv of [20, 75, 200]) console.log('UV', uv, 'uW/lm at 130 lux ->', L.uvIrradiance(GROUND, uv).toFixed(2), 'mW/m2 and', (L.uvDose(year(GROUND), uv) / 1000).toFixed(1), 'kJ/m2 a year');
const plan = L.plan([{ name: 'Ground-floor objects', lux: GROUND, hours: HOURS, days: 310 }, { name: 'First-floor paintings', lux: PAINTINGS[1], hours: HOURS, days: 310 }, { name: 'Photography session', lux: 1000, hours: 0.5, days: 3 }], 150000, 1);
console.log('plan total', plan.total.toLocaleString('en-GB'), 'of 150,000 =', plan.pct.toFixed(1), '%; rows:', plan.rows.map((r) => `${r.name} ${r.lxh.toLocaleString('en-GB')}`).join('; '));
console.log('RH range stated as about 38 %:', (RH[1] - RH[0]).toFixed(2));
console.log('dew point at the harsh corner', dewPoint(T[1], RH[1]).toFixed(2), 'C; at the mild corner', dewPoint(T[0], RH[0]).toFixed(2), 'C; spread', (dewPoint(T[1], RH[1]) - dewPoint(T[0], RH[0])).toFixed(2), 'K');
console.log('relative decay rate: harsh', relRate(T[1], RH[1], o).toFixed(3), 'mild', relRate(T[0], RH[0], o).toFixed(3), 'ratio', (relRate(T[1], RH[1], o) / relRate(T[0], RH[0], o)).toFixed(2));
console.log('  of which temperature', (relRate(T[1], 50, o) / relRate(T[0], 50, o)).toFixed(2), 'and humidity', (relRate(20, RH[1], o) / relRate(20, RH[0], o)).toFixed(3));
