// Chart for src/blog/guides/bike-size-calculator.md, made with src/lib/everyday/bike-size-calculator.ts (the tool's own maths).
// Run: node --experimental-transform-types scripts/blog-figures/bike-size-calculator-guide.mjs
import fs from 'node:fs';
import { bikeSize } from '../../src/lib/everyday/bike-size-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/bike-size-calculator.md', import.meta.url);
const ins = Array.from({ length: 13 }, (_, i) => 66 + i * 2.5); // 66 to 96 cm
const ser = (kind, name) => ({ name, kind: 'line', x: ins, y: ins.map((v) => bikeSize(178, v, kind).frameCm) });
console.log(JSON.stringify(['road', 'mountain', 'hybrid'].map((k) => [k, bikeSize(178, 80, k).frameCm, bikeSize(178, 80, k).frameIn])));
const fig = chart({
  title: 'Frame size grows with your inseam', xLabel: 'Inseam (cm)', yLabel: 'Frame size (cm)',
  series: [ser('road', 'Road'), ser('hybrid', 'Hybrid'), ser('mountain', 'Mountain')],
  vlines: [{ x: 80, text: '80 cm' }], desc: 'Frame size in cm against inseam from 66 to 96 cm for road, hybrid and mountain bikes. At 80 cm: road 52, hybrid 48, mountain 45.5.', height: 300,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'inseam', figure(fig, 'Figure 1. Frame size for each type of bike, from the tool\'s own code. The same legs need a longer road frame than a mountain frame.'));
fs.writeFileSync(ART, md); console.log('chart', (fig.length / 1024).toFixed(1), 'KB');
