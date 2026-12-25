// Figure for src/blog/guides/ebook-reader.md, made with the E-book reader's reading-time maths
// (src/lib/docs/epub.ts: readingStats, 238 words a minute; Tool.astro shows the same Math.max(1, Math.round(words / 238))).
// Run: node scripts/blog-figures/ebook-reader-guide.mjs
import fs from 'node:fs';
import { readingStats } from '../../src/lib/docs/epub.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/ebook-reader.md', import.meta.url);
const words = Array.from({ length: 201 }, (_, i) => i * 50); // 0 to 10,000 words
const mins = words.map((w) => readingStats(w ? 'w '.repeat(w) : '').minutes);
const svg = chart({
  title: 'Minutes shown for one part of a book', xLabel: 'Words in the part', yLabel: 'Minutes shown',
  series: [{ name: 'Minutes', kind: 'line', x: words, y: mins }],
  xDomain: [0, 10000], yDomain: [0, 45],
  desc: `2,000 words show ${mins[40]} min, 5,000 words ${mins[100]} min and 10,000 words ${mins[200]} min; anything short shows at least 1 min.`, height: 260,
});
console.log(JSON.stringify({ w2000: mins[40], w5000: mins[100], w10000: mins[200], w0: mins[0] }));
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'minutes', figure(svg, 'The "about N min" line for parts of different lengths: words divided by 238 a minute, rounded, never less than 1. Worked out with readingStats() from the tool.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
