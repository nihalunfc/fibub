// Figures for src/blog/discoveries/pregnancy-dating-lmp-ovulation-crl-bland-altman-table-closes-sign-convention.md,
// made with the Pregnancy weeks tool's own maths (src/lib/everyday/pregnancy.ts: pregnancy, dayZero, addDays, diffDays).
// Paper: Mahendru AA et al. (2016), Arch Gynecol Obstet 294: 867-876, doi:10.1007/s00404-016-4153-3 (CC BY 4.0).
// Run: node scripts/blog-figures/pregnancy-dating-lmp-ovulation-crl-bland-altman-table-closes-sign-convention.mjs
import fs from 'node:fs';
import { pregnancy, addDays, diffDays } from '../../src/lib/everyday/pregnancy.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/discoveries/pregnancy-dating-lmp-ovulation-crl-bland-altman-table-closes-sign-convention.md', import.meta.url);

// Paper, Table 3: Bland-Altman bias and 95 % limits of agreement (days of gestational age), labels as printed.
const T3 = [
  ['Ovulation', 'Implantation', 1.17, -1.95, 4.29],
  ['CRL', 'Implantation', -0.24, -3.98, 3.51],
  ['Ovulation', 'CRL', -1.40, -5.76, 2.95],
  ['Ovulation', 'LMP', -2.12, -10.54, 6.30],
  ['LMP', 'Implantation', -0.95, -9.50, 7.60],
  ['LMP', 'CRL', 0.71, -7.91, 9.34],
];
console.log('pair | bias | LoA midpoint | SD of differences = width / 3.92');
for (const [a, b, m, lo, hi] of T3) console.log(`${a}-${b}`, m, ((lo + hi) / 2).toFixed(3), ((hi - lo) / 3.92).toFixed(2));
// Which reading of the signs makes the six biases consistent? Each row is s * (first - second) with s = +1 or -1.
// Fit the four method offsets (CRL fixed at 0) by least squares for every sign pattern and report the worst residual.
const M = ['Ovulation', 'CRL', 'LMP', 'Implantation'];
const solve = (signs) => {
  // unknowns: Ovulation, LMP, Implantation relative to CRL. Normal equations for 3 unknowns.
  const idx = { Ovulation: 0, CRL: -1, LMP: 1, Implantation: 2 };
  const A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], B = [0, 0, 0], rows = [];
  T3.forEach(([a, b, m], i) => { const r = [0, 0, 0]; if (idx[a] >= 0) r[idx[a]] += 1; if (idx[b] >= 0) r[idx[b]] -= 1; rows.push([r, signs[i] * m]); });
  for (const [r, y] of rows) for (let i = 0; i < 3; i++) { B[i] += r[i] * y; for (let j = 0; j < 3; j++) A[i][j] += r[i] * r[j]; }
  // Gaussian elimination
  const n = 3, a = A.map((r, i) => [...r, B[i]]);
  for (let i = 0; i < n; i++) { for (let k = i + 1; k < n; k++) { const f = a[k][i] / a[i][i]; for (let j = i; j <= n; j++) a[k][j] -= f * a[i][j]; } }
  const x = [0, 0, 0]; for (let i = n - 1; i >= 0; i--) { let s = a[i][n]; for (let j = i + 1; j < n; j++) s -= a[i][j] * x[j]; x[i] = s / a[i][i]; }
  const res = rows.map(([r, y]) => y - (r[0] * x[0] + r[1] * x[1] + r[2] * x[2]));
  return { x, worst: Math.max(...res.map(Math.abs)), res };
};
const results = [];
for (let mask = 0; mask < 64; mask++) { const signs = T3.map((_, i) => (mask >> i) & 1 ? -1 : 1); results.push({ mask, signs, ...solve(signs) }); }
results.sort((p, q) => p.worst - q.worst);
for (const r of results.slice(0, 4)) console.log('flip rows', T3.filter((_, i) => r.signs[i] < 0).map((t) => `${t[0]}-${t[1]}`).join(', ') || 'none', 'worst residual', r.worst.toFixed(3), 'offsets vs CRL (Ov, LMP, Impl)', r.x.map((v) => v.toFixed(2)).join(', '));
const asPrinted = solve(T3.map(() => 1));
console.log('as printed: worst residual', asPrinted.worst.toFixed(2), 'residuals', asPrinted.res.map((v) => v.toFixed(2)).join(', '));
// Loops (no fitting): Ov-CRL + CRL-LMP vs Ov-LMP; CRL-Impl via LMP; Ov-Impl via CRL.
console.log('loop Ov-LMP = (Ov-CRL) - (LMP-CRL):', (-1.40 - 0.71).toFixed(2), 'printed -2.12');
console.log('loop LMP-Impl = (LMP-CRL) + (CRL-Impl):', (0.71 + -0.24).toFixed(2), 'printed -0.95; with Impl rows read as Impl minus other:', (-(0.71) + -0.24).toFixed(2));
console.log('loop Ov-Impl = (Ov-CRL) + (CRL-Impl):', (-1.40 + -0.24).toFixed(2), 'printed 1.17; with Impl rows read as Impl minus other:', (-(-1.40) + -0.24).toFixed(2));
// Medians of gestational length (days): LMP 279, CRL 278, implantation 276.5, ovulation 276.5.
const MED = { LMP: 279, CRL: 278, Implantation: 276.5, Ovulation: 276.5 };
for (const [a, b, m] of T3) console.log(`median ${a}-${b}`, MED[a] - MED[b], 'bias', m);

// The tool: same pregnancy dated from the period (day 1) and from ovulation (Conception date mode).
const LMP = '2026-01-01', TODAY = '2026-06-01';
const shift = (ovDay) => { const pl = pregnancy('lmp', LMP, TODAY), pc = pregnancy('conception', addDays(LMP, ovDay), TODAY); return { due: diffDays(pl.dueDate, pc.dueDate), wkL: `${pl.weeks}w${pl.days}d`, wkC: `${pc.weeks}w${pc.days}d` }; };
for (const d of [11, 14, 16, 39]) console.log('ovulation', d, 'days after day 1: conception-mode due date minus LMP-mode due date', JSON.stringify(shift(d)));
for (const c of [28, 30, 32]) console.log('LMP mode with cycle', c, 'due', pregnancy('lmp', LMP, TODAY, c).dueDate);
// Normal limits for Ov-LMP: bias -2.12, SD from the limits.
const erf = (x) => { const t = 1 / (1 + 0.3275911 * Math.abs(x)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; };
const Phi = (z) => 0.5 * (1 + erf(z / Math.SQRT2));
const sdOL = (6.30 + 10.54) / 3.92, sdOC = (2.95 + 5.76) / 3.92, sdLC = (9.34 + 7.91) / 3.92;
console.log('SD Ov-LMP', sdOL.toFixed(2), 'P(|diff| >= 7 days)', (Phi((-7 + 2.12) / sdOL) + 1 - Phi((7 + 2.12) / sdOL)).toFixed(3), '; SD Ov-CRL', sdOC.toFixed(2), 'SD LMP-CRL', sdLC.toFixed(2), 'P(|LMP-CRL| >= 7)', (Phi((-7 - 0.71) / sdLC) + 1 - Phi((7 - 0.71) / sdLC)).toFixed(3));

const fig1 = chart({
  title: 'How far apart the four dating methods are (Table 3)',
  xLabel: 'Pair: 1 Ov-Impl, 2 CRL-Impl, 3 Ov-CRL, 4 Ov-LMP, 5 LMP-Impl, 6 LMP-CRL', yLabel: 'Difference in days',
  series: [{ name: 'Bias with 95 % limits of agreement', kind: 'dots', x: [1, 2, 3, 4, 5, 6], y: T3.map((t) => t[2]), errors: T3.map((t) => +((t[4] - t[3]) / 2).toFixed(2)), size: 4 }],
  xDomain: [0.5, 6.5], yDomain: [-11, 10], xTicks: [1, 2, 3, 4, 5, 6], yTicks: [-10, -5, 0, 5, 10], hlines: [{ y: 0, text: '' }],
  desc: 'Bias and 95 % limits of agreement for six pairs of pregnancy dating methods. Pairs without the last menstrual period agree within about 4 days; every pair with it spreads over 17 days.',
});
const ds = Array.from({ length: 29 }, (_, i) => 11 + i);
const fig2 = chart({
  title: 'Due date from ovulation minus due date from the period',
  xLabel: 'Day of ovulation after the period started', yLabel: 'Days later (Pregnancy weeks tool)',
  series: [{ name: 'Tool', kind: 'line', x: ds, y: ds.map((d) => shift(d).due) }],
  xDomain: [11, 39], yDomain: [-5, 26], xTicks: [11, 14, 16, 20, 25, 30, 35, 39], yTicks: [-5, 0, 5, 10, 15, 20, 25],
  vlines: [{ x: 16, text: 'paper median 16' }], hlines: [{ y: 0, text: '' }],
  desc: 'The Pregnancy weeks tool moves the due date by one day for every day ovulation falls after day 14: 2 days at the paper\'s median of day 16, minus 3 days at day 11 and 25 days at day 39.',
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'ba', figure(fig1, 'Figure 1. The paper\'s Bland-Altman table drawn as bias (dot) and 95 % limits of agreement (bar). Every pair that includes the last menstrual period (4, 5, 6) is about four times as wide as the pairs that do not.'));
md = inject(md, 'shift', figure(fig2, 'Figure 2. The same pregnancy entered into the Pregnancy weeks tool twice: from the first day of the last period, and from the ovulation date in "Conception date" mode. The due date moves one day per day of ovulation after day 14; the paper\'s women ovulated between day 11 and day 39.'));
fs.writeFileSync(ART, md);
