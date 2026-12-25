// Figure for src/blog/guides/chemo-blood-counts.md: the tool's own example blood tests (Load an example) with the
// CTCAE v5 neutrophil grade lines, graded by gradeAnc() in src/lib/health/chemo.ts.
// Run: node scripts/blog-figures/chemo-blood-counts-guide.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { gradeAnc } from '../../src/lib/health/chemo.ts';

const ART = new URL('../../src/blog/guides/chemo-blood-counts.md', import.meta.url);
// The example rows from src/tools/chemo-blood-counts/Tool.astro (made up), cycles starting 2027-01-05 and 2027-01-26.
const rows = [['2027-01-04', 3.8], ['2027-01-15', 0.4], ['2027-01-25', 2.6], ['2027-02-05', 0.9], ['2027-02-15', 2.9]];
const day = (iso) => (Date.parse(iso) - Date.parse('2027-01-05')) / 864e5 + 1;
const x = rows.map(([d]) => day(d)), y = rows.map(([, a]) => a);
const svg = chart({
  title: 'Neutrophils over two 21-day cycles', xLabel: 'Day of treatment (cycle 1 starts on day 1)', yLabel: 'Neutrophils (x10^9/L)',
  series: [{ name: 'Neutrophils (ANC)', kind: 'line', x, y }, { name: 'Test results', kind: 'dots', x, y }],
  xDomain: [-2, 44], yDomain: [0, 4.5],
  hlines: [{ y: 2.0, text: 'grade 1 below 2.0' }, { y: 1.5, text: 'grade 2' }, { y: 1.0, text: 'grade 3' }, { y: 0.5, text: 'grade 4' }],
  vlines: [{ x: 1, text: 'cycle 1' }, { x: 22, text: 'cycle 2' }],
  desc: 'Neutrophils dip to 0.4 (grade 4) about ten days after cycle 1 and to 0.9 (grade 3) after cycle 2, recovering before each next cycle.', height: 290,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'anc', figure(svg, `The tool's made-up example: five blood tests over two cycles. Grades from the tool's CTCAE v5 code, with a lower limit of normal of 2.0: ${rows.map(([d, a]) => `${a} is grade ${gradeAnc(a)}`).join(', ')}. Not medical advice.`));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB', x.join(' '));
