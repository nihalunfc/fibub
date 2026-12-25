// Figures for src/blog/discoveries/salicylate-pinene-antoine-constants-vle-check.md, made with the maths of the
// Vapour pressure tool (src/lib/sci/vle.ts: Antoine psat/tsat, ideal bubble point, relative volatility) and the
// Fenske equation from the McCabe-Thiele calculator (src/lib/sci/mccabe.ts).
// Run: node scripts/blog-figures/salicylate-pinene-antoine-constants-vle-check.mjs
import fs from 'node:fs';
import { psat, tsat, bubbleT, alphaMean, dHvap } from '../../src/lib/sci/vle.ts';
import { fenske } from '../../src/lib/sci/mccabe.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/salicylate-pinene-antoine-constants-vle-check.md', import.meta.url);
const L10 = Math.LN10, K = (t) => t + 273.15, C = (T) => T - 273.15;

// --- The paper's Table 5 Antoine constants, rewritten in the one form the tool uses: log10 P = A - B/(C + t), t in °C.
// Visesa et al. (2024), E3S Web of Conf. 481: 06009, doi:10.1051/e3sconf/202448106009 (CC BY 4.0).
// Methyl salicylate was printed as ln(P/Pa) = 21.751 - 4323.800/(T/K - 71.190): divide A and B by ln 10, add 273.15 to C.
const MS = { name: 'Methyl salicylate', A: 21.751 / L10, B: 4323.8 / L10, C: -71.19 + 273.15, unit: 'Pa' };
// Ethyl salicylate was printed as log10(P/kPa) = 6.983 - 2315.827/(T/K - 39.595): only C moves.
const ES = { name: 'Ethyl salicylate', A: 6.983, B: 2315.827, C: -39.595 + 273.15, unit: 'kPa' };
// alpha-Pinene was already log10(P/mmHg) with t in °C, so it goes in unchanged.
const AP = { name: 'α-Pinene', A: 7.061, B: 1621.22, C: 231.645, unit: 'mmHg' };

// --- The paper's own measurements used as the check: pure-component boiling temperatures (K) from the ends of
// Tables 7 and 8, and the rounded normal boiling points of Table 2.
const MEAS = [
  { c: MS, tag: 'MS', nbp: 495, t20: [436.05, 436.15], t50: [466.65, 466.75] },
  { c: ES, tag: 'ES', nbp: 505, t20: [447.15], t50: [477.85] },
  { c: AP, tag: 'AP', nbp: 430, t20: [373.35], t50: [402.75] },
];
const pure = MEAS.map((m) => ({
  tag: m.tag, name: m.c.name,
  t20: K(tsat(m.c, 20)), t50: K(tsat(m.c, 50)), tnbp: K(tsat(m.c, 101.325)),
  d20: m.t20.map((T) => +(K(tsat(m.c, 20)) - T).toFixed(3)), d50: m.t50.map((T) => +(K(tsat(m.c, 50)) - T).toFixed(3)),
  dnbp: +(K(tsat(m.c, 101.325)) - m.nbp).toFixed(2), dH20: dHvap(m.c, tsat(m.c, 20)),
}));

// --- Table 7: methyl salicylate (1) + ethyl salicylate (2) at 20.0 kPa, as printed (T/K, x1, y1).
const T7_20 = [[447.15, 0, 0], [445.45, .1343, .1910], [443.65, .2714, .3580], [442.45, .3692, .4510], [441.15, .4816, .5726], [439.75, .6088, .6887], [438.75, .7134, .7572], [437.85, .8035, .8378], [437.35, .8627, .8836], [437.05, .8991, .9183], [436.65, .9340, .9475], [436.55, .9507, .9612], [436.45, .9550, .9637], [436.05, 1, 1]];
const T7_50 = [[477.85, 0, 0], [476.15, .1238, .1730], [474.25, .2587, .3210], [473.05, .3578, .4330], [471.35, .5094, .5827], [470.15, .6182, .6788], [469.05, .7372, .7778], [468.35, .8134, .8465], [468.05, .8456, .8774], [467.55, .8975, .9149], [467.25, .9277, .9427], [467.15, .9435, .9560], [466.95, .9618, .9720], [466.65, 1, 1]];
// --- Table 8: alpha-pinene (1) + methyl salicylate (2).
const T8_20 = [[436.15, 0, 0], [427.15, .0642, .3241], [416.45, .1751, .6038], [407.15, .2986, .7626], [399.85, .3994, .8535], [393.95, .4903, .9084], [394.55, .4737, .9053], [388.25, .6155, .9474], [384.15, .7178, .9601], [379.55, .8388, .9745], [373.35, 1, 1]];
const T8_50 = [[466.75, 0, 0], [455.65, .0919, .3533], [444.65, .1992, .5714], [435.45, .3085, .7395], [429.35, .3890, .8085], [423.55, .4883, .8619], [424.55, .4784, .8596], [416.95, .6200, .9196], [412.15, .7286, .9502], [408.05, .8372, .9749], [402.75, 1, 1]];

function raoult(a1, a2, rows, P) {
  let st = 0, sy = 0, maxT = 0, maxY = 0;
  const out = rows.map(([T, x1, y1]) => {
    const b = bubbleT(a1, a2, x1, P), dT = K(b.t) - T, dY = b.y1 - y1;
    st += Math.abs(dT); sy += Math.abs(dY); maxT = Math.max(maxT, Math.abs(dT)); maxY = Math.max(maxY, Math.abs(dY));
    return { x1, Tm: T, Tc: K(b.t), dT, ym: y1, yc: b.y1, dY };
  });
  return { rows: out, aadT: st / rows.length, aadY: sy / rows.length, maxT, maxY, n: rows.length };
}
const R = {
  mses20: raoult(MS, ES, T7_20, 20), mses50: raoult(MS, ES, T7_50, 50),
  apms20: raoult(AP, MS, T8_20, 20), apms50: raoult(AP, MS, T8_50, 50),
};
const alpha = { mses20: alphaMean(MS, ES, 20), mses50: alphaMean(MS, ES, 50), apms20: alphaMean(AP, MS, 20), apms50: alphaMean(AP, MS, 50) };
const stages = { mses: fenske(0.99, 0.01, alpha.mses20.mean), apms: fenske(0.99, 0.01, alpha.apms20.mean) };

// --- Figure 1: the three Antoine curves, with the paper's own measured boiling temperatures on them.
const TT = Array.from({ length: 121 }, (_, i) => 350 + i); // K
const f1 = chart({
  title: 'Antoine curves against the paper’s own boiling points',
  xLabel: 'Temperature (K)', yLabel: 'Vapour pressure (kPa)',
  series: [
    ...MEAS.map((m) => ({ name: m.c.name, kind: 'line', x: TT, y: TT.map((T) => +Math.log10(psat(m.c, C(T))).toFixed(5)) })),
    { name: 'Measured', kind: 'dots', size: 3.4, colour: 'var(--ink)',
      x: MEAS.flatMap((m) => [...m.t20, ...m.t50]), y: MEAS.flatMap((m) => [...m.t20.map(() => Math.log10(20)), ...m.t50.map(() => Math.log10(50))]) },
  ],
  xDomain: [350, 470], yDomain: [Math.log10(2), Math.log10(120)],
  yTicks: [2, 5, 10, 20, 50, 100].map(Math.log10), yFmt: (v) => String(+Math.pow(10, v).toPrecision(2)),
  hlines: [{ y: Math.log10(20), text: '20 kPa' }, { y: Math.log10(50), text: '50 kPa' }],
  desc: 'Vapour pressure curves from the three Antoine constant sets after conversion to one form, on a logarithmic pressure axis, with the pure-component boiling temperatures measured in the paper marked as points. Every point sits on its curve.',
  height: 300,
});

// --- Figure 2: ideal (Raoult) Txy for methyl salicylate + ethyl salicylate at 20 kPa, with the measured points.
const xs = Array.from({ length: 61 }, (_, i) => i / 60);
const f2 = chart({
  title: 'Methyl salicylate + ethyl salicylate at 20 kPa',
  xLabel: 'Mole fraction of methyl salicylate (liquid x₁ or vapour y₁)', yLabel: 'Temperature (K)',
  series: [
    { name: 'Bubble line', kind: 'line', x: xs, y: xs.map((x) => +K(bubbleT(MS, ES, x, 20).t).toFixed(3)) },
    { name: 'Dew line', kind: 'line', x: xs.map((x) => +bubbleT(MS, ES, x, 20).y1.toFixed(5)), y: xs.map((x) => +K(bubbleT(MS, ES, x, 20).t).toFixed(3)) },
    { name: 'Liquid x₁', kind: 'dots', size: 3.2, colour: 'var(--ink)', x: T7_20.map((r) => r[1]), y: T7_20.map((r) => r[0]) },
    { name: 'Vapour y₁', kind: 'dots', size: 3.2, colour: 'var(--muted)', x: T7_20.map((r) => r[2]), y: T7_20.map((r) => r[0]) },
  ],
  xDomain: [0, 1], yDomain: [435.5, 448],
  desc: 'Bubble and dew lines worked out from the two Antoine sets with Raoult’s law alone, against the paper’s measured liquid and vapour compositions at 20 kPa. The points fall on the ideal lines within a few tenths of a kelvin.',
  height: 300,
});

const r3 = (x) => +x.toFixed(3);
console.log(JSON.stringify({
  converted: { MS, ES, AP },
  pure: pure.map((p) => ({ ...p, t20: r3(p.t20), t50: r3(p.t50), tnbp: r3(p.tnbp), dH20: r3(p.dH20) })),
  raoult: Object.fromEntries(Object.entries(R).map(([k, v]) => [k, { n: v.n, aadT: r3(v.aadT), maxT: r3(v.maxT), aadY: +v.aadY.toFixed(4), maxY: +v.maxY.toFixed(4) }])),
  alpha: Object.fromEntries(Object.entries(alpha).map(([k, v]) => [k, { top: r3(v.top), bottom: r3(v.bottom), mean: r3(v.mean) }])),
  stages: { mses: r3(stages.mses), apms: r3(stages.apms) },
  checkIt: { ms20C: r3(tsat(MS, 20)), es20C: r3(tsat(ES, 20)), bubble4816: { t: r3(bubbleT(MS, ES, 0.4816, 20).t), y1: +bubbleT(MS, ES, 0.4816, 20).y1.toFixed(4) }, psatMS_163: r3(psat(MS, 163)), psatES_163: r3(psat(ES, 163)) },
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'curves', figure(f1, 'Figure 1. The three Antoine constant sets of the paper’s Table 5, rewritten in one form (log₁₀ P, t in °C) and plotted by the Vapour pressure tool’s own psat function. The points are the pure-component boiling temperatures the paper itself measured at 20.0 and 50.0 kPa. Pressure is on a logarithmic axis.'));
  md = inject(md, 'txy', figure(f2, 'Figure 2. Bubble and dew lines for methyl salicylate + ethyl salicylate at 20 kPa from Raoult’s law and the two Antoine sets, with the paper’s measured liquid (dark) and vapour (grey) compositions. No activity coefficients are used.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [f1, f2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
