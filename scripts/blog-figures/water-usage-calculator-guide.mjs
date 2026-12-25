// Figure for src/blog/guides/water-usage-calculator.md, made with the tool's own maths (src/lib/everyday/water-usage-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/water-usage-calculator-guide.mjs
import fs from 'node:fs';
import { usage, DEFAULT, L_GAL, EPA_FAMILY_GAL } from '../../src/lib/everyday/water-usage-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/water-usage-calculator.md', import.meta.url);
const f = L_GAL;
const base = { ...DEFAULT, showerLpm: 2.1 * f, bathL: 30 * f, flushL: 1.6 * f, tapLpm: 1.5 * f, laundryL: 25 * f, dishL: 6 * f, otherLPerPerson: 4 * f };
console.log(usage(base).total / f, usage({ ...base, showerMin: 6 }).total / f);
const M = Array.from({ length: 16 }, (_, i) => i);
const line = (p, name, dash) => ({ name, kind: 'line', x: M, y: M.map((m) => +(usage({ ...base, people: p, showerMin: m }).total / f).toFixed(1)), dash });
const fig = chart({
  title: 'Daily home water use by shower length', xLabel: 'Minutes per shower', yLabel: 'Gallons a day',
  series: [line(2, '2 people', '5 4'), line(4, '4 people'), line(6, '6 people')],
  hlines: [{ y: EPA_FAMILY_GAL, text: 'EPA average family 300' }],
  xDomain: [0, 15], yDomain: [0, 400], height: 300,
  desc: 'Daily water use rises with shower length. A home of four with 8 minute showers uses about 167 gallons a day, 56 percent of the EPA 300 gallon family average.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'showers', figure(fig, 'Totals from usage() in src/lib/everyday/water-usage-calculator.ts with the page defaults (one shower each a day at 2.1 gallons a minute, 5 flushes at 1.6 gallons, 5 laundry loads and 5 dishwasher loads a week, no garden). The 300 gallon line is the EPA average family figure (epa.gov/watersense, checked 2026-12-08), which also includes leaks and outdoor use.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
