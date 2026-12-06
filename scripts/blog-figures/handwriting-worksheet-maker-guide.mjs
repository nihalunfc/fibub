// Figure for src/blog/guides/handwriting-worksheet-maker.md, made with the worksheet maker's own layout code
// (src/lib/everyday/handwriting.ts: rowHeight, rowsPerPage, layout). Run: node scripts/blog-figures/handwriting-worksheet-maker-guide.mjs
import fs from 'node:fs';
import { rowHeight, rowsPerPage, layout } from '../../src/lib/everyday/handwriting.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/handwriting-worksheet-maker.md', import.meta.url);
const combos = [];
for (const guide of ['3', '4', 'wide']) for (const size of ['s', 'm', 'l']) combos.push({ guide, size, label: `${guide === 'wide' ? 'W' : guide}${size.toUpperCase()}` });
const a4 = combos.map((c) => rowsPerPage({ ...c, paper: 'a4' })), lt = combos.map((c) => rowsPerPage({ ...c, paper: 'letter' }));
combos.forEach((c, i) => console.log(c.label, rowHeight(c).toFixed(2), 'mm', 'A4', a4[i], 'Letter', lt[i]));
// Worked example: US Letter, 4-line large, three words, 2 blank rows after each.
const ex = layout({ title: '', name: true, lines: ['Sam', 'sun', 'sock'], guide: '4', size: 'l', style: 'dotted', font: 'print', across: true, blank: 2, fill: true, paper: 'letter' });
console.log('example: per page', ex.per, 'pages', ex.pages.length, ex.pages.map((p) => p.map((r) => r.text ?? '_').join(' ')));
const ex2 = layout({ title: '', name: true, lines: ['Sam', 'sun', 'sock'], guide: '4', size: 'm', style: 'dotted', font: 'print', across: true, blank: 1, fill: true, paper: 'letter' });
console.log('example 2: per page', ex2.per, 'pages', ex2.pages.length);
const x = combos.map((_, i) => i + 1);
const fig = chart({
  title: 'Rows that fit on one page', xLabel: 'Guide lines and size', yLabel: 'Rows a page',
  series: [{ name: 'A4', kind: 'dots', x, y: a4, size: 5 }, { name: 'US Letter', kind: 'dots', x: x.map((v) => v + 0.18), y: lt, size: 4 }],
  xTicks: x, xFmt: (t) => combos[t - 1]?.label ?? '', xDomain: [0.5, 9.7], yDomain: [0, 36],
  desc: `From ${Math.min(...lt)} rows (4-line large) to ${Math.max(...a4)} (wide ruled small on A4).`, height: 260,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'rows', figure(fig, 'Rows per page for every guide-line style (3 = 3-line, 4 = 4-line, W = wide ruled) and size (S, M, L), from the worksheet maker\'s own rowsPerPage(). Letter is 17.6 mm shorter than A4, so it loses a row or two on the denser layouts.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
