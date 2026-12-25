// Figures for src/blog/discoveries/fractional-forcing-rebuilt-caputo-power-rule.md, made with the maths of the
// Fractional derivatives tool (src/lib/sci/fractional-derivatives.ts: the Caputo power rule and the
// Gruenwald-Letnikov derivative with Richardson extrapolation).
// Run: node scripts/blog-figures/fractional-forcing-rebuilt-caputo-power-rule.mjs
import fs from 'node:fs';
import { caputoPower, caputo, rgamma } from '../../src/lib/sci/fractional-derivatives.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/fractional-forcing-rebuilt-caputo-power-rule.md', import.meta.url);
const G = (x) => 1 / rgamma(x);

// ---------------------------------------------------------------- the paper's four test problems
// Pasca, Razzaghi and Lapadat (2019), ITM Web Conf. 29, 01011, doi:10.1051/itmconf/20192901011 (CC BY 4.0).
// Each problem states an exact solution, so its forcing f(x) follows from the Caputo power rule
// D^alpha x^k = Gamma(k+1)/Gamma(k+1-alpha) x^(k-alpha), which is exactly what caputoPower() returns at x = 1.
const PROB = [
  { n: 1, alpha: 0.5, coef: 0.5, terms: [[2, 1]], poly: 'y″ + 0.5 D^0.5 y + y', exact: 'x² + 1' },
  { n: 2, alpha: 1.5, coef: 1, terms: [[2, 1]], poly: 'y″ + D^1.5 y + y', exact: 'x²' },
  { n: 3, alpha: 0.3, coef: 1, terms: [[2, 1], [3, -1]], poly: 'y″ + D^0.3 y', exact: 'x² − x³' },
  { n: 4, alpha: 0.7, coef: -1, terms: [[5, 1], [4, -1]], poly: 'y″ + x²y − D^0.7 y + y', exact: 'x⁵ − x⁴' },
];
const forcing = PROB.map((p) => ({ n: p.n, alpha: p.alpha, parts: p.terms.map(([k, s]) => ({ k, coef: +(p.coef * s * caputoPower(k, p.alpha, 1)).toFixed(6), power: +(k - p.alpha).toFixed(4) })) }));

// ---------------------------------------------------------------- Figure 1: does the tool's numerical derivative
// reproduce the exact power rule? Error at x = 1 against the number of steps, for the four orders the paper uses.
const NS = [20, 40, 80, 160, 320, 640, 1280, 2560];
const conv = PROB.map((p) => {
  const fAt = (t) => p.terms.reduce((s, [k, sg]) => s + sg * Math.pow(t, k), 0);
  const want = p.terms.reduce((s, [k, sg]) => s + sg * caputoPower(k, p.alpha, 1), 0);
  const err = NS.map((n) => { const r = caputo(fAt, 1, n, p.alpha, true); return Math.abs(r.d[r.d.length - 1] - want); });
  return { n: p.n, alpha: p.alpha, want: +want.toFixed(8), err, rate: +(Math.log(err[2] / err[err.length - 1]) / Math.log(NS[NS.length - 1] / NS[2])).toFixed(2) };
});
const fig1 = chart({
  title: 'Numerical Caputo derivative against the exact power rule',
  xLabel: 'Steps used (log₁₀)', yLabel: 'Error at x = 1 (log₁₀)',
  series: conv.map((c) => ({ name: `α = ${c.alpha}`, kind: 'line', x: NS.map((n) => +Math.log10(n).toFixed(4)), y: c.err.map((e) => +Math.log10(e).toFixed(4)) })),
  xDomain: [Math.log10(20), Math.log10(2560)], yDomain: [-10, -1],
  xFmt: (v) => String(Math.round(10 ** v)), yFmt: (v) => (v === Math.round(v) ? `1e${Math.round(v)}` : ''),
  yTicks: [-10, -9, -8, -7, -6, -5, -4, -3, -2, -1],
  desc: 'The error of the tool’s Gruenwald-Letnikov Caputo derivative at x = 1, against the exact power rule, for the four fractional orders in the paper. Every curve falls steadily as the number of steps grows.',
  height: 270,
});

// ---------------------------------------------------------------- Figure 2: Application 3's printed error column,
// against the error its printed polynomial implies, and against the residual recovered from the table itself.
const xs = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];
const PRINTED3 = [2.46e-10, 7.24e-10, 1.32e-9, 1.94e-9, 2.47e-9, 2.80e-9, 2.82e-9, 2.43e-9, 1.53e-9];
const C1 = 9.51518e-10;                 // the paper's printed linear coefficient for Application 3
// Printed literally, the Application 3 polynomial differs from the exact solution by exactly C1 * x.
const implied3 = xs.map((x) => C1 * x);
// Recover the real residual. The paper's own table has error 0 at x = 1, so c1 + c2 + c3 = 0; with c1 printed,
// only c2 is free, and one least-squares fit over the nine printed values settles it.
const basis = (x) => x * x - x * x * x;                       // the shape of (c2 x^2 + c3 x^3) once c3 = -(c1 + c2)
const target = xs.map((x, i) => PRINTED3[i] - (C1 * x - C1 * x * x * x));
let num = 0, den = 0;
for (const [i, x] of xs.entries()) { num += basis(x) * target[i]; den += basis(x) * basis(x); }
const c2 = num / den, c3 = -(C1 + c2);
const fit3 = xs.map((x) => C1 * x + c2 * x * x + c3 * x * x * x);
const rms3 = Math.sqrt(fit3.reduce((s, v, i) => s + (v - PRINTED3[i]) ** 2, 0) / xs.length);
const nano = (a) => a.map((v) => +(v * 1e9).toFixed(4));
const fig2 = chart({
  title: 'Application 3: the printed errors and what the printed answer gives',
  xLabel: 'x', yLabel: 'Error × 10⁹',
  series: [
    { name: 'Paper’s table', kind: 'dots', x: xs, y: nano(PRINTED3), size: 3.2 },
    { name: 'Printed answer', kind: 'line', x: xs, y: nano(implied3) },
    { name: 'Recovered', kind: 'line', x: xs, y: nano(fit3), dash: '5 3', colour: 'var(--ink)' },
  ],
  xDomain: [0, 1], yDomain: [0, 3.2],
  desc: 'Application 3: the nine error values the paper prints, the much smaller straight line the paper’s own printed answer implies, and the cubic residual recovered from the table itself, which passes through every point.',
  height: 265,
});

// ---------------------------------------------------------------- numbers quoted in the article
const impl1_3 = C1;                                            // |error at x = 1| from the printed Application 3 answer
const impl1_4 = Math.abs(-1.22172e-15 + 1.3919e-13 + 5.10892e-13);
const out = {
  forcing,
  gammas: { 'G(2.5)': +G(2.5).toFixed(6), 'G(2.7)': +G(2.7).toFixed(6), 'G(3.7)': +G(3.7).toFixed(6), 'G(1.5)': +G(1.5).toFixed(6), 'G(4.3)': +G(4.3).toFixed(6), 'G(5.3)': +G(5.3).toFixed(6) },
  fourOverRootPi: +(4 / Math.sqrt(Math.PI)).toFixed(6),
  conv: conv.map((c) => ({ alpha: c.alpha, want: c.want, first: c.err[0].toExponential(2), last: c.err[c.err.length - 1].toExponential(2), rate: c.rate })),
  printed3: PRINTED3, implied3: implied3.map((v) => +v.toExponential(4)),
  ratio3: PRINTED3.map((v, i) => +(v / implied3[i]).toFixed(2)),
  c1: C1, c2: +c2.toExponential(5), c3: +c3.toExponential(5),
  fit3: fit3.map((v) => +v.toExponential(4)), rms3: +rms3.toExponential(3), rmsPct: +((rms3 / Math.max(...PRINTED3)) * 100).toPrecision(3),
  impliedAtOne: { app3: impl1_3.toExponential(5), app4: impl1_4.toExponential(5) },
  app4Ratio: +(impl1_4 / 2.72e-15).toFixed(0),
  sizes: [fig1.length, fig2.length].map((n) => +(n / 1024).toFixed(1)),
};
console.log(JSON.stringify(out, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'convergence', figure(fig1, 'Figure 1. The Fractional derivatives tool’s numerical Caputo derivative, measured against the exact power rule at x = 1, for the four fractional orders the paper uses. Both come from the tool’s own module; nothing here is taken from the paper.'));
  md = inject(md, 'app3', figure(fig2, 'Figure 2. Application 3. Dots: the nine error values the paper prints. Solid line: the error its printed answer actually makes. Dashed line: the residual recovered from the table, using only the paper’s printed linear coefficient and its own zero at x = 1.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', out.sizes.map((n) => n + ' KB').join(', '));
}
