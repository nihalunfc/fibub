// Figure for src/blog/guides/stat-holiday-pay.md, made with the Stat holiday pay calculator's own code (src/lib/everyday/stat-holiday-pay.ts).
// Run: node --experimental-transform-types scripts/blog-figures/stat-holiday-pay-guide.mjs
import fs from 'node:fs';
import { holidayPay, fm } from '../../src/lib/everyday/stat-holiday-pay.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/stat-holiday-pay.md', import.meta.url);
const base = { vacPct: '4', hours: '8', own: '', worked: true, rate: '25' };
const on = (h) => holidayPay({ ...base, region: 'ON', wages: '4000', days: '20', hoursWorked: String(h) });
const bc = (h) => holidayPay({ ...base, region: 'BC', wages: '3000', days: '20', hoursWorked: String(h) });
console.log(fm(on(0.5).holiday), fm(on(8).premium), fm(bc(8).premium), fm(bc(14).premium), fm(bc(16).premium));
const H = Array.from({ length: 33 }, (_, i) => (i + 1) / 2);
const fig = chart({
  title: 'Pay for working a public holiday, by hours worked', xLabel: 'Hours worked on the holiday', yLabel: 'Pay for the day ($)',
  series: [
    { name: 'Ontario (holiday pay $208 + 1.5 x $25)', kind: 'line', x: H, y: H.map((h) => on(h).premium) },
    { name: 'BC (average day $150, 2 x after 12 h)', kind: 'line', x: H, y: H.map((h) => bc(h).premium), dash: '6 3' },
  ],
  xDomain: [0, 16], yDomain: [0, 800], height: 300,
  desc: `At $25 an hour, Ontario pays ${fm(on(8).premium)} for 8 hours and BC ${fm(bc(8).premium)}; BC's line steepens after 12 hours (${fm(bc(14).premium)} at 14 hours).`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'holiday-premium', figure(fig, 'Total pay for the day for an employee on $25 an hour who works the holiday, from the calculator\'s holidayPay() function. Ontario: ($4,000 + 4% vacation pay) / 20 = $208 plus 1.5 times for each hour. BC: $3,000 over 20 days = $150 plus 1.5 times, and 2 times after 12 hours. Examples only; check the official source for your province.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
