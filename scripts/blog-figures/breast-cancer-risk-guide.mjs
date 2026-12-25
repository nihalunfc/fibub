// Figure for src/blog/guides/breast-cancer-risk.md: 5-year Gail risk by age for the guide's two made-up women and the
// average woman, from the tool's own code (src/lib/sci/bcrat.ts).
// Run: node scripts/blog-figures/breast-cancer-risk-guide.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { gail } from '../../src/lib/sci/bcrat.ts';

const ART = new URL('../../src/blog/guides/breast-cancer-risk.md', import.meta.url);
const ages = Array.from({ length: 46 }, (_, i) => 35 + i);
const ana = { race: 1, biopsies: 0, hyperplasia: 99, menarche: 12, firstBirth: 27, relatives: 0 };
const beth = { race: 1, biopsies: 1, hyperplasia: 0, menarche: 12, firstBirth: 27, relatives: 1 };
const five = (w) => ages.map((age) => +(gail({ ...w, age }).five * 100).toFixed(3));
const avg = ages.map((age) => +(gail({ ...ana, age }).fiveAvg * 100).toFixed(3));
const svg = chart({
  title: '5-year risk of invasive breast cancer by age', xLabel: 'Age (years)', yLabel: '5-year risk (%)',
  series: [{ name: 'Beth (biopsy, mother)', kind: 'line', x: ages, y: five(beth) }, { name: 'Ana (no biopsy, no relative)', kind: 'line', x: ages, y: five(ana) }, { name: 'Average woman', kind: 'line', x: ages, y: avg, dash: '5 4' }],
  xDomain: [35, 80], yDomain: [0, 4.5], hlines: [{ y: 1.67, text: '1.67 %' }],
  desc: 'Five-year risk rises with age for all three; Beth passes the 1.67 % line at about 40, dips at 50 when her biopsy counts for less, then rises again.', height: 290,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'age', figure(svg, 'Gail 5-year risk for the two made-up women of the worked example and the average white woman, ages 35 to 80, computed with the tool\'s own code. The dashed line is the average; 1.67 % is the US threshold for discussing risk-reducing medicines.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB', 'Beth 45:', five(beth)[10], 'Ana 50:', five(ana)[15]);
