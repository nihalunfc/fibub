// Figures for src/blog/guides/electricity-bill-calculator-india.md, made with the Electricity bill calculator's own code
// (src/lib/india/elecbill.ts: bill, PRESETS).
// Run: node scripts/blog-figures/electricity-bill-calculator-india-guide.mjs   (rewrites the charts inside the guide)
import fs from 'node:fs';
import { bill, PRESETS } from '../../src/lib/india/elecbill.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/electricity-bill-calculator-india.md', import.meta.url);
const t = (id) => PRESETS.find((p) => p.id === id).tariff;
const K = t('kerala'), O = t('odisha');
console.log(JSON.stringify({ k180: bill(180, K), k250: bill(250, K).total, k251: bill(251, K), k260: bill(260, K).total, o180: bill(180, O).energy }));

// Figure: monthly bill for 0 to 400 units.
const u = [...Array.from({ length: 201 }, (_, i) => 2 * i), 251].sort((a, b) => a - b);
const fig = chart({
  title: 'Monthly bill as units rise', xLabel: 'Units in the month', yLabel: 'Bill (₹)',
  series: [{ name: 'Kerala (with fixed charge and duty)', kind: 'line', x: u, y: u.map((n) => bill(n, K).total) }, { name: 'Odisha (energy only)', kind: 'line', x: u, y: u.map((n) => bill(n, O).total) }],
  xDomain: [0, 400], yDomain: [0, 4000], vlines: [{ x: 250, text: '250 units', left: true }], height: 270,
  desc: `Kerala's bill climbs slab by slab to ₹${bill(250, K).total.toFixed(2)} at 250 units, then jumps to ₹${bill(251, K).total.toFixed(2)} at 251 units; Odisha's energy charge rises smoothly to ₹${bill(400, O).total} at 400 units.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'units', figure(fig, 'bill() run for every second unit from 0 to 400 (plus 251) with the tool\'s Kerala and Odisha presets. Odisha\'s fixed charge and duty start at zero in the tool, so its line is energy only.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
