// Figures for src/blog/discoveries/lock-in-amplifier-cascaded-one-pole-iir-cutoff-0-64-fc-noise-bandwidth.md,
// made with the maths of the FIR/IIR filter designer (src/lib/sci/eng-dfilter.ts) and the Analog filter designer
// (src/lib/sci/eng-filter.ts).
// Run: node scripts/blog-figures/lock-in-amplifier-cascaded-one-pole-iir-cutoff-0-64-fc-noise-bandwidth.mjs
import fs from 'node:fs';
import { freqzAt } from '../../src/lib/sci/eng-dfilter.ts';
import { minOrder, stages, response } from '../../src/lib/sci/eng-filter.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/lock-in-amplifier-cascaded-one-pole-iir-cutoff-0-64-fc-noise-bandwidth.md', import.meta.url);

// Inputs from the paper: Harvie, A. J. and de Mello, J. C. (2023), Front. Sens. 4: 1102176,
// doi:10.3389/fsens.2023.1102176 (CC BY 4.0). Its own numbers: digitisation rate 200 kHz, an analogue unity-gain
// low-pass at 94 kHz, and two identical exponential (one-pole IIR) stages sharing the coefficient alpha, with
// alpha = cos(gamma) - 1 + sqrt(cos^2(gamma) - 4 cos(gamma) + 3), gamma = 2*pi*fc/fd.
const FD = 200_000;     // Hz, digitisation rate
const FA = 94_000;      // Hz, analogue low-pass corner

/** The paper's own coefficient formula. */
const alphaOf = (fc, fd = FD) => { const g = (2 * Math.PI * fc) / fd; const c = Math.cos(g); return c - 1 + Math.sqrt(c * c - 4 * c + 3); };
/** Magnitude of one exponential stage y[n] = a x[n] + (1-a) y[n-1], from the digital filter designer's freqzAt. */
const oneStage = (fc, f, fd = FD) => { const a = alphaOf(fc, fd); const [re, im] = freqzAt([a], [1, -(1 - a)], (2 * Math.PI * f) / fd); return Math.hypot(re, im); };
const db = (x) => 20 * Math.log10(x);

// --- Where the cascade is really 3 dB down ---
function cascadeF3(fc) {
  let lo = fc / 100, hi = fc;
  for (let i = 0; i < 300; i++) { const m = Math.sqrt(lo * hi); (db(oneStage(fc, m) ** 2) > -3 ? (lo = m) : (hi = m)); }
  return Math.sqrt(lo * hi);
}
// --- Equivalent noise bandwidth of the cascade: integral of |H|^2 df, with |H|^2 = |H1|^4 ---
function enbw(fc, n = 200_000) {
  const dfq = FD / 2 / n; let s = 0;
  for (let i = 0; i < n; i++) { const f = (i + 0.5) * dfq, m2 = oneStage(fc, f) ** 2; s += m2 * m2 * dfq; }
  return s;
}

const FCS = [1, 10, 100, 1000];
const f3s = FCS.map((fc) => ({ fc, alpha: alphaOf(fc), oneAt: db(oneStage(fc, fc)), twoAt: db(oneStage(fc, fc) ** 2), f3: cascadeF3(fc), enbw: enbw(fc) }));

// --- Figure 1: one stage against the pair ---
const xs = Array.from({ length: 201 }, (_, i) => -1.5 + (i / 200) * 2.5); // log10(f/fc)
const FC = 100;
const fig1 = chart({
  title: 'One exponential stage, and two of them',
  xLabel: 'Frequency ÷ the stated cut-off', yLabel: 'Gain (dB)',
  series: [
    { name: 'One stage', kind: 'line', x: xs, y: xs.map((l) => +db(oneStage(FC, FC * 10 ** l)).toFixed(3)) },
    { name: 'Two identical stages', kind: 'line', x: xs, y: xs.map((l) => +db(oneStage(FC, FC * 10 ** l) ** 2).toFixed(3)) },
  ],
  xDomain: [-1.5, 1], yDomain: [-50, 3],
  xTicks: [0.03, 0.1, 0.3, 1, 3, 10].map(Math.log10), xFmt: (t) => String(+(10 ** t).toPrecision(2)),
  hlines: [{ y: -3.0103, text: '−3 dB' }, { y: -6.0206, text: '−6 dB' }],
  vlines: [{ x: Math.log10(cascadeF3(FC) / FC), text: `the pair's real −3 dB, ${(cascadeF3(FC) / FC).toFixed(3)}×`, left: true, dy: 120 }],
  desc: `An exponential low-pass set by the paper's own coefficient formula is 3.01 dB down at the stated cut-off. Two of them in series are 6.02 dB down there, and reach 3 dB down at ${(cascadeF3(FC) / FC).toFixed(4)} times the stated cut-off.`,
  height: 300,
});

// --- Figure 2: the analogue anti-aliasing filter's problem ---
// A signal at f > fd/2 folds to fd - f. The lowest input frequency that lands inside the pass band (below the
// corner fc) is fd - fc, so that is where the analogue filter has to do its work.
const corners = Array.from({ length: 160 }, (_, i) => 10_000 + (i / 159) * 89_000);
const orderFor = (atten) => corners.map((fc) => minOrder('butter', 0, atten, (FD - fc) / fc));
const fig2 = chart({
  title: 'Butterworth order needed to stop the first alias',
  xLabel: 'Analogue corner frequency (kHz), sampling at 200 kHz', yLabel: 'Lowest order that works',
  series: [
    { name: '40 dB rejection', kind: 'line', x: corners.map((f) => f / 1000), y: orderFor(40) },
    { name: '20 dB rejection', kind: 'line', x: corners.map((f) => f / 1000), y: orderFor(20) },
  ],
  xDomain: [10, 99], yDomain: [0, 42],
  vlines: [{ x: FA / 1000, text: 'the paper\'s 94 kHz', left: true, dy: 0 }],
  desc: `The lowest Butterworth order that gives 20 or 40 dB at the first frequency that aliases into the pass band, against the analogue corner frequency. At the paper's 94 kHz corner it is ${minOrder('butter', 0, 40, (FD - FA) / FA)} for 40 dB.`,
  height: 290,
});

// Attenuation an ordinary order-n Butterworth at 94 kHz actually gives at the first alias frequency.
const attenAt = (n, f) => { const st = stages(n, 'butter'); const r = response(st, 'lp', 2 * Math.PI * FA, 2 * Math.PI * f); return db(Math.hypot(r.re, r.im)); };

console.log(JSON.stringify({
  cascade: f3s.map((r) => ({ fc: r.fc, alpha: +r.alpha.toPrecision(6), oneStageAtFc: +r.oneAt.toFixed(4), pairAtFc: +r.twoAt.toFixed(4), pairF3: +r.f3.toPrecision(6), ratio: +(r.f3 / r.fc).toFixed(5), enbw: +r.enbw.toPrecision(6), enbwOverFc: +(r.enbw / r.fc).toFixed(5) })),
  continuousLimit: +Math.sqrt(Math.SQRT2 - 1).toFixed(5),
  piOver4: +(Math.PI / 4).toFixed(5),
  nominalVsReal: { paperSaysEffectiveBandwidth: '2 × fc', realEnbwOfPair: '(π/2) × fc for the two-sided detection band', ratio: +(2 / (Math.PI / 2)).toFixed(4), ampFactor: +Math.sqrt(2 / (Math.PI / 2)).toFixed(4) },
  alias: {
    firstAliasHz: FD - FA,
    orderFor40dB: minOrder('butter', 0, 40, (FD - FA) / FA),
    orderFor20dB: minOrder('butter', 0, 20, (FD - FA) / FA),
    attenAt106k: [1, 2, 4, 6, 8].map((n) => [n, +attenAt(n, FD - FA).toFixed(2)]),
    ifCornerWere50k: { orderFor40dB: minOrder('butter', 0, 40, (FD - 50_000) / 50_000), orderFor20dB: minOrder('butter', 0, 20, (FD - 50_000) / 50_000) },
  },
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'cascade', figure(fig1, 'Figure 1. The paper\'s coefficient formula puts one exponential stage 3.01 dB down at the stated cut-off, so the pair is 6.02 dB down there. The pair reaches −3 dB at 0.642 times the stated cut-off. Drawn with the FIR/IIR filter designer\'s frequency-response routine at a 200 kHz sample rate.'));
  md = inject(md, 'alias', figure(fig2, 'Figure 2. The lowest Butterworth order that gives 20 or 40 dB of rejection at the first frequency that folds into the pass band, against the analogue corner frequency, for 200 kHz sampling. Worked out with the Analog filter designer\'s minimum-order formula.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
