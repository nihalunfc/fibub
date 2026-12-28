// Figures for src/blog/discoveries/moon-soil-supernova-dust-iron-60-plutonium-244-decay-and-100-million-year-record-checked.md,
// made with the maths of the Decay calculator (src/lib/sci/decay.ts) and the Diffusion calculator (src/lib/sci/diffusion.ts).
// Run: node scripts/blog-figures/moon-soil-supernova-dust-iron-60-plutonium-244-decay-and-100-million-year-record-checked.mjs
import fs from 'node:fs';
import { decay, timeTo, countFactor } from '../../src/lib/sci/decay.ts';
import { diffLength } from '../../src/lib/sci/diffusion.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/moon-soil-supernova-dust-iron-60-plutonium-244-decay-and-100-million-year-record-checked.md', import.meta.url);
// Costello et al. (2026), PRL 137, 071005 (numbers read from the arXiv version, 2604.09524). Times and half-lives in Myr.
const HALF = { 'iron-60': 2.62, 'hafnium-182': 8.90, 'curium-247': 15.6, 'iodine-129': 16.1, 'plutonium-244': 80.0 };
const FE = [[2.3, 3.6e7], [7.3, 1.1e7]], PU = [[2.3, 1.7e3], [7.3, 5.0e2]], RATIO = 4.7e-5, FLUX = 246;

const left = (t, h) => decay(1, t, h);
/** Atoms per cm² left today after a steady rain of FLUX atoms/cm²/Myr that began T Myr ago. */
const steady = (T) => FLUX * T * countFactor(T, HALF['plutonium-244']);
const fe = FE.map(([t, f]) => f * left(t, 2.62)), pulses = PU.reduce((s, [t, f]) => s + f * left(t, 80), 0);
let lo = 1, hi = 20; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (steady(m) < pulses) lo = m; else hi = m; }
console.log(JSON.stringify({
  left: Object.entries(HALF).map(([n, h]) => [n, ...[2.3, 7.3, 10, 50, 100].map((t) => left(t, h)), timeTo(1, 0.01, h)]),
  fe, oldShare: fe[1] / (fe[0] + fe[1]), fe100: 3.6e7 * left(100, 2.62),
  half226: FE.map(([t]) => [left(t, 2.26), left(t, 2.26) / left(t, 2.62)]), half260: left(7.3, 2.60) / left(7.3, 2.62),
  puFromRatio: FE.map(([, f]) => f * RATIO), ratioGrowth: FE.map(([t]) => left(t, 80) / left(t, 2.62)), ratioDoubling: 1 / (1 / 2.62 - 1 / 80),
  pulses, steady10: steady(10), steady80: steady(80), arrived80: FLUX * 80, sameTotalAt: lo, depthRatio: diffLength(1, 80) / diffLength(1, 10),
}, (_, v) => (typeof v === 'number' ? +v.toPrecision(5) : v), 1));

const ts = Array.from({ length: 41 }, (_, i) => i * 2.5);
const fig1 = chart({
  title: 'How much is left after a given time', xLabel: 'Time since the dust landed (million years)', yLabel: 'Share left',
  series: [['plutonium-244', 'var(--c-blog)', ''], ['iodine-129', 'var(--c-tools)', ''], ['hafnium-182', 'var(--ink)', '6 4'], ['iron-60', 'var(--ink)', '']].map(([n, colour, dash]) => {
    const p = ts.map((t) => [t, Math.log10(left(t, HALF[n]))]).filter(([, y]) => y >= -6);
    return { name: n, x: p.map((q) => q[0]), y: p.map((q) => +q[1].toFixed(3)), colour, dash: dash || undefined };
  }),
  xDomain: [0, 100], yDomain: [-6, 0], yTicks: [0, -2, -4, -6], yFmt: (t) => ({ 0: 'all', '-2': '1/100', '-4': '1/10⁴', '-6': '1/10⁶' })[t], hlines: [{ y: -2 }],
  desc: 'On a logarithmic scale iron-60 falls below one part in a hundred after 17 million years and one in a million after 52. Plutonium-244 still keeps 42 per cent after 100 million years.', height: 310,
});
const Ts = Array.from({ length: 51 }, (_, i) => i * 2);
const fig2 = chart({
  title: 'Plutonium-244 left in the soil today', xLabel: 'How long ago the steady rain began (million years)', yLabel: 'Atoms per cm²',
  series: [
    { name: 'steady rain', x: Ts, y: Ts.map((t) => Math.round(steady(t))) },
    { name: 'the paper’s 10 and 80 million year cases', kind: 'dots', size: 5, colour: 'var(--ink)', x: [10, 80], y: [Math.round(steady(10)), Math.round(steady(80))] },
  ],
  xDomain: [0, 100], yDomain: [0, 18000], yFmt: (t) => t.toLocaleString('en-US'), hlines: [{ y: Math.round(pulses), text: 'two supernova bursts only' }],
  desc: 'The total from a steady rain climbs with its length. A rain of 10 million years leaves about 2,360 atoms per square centimetre, close to the 2,140 left by two bursts. A rain of 80 million years leaves about 14,200.', height: 300,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'left', figure(fig1, 'Figure 1. Share of each isotope left, using the half-lives printed in the paper. The scale is logarithmic: each step down is 100 times less. The dashed line marks 1 %.'));
  md = inject(md, 'histories', figure(fig2, 'Figure 2. Total plutonium-244 left today, at all depths together. The steady rate, 246 atoms per cm² per million years, and the two bursts are the paper’s inputs. The totals are our calculation.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
