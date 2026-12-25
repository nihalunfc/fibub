// Figures and numbers for src/blog/discoveries/bessel-boundary-value-problem-chebyshev-accuracy.md, made with the
// maths of the Chebyshev solver (src/lib/sci/chebyshev-solver.ts) and the Bessel functions of Special functions
// (src/lib/sci/special-functions.ts).
// Run: node scripts/blog-figures/bessel-boundary-value-problem-chebyshev-accuracy.mjs
import fs from 'node:fs';
import * as C from '../../src/lib/sci/chebyshev-solver.ts';
import { besselJ, besselY } from '../../src/lib/sci/special-functions.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/bessel-boundary-value-problem-chebyshev-accuracy.md', import.meta.url);

// The paper's test problem: Bakulin and Revenko (2022), MATEC Web of Conferences 362: 01002,
// doi:10.1051/matecconf/202236201002 (CC BY 4.0), equation (21):
//   x y'' + y' + x y = 0 on [l1, l2] = [1, 12], y(1) = 3, y(12) = 5.
const A = 1, B = 12, YA = 3, YB = 5;
const EQ = "x*u'' + u' + x*u = 0";

// Closed-form solution: Bessel's equation of order zero, so y = c1 J0(x) + c2 Y0(x) with the two end values.
const J = (x) => besselJ(0, x), Y = (x) => besselY(0, x);
const det = J(A) * Y(B) - Y(A) * J(B);
const c1 = (YA * Y(B) - Y(A) * YB) / det, c2 = (J(A) * YB - YA * J(B)) / det;
const exact = (x) => c1 * J(x) + c2 * Y(x);
const exactStr = `${c1.toFixed(10)}*J0(x) ${c2 < 0 ? '-' : '+'} ${Math.abs(c2).toFixed(10)}*Y0(x)`;

// The tool's adaptive solve, with the closed form handed to it so it reports its own error.
const sol = C.solveBVP({ equation: EQ, a: A, b: B, left: C.dirichlet(YA), right: C.dirichlet(YB), exact: exactStr });

// Accuracy against the number of unknowns: collocation at n+1 Chebyshev points, so n+1 unknowns.
const res = C.parseResidual(EQ);
const errAt = (n) => {
  const { u } = C.collocate(res, A, B, C.dirichlet(YA), C.dirichlet(YB), n, undefined);
  const f = { a: A, b: B, c: C.coeffsFromValues(u) };
  let e = 0;
  for (let i = 0; i <= 2000; i++) { const x = A + ((B - A) * i) / 2000; e = Math.max(e, Math.abs(C.evalCheb(f, x) - exact(x))); }
  return e;
};
const DEGS = [4, 6, 8, 10, 12, 13, 14, 16, 20, 24, 28, 32, 40, 48];
const curve = DEGS.map((n) => ({ n, unknowns: n + 1, err: errAt(n) }));
const firstUnder = (tol) => { for (let n = 2; n <= 60; n++) if (errAt(n) < tol) return n; return null; };
const degFor1e3 = firstUnder(1e-3), degFor1e6 = firstUnder(1e-6);

// The paper's own figure uses N = 10 and N = 16 with M = 2 N K unknowns (K = 2), so 20 and 32 unknowns.
const at = (n) => curve.find((p) => p.n === n) ?? { n, unknowns: n + 1, err: errAt(n) };

// What the solution does: zeros and extremes, two ways.
const rootsTool = C.roots(sol.u);
const rootsExact = (() => {
  const out = []; const h = 5e-4;
  for (let x = A; x < B; x += h) { if (exact(x) * exact(x + h) < 0) { let lo = x, hi = x + h; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (exact(lo) * exact(m) <= 0) hi = m; else lo = m; } out.push((lo + hi) / 2); } }
  return out;
})();
const nm = C.norms(sol.u);

// Extension the paper has no closed form for: the Sturm-Liouville eigenvalues of the same operator,
// -(x u')' = lambda x u with u(1) = u(12) = 0, against the roots of the Bessel cross-product.
const eig = C.eigenproblem({ operator: "-x*u'' - u'", weight: 'x', a: A, b: B, left: C.dirichlet(0), right: C.dirichlet(0), count: 6 });
const cross = (k) => besselJ(0, k) * besselY(0, 12 * k) - besselY(0, k) * besselJ(0, 12 * k);
const kExact = (() => { const out = []; const h = 2e-4; for (let k = 0.05; k < 2.2 && out.length < 6; k += h) { if (cross(k) * cross(k + h) < 0) { let lo = k, hi = k + h; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (cross(lo) * cross(m) <= 0) hi = m; else lo = m; } out.push((lo + hi) / 2); } } return out; })();

// ---------------------------------------------------------------- figure 1: the solution
const xs = Array.from({ length: 111 }, (_, i) => +(A + ((B - A) * i) / 110).toFixed(4));
const fig1 = chart({
  title: 'The paper\'s test problem, solved to machine precision',
  xLabel: 'x', yLabel: 'y(x)',
  series: [
    { name: 'Chebyshev', kind: 'line', x: xs, y: xs.map((x) => +C.evalCheb(sol.u, x).toFixed(3)) },
    { name: 'J0, Y0 exact', kind: 'dots', x: xs.filter((_, i) => i % 5 === 0), y: xs.filter((_, i) => i % 5 === 0).map((x) => +exact(x).toFixed(3)), size: 3 },
  ],
  xDomain: [A, B], yDomain: [-12, 9], hlines: [{ y: 0, text: '' }],
  vlines: rootsExact.map((r) => ({ x: +r.toFixed(3), text: '' })),
  desc: 'The solution of x y\'\' + y\' + x y = 0 on [1, 12] with y(1) = 3 and y(12) = 5, from the Chebyshev solver and from the closed-form combination of J0 and Y0. The two agree to 1e-11, and the dashed lines mark the four interior zeros.',
  height: 280,
});

// ---------------------------------------------------------------- figure 2: accuracy against unknowns
const fig2 = chart({
  title: 'How many unknowns the answer needs',
  xLabel: 'Unknowns (Chebyshev points)', yLabel: 'Largest error',
  series: [{ name: '', noLegend: true, kind: 'line', x: curve.map((p) => p.unknowns), y: curve.map((p) => +Math.log10(p.err).toFixed(4)) }],
  xDomain: [5, 50], yDomain: [-13, 1],
  yTicks: [0, -2, -4, -6, -8, -10, -12], yFmt: (t) => (t === 0 ? '1' : `1e${t}`),
  hlines: [{ y: -3, text: "the paper's stated 1e-3" }],
  vlines: [{ x: 32, text: "the paper's 32 unknowns", left: true }],
  desc: 'Largest error of the Chebyshev collocation solution against the exact Bessel combination, as the number of unknowns grows. The error passes 1e-3 at 15 unknowns and reaches about 1e-8 at the 32 unknowns the paper used.',
  height: 280,
});

console.log(JSON.stringify({
  c1: +c1.toPrecision(12), c2: +c2.toPrecision(12), exactStr,
  endpoints: [+exact(A).toFixed(12), +exact(B).toFixed(12)],
  solve: { points: sol.n, degree: C.degree(sol.u), converged: sol.converged, residual: +sol.residual.toPrecision(4), maxError: +sol.error.toPrecision(4) },
  curve: curve.map((p) => ({ unknowns: p.unknowns, err: +p.err.toPrecision(3) })),
  degFor1e3, unknownsFor1e3: degFor1e3 + 1, degFor1e6, unknownsFor1e6: degFor1e6 + 1,
  errAt20unknowns: +at(19).err.toPrecision(3), errAt32unknowns: +at(31).err.toPrecision(3),
  rootsTool: rootsTool.map((v) => +v.toFixed(5)), rootsExact: rootsExact.map((v) => +v.toFixed(5)),
  norms: { max: { x: +nm.max.x.toFixed(5), y: +nm.max.y.toFixed(5) }, min: { x: +nm.min.x.toFixed(5), y: +nm.min.y.toFixed(5) }, linf: +nm.linf.toFixed(5), integral: +nm.integral.toFixed(5), mean: +nm.mean.toFixed(5) },
  eigen: { grid: eig.n, converged: eig.converged, spurious: eig.spurious, values: eig.values.slice(0, 6).map((v) => +v.toPrecision(10)) },
  eigenExactK: kExact.map((v) => +v.toPrecision(10)),
  eigenExactLambda: kExact.map((v) => +(v * v).toPrecision(10)),
  eigenRelErr: eig.values.slice(0, 6).map((v, i) => +(v / (kExact[i] * kExact[i]) - 1).toPrecision(3)),
  eigenAsymptotic: [1, 2, 3, 4, 5, 6].map((n) => +Math.pow((n * Math.PI) / 11, 2).toPrecision(8)),
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'solution', figure(fig1, 'Figure 1. The paper\'s test problem solved by the Chebyshev solver (line) and by the closed-form combination of the Bessel functions J0 and Y0 (dots). The dashed lines mark the four interior zeros, which both routes put at the same four places.'));
  md = inject(md, 'accuracy', figure(fig2, 'Figure 2. Largest error of the Chebyshev collocation solution against the exact answer, as the number of unknowns grows. The paper reports an error under 1e-3 with 32 unknowns; Chebyshev collocation passes that mark with 15, and reaches 1.4e-8 with 32.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
