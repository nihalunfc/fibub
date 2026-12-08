// Figure for src/blog/guides/gas-cylinder-tracker.md, made with the tool's own maths (src/lib/everyday/gas-cylinder-tracker.ts).
// Run: node --experimental-transform-types scripts/blog-figures/gas-cylinder-tracker-guide.mjs
import fs from 'node:fs';
import { calc, DEFAULTS } from '../../src/lib/everyday/gas-cylinder-tracker.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/gas-cylinder-tracker.md', import.meta.url);
const D = { ...DEFAULTS, mode: 'cooking' };
const ex = calc({ ...DEFAULTS, lastDays: 42, price: 900, meals: 2, start: '2026-12-10', leadDays: 5 });
console.log(ex);
console.log(calc({ ...D, minutes: 90 }).days.toFixed(1), calc({ ...D, minutes: 180 }).days.toFixed(1), calc({ ...D, minutes: 90, sizeKg: 5 }).days.toFixed(1));
const X = Array.from({ length: 15 }, (_, i) => 30 + i * 15);
const ser = (name, kg) => ({ name, kind: 'line', x: X, y: X.map((m) => +calc({ ...D, minutes: m, sizeKg: kg }).days.toFixed(1)) });
const fig = chart({
  title: 'Days a cylinder lasts, by burner time a day', xLabel: 'Burner minutes a day (all burners)', yLabel: 'Days',
  series: [ser('14.2 kg', 14.2), ser('5 kg', 5)],
  xDomain: [30, 240], yDomain: [0, 220], height: 300, xTicks: [30, 60, 90, 120, 150, 180, 210, 240],
  desc: 'Days fall steeply as cooking time grows. At 1.75 kW, a 14.2 kg cylinder lasts about 208 days at 30 minutes a day, 69 days at 90 minutes and 35 days at 180 minutes; a 5 kg cylinder about a third as long.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'days', figure(fig, 'Days from calc() in src/lib/everyday/gas-cylinder-tracker.ts in "My cooking time" mode with its estimates (1.75 kW burner, 12.8 kWh per kg). Real burners rarely run at full flame, so real cylinders often last longer.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
