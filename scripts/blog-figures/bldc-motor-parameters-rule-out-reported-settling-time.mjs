// Figures for src/blog/discoveries/bldc-motor-parameters-rule-out-reported-settling-time.md, made with the
// maths of the Transform visualiser (src/lib/sci/transform-visualiser.ts: polyRoots, laplaceInverse,
// laplaceFormula, rationalAt) applied to the second-order motor transfer function the paper's own
// parameter table defines.
// Run: node scripts/blog-figures/bldc-motor-parameters-rule-out-reported-settling-time.mjs
import fs from 'node:fs';
import { polyRoots, laplaceInverse, laplaceFormula, rationalAt } from '../../src/lib/sci/transform-visualiser.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/bldc-motor-parameters-rule-out-reported-settling-time.md', import.meta.url);

// ---- Inputs, all from the paper's Table 1: Muralidharan, Balasubramaniyam, Prethesh Kumar and Aswin (2023),
// E3S Web of Conferences 387, 01001, doi:10.1051/e3sconf/202338701001 (CC BY 4.0).
const Kt = 0.06675;   // torque constant
const Jm = 0.142e-3;  // moment of inertia
const Bf = 0.04;      // friction coefficient
const Lm = 0.389e-3;  // inductance
const Rm = 0.323;     // resistance
const KB_PRINTED = 48;             // the table's back-emf entry, unit not stated
const RPM = 3000;                  // the table's speed entry
const RAD_PER_KRPM = (1000 * 2 * Math.PI) / 60;  // 104.7198: rad/s per 1000 rpm

// The standard separately-excited / BLDC speed transfer function: omega(s)/V(s) = Kt / ((Ls+R)(Js+B) + Kt Kb).
const denOf = (KtKb) => [Lm * Jm, Lm * Bf + Rm * Jm, Rm * Bf + KtKb];   // highest power first
const A2 = Lm * Jm, A1 = Lm * Bf + Rm * Jm, A0min = Rm * Bf;
console.log('a2 = L J =', A2.toExponential(6), ' a1 = L B + R J =', A1.toExponential(6), ' a0 >= R B =', A0min.toFixed(6));
console.log('complex-pole decay rate a1/(2 a2) =', (A1 / (2 * A2)).toFixed(3), 's^-1  (independent of Kt and Kb)');
console.log('real-pole floor a0/a1 >=', (A0min / A1).toFixed(3), 's^-1');
const RATE_FLOOR = Math.min(A1 / (2 * A2), A0min / A1);
console.log('slowest possible decay rate', RATE_FLOOR.toFixed(3), 's^-1 -> four time constants =', (1000 * 4 / RATE_FLOOR).toFixed(2), 'ms');
console.log('paper prints 9.9942 s, a factor of', (9.9942 / (4 / RATE_FLOOR)).toFixed(1));
// Poles are real only while a0 <= a1^2/(4 a2).
console.log('poles are real only while Kt Kb <=', (A1 * A1 / (4 * A2) - A0min).toFixed(6));

// Three readings of the table's "Kb = 48".
const READINGS = [
  { name: 'SI: 48 V·s/rad', kb: KB_PRINTED },
  { name: '48 V per 1000 rpm', kb: KB_PRINTED / RAD_PER_KRPM },
  { name: 'Kb = Kt', kb: Kt },
];
const metrics = (kb) => {
  const den = denOf(Kt * kb), [a2, a1, a0] = den;
  const wn = Math.sqrt(a0 / a2), z = a1 / (2 * Math.sqrt(a2 * a0));
  const over = z < 1 ? Math.exp((-Math.PI * z) / Math.sqrt(1 - z * z)) : 0;
  const pr = polyRoots(den);
  const stepFinal = Kt / a0;
  // step response = inverse Laplace of G(s)/s
  const inv = laplaceInverse([Kt], [...den, 0]);
  return { den, wn, z, over, poles: pr, gain: stepFinal, inv, rate: Math.min(...pr.map((p) => Math.abs(p[0]))) };
};
for (const r of READINGS) {
  const m = metrics(r.kb);
  console.log(`${r.name.padEnd(20)} Kb=${r.kb.toFixed(5)}  wn=${m.wn.toFixed(2)} rad/s  zeta=${m.z.toFixed(5)}  overshoot=${(100 * m.over).toFixed(3)} %  gain=${m.gain.toFixed(4)} rad/s per V  decay=${m.rate.toFixed(2)} /s  4/decay=${(4000 / m.rate).toFixed(2)} ms`);
  console.log('   poles:', m.poles.map((p) => `${p[0].toFixed(2)}${p[1] >= 0 ? '+' : '-'}${Math.abs(p[1]).toFixed(2)}j`).join(', '), ' step response:', laplaceFormula(m.inv).slice(0, 110));
}
// Which Kb reproduces the printed 6.5394 % overshoot?
const zetaFor = (os) => { const l = Math.log(os); return -l / Math.sqrt(Math.PI * Math.PI + l * l); };
const Z_TARGET = zetaFor(0.065394);
const a0For = (z) => (A1 / (2 * z)) ** 2 / A2;
const KB_FROM_OVERSHOOT = (a0For(Z_TARGET) - A0min) / Kt;
console.log('printed overshoot 6.5394 % needs zeta =', Z_TARGET.toFixed(5), '-> Kt Kb =', (a0For(Z_TARGET) - A0min).toFixed(6), '-> Kb =', KB_FROM_OVERSHOOT.toFixed(5), 'V s/rad =', (KB_FROM_OVERSHOOT * RAD_PER_KRPM).toFixed(2), 'V per 1000 rpm');
// Speed ceiling from the printed R, B and Kt alone.
console.log('largest possible DC gain Kt/(R B) =', (Kt / A0min).toFixed(4), 'rad/s per V -> 3000 rpm needs at least', ((RPM * 2 * Math.PI / 60) / (Kt / A0min)).toFixed(2), 'V');
// Table 6 contradiction.
console.log('Table 6, PID with ZN: rise 0.8382 s against settling 0.1661 s, ratio', (0.8382 / 0.1661).toFixed(2));
const maxSettle = Math.max(...Array.from({ length: 2001 }, (_, i) => { const pr = polyRoots(denOf((i * 0.06) / 2000)); return 4 / Math.min(...pr.map((p) => Math.abs(p[0]))); }));
console.log('largest settling time over every Kt Kb:', (1000 * maxSettle).toFixed(3), 'ms, at Kt Kb = 0 (poles -B/J =', (Bf / Jm).toFixed(2), 'and -R/L =', (Rm / Lm).toFixed(2), ') -> paper is', (9.9942 / maxSettle).toFixed(0), 'times slower');

// ---- Figure 1: the step response the printed table implies, under the three readings of Kb.
const ts = Array.from({ length: 161 }, (_, i) => (i * 0.03) / 160);
const norm = (m) => ts.map((t) => m.inv.at(t) / m.gain);
const M = READINGS.map((r) => ({ ...r, m: metrics(r.kb) }));
const fig1 = chart({
  title: 'The speed step response the parameter table implies',
  desc: 'Three readings of the back-emf entry. All three settle within about thirty milliseconds, nowhere near the ten seconds the paper reports for the uncontrolled motor.',
  xLabel: 'Time (milliseconds)', yLabel: 'Speed ÷ final speed',
  xDomain: [0, 30], yDomain: [0, 1.95], width: 560, height: 300,
  hlines: [{ y: 1, text: 'final value' }],
  series: M.map((r) => ({ name: r.name.replace('V·s/rad', 'V·s/rad').replace('48 V per 1000 rpm', '48 V/krpm').replace('SI: ', ''), x: ts.map((t) => 1000 * t), y: norm(r.m) })),
});

// ---- Figure 2: implied settling time against the one unknown in the table, Kt*Kb.
const ks = Array.from({ length: 201 }, (_, i) => (i * 0.06) / 200);
const settleMs = ks.map((k) => { const pr = polyRoots(denOf(k)); return 4000 / Math.min(...pr.map((p) => Math.abs(p[0]))); });
const fig2 = chart({
  title: 'Settling time allowed by the printed R, L, J and B',
  desc: 'The four-time-constant settling time of the motor against the only quantity the table leaves open, the product of the torque and back-emf constants. It never exceeds twenty milliseconds.',
  xLabel: 'Kt · Kb (V·s·N·m / rad / A)', yLabel: 'Four time constants (ms)',
  xDomain: [0, 0.06], yDomain: [0, 16.5], width: 560, height: 300,
  hlines: [{ y: Math.max(...settleMs), text: `largest possible ${Math.max(...settleMs).toFixed(1)} ms` }],
  vlines: [{ x: Kt * KB_FROM_OVERSHOOT, text: 'from the printed overshoot', left: true, dy: 30 }],
  series: [{ name: 'settling time', x: ks, y: settleMs }],
});

// ---- Figure 3: overshoot against the back-emf constant read in volts per 1000 rpm.
const kbs = Array.from({ length: 241 }, (_, i) => (i * 120) / 240);
const overFor = (kbSI) => { const m = metrics(kbSI); return 100 * m.over; };
const fig3 = chart({
  title: 'Overshoot against the back-emf constant',
  desc: 'Peak overshoot of the uncontrolled step response against the back-emf constant in volts per thousand rpm. The paper’s printed 6.54 per cent is reached at about 42 volts per thousand rpm, close to the 48 in its table read in those units.',
  xLabel: 'Back-emf constant (V per 1000 rpm)', yLabel: 'Peak overshoot (%)',
  xDomain: [5, 120], yDomain: [0, 30], width: 560, height: 300,
  hlines: [{ y: 6.5394, text: 'paper: 6.5394 %' }],
  vlines: [{ x: KB_FROM_OVERSHOOT * RAD_PER_KRPM, text: '42.1', left: true, dy: 44 }, { x: KB_PRINTED, text: 'table: 48', dy: 44 }],
  series: [{ name: 'overshoot', x: kbs, y: kbs.map((k) => overFor(k / RAD_PER_KRPM)) }],
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'step', figure(fig1, `Figure 1. The uncontrolled speed step response of the motor the paper's own Table 1 describes, built by inverse Laplace transform with the Transform visualiser's maths, under three readings of the table's back-emf entry. Each curve is divided by its own final speed. The slowest of the three is within 2 % of its final value by 15 ms. The paper reports a settling time of 9.9942 s for this same uncontrolled motor.`));
md = inject(md, 'ceiling', figure(fig2, `Figure 2. Four time constants of the motor's slowest pole, against the product of the torque and back-emf constants — the only quantity the parameter table leaves ambiguous. The resistance, inductance, inertia and friction alone cap it at 19.0 ms by a one-line bound, and the largest value actually attained is 14.2 ms, at Kt·Kb = 0. The marked value is the one the paper's own printed overshoot implies.`));
md = inject(md, 'overshoot', figure(fig3, `Figure 3. Peak overshoot of the uncontrolled step response against the back-emf constant expressed in volts per thousand rpm, from the tool's pole locations. The paper's printed 6.5394 % is met at 42.1 V per 1000 rpm. Read as 48 V per 1000 rpm the table gives 8.0 %; read as 48 V·s/rad it gives 79.5 %, far off the top of this chart.`));
fs.writeFileSync(ART, md);
console.log('figure sizes (bytes):', fig1.length, fig2.length, fig3.length);
