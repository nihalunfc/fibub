// Figure for src/blog/guides/mock-data-maker.md, made with the Mock data maker's own generator (src/lib/dev/mock.ts: generate, FIRST, LAST).
// Run: node scripts/blog-figures/mock-data-maker-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { generate, COLS, FIRST, LAST } from '../../src/lib/dev/mock.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/mock-data-maker.md', import.meta.url);
const cols = COLS.map((c) => ({ ...c, on: ['id', 'full', 'email'].includes(c.id) }));
const POOL = FIRST.length * LAST.length; // 40 x 40 = 1,600 possible full names
const rows = Array.from({ length: 41 }, (_, i) => i * 100);
const data = generate(cols, { rows: 4000, seed: 'fibub', from: '2026-01-01', to: '2026-12-31', min: 1, max: 100 });
const distinct = (key, n) => new Set(data.slice(0, n).map((r) => r[key])).size;
const names = rows.map((n) => distinct('full_name', n));
const expected = rows.map((n) => +(POOL * (1 - (1 - 1 / POOL) ** n)).toFixed(1));
const emails = rows.map((n) => n - distinct('email', n));

const svg = chart({
  title: 'Distinct full names as the row count grows (seed fibub)', xLabel: 'Rows made', yLabel: 'Different full names',
  series: [
    { name: 'Tool output', kind: 'dots', x: rows, y: names, size: 2.6 },
    { name: 'Expected for 1,600 names', kind: 'line', x: rows, y: expected, dash: '5 4' },
  ],
  xDomain: [0, 4000], yDomain: [0, 1700], hlines: [{ y: POOL, text: '1,600 possible names' }],
  desc: `With 40 first and 40 last names, ${names[10]} of 1,000 rows have different full names and ${names[40]} of 4,000.`, height: 280,
});
console.log(JSON.stringify({ at: Object.fromEntries(rows.filter((n) => [100, 500, 1000, 2000, 4000].includes(n)).map((n, i) => [n, [distinct('full_name', n), (POOL * (1 - (1 - 1 / POOL) ** n)).toFixed(0), n - distinct('email', n)]])) }));
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'names', figure(svg, 'Distinct full names in the first N rows made with the seed fibub (dots), against the number expected when every row picks one of 1,600 names at random (dashed). Worked out with the tool\'s own generate() function.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
