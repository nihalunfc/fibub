// Figure for src/blog/guides/flight-delay-compensation.md, made with the tool's own maths (src/lib/everyday/flight-delay-compensation.ts).
// Run: node --experimental-transform-types scripts/blog-figures/flight-delay-compensation-guide.mjs
import fs from 'node:fs';
import { euAmount, ukAmount } from '../../src/lib/everyday/flight-delay-compensation.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/flight-delay-compensation.md', import.meta.url);
console.log(euAmount(1200, true, 3.5, 'delay'), euAmount(2200, true, 3.5, 'delay'), euAmount(6000, false, 3.5, 'delay'), euAmount(6000, false, 4, 'delay'), ukAmount(2000, 4), ukAmount(6000, 3.5), ukAmount(6000, 4));
const X = Array.from({ length: 81 }, (_, i) => i * 100);
const fig = chart({
  title: 'Compensation by distance (4 hours late)', xLabel: 'Flight distance (km)', yLabel: 'Amount per passenger',
  series: [
    { name: 'EU261 outside the EU (EUR)', kind: 'step', x: X, y: X.map((k) => euAmount(Math.max(k, 1), false, 4, 'delay')) },
    { name: 'EU261 inside the EU (EUR)', kind: 'step', x: X, y: X.map((k) => euAmount(Math.max(k, 1), true, 4, 'delay')), dash: '5 4' },
    { name: 'UK261 (GBP)', kind: 'step', x: X, y: X.map((k) => ukAmount(Math.max(k, 1), 4)) },
  ],
  xDomain: [0, 8000], yDomain: [0, 600], height: 300,
  desc: 'Compensation steps up at 1,500 km and 3,500 km. For a flight 4 hours late, EU261 pays 250 euros up to 1,500 km, 400 up to 3,500 km (and for any EU to EU flight), and 600 beyond. UK261 pays 220 pounds, 350 and 520.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'bands', figure(fig, 'Amounts from euAmount() and ukAmount() in src/lib/everyday/flight-delay-compensation.ts for a flight that lands 4 hours late. Euros and pounds are different currencies, so compare the shapes rather than the heights. Rules checked on europa.eu and the UK CAA site 2026-12-08: check the official source.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
