// Figures for src/blog/discoveries/altermagnet-chiral-magnon-splitting-from-published-exchange-constants.md,
// made with the linear spin-wave maths of the Chiral magnon bands tool (src/lib/sci/amagnon.ts) on the
// k-path of the Altermagnet band explorer (src/lib/sci/amband.ts).
// Run: node scripts/blog-figures/altermagnet-chiral-magnon-splitting-from-published-exchange-constants.mjs
import fs from 'node:fs';
import * as AMG from '../../src/lib/sci/amagnon.ts';
import { kPath } from '../../src/lib/sci/amband.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/altermagnet-chiral-magnon-splitting-from-published-exchange-constants.md', import.meta.url);

// ---- Values read from the paper: Garcia-Gassull L, Razpopov A, Stavropoulos PP, Mazin II and Valenti R (2026),
// npj Spintronics 4: 9, doi:10.1038/s44306-025-00125-9 (CC BY 4.0). Nearest-neighbour J1 = 8.52 meV and the two
// next-nearest in-plane couplings J2,a = 2.50 and J2,b = 2.94 meV (all antiferromagnetic, TEMA at U = 2 eV,
// J_H = 1 eV); S = 5/2 for high-spin Mn2+; single-ion anisotropy about 10 ueV per Mn.
const J1 = 8.52, J2A = 2.5, J2B = 2.94, S = 2.5, K = 0.010;   // meV
// The tool's convention: same-sublattice couplings are ferromagnetic when positive, so the paper's
// antiferromagnetic J2 enter with a minus sign.
const MODEL = { J1, Ja: -J2A, Jb: -J2B, K, S };

const bands = kPath(36);
const upper = bands.pts.map((p) => Math.max(...AMG.modes(MODEL, p.kx, p.ky)));
const lower = bands.pts.map((p) => Math.min(...AMG.modes(MODEL, p.kx, p.ky)));
const split = bands.pts.map((p) => { const [a, b] = AMG.modes(MODEL, p.kx, p.ky); return a - b; });
const closedSplit = bands.pts.map((p) => 2 * S * (MODEL.Ja - MODEL.Jb) * (Math.cos(p.ky) - Math.cos(p.kx)));

const at = (kx, ky) => AMG.modes(MODEL, kx, ky);
const gap = AMG.gapGamma(MODEL);
const maxSplit = AMG.maxSplit(MODEL, 240);
const closedMax = 4 * S * (J2B - J2A);
let bandMax = 0;
for (let j = 0; j <= 400; j++) for (let i = 0; i <= 400; i++) {
  const kx = -Math.PI + (2 * Math.PI * i) / 400, ky = -Math.PI + (2 * Math.PI * j) / 400;
  for (const e of at(kx, ky)) if (e > bandMax) bandMax = e;
}
// Stability: the collinear state survives while J2a + J2b < J1 + K/2, because the M-point energy is
// S(4 J1 + 2K - 4(J2a + J2b)) and B(k) vanishes there.
const mPoint = (f) => S * (4 * J1 + 2 * K - 4 * f * (J2A + J2B));
let lo = 1, hi = 10;
for (let i = 0; i < 60; i++) { const f = (lo + hi) / 2; AMG.stability({ ...MODEL, Ja: -J2A * f, Jb: -J2B * f }, 96).stable ? (lo = f) : (hi = f); }

console.log(JSON.stringify({
  modes: { Y: at(0, Math.PI), G: at(0, 0), X: at(Math.PI, 0), M: at(Math.PI, Math.PI) },
  gap, gapClosed: 2 * S * Math.sqrt(K * (4 * J1 + K)), amplify: gap / K,
  maxSplit, closedMax, bandMax,
  ratios: { overJ1: closedMax / J1, overJtilde: closedMax / (J1 - J2A - J2B), overGap: closedMax / gap, overBandMax: closedMax / bandMax },
  jTilde: J1 - J2A - J2B,
  gapVsK: [0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1].map((k) => [k, AMG.gapGamma({ ...MODEL, K: k })]),
  stability: { critFactor: lo, critSum: lo * (J2A + J2B), limit: J1 + K / 2, actualSum: J2A + J2B, fraction: (J2A + J2B) / (J1 + K / 2), mPointHere: mPoint(1) },
  signInvariant: AMG.maxSplit({ ...MODEL, Ja: J2A, Jb: J2B }, 240).d,
}, null, 1));

// ---- Figure 1: the two chiral magnon branches along Y-Gamma-X-M-Gamma.
const fig1 = chart({
  title: 'Chiral magnon branches from the published exchange constants',
  xLabel: 'Wave vector along Y – Γ – X – M – Γ', yLabel: 'Magnon energy (meV)',
  desc: 'The two magnon branches of the published spin model along the zone path. They are degenerate at Gamma and M and split by 4.40 meV at X and Y.',
  series: [
    { name: 'Raises Sᶻ (β)', x: bands.pts.map((p) => p.x), y: upper, kind: 'line', colour: 'var(--c-blog)' },
    { name: 'Lowers Sᶻ (α)', x: bands.pts.map((p) => p.x), y: lower, kind: 'line', colour: 'var(--c-tools)', dash: '5 4' },
  ],
  xTicks: bands.ticks.map((t) => t.at), xFmt: (v) => (bands.ticks.find((t) => Math.abs(t.at - v) < 1e-6) ?? { label: '' }).label,
  xDomain: [0, bands.length], yDomain: [0, 66], height: 300,
});

// ---- Figure 2: the splitting itself, against the closed form.
const fig2 = chart({
  title: 'The chirality splitting and its closed form',
  xLabel: 'Wave vector along Y – Γ – X – M – Γ', yLabel: 'ωα − ωβ (meV)',
  desc: 'The difference between the two magnon branches along the zone path, and the closed form 2 S (Ja minus Jb)(cos ky minus cos kx). They coincide exactly, which is why the splitting does not depend on J1 or on the anisotropy.',
  series: [
    { name: 'From the full spin-wave solution', x: bands.pts.map((p) => p.x), y: split, kind: 'line', colour: 'var(--c-blog)' },
    { name: '2S ΔJ₂ (cos kᵧ − cos kₓ)', x: bands.pts.filter((_, i) => i % 4 === 0).map((p) => p.x), y: closedSplit.filter((_, i) => i % 4 === 0), kind: 'dots', size: 2.8, colour: 'var(--ink)' },
  ],
  xTicks: bands.ticks.map((t) => t.at), xFmt: (v) => (bands.ticks.find((t) => Math.abs(t.at - v) < 1e-6) ?? { label: '' }).label,
  xDomain: [0, bands.length], yDomain: [-5.2, 5.2], height: 290,
  hlines: [{ y: closedMax, text: '+4.40 meV' }, { y: -closedMax, text: '−4.40 meV' }],
});

// ---- Figure 3: how hard the gap leans on the single-ion anisotropy.
const Ks = Array.from({ length: 61 }, (_, i) => 10 ** (-3.3 + (i * 1.6) / 60));
const fig3 = chart({
  title: 'The Γ-point gap measures the anisotropy with a square-root lever',
  xLabel: 'Single-ion anisotropy K (meV per spin)', yLabel: 'Gap at Γ (meV)',
  desc: 'The magnon gap at the zone centre against the single-ion anisotropy, on a log-log plot. A 10 microelectronvolt anisotropy gives a 2.92 millielectronvolt gap, 292 times larger.',
  series: [
    { name: 'Gap', x: Ks.map((k) => Math.log10(k)), y: Ks.map((k) => Math.log10(AMG.gapGamma({ ...MODEL, K: k }))), kind: 'line', colour: 'var(--c-blog)' },
  ],
  xFmt: (v) => (10 ** v >= 0.01 ? String(+(10 ** v).toFixed(3)) : (10 ** v).toExponential(0)),
  yFmt: (v) => String(+(10 ** v).toPrecision(2)),
  vlines: [{ x: Math.log10(K), text: 'K = 10 µeV' }],
  hlines: [{ y: Math.log10(gap), text: 'gap 2.92 meV' }],
  height: 290,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'bands', figure(fig1, 'Figure 1. The two chiral magnon branches of the paper’s own spin model, worked out from its three published exchange constants with the Chiral magnon bands tool’s linear spin-wave solution. The branches are degenerate along the zone diagonal and at Γ, and split by 4.40 meV at X and Y.'));
md = inject(md, 'split', figure(fig2, 'Figure 2. The splitting between the branches, from the full solution (line) and from the closed form 2S ΔJ₂ (cos kᵧ − cos kₓ) (dots). They agree everywhere, so the splitting is fixed by the difference of the two next-nearest couplings alone.'));
md = inject(md, 'gap', figure(fig3, 'Figure 3. The zone-centre gap against the single-ion anisotropy, log-log. Because the gap goes as the square root of K times the exchange, the paper’s 10 µeV anisotropy opens a 2.92 meV gap — and reading K back off a measured gap divides the uncertainty in half, in the exponent.'));
fs.writeFileSync(ART, md);
console.log('charts written');
