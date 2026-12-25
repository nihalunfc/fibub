// Figure for src/blog/guides/pto-accrual-calculator.md, made with src/lib/everyday/pto-accrual-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/pto-accrual-calculator-guide.mjs
import fs from 'node:fs';
import { accrue } from '../../src/lib/everyday/pto-accrual-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/pto-accrual-calculator.md', import.meta.url);
const base = { mode: 'period', rate: 4, freq: 'biweekly', start: '2026-12-08', end: '2027-06-30', balance: 20 };
console.log(accrue(base).balance, accrue({ ...base, cap: 50 }).balance, accrue({ ...base, balance: 100, carry: 40 }).balance, accrue({ ...base, taken: 16 }).after);
const run = { mode: 'period', rate: 4, freq: 'biweekly', start: '2026-12-01', end: '2027-11-30', balance: 60 };
const series = (o) => { const r = accrue({ ...run, ...o }); const s = Date.UTC(2026, 11, 1); const pts = [{ x: 0, y: 60 }]; let prev = 60; let prevT = 0; for (const p of r.path.slice(1)) { const x = (Date.parse(p.date) - s) / 86400000 / 30.44; if (p.bal < prev - 4 - 1e-9 || false) pts.push({ x: x - 0.001, y: prev + 0 }); pts.push({ x, y: p.bal }); prev = p.bal; } return pts; };
const none = series({}), capped = series({ cap: 80 }), carry = series({ carry: 40 });
const S = (pts, name, extra = {}) => ({ name, kind: 'line', x: pts.map((p) => p.x), y: pts.map((p) => p.y), ...extra });
const fig = chart({
  title: 'PTO balance over a year under three policies', xLabel: 'Months from 1 December 2026', yLabel: 'Hours',
  series: [S(none, 'No limits'), S(capped, 'Cap of 80 hours', { dash: '5 4' }), S(carry, 'Carry over 40', { colour: 'var(--muted)' })],
  xDomain: [0, 12], yDomain: [0, 180], height: 280,
  desc: 'Starting at 60 hours and earning 4 hours every two weeks, the balance reaches about 160 hours with no limits; it flattens at 80 with a cap; and a carry-over limit of 40 cuts it at the start of 2027.',
});
console.log(none.at(-1), capped.at(-1), carry.at(-1));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'policy', figure(fig, 'Balance after each biweekly pay date from accrue(), starting at 60 hours with 4 hours earned per period. With no limits it keeps rising; a cap of 80 hours stops it; a carry-over limit of 40 hours cuts it on 1 January 2027, then it rises again.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
