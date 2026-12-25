// Figure for src/blog/guides/cts5-calculator.md: CTS5 years 5-10 risk against size for each grade (age 61, 2 nodes),
// from cts5() in src/lib/sci/breast.ts. Run: node scripts/blog-figures/cts5-calculator-guide.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { cts5 } from '../../src/lib/sci/breast.ts';

const ART = new URL('../../src/blog/guides/cts5-calculator.md', import.meta.url);
const sizes = Array.from({ length: 60 }, (_, i) => i + 1);
const svg = chart({
  title: 'CTS5 risk by tumour size and grade (age 61, 2 nodes)', xLabel: 'Tumour size (mm)', yLabel: 'Distant recurrence, years 5-10 (%)',
  series: [3, 2, 1].map((g, i) => ({ name: `Grade ${g}`, kind: 'line', x: sizes, y: sizes.map((s) => +(cts5(61, s, g, 2).risk * 100).toFixed(3)), dash: i === 1 ? '5 4' : i === 2 ? '2 3' : undefined })),
  xDomain: [0, 60], yDomain: [0, 30], hlines: [{ y: 5, text: '5 %' }, { y: 10, text: '10 %' }], vlines: [{ x: 30, text: '30 mm cap' }],
  desc: 'Risk rises with size and grade and stays flat above 30 mm; for grade 2 it passes 10 per cent at about 16 mm.', height: 290,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'size', figure(svg, 'CTS5 risk of distant recurrence in years 5 to 10 for a made-up 61-year-old with 2 positive nodes, by size and grade, from the tool\'s own code. The 5 % and 10 % lines are the low/intermediate/high cut-offs.'));
fs.writeFileSync(ART, md);
const g2 = sizes.find((s) => cts5(61, s, 2, 2).risk > 0.1);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB', 'grade 2 passes 10 % at', g2, 'max', (cts5(61, 30, 3, 2).risk * 100).toFixed(1));
