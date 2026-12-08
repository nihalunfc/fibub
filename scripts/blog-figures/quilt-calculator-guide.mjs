import fs from 'node:fs';
import { registerHooks } from 'node:module';
// the libs import siblings without an extension (fine for the site bundler); let Node find the .ts file too.
registerHooks({ resolve(s, c, next) { try { return next(s, c); } catch (e) { if (/^\.\.?\//.test(s) && !/\.\w+$/.test(s)) return next(s + '.ts', c); throw e; } } });
const { chart, figure, inject } = await import('./svg.mjs');
// Figures for src/blog/guides/quilt-calculator.md, made with the Quilt calculator's own code (src/lib/everyday/quilt-calculator.ts: quilt, battingPack, DEFAULT_IN).
// Run: node --experimental-transform-types --no-warnings scripts/blog-figures/quilt-calculator-guide.mjs   (rewrites the chart inside the guide)
const { quilt, battingPack, DEFAULT_IN } = await import('../../src/lib/everyday/quilt-calculator.ts');
const ART = new URL('../../src/blog/guides/quilt-calculator.md', import.meta.url);
// Made-up quilt: 10 x 12 in blocks, 5 rows, 2 in sashing, one 4 in border. Columns vary from 1 to 10.
const base = { ...DEFAULT_IN, rows: 5, bw: 10, bh: 12, sash: 2, b1: 4 };
const cols = Array.from({ length: 10 }, (_, i) => i + 1);
const q = (c, o = {}) => quilt({ ...base, cols: c, ...o });
const yd = (c, o) => q(c, o).back.length / 36;
const fig = chart({
  title: 'Backing fabric to buy as the quilt gets wider', xLabel: 'Blocks across', yLabel: 'Backing (yards)',
  series: [{ name: '40 in usable width', kind: 'line', x: cols, y: cols.map((c) => yd(c)) }, { name: '106 in wide backing', kind: 'line', x: cols, y: cols.map((c) => yd(c, { fabW: 106 })) }],
  xTicks: cols, xDomain: [1, 10], yDomain: [0, 20],
  desc: `Backing length from quilt(): at 4 blocks across ${yd(4).toFixed(2)} yd on 40 in fabric; at 8 blocks ${yd(8).toFixed(2)} yd on 40 in fabric, or ${yd(8, { fabW: 106 }).toFixed(2)} yd on 106 in fabric.`, height: 290,
});
const t = (c) => q(c);
const table = cols.map((c) => [c, t(c).topW, t(c).backW, t(c).back.panels, t(c).back.dir, +yd(c).toFixed(2)]);
console.log(JSON.stringify({ table, wide: cols.map((c) => [c, t(c).back.panels, +yd(c, { fabW: 106 }).toFixed(2)]), ex: t(4), pack: battingPack(t(4).battW, t(4).battH), pack8: battingPack(t(8).battW, t(8).battH), seam0: yd(4, { seam: 0 }), over2: [t(4, ).backW, q(4, { over: 2 }).backW, q(4, { over: 2 }).backH], size: fig.length }));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'backing', figure(fig, 'Backing from quilt() for a made-up quilt with 10 x 12 in blocks, 5 rows, 2 in sashing and a 4 in border, 4 in extra on each side and 1/2 in seams. On ordinary fabric (40 in usable) the backing is one panel for a very small top and then two, three or four panels sewn together, with the seams run whichever way needs less fabric. With a 106 in wide backing fabric (an assumed size, check the shop\'s) there are no seams at all here: the quilt\'s 84 in height fits across the roll, so the fabric is turned and you buy about the quilt\'s width.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
