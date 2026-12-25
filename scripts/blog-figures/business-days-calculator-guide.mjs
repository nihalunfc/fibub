// Figures for src/blog/guides/business-days-calculator.md, made with the Business days calculator's own code
// (src/lib/everyday/business-days-calculator.ts: WEEKENDS, holidaySet, countBetween, addWorking).
// Run: node scripts/blog-figures/business-days-calculator-guide.mjs   (rewrites the charts inside the guide)
import fs from 'node:fs';
import { WEEKENDS, holidaySet, countBetween, addWorking, parseIso, iso } from '../../src/lib/everyday/business-days-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/business-days-calculator.md', import.meta.url);
const rules = (wk, region) => ({ weekend: WEEKENDS[wk].days, holidays: holidaySet(region, new Set()) });
const uk = rules('sat-sun', 'uk'), ca = rules('sat-sun', 'ca-fed'), plain = rules('sat-sun', 'none'), gulf = rules('fri-sat', 'none');
// Worked example checks.
const d = parseIso('2026-04-02');
console.log(JSON.stringify({
  plus5: [plain, uk, ca].map((r) => iso(addWorking(d, 5, r))), plus30uk: iso(addWorking(d, 30, uk)), plus30plain: iso(addWorking(d, 30, plain)),
  april: [countBetween(parseIso('2026-04-01'), parseIso('2026-04-30'), uk).days, countBetween(parseIso('2026-04-01'), parseIso('2026-04-30'), uk, false).days, countBetween(parseIso('2026-04-01'), parseIso('2026-04-30'), gulf).days],
}));
// Figure: working days in each month of 2026.
const months = Array.from({ length: 12 }, (_, i) => i + 1);
const last = (m) => new Date(Date.UTC(2026, m, 0)).getUTCDate();
const per = (r) => months.map((m) => countBetween(Date.UTC(2026, m - 1, 1), Date.UTC(2026, m - 1, last(m)), r).days);
const ser = [['No holidays', plain], ['England and Wales', uk], ['Canada (federal)', ca]].map(([name, r]) => ({ name, kind: 'line', x: months, y: per(r) }));
console.log(JSON.stringify(ser.map((s) => [s.name, s.y, s.y.reduce((a, b) => a + b)])));
const MON = 'JFMAMJJASOND';
const fig = chart({
  title: 'Working days in each month of 2026', xLabel: 'Month', yLabel: 'Working days (Mon to Fri)',
  series: ser, xDomain: [1, 12], yDomain: [17, 24], xTicks: months, xFmt: (t) => MON[t - 1], yTicks: [17, 18, 19, 20, 21, 22, 23, 24], height: 260,
  desc: `Monday-to-Friday days per month in 2026: ${ser[0].y.reduce((a, b) => a + b)} in the year with no holidays, ${ser[1].y.reduce((a, b) => a + b)} with the England and Wales bank holidays and ${ser[2].y.reduce((a, b) => a + b)} with the Canadian federal list.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'months', figure(fig, 'Each month of 2026 counted with countBetween(), first and last day included, Saturday and Sunday weekend, with no holidays, the tool\'s England and Wales list and its Canada (federal) list.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
