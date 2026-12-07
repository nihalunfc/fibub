// Figure for src/blog/guides/circuit-load-calculator.md, made with the calculator's own code
// (src/lib/everyday/circuit-load-calculator.ts: BREAKERS, circuitLoad).
// Run: node scripts/blog-figures/circuit-load-calculator-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { BREAKERS, circuitLoad } from '../../src/lib/everyday/circuit-load-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/circuit-load-calculator.md', import.meta.url);
const kw = (w) => +(w / 1000).toFixed(2);
const b120 = BREAKERS[120], b230 = BREAKERS[230];
const short120 = b120.map((b) => kw(circuitLoad([], 120, b, 'full').limitContW)); // 100% of the breaker
const cont120 = b120.map((b) => kw(circuitLoad([], 120, b, 'nec').limitContW)); // 80% rule for 3 h+ loads
const full230 = b230.map((b) => kw(circuitLoad([], 230, b, 'full').limitContW));
console.log(JSON.stringify({ b120, short120, cont120, b230, full230 }));
const svg = chart({
  title: 'Most power one breaker allows', xLabel: 'Breaker rating (A)', yLabel: 'Power (kW)',
  series: [
    { name: '230 V, 100% rule', kind: 'line', x: b230, y: full230 },
    { name: '120 V, short use', kind: 'line', x: b120, y: short120 },
    { name: '120 V, 3 h+ (80%)', kind: 'line', x: b120, y: cont120, dash: '5 4' },
  ],
  xDomain: [0, 65], yDomain: [0, 15],
  desc: `A 15 A breaker at 120 V allows ${short120[0]} kW for short use and ${cont120[0]} kW for loads that run for hours; a 16 A breaker at 230 V allows ${full230[2]} kW.`, height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'limits', figure(svg, 'The power each breaker size on the calculator\'s lists can carry, read from circuitLoad(). At 120 V the dashed line is the 80% limit for continuous loads under the US rule; at 230 V the UK and IEC style compares with the full rating.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
