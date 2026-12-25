// Charts for src/blog/discoveries/social-studies-review-prisma-counts-close-databases-differ.md
// Maths: src/lib/sci/prisma-flow-diagram.ts (compute) — the PRISMA diagram tool — plus
// src/lib/sci/crosstab.ts (fisherExact) for the two-database comparisons.
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { compute, emptyModel, layout } from '../../src/lib/sci/prisma-flow-diagram.ts';
import { fisherExact } from '../../src/lib/sci/crosstab.ts';

const ART = new URL('../../src/blog/discoveries/social-studies-review-prisma-counts-close-databases-differ.md', import.meta.url);

// --- the paper's own counts, from its Methods text
const base = { ...emptyModel(), variant: 'db', registers: [], otherSources: [], duplicates: null, automation: null, otherRemoved: null, notRetrieved: null };
const whole = compute({
  ...base,
  databases: [{ name: 'Scopus', n: 93 }, { name: 'Google Scholar (first 100 by relevance)', n: 100 }],
  screenExcluded: 160,
  reasons: [{ name: 'Not aligned with the research variables', n: 14 }, { name: 'Elementary-school population', n: 2 }],
  studies: 17,
});
const streams = [
  { name: 'Scopus', id: 93, tx: 73, ft: 14, inc: 6, reason: 'Population not junior high school' },
  { name: 'Google Scholar', id: 100, tx: 87, ft: 2, inc: 11, reason: 'Outside the theoretical scope' },
].map((s) => {
  const c = compute({ ...base, databases: [{ name: s.name, n: s.id }], screenExcluded: s.tx, reasons: [{ name: s.reason, n: s.ft }], studies: s.inc });
  return { ...s, c };
});
const L = layout({ ...base, databases: [{ name: 'Scopus', n: 93 }, { name: 'Google Scholar', n: 100 }], screenExcluded: 160, reasons: [{ name: 'a', n: 14 }, { name: 'b', n: 2 }], studies: 17 }, whole);

// --- the two streams judged against each other
const tests = {
  titleAbstract: fisherExact([[73, 20], [87, 13]]),
  fullText: fisherExact([[14, 6], [2, 11]]),
  overall: fisherExact([[6, 87], [11, 89]]),
};
// chance that two reason labels land perfectly on the two databases if assigned record by record
const lg = (n) => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log10(i); return s; };
const log10Ways = lg(160) - lg(73) - lg(87);

const STAGES = ['Identified', 'Screened', 'Full texts assessed', 'Included'];
const counts = (s) => [s.c.identified, s.c.screened, s.c.sought, s.c.includedReports];
const fig1 = chart({
  title: 'Every stage of the two searches closes exactly',
  xLabel: 'Screening stage', yLabel: 'Records or reports',
  series: [
    ...streams.map((s) => ({ name: s.name, kind: 'step', x: [0, 1, 2, 3], y: counts(s) })),
    { name: 'Both searches', kind: 'step', x: [0, 1, 2, 3], y: [whole.identified, whole.screened, whole.sought, whole.includedReports], colour: 'var(--ink)', dash: '5 3' },
  ],
  xDomain: [0, 3], yDomain: [0, 200],
  xTicks: [0, 1, 2, 3], xFmt: (t) => STAGES[t] ?? '',
  desc: `Counts at each stage. Scopus runs 93, 93, 20, 6; Google Scholar 100, 100, 13, 11; the two together 193, 193, 33, 17. No records are removed as duplicates, so the identified and screened counts are the same.`,
  height: 290,
});

const rates = (s) => { const c = counts(s); return [1, c[1] / c[0], c[2] / c[1], c[3] / c[2]].map((v) => +(100 * v).toFixed(2)); };
const fig2 = chart({
  title: 'The full-text stage treats the two databases very differently',
  xLabel: 'Screening stage', yLabel: 'Records kept from the previous stage (%)',
  series: streams.map((s) => ({ name: s.name, kind: 'line', x: [0, 1, 2, 3], y: rates(s) })),
  xDomain: [0, 3], yDomain: [0, 105],
  xTicks: [0, 1, 2, 3], xFmt: (t) => STAGES[t] ?? '',
  desc: `The share kept at each stage. Title and abstract screening keeps 21.5 % of the Scopus records and 13.0 % of the Google Scholar ones. The full-text stage then keeps 30.0 % of the Scopus reports and 84.6 % of the Scholar ones, an odds ratio of ${tests.fullText.oddsRatio.toFixed(1)} with a Fisher exact p of ${tests.fullText.p.toFixed(4)}.`,
  height: 290,
});

const dup = Array.from({ length: 94 }, (_, d) => d);
const fig3 = chart({
  title: 'What an unreported duplicate stage would do to the yield',
  xLabel: 'Records the two searches share (never reported)', yLabel: 'Share of unique records included (%)',
  series: [
    { name: 'yield', kind: 'line', x: dup, y: dup.map((d) => +(100 * 17 / (193 - d)).toFixed(3)) },
  ],
  xDomain: [0, 93], yDomain: [8, 18],
  hlines: [{ y: 100 * 17 / 193, text: 'as published, 8.81 %' }],
  vlines: [{ x: 20, text: '', left: true }, { x: 50, text: '' }],
  desc: `17 included reports as a share of the unique records identified, against the number of records the Scopus and Google Scholar searches share. At no duplicates the yield is 8.81 %; at 20 shared records 9.83 %; at 50, 11.89 %.`,
  height: 280,
});

console.log(JSON.stringify({
  whole: { identified: whole.identified, removed: whole.removed, screened: whole.screened, sought: whole.sought, assessed: whole.assessed, reasonsTotal: whole.reasonsTotal, includedReports: whole.includedReports, warnings: whole.warnings },
  streams: streams.map((s) => ({ name: s.name, counts: counts(s), rates: rates(s), warnings: s.c.warnings.length })),
  sumOfStreams: streams.reduce((a, s) => a + s.c.includedReports, 0),
  tests: Object.fromEntries(Object.entries(tests).map(([k, v]) => [k, { p: +v.p.toFixed(5), oddsRatio: +v.oddsRatio.toFixed(3) }])),
  log10Ways: +log10Ways.toFixed(2),
  diagramBoxes: L.shapes.filter((s) => s.k === 'rect').length,
  yields: { d0: +(100 * 17 / 193).toFixed(3), d20: +(100 * 17 / 173).toFixed(3), d50: +(100 * 17 / 143).toFixed(3) },
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'flow', figure(fig1, 'Figure 1. The review’s two search streams and their total at each stage, as the PRISMA diagram tool computes them from the counts printed in the paper. Every subtraction closes, and the first two stages are identical because no duplicates were removed.'));
  md = inject(md, 'rates', figure(fig2, 'Figure 2. The same flow as retention rates. The streams agree closely at title and abstract screening, then split apart at the full-text stage: 30 % of Scopus reports survive against 85 % of Google Scholar ones.'));
  md = inject(md, 'duplicates', figure(fig3, 'Figure 3. The review reports no duplicate removal. If the two searches shared records, the 193 identified would overstate the unique pool and the review’s yield would rise along this curve.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
