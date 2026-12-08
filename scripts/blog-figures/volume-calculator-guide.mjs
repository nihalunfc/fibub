// Figure for src/blog/guides/volume-calculator.md, made with src/lib/everyday/volume-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/volume-calculator-guide.mjs
import fs from 'node:fs';
import { volume } from '../../src/lib/everyday/volume-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/volume-calculator.md', import.meta.url);
const d = Array.from({ length: 21 }, (_, i) => i * 5); // depth as % of diameter
const pct = d.map((p) => volume('tank', 2, 5, (2 * p) / 100).pct);
console.log(pct[5], pct[10], pct[15], volume('tank', 2, 5, 0.5).filled * 1000);
const fig = chart({
  title: 'How full a lying round tank is by depth', xLabel: 'Liquid depth (% of the tank diameter)', yLabel: 'Volume (% of full)',
  series: [{ name: 'real tank', kind: 'line', x: d, y: pct }, { name: 'straight line', kind: 'line', x: d, y: d, dash: '5 4' }],
  xDomain: [0, 100], yDomain: [0, 100], height: 300,
  desc: 'A tank lying on its side is 19.6 percent full at a quarter of its diameter, 50 percent full at half and 80.4 percent full at three quarters, so a depth reading is not a straight measure of volume.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'tank', figure(fig, 'Volume share from volume(\'tank\', ...) in src/lib/everyday/volume-calculator.ts. The dashed line is what a straight reading of the depth would suggest.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
