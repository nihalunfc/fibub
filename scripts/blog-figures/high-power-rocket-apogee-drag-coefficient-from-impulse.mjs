// Figures for src/blog/discoveries/high-power-rocket-apogee-drag-coefficient-from-impulse.md, made with the maths of
// the Model rocket simulator (src/lib/sci/eng-rocketsim.ts: thrust curve, falling mass, quadratic drag in
// standard-atmosphere air, RK4) and src/lib/sci/eng-atmos.ts behind it.
// Run: node scripts/blog-figures/high-power-rocket-apogee-drag-coefficient-from-impulse.mjs
import fs from 'node:fs';
import { simulate, totalImpulse, motorClass } from '../../src/lib/sci/eng-rocketsim.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/high-power-rocket-apogee-drag-coefficient-from-impulse.md', import.meta.url);

// From the paper: total impulse 1265 N.s over a 1.67 s burn, lift-off mass 7573 g, body diameter 99 mm.
export const I = 1265, TB = 1.67, MASS = 7.573, DIA = 0.099;
// OUR assumptions: 650 g of propellant (1265 N.s at a specific impulse near 200 s), a sea-level pad at 15 degrees C,
// a 3.66 m rail, and a thrust curve shaped as a short peak then a plateau. The peak height is set so that the
// simulated peak acceleration matches the 11 G the paper prints: that is the only curve shape information we have.
export const PROP = 0.65, PEAK = 1.0989;
export function curve(peak = PEAK) {
  const rel = [[0, 0], [0.06, peak], [0.85, 1], [1, 0]];
  const area = rel.slice(1).reduce((s, [x, y], i) => s + ((x - rel[i][0]) * (y + rel[i][1])) / 2, 0);
  const k = I / (area * TB);
  return { t: rel.map(([x]) => x * TB), F: rel.map(([, y]) => y * k) };
}
export const fly = (mass, cd, rod = 3.66, prop = PROP) => simulate({ mass, prop, d: DIA, cd, curve: curve(), rod, dt: 0.002 });
export const solveCd = (mass, apogee) => { let lo = 0.05, hi = 2.5; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (fly(mass, m).apogee.h > apogee) lo = m; else hi = m; } return (lo + hi) / 2; };

// The paper's twelve flights (Table 4).
export const FLIGHTS = [963, 934, 983, 982, 982, 936, 981, 1084, 1072, 1078, 1073, 1086];
export const SPEEDS = [149, 149, 151, 150, 153, 148, 150, 162, 161, 164, 151, 162];
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
export const EARLY = FLIGHTS.slice(0, 7), LATE = FLIGHTS.slice(7);
export const CD_EARLY = solveCd(MASS, mean(EARLY));      // flights 1-7, full mass
export const CD_LATE = solveCd(MASS - 0.3, mean(LATE));  // flights 8-12, drogue and its mass removed
export const CD_RATED = solveCd(MASS, 1000);             // the apogee the paper designed for

if (process.env.DUMP) {
  const r = fly(MASS, CD_RATED);
  console.log('motor', motorClass(I), totalImpulse(curve()).toFixed(1), 'N.s; average', (I / TB).toFixed(1), 'N; peak', r.peakF.toFixed(0), 'N');
  console.log('rated set Cd', CD_RATED.toFixed(3), '-> apogee', r.apogee.h.toFixed(0), 'm, t', r.apogee.t.toFixed(2), 's, top speed', r.maxV.toFixed(1), 'm/s, peak', (r.maxA / 9.80665).toFixed(2), 'g, Mach', r.maxMach.toFixed(3), 'off a 3.66 m rail', r.vRod.toFixed(1), 'm/s');
  const a = fly(MASS, CD_EARLY), b = fly(MASS - 0.3, CD_LATE), c = fly(MASS - 0.3, CD_EARLY);
  console.log('flights 1-7 mean', mean(EARLY).toFixed(1), 'Cd', CD_EARLY.toFixed(3), 'top speed', a.maxV.toFixed(1), 'vs measured', mean(SPEEDS.slice(0, 7)).toFixed(1));
  console.log('flights 8-12 mean', mean(LATE).toFixed(1), 'Cd', CD_LATE.toFixed(3), 'top speed', b.maxV.toFixed(1), 'vs measured', mean(SPEEDS.slice(7)).toFixed(1));
  console.log('same Cd, 300 g lighter ->', c.apogee.h.toFixed(0), 'm, so mass alone explains', (c.apogee.h - a.apogee.h).toFixed(0), 'm of the', (mean(LATE) - mean(EARLY)).toFixed(0), 'm rise');
  let lo = 5, hi = 25; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (fly(MASS, CD_RATED, m).vRod < 50) lo = m; else hi = m; }
  console.log('rail length needed for the printed 50 m/s off the rail:', ((lo + hi) / 2).toFixed(1), 'm');
}

// ---- Figure 1: height against time for the two flight groups -------------------------------------------------
const trace = (r) => {
  const x = [], y = [];
  const keep = Math.max(1, Math.round(r.samples.length / 180));   // about 180 points, so the SVG stays small
  r.samples.forEach((s, i) => { if (s.t > r.apogee.t + 0.1) return; if (i % keep && i !== r.samples.length - 1) return; x.push(+s.t.toFixed(2)); y.push(+s.h.toFixed(1)); });
  x.push(+r.apogee.t.toFixed(2)); y.push(+r.apogee.h.toFixed(1));
  return { x, y };
};
const tEarly = trace(fly(MASS, CD_EARLY)), tLate = trace(fly(MASS - 0.3, CD_LATE));
const fig1 = chart({
  title: 'The climb, with the drag fitted to each group of flights',
  xLabel: 'Time from ignition (s)', yLabel: 'Height above the pad (m)',
  series: [
    { name: `Flights 1-7, Cd ${CD_EARLY.toFixed(2)}`, kind: 'line', x: tEarly.x, y: tEarly.y },
    { name: `Flights 8-12, Cd ${CD_LATE.toFixed(2)}`, kind: 'line', x: tLate.x, y: tLate.y },
  ],
  xDomain: [0, 16], yDomain: [0, 1150],
  hlines: [{ y: mean(EARLY), text: `measured mean ${mean(EARLY).toFixed(0)} m` }, { y: mean(LATE), text: `measured mean ${mean(LATE).toFixed(0)} m` }],
  vlines: [{ x: TB, text: 'burnout' }],
  desc: 'Simulated height against time for the paper’s rocket, with the drag coefficient fitted to the mean measured apogee of flights 1 to 7 and of flights 8 to 12.',
  height: 290,
});

// ---- Figure 2: apogee against drag coefficient, with the measured flights marked ------------------------------
const cds = [], apF = [], apL = [];
for (let k = 0; k <= 70; k++) { const cd = 0.3 + (0.7 * k) / 70; cds.push(+cd.toFixed(4)); apF.push(Math.round(fly(MASS, cd).apogee.h)); apL.push(Math.round(fly(MASS - 0.3, cd).apogee.h)); }
const fig2 = chart({
  title: 'What the apogee says about the drag coefficient',
  xLabel: 'Drag coefficient Cd', yLabel: 'Apogee (m)',
  series: [
    { name: `${(MASS * 1000).toFixed(0)} g (flights 1-7)`, kind: 'line', x: cds, y: apF },
    { name: `${((MASS - 0.3) * 1000).toFixed(0)} g (flights 8-12)`, kind: 'line', x: cds, y: apL },
    { name: 'Measured flights', kind: 'dots', x: FLIGHTS.map((_, i) => (i < 7 ? solveCd(MASS, FLIGHTS[i]) : solveCd(MASS - 0.3, FLIGHTS[i]))), y: FLIGHTS, size: 3, colour: 'var(--ink)' },
  ],
  xDomain: [0.3, 1.0], yDomain: [700, 1400],
  hlines: [{ y: 1000, text: 'rated apogee 1000 m' }],
  desc: 'Simulated apogee against drag coefficient for the two lift-off masses, with each measured flight placed at the drag coefficient that would reproduce it.',
  height: 290,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'climb', figure(fig1, `The simulated climb from the paper's own four numbers, with the drag coefficient fitted to each group's mean measured apogee. Burnout comes at 1.67 s and 136 m, and the rocket coasts for another twelve seconds.`));
md = inject(md, 'cd', figure(fig2, `Apogee against drag coefficient. The twelve measured flights are placed at the drag coefficient that reproduces each one; the first seven cluster near Cd 0.62 and the last five near Cd 0.50, a gap that 300 g of mass cannot account for.`));
fs.writeFileSync(ART, md);
console.log('charts written');
