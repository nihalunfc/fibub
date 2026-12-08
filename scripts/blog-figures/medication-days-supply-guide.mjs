// Figure for src/blog/guides/medication-days-supply.md, made with src/lib/everyday/medication-days-supply.ts.
// Run: node --experimental-transform-types scripts/blog-figures/medication-days-supply-guide.mjs
import fs from 'node:fs';
import { supply, dates } from '../../src/lib/everyday/medication-days-supply.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/medication-days-supply.md', import.meta.url);
console.log(supply({ total: 60, dose: 1, perDay: 2 }).days, supply({ total: 300, dose: 20, perDay: 2, waste: 2, discardDays: 28 }), supply({ total: 200, dose: 2, perDay: 4, used: 8 }).days, dates('2026-12-08', 30, 7));
const D = Array.from({ length: 8 }, (_, i) => i + 1);
const days = (total) => D.map((p) => supply({ total, dose: 1, perDay: p }).days);
const a = days(60), b = days(90);
console.log(a.join(','), b.join(','));
const fig = chart({
  title: 'Days a pack lasts by doses a day', xLabel: 'Doses a day (1 tablet each)', yLabel: 'Days',
  series: [{ name: '90 tablets', kind: 'line', x: D, y: b }, { name: '60 tablets', kind: 'line', x: D, y: a, dash: '5 4' }],
  xDomain: [1, 8], yDomain: [0, 100], xTicks: D, height: 280,
  desc: `60 tablets last ${a[0]} days at one a day, ${a[1]} at two and ${a[3]} at four; 90 tablets last ${b[0]}, ${b[1]} and ${b[3]}.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'perday', figure(fig, 'Days of supply from supply() for a 60-tablet and a 90-tablet pack at one tablet a dose, from one to eight doses a day. Days fall in proportion: doubling the doses halves the days.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
