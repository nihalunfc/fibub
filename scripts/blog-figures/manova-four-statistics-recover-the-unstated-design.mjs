// Figures for src/blog/discoveries/manova-four-statistics-recover-the-unstated-design.md, made with the maths of the
// MANOVA tool (src/lib/sci/manova-calculator.ts: multivariateStats, the four multivariate tests and their F values).
// Run: node scripts/blog-figures/manova-four-statistics-recover-the-unstated-design.mjs   (rewrites the charts in the article)
import fs from 'node:fs';
import { multivariateStats } from '../../src/lib/sci/manova-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/manova-four-statistics-recover-the-unstated-design.md', import.meta.url);

// Printed in Table 2 of Ivaldi, Pavanini, Fili and Musso (2025), Sustainability 17(16): 7420, doi:10.3390/su17167420 (CC BY 4.0).
// The decimal commas of the published page are read as decimal points.
const PR = { pillai: 4.832697, wilks: 0.000000205, hl: 392.1472, roy: 316.3226 };
const PRF = { pillai: 7.81, wilks: 21.94, hl: 110.99, roy: 596.49 };
const TEXT_WILKS = 0.011; // the "overall lambda" in the running text
// The design the printed degrees of freedom imply: 6 outcomes, 35 hypothesis df (36 groups), 66 error df.
// The mirror reading (35 outcomes, 6 hypothesis df, 95 error df) gives exactly the same df and the same F values.
const P = 6, Q = 35, V = 66;

const stat = (lam, i) => multivariateStats(lam, P, Q, V)[i];
// A spectrum with just one statistic forced to a chosen value (each F depends only on its own statistic).
const equalForPillai = (val) => { let lo = 0, hi = 1e9; for (let i = 0; i < 300; i++) { const m = (lo + hi) / 2; 6 * (m / (1 + m)) < val ? (lo = m) : (hi = m); } return Array(6).fill((lo + hi) / 2); };
const equalForWilks = (val) => Array(6).fill(Math.pow(1 / val, 1 / 6) - 1);

// ---- Newton solve for the spectrum: l1 = Roy's root, then l2, l3 and a common l4 = l5 = l6 ----
function solveSpectrum(fixL2) {
  const n = fixL2 === undefined ? 3 : 2;
  const spec = (t) => (fixL2 === undefined ? [PR.roy, t[0], t[1], t[2], t[2], t[2]] : [PR.roy, fixL2, t[0], t[1], t[1], t[1]]);
  const resid = (t) => { const s = multivariateStats(spec(t), P, Q, V);
    const all = [s[0].value - PR.pillai, Math.log(s[1].value / PR.wilks), s[2].value - PR.hl];
    return fixL2 === undefined ? all : [all[0], all[2]]; };
  let t = fixL2 === undefined ? [60, 5, 2] : [5, 2];
  for (let it = 0; it < 400; it++) {
    const f0 = resid(t), J = Array.from({ length: n }, () => Array(n).fill(0));
    for (let j = 0; j < n; j++) { const h = 1e-6 * Math.max(1, Math.abs(t[j])), tp = [...t]; tp[j] += h; const f1 = resid(tp);
      for (let i = 0; i < n; i++) J[i][j] = (f1[i] - f0[i]) / h; }
    const A = J.map((r, i) => [...r, -f0[i]]);
    for (let i = 0; i < n; i++) { let pv = i; for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[pv][i])) pv = k; [A[i], A[pv]] = [A[pv], A[i]];
      for (let k = 0; k < n; k++) { if (k === i) continue; const r = A[k][i] / A[i][i]; for (let j = i; j <= n; j++) A[k][j] -= r * A[i][j]; } }
    const dx = Array.from({ length: n }, (_, i) => A[i][n] / A[i][i]);
    let step = 1; while (step > 1e-7) { const tn = t.map((x, i) => x + step * dx[i]); if (tn.every((x) => x > 1e-9)) { t = tn; break; } step /= 2; }
    if (Math.max(...resid(t).map(Math.abs)) < 1e-12) break;
  }
  return { lam: spec(t), resid: resid(t) };
}
const sol = solveSpectrum();
const canon = sol.lam.map((l) => Math.sqrt(l / (1 + l)));

// ---- console summary: every number the article quotes ----
const line = (k, i) => { const s = stat(k === 'pillai' ? equalForPillai(PR.pillai) : k === 'wilks' ? equalForWilks(PR.wilks) : k === 'hl' ? Array(6).fill(PR.hl / 6) : [PR.roy, 0, 0, 0, 0, 0], i);
  console.log(`${s.name}: value ${s.value.toPrecision(8)}  tool F ${s.F.toFixed(4)}  paper F ${PRF[k]}  df ${s.df1.toFixed(2)}/${s.df2.toFixed(2)}  partial eta2 ${s.eta2.toFixed(4)}`); };
['pillai', 'wilks', 'hl', 'roy'].forEach((k, i) => line(k, i));
console.log('text lambda 0.011 -> F', stat(equalForWilks(TEXT_WILKS), 1).F.toFixed(4));
console.log('spectrum', sol.lam.map((x) => +x.toPrecision(7)).join(', '), 'residuals', sol.resid.map((x) => x.toExponential(1)).join(' '));
console.log('canonical correlations', canon.map((x) => +x.toFixed(4)).join(', '));
console.log('share of Hotelling-Lawley trace %', sol.lam.map((l) => +(100 * l / PR.hl).toFixed(2)).join(', '));
console.log('N implied:', V + Q + 1, '(6 outcomes, 36 groups) and', 95 + 6 + 1, '(35 outcomes, 7 groups)');

// ---- Figure 1: Rao's F against Wilks' lambda ----
const xs = [], ys = [];
for (let i = 0; i <= 240; i++) { const lg = -8 + (i * 8) / 240; xs.push(lg); ys.push(stat(equalForWilks(Math.pow(10, lg)), 1).F); }
const fig1 = figure(chart({
  title: 'Rao’s F for Wilks’ lambda, 6 outcomes and 35 hypothesis df',
  xLabel: 'Wilks’ lambda (log scale)', yLabel: 'Rao’s approximate F',
  xFmt: (t) => (t === Math.round(t) ? (t === 0 ? '1' : `1e${t}`) : ''),
  series: [{ name: 'Rao’s F', x: xs, y: ys, kind: 'line' }],
  hlines: [{ y: PRF.wilks, text: 'F = 21.94, as printed' }],
  vlines: [{ x: Math.log10(PR.wilks), text: 'table: 2.05e-7', dy: 0 }, { x: Math.log10(TEXT_WILKS), text: 'text: 0.011', dy: 16, left: true }],
  yDomain: [0, 70], width: 560, height: 300,
  desc: 'Rao’s F rises as Wilks’ lambda falls. The printed F of 21.94 meets the curve at lambda 2.05e-7, the table value, not at 0.011, the value in the running text.',
}), 'Figure 1. Rao’s F against Wilks’ lambda for this design (6 outcomes, 35 hypothesis degrees of freedom, 66 error degrees of freedom), from the MANOVA tool’s own multivariateStats. The printed F of 21.94 is met at the table’s lambda of 2.05 x 10-7. The 0.011 quoted in the running text would give F = 2.01.');

// ---- Figure 2: identification of the second eigenvalue ----
const l2s = [], res = [];
for (let l2 = 20; l2 <= 110; l2 += 1.5) { const s = solveSpectrum(l2); const w = multivariateStats(s.lam, P, Q, V)[1].value;
  l2s.push(l2); res.push(Math.log10(w / PR.wilks)); }
const fig2 = figure(chart({
  title: 'The second eigenvalue is pinned by the fourth statistic',
  xLabel: 'assumed second eigenvalue', yLabel: 'log10 (fitted Wilks ÷ printed Wilks)',
  series: [{ name: 'mismatch', x: l2s, y: res, kind: 'line' }],
  hlines: [{ y: 0, text: 'printed Wilks’ lambda' }],
  vlines: [{ x: sol.lam[1], text: `${sol.lam[1].toFixed(2)}`, dy: 0 }],
  width: 560, height: 280,
  desc: 'Fitting Pillai and Hotelling-Lawley exactly for each assumed second eigenvalue leaves Wilks as a test. It is matched at one value, 60.37.',
}), `Figure 2. Three of the four printed statistics are matched exactly for any assumed second eigenvalue; the fourth is not. Forcing Pillai’s trace and the Hotelling-Lawley trace to their printed values and then comparing Wilks’ lambda leaves a single crossing, at a second eigenvalue of ${sol.lam[1].toFixed(2)} (canonical correlation ${canon[1].toFixed(4)}). The curve is steep, so the spectrum is identified, not merely fitted.`);

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'wilks', fig1);
md = inject(md, 'spectrum', fig2);
fs.writeFileSync(ART, md);
console.log('figure 1 bytes', fig1.length, 'figure 2 bytes', fig2.length);
