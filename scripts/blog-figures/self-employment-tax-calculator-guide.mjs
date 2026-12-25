// Figure for src/blog/guides/self-employment-tax-calculator.md, made with the calculator's own code (src/lib/money/se-tax-us.ts).
// Run: node scripts/blog-figures/self-employment-tax-calculator-guide.mjs   (rechecks the worked example and rewrites the chart)
import fs from 'node:fs';
import { seTax } from '../../src/lib/money/se-tax-us.ts';
import { SS_BASE } from '../../src/lib/money/us-paycheck.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/self-employment-tax-calculator.md', import.meta.url);
const marcus = { net: 68000, wages: 0, status: 'single', other: 0, qbi: false, statePct: 0 };
console.log(JSON.stringify(seTax(marcus)));
console.log(JSON.stringify(seTax({ ...marcus, qbi: true })));

// Single filer, no wages or other income, no QBI, no state tax: SE tax and the whole federal bill as a share of profit.
const P = Array.from({ length: 60 }, (_, i) => 5000 + i * 5000);
const rows = P.map((net) => seTax({ ...marcus, net }));
const se = rows.map((r, i) => +(100 * (r.se + r.addMed) / P[i]).toFixed(2));
const tot = rows.map((r) => +(100 * r.share).toFixed(2));
const kink = SS_BASE / 0.9235;
console.log('kink', kink.toFixed(0), P.map((p, i) => `${p / 1000}k:${se[i]}/${tot[i]}`).join(' '));
const fig = chart({
  title: 'Federal tax as a share of profit, single, 2026', xLabel: 'Net profit ($ thousands)', yLabel: '% of profit',
  series: [{ name: 'SE tax (incl. extra Medicare)', kind: 'line', x: P.map((p) => p / 1000), y: se }, { name: 'SE tax + income tax', kind: 'line', x: P.map((p) => p / 1000), y: tot, dash: '5 4' }],
  xDomain: [0, 300], yDomain: [0, 40], vlines: [{ x: kink / 1000, text: 'Social Security base reached', left: true }, { x: 68, text: 'Marcus', dy: 16 }], yFmt: (t) => t + ' %', height: 280,
  desc: `For a single filer with only self-employment profit: at $68k the SE tax is ${se[12]} % of profit and the federal total ${tot[12]} %; at $150k ${se[29]} % and ${tot[29]} %; at $300k ${se[59]} % and ${tot[59]} %. The SE share falls after about $${(kink / 1000).toFixed(0)}k, where the Social Security part stops.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'share', figure(fig, `Self-employment tax and the whole federal bill as a share of net profit, from seTax() for a single filer with no wages, no QBI deduction and no state tax. The SE share is flat at about 14 % until 92.35 % of profit reaches the $${SS_BASE.toLocaleString('en-US')} Social Security wage base (about $${(kink / 1000).toFixed(0)}k of profit), then falls; income tax keeps rising with the brackets. Check the official source (irs.gov) for your own case.`));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
