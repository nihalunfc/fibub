// Figure for src/blog/guides/sugar-substitute-converter.md, made with the tool's own code (src/lib/everyday/sugar-substitute-converter.ts).
// Run: node --experimental-transform-types scripts/blog-figures/sugar-substitute-converter-guide.mjs
import fs from 'node:fs';
import { convert } from '../../src/lib/everyday/sugar-substitute-converter.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/sugar-substitute-converter.md', import.meta.url);
const show = (a, u, id, o) => { const r = convert(a, u, id, o); console.log(a, u, id, '->', r.text, r.grams + ' g', 'cut', r.cutText, 'oven', r.newOven, 'soda', r.sodaTsp); };
show(1, 'cup', 'honey', { temp: 350, unit: 'F' }); show(1, 'cup', 'erythritol'); show(150, 'g', 'honey', { temp: 180, unit: 'C' });
show(1, 'cup', 'maple'); show(1, 'cup', 'agave'); show(1, 'cup', 'stevia');
const x = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
const line = (id, f) => x.map((c) => f(convert(c, 'cup', id)));
const fig = chart({
  title: 'What replaces the sugar', xLabel: 'Sugar in the recipe (cups)', yLabel: 'Cups',
  series: [
    { name: 'Erythritol', kind: 'line', x, y: line('erythritol', (r) => +r.cups.toFixed(3)) },
    { name: 'Honey', kind: 'line', x, y: line('honey', (r) => +r.cups.toFixed(3)) },
    { name: 'Liquid to cut (honey)', kind: 'line', dash: true, x, y: line('honey', (r) => +r.cutLiquidCups.toFixed(3)) },
  ],
  xDomain: [0, 2], yDomain: [0, 2.8], height: 280,
  desc: 'For 0.25 to 2 cups of sugar, erythritol needs 1.33 times as much, honey 0.75 times as much, and honey also means taking out 0.25 cup of other liquid per cup of honey used (0.19 cup per cup of sugar).',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'swap', figure(fig, 'Cups of erythritol and honey that replace 0.25 to 2 cups of sugar, and the other liquid to take out when using honey, from the converter\'s own code. The lines are straight because every swap is a fixed ratio.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
