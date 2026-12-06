// Figure for src/blog/guides/cost-per-use-calculator.md. The Cost per use maths lives only inside
// src/tools/cost-per-use-calculator/Tool.astro (read()), so it is copied here line for line.
// Run: node scripts/blog-figures/cost-per-use-calculator-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/cost-per-use-calculator.md', import.meta.url);
// Copied from Tool.astro read(): p price, u uses, w uses-per-year multiplier (52 week, 12 month, 1 year), y years, r resale, up upkeep a year.
const cpu = ({ p, u, w, y, r = 0, up = 0 }) => { const uses = u * w * y, total = p + up * y - r; return { total, uses, per: total / uses, perYear: total / y, perMonth: total / y / 12 }; };

// Worked example (our own numbers): a cheap coat and a better coat, 100 wears a year.
const cheap = cpu({ p: 70, u: 100, w: 1, y: 2 });
const good = cpu({ p: 260, u: 100, w: 1, y: 6, r: 30, up: 15 });
const goodLong = cpu({ p: 260, u: 100, w: 1, y: 12, r: 30, up: 15 });
const goodNoUp = cpu({ p: 260, u: 100, w: 1, y: 6, r: 30 });
const breakEven = (260 - 30) / (100 * cheap.per - 15); // years where (230 + 15y) / (100y) = cheap.per
console.log(JSON.stringify({ cheap, good, goodLong, goodNoUp, breakEven }));

const years = Array.from({ length: 57 }, (_, i) => 2 + i * 0.25);
const svg = chart({
  title: 'Cost per wear of the better coat, by years kept', xLabel: 'Years you keep the better coat', yLabel: 'Cost per wear',
  series: [
    { name: 'Better coat (260, upkeep 15 a year)', kind: 'line', x: years, y: years.map((y) => +cpu({ p: 260, u: 100, w: 1, y, r: 30, up: 15 }).per.toFixed(4)) },
    { name: 'Better coat, no upkeep', kind: 'line', x: years, y: years.map((y) => +cpu({ p: 260, u: 100, w: 1, y, r: 30 }).per.toFixed(4)), dash: '5 4' },
  ],
  xDomain: [2, 16], yDomain: [0, 1.4], hlines: [{ y: cheap.per, text: 'Cheap coat, replaced every 2 years: 0.35' }],
  desc: `At 100 wears a year the better coat costs less per wear than the cheap one only after about ${breakEven.toFixed(1)} years with upkeep, or ${((260 - 30) / 35).toFixed(1)} years without.`, height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'years', figure(svg, 'Cost per wear of a 260 coat resold for 30, worn 100 times a year, against how long it is kept (solid: 15 a year of upkeep; dashed: none). The flat line is a 70 coat replaced every 2 years. Worked out with the arithmetic copied from the Cost per use calculator.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
