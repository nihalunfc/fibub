// Figure for src/blog/guides/work-from-home-expenses.md, made with the Work from home expenses tool's own code
// (src/lib/everyday/work-from-home-expenses.ts: canada, uk, us).
// Run: node scripts/blog-figures/work-from-home-expenses-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { canada, uk, us } from '../../src/lib/everyday/work-from-home-expenses.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/work-from-home-expenses.md', import.meta.url);
const ca = canada({ workArea: 150, homeArea: 1200, electricity: 1100, heat: 900, water: 0, maintenance: 0, rent: 18000, insurance: 0, propertyTax: 0, commission: false, supplies: 100, t2200: true, taxPct: 20 });
console.log(JSON.stringify({ ca: [ca.claim, ca.saving], uk: uk({ weeks: 40, actual: 150, ratePct: 40 }), us: us({ officeSqft: 250, homeSqft: 2000, expenses: 16000, incomeLimit: 1800 }) }));
const xs = Array.from({ length: 36 }, (_, i) => 50 + i * 10); // 50 to 400 sq ft
const run = (exp) => xs.map((o) => us({ officeSqft: o, homeSqft: 2000, expenses: exp, incomeLimit: NaN }));
const r16 = run(16000), r9 = run(9000);
const svg = chart({
  title: 'US home office deduction, 2,000 sq ft home', xLabel: 'Office area (sq ft)', yLabel: 'Deduction (USD)',
  series: [
    { name: 'Simplified', kind: 'line', x: xs, y: r16.map((r) => r.simplified) },
    { name: 'Regular, $16,000 costs', kind: 'line', x: xs, y: r16.map((r) => r.regular) },
    { name: 'Regular, $9,000 costs', kind: 'line', x: xs, y: r9.map((r) => r.regular), dash: '5 4' },
  ],
  xDomain: [50, 400], yDomain: [0, 3500], vlines: [{ x: 300, text: '300 sq ft cap', left: true }],
  desc: 'Simplified rises 5 dollars per sq ft to 1,500 at 300 sq ft; regular is 8 dollars per sq ft with 16,000 of costs and 4.50 with 9,000.', height: 290,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'methods', figure(svg, 'us() from the tool for offices of 50 to 400 sq ft, before any business income cap. An estimate for comparing methods; check the official source.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
