// Figure for src/blog/guides/code-beautifier.md, made with the Code beautifier's own formatters (src/lib/dev/beautify.ts: beautifyJs, minifyJs).
// Run: node scripts/blog-figures/code-beautifier-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { beautifyJs, minifyJs } from '../../src/lib/dev/beautify.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/code-beautifier.md', import.meta.url);
const bytes = (s) => Buffer.byteLength(s, 'utf8');
// The worked example in the guide.
const EX = 'function price(items){let total=0;for(const it of items){if(it.qty>0){total+=it.qty*it.cost}}// add tax\nreturn total*1.13}';
const ex = { src: bytes(EX), min: bytes(minifyJs(EX)), two: bytes(beautifyJs(EX, { indent: 2 })), four: bytes(beautifyJs(EX, { indent: 4 })), tab: bytes(beautifyJs(EX, { indent: 'tab' })), lines: beautifyJs(EX, { indent: 2 }).split('\n').length };
console.log(JSON.stringify(ex));

// Nested blocks: if(a0){if(a1){ ... x++; ... }}, depth 1 to 12.
const nest = (d) => Array.from({ length: d }, (_, i) => `if(a${i}){`).join('') + 'x++;' + '}'.repeat(d);
const depth = Array.from({ length: 12 }, (_, i) => i + 1);
const row = (f) => depth.map((d) => bytes(f(nest(d))));
const four = row((s) => beautifyJs(s, { indent: 4 })), two = row((s) => beautifyJs(s, { indent: 2 })), tab = row((s) => beautifyJs(s, { indent: 'tab' })), min = row(minifyJs);
console.log(JSON.stringify({ four, two, tab, min }));
const svg = chart({
  title: 'File size of nested code, by indent style', xLabel: 'Blocks nested inside each other', yLabel: 'Bytes',
  series: [
    { name: '4 spaces', kind: 'line', x: depth, y: four },
    { name: '2 spaces', kind: 'line', x: depth, y: two },
    { name: 'Tab', kind: 'line', x: depth, y: tab },
    { name: 'Minified', kind: 'line', x: depth, y: min, dash: '5 4' },
  ],
  xDomain: [1, 12], yDomain: [0, 760],
  desc: `At 12 levels the same code is ${four[11]} bytes with 4-space indents, ${two[11]} with 2 spaces, ${tab[11]} with tabs and ${min[11]} minified.`, height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'depth', figure(svg, 'The same nested JavaScript run through the Code beautifier at each indent setting, and through Minify. Indent bytes grow with depth squared, because every line pays for every level above it. Worked out with the tool\'s own beautifyJs() and minifyJs().'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
