import fs from 'node:fs';
import { registerHooks } from 'node:module';
// the libs import siblings without an extension (fine for the site bundler); let Node find the .ts file too.
registerHooks({ resolve(s, c, next) { try { return next(s, c); } catch (e) { if (/^\.\.?\//.test(s) && !/\.\w+$/.test(s)) return next(s + '.ts', c); throw e; } } });
const { chart, figure, inject } = await import('./svg.mjs');
// Figures for src/blog/guides/prorated-rent.md, made with the Prorated rent's own code (src/lib/prorated-rent.ts: prorate).
// Run: node --experimental-transform-types --no-warnings scripts/blog-figures/prorated-rent-guide.mjs   (rewrites the charts inside the guide)
const { prorate } = await import('../../src/lib/prorated-rent.ts');
const ART = new URL('../../src/blog/guides/prorated-rent.md', import.meta.url);
const RENT = 1500; // made-up monthly rent
const ID = ['actual', 'thirty', 'yearly'], NAME = ['Actual days', '30-day month', 'Yearly daily rate'];
// A move-in on day d of the month, paying d to the end of the month (both days count).
function series(ym, last) {
  const ds = Array.from({ length: last }, (_, i) => i + 1);
  const res = ds.map((d) => prorate(RENT, `${ym}-${String(d).padStart(2, '0')}`, `${ym}-${String(last).padStart(2, '0')}`));
  return { ds, res, ys: ID.map((id) => res.map((r) => r.methods.find((m) => m.id === id).amount)) };
}
const dec = series('2026-12', 31), feb = series('2026-02', 28);
const mk = (s, title, last) => chart({
  title, xLabel: 'Move-in day (pay from this day to the end of the month)', yLabel: `Rent for the part month ($)`,
  series: ID.map((id, i) => ({ name: NAME[i], kind: 'line', x: s.ds, y: s.ys[i] })),
  xDomain: [1, last], yDomain: [0, 1600], hlines: [{ y: RENT, text: 'one month = $1,500' }],
  desc: `Three methods for $${RENT} a month. Move in on day 1 and the amounts are ${ID.map((id, i) => `${NAME[i]} $${s.ys[i][0].toFixed(2)}`).join(', ')}.`, height: 290,
});
const f1 = mk(dec, 'December 2026 (31 days)', 31), f2 = mk(feb, 'February 2026 (28 days)', 28);
const spread = (s) => Math.max(...s.res.map((r) => Math.max(...r.methods.map((m) => m.amount)) - Math.min(...r.methods.map((m) => m.amount))));
console.log(JSON.stringify({ dec1: dec.ys.map((y) => y[0]), dec18: dec.ys.map((y) => y[17]), feb1: feb.ys.map((y) => y[0]), spreadDec: spread(dec), spreadFeb: spread(feb), sizes: [f1, f2].map((s) => s.length) }));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'december', figure(f1, `A made-up $1,500 rent in a 31-day month, for every move-in day. Actual days is a straight line to $1,500. The 30-day month is capped at 30 days, so its line goes flat at $1,500 for the last two days. The yearly daily rate runs a little above one month for a full 31-day month.`));
  md = inject(md, 'february', figure(f2, `The same rent in a 28-day month. The yearly daily rate and the 30-day month now give less than a full month's rent for a whole February, while actual days still gives exactly $1,500.`));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [f1, f2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
