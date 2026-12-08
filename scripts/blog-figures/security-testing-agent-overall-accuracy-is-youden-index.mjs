// Figures for src/blog/discoveries/security-testing-agent-overall-accuracy-is-youden-index.md
// Every number in the article comes from this script. Inputs: Table IV and the abstract of
// Kulambayev et al. (2026), ETASR 16(2), 33582-33588, doi:10.48084/etasr.16879 (CC BY 4.0).
// Maths: src/lib/sci/statsaudit.ts (Stats auditor), src/lib/sci/diagtest.ts (Diagnostic test
// calculator), src/lib/sci/stats.ts (the t quantile the auditor's interval check uses).
import { readFileSync, writeFileSync } from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { auditText } from '../../src/lib/sci/statsaudit.ts';
import { fromRates } from '../../src/lib/sci/diagtest.ts';
import { tInv } from '../../src/lib/sci/stats.ts';
import { tP } from '../../src/lib/sci/hyptest.ts';

const file = new URL('../../src/blog/discoveries/security-testing-agent-overall-accuracy-is-youden-index.md', import.meta.url);
let md = readFileSync(file, 'utf8');

// ---- Table IV, as printed (percentages) -------------------------------------------------
const COLS = [
  { name: 'Manual', det: 87.3, acc: 79.4, fpr: 8.7, fnr: 12.6 },
  { name: 'Traditional', det: 72.1, acc: 67.4, fpr: 24.3, fnr: 8.2 },
  { name: 'AI agent', det: 93.7, acc: 89.2, fpr: 4.8, fnr: 6.1 },
];
// Accuracy is a weighted average of sensitivity and specificity, so it can never leave the
// interval between them. fromRates() is the Diagnostic test calculator's own engine.
const accAt = (se, sp, prev) => { const q = fromRates(se, sp, prev, 1000); return (q.tp + q.tn) / 10; };
const rows = COLS.map((c) => {
  const se = (100 - c.fnr) / 100, sp = (100 - c.fpr) / 100;
  const r = fromRates(se, sp, 0.5, 1000);
  return { ...c, se: se * 100, sp: sp * 100, floor: Math.min(se, sp) * 100, ceil: Math.max(se, sp) * 100,
    youden: r.youden * 100, half: accAt(se, sp, 0.5) };
});
console.log('--- Table IV audit (percentages) ---');
for (const r of rows) console.log(r.name.padEnd(12), `Se ${r.se.toFixed(1)}  Sp ${r.sp.toFixed(1)}  floor ${r.floor.toFixed(1)}  printed acc ${r.acc}  shortfall ${(r.floor - r.acc).toFixed(1)}  Youden J ${r.youden.toFixed(1)}  J - printed ${(r.youden - r.acc).toFixed(2)}  acc at 50 % prevalence ${r.half.toFixed(2)}  Se - printed detection ${(r.se - r.det).toFixed(1)}`);

// ---- the abstract's confidence interval, through the Stats auditor ----------------------
const p = 0.892, sdPct = 100 * Math.sqrt(p * (1 - p));
const row = `n = 50\nmean = 89.2\nSD = ${sdPct.toFixed(2)}\n95% CI 86.4 to 92.0`;
const a = auditText(row);
const ci = a.checks.find((c) => c.id === 'ci');
console.log('\n--- Stats auditor on the abstract (SD =', sdPct.toFixed(4), 'percentage points) ---');
console.log(a.headline, '|', ci.verdict, '|', ci.says, '|', (ci.extra || []).join(' ; '));
const halfOf = (n) => (tInv(0.975, n - 1) * sdPct) / Math.sqrt(n);
let nStar = 0; for (let n = 3; n <= 5000; n++) if (halfOf(n) <= 2.8) { nStar = n; break; }
const nNormal = (1.959964 / 0.028) ** 2 * p * (1 - p);
console.log(`half-width at n = 50: ${halfOf(50).toFixed(3)} pp (interval ${(89.2 - halfOf(50)).toFixed(1)} to ${(89.2 + halfOf(50)).toFixed(1)})`);
console.log(`printed half-width 2.8 pp first reached at n = ${nStar} (${halfOf(nStar).toFixed(3)} pp); normal-multiplier answer ${nNormal.toFixed(1)}`);

// ---- Bonferroni headroom from the reported effect sizes ---------------------------------
console.log('\n--- paired t on 50 applications ---');
for (const d of [0.8, 1.2, 1.4]) {
  const t = d * Math.sqrt(50), pv = tP(t, 49, 'two-sided');
  console.log(`Cohen's d ${d}: t = ${t.toFixed(3)}, p = ${pv.toExponential(3)}, p x m stays under 0.001 for m < ${Math.floor(0.001 / pv)}`);
}

// ---- Figure 1: accuracy against prevalence ---------------------------------------------
const prev = []; for (let v = 0; v <= 1.0001; v += 0.02) prev.push(Math.min(1, v));
const curves = rows.map((r, i) => ({ name: r.name, x: prev, y: prev.map((v) => accAt(r.se / 100, r.sp / 100, v)) }));
const flats = rows.map((r, i) => ({ name: r.name + ' as printed', noLegend: true, x: [0, 1], y: [r.acc, r.acc], dash: '5 4', colour: ['var(--c-blog)', 'var(--c-tools)', 'var(--ink)'][i] }));
md = inject(md, 'band', figure(chart({
  title: 'What accuracy the printed error rates allow',
  xLabel: 'Share of targets that really hold the vulnerability',
  yLabel: 'Overall accuracy (%)',
  series: [...curves, ...flats],
  yDomain: [60, 100],
  desc: 'Three rising or falling lines show accuracy against prevalence for the manual, traditional-automated and AI-agent columns, each staying between its own sensitivity and specificity. The three dashed lines, the accuracies the paper prints, all sit below their own curves.',
}), 'Figure 1. Overall accuracy is a weighted average of sensitivity and specificity, so whatever the share of genuinely vulnerable targets it must stay between the two. The solid lines are what each column of Table IV allows, worked out with the Diagnostic test calculator’s own engine from the printed false-positive and false-negative rates. The dashed lines are the accuracies the table prints. All three sit below everything their own error rates permit.'));

// ---- Figure 2: the three readings of each column ----------------------------------------
const xs = [1, 2, 3];
md = inject(md, 'three', figure(chart({
  title: 'Printed accuracy against the three things it could be',
  xLabel: 'Column of Table IV',
  yLabel: 'Per cent',
  xTicks: xs, xFmt: (v) => rows[v - 1] ? rows[v - 1].name : '',
  series: [
    { name: 'Lowest accuracy allowed', x: xs, y: rows.map((r) => r.floor), kind: 'dots', size: 5 },
    { name: 'Accuracy at a 50/50 mix', x: xs, y: rows.map((r) => r.half), kind: 'dots', size: 5 },
    { name: 'Youden J = Se + Sp − 1', x: xs, y: rows.map((r) => r.youden), kind: 'dots', size: 5 },
    { name: 'As printed', x: xs, y: rows.map((r) => r.acc), kind: 'dots', size: 3, colour: 'var(--muted)' },
  ],
  xDomain: [0.6, 3.4], yDomain: [60, 100],
  desc: 'For each of the three columns, four dots: the lowest accuracy its error rates allow, the accuracy at a fifty-fifty mix, Youden J, and the printed figure. The printed figure lands on Youden J every time.',
}), 'Figure 2. For each column, the printed “overall accuracy” is plotted against three candidates. It misses both accuracy figures and lands on Youden’s index, sensitivity plus specificity minus one, to 0.1 percentage points for two of the three columns.'));

// ---- Figure 3: half-width against n -----------------------------------------------------
const ns = []; for (let n = 10; n <= 1200; n = Math.ceil(n * 1.06)) ns.push(n);
md = inject(md, 'ci', figure(chart({
  title: 'How many applications the printed interval needs',
  xLabel: 'Applications tested (n)',
  yLabel: 'Half-width of the 95 % interval (percentage points)',
  series: [{ name: 'Half-width', x: ns, y: ns.map(halfOf) }],
  xTicks: [10, 200, 400, 600, 800, 1000, 1200],
  hlines: [{ y: 2.8, text: 'printed half-width 2.8 pp' }],
  vlines: [{ x: 50, text: 'n = 50' }, { x: nStar, text: 'n = ' + nStar, dy: 16 }],
  yDomain: [0, 12],
  desc: 'A falling curve of interval half-width against sample size. At n = 50 the half-width is 8.8 percentage points; the printed 2.8 points is first reached at n = 475.',
}), `Figure 3. The half-width of a 95 % interval around 89.2 %, from the Stats auditor’s own mean ± t · SE arithmetic with the binomial spread. At the 50 applications the paper describes it is ${halfOf(50).toFixed(1)} percentage points. The printed 2.8 points is first reached at n = ${nStar}.`));

writeFileSync(file, md);
console.log('\nfigures written');
