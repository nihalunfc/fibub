// Figure for src/blog/guides/water-heater-size-calculator.md, made with the Water heater size calculator's own code
// (src/lib/everyday/water-heater-size-calculator.ts: tankless, GAL_L). Power a tankless heater needs to give 45 C water
// from cold water at 2 to 20 C, for flows of 6, 12 and 18 litres a minute. Metric values are converted to US units the
// same way the page does (L/min / 3.785..., C x 1.8 + 32).
// Run: node scripts/blog-figures/water-heater-size-calculator-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { tankless, GAL_L } from '../../src/lib/everyday/water-heater-size-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/water-heater-size-calculator.md', import.meta.url);
const OUT_C = 45, F = (c) => c * 1.8 + 32;
const tin = Array.from({ length: 19 }, (_, i) => 2 + i);
const kw = (lpm, c) => +tankless(lpm / GAL_L, F(c), F(OUT_C), 92).kw.toFixed(2);
const flows = [6, 12, 18];
console.log(flows.map((f) => `${f} L/min: 2C ${kw(f, 2)} kW, 8C ${kw(f, 8)}, 15C ${kw(f, 15)}, 20C ${kw(f, 20)}`).join('\n'));

const fig = chart({
  title: 'Power for 45 °C water, by cold water temperature', xLabel: 'Cold water coming in (°C)', yLabel: 'Heat needed (kW)',
  series: flows.map((f, i) => ({ name: `${f} L/min`, kind: 'line', x: tin, y: tin.map((c) => kw(f, c)), dash: i === 0 ? '5 4' : undefined })),
  xDomain: [2, 20], yDomain: [0, 60], xTicks: [2, 5, 8, 11, 14, 17, 20],
  desc: `For 18 L/min, heating to 45 C takes ${kw(18, 2)} kW from 2 C water but ${kw(18, 20)} kW from 20 C water.`, height: 290,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'power', figure(fig, `Figure 1. Heat output a tankless heater needs, from the calculator's own tankless() (gallons a minute × 60 × 8.34 × rise in °F, ÷ 3,412 for kW). 18 L/min is two 9 L/min showers; it needs ${kw(18, 8)} kW from 8 °C water. Colder winter water raises the power needed for the same flow.`));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
