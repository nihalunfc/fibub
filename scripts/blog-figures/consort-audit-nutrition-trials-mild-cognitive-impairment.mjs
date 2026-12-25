// Figures for src/blog/discoveries/consort-audit-nutrition-trials-mild-cognitive-impairment.md.
// Maths: src/lib/sci/reporting-checklist.ts (progress(), the Reporting checklist tool's own counting) and
// src/lib/sci/hyptest.ts (tP, the Hypothesis tests tool's t distribution).
// Run: node scripts/blog-figures/consort-audit-nutrition-trials-mild-cognitive-impairment.mjs
import fs from 'node:fs';
import { GUIDES, progress, itemKey } from '../../src/lib/sci/reporting-checklist.ts';
import { tP } from '../../src/lib/sci/hyptest.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/consort-audit-nutrition-trials-mild-cognitive-impairment.md', import.meta.url);

// ---------------------------------------------------------------------------------------------------
// Inputs, all from Xu L, Tan K, Zhou B, Tang X, Yu J (2026), Front. Nutr. 13:1785846 (CC BY), Results 3.2,
// Table 1 and Table 2. 75 trials. The mapping of the paper's words to CONSORT 2010 item numbers is OURS.
const N = 75;
const ITEMS = [
  ['3a', 0.107, 'trial design and implementation detail'],
  ['3b', 0.080, 'changes to methods after the trial started'],
  ['4a', 0.947, 'eligibility criteria'],
  ['4b', 0.840, 'setting and location'],
  ['6b', 0.000, 'changes to outcomes after the trial started'],
  ['7b', 0.000, 'interim analyses and stopping rules'],
  ['8a', 0.667, 'random sequence generation'],
  ['9', 0.333, 'allocation concealment'],
  ['11a', 0.453, 'blinding'],
  ['13a', 0.947, 'participant flow'],
  ['13b', 0.827, 'losses and exclusions'],
  ['14b', 0.067, 'why the trial ended or stopped'],
  ['15', 0.960, 'baseline table'],
  ['16', 0.200, 'numbers analysed (analysis sets)'],
  ['17a', 0.240, 'effect estimate with its precision'],
  ['17b', 0.000, 'absolute as well as relative effects'],
  ['20', 0.867, 'limitations'],
  ['25', 0.867, 'funding'],
];
// Three nutrition-extension items with no CONSORT 2010 number.
const NUT = [['active constituent discussed', 0.147], ['adherence, acceptability or tolerance', 0.427], ['statistical vs clinical significance', 0.133]];

// Table 2: label, n1, mean1, sd1, n2, mean2, sd2, printed P (null = printed as "<0.001"), short tick label.
const ROWS = [
  ['Sample size', 36, 18.8, 4.8, 39, 21.8, 5.2, 0.013, 'Size'],
  ['Study duration', 32, 19.5, 5.1, 43, 21.0, 5.3, 0.235, 'Dur'],
  ['Publication year', 37, 18.3, 5.0, 38, 22.4, 4.7, null, 'Year'],
  ['Journal type', 27, 19.5, 5.1, 48, 20.8, 5.3, 0.317, 'Jnl'],
  ['Registration', 47, 22.4, 4.6, 28, 17.0, 4.5, null, 'Reg'],
  ['Protocol', 6, 28.9, 2.4, 69, 19.6, 4.7, null, 'Prot'],
  ['CONSORT endorsed', 46, 21.4, 4.8, 29, 18.8, 5.5, 0.035, 'End'],
  ['Funding', 65, 21.1, 5.0, 10, 15.7, 4.5, 0.002, 'Fund'],
  ['Conflict of interest', 65, 21.0, 4.8, 10, 16.4, 6.1, 0.009, 'COI'],
];
const MEAN = 20.4, SD = 5.2;

// ---------------------------------------------------------------------------------------------------
// 1. The checklist, through the tool's own counter.
const G = GUIDES.find((g) => g.id === 'consort');
const rate = new Map(ITEMS.map(([n, r]) => [n, r]));
const METHODS = new Set(['Methods: design and people', 'Methods: interventions and outcomes', 'Methods: sample size and randomisation', 'Methods: statistics']);
// Build a tool state at threshold th: an item the audit quotes counts as Reported when at least a share th of the
// 75 trials reported it; an item the audit does not quote is marked N/A, so progress() leaves it out of the total.
function at(th, keep) {
  const st = {};
  for (const it of G.items) {
    const r = rate.get(it.n);
    const inSet = r !== undefined && (!keep || keep(it));
    st[itemKey(G, it)] = inSet ? { done: r >= th - 1e-9, na: false, loc: '' } : { done: false, na: true, loc: '' };
  }
  return progress(G, st);
}
const TH = Array.from({ length: 51 }, (_, i) => i / 50);
const curves = [
  { name: 'All 18 items', keep: null },
  { name: 'Methods items', keep: (it) => METHODS.has(it.sec) },
  { name: 'Results items', keep: (it) => it.sec === 'Results' },
].map((c) => {
  const pts = TH.map((th) => at(th, c.keep));
  // staircase: hold each value forward to the next threshold (chart() draws plain lines)
  const x = [], y = [];
  pts.forEach((p, i) => { x.push(TH[i] * 100); y.push(p.pct); if (i < pts.length - 1) { x.push(TH[i + 1] * 100); y.push(p.pct); } });
  return { ...c, total: pts[0].total, na: pts[0].na, x, y, half: at(0.5, c.keep) };
});

const fig1 = chart({
  title: 'CONSORT items the audit quotes, by how often they were reported',
  xLabel: 'Share of the 75 trials that reported the item (%)', yLabel: 'Items reported at least that often (%)',
  series: curves.map((c) => ({ name: c.name, kind: 'line', x: c.x, y: c.y })),
  xDomain: [0, 100], yDomain: [0, 100], xTicks: [0, 20, 40, 60, 80, 100], yTicks: [0, 25, 50, 75, 100],
  vlines: [{ x: 50, text: 'half the trials' }],
  desc: 'A staircase for each group of CONSORT items: the share of items that at least x per cent of the 75 trials reported. Half the Methods items were reported by fewer than half the trials.',
  height: 280,
});

// ---------------------------------------------------------------------------------------------------
// 2. Nine pooling checks: does each split re-pool to the printed overall mean and SD?
const pooled = ROWS.map(([name, n1, m1, s1, n2, m2, s2, p, tick]) => {
  const n = n1 + n2, mean = (n1 * m1 + n2 * m2) / n;
  const ss = (n1 - 1) * s1 * s1 + (n2 - 1) * s2 * s2 + n1 * (m1 - mean) ** 2 + n2 * (m2 - mean) ** 2;
  return { name, tick, n, mean, sd: Math.sqrt(ss / (n - 1)) };
});
const idx = pooled.map((_, i) => i + 1);
const fig2 = chart({
  title: 'Every split re-pools to the printed overall score',
  xLabel: 'Table 2 row', yLabel: 'Pooled value minus printed value',
  series: [
    { name: 'Mean minus 20.4', kind: 'dots', x: idx, y: pooled.map((p) => +(p.mean - MEAN).toFixed(4)), size: 3.4 },
    { name: 'SD minus 5.2', kind: 'dots', x: idx, y: pooled.map((p) => +(p.sd - SD).toFixed(4)), size: 3.4 },
  ],
  xDomain: [0.5, 9.5], yDomain: [-0.14, 0.14], xTicks: idx, yTicks: [-0.1, -0.05, 0, 0.05, 0.1],
  xFmt: (t) => pooled[t - 1]?.tick ?? '',
  hlines: [{ y: 0.1, text: 'rounding budget' }, { y: -0.1, text: '' }, { y: 0, text: '' }],
  desc: 'For each of the nine subgroup splits, the mean and standard deviation recomputed from the two group cells, minus the paper printed overall values. Every point is inside the 0.10 rounding budget, and the largest miss is 0.068.',
  height: 290,
});

// ---------------------------------------------------------------------------------------------------
// 3. Which two-sample t test produced the printed P values?
const student = (n1, m1, s1, n2, m2, s2) => {
  const sp2 = ((n1 - 1) * s1 * s1 + (n2 - 1) * s2 * s2) / (n1 + n2 - 2);
  const t = (m2 - m1) / Math.sqrt(sp2 * (1 / n1 + 1 / n2));
  return { t, df: n1 + n2 - 2, p: tP(t, n1 + n2 - 2, 'two-sided') };
};
const welch = (n1, m1, s1, n2, m2, s2) => {
  const a = s1 * s1 / n1, b = s2 * s2 / n2, t = (m2 - m1) / Math.sqrt(a + b);
  const df = (a + b) ** 2 / (a * a / (n1 - 1) + b * b / (n2 - 1));
  return { t, df, p: tP(t, df, 'two-sided') };
};
// Rounding budget: the means and SDs are printed to one decimal, so each may be off by up to half a unit in
// the last place. Take the widest P over the sixteen corners of that box.
function budget(f, [, n1, m1, s1, n2, m2, s2]) {
  let lo = 1, hi = 0;
  for (const a of [-0.05, 0.05]) for (const b of [-0.05, 0.05]) for (const c of [-0.05, 0.05]) for (const d of [-0.05, 0.05]) {
    const p = f(n1, m1 + a, s1 + c, n2, m2 + b, s2 + d).p; lo = Math.min(lo, p); hi = Math.max(hi, p);
  }
  return { lo, hi };
}
const tests = ROWS.map((r) => ({
  name: r[0], tick: r[8], printed: r[7],
  s: student(r[1], r[2], r[3], r[4], r[5], r[6]), w: welch(r[1], r[2], r[3], r[4], r[5], r[6]),
  sb: budget(student, r), wb: budget(welch, r),
}));
const lg = (p) => (p && p > 0 ? +Math.log10(p).toFixed(4) : NaN);
const fig3 = chart({
  title: 'Only the equal-variance t test reproduces the printed P values',
  xLabel: 'Table 2 row', yLabel: 'P value',
  series: [
    { name: 'Printed P', kind: 'dots', x: idx, y: tests.map((t) => lg(t.printed)), size: 4.4, colour: 'var(--ink)' },
    { name: 'Equal-variance t', kind: 'dots', x: idx, y: tests.map((t) => lg(t.s.p)), size: 3 },
    { name: 'Welch t', kind: 'dots', x: idx, y: tests.map((t) => lg(t.w.p)), size: 3 },
  ],
  xDomain: [0.5, 9.5], yDomain: [-4.2, -0.3], xTicks: idx, yTicks: [-4, -3, -2, -1.5, -1, -0.5],
  xFmt: (t) => tests[t - 1]?.tick ?? '', yFmt: (v) => String(+(10 ** v).toPrecision(2)),
  hlines: [{ y: Math.log10(0.05), text: 'P = 0.05' }],
  desc: 'The nine Table 2 P values on a logarithmic scale, with the P values recomputed from the printed cells by the equal-variance two-sample t test and by the Welch test. The equal-variance values sit on the printed ones; Welch misses the conflict-of-interest and funding rows.',
  height: 290,
});

// ---------------------------------------------------------------------------------------------------
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'coverage', figure(fig1, 'Figure 1. The 18 CONSORT 2010 items whose adherence the paper quotes, run through the Reporting checklist tool’s own counter. At each threshold an item counts as reported when at least that share of the 75 trials reported it; the other 19 items are marked N/A, so they leave the total. Our mapping of the paper’s wording to item numbers.'));
md = inject(md, 'pooling', figure(fig2, 'Figure 2. Nine independent re-pools of the same 75 trials. Each Table 2 split is collapsed back to one mean and one standard deviation and compared with the printed 20.4 and 5.2. All eighteen points lie inside the 0.10 rounding budget.'));
md = inject(md, 'tests', figure(fig3, 'Figure 3. The printed P values against the two candidate tests, recomputed from the same cells. The equal-variance t matches all nine; the Welch test misses the conflict-of-interest row by a factor of five (0.044 against 0.009).'));
fs.writeFileSync(ART, md);

// ---------------------------------------------------------------------------------------------------
console.log('sizes (bytes):', fig1.length, fig2.length, fig3.length);
for (const c of curves) console.log(c.name, 'items', c.total, 'N/A', c.na, 'reported by at least half:', c.half.done, '=', c.half.pct + '%');
const s18 = ITEMS.reduce((a, b) => a + b[1], 0), sN = NUT.reduce((a, b) => a + b[1], 0);
console.log('sum of quoted item rates: 18 CONSORT =', s18.toFixed(3), '+ 3 nutrition =', sN.toFixed(3), '=', (s18 + sN).toFixed(3));
console.log('remaining 16 items must supply', (MEAN - s18 - sN).toFixed(3), '-> at least', ((MEAN - s18 - sN) / 16).toFixed(3), 'each on average');
console.log('ceiling if the 21 quoted items got no half marks and all 16 others scored 1:', (s18 + sN + 16).toFixed(2));
for (const p of pooled) console.log(p.name.padEnd(22), 'n', p.n, 'pooled mean', p.mean.toFixed(4), 'pooled SD', p.sd.toFixed(4));
for (const t of tests) console.log(t.name.padEnd(22), 'printed', String(t.printed ?? '<0.001').padStart(7), '| student t', t.s.t.toFixed(3), 'df', t.s.df, 'P', t.s.p.toFixed(4), `[${t.sb.lo.toFixed(4)}, ${t.sb.hi.toFixed(4)}]`, '| welch P', t.w.p.toFixed(4), `[${t.wb.lo.toFixed(4)}, ${t.wb.hi.toFixed(4)}]`, 'df', t.w.df.toFixed(1));
// Protocol cell: 7 in Table 1 and the text, 6 in Table 2.
for (const n1 of [6, 7]) {
  const n2 = N - n1, m1 = 28.9, s1 = 2.4, m2 = 19.6, s2 = 4.7, mean = (n1 * m1 + n2 * m2) / N;
  const ss = (n1 - 1) * s1 * s1 + (n2 - 1) * s2 * s2 + n1 * (m1 - mean) ** 2 + n2 * (m2 - mean) ** 2;
  console.log(`protocol yes n=${n1}: pooled mean ${mean.toFixed(4)}, pooled SD ${Math.sqrt(ss / (N - 1)).toFixed(4)}`);
}
console.log('COI percent printed 22.7; 23/75 =', ((23 / 75) * 100).toFixed(2), '; industry funding 17/75 =', ((17 / 75) * 100).toFixed(2));
