// Figure for src/blog/guides/candle-making-calculator.md, made with the tool's own maths (src/lib/everyday/candle-making-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/candle-making-calculator-guide.mjs
import fs from 'node:fs';
import { candle, WAXES } from '../../src/lib/everyday/candle-making-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/candle-making-calculator.md', import.meta.url);
const w6 = candle({ ml: 250, fillPct: 90, dens: 0.86, foPct: 8, count: 6, wastePct: 10 });
console.log('worked example:', w6.blendG, w6.waxG, w6.foG, w6.totalWaxG, w6.totalFoG, w6.meltG);
const F = Array.from({ length: 13 }, (_, i) => i);
const line = (id) => F.map((f) => +candle({ ml: 250, fillPct: 90, dens: WAXES.find((w) => w.id === id).dens, foPct: f, count: 1, wastePct: 0 }).waxG.toFixed(1));
const soy = line('soy'), par = line('paraffin'), bee = line('beeswax');
console.log(soy.join(','), '\n', par.join(','), '\n', bee.join(','));
const fig = chart({
  title: 'Grams of wax in a 250 ml jar by fragrance load', xLabel: 'Fragrance load (% of wax weight)', yLabel: 'Wax per candle (g)',
  series: [{ name: 'Beeswax 0.96', kind: 'line', x: F, y: bee }, { name: 'Paraffin 0.90', kind: 'line', x: F, y: par, dash: '5 4' }, { name: 'Soy 0.86', kind: 'line', x: F, y: soy, dash: '2 3' }],
  xDomain: [0, 12], yDomain: [160, 230], xFmt: (t) => t + ' %', height: 280,
  desc: `With a 250 ml jar 90 % full, soy wax per candle goes from ${soy[0]} g at no fragrance to ${soy[12]} g at 12 %; paraffin from ${par[0]} to ${par[12]} g; beeswax from ${bee[0]} to ${bee[12]} g.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'load', figure(fig, 'Grams of wax in one 250 ml jar filled 90 % full as the fragrance load rises, from candle() in the candle tool, for three waxes at their example densities. The fragrance takes space from the wax, so the wax weight falls a little with each extra percent; heavier waxes sit higher.'));
fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
