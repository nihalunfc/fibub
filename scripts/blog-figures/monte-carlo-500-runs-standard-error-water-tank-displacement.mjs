// Figures for src/blog/discoveries/monte-carlo-500-runs-standard-error-water-tank-displacement.md, made with the
// maths of the Monte Carlo integration tool (src/lib/sci/monte-carlo-integration.ts: plain, antithetic, Halton and
// Sobol sampling, the tanh-sinh reference integral, the convergence trace, the error scaling and the coverage test).
// Run: node scripts/blog-figures/monte-carlo-500-runs-standard-error-water-tank-displacement.mjs
import fs from 'node:fs';
import * as M from '../../src/lib/sci/monte-carlo-integration.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/monte-carlo-500-runs-standard-error-water-tank-displacement.md', import.meta.url);

// ---- the paper's own output statistics. Tvrda (2020), MATEC Web of Conferences 310: 00014,
// doi:10.1051/matecconf/202031000014 (CC BY 4.0 on the PDF). 500 Monte Carlo runs. Maximum displacement:
// min 15.912, max 24.447, mean 19.775, standard deviation printed as 13.983 mm, limit 20 mm, failure
// probability 0.41. Rotation: min 3.572, max 5.6685, mean 4.562, sd 0.3574 (x 1e-4), limit 5.0, probability 0.116.
const ROWS = [
  { name: 'Maximum displacement', unit: 'mm', min: 15.912, max: 24.447, mean: 19.775, sd: 13.983, limit: 20, pf: 0.41 },
  { name: 'Rotation', unit: '× 10⁻⁴', min: 3.572, max: 5.6685, mean: 4.562, sd: 0.3574, limit: 5.0, pf: 0.116 },
];
const N = 500;
// Popoviciu's inequality: the variance of any distribution on [min, max] with that mean is at most
// (mean - min)(max - mean), so this is a hard ceiling on the standard deviation, whatever the shape.
const popoviciu = (r) => Math.sqrt((r.mean - r.min) * (r.max - r.mean));
// The expected range of N standard normal samples, measured with the tool's own generator.
function expectedRange(n, reps, seed) {
  const u = M.rng(seed); let s = 0;
  for (let k = 0; k < reps; k++) { let mn = Infinity, mx = -Infinity; for (let i = 0; i < n; i++) { const g = M.gauss(u); if (g < mn) mn = g; if (g > mx) mx = g; } s += mx - mn; }
  return s / reps;
}
const ER = expectedRange(N, 4000, 20201);

// The repaired displacement standard deviation, read off its own range.
const SD = (ROWS[0].max - ROWS[0].min) / ER;
// The failure probability is a tail integral of the fitted density; set it up as a 1-D box for the tool.
const mean = ROWS[0].mean, lim = ROWS[0].limit, top = lim + 12 * SD, box = { lo: [lim], hi: [top] };
const dens = (v) => Math.exp(-0.5 * ((v[0] - mean) / SD) ** 2) / (SD * Math.sqrt(2 * Math.PI));
const exact = M.tanhSinh((x) => dens([x]), lim, top);

// ---- Figure 1: the running Monte Carlo estimate of that tail, with its own 95 % band
const trace = M.convergence(dens, box, 20000, 7, 40);
const lx = trace.ns.map(Math.log10);
const fig1 = chart({
  title: 'Monte Carlo estimate of the chance of passing 20 mm',
  xLabel: 'Points used', yLabel: 'Estimated probability',
  xFmt: (t) => { const v = 10 ** t; return v >= 1000 ? +(v / 1000).toPrecision(2) + 'k' : String(Math.round(v)); },
  series: [
    { name: 'estimate', x: lx, y: trace.est },
    { name: '95 % band', x: lx, y: trace.est.map((e, i) => e + 1.96 * trace.se[i]), dash: '4 4', colour: 'var(--muted)' },
    { name: '', x: lx, y: trace.est.map((e, i) => e - 1.96 * trace.se[i]), dash: '4 4', colour: 'var(--muted)', noLegend: true },
  ],
  yDomain: [0.15, 0.75],
  hlines: [{ y: exact.value, text: 'exact 0.436' }, { y: ROWS[0].pf, text: 'the paper’s 0.41' }],
  vlines: [{ x: Math.log10(N), text: '500 runs' }],
  desc: 'A plain Monte Carlo estimate of the probability that the displacement passes 20 mm, as the number of sample points grows from four to twenty thousand, with its own 95 per cent error band. At five hundred points the band is wider than the gap between the paper’s 0.41 and the exact 0.436.',
});

// ---- Figure 2: how fast each sampling scheme converges on the same integral
const es = M.errorScaling(dens, box, exact.value, 13, 40, 5);
const lg = (a) => a.map((v) => Math.log10(v));
const fig2 = chart({
  title: 'Error against points used, four sampling schemes',
  xLabel: 'Points used', yLabel: 'Root-mean-square error',
  xFmt: (t) => { const v = 10 ** t; return v >= 1000 ? +(v / 1000).toPrecision(2) + 'k' : String(Math.round(v)); },
  yFmt: (t) => { const v = 10 ** t; return v >= 0.01 ? String(+v.toPrecision(2)) : '1e' + Math.round(t); },
  series: [
    { name: 'plain', x: es.ns.map(Math.log10), y: lg(es.plain) },
    { name: 'antithetic', x: es.ns.map(Math.log10), y: lg(es.anti) },
    { name: 'Halton', x: es.ns.map(Math.log10), y: lg(es.halton) },
    ...(es.sobol ? [{ name: 'Sobol', x: es.ns.map(Math.log10), y: lg(es.sobol) }] : []),
  ],
  yDomain: [-4.2, -0.3],
  vlines: [{ x: Math.log10(512), text: '512', left: true }],
  desc: 'Root-mean-square error of the same tail integral over forty repeats, for plain random points, antithetic pairs, a Halton sequence and a Sobol sequence. Plain and antithetic sampling fall as one over the square root of the count; the two quasi-random sequences fall as one over the count.',
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'converge', figure(fig1, 'Figure 1. The Monte Carlo integration tool’s own convergence trace for the displacement tail, using the repaired standard deviation of ' + SD.toFixed(4) + ' mm. The dashed lines are the estimate’s own 95 % band. At 500 points, the paper’s own sample size, the band is about ±' + (1.96 * trace.se[trace.ns.findIndex((n) => n >= N)]).toFixed(3) + ' wide, so 0.41 and 0.436 are not distinguishable.'));
md = inject(md, 'scaling', figure(fig2, 'Figure 2. Error against the number of points for the same integral, over 40 independent repeats, from the tool’s `errorScaling`. Fitted slopes on the log-log axes: plain ' + M.slope(es.ns, es.plain).toFixed(2) + ', antithetic ' + M.slope(es.ns, es.anti).toFixed(2) + ', Halton ' + M.slope(es.ns, es.halton).toFixed(2) + (es.sobol ? ', Sobol ' + M.slope(es.ns, es.sobol).toFixed(2) : '') + '.'));
fs.writeFileSync(ART, md);

console.log('expected range of %d standard normal samples = %s standard deviations', N, ER.toFixed(4));
for (const r of ROWS) {
  const pop = popoviciu(r), z = (r.limit - r.mean) / r.sd;
  console.log('\n%s (%s): printed sd %s', r.name, r.unit, r.sd);
  console.log('  Popoviciu ceiling on the sd: %s (printed sd is %s times it)', pop.toFixed(4), (r.sd / pop).toFixed(3));
  console.log('  printed range %s, range/printed sd = %s against the expected %s', (r.max - r.min).toFixed(4), ((r.max - r.min) / r.sd).toFixed(3), ER.toFixed(3));
  console.log('  sd implied by its own range: %s', ((r.max - r.min) / ER).toFixed(4));
  console.log('  normal tail above the limit with the printed sd: %s (paper %s)', (1 - 0.5 * (1 + erf(z / Math.SQRT2))).toFixed(4), r.pf);
  console.log('  binomial standard error of the paper\'s own 500-run estimate: %s', Math.sqrt((r.pf * (1 - r.pf)) / N).toFixed(5));
  console.log('  runs needed for +-0.01 at 95 %%: %d', Math.ceil((1.96 / 0.01) ** 2 * r.pf * (1 - r.pf)));
}
function erf(x) { const t = 1 / (1 + 0.5 * Math.abs(x)); const y = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return x >= 0 ? 1 - y : y - 1; }

const zR = (ROWS[1].limit - ROWS[1].mean) / ((ROWS[1].max - ROWS[1].min) / ER);
console.log('\nrotation: with the sd read off its own range the normal tail is %s (paper 0.116)', (1 - 0.5 * (1 + erf(zR / Math.SQRT2))).toFixed(4));
console.log('\ndisplacement sd read off the range: %s mm; exact tail above 20 mm: %s (tanh-sinh, converged %s)', SD.toFixed(4), exact.value.toFixed(6), exact.converged);
console.log('reference() agrees: %s by %s', M.reference(dens, box).value.toFixed(6), M.reference(dens, box).method);
console.log('tail with the sd as printed (13.983): %s', (1 - 0.5 * (1 + erf(((lim - mean) / ROWS[0].sd) / Math.SQRT2))).toFixed(4));
const p500 = M.plain(dens, box, N, M.rng(3)), q500 = M.quasi(dens, box, N, 'halton', 3);
console.log('plain %d points: %s +- %s; Halton %d points: %s +- %s', N, p500.est.toFixed(4), p500.se.toFixed(4), N, q500.est.toFixed(5), q500.se.toFixed(5));
console.log('coverage of the 95 %% bars at %d points over 2000 repeats: %s', N, M.coverage(dens, box, exact.value, N, 2000, 11).toFixed(3));
const i500 = trace.ns.findIndex((n) => n >= N);
console.log('convergence trace at N = %d: %s +- %s', trace.ns[i500], trace.est[i500].toFixed(4), trace.se[i500].toFixed(4));
