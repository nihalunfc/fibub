// Figures for src/blog/guides/tds-on-salary-calculator.md, made with the TDS on salary calculator's own code
// (src/lib/money/tds-salary.ts: tds, which calls src/lib/money/india-income-tax.ts).
// Run: node scripts/blog-figures/tds-on-salary-calculator-guide.mjs   (rewrites the charts inside the guide)
import fs from 'node:fs';
import { tds } from '../../src/lib/money/tds-salary.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/tds-on-salary-calculator.md', import.meta.url);
const base = { age: 'under60', salary: 0, other: 0, hra: 0, c80: 0, d80: 0, d80parents: 0, parentsSenior: false, home: 0, nps: 0 };
const meera = { ...base, salary: 1440000 }, meeraOld = { ...meera, hra: 180000, c80: 150000, d80: 25000, nps: 50000 };
console.log(JSON.stringify({
  nw: [tds(meera, 'new').yearTax, tds(meera, 'new').monthly, tds(meera, 'new').takeHomeMonthly], old: [tds(meeraOld, 'old').yearTax, tds(meeraOld, 'old').taxable, tds({ ...meeraOld, home: 200000 }, 'old').yearTax],
  catchUp: tds(meera, 'new', 6, 40000).monthly, rebate: [tds({ ...base, salary: 1275000 }, 'new').yearTax, tds({ ...base, salary: 1285000 }, 'new').yearTax],
}));

// Figure: monthly TDS in the new regime by yearly salary, no other income or deductions.
const sal = Array.from({ length: 161 }, (_, i) => 800000 + i * 5000); // ₹8 lakh to ₹16 lakh
const m = sal.map((s) => tds({ ...base, salary: s }, 'new').monthly);
const fig = chart({
  title: 'Monthly TDS in the new regime, ₹8 to ₹16 lakh', xLabel: 'Yearly salary (₹ lakh)', yLabel: 'TDS a month (₹)',
  series: [{ name: 'TDS a month', kind: 'line', x: sal.map((s) => s / 100000), y: m }],
  xDomain: [8, 16], yDomain: [0, 12000], vlines: [{ x: 12.75, text: '₹12.75 lakh', left: true }], height: 260,
  desc: `No TDS up to a salary of ₹12.75 lakh; marginal relief then lets the year's tax rise ₹1.04, with cess, for each extra rupee until it meets the normal slab line at about ₹13.46 lakh; at ₹16 lakh it is ₹${m.at(-1).toLocaleString('en-IN')} a month.`,
});
const meet = sal.find((s, i) => i > 0 && s > 1275000 && tds({ ...base, salary: s }, 'new').yearTax < (s - 1275000) * 1.04 - 1);
console.log(JSON.stringify({ meet, at16: m.at(-1), at13: tds({ ...base, salary: 1300000 }, 'new').yearTax }));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'salary', figure(fig, 'tds() in the new regime for every ₹5,000 of salary from ₹8 lakh to ₹16 lakh, with the ₹75,000 standard deduction and no other income or deductions, spread over 12 months. Rates for FY 2026-27 as entered in the tool; check the official source.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
