import fs from 'node:fs';
import { registerHooks } from 'node:module';
// the libs import siblings without an extension (fine for the site bundler); let Node find the .ts file too.
registerHooks({ resolve(s, c, next) { try { return next(s, c); } catch (e) { if (/^\.\.?\//.test(s) && !/\.\w+$/.test(s)) return next(s + '.ts', c); throw e; } } });
const { chart, figure, inject } = await import('./svg.mjs');
// Figures for src/blog/guides/knitting-gauge.md, made with the Knitting gauge's own code (src/lib/everyday/knitting-gauge.ts: gaugePerUnit, sizeFollowing, castOn, resize, yarnNeeded).
// Run: node --experimental-transform-types --no-warnings scripts/blog-figures/knitting-gauge-guide.mjs   (rewrites the charts inside the guide)
const { gaugePerUnit, sizeFollowing, castOn, resize, yarnNeeded } = await import('../../src/lib/everyday/knitting-gauge.ts');
const ART = new URL('../../src/blog/guides/knitting-gauge.md', import.meta.url);
// Made-up pattern: written for 20 stitches over 10 cm. Follow its stitch counts at your own gauge and see how big the piece comes out.
const gs = Array.from({ length: 21 }, (_, i) => 16 + i * 0.5); // 16 to 26 stitches over 10 cm
const w = (count, g) => sizeFollowing(count, gaugePerUnit(g, 10));
const fig1 = chart({
  title: 'Size you get if you follow the pattern\'s stitch count', xLabel: 'Your gauge (stitches over 10 cm)', yLabel: 'Finished width (cm)',
  series: [{ name: '100 stitches (a 50 cm pattern)', kind: 'line', x: gs, y: gs.map((g) => w(100, g)) }, { name: '200 stitches (a 100 cm pattern)', kind: 'line', x: gs, y: gs.map((g) => w(200, g)) }],
  xDomain: [16, 26], yDomain: [30, 130], vlines: [{ x: 20, text: 'pattern gauge' }], hlines: [{ y: 100 }, { y: 50 }],
  desc: `Following the pattern at a gauge one stitch tighter or looser: 200 stitches give ${w(200, 21).toFixed(1)} cm at 21 and ${w(200, 19).toFixed(1)} cm at 19 stitches over 10 cm, instead of 100 cm.`, height: 300,
});
// Yarn: a made-up 15 x 15 cm swatch of 9 g. Grams for a 50 x 150 cm piece as the piece grows, 10 % spare.
const yarn = (h) => yarnNeeded({ swatchW: 15, swatchH: 15, swatchGrams: 9, w: 50, h, extra: 10, skeinGrams: 50 });
const hs = Array.from({ length: 28 }, (_, i) => 20 + i * 5); // 20 to 155 cm
const fig2 = chart({
  title: 'Yarn for a 50 cm wide piece as it gets longer', xLabel: 'Length of the piece (cm)', yLabel: 'Yarn (g, with 10% spare)',
  series: [{ name: 'Grams', kind: 'line', x: hs, y: hs.map((h) => yarn(h).grams) }, { name: 'Whole 50 g skeins', kind: 'line', x: hs, y: hs.map((h) => yarn(h).skeins * 50), dash: '5 4' }],
  xDomain: [20, 155], yDomain: [0, 360], desc: `Yarn scales with area: a 50 x 150 cm piece needs ${yarn(150).grams.toFixed(0)} g, which is ${yarn(150).skeins} skeins of 50 g.`, height: 280,
});
console.log(JSON.stringify({ cast: castOn(22, 10, 50), rs: resize(100, 20, 22), y150: yarn(150), w200at21: w(200, 21), w200at19: w(200, 19), w100at22: w(100, 22), w100at18: w(100, 18), rib: castOn(22, 10, 50, 4, 2), sizes: [fig1, fig2].map((s) => s.length) }));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'gauge', figure(fig1, 'A pattern written for 20 stitches over 10 cm, knitted at other gauges with its stitch counts left alone, using sizeFollowing(). Being one stitch off over 10 cm changes a 100 cm piece by about 5 cm.'));
  md = inject(md, 'yarn', figure(fig2, 'Yarn from yarnNeeded() for a made-up 15 x 15 cm swatch that weighs 9 g, scaled by area with 10% spare. The dashed line is what you buy: whole 50 g skeins.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
