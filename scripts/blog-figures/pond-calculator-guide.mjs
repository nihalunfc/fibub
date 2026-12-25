// Figure for src/blog/guides/pond-calculator.md, made with the tool's own maths (src/lib/everyday/pond-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/pond-calculator-guide.mjs
import fs from 'node:fs';
import { pondCuFt, GAL_PER_CUFT, liner, pumpGph } from '../../src/lib/everyday/pond-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/pond-calculator.md', import.meta.url);
console.log(pondCuFt('rect', 10, 6, 2) * GAL_PER_CUFT, liner(10, 6, 2, 1), pumpGph(pondCuFt('rect', 10, 6, 2) * GAL_PER_CUFT, 1), pondCuFt('free', 10, 6, 2) * GAL_PER_CUFT, pondCuFt('round', 8, 8, 2) * GAL_PER_CUFT);
const D = [1, 1.5, 2, 2.5, 3, 3.5, 4];
const line = (L, W, name, extra = {}) => ({ name, kind: 'line', x: D, y: D.map((d) => Math.round(pondCuFt('rect', L, W, d) * GAL_PER_CUFT)), ...extra });
const fig = chart({
  title: 'Pond volume by average depth', xLabel: 'Average depth (ft)', yLabel: 'US gallons',
  series: [line(8, 5, '8 x 5 ft', { dash: '5 4' }), line(10, 6, '10 x 6 ft'), line(12, 8, '12 x 8 ft', { colour: 'var(--ink)' })],
  xDomain: [1, 4], yDomain: [0, 3000], height: 300,
  desc: 'Volume grows in a straight line with depth. At 2 ft deep an 8 by 5 ft pond holds about 600 gallons, a 10 by 6 ft pond 898 and a 12 by 8 ft pond about 1,436.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'volume', figure(fig, 'US gallons from pondCuFt() in src/lib/everyday/pond-calculator.ts for three rectangular ponds with average depth 1 to 4 ft. Doubling the depth doubles the water; the liner grows by 2 ft in each direction for every extra foot.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
