// Figures for src/blog/discoveries/polynomial-potential-ground-state-energies-recomputed.md.
// The maths is the Perturbation theory checker's (src/lib/sci/phpert.ts: perturb, which gives the first, second
// and third order corrections and the exact eigenvalues of H0 + lambda V), with the 1D Schrodinger solver
// (src/lib/sci/phschro.ts: energies, a finite-difference grid) as an independent second method.
// Run: node scripts/blog-figures/polynomial-potential-ground-state-energies-recomputed.mjs
import fs from 'node:fs';
import { perturb } from '../../src/lib/sci/phpert.ts';
import { energies } from '../../src/lib/sci/phschro.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/polynomial-potential-ground-state-energies-recomputed.md', import.meta.url);

// --- The oscillator basis. H = -d2/dy2 + v(y), so with x = (a + a+)/sqrt(2) the reference part
// H0 = -d2/dy2 + y^2 is diagonal with entries 2n + 1, and V = v(y) - y^2 is everything else.
// Powers of y are built one size larger and then cut, so each cut matrix element is exact, and V is
// symmetrised as a belt-and-braces step against round-off, and fromReal-style complex pairs are what perturb wants.
function matrices(N) {
  const P = N + 8;
  const yb = Array.from({ length: P }, (_, i) => Array.from({ length: P }, (_, j) => (j === i + 1 ? Math.sqrt(j / 2) : i === j + 1 ? Math.sqrt(i / 2) : 0)));
  const mm = (A, B) => A.map((r) => B[0].map((_, j) => r.reduce((s, a, k) => s + a * B[k][j], 0)));
  const y2b = mm(yb, yb), y3b = mm(y2b, yb), y4b = mm(y2b, y2b);
  const cut = (A) => A.slice(0, N).map((r) => r.slice(0, N));
  return { y: cut(yb), y2: cut(y2b), y3: cut(y3b), y4: cut(y4b) };
}
const toC = (A) => A.map((r) => r.map((x) => [x, 0]));
/** c = [c1, c2, c3, c4], the coefficients of y, y^2, y^3, y^4 in v(y). */
function run(c, N = 32, lam = 1) {
  const { y, y2, y3, y4 } = matrices(N);
  const H0 = toC(Array.from({ length: N }, (_, i) => Array.from({ length: N }, (_, j) => (i === j ? 2 * i + 1 : 0))));
  const Vr = Array.from({ length: N }, (_, i) => Array.from({ length: N }, (_, j) => c[0] * y[i][j] + (c[1] - 1) * y2[i][j] + c[2] * y3[i][j] + c[3] * y4[i][j]));
  const r = perturb(H0, toC(Vr.map((row, i) => row.map((x, j) => (x + Vr[j][i]) / 2))), lam);
  const k = r.levels.map((_, i) => i).sort((a, b) => r.levels[a].exact - r.levels[b].exact)[0];
  return { r, g: r.levels[k], k };
}
const vFun = (c) => (y) => c[0] * y + c[1] * y * y + c[2] * y ** 3 + c[3] * y ** 4;
// chart() clips on x but not on y, so anything outside the window is blanked here instead.
const clip = (ys, lo, hi) => ys.map((v) => (v >= lo && v <= hi ? v : NaN));

// The three polynomial potentials the paper names, and the harmonic-plus-linear one that fixes the convention.
const POT = [
  { id: 'v1', label: 'y + y²', c: [1, 1, 0, 0], evm: 0.749999, enm: 0.750009, ee: 0.750 },
  { id: 'v6', label: 'y + y² + y³ + y⁴', c: [1, 1, 1, 1], evm: 1.035545, enm: 1.034035, ee: 1.049869897 },
  { id: 'v7', label: 'y² + y³ + y⁴', c: [0, 1, 1, 1], evm: 1.311036, enm: 1.31026, ee: 1.308642 },
  { id: 'v8', label: 'y³ + y⁴', c: [0, 0, 1, 1], evm: 0.907941, enm: 0.905322, ee: 0.912247 },
];
for (const p of POT) {
  p.exact = run(p.c).g;
  p.grid = energies(vFun(p.c), -9, 9, 4000, 3, 1)[0];
}

// ---- 1. The ground state of H0 + lambda V along lambda, exact against the perturbation series.
{
  const { r, k } = run([1, 1, 1, 1]);
  const L = r.lambdas, E = r.exactCurves[k], g = r.levels[k];
  const pt = (n) => L.map((l) => g.E0 + l * g.E1 + (n > 1 ? l * l * g.E2 : 0) + (n > 2 ? l ** 3 * g.E3 : 0));
  const fig = chart({
    title: 'Why perturbation theory cannot do this potential',
    xLabel: 'λ, the strength of y + y³ + y⁴ added to the oscillator', yLabel: 'ground-state energy',
    xDomain: [0, 1.5], yDomain: [-1.5, 4],
    series: [
      { name: 'exact (diagonalised)', x: L, y: clip(E, -1.5, 4), kind: 'line' },
      { name: 'first order', x: L, y: clip(pt(1), -1.5, 4), kind: 'line', dash: '5 3' },
      { name: 'second order', x: L, y: clip(pt(2), -1.5, 4), kind: 'line', dash: '2 3' },
      { name: 'third order', x: L, y: clip(pt(3), -1.5, 4), kind: 'line', dash: '7 3 2 3' },
    ],
    vlines: [{ x: 1, text: 'the paper’s potential', dy: 14, left: true }],
    desc: 'The exact ground state rises smoothly from 1 to 1.034 as lambda goes from 0 to 1, while the first, second and third order perturbation series diverge from it almost at once.',
  });
  var fig1 = fig;
}

// ---- 2. The three potentials and the ground-state energies we get for them.
{
  const Y = Array.from({ length: 161 }, (_, i) => -2.4 + i * (4.0 / 160));
  const fig = chart({
    title: 'Three polynomial wells and their lowest level',
    xLabel: 'y', yLabel: 'v(y) (same units as the energy)',
    xDomain: [-2.4, 1.6], yDomain: [-1.2, 5],
    series: POT.slice(1).map((p, i) => ({ name: p.label, x: Y, y: clip(Y.map(vFun(p.c)), -1.2, 5), kind: 'line', colour: ['var(--c-blog)', 'var(--c-tools)', 'var(--ink)'][i] })),
    hlines: POT.slice(1).map((p) => ({ y: p.exact.exact, text: `${p.label}: ${p.exact.exact.toFixed(4)}` })),
    desc: 'The three potentials the paper names, with the ground-state energy we compute for each drawn as a dashed line across the well.',
  });
  var fig2 = fig;
}

// ---- 3. Convergence of the basis diagonalisation, against the paper's two numerical columns.
{
  const NS = [8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32];
  const series = POT.slice(1).map((p, i) => {
    const ref = p.exact.exact;
    return { name: p.label, x: NS, y: clip(NS.map((N) => Math.max(1e-12, Math.abs(run(p.c, N).g.exact - ref))).map((e) => Math.log10(e)), -10, -1), kind: 'line', colour: ['var(--c-blog)', 'var(--c-tools)', 'var(--ink)'][i] };
  });
  const fig = chart({
    title: 'How big a basis the answer needs',
    xLabel: 'oscillator states kept in H₀ and V', yLabel: 'difference from the 32-state answer',
    xDomain: [8, 32], yDomain: [-10, -1],
    yTicks: [-10, -8, -6, -4, -2], yFmt: (t) => `1e${t}`,
    series,
    hlines: [{ y: Math.log10(3e-5), text: 'the paper’s Numerov column sits here' }],
    desc: 'The difference between the ground state at N oscillator states and at 32 falls below one part in a million by about twenty states for all three potentials.',
  });
  var fig3 = fig;
}

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'lambda', figure(fig1, 'The exact ground state of the oscillator plus λ(y + y³ + y⁴), against the first, second and third order perturbation series. Made with perturb() from src/lib/sci/phpert.ts; the paper’s potential is λ = 1.'));
md = inject(md, 'wells', figure(fig2, 'The three polynomial potentials named in the paper, with the ground-state energy we compute for each. Made with src/lib/sci/phpert.ts.'));
md = inject(md, 'basis', figure(fig3, 'Convergence of the ground state with the number of oscillator states kept. The dashed line marks the size of the gap between our answer and the paper’s Numerov column.'));
fs.writeFileSync(ART, md);

// --- Console: every number the article quotes.
for (const p of POT) {
  const g = p.exact;
  console.log(p.id.padEnd(3), p.label.padEnd(20), 'exact', g.exact.toFixed(7), 'grid', p.grid.toFixed(7),
    '| pt1', g.pt1.toFixed(4), 'pt2', g.pt2.toFixed(4), 'pt3', g.pt3.toFixed(4),
    '| Evm', p.evm, 'Enm', p.enm, 'Ee', p.ee,
    '| Ee-ours', (p.ee - g.exact).toExponential(3), `(${(100 * (p.ee - g.exact) / g.exact).toFixed(3)} %)`,
    '| Enm-ours', (p.enm - g.exact).toExponential(3));
}
for (const p of POT) console.log(p.id, 'dE/E vs Enm', ((p.evm - p.enm) / p.enm).toExponential(4), ' vs Ee', ((p.evm - p.ee) / p.ee).toExponential(4), ' Evm above exact?', p.evm > p.exact.exact, ' Ee above Evm?', p.ee > p.evm);
console.log('maxRatio at lambda = 1 for v6:', run([1, 1, 1, 1]).r.maxRatio.toFixed(2));
