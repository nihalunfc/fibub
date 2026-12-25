// Figure for src/blog/guides/extension-cord-gauge.md, from src/lib/everyday/extension-cord-gauge.ts.
// Run: node --experimental-transform-types scripts/blog-figures/extension-cord-gauge-guide.mjs
import fs from 'node:fs';
import { cordGauge } from '../../src/lib/everyday/extension-cord-gauge.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/extension-cord-gauge.md', import.meta.url);
const L = [10, 25, 50, 75, 100, 150];
const drop = (awg) => L.map((l) => +cordGauge(10, 120, l, 5, false).rows.find((r) => r.awg === awg).dropPct.toFixed(2));
const g16 = drop(16), g14 = drop(14), g12 = drop(12);
console.log(g16, g14, g12);
const fig = chart({
  title: 'Voltage drop at 10 A on 120 V', xLabel: 'Cord length (ft)', yLabel: 'Voltage drop (%)',
  series: [{ name: '16 AWG', kind: 'line', x: L, y: g16 }, { name: '14 AWG', kind: 'line', x: L, y: g14 }, { name: '12 AWG', kind: 'line', x: L, y: g12 }],
  xDomain: [0, 150], yDomain: [0, 16], height: 280,
  desc: `At 100 ft and 10 A the drop is ${g16[4]}% on 16 AWG, ${g14[4]}% on 14 AWG and ${g12[4]}% on 12 AWG.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'drop', figure(fig, `Voltage drop from cordGauge() in the extension cord gauge tool. At 100 ft the 16 AWG cord loses ${g16[4]}%, past the common 5% limit, while 14 AWG loses ${g14[4]}% and 12 AWG ${g12[4]}%.`));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
