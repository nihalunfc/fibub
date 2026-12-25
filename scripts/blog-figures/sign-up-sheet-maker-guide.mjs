// Figure for src/blog/guides/sign-up-sheet-maker.md, made with the Sign-up sheet maker's own code
// (src/lib/docs/signup.ts: rowLabels and signupPdf). Builds real PDFs of 10 to 300 rows on A4 and US Letter and counts
// their pages with pdf-lib.
// Run: node scripts/blog-figures/sign-up-sheet-maker-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { register } from 'node:module';
// The library imports its neighbours without the .ts ending (as Astro allows); add it so plain Node can load it.
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, next) { try { return await next(s, c); } catch (e) { if (/^\\.{1,2}\\//.test(s) && !/\\.\\w+$/.test(s)) return next(s + '.ts', c); throw e; } }`));
const { rowLabels, signupPdf } = await import('../../src/lib/docs/signup.ts');
const { PDFDocument } = await import('pdf-lib');
const { chart, figure, inject } = await import('./svg.mjs');

const ART = new URL('../../src/blog/guides/sign-up-sheet-maker.md', import.meta.url);
// The worked example: food bank shifts, 08:00 to 14:30 in 45-minute slots, 2 spots each, 3 extra rows.
const ex = { title: 'Food bank volunteers', note: 'Saturday, hall entrance', mode: 'slots', start: '08:00', end: '14:30', len: 45, items: '', spots: 2, extra: 3, cols: ['Name', 'Phone', 'Notes'], paper: 'letter' };
const exRows = rowLabels(ex).labels;
console.log('example rows', exRows.length, [...new Set(exRows.filter(Boolean))].length, 'slots, last', exRows.filter(Boolean).at(-1));

const pages = async (n, paper) => {
  const s = { ...ex, mode: 'items', items: Array.from({ length: n }, (_, i) => `Item ${i + 1}`).join('\n'), spots: 1, extra: 0, paper };
  return (await PDFDocument.load((await signupPdf(s)).bytes)).getPageCount();
};
const x = Array.from({ length: 30 }, (_, i) => (i + 1) * 10);
const a4 = [], lt = [];
for (const n of x) { a4.push(await pages(n, 'a4')); lt.push(await pages(n, 'letter')); }
// Rows that fit on page 1 and on later pages.
let first = { a4: 0, letter: 0 };
for (const p of ['a4', 'letter']) for (let n = 1; n < 80; n++) if ((await pages(n, p)) === 1) first[p] = n;
console.log({ first, a4: a4.join(' '), letter: lt.join(' '), ex: { a4: await pages(21, 'a4') } });

const fig = chart({
  title: 'Pages in the PDF as the sheet grows', xLabel: 'Rows on the sheet', yLabel: 'Pages',
  series: [{ name: 'A4', kind: 'dots', x, y: a4, size: 3.2 }, { name: 'US Letter', kind: 'dots', x, y: lt, size: 2.4 }],
  xDomain: [10, 300], yDomain: [0, Math.max(...a4, ...lt) + 1], yTicks: Array.from({ length: Math.max(...a4, ...lt) + 2 }, (_, i) => i),
  desc: `A4 fits ${first.a4} rows on the first page and US Letter ${first.letter}; 300 rows take ${a4.at(-1)} A4 pages or ${lt.at(-1)} Letter pages.`, height: 280,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'pages', figure(fig, `Figure 1. Real PDFs made by the tool's own signupPdf() with a title, a one-line note and three columns, counted with pdf-lib. The first page holds ${first.a4} rows on A4 and ${first.letter} on US Letter; 300 rows (the most the page allows) take ${a4.at(-1)} and ${lt.at(-1)} pages.`));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
