// Charts for src/blog/discoveries/future-time-perspective-scale-reliability-contradicts-its-own-ave.md
// Maths: src/lib/sci/efa.ts (efa, kmo, bartlett) — the Factor analysis tool — and
// src/lib/sci/reliability.ts (cronbach) for the alpha the paper reports.
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { efa, kmo, bartlett } from '../../src/lib/sci/efa.ts';
import { cronbach } from '../../src/lib/sci/reliability.ts';

const ART = new URL('../../src/blog/discoveries/future-time-perspective-scale-reliability-contradicts-its-own-ave.md', import.meta.url);

// --- the three numbers the paper prints in its Table 1
const CR = 0.960, AVE = 0.573, ALPHA = 0.843, N = 352;

// For a one-factor congeneric model on standardised items, with S the sum of the loadings and
// Q the sum of their squares: total variance V = S^2 + k - Q, CR = S^2/V, AVE = Q/k.
// Those two printed values fix S^2 = c k with c = CR(1-AVE)/(1-CR), whatever the loadings are.
const c = CR * (1 - AVE) / (1 - CR);
const kFloor = c / AVE;                           // Cauchy-Schwarz: S^2 <= k^2 AVE
const V = (k) => c * k / CR;
const alphaFromCrAve = (k) => (k / (k - 1)) * (1 - k / V(k));
const alphaFloor = 1 - CR / c;                    // the k -> infinity limit
const rbarFromAlpha = (a, k) => a / (k - a * (k - 1));
const rbarFromCrAve = (k) => (c * k - k * AVE) / (k * (k - 1));

// --- equal-loading one-factor family: alpha and CR as functions of AVE, at k = 18
const K = 18;
const aveGrid = Array.from({ length: 96 }, (_, i) => 0.05 + i * 0.01);
const atAve = (ave, k) => { const lam = Math.sqrt(ave), S = k * lam, Q = k * ave, Vv = S * S + k - Q; return { cr: S * S / Vv, alpha: (k / (k - 1)) * (1 - k / Vv) }; };

const fig1 = chart({
  title: 'At 18 items, an AVE of 0.573 forces an alpha near 0.96',
  xLabel: 'Average variance extracted (AVE)', yLabel: 'Reliability of the 18-item total',
  series: [
    { name: 'Cronbach alpha', kind: 'line', x: aveGrid, y: aveGrid.map((v) => +atAve(v, K).alpha.toFixed(4)) },
    { name: 'composite reliability (CR)', kind: 'line', x: aveGrid, y: aveGrid.map((v) => +atAve(v, K).cr.toFixed(4)) },
    { name: 'the paper’s printed pair', kind: 'dots', x: [AVE], y: [ALPHA], size: 4.5, colour: 'var(--ink)' },
  ],
  xDomain: [0.05, 1], yDomain: [0.3, 1],
  hlines: [{ y: ALPHA, text: 'printed alpha 0.843' }],
  vlines: [{ x: AVE, text: 'printed AVE 0.573', left: true }],
  desc: `Cronbach alpha and composite reliability for an 18-item one-factor scale, as a function of the average variance extracted. At AVE 0.573 both land near 0.96. The paper's printed pair, AVE 0.573 with alpha 0.843, sits well below both curves; an alpha of 0.843 corresponds to an AVE near ${rbarFromAlpha(ALPHA, K).toFixed(3)}.`,
  height: 300,
});

const ks = Array.from({ length: 73 }, (_, i) => 18 + i);
const fig2 = chart({
  title: 'No item count rescues the printed alpha',
  xLabel: 'Number of items in the scale', yLabel: 'Cronbach alpha forced by CR 0.960 and AVE 0.573',
  series: [
    { name: 'alpha the two printed values require', kind: 'line', x: ks, y: ks.map((k) => +alphaFromCrAve(k).toFixed(5)) },
    { name: 'printed alpha', kind: 'line', x: ks, y: ks.map(() => ALPHA), colour: 'var(--muted)', dash: '5 3' },
  ],
  xDomain: [18, 90], yDomain: [0.82, 0.98],
  hlines: [{ y: alphaFloor, text: `floor ${alphaFloor.toFixed(4)}` }],
  desc: `The standardised alpha that a composite reliability of 0.960 and an AVE of 0.573 force, for every item count from 18 upwards. It falls from 0.9596 at 18 items towards a floor of ${alphaFloor.toFixed(4)} and never reaches the printed 0.843.`,
  height: 290,
});

// --- 18 loadings spread across the four ranges the paper prints, then the tool's own EFA on the
// correlation matrix that model implies.
const SPANS = [[0.618, 0.945, 5, 'values'], [0.777, 0.856, 4, 'speed'], [0.722, 0.854, 4, 'extension'], [0.588, 0.748, 5, 'connectedness']];
const L = [], tag = [];
for (const [lo, hi, m, name] of SPANS) for (let i = 0; i < m; i++) { L.push(lo + (hi - lo) * (m === 1 ? 0 : i / (m - 1))); tag.push(name); }
const k = L.length, S = L.reduce((a, b) => a + b, 0), Q = L.reduce((a, b) => a + b * b, 0), Vm = S * S + k - Q;
const model = { ave: Q / k, cr: S * S / Vm, alpha: (k / (k - 1)) * (1 - k / Vm), rbar: (S * S - Q) / (k * (k - 1)) };
const R = Array.from({ length: k }, (_, i) => Array.from({ length: k }, (_, j) => (i === j ? 1 : L[i] * L[j])));
const fit = efa(R, N, { factors: 1, method: 'ml', rotation: 'none' });
const rec = fit.loadings.map((r) => Math.abs(r[0]));
const recMax = Math.max(...rec.map((x, i) => Math.abs(x - L[i])));

// --- simulate 352 respondents from that model and run the real Cronbach alpha
let seed = 20261208;
const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const nrm = () => { let u = 0, v = 0; while (u === 0) u = rnd(); while (v === 0) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
const rows = []; for (let i = 0; i < N; i++) { const f = nrm(); rows.push(L.map((l) => l * f + Math.sqrt(1 - l * l) * nrm())); }
const cb = cronbach(rows);

const fig3 = chart({
  title: 'The tool recovers the loadings, and the AVE that follows',
  xLabel: 'Item (grouped by the paper’s four dimensions)', yLabel: 'Loading on the single factor',
  series: [
    { name: 'loadings put in', kind: 'line', x: L.map((_, i) => i + 1), y: L.map((x) => +x.toFixed(4)) },
    { name: 'loadings the EFA returns', kind: 'dots', x: rec.map((_, i) => i + 1), y: rec.map((x) => +x.toFixed(4)), size: 3.2 },
    { name: 'communality (loading squared)', kind: 'line', x: rec.map((_, i) => i + 1), y: fit.communalities.map((x) => +x.toFixed(4)), colour: 'var(--muted)' },
  ],
  xDomain: [1, 18], yDomain: [0.3, 1], xTicks: [1, 5, 9, 13, 18],
  hlines: [{ y: model.ave, text: `AVE ${model.ave.toFixed(3)}` }],
  desc: `Eighteen loadings spread evenly across the four ranges the paper prints for its dimensions, the loadings the factor analysis tool returns from the correlation matrix that model implies (they agree to ${recMax.toExponential(1)}), and the communalities whose average is the AVE, ${model.ave.toFixed(4)}.`,
  height: 300,
});

console.log(JSON.stringify({
  c: +c.toFixed(4), kFloor: +kFloor.toFixed(3), alphaFloor: +alphaFloor.toFixed(4),
  alphaFromCrAve: Object.fromEntries([18, 20, 24, 30, 40, 60].map((kk) => [kk, +alphaFromCrAve(kk).toFixed(4)])),
  totalVariance18: +V(18).toFixed(2),
  varianceNeededForPrintedAlpha18: +(18 / (1 - ALPHA * 17 / 18)).toFixed(2),
  rbar: { fromAlpha18: +rbarFromAlpha(ALPHA, 18).toFixed(4), fromCrAve18: +rbarFromCrAve(18).toFixed(4), ratio: +(rbarFromCrAve(18) / rbarFromAlpha(ALPHA, 18)).toFixed(2) },
  model: { ave: +model.ave.toFixed(4), cr: +model.cr.toFixed(4), alpha: +model.alpha.toFixed(4), rbar: +model.rbar.toFixed(4) },
  efa: { maxDiff: recMax, varianceExplained: +(100 * fit.propVar[0]).toFixed(2), rmsr: +fit.rmsr.toFixed(6), converged: fit.converged, kmo: +kmo(R).overall.toFixed(4), bartlettChi2: +bartlett(R, N).chi2.toFixed(1) },
  simulated: { alpha: +cb.alpha.toFixed(4), std: +cb.std.toFixed(4), rbar: +cb.rbar.toFixed(4), ci: cb.ci.map((x) => +x.toFixed(4)), k: cb.k, n: cb.n },
  loadings: L.map((x) => +x.toFixed(3)),
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'ave', figure(fig1, 'Figure 1. For an 18-item one-factor scale, Cronbach alpha and composite reliability as functions of the average variance extracted. The paper’s printed AVE puts both near 0.96; its printed alpha of 0.843 belongs with an AVE near 0.23, below the 0.50 cut-off the paper itself quotes.'));
  md = inject(md, 'items', figure(fig2, 'Figure 2. The alpha that a composite reliability of 0.960 and an AVE of 0.573 force, for every plausible item count. It never falls below 0.9063, so the printed 0.843 cannot be explained by a longer or shorter scale.'));
  md = inject(md, 'loadings', figure(fig3, 'Figure 3. Eighteen loadings spread across the four ranges the paper prints, the loadings the factor analysis tool recovers from the implied correlation matrix, and the communalities that average to the AVE. This is our reconstruction, not the paper’s data.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
