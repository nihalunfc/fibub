// Figure for src/blog/guides/grocery-budget-calculator.md, made with the tool's own maths (src/lib/everyday/grocery-budget-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/grocery-budget-calculator-guide.mjs
import fs from 'node:fs';
import { budget } from '../../src/lib/everyday/grocery-budget-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/grocery-budget-calculator.md', import.meta.url);
const fam = [{ group: 'm19', count: 1 }, { group: 'f19', count: 1 }, { group: 'c6', count: 1 }, { group: 'c9', count: 1 }];
console.log(budget(fam, 'moderate').weekly.toFixed(2), budget(fam, 'thrifty').weekly.toFixed(2), budget(fam, 'moderate').monthly.toFixed(2), budget([{ group: 'f19', count: 1 }], 'moderate').weekly.toFixed(2));
// People are adults aged 19 to 50, half women and half men (the first is a woman), so only the size adjustment changes per person.
const X = [1, 2, 3, 4, 5, 6, 7, 8];
const y = (plan) => X.map((n) => { const m = [{ group: 'f19', count: Math.ceil(n / 2) }, { group: 'm19', count: Math.floor(n / 2) }]; return +(budget(m, plan).perPerson).toFixed(2); });
const fig = chart({
  title: 'Weekly grocery cost per adult, by household size', xLabel: 'Adults in the household', yLabel: 'Per person a week ($)',
  series: [{ name: 'Liberal', kind: 'line', x: X, y: y('liberal') }, { name: 'Moderate-cost', kind: 'line', x: X, y: y('moderate') }, { name: 'Low-cost', kind: 'line', x: X, y: y('low') }, { name: 'Thrifty', kind: 'line', x: X, y: y('thrifty'), dash: '5 4' }],
  xDomain: [1, 8], yDomain: [0, 130], height: 320,
  desc: 'Per-person weekly food cost falls as the household grows: on the moderate plan a woman alone is 93.00, two adults 93.01 each, three 86.31, four 84.55 and eight 76.09.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'size', figure(fig, 'Per-person weekly cost from budget() in src/lib/everyday/grocery-budget-calculator.ts, using USDA figures (Thrifty June 2026, others May 2026) for adults aged 19 to 50 and USDA\'s household-size adjustment. The steps happen when the household reaches 2, 3, 4, 5 and 7 people.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
