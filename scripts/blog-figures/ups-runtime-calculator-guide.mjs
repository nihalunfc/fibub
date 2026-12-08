// Figure for src/blog/guides/ups-runtime-calculator.md, from src/lib/everyday/ups-runtime-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/ups-runtime-calculator-guide.mjs
import fs from 'node:fs';
import { runtimeHours } from '../../src/lib/everyday/ups-runtime-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/ups-runtime-calculator.md', import.meta.url);
const W = [50, 100, 150, 200, 250, 300, 400, 500, 600];
const mins = (depthPct) => W.map((w) => +(runtimeHours({ wh: 216, loadW: w, depthPct, effPct: 85, healthPct: 100 }) * 60).toFixed(1));
const a = mins(50), b = mins(80);
console.log(a.join(','), b.join(','));
const fig = chart({
  title: 'Runtime of a 216 Wh battery as the load rises', xLabel: 'Load (watts)', yLabel: 'Runtime (minutes)',
  series: [{ name: 'Lead-acid, 50% depth', kind: 'line', x: W, y: a }, { name: 'Lithium, 80% depth', kind: 'line', x: W, y: b }],
  xDomain: [0, 600], yDomain: [0, 180], height: 280,
  desc: `At 150 W the lead-acid pack runs ${a[2]} minutes and the lithium pack ${b[2]}; at 600 W they run ${a[8]} and ${b[8]} minutes.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'runtime', figure(fig, `From runtimeHours() in the UPS runtime calculator: 216 Wh (two 12 V, 9 Ah batteries), 85% inverter efficiency, full battery health, load from 50 to 600 W. Doubling the load halves the runtime, so a 150 W load gives ${a[2]} minutes on lead-acid depth.`));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
