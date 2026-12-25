// Figures for src/blog/discoveries/missing-data-extent-does-not-fix-complete-case-retention.md.
// Maths: src/lib/sci/missing-data.ts (report, makeMissing, littleMcar -- the Missing data tool).
// Run: node scripts/blog-figures/missing-data-extent-does-not-fix-complete-case-retention.mjs
import fs from 'node:fs';
import { report, makeMissing, littleMcar } from '../../src/lib/sci/missing-data.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/missing-data-extent-does-not-fix-complete-case-retention.md', import.meta.url);

// ---------------------------------------------------------------------------------------------------
// Inputs, all printed in Liu Y, Yang M, Liao Y, Hu Z (2026), Front. Endocrinol. 17: 1649881,
// doi:10.3389/fendo.2026.1649881 (CC BY 4.0). 88 included studies.
// label, numerator, printed percentage, the denominator the paper states (null = none stated in that sentence)
const CELLS = [
  ['Quantified the amount', 20, 22.7, 88],
  ['Acknowledged missing data', 23, 26.1, 88],
  ['Did not mention it', 65, 73.9, 88],
  ['Unclear', 3, 3.4, 88],
  ['Gave the exact amount', 20, 87.0, 23],
  ['Gave reasons', 12, 52.2, 23],
  ['Described a method (Results)', 15, 65.2, 23],
  ['Complete-case analysis', 14, 93.3, 15],
  ['Multiple imputation', 1, 6.7, 15],
  ['Sensitivity analysis (Results)', 1, 4.4, 23],
  ['Sensitivity analysis (Discussion)', 1, 1.1, 88],
  ['Described a method (Discussion)', 15, 75.0, 20],
];
const EXTENT = { n: 20, mean: 9.1, min: 1.23, max: 38.1 };

// ---------------------------------------------------------------------------------------------------
// 1. Every printed percentage recovers the denominator it was computed from: d = numerator / percentage.
const denoms = CELLS.map(([name, num, pct, stated]) => {
  const implied = (100 * num) / pct;
  // every integer denominator from 2 to 88 whose rounded percentage matches the printed one
  const fits = [];
  for (let d = num; d <= 88; d++) if (Math.abs(Math.round(((100 * num) / d) * 10) / 10 - pct) < 1e-9) fits.push(d);
  return { name, num, pct, stated, implied, fits, exact: Math.round(((100 * num) / stated) * 10) / 10 };
});
const partitions = [
  ['23 acknowledged + 65 did not mention = 88 included', 23 + 65, 88],
  ['20 quantified + 3 unclear = 23 acknowledged', 20 + 3, 23],
  ['14 complete-case + 1 multiple imputation = 15 with a method', 14 + 1, 15],
  ['20 quantified + 65 not mentioned + 3 unclear = 88', 20 + 65 + 3, 88],
];

// ---------------------------------------------------------------------------------------------------
// 2. The tool's own point: 9.1 % of cells missing fixes nothing about complete-case retention.
//    Build real tables and let report() count the complete rows.
const isMiss = makeMissing([], true);
const ROWS = 1000, FRAC = EXTENT.mean / 100;
/** k columns, ROWS rows, exactly round(FRAC x ROWS x k) blank cells, placed one of two ways. */
function build(k, mode) {
  const head = Array.from({ length: k }, (_, j) => `v${j + 1}`);
  const body = Array.from({ length: ROWS }, () => Array.from({ length: k }, () => '1'));
  let gaps = Math.round(FRAC * ROWS * k);
  if (mode === 'clustered') {
    // fill whole rows: each incomplete row absorbs k gaps, so as few rows as possible are spoiled
    for (let r = 0; gaps > 0 && r < ROWS; r++) for (let j = 0; j < k && gaps > 0; j++, gaps--) body[r][j] = '';
  } else {
    // one gap per row, the column cycling, so every gap spoils a different row for as long as it can
    for (let i = 0; gaps > 0 && i < ROWS * k; i++, gaps--) body[i % ROWS][(Math.floor(i / ROWS) + (i % ROWS)) % k] = '';
  }
  return report(head, body, isMiss);
}
const KS = [2, 3, 4, 5, 6, 8, 10, 11, 12];
const curves = ['clustered', 'spread'].map((mode) => ({
  mode,
  pts: KS.map((k) => { const r = build(k, mode); return { k, pct: (100 * r.complete) / r.rows, patterns: r.patterns.length, cells: r.missingCells, pctCells: (100 * r.missingCells) / r.cells }; }),
}));
const at10 = curves.map((c) => c.pts.find((p) => p.k === 10));
const ten = ['clustered', 'spread'].map((m) => build(10, m));

// Little's test on the two ten-column tables, as numbers with NaN for a gap.
const asNums = (r, mode) => {
  const head = Array.from({ length: 10 }, (_, j) => `v${j + 1}`);
  const body = Array.from({ length: ROWS }, () => Array.from({ length: 10 }, () => '1'));
  // rebuild the same table, then read it as numbers that vary, so the test has something to work with
  let gaps = Math.round(FRAC * ROWS * 10);
  if (mode === 'clustered') { for (let i = 0; gaps > 0 && i < ROWS; i++) for (let j = 0; j < 10 && gaps > 0; j++, gaps--) body[i][j] = ''; }
  else { for (let i = 0; gaps > 0 && i < ROWS * 10; i++, gaps--) body[i % ROWS][(Math.floor(i / ROWS) + (i % ROWS)) % 10] = ''; }
  return body.map((row, i) => row.map((v, j) => (v === '' ? NaN : Math.cos((Math.PI * (j + 1) * (i + 0.5)) / ROWS))));
};
const little = ['clustered', 'spread'].map((m) => littleMcar(asNums(null, m)));

// ---------------------------------------------------------------------------------------------------
// 3. What the mean, minimum and maximum alone say about the 20 studies.
const SUM = EXTENT.n * EXTENT.mean;
const bd = (EXTENT.mean - EXTENT.min) * (EXTENT.max - EXTENT.mean);          // Bhatia-Davis variance ceiling
const pop = (EXTENT.max - EXTENT.min) ** 2 / 4;                               // Popoviciu variance ceiling
const kMax = (t) => Math.min(EXTENT.n, Math.floor((SUM - EXTENT.n * EXTENT.min) / (t - EXTENT.min) + 1e-9));
const THRESH = [10, 12, 15, 18, 20, 25, 30, 35, 38.1];

// ---------------------------------------------------------------------------------------------------
const dIdx = denoms.map((_, i) => i + 1);
const fig1 = chart({
  title: 'Each printed percentage recovers the base it was computed from',
  xLabel: 'Count-and-percentage pair, in the order the paper gives them', yLabel: 'Denominator the percentage implies',
  series: [
    { name: 'Implied', kind: 'dots', x: dIdx, y: denoms.map((d) => +d.implied.toFixed(2)), size: 4.2, colour: 'var(--ink)' },
    { name: 'Stated base', kind: 'dots', x: dIdx, y: denoms.map((d) => d.stated), size: 2.4, colour: 'var(--c-tools)' },
  ],
  xDomain: [0.5, 12.5], yDomain: [0, 100], xTicks: dIdx, yTicks: [0, 15, 20, 23, 88],
  xFmt: (t) => String(t),
  hlines: [{ y: 88, text: 'all 88 studies' }, { y: 23, text: '23 with missing data' }, { y: 15, text: '15 with a method' }],
  desc: 'For each of the twelve count-and-percentage pairs, the denominator obtained by dividing the count by the percentage, against the base the paper states for it. Four different bases are in use: 88, 23, 20 and 15.',
  height: 300,
});

const fig2 = chart({
  title: 'The same 9.1 per cent of cells, from 9 to 91 per cent of rows complete',
  xLabel: 'Number of variables an analysis needs', yLabel: 'Rows a complete-case analysis keeps (%)',
  series: curves.map((c, i) => ({
    name: c.mode === 'clustered' ? 'Gaps in few rows' : 'One gap per row',
    kind: 'line', x: c.pts.map((p) => p.k), y: c.pts.map((p) => +p.pct.toFixed(2)),
    colour: ['var(--ink)', 'var(--c-tools)'][i],
  })),
  xDomain: [2, 12], yDomain: [0, 100], xTicks: [2, 4, 6, 8, 10, 12], yTicks: [0, 25, 50, 75, 100],
  vlines: [{ x: 10, text: '10 variables' }],
  desc: 'Rows kept by a complete-case analysis, counted by the Missing data tool, for tables of 1,000 rows in which exactly 9.1 per cent of the cells are blank. The upper line puts every gap into as few rows as possible; the lower line puts one gap in each row. The amount missing is identical along both.',
  height: 290,
});

const fig3 = chart({
  title: 'How many of the 20 studies could have been badly affected',
  xLabel: 'Missing-data threshold (% of values)', yLabel: 'Studies that could be at or above it',
  series: [{ name: 'Upper bound', kind: 'line', x: THRESH, y: THRESH.map(kMax) }],
  xDomain: [10, 38.1], yDomain: [0, 20], xTicks: [10, 15, 20, 25, 30, 35], yTicks: [0, 4, 8, 12, 16, 20],
  vlines: [{ x: 20, text: '20 %' }],
  desc: 'The largest number of the twenty studies that could sit at or above each threshold, given only the printed mean of 9.1 per cent, minimum of 1.23 and the twenty studies. At the 20 per cent mark the ceiling is eight studies.',
  height: 285,
});

// ---------------------------------------------------------------------------------------------------
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'denoms', figure(fig1, `Figure 1. Twelve count-and-percentage pairs from the review, each divided out to recover its own denominator. Ten land exactly on a base the paper states (88, 23, 20 or 15); the two that do not are the sensitivity-analysis figure, given as ${denoms[9].pct} per cent of 23 in the Results and ${denoms[10].pct} per cent of 88 in the Discussion for the same single study.`));
md = inject(md, 'complete', figure(fig2, `Figure 2. Complete-case retention counted by the Missing data tool's own report() on 1,000-row tables holding exactly 9.1 per cent blank cells. At ten variables it is ${at10[0].pct.toFixed(1)} per cent of rows when the gaps are packed into few rows and ${at10[1].pct.toFixed(1)} per cent when they are spread one to a row — a span of ${(at10[0].pct - at10[1].pct).toFixed(1)} points from one and the same published figure.`));
md = inject(md, 'bound', figure(fig3, `Figure 3. What the printed mean of 9.1 per cent, minimum of 1.23 and count of 20 studies allow. At most ${kMax(20)} of the 20 studies could have lost a fifth or more of their values, and at most ${kMax(30)} could have lost 30 per cent or more.`));
fs.writeFileSync(ART, md);

// ---------------------------------------------------------------------------------------------------
console.log('sizes (bytes):', fig1.length, fig2.length, fig3.length);
console.log('\n--- each printed percentage against its stated base');
for (const d of denoms) console.log('  ', d.name.padEnd(34), `${d.num} (${d.pct} %)`.padStart(13), '| stated base', String(d.stated).padStart(2),
  '-> recomputes to', d.exact.toFixed(1).padStart(5), d.exact === d.pct ? 'MATCH' : 'MISS ',
  '| implied base', d.implied.toFixed(2).padStart(6), '| integer bases that round to it:', d.fits.join(',') || 'none');
console.log('\n--- the partitions that close');
for (const [label, got, want] of partitions) console.log('  ', got === want ? 'OK  ' : 'MISS', label, `(${got} vs ${want})`);
console.log('\n--- the same single study, two ways');
console.log('   1 of 23 =', ((100 * 1) / 23).toFixed(4), '% -> printed 4.4, but it rounds to', (Math.round((100 / 23) * 10) / 10).toFixed(1));
console.log('   1 of 88 =', ((100 * 1) / 88).toFixed(4), '% -> printed 1.1');
console.log('   ratio of the two printed rates:', (4.4 / 1.1).toFixed(2), '| ratio of the two bases:', (88 / 23).toFixed(2));
console.log('   15 of 23 =', ((100 * 15) / 23).toFixed(2), '% (Results)  | 15 of 20 =', ((100 * 15) / 20).toFixed(2), '% (Discussion)');
console.log('\n--- complete-case retention at 9.1 % of cells blank, 1000 rows');
for (const c of curves) { console.log('  ', c.mode); for (const p of c.pts) console.log('      k =', String(p.k).padStart(2), 'blank cells', String(p.cells).padStart(5), `(${p.pctCells.toFixed(2)} %)`, 'complete rows', p.pct.toFixed(1) + ' %', 'patterns', p.patterns); }
for (const [i, r] of ten.entries()) console.log('  ', ['clustered', 'spread'][i], '->', r.missingCells, 'of', r.cells, 'cells missing', `(${((100 * r.missingCells) / r.cells).toFixed(1)} %)`, ';', r.complete, 'of', r.rows, 'rows complete', `(${((100 * r.complete) / r.rows).toFixed(1)} %)`, '; patterns', r.patterns.length);
console.log('   closed form, one gap per row: 1 - 0.091 k ->', KS.map((k) => `${k}:${(100 * Math.max(0, 1 - 0.091 * k)).toFixed(1)}`).join(' '));
console.log('\n--- Little MCAR on the two ten-column tables');
for (const [i, m] of little.entries()) console.log('  ', ['clustered', 'spread'][i], JSON.stringify(m).slice(0, 200));
console.log('\n--- what the mean, min and max allow for the 20 studies');
console.log('   sum of the 20 percentages =', SUM.toFixed(1), '| the other 19 share', (SUM - EXTENT.max).toFixed(2), '-> mean', ((SUM - EXTENT.max) / 19).toFixed(3));
console.log('   Bhatia-Davis: variance <=', bd.toFixed(2), '-> SD <=', Math.sqrt(bd).toFixed(3));
console.log('   Popoviciu:    variance <=', pop.toFixed(2), '-> SD <=', Math.sqrt(pop).toFixed(3));
for (const t of THRESH) console.log('   at or above', String(t).padStart(4), '% : at most', kMax(t), 'of the 20 studies');
