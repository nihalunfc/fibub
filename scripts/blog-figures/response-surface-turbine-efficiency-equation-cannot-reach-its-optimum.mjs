// Figures for src/blog/discoveries/response-surface-turbine-efficiency-equation-cannot-reach-its-optimum.md,
// made with the maths of the Optimisation solver (src/lib/sci/optimisation-solver.ts: compileProblem,
// levenbergMarquardt for the least-squares refit, runMethod/lbfgsb for the bounded maximisation).
// Run: node scripts/blog-figures/response-surface-turbine-efficiency-equation-cannot-reach-its-optimum.mjs
import fs from 'node:fs';
import { compileProblem, runMethod, levenbergMarquardt, hessian, eigSym } from '../../src/lib/sci/optimisation-solver.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/response-surface-turbine-efficiency-equation-cannot-reach-its-optimum.md', import.meta.url);

// ---- Inputs, all from the paper: Aloyod and Honra (2026), E3S Web of Conferences 727, 01005,
// doi:10.1051/e3sconf/202672701005 (CC BY 4.0). A = guide-pipe length (mm), B = guide-pipe diameter (mm),
// C = nozzle-edge angle (deg). 15 runs with measured torque (N m) and efficiency (%).
const RUNS = [[72, 145.8, 45, 27.53, 75.35], [48, 121.5, 65, 31.21, 85.31], [60, 97.2, 25, 24.39, 66.64], [60, 121.5, 45, 27.75, 75.84],
  [48, 97.2, 45, 27.60, 75.42], [60, 121.5, 45, 27.75, 75.85], [48, 121.5, 25, 24.42, 66.73], [60, 97.2, 65, 31.17, 85.18],
  [60, 145.8, 25, 24.42, 66.83], [72, 97.2, 45, 27.62, 75.46], [60, 121.5, 45, 27.63, 75.58], [72, 121.5, 65, 31.06, 84.88],
  [48, 145.8, 45, 27.55, 75.40], [60, 145.8, 65, 30.99, 84.82], [72, 121.5, 25, 24.45, 66.83]];
const LO = [48, 97.2, 25], HI = [72, 145.8, 65];
// The two equations as printed, in real units.
const CT = [16.29287, 0.050170, 0.042040, 0.166298, -0.000203, -0.000110, -0.000353, -0.000159, 0.000294];
const CE = [45.51277, 0.127048, 0.096510, 0.452485, -0.000556, -0.000282, -0.000964, -0.000351, 0.000804];
const NAMES = ['constant', 'A', 'B', 'C', 'A·C', 'B·C', 'A²', 'B²', 'C²'];
const terms = (A, B, C) => [1, A, B, C, A * C, B * C, A * A, B * B, C * C];
const model = (c) => (A, B, C) => terms(A, B, C).reduce((s, t, i) => s + c[i] * t, 0);
const T = model(CT), E = model(CE);

// ---- Step 1: how well does each printed equation reproduce its own 15 runs?
const resid = (f, col) => RUNS.map((r) => f(r[0], r[1], r[2]) - r[col]);
const sse = (rs) => rs.reduce((s, v) => s + v * v, 0);
const sst = (col) => { const m = RUNS.reduce((s, r) => s + r[col], 0) / RUNS.length; return RUNS.reduce((s, r) => s + (r[col] - m) ** 2, 0); };
const rT = resid(T, 3), rE = resid(E, 4);
const R2 = (rs, col) => 1 - sse(rs) / sst(col);
console.log('torque     : SSE', sse(rT).toFixed(5), 'R2', R2(rT, 3).toFixed(6), 'residuals', Math.min(...rT).toFixed(4), 'to', Math.max(...rT).toFixed(4));
console.log('efficiency : SSE', sse(rE).toFixed(5), 'R2', R2(rE, 4).toFixed(6), 'residuals', Math.min(...rE).toFixed(4), 'to', Math.max(...rE).toFixed(4));
console.log('efficiency mean residual', (rE.reduce((a, b) => a + b, 0) / 15).toFixed(4), '; all negative:', rE.every((v) => v < 0));

// ---- Step 2: the tool's own least-squares refit of the same nine terms to the same 15 runs.
const refit = (col) => {
  const lines = RUNS.map((r) => terms(r[0], r[1], r[2]).map((v, i) => `(${v})*c${i}`).join(' + ') + ` - (${r[col]})`).join('\n');
  const P = compileProblem(lines, 'lsq', '');
  const run = levenbergMarquardt(P.res.r, P.res.jac, new Array(9).fill(0), { maxIter: 600, gtol: 1e-14 });
  return { c: run.x, sse: 2 * run.f, converged: run.converged };
};
const fitT = refit(3), fitE = refit(4);
console.log('best possible SSE: torque', fitT.sse.toExponential(3), 'R2', (1 - fitT.sse / sst(3)).toFixed(7));
console.log('best possible SSE: efficiency', fitE.sse.toExponential(3), 'R2', (1 - fitE.sse / sst(4)).toFixed(7));
console.log('efficiency SSE ratio printed/best:', (sse(rE) / fitE.sse).toFixed(1));
const Efit = model(fitE.c), Tfit = model(fitT.c);

// ---- Step 3: maximise each printed surface inside the design box with the tool's bounded solver.
const maximise = (c) => {
  const txt = '-(' + terms('A', 'B', 'C').map((t, i) => `(${c[i]})*${t}`).join(' + ').replace(/\*1\b/, '') + ')';
  const expr = '-(' + c.map((v, i) => `(${v})*${['1', 'A', 'B', 'C', 'A*C', 'B*C', 'A^2', 'B^2', 'C^2'][i]}`).join(' + ') + ')';
  void txt;
  const P = compileProblem(expr, 'min', '', ['A', 'B', 'C']);
  let best = null;
  for (const st of [[60, 121.5, 45], [48, 97.2, 65], [72, 145.8, 65], [52, 112, 65], [48, 145.8, 25]]) {
    const r = runMethod(P, 'lbfgsb', st, LO, HI, { gtol: 1e-13, maxIter: 3000 });
    if (!best || r.f < best.f) best = r;
  }
  return { x: best.x, v: -best.f };
};
const maximiseOf = maximise;
const mT = maximise(CT), mE = maximise(CE), mEf = maximise(fitE.c);
console.log('torque max in box     ', mT.x.map((v) => v.toFixed(4)).join(', '), '->', mT.v.toFixed(5));
console.log('efficiency max in box ', mE.x.map((v) => v.toFixed(4)).join(', '), '->', mE.v.toFixed(5));
console.log('refitted efficiency max', mEf.x.map((v) => v.toFixed(4)).join(', '), '->', mEf.v.toFixed(5));
const PAPER = [52.02, 112.49, 64.99];
console.log('printed models at the paper optimum:', T(...PAPER).toFixed(5), E(...PAPER).toFixed(5), ' refit efficiency', Efit(...PAPER).toFixed(5));
console.log('paper reports torque 31.22, efficiency 85.31 (desirability 1.000); confirmation CFD 31.22 / 85.34');
console.log('best measured run: torque', Math.max(...RUNS.map((r) => r[3])), 'efficiency', Math.max(...RUNS.map((r) => r[4])));
console.log('gain over the best run: torque', (mT.v - 31.21).toFixed(4), 'N m =', (100 * (mT.v - 31.21) / 31.21).toFixed(3), '%');
// stationary points in A at C = 65, from the printed coefficients
const aStar = (c) => (c[1] + c[4] * 65) / (-2 * c[6]), bStar = (c) => (c[2] + c[5] * 65) / (-2 * c[7]);
console.log('A at the stationary point, C = 65: torque', aStar(CT).toFixed(4), ' efficiency', aStar(CE).toFixed(4));
console.log('B at the stationary point, C = 65: torque', bStar(CT).toFixed(4), ' efficiency', bStar(CE).toFixed(4));
// response ratio in the data
const ratios = RUNS.map((r) => r[4] / r[3]);
console.log('efficiency/torque per run:', Math.min(...ratios).toFixed(5), 'to', Math.max(...ratios).toFixed(5), 'spread', (100 * (Math.max(...ratios) - Math.min(...ratios)) / Math.min(...ratios)).toFixed(3), '%');
console.log('coefficient ratios eff/torque:', CT.map((c, i) => (CE[i] / c).toFixed(4)).join(' '));
// Hessian of the printed efficiency surface (a constant matrix here) via the tool's own helper
const Pe = compileProblem('-(' + CE.map((v, i) => `(${v})*${['1', 'A', 'B', 'C', 'A*C', 'B*C', 'A^2', 'B^2', 'C^2'][i]}`).join(' + ') + ')', 'min', '', ['A', 'B', 'C']);
const H = hessian(Pe.grad, [60, 121.5, 45]);
console.log('Hessian of minus-efficiency at the design centre:', H.map((r) => r.map((v) => v.toExponential(3)).join(' ')).join(' | '));


// ---- Step 2b: the cheapest repair. For each of the nine coefficients on its own, refit just that one
// by least squares and see how much of the gap it closes (one-variable linear least squares).
const repairOne = (c, col) => {
  const out = [];
  for (let i = 0; i < 9; i++) {
    let num = 0, den = 0;
    for (const r of RUNS) { const t = terms(r[0], r[1], r[2]); const rest = t.reduce((a, v, j) => a + (j === i ? 0 : c[j] * v), 0); num += (r[col] - rest) * t[i]; den += t[i] * t[i]; }
    const c2 = c.slice(); c2[i] = num / den;
    out.push({ name: NAMES[i], was: c[i], now: c2[i], sse: sse(resid(model(c2), col)), coeffs: c2 });
  }
  return out.sort((a, b) => a.sse - b.sse);
};
const rep = repairOne(CE, 4);
console.log('cheapest single-coefficient repairs of the efficiency equation:');
for (const r of rep.slice(0, 4)) console.log(` ${r.name.padEnd(9)} ${r.was} -> ${r.now.toPrecision(6)}  SSE ${r.sse.toExponential(3)}`);
const CR = rep[0].coeffs, ER = model(CR);
const mER = maximiseOf(CR);
console.log('repaired efficiency: R2', (1 - rep[0].sse / sst(4)).toFixed(7), ' max in box', mER.x.map((v) => v.toFixed(3)).join(', '), '->', mER.v.toFixed(4), ' at the paper optimum', ER(...PAPER).toFixed(4));
// How badly conditioned is the nine-term model in uncoded units? (why the other coefficients are not pinned)
const X = RUNS.map((r) => terms(r[0], r[1], r[2]));
const XtX = Array.from({ length: 9 }, (_, i) => Array.from({ length: 9 }, (_, j) => X.reduce((s, row) => s + row[i] * row[j], 0)));
const ev = eigSym(XtX).values.slice().sort((a, b) => a - b);
console.log('design matrix in uncoded units: X\'X condition number', (ev[8] / ev[0]).toExponential(3));

// ---- Figure 1: residuals of the two printed equations at the 15 runs.
const idx = RUNS.map((_, i) => i + 1);
const fig1 = chart({
  title: 'Each printed equation against its own 15 runs',
  desc: 'The torque equation scatters either side of zero. The efficiency equation is below every one of its fifteen measurements, by about six tenths of a percentage point.',
  xLabel: 'Run number', yLabel: 'Equation − measurement',
  xDomain: [0.5, 15.5], yDomain: [-0.9, 0.3], width: 560, height: 300,
  xTicks: [1, 3, 5, 7, 9, 11, 13, 15], hlines: [{ y: 0, text: 'exact' }],
  series: [
    { name: 'Torque (N·m)', kind: 'dots', size: 3.4, x: idx, y: rT },
    { name: 'Efficiency (%)', kind: 'dots', size: 3.4, x: idx, y: rE },
  ],
});

// ---- Figure 2: efficiency along A at the paper's B and C, printed vs refitted, with the claimed optimum.
const As = Array.from({ length: 121 }, (_, i) => 48 + (i * 24) / 120);
const fig2 = chart({
  title: 'Efficiency along the guide-pipe length',
  desc: 'The printed efficiency surface at the reported diameter and nozzle angle never reaches the reported optimum of 85.31 per cent anywhere in the design range; the least-squares refit of the same nine terms does.',
  xLabel: 'Guide-pipe length A (mm)', yLabel: 'Efficiency (%)',
  xDomain: [48, 72], yDomain: [83.6, 85.9], width: 560, height: 300,
  hlines: [{ y: 85.31, text: 'reported optimum 85.31' }],
  vlines: [{ x: 52.02, text: 'reported A', dy: 28 }],
  series: [
    { name: 'Printed equation', x: As, y: As.map((A) => E(A, 112.49, 64.99)) },
    { name: 'One coefficient repaired', x: As, y: As.map((A) => ER(A, 112.49, 64.99)) },
  ],
});

// ---- Figure 3: both responses against the nozzle angle at the reported A and B: the optimum is on the wall.
const Cs = Array.from({ length: 121 }, (_, i) => 25 + (i * 55) / 120);
const fig3 = chart({
  title: 'Both responses rise all the way to the edge',
  desc: 'Torque and efficiency both increase with the nozzle-edge angle right up to the highest angle tested, so the reported optimum sits on the boundary of the design and the true best angle is outside it.',
  xLabel: 'Nozzle-edge angle C (degrees)', yLabel: 'Response, scaled to its value at 25°',
  xDomain: [25, 80], yDomain: [0.98, 1.33], width: 560, height: 300,
  vlines: [{ x: 65, text: 'highest angle tested', left: true, dy: 0 }],
  series: [
    { name: 'Torque', x: Cs, y: Cs.map((C) => T(52.02, 112.49, C) / T(52.02, 112.49, 25)) },
    { name: 'Efficiency', x: Cs, y: Cs.map((C) => E(52.02, 112.49, C) / E(52.02, 112.49, 25)) },
  ],
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'residuals', figure(fig1, `Figure 1. What each of the paper's two printed response-surface equations does when you feed it the paper's own fifteen design runs. Torque (upper series) scatters either side of zero with a worst miss of 0.092 N·m. Efficiency is below every single run, by between 0.41 and 0.78 percentage points, mean −0.60: a constant bias, not scatter. Computed with the Optimisation solver's least-squares machinery.`));
md = inject(md, 'alongA', figure(fig2, `Figure 2. The printed efficiency equation along the guide-pipe length, holding the diameter and nozzle angle at the paper's reported optimum. Its highest value anywhere in the design range is 84.82 %, half a point short of the reported 85.31 %. The dashed line is the reported optimum; the second curve is the same equation with a single coefficient refitted, which peaks at 85.31 % exactly where the paper says the optimum is.`));
md = inject(md, 'wall', figure(fig3, `Figure 3. Torque and efficiency from the printed equations against the nozzle-edge angle, each divided by its own value at 25°, at the reported length and diameter. Both rise monotonically through the whole tested range and keep rising past it, so the reported optimum is pinned to the edge of the experiment, not found inside it. Beyond 65° the curves are extrapolation and are shown only to make the slope visible.`));
fs.writeFileSync(ART, md);
console.log('figure sizes (bytes):', fig1.length, fig2.length, fig3.length);
