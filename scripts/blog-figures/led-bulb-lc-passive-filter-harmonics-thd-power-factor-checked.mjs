// Figures for src/blog/discoveries/led-bulb-lc-passive-filter-harmonics-thd-power-factor-checked.md, made with the maths of the
// FFT workbench (src/lib/sci/eng-fft.ts).
// Run: node scripts/blog-figures/led-bulb-lc-passive-filter-harmonics-thd-power-factor-checked.mjs
import fs from 'node:fs';
import { spectrum, findPeaks } from '../../src/lib/sci/eng-fft.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/led-bulb-lc-passive-filter-harmonics-thd-power-factor-checked.md', import.meta.url);

// Paper (Hanafiah, Safril and Suherman 2018, MATEC Web of Conferences 197: 11019, doi:10.1051/matecconf/201819711019,
// CC BY 4.0): a 7 W LED bulb on 214.98 V, 50 Hz mains; measured P = 5.5 W, power factor 0.51, target 0.98; simulated harmonic currents
// as percent of the fundamental, before and after a parallel LC filter (C = 0.562 uF, L = 13.64 H as printed), with THDi 154.8 % and
// 13.91 %. Harmonics 3 to 15.
const ORDERS = [3, 5, 7, 9, 11, 13, 15];
const BEFORE = [95.28, 80.29, 61.81, 44.39, 32.67, 28.44, 27.37];
const AFTER = [13.12, 4.23, 1.69, 0.74, 0.36, 0.23, 0.16];
const PAPER = { thdBefore: 154.8, thdAfter: 13.91, pfBefore: 0.51, pfAfter: 0.98, P: 5.5, V: 214.98, f: 50, C: 0.562e-6, L: 13.64, Qc: 8.16 };

// OUR ASSUMPTION: all harmonics are sines in phase with the fundamental's start (the paper prints sizes, not phases). THD does
// not depend on the phases; the waveform shape in Figure 2 does.
const FS = 3200, F0 = 50, CYC = 10, N = (FS / F0) * CYC; // 640 samples, 5 Hz bins
const make = (pcts) => Array.from({ length: N }, (_, n) => {
  const t = n / FS; let s = Math.sin(2 * Math.PI * F0 * t);
  ORDERS.forEach((h, i) => { s += (pcts[i] / 100) * Math.sin(2 * Math.PI * h * F0 * t); });
  return s;
});
const analyse = (pcts) => {
  const x = make(pcts), sp = spectrum(x, FS, 'rect', { detrend: false });
  const amp = (h) => sp.amp[Math.round((h * F0) / sp.df)];
  const h1 = amp(1), rec = ORDERS.map((h) => (amp(h) / h1) * 100);
  const thd = Math.sqrt(rec.reduce((s, v) => s + v * v, 0));
  const peaks = findPeaks(sp, 20, 1e-4).length;
  return { x, rec, thd, peaks, df: sp.df, maxErr: Math.max(...rec.map((v, i) => Math.abs(v - pcts[i]))) };
};
const b = analyse(BEFORE), a = analyse(AFTER);
const rms = (x) => Math.sqrt(x.reduce((s, v) => s + v * v, 0) / x.length), peak = (x) => Math.max(...x.map(Math.abs));
const crest = (x) => peak(x) / rms(x);
const cr = (pf) => Math.tan(Math.acos(pf));
const QC = PAPER.P * (cr(PAPER.pfBefore) - cr(PAPER.pfAfter));
const Cneed = QC / (2 * Math.PI * PAPER.f * PAPER.V ** 2);
const thdF = (v) => v / 100;
const out = {
  thdBefore: +b.thd.toFixed(2), thdAfter: +a.thd.toFixed(2), paper: [PAPER.thdBefore, PAPER.thdAfter], maxErr: Math.max(b.maxErr, a.maxErr), df: b.df, peaks: b.peaks,
  thdReductionPct: +((1 - a.thd / b.thd) * 100).toFixed(1),
  sumReduction: +((1 - AFTER.reduce((s, v) => s + v, 0) / BEFORE.reduce((s, v) => s + v, 0)) * 100).toFixed(1),
  rmsRatioBefore: +Math.sqrt(1 + thdF(b.thd) ** 2).toFixed(3), rmsRatioAfter: +Math.sqrt(1 + thdF(a.thd) ** 2).toFixed(4),
  crestBefore: +crest(b.x).toFixed(2), crestAfter: +crest(a.x).toFixed(3), crestSine: +Math.SQRT2.toFixed(3),
  peakBefore: +peak(b.x).toFixed(3), peakAfter: +peak(a.x).toFixed(3),
  Qc: +QC.toFixed(2), Cneed_uF: +(Cneed * 1e6).toFixed(4), Ic_mA: +(2 * Math.PI * PAPER.f * PAPER.C * PAPER.V * 1000).toFixed(1),
  Qc_with_paperC: +(2 * Math.PI * PAPER.f * PAPER.C * PAPER.V ** 2).toFixed(2),
  Q1: +(PAPER.P * cr(PAPER.pfBefore)).toFixed(2), Q2: +(PAPER.P * cr(PAPER.pfAfter)).toFixed(3),
  f0LC: +(1 / (2 * Math.PI * Math.sqrt(PAPER.L * PAPER.C))).toFixed(1),
  dpfBefore: +(PAPER.pfBefore * Math.sqrt(1 + thdF(b.thd) ** 2)).toFixed(3), dpfAfter: +(PAPER.pfAfter * Math.sqrt(1 + thdF(a.thd) ** 2)).toFixed(3),
};
console.log(JSON.stringify(out, null, 1));

const orders = [1, ...ORDERS];
const fig1 = chart({
  title: 'Harmonic currents before and after the LC filter', xLabel: 'Harmonic order (50 Hz = 1)', yLabel: 'Size (% of fundamental)',
  series: [
    { name: 'before', kind: 'dots', size: 4.5, x: ORDERS, y: b.rec, colour: 'var(--ink)' },
    { name: 'after', kind: 'dots', size: 4.5, x: ORDERS, y: a.rec, colour: 'var(--c-blog)' },
  ],
  xDomain: [2, 16], yDomain: [0, 100], xTicks: ORDERS, yTicks: [0, 20, 40, 60, 80, 100],
  desc: `Read back from a synthesised current with the FFT workbench's maths, the harmonics fall from ${b.rec[0].toFixed(2)} % at the third to ${a.rec[0].toFixed(2)} %, and the total distortion from ${out.thdBefore} % to ${out.thdAfter} %.`,
  height: 280,
});
const tt = Array.from({ length: 161 }, (_, i) => i / 160);
const cyc = (x) => tt.map((u) => x[Math.min(N - 1, Math.round(u * (FS / F0)))]);
const fig2 = chart({
  title: 'One mains cycle of the current (phases assumed)', xLabel: 'Time (fraction of a 20 ms cycle)', yLabel: 'Current (fundamental = 1)',
  series: [
    { name: 'before', kind: 'line', x: tt, y: cyc(b.x) },
    { name: 'after', kind: 'line', x: tt, y: cyc(a.x) },
  ],
  xDomain: [0, 1], yDomain: [-3, 3], yTicks: [-3, -2, -1, 0, 1, 2, 3],
  desc: `With every harmonic taken in phase, the current peaks at ${out.peakBefore} times the fundamental before the filter and ${out.peakAfter} after; the crest factor is ${out.crestBefore} before and ${out.crestAfter} after, against 1.414 for a pure sine.`,
  height: 280,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'harmonics', figure(fig1, 'Figure 1. The seven odd harmonics of the paper\'s simulated LED-bulb current, before (black) and after (coloured) the filter, rebuilt as a waveform and read back with the FFT workbench\'s spectrum maths. The read-back sizes equal the inputs to 12 digits.'));
  md = inject(md, 'cycle', figure(fig2, 'Figure 2. One 50 Hz cycle of the same current if every harmonic is taken as a sine in phase with the fundamental (our assumption: the paper gives sizes, not phases).'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
