// Figure for src/blog/guides/pipe-volume-calculator.md, from src/lib/everyday/pipe-volume-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/pipe-volume-calculator-guide.mjs
import fs from 'node:fs';
import { galPerFoot, insideDia } from '../../src/lib/everyday/pipe-volume-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/pipe-volume-calculator.md', import.meta.url);
const S = ['1/2', '3/4', '1', '1-1/2', '2'], X = [0.5, 0.75, 1, 1.5, 2];
const g = (m) => S.map((s) => +(galPerFoot(insideDia(m, s)) * 50).toFixed(2));
const cu = g('copper-l'), px = g('pex'), pv = g('pvc40');
console.log(cu.join(','), px.join(','), pv.join(','));
const fig = chart({
  title: 'Water in 50 ft of pipe by nominal size', xLabel: 'Nominal size (inches)', yLabel: 'US gallons',
  series: [{ name: 'Copper type L', kind: 'line', x: X, y: cu }, { name: 'PEX', kind: 'line', x: X, y: px }, { name: 'PVC schedule 40', kind: 'line', x: X, y: pv }],
  xDomain: [0.5, 2], yDomain: [0, 10], xTicks: [0.5, 1, 1.5, 2], height: 280,
  desc: `50 ft of 3/4 in pipe holds ${cu[1]} gal in copper L, ${px[1]} in PEX and ${pv[1]} in PVC schedule 40.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'volume', figure(fig, `From galPerFoot() in the pipe volume calculator, using its typical inside diameters, for a 50 ft run. The same nominal name gives different volumes: at 3/4 in the figures are ${cu[1]}, ${px[1]} and ${pv[1]} US gallons.`));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
