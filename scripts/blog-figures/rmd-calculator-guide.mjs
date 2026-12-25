// Figure for src/blog/guides/rmd-calculator.md, made with the tool's own maths (src/lib/money/rmd-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/rmd-calculator-guide.mjs
import fs from 'node:fs';
import { rmd } from '../../src/lib/money/rmd-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/rmd-calculator.md', import.meta.url);
const a = rmd({ birthYear: 1957, year: 2030, balance: 820000, ret: 5, until: 90 });
const b = rmd({ birthYear: 1957, year: 2030, balance: 820000, ret: 0, until: 90 });
console.log(a.amount.toFixed(2), a.rows[0].end.toFixed(2), a.rows[1].rmd.toFixed(2));
const fig = chart({ title: 'RMD each year, born 1957, $820,000 at 73', xLabel: 'Age in the year', yLabel: 'RMD ($)',
  series: [{ name: '5% growth', kind: 'line', x: a.rows.map((r) => r.age), y: a.rows.map((r) => r.rmd) }, { name: '0% growth', kind: 'line', x: b.rows.map((r) => r.age), y: b.rows.map((r) => r.rmd), dash: '5 4' }],
  xDomain: [73, 90], yDomain: [0, 60000], xTicks: [73, 76, 79, 82, 85, 88], yFmt: (t) => '$' + t / 1000 + 'k', height: 280, desc: 'RMD by age from 73 to 90 for a balance of $820,000 at 73: $30,943 at age 73, rising with 5% growth and falling later without growth.' });
const caption = 'The RMD for each age from 73 to 90 with an $820,000 balance at 73, from rmd() in the RMD calculator, with 5% and 0% yearly growth. The divisor comes from the Uniform Lifetime Table; check the official source.';
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'rmdage', figure(fig, caption));
fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
