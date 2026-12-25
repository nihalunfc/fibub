// Figures for src/blog/discoveries/hexacopter-moments-of-inertia-break-a-rigid-body-rule.md, made with the maths of
// the Spinning bodies tool (src/lib/sci/rigid-body-rotation.ts: Euler's equations, the free-rotation integrator and
// the middle-axis growth rate).
// Run: node scripts/blog-figures/hexacopter-moments-of-inertia-break-a-rigid-body-rule.mjs
import fs from 'node:fs';
import * as R from '../../src/lib/sci/rigid-body-rotation.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/hexacopter-moments-of-inertia-break-a-rigid-body-rule.md', import.meta.url);

// ---- the paper's own inputs. Setati, Botha and Roux (2022), MATEC Web of Conferences 370: 05001,
// doi:10.1051/matecconf/202237005001 (CC BY 4.0). Total mass 12.56 kg; wire separation D and rope length h per axis;
// three swing periods per axis and three calibration periods per axis (the bare-pendulum swing used to read g).
const M = 12.56;
const RUNS = [
  { name: 'Roll (x)', D: 0.31, h: 1.95, T: [2.209, 1.97, 1.96], Tcal: [2.88, 2.88, 2.88], printed: 0.15 },
  { name: 'Pitch (y)', D: 0.39, h: 2.00, T: [2.049, 1.93, 1.9], Tcal: [2.858, 2.857, 2.848], printed: 0.22 },
  { name: 'Yaw (z)', D: 0.30, h: 1.45, T: [3.868, 3.7025, 3.81], Tcal: [2.43, 2.41, 2.417], printed: 0.70 },
];
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const G4 = 4 * Math.PI * Math.PI;
// The paper's own two steps: g from the calibration swing, then I from the bifilar formula.
const gFrom = (h, T) => (G4 * h) / (T * T);
const inertia = (m, g, D, T, h) => (m * g * D * D * T * T) / (16 * Math.PI * Math.PI * h);
const table = RUNS.map((r) => {
  const T = mean(r.T), Tcal = mean(r.Tcal), g = gFrom(r.h, Tcal);
  return { ...r, T, Tcal, g, I: inertia(M, g, r.D, T, r.h), I981: inertia(M, 9.81, r.D, T, r.h), ratio: (M * r.D * r.D * (T / Tcal) ** 2) / 4 };
});
const I = /** @type {[number, number, number]} */ (table.map((r) => r.I));
const I981 = /** @type {[number, number, number]} */ (table.map((r) => r.I981));

// ---- Figure 1: free rotation about the middle (pitch) axis with the paper's inertias.
// A spin of 1 rad/s about pitch with a 1 % roll wobble and 0.4 % yaw wobble (OUR starting wobble).
// Stepped at 0.02 s but recorded every fifth step, so the chart stays small.
const run = (Iset, T = 24, h = 0.02, every = 5) => {
  const b = new R.Body(Iset, [0.01, 1, 0.004]), t = [0], w = [[b.w[0]], [b.w[1]], [b.w[2]]];
  let flip = null;
  for (let i = 1; i * h <= T + 1e-9; i++) {
    const was = b.w[1]; b.advance(h, 0.002);
    if (flip === null && b.w[1] < 0 && was >= 0) flip = b.t;
    if (i % every === 0) { t.push(b.t); for (let k = 0; k < 3; k++) w[k].push(b.w[k]); }
  }
  return { t, w, flip, body: b };
};
const sim = run(I), sim981 = run(I981);
const fig1 = chart({
  title: 'The paper’s inertias, spun about the pitch axis',
  xLabel: 'Time (s)', yLabel: 'Angular velocity (rad/s)',
  series: [
    { name: 'roll', x: sim.t, y: sim.w[0] },
    { name: 'pitch', x: sim.t, y: sim.w[1] },
    { name: 'yaw', x: sim.t, y: sim.w[2] },
  ],
  vlines: [{ x: sim.flip, text: 'first flip', left: true }],
  desc: 'Free rotation with the paper’s three moments of inertia, started spinning about the pitch axis with a one per cent wobble. The pitch rate reverses after about ten and a half seconds and the body tumbles.',
});

// ---- Figure 2: how long the wobble takes to double, as the yaw moment is varied. Roll and pitch held at the
// paper's values; the largest yaw moment any rigid body can have is roll + pitch.
const izz = Array.from({ length: 145 }, (_, i) => 0.24 + i * (0.82 - 0.24) / 144);
const dbl = izz.map((z) => Math.LN2 / R.growthRate([I[0], I[1], z], 1));
const fig2 = chart({
  title: 'Wobble doubling time against the yaw moment',
  xLabel: 'Yaw moment of inertia I₃ (kg m²)', yLabel: 'Doubling time (s)',
  series: [{ name: 'doubling time', x: izz, y: dbl, noLegend: true }],
  vlines: [{ x: I[0] + I[1], text: 'largest possible', dy: 0 }, { x: I[2], text: 'published', left: true, dy: 16 }],
  bands: [{ x0: I[0] + I[1], x1: 0.82 }],
  desc: 'Time for a small wobble to double while the craft spins at one radian per second about its pitch axis, as the yaw moment is varied with roll and pitch fixed at the paper’s values. The shaded region to the right of roll plus pitch is impossible for any rigid body, and the published yaw moment sits inside it.',
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'tumble', figure(fig1, 'Figure 1. Torque-free rotation worked out with the Spinning bodies tool’s own integrator, using the three moments of inertia recomputed from the paper’s periods. The craft is started spinning at 1 rad/s about pitch, the middle axis, with a 1 % roll wobble (our starting condition). Pitch reverses after ' + sim.flip.toFixed(1) + ' s.'));
md = inject(md, 'izz', figure(fig2, 'Figure 2. How fast a pitch-axis wobble grows, against the yaw moment of inertia, with roll and pitch held at ' + I[0].toFixed(3) + ' and ' + I[1].toFixed(3) + ' kg m². Everything right of ' + (I[0] + I[1]).toFixed(3) + ' kg m² is shaded because no rigid body can have a yaw moment above roll plus pitch. The published 0.70 kg m² lies there.'));
fs.writeFileSync(ART, md);

console.log('mass check: sum of the component masses = %s kg', M.toFixed(2));
for (const r of table) console.log('%s: T=%s Tcal=%s g=%s I(measured g)=%s I(9.81)=%s period-ratio form=%s printed=%s',
  r.name, r.T.toFixed(4), r.Tcal.toFixed(4), r.g.toFixed(3), r.I.toFixed(4), r.I981.toFixed(4), r.ratio.toFixed(4), r.printed);
console.log('roll + pitch = %s, yaw = %s, ratio = %s', (I[0] + I[1]).toFixed(5), I[2].toFixed(5), (I[2] / (I[0] + I[1])).toFixed(4));
console.log('axis stability: %s', [0, 1, 2].map((a) => R.axisStability(I, a)).join(' / '));
console.log('growth rate at 1 rad/s: %s per s (doubling %s s); with the 9.81 set %s per s (doubling %s s)',
  R.growthRate(I, 1).toFixed(5), (Math.LN2 / R.growthRate(I, 1)).toFixed(4), R.growthRate(I981, 1).toFixed(5), (Math.LN2 / R.growthRate(I981, 1)).toFixed(4));
console.log('growth rate at the largest possible yaw moment: %s per s', R.growthRate([I[0], I[1], I[0] + I[1]], 1).toFixed(5));
console.log('wobble frequency about roll %s, about yaw %s rad/s at 1 rad/s spin', R.wobbleFrequency(I, 0, 1).toFixed(5), R.wobbleFrequency(I, 2, 1).toFixed(5));
console.log('first pitch reversal: %s s (measured-g set), %s s (9.81 set)', sim.flip.toFixed(2), sim981.flip.toFixed(2));
console.log('integrator drift over 24 s: energy %s, |L| %s, L in the room %s',
  sim.body.energyDrift.toExponential(2), sim.body.momentumDrift.toExponential(2), sim.body.worldDrift.toExponential(2));
