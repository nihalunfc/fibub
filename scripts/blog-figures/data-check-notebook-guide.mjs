// Figure for src/blog/guides/data-check-notebook.md, made with the Data check notebook's own code
// (src/lib/sci/data-check-notebook.ts: run, describe, toMarkdown, sha256; table reader src/lib/sci/dataset.ts: readTable).
// Run: node scripts/blog-figures/data-check-notebook-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { run, describe, sha256 } from '../../src/lib/sci/data-check-notebook.ts';
import { readTable } from '../../src/lib/sci/dataset.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/data-check-notebook.md', import.meta.url);
// Our own made-up class experiment: bean seedlings grown in three light levels, heights in cm on day 14 and day 21.
export const DATA = `plant,light,day14_cm,day21_cm
P1,full,6.2,11.0
P2,full,5.8,10.4
P3,full,6.5,11.9
P4,half,7.1,10.9
P5,half,6.8,10.2
P6,half,7.4,NA
P7,dark,9.0,11.1
P8,dark,8.6,10.3
P9,dark,9.3,11.6
P10,dark,8.1,9.5`;
const steps = [
  { type: 'filter', column: 'day21_cm', op: 'notempty', value: '' },
  { type: 'newcol', name: 'growth_cm', formula: 'day21_cm - day14_cm' },
  { type: 'group', by: 'light', aggs: [{ fn: 'count', column: '' }, { fn: 'mean', column: 'growth_cm' }, { fn: 'min', column: 'growth_cm' }, { fn: 'max', column: 'growth_cm' }] },
];
const input = readTable(DATA);
const { outs, final } = run(input, steps);
outs.forEach((o, i) => console.log(`Step ${i + 1}: ${describe(steps[i])} -> ${o.text}`));
console.log(final.head, final.rows, 'fingerprint', await sha256(DATA));
const grown = run(input, steps.slice(0, 2)).final;
console.log(grown.rows.map((r) => r.join(',')).join('\n'));

// Figure: each plant's growth (step 2), and the group means from step 3.
const groups = ['full', 'half', 'dark'], gi = (l) => groups.indexOf(l) + 1;
const gIdx = grown.head.indexOf('growth_cm'), lIdx = grown.head.indexOf('light');
const fig = chart({
  title: 'Growth from day 14 to day 21 by light level', xLabel: 'Light', yLabel: 'Growth (cm)',
  series: [
    { name: 'Each plant (step 2)', kind: 'dots', size: 3.5, x: grown.rows.map((r) => gi(r[lIdx]) + (Number(r[0].slice(1)) % 3 - 1) * 0.06), y: grown.rows.map((r) => +r[gIdx]) },
    { name: 'Group mean (step 3)', kind: 'dots', size: 6, x: final.rows.map((r) => gi(r[0])), y: final.rows.map((r) => +r[2]) },
  ],
  xDomain: [0.5, 3.5], xTicks: [1, 2, 3], xFmt: (t) => ['full light', 'half light', 'dark'][t - 1], yDomain: [0, 6], height: 250,
  desc: `Mean growth: ${final.rows.map((r) => `${r[0]} ${(+r[2]).toFixed(2)} cm`).join(', ')}. Plants in the dark start taller but grow least in the second week.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'growth', figure(fig, `Figure 1. The made-up seedling data after the notebook's steps: each plant's growth from step 2 and the group means from step 3 (${final.rows.map((r) => `${r[0]} ${(+r[2]).toFixed(2)} cm, n = ${r[1]}`).join('; ')}). P6 is left out because its day 21 height is missing.`));
fs.writeFileSync(ART, md);
console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
