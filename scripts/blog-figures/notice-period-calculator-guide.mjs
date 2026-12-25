// Figure for src/blog/guides/notice-period-calculator.md, made with the calculator's own code
// (src/lib/everyday/notice-period-calculator.ts: noticeEnd, lastWorkingDay, buyOut, addMonths; holiday lists from
// src/lib/everyday/business-days-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/notice-period-calculator-guide.mjs
import fs from 'node:fs';
import { register } from 'node:module';
// The libraries import their neighbours without the .ts ending (as Astro allows); add it so plain Node can load them.
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, next) { try { return await next(s, c); } catch (e) { if (/^\\.{1,2}\\//.test(s) && !/\\.\\w+$/.test(s)) return next(s + '.ts', c); throw e; } }`));
const { WEEKENDS, parseIso, holidaySet, label, DAY } = await import('../../src/lib/everyday/business-days-calculator.ts');
const { noticeEnd, lastWorkingDay, buyOut, addMonths } = await import('../../src/lib/everyday/notice-period-calculator.ts');
const { chart, figure, inject } = await import('./svg.mjs');

const ART = new URL('../../src/blog/guides/notice-period-calculator.md', import.meta.url);
const rules = (reg, we = 'sat-sun') => ({ weekend: WEEKENDS[we].days, holidays: holidaySet(reg, new Set()) });
const show = (d, amt, unit, count, reg, we, annual) => {
  const r = rules(reg, we), s = parseIso(d), e = noticeEnd(s, amt, unit, count, r), b = buyOut(annual, s, e, r, null);
  console.log(`${d} ${amt} ${unit} (${count}, ${reg}): ends ${label(e)}, last ${label(lastWorkingDay(e, r))}, ${Math.round((e - s) / DAY)} calendar days, ${b.days} working days x ${b.daily.toFixed(2)} = ${b.pay.toFixed(2)}`);
};
show('2027-03-25', 1, 'months', 'calendar', 'uk', 'sat-sun', 36400);
show('2027-03-25', 1, 'months', 'calendar', 'none', 'sat-sun', 36400);
show('2027-01-04', 30, 'days', 'working', 'in', 'sun', 600000);
show('2027-01-04', 30, 'days', 'calendar', 'in', 'sun', 600000);
console.log('31 Jan + 1 month:', new Date(addMonths(parseIso('2027-01-31'), 1)).toISOString().slice(0, 10));

const start = parseIso('2027-01-01');
const days = Array.from({ length: 183 }, (_, i) => i * 2); // every other day keeps the SVG small
const work = (reg) => days.map((i) => { const s = start + i * DAY, r = rules(reg); return buyOut(1, s, noticeEnd(s, 1, 'months', 'calendar', r), r, null).days; });
const uk = work('uk'), none = work('none');
console.log('range with UK holidays', Math.min(...uk), Math.max(...uk), 'without', Math.min(...none), Math.max(...none));
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const firsts = MON.map((_, m) => Math.round((Date.UTC(2027, m, 1) - start) / DAY));
const svg = chart({
  title: 'Working days in one month of notice, 2027', xLabel: 'Day the notice is handed in', yLabel: 'Working days',
  series: [{ name: 'No holidays', kind: 'line', x: days, y: none, dash: '5 4' }, { name: 'With UK bank holidays', kind: 'line', x: days, y: uk }],
  xDomain: [0, 364], yDomain: [17.5, 23.5], yTicks: [18, 19, 20, 21, 22, 23], xTicks: firsts, xFmt: (t) => MON[firsts.indexOf(t)] ?? '', height: 260,
  desc: `One calendar month of notice holds ${Math.min(...uk)} to ${Math.max(...uk)} working days in 2027 with UK bank holidays, and ${Math.min(...none)} to ${Math.max(...none)} without, depending on the day it is handed in.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'month', figure(svg, 'Working days (Monday to Friday) inside a one-month notice handed in on every other day of 2027, counted from the next day to the notice end, with and without England and Wales bank holidays. Worked out with the calculator\'s own code.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
