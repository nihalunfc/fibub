// Figures for src/blog/discoveries/semg-front-end-band-pass-48-482-hz-cascade-audit.md, made with the maths of the
// Analog filter designer (src/lib/sci/eng-filter.ts: stages, response, minOrder, sallenKey).
// Run: node scripts/blog-figures/semg-front-end-band-pass-48-482-hz-cascade-audit.mjs
import fs from 'node:fs';
import { stages, response, minOrder, sallenKey } from '../../src/lib/sci/eng-filter.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/semg-front-end-band-pass-48-482-hz-cascade-audit.md', import.meta.url);
const TAU = 2 * Math.PI;
const dB = (h) => 20 * Math.log10(Math.hypot(h.re, h.im));

// Inputs from the paper: Dao et al. (2026), ETASR 16(1): 32186-32194, doi:10.48084/etasr.16242 (CC BY 4.0).
// Analog front end: band-pass 48 to 482 Hz. Digital: second-order Butterworth band-pass 20 to 500 Hz, then a
// 50 Hz notch, at a 1000 Hz sampling rate. OUR ASSUMPTION: the single-op-amp analog band-pass is one
// first-order high-pass at 48 Hz followed by one first-order low-pass at 482 Hz (the paper gives no parts).
const F_HP = 48, F_LP = 482, F_DHP = 20, F_DLP = 500, FS = 1000;
const one = stages(1, 'butter'); // first-order section, w0 = 1
const two = stages(2, 'butter'); // one second-order section, Q = 0.7071

const analog = (f) => dB(response(one, 'hp', TAU * F_HP, TAU * f)) + dB(response(one, 'lp', TAU * F_LP, TAU * f));
const digital = (f) => dB(response(two, 'hp', TAU * F_DHP, TAU * f)) + dB(response(two, 'lp', TAU * F_DLP, TAU * f));
const total = (f) => analog(f) + digital(f);

// Peak and half-power points of a band-pass response (relative to its own peak).
function band(g, lo0 = 1, hi0 = 5000) {
  let peak = -1e9, fp = 0;
  for (let f = lo0; f <= hi0; f += 0.02) { const v = g(f); if (v > peak) { peak = v; fp = f; } }
  const find = (a, b) => { for (let i = 0; i < 200; i++) { const m = (a + b) / 2; g(m) < peak - 3 ? (a = m) : (b = m); } return (a + b) / 2; };
  return { peak, fp, lo: find(lo0, fp), hi: find(hi0, fp) };
}
const bA = band(analog), bT = band(total);

const FPTS = [5, 10, 20, 30, 48, 50, 60, 100, 150, 200, 300, 400, 482, 500, 518, 600, 800, 1000];
const table = FPTS.map((f) => ({ f, a: analog(f), d: digital(f), t: total(f) }));

// Chart 1: the three responses on a log frequency axis.
const LF = Array.from({ length: 141 }, (_, i) => Math.log10(3) + (i * (Math.log10(2000) - Math.log10(3))) / 140);
const ser = (g) => LF.map((l) => g(10 ** l));
const fig1 = chart({
  title: 'What the sEMG chain really passes',
  xLabel: 'Frequency (Hz)', yLabel: 'Gain (dB)',
  xDomain: [Math.log10(3), Math.log10(2000)], yDomain: [-30, 3],
  xTicks: [0.5, 1, 1.5, 2, 2.5, 3].map((x) => x), xFmt: (t) => String(Math.round(10 ** t)),
  yTicks: [-30, -24, -18, -12, -6, -3, 0],
  hlines: [{ y: -3, text: '−3 dB' }],
  vlines: [{ x: Math.log10(50), text: '50 Hz mains' }],
  series: [
    { name: 'Analog front end (48–482 Hz)', x: LF, y: ser(analog), kind: 'line' },
    { name: 'Digital band-pass (20–500 Hz)', x: LF, y: ser(digital), kind: 'line', dash: '5 3' },
    { name: 'Both together', x: LF, y: ser(total), kind: 'line' },
  ],
  desc: `Gain against frequency for the analog band-pass, the second-order digital band-pass and the two cascaded. The cascade is half-power at ${bT.lo.toFixed(1)} and ${bT.hi.toFixed(0)} Hz, not 20 and 500 Hz.`,
});

// Chart 2: anti-aliasing. How much a low-pass at 482 Hz cuts the frequencies that fold back at fs = 1000 Hz.
const LF2 = Array.from({ length: 111 }, (_, i) => Math.log10(100) + (i * (Math.log10(10000) - Math.log10(100))) / 110);
const lpOrder = (n) => (f) => dB(response(stages(n, 'butter'), 'lp', TAU * F_LP, TAU * f));
const ORDERS = [1, 2, 4, 6];
const needed = minOrder('butter', 1, 40, 518 / F_LP); // 40 dB at the first frequency that folds into the band
const fig2 = chart({
  title: 'Anti-aliasing: a 482 Hz low-pass at 1 kHz sampling',
  xLabel: 'Frequency (Hz)', yLabel: 'Gain (dB)',
  xDomain: [2, 4], yDomain: [-60, 3],
  xTicks: [2, 2.3, 2.5, 2.7, 3, 3.3, 3.5, 3.7, 4], xFmt: (t) => String(Math.round(10 ** t)),
  vlines: [{ x: Math.log10(500), text: 'Nyquist 500 Hz', dy: 14, left: true }],
  hlines: [{ y: -40, text: '−40 dB' }],
  series: ORDERS.map((n) => ({ name: `order ${n}`, x: LF2, y: LF2.map((l) => lpOrder(n)(10 ** l)), kind: 'line' })),
  desc: 'Gain of a Butterworth low-pass with its corner at 482 Hz, for orders 1, 2, 4 and 6, with the 500 Hz Nyquist frequency of a 1 kHz sampling rate marked.',
});

// Sallen-Key parts for proper second-order sections (what the paper would need).
const sk = { lp: sallenKey(two, 'lp', TAU * F_LP, 10e-9)[0], hp: sallenKey(two, 'hp', TAU * F_HP, 100e-9)[0] };

// Frequencies that alias into the band at fs = 1000 Hz, and how little the first-order chain cuts them.
const ALIAS = [518, 600, 700, 800, 1000].map((f) => ({ f, folds: Math.abs(FS - f), cut: analog(f) }));
// Sampling rate that would give 20 dB of anti-alias cut with each order.
const fsFor = (n, att) => 2 * F_LP * 10 ** (att / (20 * n));

const out = {
  bA, bT, table, needed, sk, ALIAS,
  fs20: ORDERS.map((n) => ({ n, fs: fsFor(n, 20) })),
  hp: [5, 10, 20].map((f) => ({ f, first: dB(response(one, 'hp', TAU * F_HP, TAU * f)), second: dB(response(two, 'hp', TAU * F_HP, TAU * f)) })),
  order20at10: minOrder('butter', 1, 20, F_HP / 10),
};
console.log(JSON.stringify(out, null, 1));

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'chain', figure(fig1, `Figure 1. The analog band-pass (corners 48 and 482 Hz), the second-order digital band-pass (20 to 500 Hz) and the two in series, worked out with the Analog filter designer's maths. The cascade is half-power at ${bT.lo.toFixed(1)} Hz and ${bT.hi.toFixed(0)} Hz. The analog topology is our assumption.`));
md = inject(md, 'alias', figure(fig2, `Figure 2. A Butterworth low-pass with its corner at 482 Hz, at orders 1, 2, 4 and 6. At a 1000 Hz sampling rate everything above 500 Hz folds back into the signal, so the curve at 518 Hz and above is what protects the recording.`));
fs.writeFileSync(ART, md);
