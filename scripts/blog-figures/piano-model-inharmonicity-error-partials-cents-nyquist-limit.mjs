// Figures for src/blog/discoveries/piano-model-inharmonicity-error-partials-cents-nyquist-limit.md, made with the
// maths of the Instrument harmonics analyser (src/lib/sci/harmonics.ts: synth, spectrum, peaks, fundamental,
// harmonicSeries, noteOf), which implements the stiff-string partial formula f_n = n f0 sqrt(1 + B n^2).
// Run: node scripts/blog-figures/piano-model-inharmonicity-error-partials-cents-nyquist-limit.mjs
import fs from 'node:fs';
import { synth, spectrum, peaks, fundamental, harmonicSeries, noteOf } from '../../src/lib/sci/harmonics.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/piano-model-inharmonicity-error-partials-cents-nyquist-limit.md', import.meta.url);

// Inputs: Simionato, Fasciani and Holm (2024), Front. Signal Process. 3: 1276748, doi:10.3389/frsip.2023.1276748 (CC BY 4.0).
const B = 8.63e-3;            // mean inharmonicity coefficient over the data set
const MSE_B = 9.34e-6;        // mean squared error in B, unseen-key split
const RMSE_B = Math.sqrt(MSE_B);
const COUNT = 24;             // partials modelled
const FS = 24000;             // model sample rate; Nyquist 12 kHz
const NYQ = FS / 2;
const KEYS = Array.from({ length: 24 }, (_, i) => 48 + i); // C3 to B4
const f0of = (m) => 440 * 2 ** ((m - 69) / 12);            // the paper's own formula

// Partial frequency and the cents a change in B costs.
const partial = (n, f0, b) => n * f0 * Math.sqrt(1 + b * n * n);
const centsFromB = (n, b1, b2) => 600 * Math.log2((1 + b2 * n * n) / (1 + b1 * n * n));
// How many of the 24 partials fit under Nyquist.
const fitting = (f0, b) => { let last = 0; for (let n = 1; n <= COUNT; n++) if (partial(n, f0, b) < NYQ) last = n; return last; };

const NS = Array.from({ length: COUNT }, (_, i) => i + 1);
const fig1 = chart({
  title: 'What a 35 % error in B costs, partial by partial',
  xLabel: 'Partial number n', yLabel: 'Frequency shift (cents)',
  series: [
    { name: 'B error +3.056 × 10⁻³', kind: 'line', x: NS, y: NS.map((n) => +centsFromB(n, B, B + RMSE_B).toFixed(2)), colour: 'var(--c-blog)' },
    { name: 'B error −3.056 × 10⁻³', kind: 'line', x: NS, y: NS.map((n) => +centsFromB(n, B, Math.max(0, B - RMSE_B)).toFixed(2)), colour: 'var(--c-tools)' },
  ],
  xDomain: [1, COUNT], yDomain: [-260, 260], xTicks: [1, 4, 8, 12, 16, 20, 24], yTicks: [-200, -100, -5, 0, 5, 100, 200],
  hlines: [{ y: 0, text: '' }, { y: 100, text: 'one semitone' }, { y: -100, text: '' }],
  desc: 'The cents by which each stiff-string partial moves when the inharmonicity coefficient is changed by the paper\'s root-mean-square error of 0.003056, about a mean of 0.00863. The fundamental moves 2.6 cents, the 24th partial about 224.',
  height: 300,
});

const fig2 = chart({
  title: 'How many of the 24 modelled partials fit under 12 kHz',
  xLabel: 'MIDI note number (C3 = 48 to B4 = 71)', yLabel: 'Partials below the Nyquist frequency',
  series: [
    { name: 'Harmonic string (B = 0)', kind: 'step', x: KEYS, y: KEYS.map((m) => fitting(f0of(m), 0)), colour: 'var(--c-tools)' },
    { name: `Mean inharmonicity (B = ${B})`, kind: 'step', x: KEYS, y: KEYS.map((m) => fitting(f0of(m), B)), colour: 'var(--c-blog)' },
  ],
  xDomain: [48, 71], yDomain: [10, 26], xTicks: [48, 52, 56, 60, 64, 68, 71], yTicks: [12, 14, 16, 18, 20, 22, 24],
  vlines: [{ x: 56, text: 'first key to lose one', dy: 0 }],
  desc: 'Across the paper\'s key range all 24 harmonics of a perfectly harmonic string fit below 12 kHz, but with the data set\'s mean inharmonicity the count falls from 24 to 14.',
  height: 290,
});

// Independent check from the spectrum itself: synthesise each note and ask the tool how many partials it finds.
const recov = [[48, 'C3'], [60, 'C4'], [71, 'B4']].map(([m, name]) => {
  const f0 = f0of(m);
  const x = synth(FS, 1.2, f0, { B, count: COUNT, amp: (n) => 1 / n, noise: 0.001, seed: 11 });
  const sp = spectrum(x, FS, 16384, 'hann', 0, Math.round(FS));
  const ps = peaks(sp, { floorDb: 60 });
  const auto = fundamental(ps);
  const fit = harmonicSeries(ps, f0, COUNT, NYQ);     // fundamental typed in, as the tool allows
  const found = Math.max(...fit.harmonics.filter((h) => h.f != null).map((h) => h.n));
  return { name, f0, auto, autoCents: 1200 * Math.log2(auto / f0), f0fit: fit.f0, Bfit: fit.B, found, formula: fitting(f0, B) };
});

// The tool's own example tone (110 Hz, B = 3e-4) through the exact tool path, for "Check it yourself".
const ex = (() => {
  const t = synth(44100, 2, 110, { B: 0.0003, count: 24, amp: (n) => 0.5 / n ** 1.2, noise: 0.004, seed: 3 });
  let mx = 0; for (const v of t) mx = Math.max(mx, Math.abs(v));
  const x = Float64Array.from(t, (v) => (v * 0.8) / mx);
  const sp = spectrum(x, 44100, 16384, 'hann', Math.round(0.1 * 44100), 44100);
  const ps = peaks(sp, { floorDb: 60 }), f0 = fundamental(ps);
  const out = {};
  for (const H of [16, 24]) { const f = harmonicSeries(ps, f0, H, 22050); out[H] = { f0: f.f0, B: f.B, found: f.found, cents: [1, 8, 16, 24].map((n) => f.harmonics[n - 1]?.cents ?? null) }; }
  return { auto: f0, autoCents: 1200 * Math.log2(f0 / 110), note: noteOf(out[16].f0), ...out };
})();

console.log(JSON.stringify({
  rmseB: RMSE_B, rmseSharePct: (100 * RMSE_B) / B,
  cents: [1, 2, 4, 8, 12, 16, 20, 24].map((n) => [n, +centsFromB(n, B, B + RMSE_B).toFixed(1)]),
  nyquist: { b0AllFit: KEYS.every((m) => fitting(f0of(m), 0) === COUNT), harm24ofB4: COUNT * f0of(71), firstLoss: KEYS.find((m) => fitting(f0of(m), B) < COUNT), table: [48, 56, 60, 71].map((m) => [m, +f0of(m).toFixed(2), +partial(COUNT, f0of(m), B).toFixed(0), fitting(f0of(m), B)]) },
  recov, example: ex,
  fft: { needForTwoHz: FS / 2, seconds: (FS / 2) / FS, windows: [512, 1024, 2048].map((n) => [n, +(FS / n).toFixed(2)]) },
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'cents', figure(fig1, 'Figure 1. Changing the inharmonicity coefficient by the paper\'s root-mean-square error of 3.056 × 10⁻³, about the data set\'s mean of 8.63 × 10⁻³, and reading the result in cents for each of the 24 modelled partials. Computed from the stiff-string formula the Instrument harmonics analyser uses.'));
  md = inject(md, 'nyq', figure(fig2, 'Figure 2. How many of the model\'s 24 partials fall below the 12 kHz Nyquist frequency of its 24 kHz working rate, across its own C3-to-B4 key range, with and without the data set\'s mean inharmonicity. A computation from the paper\'s stated parameters.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
