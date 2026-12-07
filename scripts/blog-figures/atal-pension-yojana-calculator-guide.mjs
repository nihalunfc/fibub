// Figure for src/blog/guides/atal-pension-yojana-calculator.md, made with the calculator's own code
// (src/lib/india/apy.ts: apy(), the PFRDA contribution chart).
// Run: node scripts/blog-figures/atal-pension-yojana-calculator-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { apy, PENSIONS, MIN_AGE, MAX_AGE } from '../../src/lib/india/apy.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/atal-pension-yojana-calculator.md', import.meta.url);
const k = apy(30, 3000);
console.log('Kavya', k, 'payback years', (k.totalPaid / k.pensionYearly).toFixed(2));
for (const a of [25, 30, 35, 40]) { const x = apy(a, 3000); console.log(a, x.monthly, x.years, x.totalPaid); }
console.log('35 minus 30', apy(35, 3000).totalPaid - apy(30, 3000).totalPaid);
const ages = Array.from({ length: MAX_AGE - MIN_AGE + 1 }, (_, i) => MIN_AGE + i);
const pick = [1000, 3000, 5000].filter((p) => PENSIONS.includes(p));
const series = pick.map((p, i) => ({ name: `₹${p.toLocaleString('en-IN')} pension`, kind: 'line', x: ages, y: ages.map((a) => apy(a, p).totalPaid / 1000), dash: i === 0 ? '6 4' : i === 2 ? '2 3' : undefined }));
const ends = series.map((s) => [s.y[0], s.y[s.y.length - 1]].map((v) => Math.round(v * 1000)));
console.log('ends', ends);
const svg = chart({
  title: 'Total paid in before 60, by joining age', xLabel: 'Age when joining', yLabel: 'Total paid (₹ thousand)',
  series, xDomain: [18, 40], yDomain: [0, 360], height: 260, vlines: [{ x: 30, text: 'Kavya' }],
  desc: `Joining at 18 versus 40, the total paid in rises from ₹${ends[0][0].toLocaleString('en-IN')} to ₹${ends[0][1].toLocaleString('en-IN')} for a ₹1,000 pension, from ₹${ends[1][0].toLocaleString('en-IN')} to ₹${ends[1][1].toLocaleString('en-IN')} for ₹3,000, and from ₹${ends[2][0].toLocaleString('en-IN')} to ₹${ends[2][1].toLocaleString('en-IN')} for ₹5,000.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'total', figure(svg, 'Monthly contribution times months to age 60, for every joining age from 18 to 40, at three pension levels. Worked out with the calculator\'s apy() function from the PFRDA chart it carries.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
