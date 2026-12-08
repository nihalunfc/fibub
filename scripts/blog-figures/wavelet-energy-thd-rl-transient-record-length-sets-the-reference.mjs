// Figures for src/blog/discoveries/wavelet-energy-thd-rl-transient-record-length-sets-the-reference.md
// Made with the maths of the Wavelet transform viewer (src/lib/sci/eng-wavelet.ts: wavedec, DWT_FILTERS, maxLevel).
// Run: node scripts/blog-figures/wavelet-energy-thd-rl-transient-record-length-sets-the-reference.mjs
import fs from 'node:fs';
import { wavedec, DWT_FILTERS, maxLevel } from '../../src/lib/sci/eng-wavelet.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/wavelet-energy-thd-rl-transient-record-length-sets-the-reference.md', import.meta.url);

// ---- The circuit the paper states: Osipov, Gorunov, Bubenchikov and Katerov (2016), MATEC Web of Conferences
// 70: 10009, doi:10.1051/matecconf/20167010009 (CC BY 4.0). R = 6.35 ohm, L = 0.127 H, v = sqrt(2) x 220 sin(2 pi f t + 30 deg),
// f = 50 Hz, closed at t = 0 with no current. The closed form below is the standard series-RL switching solution.
const R = 6.35, L = 0.127, f0 = 50, w = 2 * Math.PI * f0, Vm = Math.SQRT2 * 220, phi = (30 * Math.PI) / 180;
const T = 1 / f0, Zm = Math.hypot(R, w * L), theta = Math.atan2(w * L, R), Im = Vm / Zm, tau = L / R;
const A0 = -Im * Math.sin(phi - theta);                   // so that i(0) = 0
const iA = (t) => Im * Math.sin(w * t + phi - theta);     // the steady-state (fundamental) part, A
const iT = (t) => A0 * Math.exp(-t / tau);                // the aperiodic decaying part, A
const i = (t) => iA(t) + iT(t);
const inorm = (t) => i(t) / Im;                           // normalised so the fundamental amplitude is 1
const I1 = Math.SQRT1_2;                                  // the fundamental's rms in those units: exactly 1/sqrt2

// ---- The paper's own convention, read off its Table 1: I(total)^2 = I(fundamental)^2 + I(harmonics)^2,
// with I(fundamental) printed as 0.707 = 1/sqrt(2) exactly. So THD = sqrt(Irms^2 - 1/2) / (1/sqrt2).
const PAPER = { I1: 0.707, Ih: 0.4302, Irms: 0.8276, thd: { analytic: 0.6085, haar: 0.6538, db10: 0.5747, db24: 0.5972, db42: 0.6005 } };
const rmsNorm = (cycles, N = 400000) => { let s = 0; const W = cycles * T; for (let k = 0; k < N; k++) { const v = inorm((k + 0.5) * W / N); s += v * v; } return Math.sqrt(s / N); };
const thdOf = (cycles) => Math.sqrt(Math.max(0, rmsNorm(cycles) ** 2 - 0.5)) / I1;
// The record length their printed total rms implies.
let lo = 1, hi = 6; for (let k = 0; k < 70; k++) { const m = (lo + hi) / 2; rmsNorm(m) > PAPER.Irms ? (lo = m) : (hi = m); }
const impliedCycles = (lo + hi) / 2;

// ---- What is really harmonic: the Fourier series of the current over one cycle from closing.
const fourier = (cycles) => {
  const N = 1 << 18, W = cycles * T; let dc = 0, a1 = 0, b1 = 0, r2 = 0;
  for (let k = 0; k < N; k++) { const t = (k + 0.5) * W / N, y = inorm(t); dc += y; a1 += y * Math.cos(w * t); b1 += y * Math.sin(w * t); r2 += y * y; }
  dc /= N; a1 *= 2 / N; b1 *= 2 / N; r2 /= N;
  const f1 = Math.hypot(a1, b1) / Math.SQRT2, rms = Math.sqrt(r2);
  let hsum = 0; const list = [];
  for (let n = 2; n <= 60; n++) { let an = 0, bn = 0; for (let k = 0; k < N; k++) { const t = (k + 0.5) * W / N, y = inorm(t); an += y * Math.cos(n * w * t); bn += y * Math.sin(n * w * t); } an *= 2 / N; bn *= 2 / N; const h = Math.hypot(an, bn) / Math.SQRT2; list.push(h); hsum += h * h; }
  return { dc, f1, rms, harmonics: Math.sqrt(hsum) / f1, list, h2: list[0] / f1 };
};
const F1 = fourier(1);

// ---- The wavelet split, with the tool's own wavedec. The paper's recipe: the fundamental from the level-3
// approximation and detail, the harmonics from the level-1 and level-2 details. For 50 Hz to sit inside
// [0, fs/8] while every harmonic sits above it, the sample rate has to be between 400 and 800 Hz; we use 600 Hz.
const E = (a) => a.reduce((s, v) => s + v * v, 0);
const split = (fsHz, cycles, key, mode = 'periodization') => {
  const N = Math.round((fsHz * cycles) / f0), x = [];
  for (let k = 0; k < N; k++) x.push(inorm(k / fsHz));
  const lo2 = DWT_FILTERS[key].lo, cs = wavedec(x, lo2, 3, mode);   // [a3, d3, d2, d1]
  const [a3, d3, d2, d1] = cs;
  const tot = E(x) / N, kept = (E(a3) + E(d3) + E(d2) + E(d1)) / N;
  const fund = Math.sqrt((E(a3) + E(d3)) / N), harm = Math.sqrt((E(d2) + E(d1)) / N);
  return { N, fsHz, cycles, key, mode, rms: Math.sqrt(tot), keptRms: Math.sqrt(kept), fund, harm, thd: harm / fund,
    share: [a3, d3, d2, d1].map((c) => (100 * E(c)) / (E(a3) + E(d3) + E(d2) + E(d1))) };
};
const KEYS = ['haar', 'db2', 'db4'];
const MAIN = KEYS.map((k) => split(600, 2, k));
const SYMM = KEYS.map((k) => split(600, 2, k, 'symmetric'));
const RATES = [400, 600, 800, 1200, 1600, 3200, 6400];
const BYRATE = KEYS.map((k) => ({ k, y: RATES.map((r) => split(r, 2, k).thd) }));

// ---------------- charts ----------------
const tt = []; for (let k = 0; k <= 150; k++) tt.push((k / 150) * 3 * T * 1000);   // ms, three cycles
const samp = []; for (let k = 0; k < Math.round((600 * 2) / f0); k++) samp.push((k / 600) * 1000);
const figCurrent = chart({
  title: 'The current after the switch closes', xLabel: 'Time from closing (ms)', yLabel: 'Current ÷ fundamental amplitude',
  series: [
    { name: 'Total current', kind: 'line', x: tt, y: tt.map((ms) => +inorm(ms / 1000).toFixed(4)) },
    { name: 'Steady-state part', kind: 'line', x: tt, y: tt.map((ms) => +(iA(ms / 1000) / Im).toFixed(4)), colour: 'var(--c-tools)', dash: '5 4' },
    { name: 'Decaying part', kind: 'line', x: tt, y: tt.map((ms) => +(iT(ms / 1000) / Im).toFixed(4)), colour: 'var(--ink)', dash: '2 3' },
    { name: '', noLegend: true, kind: 'dots', x: samp, y: samp.map((ms) => +inorm(ms / 1000).toFixed(4)), size: 2.4, colour: 'var(--c-blog)' },
  ],
  xDomain: [0, 60], hlines: [{ y: 0, text: '' }],
  desc: `The series-RL current for the paper's own circuit, split into its steady-state sine and its decaying aperiodic part. The decaying part starts at ${(A0 / Im).toFixed(3)} of the fundamental amplitude and the time constant is exactly one cycle.`,
  height: 290,
});

const cyc = []; for (let k = 20; k <= 200; k += 2) cyc.push(k / 20);
const figWindow = chart({
  title: 'The same circuit, four different "THD" values', xLabel: 'Record length (cycles from closing)', yLabel: 'THD by the paper’s definition',
  series: [{ name: '', noLegend: true, kind: 'line', x: cyc, y: cyc.map((c) => +thdOf(c).toFixed(4)) }],
  xDomain: [1, 10], yDomain: [0.2, 0.9],
  hlines: [{ y: PAPER.thd.analytic, text: `paper's 0.6085` }, { y: PAPER.thd.haar, text: `paper's Haar 0.6538` }],
  vlines: [{ x: +impliedCycles.toFixed(3), text: `${impliedCycles.toFixed(2)} cycles`, dy: 26 }],
  desc: `THD computed the paper's own way, against how long a record is used. It falls from ${thdOf(1).toFixed(2)} at one cycle to ${thdOf(10).toFixed(2)} at ten, crossing the paper's value at about ${impliedCycles.toFixed(2)} cycles.`,
  height: 290,
});

const figRate = chart({
  title: 'The wavelet answer is set by the sample rate', xLabel: 'Sample rate (Hz)', yLabel: 'THD from the level energies',
  series: BYRATE.map((b, idx) => ({ name: DWT_FILTERS[b.k].name, kind: 'line', x: RATES, y: b.y.map((v) => +v.toFixed(4)), colour: ['var(--c-blog)', 'var(--c-tools)', 'var(--ink)'][idx] })),
  xDomain: [400, 6400], yDomain: [0, 1.45],
  desc: `THD worked out from the level-1 to level-3 energies of a three-level decomposition, for Haar, db2 and db4, against the sample rate. The three filters disagree most at the low rates where the fundamental sits near a band edge.`,
  height: 290,
});

// ---------------- numbers ----------------
const out = {
  circuit: { Zm: +Zm.toFixed(4), thetaDeg: +((theta * 180) / Math.PI).toFixed(3), Im: +Im.toFixed(5), tauMs: +(tau * 1000).toFixed(3), tauOverT: +(tau / T).toFixed(4), offset: +(A0 / Im).toFixed(4) },
  paperParseval: Object.fromEntries(['analytic', 'haar', 'db10', 'db24', 'db42'].map((k, idx) => {
    const i1 = [0.707, 0.6927, 0.7176, 0.7106, 0.7095][idx], ih = [0.4302, 0.4529, 0.4124, 0.4243, 0.4261][idx];
    return [k, { rms: +Math.hypot(i1, ih).toFixed(5), ratio: +(ih / i1).toFixed(4) }];
  })),
  impliedCycles: +impliedCycles.toFixed(4), impliedMs: +(impliedCycles * T * 1000).toFixed(3),
  thdAt: Object.fromEntries([1, 2, impliedCycles, 3, 5, 10].map((c) => [typeof c === 'number' ? c.toFixed(3) : c, +thdOf(c).toFixed(4)])),
  rmsAt: Object.fromEntries([1, 2, 3, 5, 10].map((c) => [c, +rmsNorm(c).toFixed(5)])),
  fourier1: { dc: +F1.dc.toFixed(4), f1: +F1.f1.toFixed(4), rms: +F1.rms.toFixed(4), trueHarmonics: +F1.harmonics.toFixed(4), h2pc: +(100 * F1.h2).toFixed(2) },
  main: MAIN.map((m) => ({ filter: m.key, N: m.N, rms: +m.rms.toFixed(5), kept: +m.keptRms.toFixed(5), fund: +m.fund.toFixed(4), harm: +m.harm.toFixed(4), thd: +m.thd.toFixed(4), share: m.share.map((s) => +s.toFixed(1)) })),
  symmetric: SYMM.map((m) => ({ filter: m.key, rms: +m.rms.toFixed(5), kept: +m.keptRms.toFixed(5), thd: +m.thd.toFixed(4) })),
  byRate: BYRATE.map((b) => ({ filter: b.k, thd: b.y.map((v) => +v.toFixed(4)) })), rates: RATES,
  maxLevel32: maxLevel(32, 2), maxLevel24: maxLevel(24, 2),
  sample24: Array.from({ length: Math.round((600 * 2) / f0) }, (_, k) => +inorm(k / 600).toFixed(4)),
};
console.log(JSON.stringify(out, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'current', figure(figCurrent, `Figure 1. The current in the paper's own RL circuit after the switch closes at t = 0, divided by the fundamental's amplitude: the steady-state sine, the decaying aperiodic part, and their sum. Dots are the 24 samples used for the wavelet decomposition in this article.`));
  md = inject(md, 'window', figure(figWindow, `Figure 2. THD of that current, worked out exactly the way the paper's table defines it, against how many cycles of record are used. The paper's reference value is crossed at about two cycles, but it never settles.`));
  md = inject(md, 'rate', figure(figRate, `Figure 3. THD from the level energies of a three-level decomposition of the same current over two cycles, with the Wavelet transform viewer's own Haar, db2 and db4 filters, against the sample rate.`));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [figCurrent, figWindow, figRate].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
