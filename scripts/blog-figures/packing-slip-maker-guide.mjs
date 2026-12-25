// Figure for src/blog/guides/packing-slip-maker.md, made with the Packing slip maker's own code (src/lib/docs/packing-slip-maker.ts: slipsFromCsv, units).
// Run: node --experimental-transform-types --no-warnings scripts/blog-figures/packing-slip-maker-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { registerHooks } from 'node:module';
// The libs import siblings without an extension (fine for the site's bundler); let Node find the .ts file too.
registerHooks({ resolve(s, c, next) { try { return next(s, c); } catch (e) { if (/^\.\.?\//.test(s) && !/\.\w+$/.test(s)) return next(s + '.ts', c); throw e; } } });
const { slipsFromCsv, units } = await import('../../src/lib/docs/packing-slip-maker.ts');
const { chart, figure, inject } = await import('./svg.mjs');
const ART = new URL('../../src/blog/guides/packing-slip-maker.md', import.meta.url);

// Our made-up CSV: 24 item rows spread over 8 order numbers (rows of one order are not next to each other, on purpose).
const items = [['Notebook', 'NB-1'], ['Pen', 'PN-2'], ['Stapler', 'ST-3'], ['Folder', 'FD-4'], ['Tape', 'TP-5']];
const rowsPerOrder = [1, 2, 3, 5, 2, 4, 1, 6]; // 24 rows
const rows = [];
rowsPerOrder.forEach((n, o) => { for (let k = 0; k < n; k++) { const it = items[(o + k) % items.length]; rows.push(`${5001 + o},Customer ${o + 1},${it[0]},${it[1]},${((o + k) % 4) + 1}`); } });
const shuffled = rows.map((r, i) => [r, (i * 7) % rows.length]).sort((a, b) => a[1] - b[1]).map((r) => r[0]);
const csv = 'order,customer,description,sku,qty\n' + shuffled.join('\n');
const { slips, problem } = slipsFromCsv(csv);
const noOrder = slipsFromCsv('number,description\n1,Pen').problem;
console.log(JSON.stringify({ rows: rows.length, slips: slips.length, problem, noOrder, perSlip: slips.map((s) => [s.number, s.lines.length, units(s)]) }));
const x = slips.map((_, i) => i + 1);
const svg = chart({
  title: 'What one CSV of 24 rows turns into', xLabel: 'Slip (order number)', yLabel: 'Count on the slip',
  series: [
    { name: 'Lines', kind: 'dots', x, y: slips.map((s) => s.lines.length), size: 5 },
    { name: 'Total units', kind: 'dots', x, y: slips.map((s) => units(s)), size: 5, colour: 'var(--c-tools)' },
  ],
  xTicks: x, xFmt: (t) => String(slips[t - 1]?.number ?? ''), xDomain: [0.5, slips.length + 0.5], yDomain: [0, Math.ceil(Math.max(...slips.map((s) => units(s))) / 10) * 10],
  desc: `slipsFromCsv() turned ${rows.length} item rows into ${slips.length} slips, one per order number, with 1 to 6 lines each.`, height: 280,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'grouping', figure(svg, 'A made-up CSV of 24 item rows with the orders mixed up, read by slipsFromCsv(). Rows are grouped by order number, so 8 slips come out; each dot pair shows how many lines and how many units that slip lists.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
}
