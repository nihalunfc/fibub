// Figure for src/blog/guides/markdown-table-maker.md, made with the Markdown table maker's own code
// (src/lib/dev/mdtable.ts: toMarkdown, toHtml, toLatex). Grows the guide's example table one row at a time and counts
// the characters each output format needs.
// Run: node scripts/blog-figures/markdown-table-maker-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { register } from 'node:module';
// The library imports its neighbours without the .ts ending (as Astro allows); add it so plain Node can load it.
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, next) { try { return await next(s, c); } catch (e) { if (/^\\.{1,2}\\//.test(s) && !/\\.\\w+$/.test(s)) return next(s + '.ts', c); throw e; } }`));
const { toMarkdown, toHtml, toLatex } = await import('../../src/lib/dev/mdtable.ts');
const { chart, figure, inject } = await import('./svg.mjs');

const ART = new URL('../../src/blog/guides/markdown-table-maker.md', import.meta.url);
const head = ['Item', 'Qty', 'Price'];
const body = [['Notebook, A4 | lined', '3', '2.50'], ['Paper & card', '10', '0.80'], ['Stapler', '1', '7.25']];
const grid = (n) => ({ cells: [head, ...Array.from({ length: n }, (_, i) => body[i % 3])], aligns: ['l', 'c', 'r'] });
const x = Array.from({ length: 30 }, (_, i) => i + 1);
const md = x.map((n) => toMarkdown(grid(n), true, true).length);
const mdc = x.map((n) => toMarkdown(grid(n), true, false).length);
const html = x.map((n) => toHtml(grid(n), true).length);
const tex = x.map((n) => toLatex(grid(n), true).length);
console.log({ rows3: { md: md[2], mdc: mdc[2], html: html[2], tex: tex[2] }, rows30: { md: md[29], mdc: mdc[29], html: html[29], tex: tex[29] } });

const fig = chart({
  title: 'Characters needed for the same table', xLabel: 'Rows below the header', yLabel: 'Characters',
  series: [
    { name: 'HTML', kind: 'line', x, y: html },
    { name: 'Markdown, lined up', kind: 'line', x, y: md },
    { name: 'LaTeX', kind: 'line', x, y: tex },
    { name: 'Markdown, compact', kind: 'line', x, y: mdc, dash: '5 4' },
  ],
  xDomain: [1, 30], yDomain: [0, Math.ceil(html[29] / 1000) * 1000],
  desc: `With 30 rows the table takes ${html[29]} characters as HTML, ${md[29]} as lined-up Markdown, ${tex[29]} as LaTeX and ${mdc[29]} as compact Markdown.`, height: 290,
});
if (fs.existsSync(ART)) {
  let text = fs.readFileSync(ART, 'utf8');
  text = inject(text, 'size', figure(fig, `Figure 1. The worked example's three rows repeated to make tables of 1 to 30 rows, written by the tool's own toMarkdown, toHtml and toLatex. At 30 rows: HTML ${html[29]}, Markdown lined up ${md[29]}, LaTeX ${tex[29]}, Markdown compact ${mdc[29]} characters.`));
  fs.writeFileSync(ART, text);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
