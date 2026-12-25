// Figures for src/blog/discoveries/led-tube-harmonic-monitor-third-harmonic-high-higher-orders-low.md.
// Built with the maths of the Circuit load calculator (src/lib/everyday/circuit-load-calculator.ts) and plain
// AC power identities (apparent power, distortion factor, root-sum-square of harmonics).
// Run: node scripts/blog-figures/led-tube-harmonic-monitor-third-harmonic-high-higher-orders-low.mjs
import fs from 'node:fs';
import { circuitLoad, BREAKERS } from '../../src/lib/everyday/circuit-load-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/led-tube-harmonic-monitor-third-harmonic-high-higher-orders-low.md', import.meta.url);
const r = (x, d = 4) => +x.toFixed(d);

// ---- Values printed by Infante and Querikiol (2026), ETASR 16(4): 38513-38524, doi:10.48084/etasr.16821 (CC BY 4.0).
// Table IV (one lamp | 18 lamps): active power, power factor, Vrms, Irms, reactive power. Frequency 60 Hz.
const TIV = [
  { id: 'One FSL T8 18 W tube', P: 16.87, PF: 0.51, V: 236.3, I: 0.14, Q: 28.3, THD: 0.9404 },
  { id: 'Eighteen tubes', P: 296.4, PF: 0.56, V: 242.7, I: 2.2, Q: 440.8, THD: 1.338 },
];
// Table VIII: one tube, individual current distortion (% of the fundamental) and the paper's percentage limits.
const ORD = [3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25];
const IHD = [58.16, 44.64, 34.02, 27.16, 22.4, 20.15, 13.5, 8.73, 7.1, 5.1, 3.59, 3.48];
const PCT_LIMIT = [35, 25, 30, 20, 20, 20, 20, 20, 20, 20, 20, 20];
// Table I: the paper's other limit set, in milliamps per watt of lamp power (13th to 39th odd: 3.85/h).
const MAW = [3.4, 1.9, 1.0, 0.5, 0.35, ...ORD.slice(5).map((h) => 3.85 / h)];
// Table VII: 18-tube means, reference analyser against the low-cost device, orders 3 to 13 and the totals.
const O6 = [3, 5, 7, 9, 11, 13];
const PQA = [87.25, 69.47, 50.53, 35.85, 27.38, 21.5], DEV = [94.63, 65.5, 48.46, 32.0, 20.37, 15.46];
const THD_PQA = 133.88, THD_DEV = 133.8;

// ---- Audit of Table IV: the five cells over-determine each other.
const audit = TIV.map((c) => {
  const SvI = c.V * c.I, SPQ = Math.hypot(c.P, c.Q);
  const dist = 1 / Math.sqrt(1 + c.THD ** 2), pfPQ = c.P / SPQ;
  return {
    id: c.id, S_from_VI: SvI, pf_from_VI: c.P / SvI, Q_from_VI: Math.sqrt(SvI ** 2 - c.P ** 2),
    S_from_PQ: SPQ, I_from_PQ: SPQ / c.V, pf_from_PQ: pfPQ,
    distortionFactor: dist, cosPhi1: pfPQ / dist, phi1: (Math.acos(pfPQ / dist) * 180) / Math.PI,
    I1: (SPQ / c.V) * dist, VA_per_tube: SPQ / (c.id.startsWith('Eighteen') ? 18 : 1), W_per_tube: c.P / (c.id.startsWith('Eighteen') ? 18 : 1),
  };
});
const one = audit[0], many = audit[1];

// ---- Root-sum-square checks on the printed spectra.
const rss = (a) => Math.sqrt(a.reduce((s, v) => s + v * v, 0));
const spectra = {
  tableVIII: { rss: rss(IHD), printed: 94.04, residual: Math.sqrt(94.04 ** 2 - rss(IHD) ** 2) },
  pqa: { rss: rss(PQA), printed: THD_PQA, residual: Math.sqrt(THD_PQA ** 2 - rss(PQA) ** 2) },
  device: { rss: rss(DEV), printed: THD_DEV, residual: Math.sqrt(THD_DEV ** 2 - rss(DEV) ** 2) },
};

// ---- The device-against-analyser ratio, order by order, and a one-pole roll-off fitted to it.
const ratios = O6.map((h, i) => DEV[i] / PQA[i]);
let best = { err: Infinity };
for (let a = 0.8; a <= 1.6; a += 0.001) for (let hc = 2; hc <= 60; hc += 0.05) {
  const err = ratios.reduce((s, y, i) => s + (y - a / Math.sqrt(1 + (O6[i] / hc) ** 2)) ** 2, 0);
  if (err < best.err) best = { err, a, hc, fc: hc * 60 };
}
const fitAt = (h) => best.a / Math.sqrt(1 + (h / best.hc) ** 2);

// ---- Two limit tests on the same measured spectrum.
const limits = ORD.map((h, i) => {
  const mA = (IHD[i] / 100) * one.I1 * 1000, mALim = MAW[i] * TIV[0].P;
  return { h, ihd: IHD[i], mA, pctRatio: IHD[i] / PCT_LIMIT[i], mALim, mAWRatio: mA / mALim };
});

// ---- Neutral current in a three-phase, four-wire lighting circuit (triplen harmonics add).
const TRIP = [3, 9, 15, 21].map((h) => IHD[ORD.indexOf(h)]);
const neutral = { tripRss: rss(TRIP), A: (3 * rss(TRIP) * one.I1) / 100, phase: one.I_from_PQ };
neutral.ratio = neutral.A / neutral.phase;
const groupNeutral = O6.map(() => 0);
void groupNeutral;
const group3 = { pqa: (3 * 87.25 * many.I1) / 100, dev: (3 * 94.63 * many.I1) / 100, phase: many.I_from_PQ };

// ---- How many tubes fit on one circuit: the tool run on watts and on volt-amps.
const VA_TUBE = one.S_from_PQ, W_TUBE = TIV[0].P;
const bk = BREAKERS[230];
const perBreaker = bk.map((b) => {
  const fit = (per, rule) => { let n = 0; while (circuitLoad([{ name: 't', watts: per, qty: n + 1, cont: true, on: true }], 230, b, rule).ok) n++; return n; };
  return { b, wattFull: fit(W_TUBE, 'full'), vaFull: fit(VA_TUBE, 'full'), wattNec: fit(W_TUBE, 'nec'), vaNec: fit(VA_TUBE, 'nec') };
});
const at16 = perBreaker.find((x) => x.b === 16);
const tool18W = circuitLoad([{ name: 'LED tube by watts', watts: W_TUBE, qty: 18, cont: true, on: true }], 230, 16, 'full');
const tool18VA = circuitLoad([{ name: 'LED tube by volt-amps', watts: VA_TUBE, qty: 18, cont: true, on: true }], 230, 16, 'full');

// ---- Figure 1: the device against the reference analyser, order by order.
const hs = Array.from({ length: 111 }, (_, i) => 3 + i * 0.1);
const fig1 = chart({
  title: 'Low-cost device ÷ reference analyser, harmonic by harmonic', xLabel: 'Harmonic order (60 Hz fundamental)', yLabel: 'Device reading ÷ analyser reading',
  series: [
    { name: 'Order by order (Table VII)', kind: 'dots', x: O6, y: ratios.map((v) => r(v, 5)), size: 4 },
    { name: `One-pole roll-off fitted (f_c ≈ ${Math.round(best.fc)} Hz)`, kind: 'line', x: hs, y: hs.map((h) => r(fitAt(h), 5)), colour: 'var(--c-tools)' },
  ],
  xDomain: [2, 14], yDomain: [0.6, 1.15],
  hlines: [{ y: 1, text: 'perfect agreement' }, { y: r(THD_DEV / THD_PQA, 5), text: 'total THD_i agrees to 0.06 %' }],
  desc: 'The ratio of the low-cost device reading to the reference analyser reading for each odd harmonic from the third to the thirteenth. The third is 8.5 per cent high and the thirteenth 28 per cent low, falling smoothly with order, while the total distortion agrees to 0.06 per cent.',
  height: 290,
});

// ---- Figure 2: the same measured spectrum against the paper's two limit tables.
const fig2 = chart({
  title: "One tube against the paper's own two limit tables", xLabel: 'Harmonic order', yLabel: 'Measured ÷ limit',
  series: [
    { name: 'Against the per cent limits (Table II)', kind: 'dots', x: ORD, y: limits.map((l) => r(l.pctRatio, 4)), size: 4 },
    { name: 'Against the mA-per-watt limits (Table I)', kind: 'dots', x: ORD, y: limits.map((l) => r(l.mAWRatio, 4)), size: 4, colour: 'var(--c-tools)' },
  ],
  xDomain: [2, 26], yDomain: [0, 4.5], xTicks: ORD,
  hlines: [{ y: 1, text: 'the limit' }],
  desc: 'For each odd harmonic from the third to the twenty-fifth, how far the measured current is above or below the limit, under the two limit tables the paper prints. The per cent test puts the worst breach at the fifth harmonic and clears everything above the thirteenth; the milliamp-per-watt test fails every order and puts the worst breach at the thirteenth.',
  height: 300,
});

// ---- Figure 3: tubes per circuit, by watts and by volt-amps.
const fig3 = chart({
  title: 'How many of these tubes fit on one 230 V circuit', xLabel: 'Breaker rating (A)', yLabel: 'Tubes the calculator allows',
  series: [
    { name: 'Entered as 16.87 W each', kind: 'line', x: bk, y: perBreaker.map((x) => x.wattFull) },
    { name: 'Entered as 32.95 VA each (the real load)', kind: 'line', x: bk, y: perBreaker.map((x) => x.vaFull), colour: 'var(--c-tools)' },
  ],
  xDomain: [6, 32], yDomain: [0, 460], xTicks: bk.filter((b) => b <= 32),
  desc: 'The number of 18 W LED tubes a 230 V circuit will take, for breakers from 6 to 32 A, worked out from the lamp watts and from its true volt-amps. The watt figure is close to twice the volt-amp figure at every breaker size.',
  height: 290,
});

console.log(JSON.stringify({
  audit: audit.map((a) => ({ id: a.id, S_from_VI: r(a.S_from_VI, 3), pf_from_VI: r(a.pf_from_VI, 4), Q_from_VI: r(a.Q_from_VI, 3), S_from_PQ: r(a.S_from_PQ, 3), I_from_PQ: r(a.I_from_PQ, 5), pf_from_PQ: r(a.pf_from_PQ, 5), distortionFactor: r(a.distortionFactor, 5), cosPhi1: r(a.cosPhi1, 5), phi1: r(a.phi1, 2), I1: r(a.I1, 6), VA_per_tube: r(a.VA_per_tube, 3), W_per_tube: r(a.W_per_tube, 3) })),
  spectra: Object.fromEntries(Object.entries(spectra).map(([k, v]) => [k, { rss: r(v.rss, 3), printed: v.printed, residual: r(v.residual, 2) }])),
  rollOff: { a: r(best.a, 4), hc: r(best.hc, 3), fc: Math.round(best.fc), rms: r(Math.sqrt(best.err / 6), 5), ratios: ratios.map((v) => r(v, 5)) },
  limits: limits.map((l) => ({ h: l.h, ihd: l.ihd, mA: r(l.mA, 3), mALim: r(l.mALim, 3), pctRatio: r(l.pctRatio, 3), mAWRatio: r(l.mAWRatio, 3) })),
  neutral: { tripRss: r(neutral.tripRss, 3), A: r(neutral.A, 5), phase: r(neutral.phase, 5), ratio: r(neutral.ratio, 4) },
  group3: { pqa: r(group3.pqa, 4), dev: r(group3.dev, 4), phase: r(group3.phase, 4), ratioPqa: r(group3.pqa / group3.phase, 4), ratioDev: r(group3.dev / group3.phase, 4) },
  circuit: { VA_TUBE: r(VA_TUBE, 4), W_TUBE, at16, tool18W: { totalW: r(tool18W.totalW, 2), totalA: r(tool18W.totalA, 3), pct: r(tool18W.pct, 2) }, tool18VA: { totalW: r(tool18VA.totalW, 2), totalA: r(tool18VA.totalA, 3), pct: r(tool18VA.pct, 2) }, perBreaker },
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'ratio', figure(fig1, `Figure 1. The low-cost device's reading divided by the reference analyser's, for each harmonic in the paper's Table VII. The ratio falls from 1.085 at the third to 0.719 at the thirteenth; the smooth curve is a single-pole roll-off fitted to those six points, which lands at about ${Math.round(best.fc)} Hz. The dashed line near 1 is how closely the two instruments agree on the total.`));
  md = inject(md, 'limits', figure(fig2, "Figure 2. The same measured spectrum for one tube, divided by each of the two limit tables the paper itself prints. Values above 1 are over the limit. Our calculation from the paper's Tables I, II, IV and VIII."));
  md = inject(md, 'tubes', figure(fig3, 'Figure 3. The Circuit load calculator run over the 230 V breaker sizes from 6 to 32 A in its own list, once with the lamp entered as 16.87 W and once as its true 32.95 VA, under the 100 % (IEC) rule.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
