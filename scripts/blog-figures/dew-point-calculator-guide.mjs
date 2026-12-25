// Chart for src/blog/guides/dew-point-calculator.md, made with src/lib/everyday/dew-point-calculator.ts (the calculator's own maths).
// Run: node --experimental-transform-types scripts/blog-figures/dew-point-calculator-guide.mjs
import fs from 'node:fs';
import { dewPoint, fToC } from '../../src/lib/everyday/dew-point-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/dew-point-calculator.md', import.meta.url);
const rh = Array.from({ length: 33 }, (_, i) => 20 + i * 2.5);
const temps = [10, 20, 30];
const fig = chart({
  title: 'Dew point at three air temperatures', xLabel: 'Relative humidity (%)', yLabel: 'Dew point (°C)',
  series: temps.map((t) => ({ name: `${t} °C air`, kind: 'line', x: rh, y: rh.map((r) => +dewPoint(t, r).toFixed(2)) })),
  xDomain: [20, 100], yDomain: [-10, 30],
  hlines: [{ y: +fToC(60).toFixed(1), text: '60 °F: comfortable below' }, { y: +fToC(70).toFixed(1), text: '70 °F: muggy above' }],
  desc: 'At 30 °C air the dew point climbs from about 4 °C at 20 % humidity to 30 °C at 100 %; the same 60 % humidity gives 21 °C at 30 °C air but 2.6 °C at 10 °C air.', height: 300,
});
console.log(JSON.stringify({ a: dewPoint(30, 60), b: dewPoint(20, 60), c: dewPoint(10, 60), d: dewPoint(30, 40), e: dewPoint(30, 80) }));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'dew', figure(fig, 'Figure 1. Dew point against relative humidity for 10, 20 and 30 °C air, from the calculator\'s Magnus formula. The dashed lines are the 60 °F and 70 °F comfort cut-offs forecasters use.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
