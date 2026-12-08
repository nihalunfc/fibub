// Figure for src/blog/guides/emergency-kit-builder.md, made with the tool's own maths (src/lib/everyday/emergency-kit-builder.ts).
// Run: node --experimental-transform-types scripts/blog-figures/emergency-kit-builder-guide.mjs
import fs from 'node:fs';
import { totals, GUIDES } from '../../src/lib/everyday/emergency-kit-builder.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/emergency-kit-builder.md', import.meta.url);
const h = (people, region, days = 3) => totals({ adults: people, children: 0, infants: 0, pets: 0, days, litresPerPerson: GUIDES[region].litres, litresPerPet: 1, nappiesPerDay: 8 });
const X = [1, 2, 3, 4, 5, 6];
const s = (region, dash) => ({ name: GUIDES[region].name, x: X, y: X.map((n) => Math.round(h(n, region).water * 10) / 10), dash, kind: 'line' });
const S = [s('ca'), s('us', '5 4'), s('uk', '2 3')];
console.log(S.map((x) => [x.name, x.y]));
console.log('4 people 7 days', ['ca', 'us', 'uk'].map((r) => h(4, r, 7).water.toFixed(1)));
const fig = chart({
  title: 'Water to store for 3 days (72 hours), by household size', xLabel: 'People in the household', yLabel: 'Litres',
  series: S, xDomain: [1, 6], yDomain: [0, 80], xTicks: X, height: 300,
  desc: `Litres for 3 days: Canada 4 L a day gives ${S[0].y.join(', ')}; US one gallon a day gives ${S[1].y.join(', ')}; UK 3 L a day gives ${S[2].y.join(', ')} for 1 to 6 people.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'water', figure(fig, 'Water totals from totals() in src/lib/everyday/emergency-kit-builder.ts with each government\'s daily amount (Canada 4 L, US 1 gallon = 3.785 L, UK 3 L for drinking) for 3 days, no pets.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
