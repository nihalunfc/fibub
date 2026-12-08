// Figures for src/blog/discoveries/bibliometric-summary-growth-rate-base-year.md, made with the maths of the
// Data check notebook (src/lib/sci/data-check-notebook.ts: readTable, run and the filter / new column / group steps,
// plus sha256 and toMarkdown for the reproducible log).
// Run: node scripts/blog-figures/bibliometric-summary-growth-rate-base-year.mjs
import fs from 'node:fs';
import { readTable, run, sha256, toMarkdown, stepsJson } from '../../src/lib/sci/data-check-notebook.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/bibliometric-summary-growth-rate-base-year.md', import.meta.url);

// ---------------------------------------------------------------------------
// Notebook 1: the screening funnel. The four record counts are the paper's own
// (Prakoso et al. 2026, E3S Web of Conf. 696: 01010, CC BY 4.0). The "before"
// column is OUR scaffold: it is the previous row's count, so the notebook can
// take a difference row by row.
// ---------------------------------------------------------------------------
const FUNNEL = `stage,before,records
Retrieved from Scopus,531,531
Published 2004 to 2024,531,473
Articles in English,473,210
Kept after screening titles and abstracts,210,145`;
const F_STEPS = [
  { type: 'newcol', name: 'removed', formula: 'before - records' },
  { type: 'newcol', name: 'dropped_pct', formula: 'round(1000*(before - records)/before)/10' },
  { type: 'newcol', name: 'share_of_531', formula: 'round(1000*records/531)/10' },
  { type: 'filter', column: 'records', op: '>=', value: '145' },
];
const F_IN = readTable(FUNNEL);
const F = run(F_IN, F_STEPS);

// ---------------------------------------------------------------------------
// Notebook 2: the total citations the paper never prints. It gives 145 documents
// and 17.86 citations per document. Every whole number of citations is a candidate
// row; the notebook keeps the ones that round to 17.86.
// ---------------------------------------------------------------------------
const CITES = ['total_citations'].concat(Array.from({ length: 41 }, (_, i) => String(2570 + i))).join('\n');
const C_STEPS = [
  { type: 'newcol', name: 'per_document', formula: 'round(100*total_citations/145)/100' },
  { type: 'filter', column: 'per_document', op: '=', value: '17.86' },
];
const C_IN = readTable(CITES);
const C = run(C_IN, C_STEPS);

// ---------------------------------------------------------------------------
// Notebook 3: which series could give an annual growth rate of 15.31 %? One row
// for every first year from 2004 to 2023 and every first-year count from 1 to 6
// (OUR grid), with the paper's own 26 documents in 2024.
// ---------------------------------------------------------------------------
const GRID = ['first_year,first_count'].concat(
  Array.from({ length: 20 }, (_, i) => 2004 + i).flatMap((y) => [1, 2, 3, 4, 5, 6].map((c) => `${y},${c}`)),
).join('\n');
const G_STEPS = [
  { type: 'newcol', name: 'years', formula: '2024 - first_year' },
  { type: 'newcol', name: 'growth_pct', formula: 'round(10000*((26/first_count)^(1/(2024 - first_year)) - 1))/100' },
  { type: 'filter', column: 'growth_pct', op: '=', value: '15.31' },
];
const G_IN = readTable(GRID);
const G = run(G_IN, G_STEPS);

// ---- charts ----
const stages = F_IN.rows.map((r) => r[0]);
const kept = F_IN.rows.map((r) => Number(r[2]));
const fig1 = chart({
  title: 'From 531 records to 145 documents',
  xLabel: 'Screening stage', yLabel: 'Records still in',
  desc: 'The four stages of the search: 531 records retrieved, 473 inside the year range, 210 after keeping only English articles, 145 after reading titles and abstracts.',
  xDomain: [0.5, stages.length + 0.5], yDomain: [0, 560],
  xTicks: stages.map((_, i) => i + 1), xFmt: (t) => ['Retrieved', 'In range', 'Articles, EN', 'Kept'][t - 1] ?? '',
  series: [
    { name: 'Records still in', x: stages.map((_, i) => i + 1), y: kept, kind: 'step' },
    { name: 'Removed at this stage', x: stages.map((_, i) => i + 1), y: F_IN.rows.map((r) => Number(r[1]) - Number(r[2])), kind: 'dots', size: 4 },
  ],
  hlines: [{ y: 145, text: '145 kept' }],
});

const YEARS = Array.from({ length: 20 }, (_, i) => 2004 + i);
const rateAt = (y, c) => 100 * ((26 / c) ** (1 / (2024 - y)) - 1);
const fig2 = chart({
  title: 'What first year and first count give a 15.31 % growth rate?',
  xLabel: 'First year of the series', yLabel: 'Annual growth rate to 26 documents in 2024 (%)',
  desc: 'The compound annual growth rate from a first year with 1, 2 or 3 documents up to the 26 documents of 2024. Only a series starting in 2006 with 2 documents gives the published 15.31 per cent.',
  xDomain: [2004, 2020], yDomain: [0, 40],
  series: [1, 2, 3].map((c, i) => ({ name: `${c} document${c > 1 ? 's' : ''} in the first year`, x: YEARS.filter((y) => y <= 2020), y: YEARS.filter((y) => y <= 2020).map((y) => rateAt(y, c)), kind: 'line', colour: ['var(--muted)', 'var(--c-blog)', 'var(--c-tools)'][i] })),
  hlines: [{ y: 15.31, text: 'the paper’s 15.31 %' }],
  vlines: [{ x: 2006, text: '2006' }],
});

const cands = C_IN.rows.map((r) => Number(r[0]));
const fig3 = chart({
  title: 'Recovering the total citations from 17.86 per document',
  xLabel: 'Total citations (whole numbers)', yLabel: 'Citations per document',
  desc: 'Citations per document for every whole number of total citations near the published 17.86. Only 2589 and 2590 round to 17.86, so the unprinted total is one of those two.',
  xDomain: [2570, 2610], yDomain: [17.72, 18.0],
  series: [{ name: 'Candidate total', x: cands, y: cands.map((t) => t / 145), kind: 'dots', size: 3 }],
  hlines: [{ y: 17.855, text: '17.855 to 17.865 rounds to 17.86' }, { y: 17.865 }],
  vlines: [{ x: 2589, text: '2589' }, { x: 2590 }],
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'funnel', figure(fig1, 'Figure 1. The paper’s own four screening counts, run through the notebook with a removed column and a share-of-531 column added. Every step removes records and none adds any, which is the first thing to check in a review flow.'));
md = inject(md, 'growth', figure(fig2, 'Figure 2. Compound annual growth from a first year with 1, 2 or 3 documents to the 26 documents the paper reports for 2024. The published 15.31 per cent is met at exactly one point on this grid: two documents in 2006.'));
md = inject(md, 'cites', figure(fig3, 'Figure 3. Candidate whole-number citation totals against citations per document. The notebook’s filter keeps the two that round to the published 17.86.'));
fs.writeFileSync(ART, md);

// ---- the numbers quoted in the article ----
const show = (name, inTable, steps, res) => {
  console.log(`\n== ${name}`);
  res.outs.forEach((o, i) => console.log('  step', i + 1, o.error ? 'ERROR ' + o.error : o.text));
  console.log('  final head', res.final.head.join('|'));
  res.final.rows.forEach((r) => console.log('   ', r.join(' | ')));
};
show('funnel', F_IN, F_STEPS, F);
show('citations', C_IN, C_STEPS, C);
show('growth grid', G_IN, G_STEPS, G);
const h1 = await sha256(FUNNEL), h2 = await sha256(GRID);
console.log('\nsha256 of the funnel table', h1);
console.log('sha256 of the growth grid', h2);
console.log('markdown log length', toMarkdown('Funnel', F_IN, h1, F_STEPS, F.outs, '2026-12-08').length);
console.log('steps JSON length', stepsJson('Funnel', F_STEPS).length);
console.log('\nages: candidates', [839, 840].map((s) => `${s} -> ${(s / 145).toFixed(4)} -> mean year ${(2025 - s / 145).toFixed(3)}`).join('; '));
console.log('per document: sources', (145 / 99).toFixed(4), 'author keywords', (1136 / 145).toFixed(3), 'Keywords Plus', (754 / 145).toFixed(3), 'references', (1208 / 145).toFixed(3));
console.log('top three countries sum', 101 + 65 + 44, 'documents', 145);
