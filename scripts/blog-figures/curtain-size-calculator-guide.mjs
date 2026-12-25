// Figure for src/blog/guides/curtain-size-calculator.md, made with the tool's own maths (src/lib/everyday/curtain-size-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/curtain-size-calculator-guide.mjs
import fs from 'node:fs';
import { rodWidth, flatWidth, panels, drop, sewing } from '../../src/lib/everyday/curtain-size-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/curtain-size-calculator.md', import.meta.url);
const rw = rodWidth(48, 6), flat = flatWidth(rw, 2), d = drop('floor', 6, 54, 30, 4);
console.log(rw, flat, panels(flat, 50, true), panels(flat, 50, false), d, drop('sill', 6, 54, 30, 4), drop('apron', 6, 54, 30, 4), drop('puddle', 6, 54, 30, 4), JSON.stringify(sewing(flat, 54, d, 6, 8, 2, 2)));
const F = Array.from({ length: 13 }, (_, i) => 1.5 + i * 0.125);
const stepify = (x, y) => ({ x: x.flatMap((v, i) => (i ? [v, v] : [v])), y: y.flatMap((v, i) => (i < y.length - 1 ? [v, v] : [v])) });
const line = (w, name, dash) => { const y = F.map((f) => panels(flatWidth(rodWidth(w, 6), f), 50, true)); const s = stepify(F, y); return { name, kind: 'line', x: s.x, y: s.y, dash }; };
console.log([36, 48, 72].map((w) => F.map((f) => panels(flatWidth(rodWidth(w, 6), f), 50, true)).join(',')).join(' | '));
const fig = chart({
  title: 'Panels (50 in wide, in pairs) by fullness', xLabel: 'Fullness (times the rod width)', yLabel: 'Panels',
  series: [line(36, '36 in window', '5 4'), line(48, '48 in window'), line(72, '72 in window')], xDomain: [1.5, 3], yDomain: [0, 10], yTicks: [0, 2, 4, 6, 8, 10], height: 300,
  desc: 'Panels needed, hung in pairs, as fullness rises from 1.5 to 3 times. A 48 in window (60 in rod) needs 2 panels at 1.5x fullness and 4 from 1.75x up to 3x; a 72 in window needs 4 until 2.75x and then 6.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'panels', figure(fig, 'Number of 50 in ready-made panels, rounded up to an even number, for three window widths with a rod 6 in past each side, from panels() in src/lib/everyday/curtain-size-calculator.ts. The count rises in steps of two, so moving from 1.5x to 2x fullness often costs one more pair.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
