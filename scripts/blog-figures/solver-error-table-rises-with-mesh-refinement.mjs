// Figures for src/blog/discoveries/solver-error-table-rises-with-mesh-refinement.md, made with the maths of the
// PDE explorer (src/lib/sci/pde-explorer.ts: Sim2 with eq 'laplace', the Jacobi / Gauss-Seidel / SOR sweeps).
// Run: node scripts/blog-figures/solver-error-table-rises-with-mesh-refinement.mjs   (rewrites the charts in the article)
import fs from 'node:fs';
import { Sim2 } from '../../src/lib/sci/pde-explorer.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/solver-error-table-rises-with-mesh-refinement.md', import.meta.url);

// The model problem the tool opens with: Laplace on the unit square, top edge 1, the other three 0, start from 0.
// M is the number of intervals per side, so the grid the tool calls N is M + 1 points.
const make = (M, scheme, omega) =>
  new Sim2({ eq: 'laplace', N: M + 1, u0: () => 0, f: 1, coef: 1, bc: 'fixed', scheme, x: { left: 0, right: 0, bottom: 0, top: 1, rho: 0, omega } });

const omegaOpt = (M) => 2 / (1 + Math.sin(Math.PI / M));

/** Sweep until the largest change in one sweep falls below tol. Returns the field and the sweep count. */
function solveTo(M, scheme, tol, cap = 2e6) {
  const s = make(M, scheme, omegaOpt(M));
  const prev = Float64Array.from(s.a);
  let it = 0, change = Infinity;
  while (change > tol && it < cap) {
    s.step(); it++; change = 0;
    for (let k = 0; k < s.a.length; k++) { const d = Math.abs(s.a[k] - prev[k]); if (d > change) change = d; }
    prev.set(s.a);
  }
  return { u: Float64Array.from(s.a), it };
}
/** A reference solution of the same linear system, swept far past convergence. */
const reference = (M) => { const s = make(M, 'sor', omegaOpt(M)); for (let i = 0; i < 60 * M; i++) s.step(); return Float64Array.from(s.a); };
const maxdiff = (a, b) => { let m = 0; for (let k = 0; k < a.length; k++) { const d = Math.abs(a[k] - b[k]); if (d > m) m = d; } return m; };

/** The exact solution of the continuous problem, by its Fourier series (odd harmonics only). */
function exact(x, y) {
  let s = 0;
  for (let k = 1; k <= 399; k += 2) s += (4 / (k * Math.PI)) * Math.sin(k * Math.PI * x) * (Math.sinh(k * Math.PI * y) / Math.sinh(k * Math.PI));
  return s;
}
function errVsPde(M, u) {
  let m = 0;
  for (let j = 1; j < M; j++) for (let i = 1; i < M; i++) { const e = Math.abs(u[j * (M + 1) + i] - exact(i / M, j / M)); if (e > m) m = e; }
  return m;
}

const MS = [16, 32, 64, 128];
const log10 = (v) => Math.log10(v);
const slope = (xs, ys) => { // least-squares slope of log y against log x
  const lx = xs.map(Math.log), ly = ys.map(Math.log), n = xs.length;
  const mx = lx.reduce((a, b) => a + b) / n, my = ly.reduce((a, b) => a + b) / n;
  let sxy = 0, sxx = 0; for (let i = 0; i < n; i++) { sxy += (lx[i] - mx) * (ly[i] - my); sxx += (lx[i] - mx) ** 2; }
  return sxy / sxx;
};
const log2slope = (ys) => slope(MS.map((m) => m), ys); // per doubling: 2 ** slope

// ---------------------------------------------------------------- work

const ref = Object.fromEntries(MS.map((M) => [M, reference(M)]));
const TOLS = [1e-10, 1e-6, 1e-4];
const runs = {};
for (const sc of ['jacobi', 'gs', 'sor']) {
  for (const tol of TOLS) {
    runs[`${sc}|${tol}`] = MS.map((M) => {
      const r = solveTo(M, sc, tol);
      return { M, it: r.it, iterErr: maxdiff(r.u, ref[M]), pdeErr: errVsPde(M, r.u) };
    });
  }
}
const g = (sc, tol) => runs[`${sc}|${tol}`];

const out = [];
out.push('Sweeps to a change below 1e-10');
for (const sc of ['jacobi', 'gs', 'sor']) out.push(`  ${sc}: ${g(sc, 1e-10).map((r) => r.it).join(', ')}  slope ${log2slope(g(sc, 1e-10).map((r) => r.it)).toFixed(3)} (x${(2 ** log2slope(g(sc, 1e-10).map((r) => r.it))).toFixed(2)} per doubling)`);
out.push('Error against the exact continuous solution, tol 1e-10');
for (const sc of ['jacobi', 'gs', 'sor']) out.push(`  ${sc}: ${g(sc, 1e-10).map((r) => r.pdeErr.toExponential(4)).join(', ')}  ratios ${g(sc, 1e-10).slice(1).map((r, i) => (g(sc, 1e-10)[i].pdeErr / r.pdeErr).toFixed(3)).join(', ')}`);
out.push('Iteration error (against the converged discrete solution)');
for (const tol of TOLS) for (const sc of ['gs', 'sor']) {
  const rows = g(sc, tol);
  out.push(`  tol ${tol} ${sc}: ${rows.map((r) => r.iterErr.toExponential(3)).join(', ')}  x${(2 ** log2slope(rows.map((r) => r.iterErr))).toFixed(2)} per doubling`);
}
out.push('Total error against the exact solution, by tolerance (Gauss-Seidel)');
for (const tol of TOLS) out.push(`  tol ${tol}: ${g('gs', tol).map((r) => r.pdeErr.toExponential(3)).join(', ')}`);
console.log(out.join('\n'));

// ---------------------------------------------------------------- figures

let md = fs.readFileSync(ART, 'utf8');

const fig1 = chart({
  title: 'Sweeps to converge, model Laplace problem',
  xLabel: 'Grid intervals per side M (log scale)', yLabel: 'Sweeps to a change below 10⁻¹⁰ (log)',
  desc: 'Sweeps needed by Jacobi, Gauss-Seidel and optimal SOR on the unit square, against mesh size, on log-log axes. Jacobi and Gauss-Seidel rise with the square of the mesh; SOR rises in proportion to it.',
  xDomain: [Math.log10(14), Math.log10(150)], xTicks: [16, 32, 64, 128].map(log10), xFmt: (v) => String(Math.round(10 ** v)),
  yTicks: [1, 2, 3, 4, 5], yFmt: (v) => (v === 1 ? '10' : v === 2 ? '100' : '10' + ['', '', '', '³', '⁴', '⁵'][v]),
  series: [
    { name: 'Jacobi', x: MS.map(log10), y: g('jacobi', 1e-10).map((r) => log10(r.it)), kind: 'line' },
    { name: 'Gauss–Seidel', x: MS.map(log10), y: g('gs', 1e-10).map((r) => log10(r.it)), kind: 'line' },
    { name: 'SOR, best ω', x: MS.map(log10), y: g('sor', 1e-10).map((r) => log10(r.it)), kind: 'line' },
  ],
});
md = inject(md, 'sweeps', figure(fig1, 'Figure 1. Sweeps the PDE explorer’s own Laplace solver needs to bring the largest change in a sweep below 10⁻¹⁰, on the problem the tool opens with (top edge 1, the other three 0). Jacobi and Gauss–Seidel cost about four times as much work each time the mesh is halved; SOR with the best relaxation factor costs about twice as much.'));

const fig2 = chart({
  title: 'Iteration error, fixed stopping tolerance',
  xLabel: 'Grid intervals per side M (log scale)', yLabel: 'Largest error left by stopping (log)',
  desc: 'The error left in the solution when the sweeps are stopped at a fixed tolerance, against mesh size. For Gauss-Seidel it rises as the square of the mesh; for SOR it rises much more slowly and levels off.',
  xDomain: [Math.log10(14), Math.log10(150)], xTicks: [16, 32, 64, 128].map(log10), xFmt: (v) => String(Math.round(10 ** v)),
  series: [
    { name: 'Gauss–Seidel, tol 10⁻⁴', x: MS.map(log10), y: g('gs', 1e-4).map((r) => log10(r.iterErr)), kind: 'line' },
    { name: 'Gauss–Seidel, tol 10⁻¹⁰', x: MS.map(log10), y: g('gs', 1e-10).map((r) => log10(r.iterErr)), kind: 'line' },
    { name: 'SOR, tol 10⁻¹⁰', x: MS.map(log10), y: g('sor', 1e-10).map((r) => log10(r.iterErr)), kind: 'line' },
  ],
  yFmt: (v) => '10' + String(Math.round(v)).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]),
});
md = inject(md, 'itererr', figure(fig2, 'Figure 2. What a fixed stopping rule leaves behind. Stopping when a sweep changes nothing by more than the tolerance leaves an error of about tolerance × ρ/(1−ρ), where ρ is the method’s contraction factor. For Gauss–Seidel that grows with the square of the mesh; for SOR it grows roughly in proportion to it and then levels off at the size of the tolerance itself.'));

const fig3 = chart({
  title: 'Total error: which way does it go?',
  xLabel: 'Grid intervals per side M (log scale)', yLabel: 'Largest error against the exact solution (log)',
  desc: 'Error against the exact continuous solution for three stopping tolerances. With a tight tolerance the error falls by four each refinement; with a loose one it rises.',
  xDomain: [Math.log10(14), Math.log10(150)], xTicks: [16, 32, 64, 128].map(log10), xFmt: (v) => String(Math.round(10 ** v)),
  series: [
    { name: 'tol 10⁻⁴', x: MS.map(log10), y: g('gs', 1e-4).map((r) => log10(r.pdeErr)), kind: 'line' },
    { name: 'tol 10⁻⁶', x: MS.map(log10), y: g('gs', 1e-6).map((r) => log10(r.pdeErr)), kind: 'line' },
    { name: 'tol 10⁻¹⁰', x: MS.map(log10), y: g('gs', 1e-10).map((r) => log10(r.pdeErr)), kind: 'line' },
  ],
  yFmt: (v) => '10' + String(Math.round(v)).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]),
});
md = inject(md, 'total', figure(fig3, 'Figure 3. The same Gauss–Seidel runs, now measured against the exact solution of the continuous problem. Stopped at 10⁻¹⁰ the error falls by almost exactly four each time the mesh is halved, the second-order behaviour of the five-point scheme. Stopped at 10⁻⁴ it rises instead, because what is being measured is the stopping rule, not the scheme.'));

fs.writeFileSync(ART, md);
console.log('\nwritten:', ART.pathname);
