// Figures for src/blog/discoveries/wedm-taguchi-pulse-on-time-permutation-test.md, made with the maths of the
// Bootstrap test tool (src/lib/sci/resample.ts: statistic(), permutation(), bootstrap(), histogram()).
// Run: node scripts/blog-figures/wedm-taguchi-pulse-on-time-permutation-test.mjs
import fs from 'node:fs';
import { statistic, permutation, bootstrap, histogram } from '../../src/lib/sci/resample.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/wedm-taguchi-pulse-on-time-permutation-test.md', import.meta.url);

// Table 1 of the paper, exactly as printed: Rajendiran P, Vinayagam M (2024), E3S Web of Conferences 552, 01040,
// doi:10.1051/e3sconf/202455201040 (CC BY 4.0). Columns: run, current I (A), pulse-on time T-ON, wire feed rate WFR,
// pulse-off time T-OFF, material removal rate MRR, surface roughness Ra.
const T = [
  [1, 4, 100, 3, 30, 0.053, 1.1487], [2, 4, 110, 6, 40, 0.184, 2.2438], [3, 4, 120, 9, 50, 0.062, 2.6914], [4, 4, 130, 12, 60, 0.170, 2.3756],
  [5, 8, 100, 6, 50, 0.185, 1.8545], [6, 8, 110, 3, 60, 0.088, 2.8315], [7, 8, 120, 12, 30, 0.213, 2.6155], [8, 8, 130, 9, 40, 0.085, 2.4287],
  [9, 12, 100, 9, 60, 0.184, 1.4414], [10, 12, 110, 12, 50, 0.224, 2.8059], [11, 12, 120, 3, 40, 0.153, 2.7642], [12, 12, 130, 6, 30, 0.189, 2.6984],
  [13, 16, 100, 12, 40, 0.089, 1.5318], [14, 16, 110, 9, 30, 0.171, 3.4754], [15, 16, 120, 6, 60, 0.139, 2.3159], [16, 16, 130, 3, 50, 0.128, 2.0027],
];
const FAC = [['I', 1, [4, 8, 12, 16]], ['T-ON', 2, [100, 110, 120, 130]], ['WFR', 3, [3, 6, 9, 12]], ['T-OFF', 4, [30, 40, 50, 60]]];
const MRR = 5, RA = 6, B = 99999, SEED = 20261130;
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const col = (c) => T.map((r) => r[c]);
const lvl = (fi, L, c) => T.filter((r) => r[fi] === L).map((r) => r[c]);
const rest = (fi, L, c) => T.filter((r) => r[fi] !== L).map((r) => r[c]);

// --- audit: rebuild the paper's S/N and mean-response tables from Table 1
const snLTB = (y) => -10 * Math.log10(1 / (y * y));   // larger the better, one observation per run
const snSTB = (y) => -10 * Math.log10(y * y);         // smaller the better
const tables = [[MRR, 'MRR', snLTB], [RA, 'Ra', snSTB]].map(([c, name, sn]) => ({
  name,
  sn: FAC.map(([fn, fi, levels]) => ({ fn, v: levels.map((L) => mean(lvl(fi, L, c).map(sn))) })),
  means: FAC.map(([fn, fi, levels]) => ({ fn, v: levels.map((L) => mean(lvl(fi, L, c))) })),
}));
const anova = [[MRR, 'MRR'], [RA, 'Ra']].map(([c, name]) => {
  const y = col(c), gm = mean(y), total = y.reduce((s, v) => s + (v - gm) ** 2, 0);
  const ss = FAC.map(([fn, fi, levels]) => ({ fn, ss: levels.reduce((s, L) => { const g = lvl(fi, L, c); return s + g.length * (mean(g) - gm) ** 2; }, 0) }));
  const err = total - ss.reduce((s, x) => s + x.ss, 0);
  return { name, total, ss: ss.map((x) => ({ ...x, pct: (100 * x.ss) / total, F: (x.ss / 3) / (err / 3) })), err, errPct: (100 * err) / total };
});

// --- every factor-level contrast, tested by exact permutation
const contrasts = [];
for (const [c, resp] of [[RA, 'Ra'], [MRR, 'MRR']]) {
  for (const [fn, fi, levels] of FAC) {
    for (const L of levels) {
      const p = permutation('diff-mean', lvl(fi, L, c), rest(fi, L, c), B, 'two-sided', SEED);
      contrasts.push({ resp, factor: fn, level: L, diff: p.est, p: p.p, exact: p.exact, n: p.null.length });
    }
  }
}
const byResp = (r) => contrasts.filter((c) => c.resp === r).sort((a, b) => a.p - b.p);
const bestRa = byResp('Ra')[0], bestMRR = byResp('MRR')[0];
const NTESTS = 16; // four factors, four levels, per response

// --- the headline contrast and the MRR/Ra correlation
const PT = permutation('diff-mean', lvl(2, 100, RA), rest(2, 100, RA), B, 'two-sided', SEED);
const BT = bootstrap('diff-mean', lvl(2, 100, RA), rest(2, 100, RA), 9999, 0.95, SEED);
const r = statistic('pearson', col(MRR), col(RA));
const PC = permutation('pearson', col(MRR), col(RA), B, 'two-sided', SEED);
const BC = bootstrap('pearson', col(MRR), col(RA), 9999, 0.95, SEED);
const SP = permutation('spearman', col(MRR), col(RA), B, 'two-sided', SEED);

// Figure 1: the exact permutation null for the pulse-on-time contrast on surface roughness.
const lo = -1.4, hi = 1.4, BINS = 56;
const h = histogram(PT.null, BINS, lo, hi);
const edges = Array.from({ length: BINS + 1 }, (_, i) => lo + i * h.width);
const stepX = [], stepY = [];
for (let i = 0; i < BINS; i++) { stepX.push(edges[i], edges[i + 1]); stepY.push(h.counts[i], h.counts[i]); }
const fig1 = chart({
  title: 'All 1,820 ways to split the runs: the roughness gap',
  xLabel: 'Mean Ra of four runs − mean Ra of the other twelve (µm)', yLabel: 'Number of splits',
  series: [{ name: '', noLegend: true, kind: 'line', x: stepX, y: stepY, colour: 'var(--c-blog)' }],
  xDomain: [lo, hi], yDomain: [0, Math.max(...h.counts) * 1.12],
  vlines: [{ x: +PT.est.toFixed(3), text: 'the four 100 µs runs: −1.110', left: false }],
  desc: 'The exact permutation distribution of the difference in mean surface roughness between any four of the sixteen runs and the other twelve. The observed value for the four runs at 100 microseconds pulse-on time, minus 1.110 micrometres, sits in the far tail.',
  height: 280,
});

// Figure 2: every factor-level contrast and its exact p-value.
const RA16 = contrasts.filter((c) => c.resp === 'Ra');
const MR16 = contrasts.filter((c) => c.resp === 'MRR');
const idx = RA16.map((_, i) => i + 1);
const fig2 = chart({
  title: 'Exact p-value of every factor-level contrast',
  xLabel: 'Contrast (four levels of I, T-ON, WFR, T-OFF in turn)', yLabel: 'Two-sided p (log scale)',
  series: [
    { name: 'Surface roughness Ra', kind: 'dots', x: idx, y: RA16.map((c) => Math.log10(c.p)), size: 4 },
    { name: 'Material removal rate', kind: 'dots', x: idx, y: MR16.map((c) => Math.log10(c.p)), size: 4 },
  ],
  xDomain: [0.5, 16.5], yDomain: [-3.1, 0.1], xTicks: [1, 5, 9, 13], xFmt: (t) => ['I', 'T-ON', 'WFR', 'T-OFF'][(t - 1) / 4],
  yTicks: [-3, -2, -1, 0], yFmt: (t) => (10 ** t).toFixed(t < -2 ? 3 : t < -1 ? 2 : t < 0 ? 1 : 0),
  hlines: [{ y: Math.log10(0.05), text: 'p = 0.05' }, { y: Math.log10(0.05 / NTESTS), text: 'Bonferroni, 16 tests' }],
  desc: 'Exact two-sided p-values for all sixteen factor-level contrasts on each response. Only the pulse-on-time contrasts on surface roughness fall below the Bonferroni line.',
  height: 290,
});

console.log(JSON.stringify({
  tables: tables.map((t) => ({ name: t.name, sn: t.sn.map((x) => ({ fn: x.fn, v: x.v.map((v) => +v.toFixed(3)), delta: +(Math.max(...x.v) - Math.min(...x.v)).toFixed(3) })), means: t.means.map((x) => ({ fn: x.fn, v: x.v.map((v) => +v.toFixed(4)), delta: +(Math.max(...x.v) - Math.min(...x.v)).toFixed(4) })) })),
  anova, bestRa, bestMRR,
  contrastsRa: byResp('Ra').slice(0, 5), contrastsMRR: byResp('MRR').slice(0, 3),
  pulse: { est: PT.est, p: PT.p, exact: PT.exact, n: PT.null.length, boot: { percentile: BT.percentile, bca: BT.bca, se: BT.se } },
  corr: { r, permP: PC.p, exact: PC.exact, n: PC.null.length, percentile: BC.percentile, bca: BC.bca, se: BC.se, spearman: statistic('spearman', col(MRR), col(RA)), spearmanP: SP.p },
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'perm', figure(fig1, 'Figure 1. The exact permutation distribution: the difference in mean surface roughness between four of the paper’s sixteen runs and the other twelve, over all 1,820 ways of choosing the four. The observed gap for the four runs machined at 100 µs pulse-on time is far out in the tail, giving a two-sided p of 0.0011.'));
  md = inject(md, 'pvals', figure(fig2, 'Figure 2. Exact two-sided p-values for all sixteen factor-level contrasts, for each response. Only pulse-on time acting on surface roughness clears the Bonferroni line for sixteen tests; nothing acting on material removal rate even reaches p = 0.05.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
