// Figure for src/blog/guides/price-per-square-foot.md, from src/lib/everyday/price-per-square-foot.ts.
// Run: node --experimental-transform-types scripts/blog-figures/price-per-square-foot-guide.mjs
import fs from 'node:fs';
import { perArea } from '../../src/lib/everyday/price-per-square-foot.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/price-per-square-foot.md', import.meta.url);
const A = [1000, 1200, 1400, 1600, 1800, 2000, 2200, 2400, 2600, 2800, 3000];
const y = (price) => A.map((a) => +perArea({ price, area: a, adjust: 0, rentMonthly: 0 }, 'ft').perFt2.toFixed(2));
const a = y(420000), b = y(520000);
const home = perArea({ price: 450000, area: 1800, adjust: 30000, rentMonthly: 2400 }, 'ft');
console.log(JSON.stringify(home), a.join(','));
const fig = chart({
  title: 'Same price, more space: cost per sq ft', xLabel: 'Floor area (sq ft)', yLabel: 'Price per sq ft',
  series: [{ name: '420,000 home (Home A after the garage)', kind: 'line', x: A, y: a }, { name: '520,000 home (Home B)', kind: 'line', x: A, y: b }],
  xDomain: [1000, 3000], yDomain: [0, 540], height: 280,
  desc: `At 1,800 sq ft a 420,000 home costs ${a[4]} per sq ft; at 2,200 sq ft a 520,000 home costs ${b[6]}.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'area', figure(fig, 'From perArea() in the price per square foot tool. For a fixed price the cost per sq ft falls as the area grows, so two listings are only comparable at similar sizes. The worked example sits at 1,800 sq ft (233.33) and 2,200 sq ft (236.36).'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
