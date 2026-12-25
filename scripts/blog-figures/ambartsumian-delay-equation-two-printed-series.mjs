// Figures for src/blog/discoveries/ambartsumian-delay-equation-two-printed-series.md.
// The summing, the convergence tests and the recognition of closed-form sums all come from the maths behind
// the Series lab tool (src/lib/sci/series-lab.ts: compileTerm, partialSums, analyse, recognise).
// The two series are the paper's own: its power series (its general term) and its Adomian components,
// rebuilt from the paper's own recurrence so that the printed closed forms can be tested against it.
// Run: node scripts/blog-figures/ambartsumian-delay-equation-two-printed-series.mjs
import fs from 'node:fs';
import { compileTerm, partialSums, analyse, recognise } from '../../src/lib/sci/series-lab.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/ambartsumian-delay-equation-two-printed-series.md', import.meta.url);
const LAM = 1;

// ---- the paper's power series: a_i = lambda * prod_{k=1..i} (q^-k - 1) * t^i / i!
// Evaluated term by term from the previous term, because t^i and i! both overflow on their own.
function powerTerms(q, t, N) {
  const out = [LAM]; let a = LAM;
  for (let i = 1; i <= N; i++) { a *= (Math.pow(q, -i) - 1) * (t / i); out.push(a); }
  return out;
}
// ---- the paper's Adomian recurrence, Eq. (10): y_i = (1/q) e^-t integral_0^t e^s y_{i-1}(s/q) ds.
// With y_0 = lambda e^-t every y_i is a sum of exponentials e^(-t/q^j); these are their exact coefficients.
function admCoefficients(q, N) {
  const c = [[LAM]];
  for (let n = 0; n < N; n++) {
    const prev = c[n], next = new Array(prev.length + 1).fill(0); let zero = 0;
    for (let j = 0; j < prev.length; j++) { const w = (1 / q) * prev[j] / (1 - Math.pow(q, -(j + 1))); next[j + 1] += w; zero -= w; }
    next[0] += zero; c.push(next);
  }
  return c;
}
const admTerm = (coef, q, t) => coef.reduce((s, v, j) => s + v * Math.exp(-t / Math.pow(q, j)), 0);

// ---- the four components exactly as the paper prints them, and with the denominators repaired
const printed = {
  y0: (q, t) => LAM * Math.exp(-t),
  y1: (q, t) => (LAM / (q - 1)) * (Math.exp(-t / q) - Math.exp(-t)),
  y2: (q, t) => (LAM / ((q * q - 1) * (q + 1))) * (q * Math.exp(-t / q ** 2) - (q + 1) * Math.exp(-t / q) + Math.exp(-t)),
  y3: (q, t) => (LAM / ((q ** 3 - 1) * (q + 1))) * (q ** 3 * Math.exp(-t / q ** 3) - (q ** 3 + q * q + q) * Math.exp(-t / q ** 2) + (1 + q + q * q) * Math.exp(-t / q) - Math.exp(-t)),
};
const repaired = {
  y0: printed.y0, y1: printed.y1,
  y2: (q, t) => (LAM / ((q - 1) ** 2 * (q + 1))) * (q * Math.exp(-t / q ** 2) - (q + 1) * Math.exp(-t / q) + Math.exp(-t)),
  y3: (q, t) => (LAM / ((q - 1) ** 2 * (q ** 3 - 1) * (q + 1))) * (q ** 3 * Math.exp(-t / q ** 3) - (q ** 3 + q * q + q) * Math.exp(-t / q ** 2) + (1 + q + q * q) * Math.exp(-t / q) - Math.exp(-t)),
};
const sum4 = (set, q, t) => set.y0(q, t) + set.y1(q, t) + set.y2(q, t) + set.y3(q, t);

// ---- the reference solution: Phi_40, the Adomian series taken far past convergence
const CO = {}; const phi = (q, t, n) => { CO[q] = CO[q] || admCoefficients(q, 60); const terms = []; for (let i = 0; i <= n; i++) terms.push(admTerm(CO[q][i], q, t)); return partialSums((k) => terms[k], 0, n + 1)[n]; };
const TRUE = (q, t) => phi(q, t, 40);

// ---- how many terms each series needs
function termsNeeded(q, t, tol = 1e-10) {
  const ref = TRUE(q, t);
  const pt = powerTerms(q, t, 400), ps = partialSums((n) => pt[n], 0, 401);
  let np = null; for (let i = 0; i <= 400; i++) if (np === null && Number.isFinite(ps[i]) && Math.abs(ps[i] - ref) < tol) np = i + 1;
  const at = []; CO[q] = CO[q] || admCoefficients(q, 60);
  for (let i = 0; i <= 40; i++) at.push(admTerm(CO[q][i], q, t));
  const as = partialSums((n) => at[n], 0, 41);
  let na = null; for (let i = 0; i <= 40; i++) if (na === null && Math.abs(as[i] - ref) < tol) na = i + 1;
  return { ref, power: np, adm: na, powerSum: ps[399], phi11: as[10], powerErrs: ps.map((v) => Math.abs(v - ref)), admErrs: as.map((v) => Math.abs(v - ref)) };
}

const Q = [1.5, 1.6, 2, 3];
const poch = Q.map((q) => { let p = 1; for (let k = 1; k <= 300; k++) p *= 1 - Math.pow(q, -k); return { q, p }; });

// ---- Figure 1: how big the power series' terms get
const NN = Array.from({ length: 141 }, (_, i) => i);
const fig1 = chart({
  title: 'Power series terms at q = 2: the price of a large t',
  xLabel: 'Term number n', yLabel: '|term|',
  xDomain: [0, 140], yDomain: [-20, 18], yTicks: [-20, -15, -10, -5, 0, 5, 10, 15], yFmt: (v) => `1e${Math.round(v)}`,
  series: [5, 20, 40].map((t) => ({ name: `t = ${t}`, x: NN, y: powerTerms(2, t, 140).map((a) => Math.log10(Math.abs(a) || 1e-300)), kind: 'line' })),
  desc: 'The size of the terms of the paper’s power series at q equals 2, for t equals 5, 20 and 40, on a logarithmic scale. The terms peak near n equals t, reaching ten to the fourteenth power at t equals 40 before falling away.',
});

// ---- Figure 2: error against the number of terms, both series
const T10 = termsNeeded(1.5, 10);
const idx = Array.from({ length: 61 }, (_, i) => i + 1);
const fig2 = chart({
  title: 'Terms needed at q = 1.5, t = 10',
  xLabel: 'Terms used', yLabel: 'Error',
  xDomain: [1, 50], yDomain: [-16, 1], yTicks: [-16, -12, -8, -4, 0], yFmt: (v) => `1e${Math.round(v)}`,
  series: [
    { name: 'power series', x: idx, y: idx.map((n) => Math.log10(Math.max(T10.powerErrs[n - 1] ?? 1e-16, 1e-16))), kind: 'line' },
    { name: 'decomposition series', x: idx.filter((n) => n <= 41), y: idx.filter((n) => n <= 41).map((n) => Math.log10(Math.max(T10.admErrs[n - 1] ?? 1e-16, 1e-16))), kind: 'line' },
  ],
  desc: 'The error of the two series against the number of terms used, for q equals 1.5 at t equals 10. The decomposition series reaches ten to the minus ten in eleven terms; the power series needs forty-one.',
});

// ---- Figure 3: the four printed components, repaired, against the solution
const TS = Array.from({ length: 101 }, (_, i) => i * 0.15);
const fig3 = chart({
  title: 'Four components at q = 1.5: as printed and repaired',
  xLabel: 't', yLabel: 'y(t)',
  xDomain: [0, 15], yDomain: [0, 1.02],
  series: [
    { name: 'solution (40 terms)', x: TS, y: TS.map((t) => TRUE(1.5, t)), kind: 'line' },
    { name: 'four printed components', x: TS, y: TS.map((t) => sum4(printed, 1.5, t)), kind: 'line' },
    { name: 'four repaired components', x: TS, y: TS.map((t) => sum4(repaired, 1.5, t)), kind: 'line', dash: '5 4' },
  ],
  desc: 'The Ambartsumian solution at q equals 1.5 from forty decomposition terms, compared with the sum of the paper’s four printed components and with the same four after two denominators are repaired. The repaired four follow the solution closely; the printed four fall away.',
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'terms', figure(fig1, 'Figure 1. The size of the power series’ terms. They rise to about 10^14 near n = 40 before collapsing, which is why summing them in double precision destroys a 10^-2 answer at t = 40 but not at t = 20.'));
md = inject(md, 'needed', figure(fig2, 'Figure 2. Error against terms used, measured against the same 40-term decomposition sum. Both series are summed with the Series lab tool’s own compensated partial-sum routine.'));
md = inject(md, 'printed', figure(fig3, 'Figure 3. The paper’s four printed components against the solution, and the same four with the two denominators repaired to what its own recurrence gives. Both repaired curves and the solution are indistinguishable until about t = 4.'));
fs.writeFileSync(ART, md);

// ---- console report
console.log('ratio printed/recurrence for the components, at t = 0.9:');
for (const q of [1.2, 1.5, 1.6, 2, 2.5, 3, 5, 8]) {
  const c = admCoefficients(q, 3), t = 0.9;
  console.log(`  q=${q}: y1 ${(printed.y1(q, t) / admTerm(c[1], q, t)).toFixed(9)} | y2 ${(printed.y2(q, t) / admTerm(c[2], q, t)).toFixed(9)} vs (q-1)/(q+1)=${((q - 1) / (q + 1)).toFixed(9)} | y3 ${(printed.y3(q, t) / admTerm(c[3], q, t)).toFixed(9)} vs (q-1)^2=${((q - 1) ** 2).toFixed(9)} | repaired y2 ${(repaired.y2(q, t) / admTerm(c[2], q, t)).toFixed(9)} y3 ${(repaired.y3(q, t) / admTerm(c[3], q, t)).toFixed(9)}`);
}
console.log('\nfour-component sums at q = 1.5:');
for (const t of [0.5, 1, 2, 5, 10]) console.log(`  t=${t}: solution ${TRUE(1.5, t).toFixed(9)} | printed four ${sum4(printed, 1.5, t).toFixed(9)} (${((sum4(printed, 1.5, t) / TRUE(1.5, t) - 1) * 100).toFixed(2)}%) | repaired four ${sum4(repaired, 1.5, t).toFixed(9)} (${((sum4(repaired, 1.5, t) / TRUE(1.5, t) - 1) * 100).toFixed(2)}%)`);
console.log('\nterms needed for 1e-10, and the 11-term decomposition sum:');
for (const q of Q) for (const t of [1, 5, 10, 20, 40]) {
  const r = termsNeeded(q, t);
  console.log(`  q=${q} t=${t}: solution ${r.ref.toFixed(10)} | power terms ${r.power} (400-term value ${r.powerSum.toFixed(10)}) | decomposition terms ${r.adm} | Phi_11 ${r.phi11.toFixed(10)} err ${(r.phi11 - r.ref).toExponential(2)}`);
}
console.log('\nlimit of prod(1 - q^-k), the size the power series coefficients settle at:');
for (const r of poch) console.log(`  q=${r.q}: ${r.p.toFixed(10)}`);
const big = powerTerms(2, 40, 200); let mx = 0, at = 0;
big.forEach((a, n) => { if (Math.abs(a) > mx) { mx = Math.abs(a); at = n; } });
console.log(`\nlargest power-series term at q = 2, t = 40: ${mx.toExponential(4)} at n = ${at}; the answer is ${TRUE(2, 40).toExponential(4)}, a ratio of ${(mx / TRUE(2, 40)).toExponential(3)}`);
// an independent integration of the delay equation, for the fine print: RK4 with y(t/q) read back
function rk4(q, T, n = 400000) {
  const h = T / n, ys = new Float64Array(n + 1); ys[0] = LAM;
  const at = (s) => { if (s <= 0) return LAM; const i = s / h, k = Math.floor(i); if (k >= n) return ys[n]; const f = i - k; return ys[k] * (1 - f) + ys[k + 1] * f; };
  for (let i = 0; i < n; i++) { const t = i * h, y = ys[i], f = (t, y) => -y + (1 / q) * at(t / q);
    const k1 = f(t, y), k2 = f(t + h / 2, y + (h * k1) / 2), k3 = f(t + h / 2, y + (h * k2) / 2), k4 = f(t + h, y + h * k3);
    ys[i + 1] = y + (h * (k1 + 2 * k2 + 2 * k3 + k4)) / 6; }
  return at;
}
console.log('\nindependent Runge-Kutta integration against the series (q = 2):');
{ const Y = rk4(2, 20); for (const t of [1, 5, 10, 20]) console.log(`  t=${t}: RK4 ${Y(t).toFixed(9)} vs series ${TRUE(2, t).toFixed(9)} (difference ${(Y(t) - TRUE(2, t)).toExponential(2)})`); }
const a1 = analyse('(-1)^n/fact(n)', 0);
console.log(`Series lab on (-1)^n/n! from n = 0: sum ${a1.sum}, recognised "${a1.recognised}", verdict ${a1.verdict}, error bound ${a1.bound.toExponential(2)}, terms ${a1.terms}`);
const a2 = analyse('(-1)^n*40^n/fact(n)', 0);
console.log(`Series lab on (-1)^n 40^n/n! from n = 0: verdict ${a2.verdict}, sum ${a2.sum}; root test says "${a2.tests.find((x) => x.id === 'root').status}", ratio test "${a2.tests.find((x) => x.id === 'ratio').status}"`);
console.log(`compileTerm("fact(n)") at n = 170 is ${compileTerm('fact(n)')(170).toExponential(4)} and at n = 171 is ${compileTerm('fact(n)')(171)}`);
console.log(`recognise(1/e, 1e-12) = "${recognise(1 / Math.E, 1e-12)}"`);
console.log('charts written');
