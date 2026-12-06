// Figure for src/blog/guides/packing-list-maker.md, made with the Packing list maker's own code
// (src/lib/packing/packing-list-maker.ts: build).
// Run: node scripts/blog-figures/packing-list-maker-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { build } from '../../src/lib/packing/packing-list-maker.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/packing-list-maker.md', import.meta.url);
// Worked example (our own): 10 days, winter trip with a baby, cold weather, laundry available.
const ex = build({ types: ['winter', 'baby'], days: 10, weather: 'cold', laundry: true });
const exNo = build({ types: ['winter', 'baby'], days: 10, weather: 'cold', laundry: false });
const pick = (g, cat) => Object.fromEntries(g.find((x) => x.cat === cat).items.map((i) => [i.name, i.qty]));
console.log(JSON.stringify({ clothes: pick(ex, 'Clothes'), weather: pick(ex, 'For the weather'), winter: pick(ex, 'Winter'), baby: pick(ex, 'Baby'), clothesNoWash: pick(exNo, 'Clothes'), babyNoWash: pick(exNo, 'Baby') }));

// Pieces of everyday clothing (the Clothes group, mild weather, no trip type) for 1 to 21 days.
const days = Array.from({ length: 21 }, (_, i) => i + 1);
const pieces = (d, laundry) => build({ types: [], days: d, weather: 'mild', laundry }).find((x) => x.cat === 'Clothes').items.reduce((a, i) => a + i.qty, 0);
const no = days.map((d) => pieces(d, false)), yes = days.map((d) => pieces(d, true));
console.log(JSON.stringify({ no: [no[0], no[6], no[13], no[20]], yes: [yes[6], yes[20]] }));
const fig = chart({
  title: 'Everyday clothes to pack, mild weather', xLabel: 'Days away', yLabel: 'Pieces of clothing',
  series: [{ name: 'No laundry', kind: 'step', x: days, y: no }, { name: 'Can wash clothes', kind: 'step', x: days, y: yes }],
  xDomain: [1, 21], yDomain: [0, 70], height: 260,
  desc: `Without laundry the clothes grow with every day, from ${no[0]} pieces for 1 day to ${no[20]} for 21 days; with laundry they stop at ${yes[6]} pieces from day 7.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'clothes', figure(fig, 'The Clothes group from the tool\'s build() (underwear, socks, tops, trousers, sleepwear, shoes), added up for each trip length, with and without laundry. Weather and trip-type items are left out.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
