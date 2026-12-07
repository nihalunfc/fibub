// Figures for src/blog/guides/leave-encashment-calculator.md, made with the Leave encashment calculator's own code
// (src/lib/india/leaveenc.ts: leaveEnc, LIMIT).
// Run: node scripts/blog-figures/leave-encashment-calculator-guide.mjs   (rewrites the charts inside the guide)
import fs from 'node:fs';
import { leaveEnc, LIMIT } from '../../src/lib/india/leaveenc.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/leave-encashment-calculator.md', import.meta.url);
const anil = { who: 'other', when: 'leaving', last: 85000, avg: 80000, days: 240, balance: 0, years: 12, taken: 150, received: 0, earlier: 0, limit: LIMIT };
const pick = (r) => ({ received: r.received, a: r.a, b: r.b, c: r.c, d: r.d, eligible: r.eligible, exempt: r.exempt, taxable: r.taxable });
console.log(JSON.stringify({ anil: pick(leaveEnc(anil)), noYears: pick(leaveEnc({ ...anil, years: 0 })), earlier: pick(leaveEnc({ ...anil, earlier: 2100000 })), govt: leaveEnc({ ...anil, who: 'govt' }).exempt, working: leaveEnc({ ...anil, when: 'working' }).exempt }));

// Figure: Anil's case as the number of days encashed changes (each day paid at his last salary).
const days = Array.from({ length: 61 }, (_, i) => i * 5); // 0 to 300
const res = days.map((n) => leaveEnc({ ...anil, days: n }));
const lakh = (v) => +(v / 100000).toFixed(3);
const fig = chart({
  title: 'Anil’s leave pay: tax-free and taxed parts', xLabel: 'Leave days encashed', yLabel: '₹ lakh',
  series: [{ name: 'Tax-free', kind: 'line', x: days, y: res.map((r) => lakh(r.exempt)) }, { name: 'Taxable', kind: 'line', x: days, y: res.map((r) => lakh(r.taxable)) }],
  xDomain: [0, 300], yDomain: [0, 9], vlines: [{ x: 210, text: '210 allowed days', left: true }], height: 260,
  desc: 'The tax-free part grows by one day of average pay for each day encashed and stops at ₹5.6 lakh at 210 days; a small slice is taxed from the start because the last month\'s pay is above the average, and after 210 days every extra day is taxed in full.',
});
console.log(JSON.stringify(res.filter((_, i) => i % 6 === 0).map((r, i) => [days[i * 6], r.exempt, r.taxable])));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'days', figure(fig, 'leaveEnc() run for Anil (private employer, 12 years, 150 days taken, last pay ₹85,000, 10-month average ₹80,000) at every 5 days of leave from 0 to 300. Rules as entered in the tool; check the official source.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
