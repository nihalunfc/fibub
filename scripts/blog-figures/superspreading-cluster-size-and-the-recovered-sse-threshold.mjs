// Figures and numbers for src/blog/discoveries/superspreading-cluster-size-and-the-recovered-sse-threshold.md,
// made with the maths of the Branching processes tool (src/lib/sci/branching-processes.ts).
// Run: node scripts/blog-figures/superspreading-cluster-size-and-the-recovered-sse-threshold.mjs
import fs from 'node:fs';
import * as B from '../../src/lib/sci/branching-processes.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/superspreading-cluster-size-and-the-recovered-sse-threshold.md', import.meta.url);

// From the paper: Zhao et al. (2022), BMC Infectious Diseases 22: 936, doi:10.1186/s12879-022-07928-9 (CC BY 4.0).
// Overall reproduction number R = 0.561 (95 % CrI 0.496 to 0.640) and negative-binomial dispersion
// k = 0.221 (0.186 to 0.262). Printed derived numbers: P(cluster of 10 or more) = 3.87 % (2.94, 5.24) and
// P(observing a superspreading event) = 1.75 % (1.57, 1.99).
const R = 0.561, K = 0.221;
const CI = { R: [0.496, 0.640], k: [0.186, 0.262] };
const PAPER = { cluster10: [3.87, 2.94, 5.24], sse: [1.75, 1.57, 1.99], top80: 13.14 };

// A negative-binomial offspring law, written out as probabilities so the tool's own "Custom probabilities"
// box can take it. (The tool's built-in families are Poisson, geometric and binomial; geometric is k = 1.)
const lgamma = (x) => {
  const g = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lgamma(1 - x);
  x -= 1; let a = 0.99999999999980993; const t = x + 7.5;
  for (let i = 0; i < 8; i++) a += g[i] / (x + i + 1);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
};
const nb = (r, k, N = 4000) => Array.from({ length: N + 1 }, (_, j) => Math.exp(lgamma(j + k) - lgamma(k) - lgamma(j + 1) + k * Math.log(k / (k + r)) + j * Math.log(r / (k + r))));
const sum = (v) => v.reduce((a, b) => a + b, 0);
const tail = (p, z) => sum(p.slice(z));

const pmf = nb(R, K);
const law = B.offspring('custom', 0, 0.5, pmf.slice(0, 40).map((v) => v / sum(pmf.slice(0, 40))));
const poi = B.offspring('poisson', R);

// Total cluster size from one seed. The exact law is Otter's and Dwass's formula,
// P(total = n) = P(X1 + ... + Xn = n - 1) / n, which is OUR maths, not the tool's.
const totalExact = (p, nmax = 80, cap = 400) => {
  const out = [0]; let conv = [1]; const base = p.slice(0, cap + 1);
  for (let n = 1; n <= nmax; n++) {
    const next = new Array(Math.min(cap, conv.length - 1 + base.length - 1) + 1).fill(0);
    for (let i = 0; i < conv.length; i++) { if (!conv[i]) continue; for (let j = 0; j < base.length && i + j < next.length; j++) next[i + j] += conv[i] * base[j]; }
    conv = next; out.push((conv[n - 1] ?? 0) / n);
  }
  return out;
};
const tp = totalExact(pmf);
const geTotal = (n) => 1 - sum(tp.slice(0, n));

// The same thing from the tool's own random trees (rng -> sampler -> growTree).
const RUNS = 300000;
const rand = B.rng(20221212);
const sizes = new Array(61).fill(0);
let ge10 = 0, totSum = 0, biggest = 0;
for (let r = 0; r < RUNS; r++) {
  const t = B.growTree(pmf, rand, 200, 20000);
  const total = t.sizes.reduce((a, b) => a + b, 0);
  totSum += total; if (total >= 10) ge10++; if (total > biggest) biggest = total;
  sizes[Math.min(60, total)]++;
}
const simGe = (n) => { let c = 0; for (let i = n; i <= 60; i++) c += sizes[i]; return c / RUNS; };
const simP10 = ge10 / RUNS, se10 = Math.sqrt((simP10 * (1 - simP10)) / RUNS);

// Which threshold z makes the negative-binomial tail equal the paper's 1.75 %?
const thresholds = [3, 4, 5, 6, 7, 8].map((z) => ({ z, pct: +(100 * tail(pmf, z)).toFixed(3), share: +((100 * sum(pmf.map((p, j) => (j >= z ? j * p : 0)))) / R).toFixed(2) }));
const corner = (r, k) => { const p = nb(r, k); return { cluster10: +(100 * (1 - sum(totalExact(p).slice(0, 10)))).toFixed(2), sse6: +(100 * tail(p, 6)).toFixed(3) }; };
const corners = [[CI.R[0], CI.k[0]], [CI.R[0], CI.k[1]], [CI.R[1], CI.k[0]], [CI.R[1], CI.k[1]]].map(([r, k]) => ({ R: r, k, ...corner(r, k) }));

// ---------------------------------------------------------------- figure 1: the offspring law
const js = Array.from({ length: 16 }, (_, j) => j);
const fig1 = chart({
  title: 'How many people one case infects',
  xLabel: 'Secondary cases from one case', yLabel: 'Probability',
  series: [
    { name: 'k = 0.221', kind: 'dots', x: js, y: js.map((j) => +Math.log10(pmf[j]).toFixed(4)), size: 4 },
    { name: 'Poisson', kind: 'dots', x: js, y: js.map((j) => +Math.log10(poi.pmf[j] ?? 1e-30).toFixed(4)), size: 4 },
  ],
  xDomain: [-0.4, 15.4], yDomain: [-8, 0], xTicks: [0, 3, 6, 9, 12, 15],
  yTicks: [0, -2, -4, -6, -8], yFmt: (t) => (t === 0 ? '1' : `1e${t}`),
  vlines: [{ x: 6, text: '6 or more' }],
  desc: 'The negative-binomial offspring law with mean 0.561 and dispersion 0.221, against a Poisson law of the same mean. The dispersed law gives 1.75 per cent of cases six or more secondary cases; the Poisson law gives 2e-6.',
  height: 280,
});

// ---------------------------------------------------------------- figure 2: cluster sizes
const ns = Array.from({ length: 25 }, (_, i) => i + 1);
const fig2 = chart({
  title: 'Chance that one introduction grows this big',
  xLabel: 'Total cases in the cluster, n or more', yLabel: 'Probability',
  series: [
    { name: 'Exact', kind: 'line', x: ns, y: ns.map((n) => +Math.log10(geTotal(n)).toFixed(4)) },
    { name: 'Tool, 300k trees', kind: 'dots', x: ns, y: ns.map((n) => +Math.log10(Math.max(simGe(n), 1e-9)).toFixed(4)), size: 3 },
  ],
  xDomain: [1, 25], yDomain: [-2.6, 0.05],
  yTicks: [0, -1, -2], yFmt: (t) => (t === 0 ? '1' : `1e${t}`),
  vlines: [{ x: 10, text: "the paper's 3.87 %" }],
  desc: 'Probability that a single introduction eventually produces n or more cases in total, exactly and from 300,000 random trees grown with the tool. At n = 10 both give 3.9 per cent, the figure the paper reports.',
  height: 280,
});

console.log(JSON.stringify({
  law: { name: law.name, mean: +law.mean.toFixed(6), variance: +law.variance.toFixed(6), p0: +law.pmf[0].toFixed(6), entries: law.pmf.length },
  fullMean: +sum(pmf.map((p, j) => j * p)).toFixed(6), fullVar: +(sum(pmf.map((p, j) => j * j * p)) - R * R).toFixed(6), varFormula: +(R + (R * R) / K).toFixed(6),
  massInFirst40: +sum(pmf.slice(0, 40)).toFixed(8),
  extinction: B.extinction(pmf), extinctionTruncated: B.extinction(law.pmf),
  meanClusterTheory: +(1 / (1 - R)).toFixed(4), meanClusterSim: +(totSum / RUNS).toFixed(4),
  poissonTail6: +(100 * tail(poi.pmf, 6)).toPrecision(3),
  clusterExact: { p10: +(100 * geTotal(10)).toFixed(3), p5: +(100 * geTotal(5)).toFixed(2), p20: +(100 * geTotal(20)).toFixed(3), p50: +(100 * geTotal(50)).toFixed(4) },
  clusterSim: { p10: +(100 * simP10).toFixed(3), ci95: +(100 * 1.96 * se10).toFixed(3), biggest },
  thresholds, corners, paper: PAPER,
  dieOutBy: B.dieOutBy(pmf, 6).map((v) => +v.toFixed(6)),
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'offspring', figure(fig1, 'Figure 1. The paper\'s offspring law (negative binomial, mean 0.561, dispersion 0.221) against a Poisson law of the same mean, on a log scale. Recomputed from the paper\'s two fitted numbers.'));
  md = inject(md, 'cluster', figure(fig2, 'Figure 2. Probability that one introduction eventually leads to n or more cases, from the exact total-progeny formula (line) and from 300,000 random trees grown with the Branching processes tool (dots). The dashed line marks n = 10, where the paper reports 3.87 per cent.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
