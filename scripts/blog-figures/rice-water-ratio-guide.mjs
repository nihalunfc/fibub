// Figure for src/blog/guides/rice-water-ratio.md, made with src/lib/everyday/rice-water-ratio.ts.
// Run: node --experimental-transform-types scripts/blog-figures/rice-water-ratio-guide.mjs
import fs from 'node:fs';
import { RICE, cook } from '../../src/lib/everyday/rice-water-ratio.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/rice-water-ratio.md', import.meta.url);
const C = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4];
const pick = (id) => RICE.find((r) => r.id === id);
const s = (id, m, name, dash) => ({ name, kind: 'line', x: C, y: C.map((c) => cook(pick(id), m, c, 0).waterMl), dash });
console.log(cook(pick('white'), 'stove', 2, 0.5).water, cook(pick('brown'), 'stove', 2, 0).waterMl);
const fig = chart({
  title: 'Water needed (ml) for cups of dry rice', xLabel: 'Dry rice (US cups)', yLabel: 'Water (ml)',
  series: [s('white', 'stove', 'White, stovetop'), s('brown', 'stove', 'Brown, stovetop', '5 4'), s('white', 'pressure', 'White, pressure cooker', '2 3')],
  xDomain: [0.5, 4], xTicks: [0.5, 1, 2, 3, 4],
  desc: `Two cups of white rice need ${cook(pick('white'), 'stove', 2, 0).waterMl} ml in a pot but only ${cook(pick('white'), 'pressure', 2, 0).waterMl} ml in a pressure cooker.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'water', figure(fig, 'Made with cook() in src/lib/everyday/rice-water-ratio.ts (1 US cup = 240 ml). Pot ratios follow the USA Rice chart; the pressure cooker figure is a rule of thumb.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
