// Figures for src/blog/discoveries/dynamic-vibration-absorber-series-parallel-normal-mode-frequencies.md,
// made with the maths of the Coupled oscillators tool (src/lib/sci/phcoupled.ts: normalModes and jacobiEigen).
// Run: node scripts/blog-figures/dynamic-vibration-absorber-series-parallel-normal-mode-frequencies.mjs
import fs from 'node:fs';
import { normalModes, jacobiEigen } from '../../src/lib/sci/phcoupled.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/dynamic-vibration-absorber-series-parallel-normal-mode-frequencies.md', import.meta.url);

// Inputs from the paper: Jabbar, Rao and Khafaji (2024), ETASR 14(5): 16624-16639, doi:10.48084/etasr.7990 (CC BY 4.0).
// Table III baseline row: M1 = 0.01 kg, M2 = 0.002 kg, M3 = 2.0e-4 kg, K1 = 39.438 N/m, K2 = 7.887 N/m, K3 = 0.788 N/m.
const M = [0.01, 0.002, 2.0e-4];
const K1 = 39.438, K2 = 7.887, K3 = 0.788;
// The paper's Table I, both columns (Hz).
const PAPER = { reference: [7.4794, 10.323, 12.922], current: [7.9216, 9.99, 12.608] };

/** Mode frequencies (Hz) of the PARALLEL (star) layout: M2 and M3 each hang on M1 by their own spring.
 *  Built from the same mass-normalised eigenproblem the Coupled oscillators tool solves, with its own Jacobi solver. */
function parallelHz(m, k1, k2, k3) {
  const K = [[k1 + k2 + k3, -k2, -k3], [-k2, k2, 0], [-k3, 0, k3]];
  const s = m.map((x) => 1 / Math.sqrt(x));
  const A = K.map((row, i) => row.map((v, j) => v * s[i] * s[j]));
  const e = jacobiEigen(A);
  const order = e.values.map((v, i) => i).sort((a, b) => e.values[a] - e.values[b]);
  return order.map((i) => {
    const w = Math.sqrt(Math.max(0, e.values[i]));
    // eigenvectors are the columns of e.vectors; undo the mass scaling to get the physical mode shape
    const raw = m.map((_, r) => e.vectors[r][i] * s[r]);
    const big = raw.reduce((p, c) => (Math.abs(c) > Math.abs(p) ? c : p), 0);
    return { omega: w, f: w / (2 * Math.PI), shape: raw.map((v) => v / big) };
  });
}

// The SERIES (chain) layout is exactly the tool's 'fixed-free' chain: wall-K1-M1-K2-M2-K3-M3.
const series = normalModes(M, [K1, K2, K3], 'fixed-free');
const parallel = parallelHz(M, K1, K2, K3);

// Each spring-mass pair on its own, for the degeneracy point.
const alone = [Math.sqrt(K1 / M[0]), Math.sqrt(K2 / M[1]), Math.sqrt(K3 / M[2])].map((w) => w / (2 * Math.PI));

// Figure 1: how the three parallel-layout frequencies move as the first absorber's mass M2 grows.
const m2s = Array.from({ length: 221 }, (_, i) => 0.0005 * Math.exp((i / 220) * Math.log(0.12 / 0.0005)));
const sweep = m2s.map((m2) => parallelHz([M[0], m2, M[2]], K1, K2, K3).map((x) => x.f));
const fig1 = chart({
  title: 'Three modes as the absorber mass grows (parallel layout)',
  xLabel: 'First absorber mass M₂ (kg)', yLabel: 'Natural frequency (Hz)',
  series: [0, 1, 2].map((j) => ({ name: `Mode ${j + 1}`, kind: 'line', x: m2s, y: sweep.map((r) => +r[j].toFixed(4)) })),
  xDomain: [0.0005, 0.12], yDomain: [0, 16],
  hlines: [{ y: +alone[0].toFixed(3), text: 'each pair alone, ≈9.99 Hz' }],
  vlines: [{ x: 0.002, text: 'baseline', dy: 0 }, { x: 0.068, text: 'optimised', dy: 14 }],
  desc: `The three natural frequencies of the parallel three-mass absorber as M2 runs from 0.5 g to 120 g. At the paper's baseline M2 of 2 g they are ${parallel.map((p) => p.f.toFixed(2)).join(', ')} Hz.`,
  height: 290,
});

// Figure 2: mode shapes of the two layouts at the paper's baseline numbers.
const idx = [1, 2, 3];
const fig2 = chart({
  title: 'Mode shapes at the baseline numbers',
  xLabel: 'Mass (1 = primary, 2 and 3 = absorbers)', yLabel: 'Relative displacement',
  series: [
    ...parallel.map((p, j) => ({ name: j === 0 ? 'Parallel' : '', noLegend: j > 0, kind: 'line', x: idx, y: p.shape.map((v) => +v.toFixed(4)), colour: 'var(--c-blog)', label: { text: `${p.f.toFixed(2)} Hz`, at: [2, p.shape[1]], dx: 7, dy: j === 0 ? 14 : -5 } })),
    ...series.map((p, j) => ({ name: j === 0 ? 'Series' : '', noLegend: j > 0, kind: 'line', dash: '4 3', x: idx, y: p.shape.map((v) => +(v / p.shape.reduce((a, c) => (Math.abs(c) > Math.abs(a) ? c : a), 0)).toFixed(4)), colour: 'var(--c-tools)' })),
  ],
  xDomain: [0.9, 3.1], yDomain: [-1.25, 1.25], xTicks: [1, 2, 3], hlines: [{ y: 0, text: '' }],
  desc: 'Mode shapes of the parallel and series layouts at the paper\'s baseline masses and stiffnesses. The light absorbers move much further than the primary mass in every mode.',
  height: 280,
});

const rows = [0, 1, 2].map((j) => ({
  mode: j + 1,
  paperReference: PAPER.reference[j], seriesTool: +series[j].f.toFixed(4),
  paperCurrent: PAPER.current[j], parallelTool: +parallel[j].f.toFixed(4),
}));
console.log(JSON.stringify({
  alone: alone.map((f) => +f.toFixed(4)),
  rows,
  seriesShapes: series.map((s) => s.shape.map((v) => +v.toFixed(4))),
  parallelShapes: parallel.map((s) => s.shape.map((v) => +v.toFixed(4))),
  periods: parallel.map((s) => +(1 / s.f).toFixed(5)),
  optimised: parallelHz([M[0], 0.068, 0.033467], 39.538, 7.987, 0.888).map((s) => +s.f.toFixed(4)),
  optimisedSeries: normalModes([M[0], 0.068, 0.033467], [39.538, 7.987, 0.888], 'fixed-free').map((s) => +s.f.toFixed(4)),
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'sweep', figure(fig1, 'Figure 1. The three natural frequencies of the parallel layout as the first absorber mass runs from 0.5 g to 120 g, worked out with the Coupled oscillators tool\'s eigenvalue solver from the paper\'s stiffnesses. The dashed line is the frequency each spring-mass pair would have on its own.'));
  md = inject(md, 'shapes', figure(fig2, 'Figure 2. Mode shapes for the same masses and springs in the two layouts, each scaled so its largest displacement is 1. Solid lines with their frequencies: both absorbers hung on the primary mass (parallel). Dashed: the three masses in a line (series). Mass 1 is the primary mass, masses 2 and 3 the absorbers.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
