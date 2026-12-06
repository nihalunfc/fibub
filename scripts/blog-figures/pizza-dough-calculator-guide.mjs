// Figure for src/blog/guides/pizza-dough-calculator.md, made with the calculator's own yeast rule
// (src/lib/everyday/pizza-dough-calculator.ts: idyPercent).
// Run: node scripts/blog-figures/pizza-dough-calculator-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { idyPercent, recipe } from '../../src/lib/everyday/pizza-dough-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/pizza-dough-calculator.md', import.meta.url);
const hours = Array.from({ length: 67 }, (_, i) => i + 6); // 6 to 72 hours
const at = (t) => hours.map((h) => +idyPercent(h, t).toFixed(3));
const s = { balls: 6, ball: 260, hyd: 65, salt: 2.8, oil: 0, sugar: 0 };
console.log(JSON.stringify({ cold: recipe({ ...s, hours: 48, tempC: 4, yeast: 'idy' }), warm: recipe({ ...s, hours: 8, tempC: 22, yeast: 'idy' }) }));
const svg = chart({
  title: 'Instant yeast for the rise, by time and temperature', xLabel: 'Rise time (hours)', yLabel: 'Instant dry yeast (% of flour)',
  series: [{ name: '4 °C (fridge)', kind: 'line', x: hours, y: at(4) }, { name: '20 °C', kind: 'line', x: hours, y: at(20) }, { name: '25 °C', kind: 'line', x: hours, y: at(25), dash: '5 4' }],
  xDomain: [6, 72], yDomain: [0, 1.3], xTicks: [6, 12, 24, 36, 48, 60, 72],
  desc: `At 24 hours the rule gives ${idyPercent(24, 4).toFixed(2)}% at 4 °C, ${idyPercent(24, 20).toFixed(2)}% at 20 °C and ${idyPercent(24, 25).toFixed(2)}% at 25 °C.`, height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'yeast', figure(svg, 'Instant dry yeast as a percent of flour from the calculator\'s idyPercent() rule, fibub\'s own rule of thumb (not a standard), for rises of 6 to 72 hours at three temperatures.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
