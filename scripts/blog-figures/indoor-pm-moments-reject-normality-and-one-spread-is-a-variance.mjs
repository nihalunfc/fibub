// Figures for src/blog/discoveries/indoor-pm-moments-reject-normality-and-one-spread-is-a-variance.md
// Made with the maths of the Descriptive statistics tool (src/lib/sci/descriptive-stats.ts: describe(),
// moments() and dagostinoPearson()). Run:
//   node scripts/blog-figures/indoor-pm-moments-reject-normality-and-one-spread-is-a-variance.mjs
import fs from 'node:fs';
import { describe, moments, dagostinoPearson } from '../../src/lib/sci/descriptive-stats.ts';
import { normInv } from '../../src/lib/sci/stats.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/indoor-pm-moments-reject-normality-and-one-spread-is-a-variance.md', import.meta.url);

// Table 1 and Table 2 of Bartolomeus et al. (2025), E3S Web of Conferences 650: 02039 (CC BY 4.0), as printed.
const T1 = {
  'PM2.5': { mean: 26.78, sd: 6.94, vari: 48.22, kurt: 2.60, skew: 1.30, cv: 25.9 },
  'PM10': { mean: 26.88, sd: 7.04, vari: 49.55, kurt: 2.80, skew: 1.35, cv: 26.2 },
  'Temperature': { mean: 24.04, sd: 1.12, vari: 1.25, kurt: -0.63, skew: 0.64, cv: 5.2 },
  'Humidity': { mean: 64.19, sd: 5.28, vari: 27.92, kurt: -0.80, skew: 0.69, cv: 8.2 },
};
const T2 = { 'PM2.5': [24.41, 32.92, 26.78], 'PM10': [24.47, 33.09, 26.88], Temperature: [23.58, 25.23, 24.04], Humidity: [61.47, 71.22, 64.19] };
const VARS = Object.keys(T1);

// A record of N days whose sample mean, SD, skewness (G1) and excess kurtosis (G2) are exactly the printed four.
// A cubic in the normal quantiles, with the four coefficients solved by Newton. Clearly OURS, not the paper's data.
function reconstruct(N, target) {
  const z = Array.from({ length: N }, (_, i) => normInv((i + 0.5) / N));
  const build = (p) => z.map((v) => p[0] + p[1] * v + p[2] * v * v + p[3] * v * v * v);
  const st = (p) => { const y = build(p), n = y.length, m = y.reduce((s, v) => s + v, 0) / n;
    const sd = Math.sqrt(y.reduce((s, v) => s + (v - m) ** 2, 0) / (n - 1)), mo = moments(y); return [m, sd, mo.G1, mo.G2]; };
  let p = [target[0], target[1] * 0.9, target[1] * 0.1, target[1] * 0.015];
  for (let it = 0; it < 800; it++) {
    const f = st(p).map((v, i) => v - target[i]);
    if (Math.max(...f.map(Math.abs)) < 1e-11) break;
    const J = [];
    for (let j = 0; j < 4; j++) { const q = p.slice(), hh = Math.max(1e-7, Math.abs(p[j]) * 1e-7); q[j] += hh; const f2 = st(q).map((v, i) => v - target[i]); J.push(f2.map((v, i) => (v - f[i]) / hh)); }
    const A = [0, 1, 2, 3].map((i) => [...[0, 1, 2, 3].map((j) => J[j][i]), -f[i]]);
    for (let i = 0; i < 4; i++) { let pv = i; for (let k = i + 1; k < 4; k++) if (Math.abs(A[k][i]) > Math.abs(A[pv][i])) pv = k; [A[i], A[pv]] = [A[pv], A[i]];
      for (let k = 0; k < 4; k++) { if (k === i) continue; const r = A[k][i] / A[i][i]; for (let j = i; j < 5; j++) A[k][j] -= r * A[i][j]; } }
    const dp = [0, 1, 2, 3].map((i) => A[i][4] / A[i][i]);
    let step = 1, moved = false;
    for (let t = 0; t < 60; t++) { const q = p.map((v, i) => v + step * dp[i]); const f2 = st(q).map((v, i) => v - target[i]);
      if (Math.max(...f2.map(Math.abs)) < Math.max(...f.map(Math.abs))) { p = q; moved = true; break; } step /= 2; }
    if (!moved) break;
  }
  return { y: build(p), err: Math.max(...st(p).map((v, i) => Math.abs(v - target[i]))) };
}

const N0 = 61;
// Weekend share each triple implies, with a rounding band from half a unit in the last printed place.
const share = (t) => (t[2] - t[0]) / (t[1] - t[0]);
const band = (t) => { let lo = 1, hi = 0;
  for (const da of [-0.005, 0.005]) for (const db of [-0.005, 0.005]) for (const dc of [-0.005, 0.005]) {
    const w = (t[2] + dc - (t[0] + da)) / (t[1] + db - (t[0] + da)); lo = Math.min(lo, w); hi = Math.max(hi, w); }
  return [lo, hi]; };
const shares = VARS.map((k) => share(T2[k])), bands = VARS.map((k) => band(T2[k]));
const meanShare = shares.reduce((a, b) => a + b, 0) / shares.length;
const lo = Math.max(...bands.map((b) => b[0])), hi = Math.min(...bands.map((b) => b[1]));

const Ns = [20, 25, 30, 35, 40, 43, 50, 55, 61, 68, 75, 79, 86, 93, 100];
const pm25p = Ns.map((n) => dagostinoPearson(reconstruct(n, [26.78, 6.94, 1.30, 2.60]).y).p);
const pm10p = Ns.map((n) => dagostinoPearson(reconstruct(n, [26.88, 7.04, 1.35, 2.80]).y).p);

let md = fs.readFileSync(ART, 'utf8');

md = inject(md, 'cv', figure(chart({
  title: 'The four printed variation figures, two ways', xLabel: 'Coefficient of variation as printed (%)', yLabel: 'Recomputed (%)',
  series: [
    { name: '', noLegend: true, kind: 'line', x: [0, 30], y: [0, 30], colour: 'var(--muted)', dash: '4 4' },
    { name: 'SD ÷ mean', kind: 'dots', x: VARS.map((k) => T1[k].cv), y: VARS.map((k) => +(100 * T1[k].sd / T1[k].mean).toFixed(3)), size: 4 },
    { name: 'variance ÷ mean', kind: 'dots', x: [T1.Temperature.cv], y: [+(100 * T1.Temperature.vari / T1.Temperature.mean).toFixed(3)], size: 4 },
  ],
  xDomain: [0, 30], yDomain: [0, 30],
  desc: 'The paper four printed coefficients of variation against the same quantity recomputed from the printed mean and standard deviation. Three sit on the one-to-one line; the temperature point sits well below it, and lands on the line only when the variance is used in place of the standard deviation.', height: 280,
}), `Three of the four printed variation figures are the standard deviation over the mean to a hundredth of a percentage point. Temperature's printed ${T1.Temperature.cv} % is not: its standard deviation over its mean is ${(100 * T1.Temperature.sd / T1.Temperature.mean).toFixed(2)} %, while its variance over its mean is ${(100 * T1.Temperature.vari / T1.Temperature.mean).toFixed(2)} %.`));

md = inject(md, 'share', figure(chart({
  title: 'The weekend share of the record, from four variables', xLabel: 'Variable', yLabel: 'Weekend days ÷ total days',
  series: [
    { name: '', noLegend: true, kind: 'dots', x: VARS.map((_, i) => i + 1), y: shares.map((v) => +v.toFixed(5)), size: 4,
      errors: bands.map((b, i) => Math.max(b[1] - shares[i], shares[i] - b[0])) },
  ],
  xDomain: [0.5, 4.5], yDomain: [0.268, 0.292], xTicks: [1, 2, 3, 4], xFmt: (t) => ['PM2.5', 'PM10', 'Temp', 'RH'][t - 1] ?? '',
  yTicks: [0.27, 0.275, 0.28, 0.285, 0.29],
  hlines: [{ y: 2 / 7, text: 'two days in seven, 0.2857' }, { y: 17 / 61, text: '17 weekend days in 61, 0.2787' }],
  desc: 'The weekend share implied by each variable weekday, weekend and overall mean, with a bar for half a unit of rounding in each printed figure. All four agree near 0.279 and all four exclude two days in seven.', height: 290,
}), `Each variable's weekday, weekend and overall mean over-determine the fraction of the record that is weekend days. The four agree on ${meanShare.toFixed(4)}, their rounding bands all contain [${lo.toFixed(4)}, ${hi.toFixed(4)}], and none of them reaches two days in seven.`));

md = inject(md, 'normal', figure(chart({
  title: 'Omnibus normality p-value against sample size', xLabel: 'Number of days in the record', yLabel: 'p-value (log scale)',
  series: [
    { name: 'PM2.5 moments', kind: 'line', x: Ns, y: pm25p.map((p) => Math.log10(p)) },
    { name: 'PM10 moments', kind: 'line', x: Ns, y: pm10p.map((p) => Math.log10(p)) },
  ],
  xDomain: [20, 100], yDomain: [-8, 0],
  yTicks: [-8, -6, -4, -2, 0], yFmt: (t) => (t === 0 ? '1' : `10${'⁻'}${String(-t).split('').map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]).join('')}`),
  hlines: [{ y: Math.log10(0.05), text: 'p = 0.05' }, { y: Math.log10(0.15), text: 'the paper’s reported p for PM2.5' }],
  desc: 'The D Agostino-Pearson omnibus p-value computed from the printed skewness and excess kurtosis, against the number of days the record might hold. It is below 0.05 for every sample size from twenty days upward and falls past one in a million by ninety days.', height: 295,
}), `The omnibus test uses only the sample size, the skewness and the kurtosis, so these curves follow from the paper's Table 1 with no other input. Whatever the record length, the two particulate series are far from normal; the paper reports a Kolmogorov-Smirnov p above 0.15 for PM2.5.`));

fs.writeFileSync(ART, md);

// Everything quoted in the article.
console.log('variance against SD squared:');
for (const k of VARS) console.log(` ${k}: sd^2 = ${(T1[k].sd ** 2).toFixed(4)}, printed variance ${T1[k].vari}, implied sd ${Math.sqrt(T1[k].vari).toFixed(4)}`);
console.log('coefficient of variation:');
for (const k of VARS) console.log(` ${k}: sd/mean ${(100 * T1[k].sd / T1[k].mean).toFixed(2)} %, variance/mean ${(100 * T1[k].vari / T1[k].mean).toFixed(2)} %, printed ${T1[k].cv} %`);
console.log('weekend share:', VARS.map((k, i) => `${k} ${shares[i].toFixed(5)} [${bands[i][0].toFixed(5)}, ${bands[i][1].toFixed(5)}]`).join('; '));
console.log(' mean', meanShare.toFixed(5), 'common band', lo.toFixed(5), hi.toFixed(5), '2/7 =', (2 / 7).toFixed(5), '17/61 =', (17 / 61).toFixed(5));
for (const [k, n] of [[12, 43], [17, 61], [19, 68], [22, 79], [24, 86]]) console.log(`  ${k}/${n} = ${(k / n).toFixed(5)} ${k / n >= lo && k / n <= hi ? 'inside the band' : 'outside'}`);
console.log('gamma relation, excess kurtosis = 1.5 x skew^2:');
for (const k of VARS) console.log(` ${k}: 1.5*skew^2 = ${(1.5 * T1[k].skew ** 2).toFixed(3)}, printed ${T1[k].kurt}`);
for (const k of VARS) {
  const r = reconstruct(N0, [T1[k].mean, T1[k].sd, T1[k].skew, T1[k].kurt]), s = describe(r.y), d = dagostinoPearson(r.y);
  console.log(`\n${k}: 61-day reconstruction (worst moment error ${r.err.toExponential(1)})`);
  console.log(`  tool: mean ${s.mean.toFixed(3)} sd ${s.sd.toFixed(4)} CV ${s.cv.toFixed(2)} % skew ${s.skew.toFixed(4)} kurt ${s.kurt.toFixed(4)} median ${s.median.toFixed(2)} IQR ${s.iqr.toFixed(2)} min ${s.min.toFixed(2)} max ${s.max.toFixed(2)}`);
  console.log(`  Z(skew) ${d.Zs.toFixed(3)} Z(kurt) ${d.Zk.toFixed(3)} K2 ${d.K2.toFixed(3)} p ${d.p.toExponential(3)}`);
  s.normality.forEach((t) => console.log(`  ${t.name} ${t.stat} = ${Number(t.value).toFixed(4)}, p = ${t.p === null ? '-' : t.p.toExponential(3)}`));
  if (k === 'PM2.5') console.log('  the 61 reconstructed values, to paste into the tool:\n' + r.y.map((v) => v.toFixed(2)).join('\n'));
}
