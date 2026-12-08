// Figures for src/blog/discoveries/haar-wavelet-stiff-ode-published-errors-follow-one-closed-form.md.
// Everything is computed with the maths of the Numerical integrators tool (src/lib/sci/numerical-integrators.ts:
// step(), integrate(), errorAtT(), observedOrder(), amp() and stabilityLimit()).
// Run: node scripts/blog-figures/haar-wavelet-stiff-ode-published-errors-follow-one-closed-form.mjs
import fs from 'node:fs';
import { step, integrate, errorAtT, observedOrder, amp, stabilityLimit, METHODS } from '../../src/lib/sci/numerical-integrators.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/haar-wavelet-stiff-ode-published-errors-follow-one-closed-form.md', import.meta.url);

// ---- The paper: Atay, Mertaslan, Agca, Yilmaz and Toker (2020), ITM Web of Conferences 34, 03001,
// doi:10.1051/itmconf/20203403001 (CC BY 4.0). Example 2: y' + 250 y = 250 sin t + cos t, y(0) = 1,
// 0 <= t <= 1, exact y = e^(-250 t) + sin t. Tables 3 (J = 6) and 4 (J = 10): the printed t label,
// the printed Haar value, the printed exact value and the printed absolute error.
const LAM = 250, T = 1;
const TAB3 = [[0.0039, 0.509835084, 0.380509691, 0.1293], [0.1, 0.097501083, 0.097501104, 2.03e-8], [0.2, 0.197903573, 0.197903593, 2.00e-8],
  [0.3, 0.296266454, 0.296266473, 1.95e-8], [0.4, 0.391575989, 0.391576007, 1.88e-8], [0.5, 0.482849911, 0.482849929, 1.79e-8],
  [0.6, 0.562706527, 0.562706544, 1.69e-8], [0.7, 0.643619942, 0.643619958, 1.56e-8], [0.8, 0.71790016, 0.717900174, 1.42e-8],
  [0.9, 0.784781643, 0.784781655, 1.28e-8], [1, 0.839354003, 0.839354014, 1.11e-8]];
const TAB4 = [[0.00024, 0.942719981, 0.941034305, 0.0017], [0.1, 0.099687663, 0.099687663, 7.95e-11], [0.2, 0.198621476, 0.198621476, 7.80e-11],
  [0.3, 0.295566854, 0.295566854, 7.60e-11], [0.4, 0.389553259, 0.389553259, 7.34e-11], [0.5, 0.479639778, 0.479639778, 7.00e-11],
  [0.6, 0.564521568, 0.564521569, 6.61e-11], [0.7, 0.644180341, 0.644180341, 6.10e-11], [0.8, 0.717390109, 0.717390109, 5.56e-11],
  [0.9, 0.783417957, 0.783417957, 5.00e-11], [1, 0.84133905, 0.84133905, 4.30e-11]];

// The Prothero-Robinson system in the form the Numerical integrators tool uses, with phi = sin t
// (the tool's own stiff preset is the same family with phi = cos t). Exact y = sin t + e^(-lam t).
const pr = (lam, Tend) => ({
  id: 'pr', name: 'Stiff problem (sin)', dim: 1, y0: [1], T: Tend,
  f: (t, y, o) => { o[0] = -lam * (y[0] - Math.sin(t)) + Math.cos(t); },
  exact: (t) => [Math.sin(t) + Math.exp(-lam * t)],
});
const exact = (t) => Math.sin(t) + Math.exp(-LAM * t);

// Recover each printed row's real collocation point. The Haar grid for level J has 2M = 2^(J+1) points
// at t_k = (k - 1/2) h with h = T / 2M; we pick the k whose exact value matches the printed exact column.
function rows(tab, J) {
  const N = 2 ** (J + 1), h = T / N;
  return tab.map(([label, num, exa, err]) => {
    let best = null;
    for (let k = 1; k <= N; k++) { const t = (k - 0.5) * h; const d = Math.abs(exact(t) - exa); if (!best || d < best.d) best = { k, t, d }; }
    return { label, num, exa, err, h, J, N, k: best.k, t: best.t, resid: best.d, pred: (h * h * Math.cos(best.t)) / (12 * LAM) };
  });
}
const R6 = rows(TAB3, 6), R10 = rows(TAB4, 10);
const post6 = R6.slice(1), post10 = R10.slice(1);           // rows after the start-up transient
const all = [...post6, ...post10];
const worstResid = Math.max(...[...R6, ...R10].map((r) => r.resid));
const ratios = all.map((r) => r.err / r.pred);
const within = (f) => ratios.filter((x) => Math.abs(x - 1) <= f).length;
const orderFromPaper = Math.log(post6[0].err / post10[0].err) / Math.log(2 ** 4);

console.log('grid points recovered, worst mismatch in the exact column:', worstResid.toExponential(2));
console.log('ratio published/closed form: min', Math.min(...ratios).toFixed(4), 'max', Math.max(...ratios).toFixed(4));
console.log('within 0.5 %:', within(0.005), 'of', ratios.length, '; within 1.6 %:', within(0.016));
console.log('order from the two tables:', orderFromPaper.toFixed(3));

// ---- Figure 1: both grids collapsed. Published |error| / h^2, times 10^4, against t, with cos(t)/(12 lam).
const ts = Array.from({ length: 200 }, (_, i) => 0.002 + (i * (0.999 - 0.002)) / 199);
const fig1 = chart({
  title: 'Published Haar errors, divided by h²',
  desc: 'The published absolute errors of both grids, divided by the square of the grid spacing, fall on one curve: cos(t) divided by twelve times the stiffness.',
  xLabel: 'Grid point t', yLabel: 'Error / h²  (× 10⁻⁴)',
  xDomain: [0, 1], yDomain: [1.5, 3.6], width: 560, height: 300,
  series: [
    { name: 'cos t / (12λ)', x: ts, y: ts.map((t) => 1e4 * Math.cos(t) / (12 * LAM)) },
    { name: 'J = 6', kind: 'dots', size: 3.2, x: post6.map((r) => r.t), y: post6.map((r) => 1e4 * r.err / (r.h * r.h)) },
    { name: 'J = 10', kind: 'dots', size: 3.2, x: post10.map((r) => r.t), y: post10.map((r) => 1e4 * r.err / (r.h * r.h)) },
  ],
});

// ---- Figure 2: the start-up transient on the paper's own J = 6 grid, with the tool's methods.
const NSTEP = 24, h6 = T / 128;
const tt = Array.from({ length: NSTEP + 1 }, (_, i) => i * h6);
const runTo = (m) => { const s = pr(LAM, T); let y = s.y0.slice(); const out = [y[0]]; for (let i = 0; i < NSTEP; i++) { y = step(s, m, i * h6, y, h6); out.push(Math.abs(y[0]) < 50 ? y[0] : NaN); } return out; };
const fig2 = chart({
  title: 'The first 24 steps at the paper’s own spacing',
  desc: 'On the paper’s coarse grid the exact solution falls from 1 to its smooth part within two steps. Explicit Euler overshoots to below minus one and rings; the implicit methods settle at once.',
  xLabel: 'Time t', yLabel: 'y', xDomain: [0, NSTEP * h6], yDomain: [-1.3, 1.3], width: 560, height: 300,
  series: [
    { name: 'Exact', x: tt, y: tt.map(exact) },
    { name: 'Euler', x: tt, y: runTo('euler') },
    { name: 'Imp mid', x: tt, y: runTo('imid') },
    { name: 'Back Eul', x: tt, y: runTo('beuler') },
  ],
});

// ---- Figure 3: amplification per step against h lambda, with the paper's two grids marked.
const zs = Array.from({ length: 130 }, (_, i) => (i * 5) / 129);
const cap = (v) => (v > 3.2 ? NaN : v);
const fig3 = chart({
  title: 'Growth per step against h·λ',
  desc: 'Amplification per step for each method against the product of step size and stiffness. Above one the method grows. The paper’s coarse grid sits just inside the explicit limit; one level coarser is outside it.',
  xLabel: 'h · λ', yLabel: '|amplification per step|',
  xDomain: [0, 5], yDomain: [0, 3.2], width: 560, height: 310,
  hlines: [{ y: 1, text: 'growth starts' }],
  vlines: [{ x: LAM / 128, text: 'J = 6', dy: 14, left: true }, { x: LAM / 64, text: 'J = 5', dy: 14 }],
  series: [
    { name: 'Euler', x: zs, y: zs.map((z) => cap(amp('euler', [-z, 0]))) },
    { name: 'RK4', x: zs, y: zs.map((z) => cap(amp('rk4', [-z, 0]))) },
    { name: 'Imp mid', x: zs, y: zs.map((z) => cap(amp('imid', [-z, 0]))) },
    { name: 'Back Eul', x: zs, y: zs.map((z) => cap(amp('beuler', [-z, 0]))) },
  ],
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'errorlaw', figure(fig1, `Figure 1. The published absolute errors from both of the paper's grids for Example 2, each divided by the square of its own grid spacing h, against the grid point. The line is cos(t)/(12λ) with λ = 250: no fitting, a closed form. The two grids differ by a factor of 16 in h and 256 in error, and collapse onto the same curve. Computed from the paper's printed error columns with the Numerical integrators tool's maths.`));
md = inject(md, 'startup', figure(fig2, `Figure 2. The same problem on the paper's coarsest grid (h = 1/128, so h·λ = 1.95), integrated with three of the Numerical integrators tool's methods. The exact solution (top line) loses its e^(−250t) transient within two steps. Explicit Euler overshoots to −0.945 on its first step and rings for twenty more; implicit midpoint and backward Euler land on the smooth solution immediately.`));
md = inject(md, 'stability', figure(fig3, `Figure 3. Growth per step against h·λ for four of the tool's methods, from the tool's own stability function. Explicit Euler and RK2 cross one at exactly 2, RK4 at 2.785; implicit midpoint and backward Euler never do. The paper's J = 6 grid sits at 1.95, inside the explicit limit by 2.3 %; one level coarser (J = 5) is at 3.91, outside it for every explicit method.`));
fs.writeFileSync(ART, md);
console.log('figure sizes (bytes):', fig1.length, fig2.length, fig3.length);

// ---- numbers quoted in the article
console.log('\n-- quoted numbers');
console.log('h at J=6:', h6, ' h*lam:', LAM * h6, ' J=5:', LAM / 64);
console.log('Euler/RK2 real limit:', stabilityLimit('euler', 'real').toFixed(4), ' RK4:', stabilityLimit('rk4', 'real').toFixed(4));
console.log('min 2M for explicit Euler:', Math.ceil(LAM / stabilityLimit('euler', 'real')), ' for RK4:', Math.ceil(LAM / stabilityLimit('rk4', 'real')));
for (const m of ['euler', 'rk2', 'rk4', 'imid', 'beuler']) {
  const s = pr(LAM, T); let y = s.y0.slice(); const h = h6; let first = null, mid = null;
  for (let i = 0; i < 128; i++) { y = step(s, m, i * h, y, h); if (i === 0) first = y[0] - exact(h); if (i === 63) mid = y[0] - exact(64 * h); }
  console.log(` ${m}: first-step error ${first.toExponential(3)}, error at t = 0.5 ${mid.toExponential(3)}`);
}
console.log('implicit midpoint observed order on this problem:', observedOrder(pr(LAM, T), 'imid', [1 / 128, 1 / 256, 1 / 512, 1 / 1024], 1).slope.toFixed(4));
console.log('backward Euler order:', observedOrder(pr(LAM, T), 'beuler', [1 / 128, 1 / 256, 1 / 512, 1 / 1024], 1).slope.toFixed(4));
for (const lam of [250, 500, 1000, 2000]) console.log(` imid end error at h=1/512, lambda=${lam}:`, errorAtT(pr(lam, 1), 'imid', 1 / 512, 1).toExponential(4), ' Haar law:', ((1 / 512) ** 2 * Math.cos(1) / (12 * lam)).toExponential(4));
console.log('Haar row at t=0.504 vs implicit midpoint at the same h:', post6[4].err.toExponential(3));
console.log('start-up: Haar 0.509835084 vs exact 0.380509691 -> error', (0.509835084 - 0.380509691).toFixed(9));
console.log('methods table:', METHODS.map((m) => `${m.name} (order ${m.order})`).join('; '));
