// Figure for src/blog/guides/quarter-mile-calculator.md, made with src/lib/everyday/quarter-mile-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/quarter-mile-calculator-guide.mjs
import fs from 'node:fs';
import { etFrom } from '../../src/lib/everyday/quarter-mile-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/quarter-mile-calculator.md', import.meta.url);
const HP = [150, 200, 250, 300, 350, 400, 450, 500, 600];
const s = (m, name, dash) => ({ name, kind: 'line', x: HP, y: HP.map((h) => etFrom(3300, h, m)), dash });
const d = (m, a, b) => (etFrom(3300, a, m) - etFrom(3300, b, m)).toFixed(2);
console.log(d('hale', 200, 300), d('hale', 400, 500), etFrom(3300, 300, 'hale'), etFrom(3300, 300, 'fox'), etFrom(3300, 400, 'hale'));
const fig = chart({
  title: 'Quarter-mile time by horsepower (3,300 lb)', xLabel: 'Engine horsepower', yLabel: 'Time (seconds)',
  series: [s('hale', 'Hale'), s('fox', 'Fox', '5 4')], xDomain: [150, 600], xTicks: [150, 300, 450, 600],
  desc: `A 3,300 lb car runs ${etFrom(3300, 300, 'hale').toFixed(1)} s with 300 hp by the Hale formula and ${etFrom(3300, 300, 'fox').toFixed(1)} s by the Fox formula.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'et', figure(fig, 'Made with etFrom() in src/lib/everyday/quarter-mile-calculator.ts. Estimates from the Hale and Fox formulas.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
