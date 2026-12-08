// Figures for src/blog/discoveries/piv-sub-pixel-vectors-read-three-to-twenty-one-per-cent-low.md,
// made with the maths of PIV lite (src/lib/sci/phpiv.ts: synthPair() for the made-up particle pairs, piv() for the
// FFT cross-correlation, the three-point Gaussian sub-pixel fit and the window-shifted second pass).
// Run: node scripts/blog-figures/piv-sub-pixel-vectors-read-three-to-twenty-one-per-cent-low.mjs
import fs from 'node:fs';
import { synthPair, piv } from '../../src/lib/sci/phpiv.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/piv-sub-pixel-vectors-read-three-to-twenty-one-per-cent-low.md', import.meta.url);

// --- Numbers taken from the paper (Pulec et al. 2022, MATEC Web of Conferences 369: 05006, CC BY 4.0) ---
const CAM = [2560, 2160];   // camera, pixels
const AREA_MM = 210;        // length of the measurement area, mm
const WIN = 32;             // interrogation window, pixels
const OVERLAP = 0.25;       // window overlap
const DT = [30e-6, 400e-6]; // laser pulse separation range, s
const QMAX = 800;           // "under 800 m3/h"
const PAIRS = 450;          // double frames averaged per regime

// --- Our assumptions, stated in the article ---
const S_MM = AREA_MM / CAM[0];               // mm per pixel: the 210 mm area spans the long camera axis
const PIPE_D = 0.200;                        // m, DN 200 taken as a 200 mm bore
const AREA_M2 = Math.PI * (PIPE_D / 2) ** 2;
const STEP = Math.round(WIN * (1 - OVERLAP)); // 24 px

// Geometry of the window, in pixels and in m/s.
const px2mps = (d, dt) => (d * S_MM * 1e-3) / dt;
const mps2px = (u, dt) => (u * dt) / (S_MM * 1e-3);
const bulk = (q) => q / 3600 / AREA_M2;      // m3/h to m/s

// --- Measure the tool against known displacements -------------------------------------------------
// One made-up particle pair per displacement, 2.5 px particles at 2 % area density, six random seeds.
const W = 320, H = 256, SEEDS = [3, 7, 11, 19, 23, 31];
const inner = (r) => r.vecs.filter((v) => v.x >= 48 && v.y >= 48 && v.x <= W - 48 && v.y <= H - 48);
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;

const cache = new Map();
function measure(d, passes, diam = 2.5) {
  const key = `${d}|${passes}|${diam}`;
  if (cache.has(key)) return cache.get(key);
  const mu = [], sc = [];
  for (const seed of SEEDS) {
    const { A, B } = synthPair(W, H, 'shift', d, 0.02, diam, seed);
    const us = inner(piv(A, B, WIN, STEP, passes)).map((v) => v.u);
    const m = mean(us);
    mu.push(m);
    sc.push(Math.sqrt(mean(us.map((u) => (u - m) ** 2))));
  }
  const out = { d, got: mean(mu), bias: mean(mu) - d, scatter: mean(sc) };
  cache.set(key, out);
  return out;
}

// Sweep 1: the whole range, to find where the correlation folds.
const SWEEP = [0.1, 0.2, 0.26, 0.4, 0.6, 0.8, 1.2, 1.6, 2.0, 2.587, 3.2, 4, 5.2, 6.4, 8, 9.2, 10.8, 12.4, 13.2, 14.8, 16.4, 17.2, 18.8, 20.4, 22, 23.6];
const s1 = SWEEP.map((d) => measure(d, 1));
const s2 = SWEEP.map((d) => measure(d, 2));

// Sweep 2: the sub-pixel end, where the two passes are identical, for three particle image sizes.
const SMALL = [0.1, 0.15, 0.2, 0.26, 0.3, 0.4, 0.5, 0.6, 0.8, 1.2, 1.6, 2.0, 2.587, 3.2, 4, 5.2, 6.4, 8];
const DIAMS = [1.5, 2.5, 4.0];
const gByDiam = DIAMS.map((dm) => SMALL.map((d) => ({ ...measure(d, 1, dm), diam: dm })));
const g1 = gByDiam[1];
const g2 = SMALL.map((d) => measure(d, 2));
// The gain of the sub-pixel estimator well below one pixel, by particle image diameter.
const GAINS = [1.5, 2.0, 2.5, 3.0, 4.0].map((dm) => ({ diam: dm, gain: measure(0.2, 1, dm).got / 0.2 }));

// Sweep 3: the paper's own flow range, at each of its two pulse separations.
const QS = [25, 50, 75, 100, 125, 150, 185, 220, 280, 350, 450, 550, 650, 800];
const runQ = (dt, passes) => QS.map((q) => {
  const d = mps2px(bulk(q), dt);
  const r = measure(+d.toFixed(4), passes);
  return { q, d, err: (100 * (r.got - d)) / d };
});
const q30a = runQ(DT[0], 1), q30b = runQ(DT[0], 2), q400 = runQ(DT[1], 2);

// --- Figure 1: measured against true displacement --------------------------------------------------
const fig1 = figure(
  chart({
    title: `Displacement a ${WIN} px window recovers`,
    xLabel: 'True displacement (px per frame)',
    yLabel: 'Measured displacement (px)',
    xDomain: [0, 24],
    yDomain: [-18, 24],
    vlines: [{ x: WIN / 4, text: 'quarter rule', left: true }, { x: WIN / 2, text: 'half the window', dy: 16 }],
    series: [
      { name: 'true = measured', x: [0, 24], y: [0, 24], colour: 'var(--muted)', dash: '4 4' },
      { name: 'one pass', x: s1.map((r) => r.d), y: s1.map((r) => r.got), kind: 'dots' },
      { name: 'two passes', x: s2.map((r) => r.d), y: s2.map((r) => r.got), kind: 'dots', colour: 'var(--c-tools)' },
    ],
    desc: 'Measured against true displacement for 32-pixel windows. Both follow the one-to-one line to about 16 px, then collapse to negative values above half the window width.',
  }),
  `PIV lite on made-up particle pairs, 32 px windows every ${STEP} px. Both the plain pass and the window-shifted second pass track the true displacement until it passes half the window (16 px), where the circular FFT correlation folds a shift of d into d − 32.`,
);

// --- Figure 2: relative error, sub-pixel end ------------------------------------------------------
const dBack = mps2px(bulk(QMAX) / 10, DT[0]);
const dBulk = mps2px(bulk(QMAX), DT[0]);
const fig2 = figure(
  chart({
    title: 'How much a window under-reads, by particle image size',
    xLabel: 'True displacement (px per frame)',
    yLabel: 'Error in the mean (%)',
    xDomain: [0, 8],
    yDomain: [-24, 3],
    hlines: [{ y: 0, text: '' }],
    vlines: [
      { x: dBack, text: '0.26 px: backflow at 30 µs' },
      { x: dBulk, text: '2.59 px: 800 m³/h at 30 µs', dy: 16 },
    ],
    series: [
      { name: '1.5 px particles', x: gByDiam[0].map((r) => r.d), y: gByDiam[0].map((r) => (100 * r.bias) / r.d), colour: 'var(--muted)' },
      { name: '2.5 px particles', x: gByDiam[1].map((r) => r.d), y: gByDiam[1].map((r) => (100 * r.bias) / r.d) },
      { name: '4 px particles', x: gByDiam[2].map((r) => r.d), y: gByDiam[2].map((r) => (100 * r.bias) / r.d), colour: 'var(--ink)' },
      { name: '2.5 px, two passes', x: g2.map((r) => r.d), y: g2.map((r) => (100 * r.bias) / r.d), colour: 'var(--c-tools)', dash: '5 3' },
    ],
    desc: 'Relative error of the mean displacement against true displacement for three particle image sizes. Below half a pixel every curve is flat, at 3 per cent low for 1.5 pixel particles and 21 per cent low for 4 pixel particles; above one pixel the window-shifted second pass recovers to a few tenths of a per cent.',
  }),
  'The same measurement as a relative error, for three particle image diameters. Below half a pixel the rounded window shift is zero, so the second pass cannot help and every curve sits at its own fixed under-reading. Averaging more image pairs does not remove it, because it is a bias and not noise.',
);

// --- Figure 3: the paper's flow range at its two pulse separations ---------------------------------
const clip = (v) => Math.max(-40, Math.min(10, v));
const fig3 = figure(
  chart({
    title: 'Error across the rig’s flow range, at both pulse separations',
    xLabel: 'Flow rate (m³/h)',
    yLabel: 'Error in the measured speed (%)',
    xDomain: [0, 800],
    yDomain: [-40, 10],
    hlines: [{ y: 0, text: '' }],
    vlines: [{ x: 185.55, text: '400 µs quarter-rule limit' }],
    series: [
      { name: '30 µs, one pass', x: q30a.map((r) => r.q), y: q30a.map((r) => clip(r.err)) },
      { name: '30 µs, two passes', x: q30b.map((r) => r.q), y: q30b.map((r) => clip(r.err)), colour: 'var(--c-tools)' },
      { name: '400 µs, two passes', x: q400.map((r) => r.q), y: q400.map((r) => clip(r.err)), colour: 'var(--ink)', dash: '5 3' },
    ],
    desc: 'Measured speed error against flow rate for the two stated pulse separations. The 30 microsecond setting is accurate across the whole range with two passes; the 400 microsecond setting is accurate only below about 190 cubic metres an hour and then fails completely.',
  }),
  'Each point is one made-up particle pair at the displacement the rig would produce: bulk speed from the flow rate in a 200 mm bore, turned into pixels with 0.0820 mm per pixel. The 400 µs setting runs out at its quarter-rule limit of 186 m³/h and folds above 371 m³/h; the 30 µs setting costs accuracy at the slow end instead.',
);

// --- Write the figures into the article -----------------------------------------------------------
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'fold', fig1);
md = inject(md, 'bias', fig2);
md = inject(md, 'range', fig3);
fs.writeFileSync(ART, md);

// --- Console report, so every number in the article can be traced back here -----------------------
const f = (v, n = 4) => (+v).toFixed(n);
console.log('scale                ', f(S_MM, 6), 'mm/px   vector spacing', f(STEP * S_MM), 'mm');
console.log('4 mm wall band       ', f(4 / S_MM, 2), 'px =', f(4 / (STEP * S_MM), 3), 'vector rows');
console.log('vectors per frame    ', Math.floor((CAM[0] - WIN) / STEP) + 1, 'x', Math.floor((CAM[1] - WIN) / STEP) + 1);
for (const dt of DT) console.log(`dt ${(dt * 1e6).toFixed(0)} us  quarter`, f(px2mps(WIN / 4, dt)), 'm/s  fold', f(px2mps(WIN / 2, dt)), 'm/s  quarter-rule flow', f(px2mps(WIN / 4, dt) * AREA_M2 * 3600, 2), 'm3/h');
console.log('bulk at 800 m3/h     ', f(bulk(QMAX), 5), 'm/s  =', f(dBulk), 'px at 30 us');
console.log('best dt for 8 px     ', f((8 * S_MM * 1e-3) / bulk(QMAX) * 1e6, 2), 'us');
console.log('backflow (bulk/10)   ', f(bulk(QMAX) / 10), 'm/s  =', f(dBack), 'px at 30 us');
console.log('--- bias table (px) ---');
for (const d of [0.1, 0.2, 0.26, 0.4, 0.8, 2.587, 8]) {
  const a = measure(d, 1), b = measure(d, 2);
  console.log(` d=${f(d, 3)}  1 pass ${f(a.bias)} (${f((100 * a.bias) / d, 2)} %)  2 passes ${f(b.bias)} (${f((100 * b.bias) / d, 2)} %)  scatter ${f(a.scatter)}  /sqrt(450) ${f(a.scatter / Math.sqrt(PAIRS), 5)}`);
}
console.log('--- gain below half a pixel ---');
for (const d of [0.1, 0.15, 0.2, 0.26, 0.3, 0.4]) console.log(` d=${f(d, 2)} gain ${f(measure(d, 1).got / d, 5)}`);
console.log('--- gain at d = 0.2 px, by particle image diameter ---');
for (const g of GAINS) console.log(` diam=${f(g.diam, 1)} px  gain ${f(g.gain, 5)}  under-reads ${f(100 * (1 - g.gain), 2)} %  0.26 px reads ${f(0.26 * g.gain, 4)}`);
console.log('--- fold ---');
for (const d of [14.8, 16.4, 17.2, 18.8]) console.log(` d=${f(d, 1)} 1 pass ${f(measure(d, 1).got)}  2 passes ${f(measure(d, 2).got)}`);
console.log('--- flow sweep, 400 us, two passes ---');
for (const r of q400) console.log(` Q=${r.q} m3/h  d=${f(r.d)} px  err ${f(r.err, 2)} %`);
console.log('--- flow sweep, 30 us ---');
for (let i = 0; i < QS.length; i++) console.log(` Q=${QS[i]} m3/h  d=${f(q30a[i].d)} px  1 pass ${f(q30a[i].err, 2)} %  2 passes ${f(q30b[i].err, 2)} %`);
