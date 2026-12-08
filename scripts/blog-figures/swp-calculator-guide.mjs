// Figure for src/blog/guides/swp-calculator.md, made with the tool's own maths (src/lib/money/swp-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/swp-calculator-guide.mjs
import fs from 'node:fs';
import { swp } from '../../src/lib/money/swp-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/swp-calculator.md', import.meta.url);
const run = (m) => swp({ corpus: 8000000, monthly: m, ret: 9, stepUp: 0, years: 25, atStart: true, taxRate: 0, exempt: 0 });
const mk = (m, dash) => { const r = run(m); const ys = [0, ...Array.from({ length: 25 }, (_, i) => i + 1)]; const bal = ys.map((y) => (y === 0 ? 8000000 : (r.years[y - 1]?.end ?? 0)) / 1e5); return { name: `Rs ${m.toLocaleString('en-IN')} a month`, kind: 'line', x: ys, y: bal, dash }; };
for (const m of [50000, 70000]) { const r = swp({ corpus: 8000000, monthly: m, ret: 9, stepUp: 0, years: 15, atStart: true, taxRate: 0, exempt: 0 }); console.log(m, r.months, Math.round(r.end), Math.round(r.paid), Math.round(r.sustainable)); }
const fig = chart({ title: 'Fund balance, Rs 80 lakh at 9% a year', xLabel: 'Years', yLabel: 'Balance (Rs lakh)',
  series: [mk(50000), mk(60000, '5 4'), mk(70000, '2 3')], xDomain: [0, 25], yDomain: [0, 200], height: 280, desc: 'With Rs 50,000 a month the balance grows past Rs 1 crore; at Rs 60,000 it falls slowly to zero after about 36 years; at Rs 70,000 it reaches zero after about 20 years.' });
const caption = 'Balance in lakh rupees over 25 years for Rs 80 lakh at 9% with three monthly withdrawals, from swp() in the SWP calculator. A withdrawal above the steady amount (about Rs 57,659) makes the balance fall.';
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'swpbalance', figure(fig, caption));
fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
