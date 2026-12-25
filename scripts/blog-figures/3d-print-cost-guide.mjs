// Figure for src/blog/guides/3d-print-cost.md, from src/lib/everyday/3d-print-cost.ts.
// Run: node --experimental-transform-types scripts/blog-figures/3d-print-cost-guide.mjs
import fs from 'node:fs';
import { cost } from '../../src/lib/everyday/3d-print-cost.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/3d-print-cost.md', import.meta.url);
const base = { grams: 85, wastePct: 5, spoolPrice: 20, spoolGrams: 1000, hours: 5, watts: 120, kwhPrice: 0.15, wearPerHour: 0.1, failPct: 5, markupPct: 50, batch: 4 };
const F = [0, 5, 10, 15, 20, 25, 30];
const c = (f, hours = 5) => +cost({ ...base, failPct: f, hours }).cost.toFixed(3);
const a = F.map((f) => c(f)), b = F.map((f) => c(f, 10));
console.log(JSON.stringify(cost(base)), a.join(','), b.join(','));
const fig = chart({
  title: 'Cost per print as failures rise', xLabel: 'Failed prints (%)', yLabel: 'Cost per print',
  series: [{ name: '5 hour print', kind: 'line', x: F, y: a }, { name: '10 hour print (same 85 g)', kind: 'line', x: F, y: b }],
  xDomain: [0, 30], yDomain: [0, 5], xFmt: (t) => t + '%', height: 280,
  desc: `A 5 hour, 85 g print costs ${a[0]} with no failures, ${a[1]} at 5% and ${a[6]} at 30%.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'failures', figure(fig, `From cost() in the 3D print cost calculator, with the worked example's prices (20 per kg, 0.15 per kWh, 120 W, 0.10 wear an hour). The cost is divided by (1 - failure rate), so it curves upward: 30% failures add 43%, not 30%.`));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
