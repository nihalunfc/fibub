// Figure for src/blog/guides/soap-lye-calculator.md, made with the tool's own maths (src/lib/everyday/soap-lye-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/soap-lye-calculator-guide.mjs
import fs from 'node:fs';
import { OILS, koh, soap } from '../../src/lib/everyday/soap-lye-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/soap-lye-calculator.md', import.meta.url);
const R = (n, g) => { const o = OILS.find((x) => x.name === n); return { name: n, grams: g, naoh: o.naoh, koh: koh(o.naoh) }; };
const rows = [R('Olive oil', 500), R('Coconut oil (76 deg)', 200), R('Castor oil', 50), R('Shea butter', 150)];
const at = (sf) => soap({ rows, lye: 'NaOH', superfat: sf, purity: 100, conc: 33 });
console.log('worked example:', at(0).fullLye, at(5).lyeWeigh, at(5).water, at(5).waterPctOil, at(5).batch, soap({ rows, lye: 'KOH', superfat: 5, purity: 90, conc: 33 }).lyeWeigh);
const S = Array.from({ length: 21 }, (_, i) => i);
const lye = S.map((s) => +at(s).lyeWeigh.toFixed(1)), water = S.map((s) => +at(s).water.toFixed(1));
const fig = chart({
  title: 'Lye and water for 900 g of oils by superfat', xLabel: 'Superfat (% of oils left unsoaped)', yLabel: 'Weight to measure (g)',
  series: [{ name: 'Water (33 % lye water)', kind: 'line', x: S, y: water }, { name: 'Sodium hydroxide', kind: 'line', x: S, y: lye, dash: '5 4' }],
  xDomain: [0, 20], yDomain: [0, 300], xFmt: (t) => t + ' %', height: 280, vlines: [{ x: 5, text: '5 % superfat' }],
  desc: `For the 900 g example the lye falls from ${lye[0]} g at 0 % superfat to ${lye[5]} g at 5 % and ${lye[20]} g at 20 %; the water falls from ${water[0]} g to ${water[5]} g and ${water[20]} g.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'superfat', figure(fig, 'Grams of sodium hydroxide and of water (at 33 % lye concentration) for the 900 g example recipe as the superfat rises, from soap() in the soap lye tool. Both fall in straight lines: each extra percent of superfat removes 1.292 g of lye and 2.62 g of water.'));
fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
