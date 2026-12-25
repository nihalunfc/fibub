// Figures for src/blog/discoveries/methane-converted-diesel-torque-power-speed-consistency-check.md, made with the
// maths of the Engineering unit converter (src/lib/sci/eng-units.ts: the expression parser and the unit table).
// Every plotted value is produced by typing an expression into the same `convert` the tool runs.
// Run: node scripts/blog-figures/methane-converted-diesel-torque-power-speed-consistency-check.mjs
import fs from 'node:fs';
import { convert } from '../../src/lib/sci/eng-units.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/methane-converted-diesel-torque-power-speed-consistency-check.md', import.meta.url);
const v = (e) => convert(e).value;

// Inputs: Hoang and Manh (2026), ETASR 16(3): 36032-36036, doi:10.48084/etasr.18795 (CC BY 4.0), text and Table I.
const BORE = 100, STROKE = 115, DISP = 0.903; // mm, mm, L
const ENG = [
  { name: 'Baseline diesel', tq: 49.6, nTq: 1200, pw: 11.7, nPw: 2000, colour: 'var(--c-blog)' },
  { name: 'Methane converted', tq: 62, nTq: 1600, pw: 14.9, nPw: 2400, colour: 'var(--c-tools)' },
];
const PI = '3.141592653589793';
const RPM = Array.from({ length: 101 }, (_, i) => 800 + (i * 2000) / 100);

const facts = {
  displacementL: v(`0.7853981633974483*(${BORE} mm)^2*${STROKE} mm to L`),
  ratedPS: v('11.03 kW to PS'),
  ratedHP: v('11.03 kW to hp'),
  fifteenPSkW: v('15 PS to kW'),
  engines: ENG.map((e) => ({
    name: e.name,
    powerAtTorquePeak: v(`${e.tq} N*m*${e.nTq} rpm to kW`),
    torqueNeeded: v(`${e.pw} kW/(${e.nPw} rpm) to N*m`),
    speedForPeakPower: v(`${e.pw} kW/(${e.tq} N*m) to rpm`),
    powerCeilingAtPeakSpeed: v(`${e.tq} N*m*${e.nPw} rpm to kW`),
    bmepBar: v(`4*${PI}*${e.tq} N*m/(${DISP} L) to bar`),
  })),
  pistonSpeed2000: v(`2*${STROKE} mm*(2000 rpm/rev) to m/s`),
  pistonSpeed2800: v(`2*${STROKE} mm*(2800 rpm/rev) to m/s`),
  pistonSpeedNoRev2000: v(`2*${STROKE} mm*2000 rpm to m/s`),
  gains: { torque: 62 / 49.6, power: 14.9 / 11.7, speed: 2400 / 2000 },
};

// Figure 1: the torque each printed power peak needs, against the stated torque ceilings.
const fig1 = chart({
  title: 'The torque each printed power peak needs',
  xLabel: 'Engine speed (rpm)', yLabel: 'Torque (N·m)',
  series: [
    ...ENG.map((e) => ({ name: `${e.pw} kW needs this torque`, kind: 'line', x: RPM, y: RPM.map((n) => +v(`${e.pw} kW/(${n} rpm) to N*m`).toFixed(2)), colour: e.colour })),
    ...ENG.map((e) => ({ name: '', noLegend: true, kind: 'line', dash: '5 4', x: [800, 2800], y: [e.tq, e.tq], colour: e.colour })),
    ...ENG.map((e) => ({ name: '', noLegend: true, kind: 'dots', size: 4, x: [e.nPw], y: [+v(`${e.pw} kW/(${e.nPw} rpm) to N*m`).toFixed(2)], colour: e.colour })),
  ],
  xDomain: [800, 2800], yDomain: [30, 130], xTicks: [800, 1200, 1600, 2000, 2400, 2800], yTicks: [40, 49.6, 62, 80, 100, 120],
  desc: 'Each engine\'s printed peak power, drawn as the torque it would need at every speed, against the dashed line of its printed peak torque. The diesel\'s dot sits above its own ceiling; the methane engine\'s sits below.',
  height: 300,
});

// Figure 2: mean piston speed, with and without dividing out the radian convention in rpm.
const fig2 = chart({
  title: 'Mean piston speed: why rpm needs a /rev here',
  xLabel: 'Engine speed (rpm)', yLabel: 'Mean piston speed (m/s)',
  series: [
    { name: 'rpm/rev (correct)', kind: 'line', x: RPM, y: RPM.map((n) => +v(`2*${STROKE} mm*(${n} rpm/rev) to m/s`).toFixed(3)), colour: 'var(--c-tools)' },
    { name: 'rpm alone (2π too big)', kind: 'line', dash: '5 4', x: RPM, y: RPM.map((n) => +v(`2*${STROKE} mm*${n} rpm to m/s`).toFixed(3)), colour: 'var(--c-blog)' },
  ],
  xDomain: [800, 2800], yDomain: [0, 70], xTicks: [800, 1200, 1600, 2000, 2400, 2800], yTicks: [0, 10, 12, 20, 40, 60],
  hlines: [{ y: 12, text: 'usual design limit, about 12 m/s' }],
  desc: 'Mean piston speed of a 115 mm stroke against engine speed, worked out correctly and with the radian convention left in. The two differ by a factor of 2 pi.',
  height: 290,
});

console.log(JSON.stringify(facts, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'tq', figure(fig1, 'Figure 1. Each engine\'s printed peak power (11.7 kW and 14.9 kW) redrawn as the torque it needs at every speed, with its printed peak torque as a dashed ceiling and the printed peak-power speed as a dot. A dot above the dashed line of the same colour is impossible. Every point comes from one expression typed into the Engineering unit converter\'s own parser.'));
  md = inject(md, 'piston', figure(fig2, 'Figure 2. Mean piston speed for the paper\'s 115 mm stroke. The solid line divides the revolution out of rpm and is a speed; the dashed line leaves the radian convention in and is 2π times too big. The usual design limit is our reference value, not the paper\'s.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
