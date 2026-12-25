// Figure for src/blog/guides/rent-increase-calculator.md, made with the Rent increase calculator's own code (src/lib/money/rent-increase-calculator.ts: PRESETS, calc).
// Run: node --experimental-transform-types --no-warnings scripts/blog-figures/rent-increase-calculator-guide.mjs   (rechecks the worked example and rewrites the chart)
import fs from 'node:fs';
import { registerHooks } from 'node:module';
// Some libs import siblings without an extension (fine for the site bundler); let Node find the .ts file too.
registerHooks({ resolve(s, c, next) { try { return next(s, c); } catch (e) { if (/^\.\.?\//.test(s) && !/\.\w+$/.test(s)) return next(s + '.ts', c); throw e; } } });
const { chart, figure, inject } = await import('./svg.mjs');
const { PRESETS, calc } = await import('../../src/lib/money/rent-increase-calculator.ts');

const ART = new URL('../../src/blog/guides/rent-increase-calculator.md', import.meta.url);
// Rent of $1,500 a month; one increase a year at the 2026 guideline rate for 10 years. This is an assumption: the guideline and maximum
// are set again every year, so future years will differ. Check the official source (Ontario and BC government pages, checked 2026-12-08).
const ON = PRESETS.find((p) => p.id === 'on'), BC = PRESETS.find((p) => p.id === 'bc');
const rate = (p) => p.pct;
const grow = (pct, years) => { let r = 1500; const out = [r]; for (let y = 1; y <= years; y++) { r = calc({ rent: r, pct, lastIncrease: '2025-11-10', noticeDate: '2026-12-10', dueDay: 1, noticeAmount: 90, noticeUnit: 'days', minMonths: 12, strictMonths: false }).newRent; out.push(r); } return out; };
const yrs = Array.from({ length: 11 }, (_, i) => i);
const on = grow(rate(ON), 10), bc = grow(rate(BC), 10);
console.log('rates', rate(ON), rate(BC), '\non', on.join(','), '\nbc', bc.join(','));
// Worked example from the guide, through calc() for both places.
for (const [p, amt, unit, strict] of [[ON, 90, 'days', false], [BC, 3, 'months', true]]) { const r = calc({ rent: 1500, pct: p.pct, lastIncrease: '2025-11-10', noticeDate: '2026-12-10', dueDay: 1, noticeAmount: amt, noticeUnit: unit, minMonths: 12, strictMonths: strict }); console.log(p.id, r.newRent, r.increase, r.yearly, r.eligible, r.noticeFloor, r.effective, r.limiter); }
const extra = on.map((v, i) => +(v - 1500).toFixed(2));
const fig = chart({
  title: 'A $1,500 rent after yearly increases at the 2026 rates', xLabel: 'Years of increases (one a year)', yLabel: 'Monthly rent ($)',
  series: [{ name: `Ontario ${rate(ON)} %`, kind: 'line', x: yrs, y: on }, { name: `BC ${rate(BC)} %`, kind: 'line', x: yrs, y: bc, dash: '5 4' }],
  xDomain: [0, 10], yDomain: [1400, 2000], hlines: [{ y: 1500, text: 'today: $1,500' }], height: 290,
  desc: `If the 2026 rates were repeated every year for 10 years, $1,500 a month would grow to $${on[10].toFixed(2)} in Ontario and $${bc[10].toFixed(2)} in British Columbia.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'growth', figure(fig, `Rent of $1,500 raised once a year at the Ontario 2026 guideline (${rate(ON)} %) and the British Columbia 2026 maximum (${rate(BC)} %), each step worked by calc() from the Rent increase calculator. A what-if only: the rates are set again every year and some homes are not covered, so check the official source for yours.`));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
