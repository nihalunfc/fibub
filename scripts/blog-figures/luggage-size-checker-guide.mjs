// Figure for src/blog/guides/luggage-size-checker.md, made with the Luggage size checker's own code and data
// (src/lib/everyday/luggage-size-checker.ts: AIRLINES, judge, overBy).
// Run: node scripts/blog-figures/luggage-size-checker-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { AIRLINES, judge, overBy, toCm } from '../../src/lib/everyday/luggage-size-checker.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/luggage-size-checker.md', import.meta.url);
const bag = { dims: [56, 36, 23], kg: 9.5 };
for (const a of AIRLINES.filter((x) => x.checked)) console.log(a.name, '|', judge(bag, a.cabin).text, '|', judge(bag, a.personal).text, '|', judge(bag, a.hold).text);
console.log('22x14x9 in =', [22, 14, 9].map((v) => toCm(v, 'in').toFixed(2)).join(' x '));
// Worst side for each airline with a confirmed cabin box: positive = cm over, negative = cm to spare on the tightest pair.
const rows = AIRLINES.filter((a) => a.checked && a.cabin?.size).map((a) => {
  const s = [...a.cabin.size].sort((x, y) => y - x), b = [...bag.dims].sort((x, y) => y - x);
  const worst = Math.max(...s.map((v, i) => b[i] - v));
  if (Math.max(...overBy(bag.dims, a.cabin.size)) !== Math.max(0, worst)) throw new Error('overBy mismatch for ' + a.name);
  return { name: a.name, worst };
});
console.log(JSON.stringify(rows));
const short = { 'Air Canada': 'Air Can.', 'WestJet': 'WestJet', 'American Airlines': 'American', 'Delta Air Lines': 'Delta', 'British Airways': 'BA', 'Jet2': 'Jet2', 'Air India': 'Air India', 'Emirates': 'Emirates' };
const svg = chart({
  title: 'A 56 x 36 x 23 cm bag against eight cabin limits', xLabel: 'Airline (confirmed cabin size)', yLabel: 'Worst side: cm over (+) or under (−)',
  series: [{ name: 'Worst side', kind: 'dots', x: rows.map((_, i) => i + 1), y: rows.map((r) => r.worst), size: 5 }],
  xTicks: rows.map((_, i) => i + 1), xFmt: (t) => short[rows[t - 1]?.name] ?? '', xDomain: [0.5, rows.length + 0.5], yDomain: [-2, 4], yTicks: [-2, -1, 0, 1, 2, 3, 4],
  hlines: [{ y: 0, text: 'exact fit' }],
  desc: rows.map((r) => `${r.name} ${r.worst > 0 ? '+' : ''}${r.worst} cm`).join(', '), height: 270, width: 600,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'cabin', figure(svg, 'For each airline with a confirmed cabin box size (checked 2026-12-05), the largest amount by which one of the bag\'s sorted sides exceeds the matching limit; zero or below fits. Size only, weight left out. Worked out with the tool\'s own overBy() and AIRLINES table.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
