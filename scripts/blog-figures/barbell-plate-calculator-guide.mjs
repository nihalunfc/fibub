// Figure for src/blog/guides/barbell-plate-calculator.md, from src/lib/everyday/barbell-plate-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/barbell-plate-calculator-guide.mjs
import fs from 'node:fs';
import { load, KG_DEFAULT } from '../../src/lib/everyday/barbell-plate-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/barbell-plate-calculator.md', import.meta.url);
const T = []; for (let t = 30; t <= 300; t += 10) T.push(t);
const n = (bar, pairs) => T.map((t) => { const r = load({ target: t, bar, plates: KG_DEFAULT, maxPairs: pairs }); return r.ok ? r.plates / 2 : null; });
const a = n(20, 10), b = n(20, 3);
console.log(JSON.stringify(load({ target: 140, bar: 20, plates: KG_DEFAULT })), a.join(','), b.join(','));
const keep = (arr) => T.map((t, i) => [t, arr[i]]).filter(([, v]) => v !== null);
const fig = chart({
  title: 'Plates on each side as the bar gets heavier', xLabel: 'Total weight on a 20 kg bar (kg)', yLabel: 'Plates per side',
  series: [
    { name: 'Own plenty of each plate', kind: 'line', x: keep(a).map((p) => p[0]), y: keep(a).map((p) => p[1]) },
    { name: 'Only 3 pairs of each', kind: 'line', x: keep(b).map((p) => p[0]), y: keep(b).map((p) => p[1]) },
  ],
  xDomain: [30, 300], yDomain: [0, 12], height: 280,
  desc: `With 25, 20, 15, 10, 5, 2.5 and 1.25 kg plates, 140 kg needs ${a[T.indexOf(140)]} plates a side; 300 kg needs ${a[T.indexOf(300)]} with plenty of plates and ${b[T.indexOf(300)]} with only 3 pairs each.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'plates', figure(fig, 'From load() in the barbell plate calculator, targets 30 to 300 kg in steps of 10, 20 kg bar, plates 25, 20, 15, 10, 5, 2.5 and 1.25 kg. The line is not smooth because the tool uses the fewest plates that make the weight, and some weights need a small plate on top.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
