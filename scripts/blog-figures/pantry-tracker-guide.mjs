// Figure for src/blog/guides/pantry-tracker.md, made with the tool's own code (src/lib/pantry-tracker.ts).
// Run: node --experimental-transform-types --no-warnings scripts/blog-figures/pantry-tracker-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { registerHooks } from 'node:module';
// Some libs import without an extension (fine for the site's bundler); let Node find the .ts file too.
registerHooks({ resolve(s, c, next) { try { return next(s, c); } catch (e) { if (/^\.\.?\//.test(s) && !/\.\w+$/.test(s)) return next(s + '.ts', c); throw e; } } });
const { chart, figure, inject } = await import('./svg.mjs');
const ART = new URL('../../src/blog/guides/pantry-tracker.md', import.meta.url);
const put = (name, svg, caption) => { if (!fs.existsSync(ART)) return; fs.writeFileSync(ART, inject(fs.readFileSync(ART, 'utf8'), name, figure(svg, caption))); console.log('Chart written:', name, (svg.length / 1024).toFixed(1) + ' KB'); };
const P = await import('../../src/lib/pantry-tracker.ts');
const today0 = P.parseDay('2026-12-08'), d = (n) => P.isoDay(today0 + n * P.DAY);
const it = (name, where, n, kind) => ({ name, where, date: d(n), kind, qty: '' });
const ex = [it('Milk', 'fridge', 2, 'use'), it('Pasta', 'pantry', 200, 'best'), it('Chicken thighs', 'freezer', -3, 'use')];
const rs = P.prows(ex, today0);
console.log('example', rs.map((x) => `${x.it.name}:${x.left}:${x.state}:${P.leftText(x.left)}`).join(' '), (P.pantryIcs(rs, today0, 1, 'x').match(/BEGIN:VEVENT/g) || []).length, 'events');
const items = [it('Milk (use by)', 'fridge', 2, 'use'), it('Yoghurt (best before)', 'fridge', 12, 'best'), it('Rice (best before)', 'pantry', 30, 'best')];
const T = Array.from({ length: 15 }, (_, i) => i);
const left = (i, t) => P.prows([items[i]], today0 + t * P.DAY)[0].left;
const svg = chart({
  title: 'Days left as the days go by', xLabel: 'Days from today', yLabel: 'Days left on the pack',
  series: items.map((x, i) => ({ name: x.name, kind: 'line', x: T, y: T.map((t) => left(i, t)), dash: i === 1 ? '5 4' : i === 2 ? '2 3' : undefined })),
  xDomain: [0, 14], yDomain: [-14, 32], hlines: [{ y: 7, text: 'use soon below 7' }, { y: 0, text: 'the date' }], height: 300,
  desc: `Milk is use soon from day 0 and past its date from day 3; yoghurt turns use soon on day ${T.find((t) => left(1, t) <= 7)}; rice stays fine all 14 days.`,
});
put('days', svg, 'Days left from prows() for three items dated 2, 12 and 30 days away, as the day counter moves forward 14 days. An item drops into "use soon" at 7 days left and is past its date below 0. Dates here are made up to show the maths.');
