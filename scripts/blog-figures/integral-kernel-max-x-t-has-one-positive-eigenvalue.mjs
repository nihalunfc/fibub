// Figures for src/blog/discoveries/integral-kernel-max-x-t-has-one-positive-eigenvalue.md, made with the maths of
// the Integral equations tool (src/lib/sci/integral-equations.ts: kernelSpectrum, the Nystrom Gauss-Legendre
// discretisation, and fredholm2).
// Run: node scripts/blog-figures/integral-kernel-max-x-t-has-one-positive-eigenvalue.mjs
import fs from 'node:fs';
import { kernelSpectrum, fredholm2 } from '../../src/lib/sci/integral-equations.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/integral-kernel-max-x-t-has-one-positive-eigenvalue.md', import.meta.url);
const PI = Math.PI;

// ---- the three kernels of the paper, all on L^2(0, 1) ----
const KMIN = (x, t) => Math.min(x, t);
const KMAX = (x, t) => Math.max(x, t);
const KPAP = (x, t) => 1 - Math.max(x, t);   // the paper's K

// ---- closed forms ----
// min(x, t): mu_n = 1/((n - 1/2)^2 pi^2)  (and 1 - max(x, t) is the same operator after x -> 1 - x)
const muMin = (n) => 1 / ((n - 0.5) ** 2 * PI * PI);
// max(x, t): mu phi'' = phi with phi'(0) = 0 and phi(1) = phi'(1).
//   one positive root from k tanh k = 1 (mu = 1/k^2), then negatives from k tan k = -1 (mu = -1/k^2)
const root = (f, a, b) => { for (let i = 0; i < 300; i++) { const m = (a + b) / 2; if (f(a) * f(m) <= 0) b = m; else a = m; } return (a + b) / 2; };
const kPos = root((k) => k * Math.tanh(k) - 1, 0.5, 3);
const kNeg = Array.from({ length: 6 }, (_, i) => root((k) => -(k * Math.tan(k) + 1), (i + 0.5) * PI + 1e-9, (i + 1) * PI - 1e-12));
const muMaxExact = [1 / kPos ** 2, ...kNeg.map((k) => -1 / k ** 2)];

// ---- what the tool computes ----
const GRID = 160;
const spMin = kernelSpectrum(KMIN, 0, 1, GRID);
const spMax = kernelSpectrum(KMAX, 0, 1, GRID);
const spPap = kernelSpectrum(KPAP, 0, 1, GRID);

// ---- figure 1: the first six eigenvalues of each kernel ----
const IDX = [1, 2, 3, 4, 5, 6];
const fig1 = chart({
  title: 'First six eigenvalues of three kernels on (0, 1)', xLabel: 'Eigenvalue number', yLabel: 'Eigenvalue μ',
  series: [
    { name: 'K = min(x, t)', kind: 'dots', x: IDX, y: spMin.mu.map((v) => +v.toFixed(6)), size: 4 },
    { name: 'K = max(x, t)', kind: 'dots', x: IDX, y: spMax.mu.map((v) => +v.toFixed(6)), size: 4 },
    { name: 'Paper’s formula for max', kind: 'dots', x: IDX, y: IDX.map((n) => +(-muMin(n)).toFixed(6)), size: 4, colour: 'var(--muted)' },
  ],
  xDomain: [0.6, 6.4], yDomain: [-0.5, 0.8],
  hlines: [{ y: 0, text: '' }],
  desc: 'The first six eigenvalues of the kernels min(x, t) and max(x, t) computed by the tool, and the published formula for max(x, t). The computed max kernel has one positive eigenvalue near 0.695; the published formula has none.',
  height: 290,
});

// ---- figure 2: convergence of the largest eigenvalue with the Nystrom grid ----
const NS = [10, 14, 20, 28, 40, 56, 80, 112, 160];
const topPap = NS.map((n) => +kernelSpectrum(KPAP, 0, 1, n).mu[0].toFixed(7));
const topMax = NS.map((n) => +kernelSpectrum(KMAX, 0, 1, n).mu[0].toFixed(7));
const fig2 = chart({
  title: 'Largest eigenvalue against the number of quadrature points', xLabel: 'Gauss–Legendre points n', yLabel: 'Largest eigenvalue μ₁',
  series: [
    { name: 'K = max(x, t)', kind: 'dots', x: NS, y: topMax, size: 4, colour: 'var(--c-tools)' },
    { name: 'K = 1 − max(x, t)', kind: 'dots', x: NS, y: topPap, size: 4 },
  ],
  xDomain: [0, 170], yDomain: [0.39, 0.71],
  hlines: [{ y: +(1 / kPos ** 2).toFixed(7), text: '1/k² = 0.694817' }, { y: +(4 / (PI * PI)).toFixed(7), text: '4/π² = 0.405285' }],
  desc: 'The largest computed eigenvalue of each kernel against the number of Gauss-Legendre points, converging on the closed forms 0.694817 and 0.405285.',
  height: 290,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'spectra', figure(fig1, `Figure 1. The first six eigenvalues of each kernel on (0, 1), from the Integral equations tool's own Nyström discretisation with ${GRID} Gauss–Legendre points. min(x, t) is positive throughout; max(x, t) has one positive eigenvalue at 0.6948 and then negative ones; the published formula for max(x, t) is the mirror image of the min spectrum and has no positive value at all.`));
md = inject(md, 'convergence', figure(fig2, `Figure 2. The same calculation at nine grid sizes. Both kernels' largest eigenvalues settle on their closed forms: 1/k² = 0.694817 with k tanh k = 1 for max(x, t), and 4/π² = 0.405285 for 1 − max(x, t), which is the paper's own kernel.`));
fs.writeFileSync(ART, md);

// ---- everything the article quotes ----
console.log('k tanh k = 1 -> k =', kPos.toFixed(10), ' mu =', (1 / kPos ** 2).toFixed(10));
console.log('k tan k = -1 roots:', kNeg.map((v) => +v.toFixed(6)).join(', '));
console.log('max exact mu   :', muMaxExact.map((v) => +v.toFixed(8)).join(', '));
console.log('max tool mu    :', spMax.mu.map((v) => +v.toFixed(8)).join(', '));
console.log('min exact mu   :', IDX.map((n) => +muMin(n).toFixed(8)).join(', '));
console.log('min tool mu    :', spMin.mu.map((v) => +v.toFixed(8)).join(', '));
console.log('1-max tool mu  :', spPap.mu.map((v) => +v.toFixed(8)).join(', '));
console.log('identical min / 1-max spectra?', spMin.mu.every((v, i) => Math.abs(v - spPap.mu[i]) < 1e-12));
console.log('characteristic values 1/mu, max:', spMax.mu.slice(0, 3).map((v) => +(1 / v).toFixed(5)).join(', '));
console.log('characteristic values 1/mu, 1-max:', spPap.mu.slice(0, 3).map((v) => +(1 / v).toFixed(5)).join(', '));
console.log('operator norm 4/pi^2 =', (4 / PI ** 2).toFixed(8), ' paper bound 1/sqrt6 =', (1 / Math.sqrt(6)).toFixed(8), ' ratio', (Math.sqrt(1 / 6) / (4 / PI ** 2)).toFixed(6));
console.log('true lambda range pi^2/4 =', (PI * PI / 4).toFixed(8), ' paper range sqrt6 =', Math.sqrt(6).toFixed(8));
console.log('trace: sum of 6 computed mu, max =', spMax.mu.reduce((a, b) => a + b, 0).toFixed(6), '(integral of k(x,x) = 0.5); paper formula sums to -0.5');
const sol = fredholm2(KPAP, () => 1, 1, 0, 1, 80);
console.log('fredholm2 lam=1, K=1-max, f=1:  y(0)=', sol.at(0).toFixed(6), 'y(0.5)=', sol.at(0.5).toFixed(6), 'y(1)=', sol.at(1).toFixed(6), 'singular', sol.singular);
console.log('fig1 bytes', fig1.length, 'fig2 bytes', fig2.length);
