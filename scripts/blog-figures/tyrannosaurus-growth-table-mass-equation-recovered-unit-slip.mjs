// Figures for src/blog/discoveries/tyrannosaurus-growth-table-mass-equation-recovered-unit-slip.md, made with the
// maths of the Body mass estimator (src/lib/sci/allometry.ts: fitAllometry, predict, fromEquation).
// Run: node scripts/blog-figures/tyrannosaurus-growth-table-mass-equation-recovered-unit-slip.mjs
import fs from 'node:fs';
import { fitAllometry, fromEquation } from '../../src/lib/sci/allometry.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/tyrannosaurus-growth-table-mass-equation-recovered-unit-slip.md', import.meta.url);

// Inputs: Woodward, Myhrvold and Horner (2026), PeerJ 14: e20469, doi:10.7717/peerj.20469 (CC BY 4.0).
// Table 4, four model columns x three rows (best model fit, confidence-band low, confidence-band high): the fitted
// femoral circumference in mm and the body mass in kg the authors report for it.
const T4 = [
  { col: 'Trex1 A', c: [312.5, 197.3, 399.4], m: [1541.4, 434.5, 3029.5], ratio: [2.02, 6.97] },
  { col: 'Trex1 NoXM', c: [291.7, 166.1, 393.1], m: [1274.9, 270.4, 2898.4], ratio: [2.37, 10.72] },
  { col: 'Trex2 A', c: [332, 292.5, 369.7], m: [1821.1, 1284.5, 2447.6], ratio: [1.26, 1.91] },
  { col: 'Trex2 NoXM', c: [321.5, 261.8, 395.4], m: [1666.7, 946.7, 2945.5], ratio: [1.51, 3.11] },
];
const C = T4.flatMap((t) => t.c), M = T4.flatMap((t) => t.m);
// Two circumference-mass pairs stated in the running text, outside Table 4.
const SUE = { name: 'FM PR 2081, smallest growth mark', c: 338.7, m: 1922 };
const MOR = { name: 'MOR 1189, innermost growth mark', printed: 71.8, m: 26.9 }; // printed as 71.8 cm

const f = fitAllometry(C, M);
const pred = (x) => fromEquation(f.a, f.b, x);
const invert = (m) => 10 ** ((Math.log10(m) - f.a) / f.b);
const dev = C.map((c, i) => (pred(c) - M[i]) / M[i] * 100);
const r3 = (v, n = 4) => +v.toFixed(n);

const res = {
  n: f.n, a: r3(f.a, 6), b: r3(f.b, 6), aGrams: r3(f.a + 3, 6), r2: f.r2, see: f.see,
  seePct: r3(f.seePct, 4), pe: r3(f.pe, 4), maxDev: r3(Math.max(...dev.map(Math.abs)), 4),
  sue: r3(pred(SUE.c), 1), sueDev: r3((pred(SUE.c) - SUE.m) / SUE.m * 100, 3),
  sueRounded: r3(10 ** (-0.683 + 2.754 * Math.log10(SUE.c)) / 1000, 1),
  morInv: r3(invert(MOR.m), 2), morCm: Math.round(pred(MOR.printed * 10)), morMm: r3(pred(MOR.printed), 2),
  // The exponent alone, from the printed high/low ratios (scale-free: no intercept needed).
  fromRatio: T4.map((t) => {
    const [rc, rm] = t.ratio;
    return {
      col: t.col, rc, rm, b: r3(Math.log(rm) / Math.log(rc)),
      lo: r3(Math.log(rm - 0.005) / Math.log(rc + 0.005)), hi: r3(Math.log(rm + 0.005) / Math.log(rc - 0.005)),
      exactC: r3(t.c[2] / t.c[1]), exactM: r3(t.m[2] / t.m[1]), exactB: r3(Math.log(t.m[2] / t.m[1]) / Math.log(t.c[2] / t.c[1])),
    };
  }),
  // What a real allometric scatter would add: a 95 % interval multiplier for a log10 SEE of 0.1 (OUR illustration).
  scatter: r3(10 ** (1.96 * 0.1), 4),
};

// Figure 1: the recovered power law on log-log axes, with the two text pairs tested against it.
const xs = Array.from({ length: 121 }, (_, i) => 60 + i * 6); // 60 to 780 mm
const fig1 = chart({
  title: 'The equation hidden in Table 4, and the two text pairs',
  xLabel: 'log₁₀ bone circumference (mm)', yLabel: 'log₁₀ body mass (kg)',
  series: [
    { name: 'Recovered power law', kind: 'line', x: xs.map(Math.log10), y: xs.map((x) => Math.log10(pred(x))) },
    { name: 'Table 4 (12 values)', kind: 'dots', x: C.map(Math.log10), y: M.map(Math.log10), size: 3.4, colour: 'var(--c-tools)' },
    { name: 'Text: 338.7 mm, 1,922 kg', kind: 'dots', x: [Math.log10(SUE.c)], y: [Math.log10(SUE.m)], size: 4.2, colour: 'var(--ink)' },
    { name: 'Text: 71.8 cm, 26.9 kg', kind: 'dots', x: [Math.log10(MOR.printed * 10)], y: [Math.log10(MOR.m)], size: 4.2, colour: 'var(--muted)' },
    { name: '', noLegend: true, kind: 'dots', x: [Math.log10(MOR.printed)], y: [Math.log10(MOR.m)], size: 4.2, colour: 'var(--muted)' },
  ],
  xDomain: [1.7, 2.95], yDomain: [1, 4.2],
  xFmt: (v) => String(Math.round(10 ** v)), yFmt: (v) => (10 ** v >= 1000 ? Math.round(10 ** v / 1000) + 'k' : String(Math.round(10 ** v))),
  desc: `All twelve circumference and mass values in the paper's Table 4 lie on one straight line on log-log axes, the recovered power law with slope ${res.b}. The 338.7 mm pair from the text lands on it. The 71.8 cm pair lies far below it, while the same number read as 71.8 mm lands on it.`,
  height: 300,
});

// Figure 2: the exponent recovered from each column's printed high/low ratios, with its rounding budget.
const idx = res.fromRatio.map((_, i) => i + 1);
const fig2 = chart({
  title: 'The exponent from the ratio rows alone',
  xLabel: 'Table 4 column (1 Trex1 A, 2 Trex1 NoXM, 3 Trex2 A, 4 Trex2 NoXM)', yLabel: 'Exponent b',
  series: [
    { name: 'From the printed 2-dp ratios', kind: 'dots', x: idx, y: res.fromRatio.map((r) => r.b), size: 4, errors: res.fromRatio.map((r) => (r.hi - r.lo) / 2), colour: 'var(--c-tools)' },
    { name: 'From the unrounded cells', kind: 'dots', x: idx.map((i) => i + 0.12), y: res.fromRatio.map((r) => r.exactB), size: 3.4, colour: 'var(--ink)' },
  ],
  xDomain: [0.6, 4.6], yDomain: [2.69, 2.89], xTicks: [1, 2, 3, 4],
  hlines: [{ y: f.b, text: `least squares fit, b = ${res.b}` }],
  desc: `For each of the four model columns, the exponent worked out from the printed high-to-low mass and circumference ratios, with the interval allowed by rounding both ratios to two decimal places, against the exponent from the unrounded cells and from the twelve-point fit.`,
  height: 280,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'powerlaw', figure(fig1, `Figure 1. Every circumference and mass pair in the paper's Table 4 (twelve values, blue) on log-log axes, with the power law recovered from them by the Body mass estimator's least-squares fit. The 338.7 mm / 1,922 kg pair stated separately in the text (black) falls on the same line. The 71.8 cm / 26.9 kg pair (grey, right) misses it by a factor of 566; the same figure read as 71.8 mm (grey, left) lands on it.`));
md = inject(md, 'exponent', figure(fig2, `Figure 2. The scaling exponent recovered from each column's "high/low ratio" rows alone, which need no intercept. Bars show the range allowed by the two-decimal rounding of the printed ratios; the dashed line is the exponent from the twelve-point fit.`));
fs.writeFileSync(ART, md);
console.log(JSON.stringify(res, null, 1));
console.log('deviations %', dev.map((d) => +d.toFixed(4)).join(', '));
console.log('fig sizes', fig1.length, fig2.length);
