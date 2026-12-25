// Figures and numbers for src/blog/discoveries/antarctic-ozone-recovery-trend-erased-by-2020-2023-ozone-holes-error-bars-and-detection-year-checked.md, made with least squares from the
// Regression workbench (src/lib/sci/regression.ts) and Sen's slope from the Trend analyser (src/lib/sci/trend.ts).
// Run: node scripts/blog-figures/antarctic-ozone-recovery-trend-erased-by-2020-2023-ozone-holes-error-bars-and-detection-year-checked.mjs
const SLUG = 'antarctic-ozone-recovery-trend-erased-by-2020-2023-ozone-holes-error-bars-and-detection-year-checked';
import fs from 'node:fs';
import { ols, design, readTable, addHeader } from '../../src/lib/sci/regression.ts';
import { senSlope } from '../../src/lib/sci/trend.ts';
import { normCdf } from '../../src/lib/sci/stats.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL(`../../src/blog/discoveries/${SLUG}.md`, import.meta.url);
// From the paper (He et al. 2026, ACP 26, 9741, CC BY 4.0), Table 3: trend and 2-sigma error in DU a year for 1979-2000, 2001-2019, 2001-2023.
const T = {
  TOMCAT: { Annual: [[-3.2, 0.7], [0.5, 1.1], [-0.4, 0.9]], September: [[-5.9, 1], [1.4, 2.4], [0.1, 1.8]], October: [[-6, 1.9], [0.3, 3.2], [-1.5, 2.4]] },
  WOUDC: { Annual: [[-2.3, 0.4], [0.3, 0.6], [-0.03, 0.5]], September: [[-5, 1.1], [1.5, 1.8], [0.9, 1.3]], October: [[-5.4, 1.5], [-0.03, 2.4], [-0.8, 1.7]] },
  'MSR-2': { Annual: [[-1.9, 0.5], [0.4, 0.9], [-0.3, 0.7]], September: [[-4.7, 0.8], [1.5, 2.3], [0.1, 1.7]], October: [[-5.1, 1.7], [0.2, 3], [-1.3, 2.2]] },
  'TOMS/OMI': { Annual: [null, [0.3, 1.1], [-0.2, 0.8]], September: [null, [0.6, 2.8], [-0.4, 2]], October: [null, [0.7, 3.1], [-1, 2.3]] },
};
const Sxx = (n) => (n * (n * n - 1)) / 12; // sum of squared year offsets for n yearly points
const fit = (y) => { const t = readTable(addHeader(y.join('\n'))); return ols(design(t, { kind: 'linear', y: 'y', xs: ['x'], intercept: true })); };
const slope = (y) => fit(y).coefs[1];
const lever = [20, 21, 22, 23].reduce((s, x) => s + x - 12, 0); // 38: pull of the years 2020 to 2023 on a 2001-2023 line
const rows = [];
for (const d in T) for (const m in T[d]) {
  const [p, a, b] = T[d][m], sc = (x, n) => (x ? (x[1] / 2) * Math.sqrt(Sxx(n)) : NaN);
  rows.push({ d, m, z: [p, a, b].map((x) => (x ? +((2 * x[0]) / x[1]).toFixed(2) : null)), scatter: [sc(p, 22), sc(a, 19), sc(b, 23)].map((v) => +v.toFixed(1)), ratio: +(b[1] / a[1]).toFixed(3), predicted: +(a[1] * Math.sqrt(Sxx(19) / Sxx(23))).toFixed(2), printed: b[1], deficit: +(((b[0] - a[0]) * Sxx(23)) / lever).toFixed(1) });
}
console.table(rows);
console.log('length-only ratio', Math.sqrt(Sxx(19) / Sxx(23)), 'mean ratio', rows.reduce((s, r) => s + r.ratio, 0) / rows.length);
const s = (rows.find((r) => r.d === 'TOMCAT' && r.m === 'September')).scatter[1];
const yearsTo = (b, sd, k = 2) => { let n = 3; while ((k * sd) / Math.sqrt(Sxx(n)) > Math.abs(b)) n++; return n; };
const power = (b, sd, n) => 1 - normCdf(2 - b / (sd / Math.sqrt(Sxx(n))));
console.log({ sepYears: yearsTo(1.5, s), sep80: yearsTo(1.5, s, 2.8416), octYears: yearsTo(0.3, 38.2), annYears: yearsTo(0.5, 13.1), decline: yearsTo(-5.9, 14.9), power: [19, 23, 26, 33].map((n) => [n, power(1.5, s, n).toFixed(2)]) });
// The tool on noise-free series: a flat record and one with four years 35 DU low.
const demo = [...Array(19).fill(0), ...Array(4).fill(-35)], dc = slope(demo);
console.log('demo', dc.est, dc.se, dc.p, 'Sen', senSlope(demo.map((_, i) => i), demo).slope);
// Made-up records: 1.4 DU a year, scatter 28.6 DU, four years 34.6 DU lower. Seeded.
let seed = 20261224; const u = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return (seed + 0.5) / 4294967296; };
const g = () => Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u());
const sen = (y) => senSlope(y.map((_, i) => i), y).slope;
const S = { a: [], b: [], sa: [], sb: [], e19: [], e23: [] };
for (let k = 0; k < 2000; k++) {
  const y = Array.from({ length: 23 }, (_, i) => 1.4 * i + s * g() - (i >= 19 ? 34.6 : 0)), A = slope(y.slice(0, 19)), B = slope(y);
  S.a.push(A.est); S.b.push(B.est); S.e19.push(2 * A.se); S.e23.push(2 * B.se); S.sa.push(sen(y.slice(0, 19))); S.sb.push(sen(y));
}
const mean = (a) => a.reduce((p, v) => p + v, 0) / a.length;
console.log('simulated', Object.fromEntries(Object.entries(S).map(([k, v]) => [k, mean(v).toFixed(2)])), 'negative 23-yr share', S.b.filter((v) => v < 0).length / 2000);
// What later years do if they fall back on the 1.4 line.
const later = Array.from({ length: 28 }, (_, i) => 13 + i).map((n) => [2000 + n, 1.4 + [20, 21, 22, 23].filter((k) => k <= n).reduce((t, k) => t - 34.6 * (k - (n + 1) / 2), 0) / Sxx(n)]);
console.log(later.map(([y, v]) => `${y}:${v.toFixed(2)}`).join(' '));

const pairs = rows.map((r) => [T[r.d][r.m][1][1], r.printed, r.m]);
const col = { Annual: 'var(--ink)', September: 'var(--c-tools)', October: 'var(--c-blog)' };
const fig1 = chart({
  title: 'Error bars shrink just as a longer record should', xLabel: 'Printed error, 2001–2019 (DU a year)', yLabel: 'Printed error, 2001–2023',
  series: [{ name: 'length alone (× 0.75)', x: [0, 3.5], y: [0, 3.5 * Math.sqrt(Sxx(19) / Sxx(23))], colour: 'var(--muted)', dash: '6 4' },
    ...Object.keys(col).map((m) => ({ name: m, kind: 'dots', size: 4, colour: col[m], x: pairs.filter((p) => p[2] === m).map((p) => p[0]), y: pairs.filter((p) => p[2] === m).map((p) => p[1]) }))],
  xDomain: [0, 3.5], yDomain: [0, 2.8], xTicks: [0, 1, 2, 3], yTicks: [0, 0.5, 1, 1.5, 2, 2.5],
  desc: 'The twelve printed 2-sigma errors for 2001 to 2023 plotted against those for 2001 to 2019. All lie close to a line of slope 0.75, the ratio expected from four more years alone.', height: 290,
});
const yrs = Array.from({ length: 26 }, (_, i) => 15 + i);
const fig2 = chart({
  title: 'Four low years, and how long they pull on the trend', xLabel: 'Last year of the record (starting in 2001)', yLabel: 'DU a year',
  series: [{ name: 'fitted trend', x: later.map((p) => p[0]), y: later.map((p) => p[1]), colour: 'var(--c-blog)' }, { name: '2σ error', x: yrs.map((n) => 2000 + n), y: yrs.map((n) => (2 * s) / Math.sqrt(Sxx(n))), colour: 'var(--c-tools)', dash: '6 4' }],
  xDomain: [2013, 2041], yDomain: [0, 3.5], xTicks: [2015, 2020, 2025, 2030, 2035, 2040], xFmt: String, yTicks: [0, 1, 2, 3], hlines: [{ y: 1.4, text: 'true slope 1.4' }], bands: [{ x0: 2019.5, x1: 2023.5, text: 'low years' }],
  desc: 'Fitted September ozone trend for a record starting in 2001 whose true slope is 1.4 DU a year, with 2020 to 2023 set 34.6 DU low. The trend falls to 0.1 in 2023 and climbs back to 1.0 by 2030. The 2-sigma error falls from 2.4 in 2019 to 0.8 by 2040.', height: 300,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'errors', figure(fig1, 'Figure 1. The 12 pairs of 2σ errors printed in the paper (four data sets; annual, September and October means) against the line expected from record length alone. Adding 2020 to 2023 changed the trends but not the year-to-year scatter.'));
md = inject(md, 'pull', figure(fig2, 'Figure 2. Our what-if, not a forecast. September ozone rises by 1.4 DU a year, 2020 to 2023 sit 34.6 DU low, and every later year is back on the line. The 2σ error uses a scatter of 28.6 DU, worked back from the paper’s error.'));
fs.writeFileSync(ART, md);
