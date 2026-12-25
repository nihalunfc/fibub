// Figure for src/blog/guides/excel-formula-helper.md, made with the Excel formula helper's own builder (src/lib/web/excel.ts: build).
// Run: node scripts/blog-figures/excel-formula-helper-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { build } from '../../src/lib/web/excel.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/excel-formula-helper.md', import.meta.url);
// Our grading example: C2 >= 85 Distinction, >= 65 Merit, >= 50 Pass, else Fail. Use the first 1, 2 or 3 tests.
const tests = [['85', 'Distinction'], ['65', 'Merit'], ['50', 'Pass']];
const rows = [1, 2, 3].map((n) => {
  const v = { cell: 'C2', else: 'Fail' };
  for (const i of [1, 2, 3]) { v[`op${i}`] = '>='; v[`cmp${i}`] = i <= n ? tests[i - 1][0] : ''; v[`res${i}`] = i <= n ? tests[i - 1][1] : ''; }
  const b = build('ifs', v);
  const opens = (s) => (s.match(/\(/g) || []).length;
  return { n, ifs: b.formula, old: b.older, ifsB: opens(b.formula), oldB: opens(b.older) };
});
console.log(rows);
const fig = chart({
  title: 'Brackets to balance as grade bands are added', xLabel: 'Number of tests', yLabel: 'Opening brackets',
  series: [
    { name: 'IFS', kind: 'line', x: rows.map((r) => r.n), y: rows.map((r) => r.ifsB) },
    { name: 'Nested IF (older Excel)', kind: 'line', x: rows.map((r) => r.n), y: rows.map((r) => r.oldB) },
  ],
  xDomain: [1, 3], yDomain: [0, 4], xTicks: [1, 2, 3], yTicks: [0, 1, 2, 3, 4], height: 240,
  desc: 'IFS keeps one pair of brackets however many tests it has; the nested IF version adds a pair for every test, 1, 2 then 3.',
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'brackets', figure(fig, 'Figure 1. The grading formula built by the Excel formula helper with 1, 2 and 3 tests. IFS stays at one pair of brackets; the older nested IF needs one more pair per test, which is where most "missing bracket" errors come from.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
