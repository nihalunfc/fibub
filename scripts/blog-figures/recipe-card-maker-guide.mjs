// Figure for src/blog/guides/recipe-card-maker.md, made with the Recipe card maker's own code (src/lib/everyday/recipe-card-maker.ts: cardPdf, SIZES).
// Run: node --experimental-transform-types --no-warnings scripts/blog-figures/recipe-card-maker-guide.mjs   (rechecks the worked example and rewrites the chart)
import fs from 'node:fs';
import { registerHooks } from 'node:module';
// Some libs import siblings without an extension (fine for the site bundler); let Node find the .ts file too.
registerHooks({ resolve(s, c, next) { try { return next(s, c); } catch (e) { if (/^\.\.?\//.test(s) && !/\.\w+$/.test(s)) return next(s + '.ts', c); throw e; } } });
const { chart, figure, inject } = await import('./svg.mjs');
const { cardPdf, SIZES } = await import('../../src/lib/everyday/recipe-card-maker.ts');

const ART = new URL('../../src/blog/guides/recipe-card-maker.md', import.meta.url);
// The tool's own sample recipe (banana bread), then the method grown to n steps of about 8 words each. cardPdf() is the tool's own layout and PDF writer:
// it shrinks the text from the largest size down to 6.5 pt until the card fits, otherwise it adds cards.
const base = { title: 'Banana bread', from: 'Gran', serves: '8', prep: '10 min', cook: '55 min', notes: 'Freezes well.',
  ingredients: '3 ripe bananas\n1/3 cup melted butter\n3/4 cup sugar\n1 egg\n1 tsp vanilla\n1 tsp baking soda\n1 1/2 cups flour' };
const sample = ['Heat the oven to 350 F and grease a loaf pan.', 'Mash the bananas and stir in the melted butter.', 'Mix in the sugar, egg and vanilla.', 'Add the baking soda and flour and pour into the pan.', 'Bake for 55 minutes.'];
const step = (i) => `Step ${i + 1}: stir the bowl well and rest it five minutes.`;
const mk = (n) => ({ ...base, steps: Array.from({ length: n }, (_, i) => sample[i] ?? step(i)).join('\n') });
const SZ = [['4x6', true, '4 x 6 in wide'], ['3x5', true, '3 x 5 in wide'], ['a6', true, 'A6 wide'], ['letter', false, 'US Letter page']];
const ns = Array.from({ length: 31 }, (_, i) => i + 5 - 0 > 35 ? 35 : i + 5).filter((n, i, a) => a.indexOf(n) === i);
const series = []; const table = {};
for (const [id, land, name] of SZ) {
  const ys = [], pg = [];
  for (const n of ns) { const r = await cardPdf(mk(n), id, land); ys.push(r.fontSize); pg.push(r.pages); }
  series.push({ name, kind: 'line', x: ns, y: ys, dash: id === 'a6' ? '2 3' : id === '3x5' ? '5 4' : id === 'letter' ? '8 3' : undefined }); table[id] = { font: ys, pages: pg };
}
for (const [id] of SZ) { const t = table[id]; const lastFit = ns.filter((n, i) => t.pages[i] === 1).pop(); console.log(id, 'one card up to', lastFit, 'steps; font at 5:', t.font[0], 'at 15:', t.font[ns.indexOf(15)], 'pages at 35:', t.pages[ns.length - 1]); }
const sampleRes = await Promise.all(SZ.map(async ([id, land]) => { const r = await cardPdf(mk(5), id, land); return `${id}: ${r.pages} card, ${r.fontSize} pt`; })); console.log(sampleRes.join(' | '));
const fig = chart({
  title: 'Text size the card needs as the method gets longer', xLabel: 'Steps in the method', yLabel: 'Text size (pt)',
  series, xDomain: [5, 35], yDomain: [6, 14], hlines: [{ y: 6.5, text: 'smallest size, 6.5 pt' }], height: 300,
  desc: 'With the 5-step sample, a 4 x 6 inch wide card uses 11 pt and a 3 x 5 inch card 8.5 pt. As steps are added every size shrinks toward 6.5 pt, and a line that is flat at 6.5 pt means the recipe needs a second card.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'fit', figure(fig, 'The Recipe card maker\'s banana bread sample with its method grown from 5 to 35 steps (about 10 words each), run through cardPdf() for four sizes. Each line is the text size the tool settles on, and the line goes flat at the smallest size, 6.5 pt, once the recipe no longer fits one card (the tool then adds a second card). Wide cards put the ingredients beside the method; the page is tall. Sizes from SIZES in the tool.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
