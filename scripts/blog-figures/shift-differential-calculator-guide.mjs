// Figure for src/blog/guides/shift-differential-calculator.md, made with the tool's own maths (src/lib/money/shift-differential-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/shift-differential-calculator-guide.mjs
import fs from 'node:fs';
import { shiftPay } from '../../src/lib/money/shift-differential-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/shift-differential-calculator.md', import.meta.url);
const z = { value: 0, mode: 'flat' };
const pay = (n, diff) => shiftPay({ rate: 18.4, day: 40 - n, night: n, weekend: 0, holiday: 0, nightDiff: diff, weekendDiff: z, holidayDiff: z, otAfter: 40, otMult: 1.5, otIncludesDiff: true }).effective;
const N = Array.from({ length: 41 }, (_, i) => i);
const ex = shiftPay({ rate: 18.4, day: 10, night: 38, weekend: 0, holiday: 0, nightDiff: { value: 15, mode: 'pct' }, weekendDiff: z, holidayDiff: z, otAfter: 40, otMult: 1.5, otIncludesDiff: true });
console.log(ex.straight.toFixed(2), ex.otPremium.toFixed(2), ex.gross.toFixed(2), ex.effective.toFixed(2));
const fig = chart({ title: 'Effective hourly rate in a 40-hour week', xLabel: 'Night hours in the week', yLabel: 'Effective rate ($ an hour)',
  series: [{ name: '15% night extra', kind: 'line', x: N, y: N.map((n) => pay(n, { value: 15, mode: 'pct' })) }, { name: '$3.00 flat night extra', kind: 'line', x: N, y: N.map((n) => pay(n, { value: 3, mode: 'flat' })), dash: '5 4' }],
  xDomain: [0, 40], yDomain: [18, 22], height: 280, desc: 'Effective hourly rate rises in a straight line from $18.40 with no night hours to $21.16 (15%) or $21.40 ($3.00 flat) with 40 night hours.' });
const caption = 'Effective hourly rate for a 40-hour week at a base rate of $18.40 as night hours grow, from shiftPay() in the shift differential calculator. Every night hour adds its extra to the average.';
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'shiftrate', figure(fig, caption));
fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
