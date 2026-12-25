// Figures for src/blog/discoveries/planetary-health-infographic-rubric-scores-rebuilt-icc-is-absolute-agreement.md.
// The Rubric maker keeps its scoring inside src/tools/rubric-maker/Tool.astro, so calc() is copied here line for line
// (as a function of the levels, criteria and selected cells, which the page holds in variables). The ICC and ANOVA
// come from the Reliability analysis tool's icc() in src/lib/sci/reliability.ts, imported unchanged.
// Run: node scripts/blog-figures/planetary-health-infographic-rubric-scores-rebuilt-icc-is-absolute-agreement.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { icc } from '../../src/lib/sci/reliability.ts';
const ART = new URL('../../src/blog/discoveries/planetary-health-infographic-rubric-scores-rebuilt-icc-is-absolute-agreement.md', import.meta.url);

// --- copied from src/tools/rubric-maker/Tool.astro (levels, crit and sel are page variables there) ---
function rubricCalc(levels, crit, sel) {
  const max = () => Math.max(0, ...levels.map((l) => l.pts));
  const m = max(); let got = 0, n = 0;
  sel.forEach((s) => { if (s >= 0 && s < levels.length) { got += levels[s].pts; n++; } });
  const maxTotal = m * crit.length;
  return { got, n, maxTotal, pct: maxTotal > 0 ? (got / maxTotal) * 100 : 0 };
}
// --- end of copy ---
const LEVELS = [{ name: 'Exceptional', pts: 4 }, { name: 'Admirable', pts: 3 }, { name: 'Marginal', pts: 2 }, { name: 'Unacceptable', pts: 1 }];
const lvl = (score) => 4 - score; // level index for a 1-4 score
// Score one infographic from four domain levels, either one row per domain (equal) or rows repeated 5:2:2:1 (weights 50/20/20/10).
const score = (dom, reps) => { const crit = [], sel = []; dom.forEach((d, i) => { for (let r = 0; r < reps[i]; r++) { crit.push({ name: 'd' + i }); sel.push(lvl(d)); } }); const r = rubricCalc(LEVELS, crit, sel); return { ...r, out4: (r.pct / 100) * 4 }; };
const EQUAL = [1, 1, 1, 1], WEIGHT = [5, 2, 2, 1];

// Paper: Rizk MH, Selim ZAA, Ataallah HAA, Rashed S, Elhoshy HS (2026), Frontiers in Medicine 13: 1770689, doi:10.3389/fmed.2026.1770689 (CC BY 4.0).
// Table 2: three raters' scores (0-4.0) for 20 group infographics, and the printed row means.
const R = [[3.7,3.2,3.2],[3.6,3.6,3.7],[3.4,3.1,3.4],[3.5,3.0,3.5],[3.4,3.0,3.4],[3.6,3.3,3.7],[3.3,3.2,3.2],[2.5,2.4,4.0],[3.3,3.3,3.7],[3.2,3.1,3.5],[4.0,3.2,3.7],[3.7,3.7,3.9],[3.6,3.6,3.7],[3.6,3.5,3.7],[2.7,2.7,2.5],[2.1,2.1,2.3],[1.0,1.8,1.7],[3.1,3.2,3.0],[2.8,2.8,3.2],[3.5,3.3,3.4]];
const PRINTED = [3.40,3.63,3.30,3.33,3.27,3.53,3.23,2.97,3.43,3.27,3.63,3.77,3.63,3.60,2.63,2.17,1.50,3.10,2.93,3.40];
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length, sd = (a) => { const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
const M = R.map(mean);
M.forEach((m, i) => { if (Math.abs(Math.round(m * 100) / 100 - PRINTED[i]) > 1e-9) console.log(`infographic ${i + 1}: rater scores give ${m.toFixed(4)}, printed ${PRINTED[i]}`); });
console.log('mean of 20', mean(M).toFixed(4), 'SD', sd(M).toFixed(4), 'range', Math.min(...M).toFixed(2), Math.max(...M).toFixed(2), '; SD of all 60 ratings', sd(R.flat()).toFixed(4));
console.log('>= 3.0:', M.filter((m) => m >= 3 - 1e-9).length, ' >= 3.5:', M.filter((m) => m >= 3.5 - 1e-9).length);
for (let j = 0; j < 3; j++) { const c = R.map((r) => r[j]); console.log(`rater ${j + 1}: mean ${mean(c).toFixed(3)} SD ${sd(c).toFixed(3)}`); }
const se = sd(M) / Math.sqrt(20);
console.log('95 % CI: z', (mean(M) - 1.96 * se).toFixed(3), (mean(M) + 1.96 * se).toFixed(3), '; t(19)', (mean(M) - 2.093 * se).toFixed(3), (mean(M) + 2.093 * se).toFixed(3), '; printed 2.95 to 3.41');
const I = icc(R);
console.log('ANOVA: SS infographics', (I.BMS * 19).toFixed(3), 'MS', I.BMS.toFixed(3), '; SS raters', (I.JMS * 2).toFixed(3), 'MS', I.JMS.toFixed(3), 'F', (I.JMS / I.EMS).toFixed(3), '; SS residual', (I.EMS * 38).toFixed(3), 'MS', I.EMS.toFixed(3), '; F infographics', I.test.icc3.F.toFixed(3));
for (const k of ['icc1', 'icc2', 'icc3', 'icc1k', 'icc2k', 'icc3k']) console.log(k, I[k].toFixed(3), 'CI', I.ci[k].map((v) => v.toFixed(3)).join(' to '));
// The rubric maker on the scores
console.log('tool: 12 criteria x 4 points = max', rubricCalc(LEVELS, Array(12).fill({}), []).maxTotal, '; mean 3.18 of 4 =', (3.18 / 4 * 100).toFixed(1), '% ; of the 1-4 range', ((3.18 - 1) / 3 * 100).toFixed(1), '%');
const ex1 = score([2, 4, 4, 4], EQUAL), ex2 = score([2, 4, 4, 4], WEIGHT);
console.log('content 2, others 4: equal', JSON.stringify(ex1), '; weighted', JSON.stringify(ex2));
const ex3 = score([4, 2, 2, 3], EQUAL), ex4 = score([4, 2, 2, 3], WEIGHT);
console.log('content 4, focus 2, visual 2, mechanics 3: equal', ex3.out4, '; weighted', ex4.out4);

// Figure 1: the 20 recomputed infographic means with each rater's score, sorted.
const order = M.map((m, i) => i).sort((a, b) => M[a] - M[b]), xs = order.map((_, k) => k + 1);
const fig1 = chart({
  title: 'Twenty infographics: three raters and their mean',
  xLabel: 'Infographic, lowest to highest mean', yLabel: 'Score (out of 4.0)',
  series: [
    { name: 'Mean of 3 raters (recomputed)', kind: 'line', x: xs, y: order.map((i) => +M[i].toFixed(3)) },
    { name: 'Single rater scores', kind: 'dots', colour: 'var(--c-tools)', x: xs.flatMap((x) => [x, x, x]), y: order.flatMap((i) => R[i]), size: 2.5 },
  ],
  xDomain: [0, 21], yDomain: [1, 4], xTicks: [1, 5, 10, 15, 20], yTicks: [1, 1.5, 2, 2.5, 3, 3.5, 4],
  hlines: [{ y: 3, text: '3.0: 15 of 20 at or above' }, { y: 3.5, text: '3.5: 6 of 20' }],
  desc: 'Recomputed mean score of each of the 20 infographics with the three raters\' individual scores. Fifteen means are at or above 3.0 and six at or above 3.5, as the paper reports.',
});
// Figure 2: equal-average of domains against the 50/20/20/10 weights, scored with the rubric maker's own calc().
const cx = [1, 2, 3, 4];
const fig2 = chart({
  title: 'Same ratings, two ways to combine the four domains',
  xLabel: 'Content domain level (other three domains at 3)', yLabel: 'Infographic score (out of 4.0)',
  series: [
    { name: 'Average of the 4 domains', kind: 'line', x: cx, y: cx.map((c) => score([c, 3, 3, 3], EQUAL).out4) },
    { name: 'Weights 50/20/20/10', kind: 'line', dash: '6 4', x: cx, y: cx.map((c) => score([c, 3, 3, 3], WEIGHT).out4) },
  ],
  xDomain: [1, 4], yDomain: [1.5, 4], xTicks: [1, 2, 3, 4], yTicks: [1.5, 2, 2.5, 3, 3.5, 4],
  hlines: [{ y: 3, text: '"good to excellent" line' }],
  desc: 'Scored with the Rubric maker, an infographic with three domains at level 3 and content at 1 scores 2.5 by the plain average of domains but 2.0 with the 50/20/20/10 weights; with content at 4 it scores 3.25 against 3.5.',
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'raters', figure(fig1, 'Figure 1. Each infographic\'s three rater scores (dots) and their mean (line), sorted from lowest to highest. Recomputed from the scores printed in the paper\'s Table 2.'));
md = inject(md, 'weights', figure(fig2, 'Figure 2. One infographic scored two ways with the Rubric maker\'s own scoring: one row per domain (a plain average, as the Methods describe) or rows repeated 5, 2, 2 and 1 times (the 50/20/20/10 weights in Table 1). The two meet only when all domains score the same.'));
fs.writeFileSync(ART, md);
console.log('svg bytes', fig1.length, fig2.length);
