// Figure for src/blog/guides/meta-tag-maker.md, made with the Meta tag maker's own code (src/lib/dev/meta.ts: buildMeta).
// Run: node scripts/blog-figures/meta-tag-maker-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { buildMeta } from '../../src/lib/dev/meta.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/meta-tag-maker.md', import.meta.url);
// The tool's defaults (charset, viewport, large image previews on), then our example page filled in one field at a time.
const empty = { title: '', desc: '', url: '', site: '', image: '', imageAlt: '', lang: '', robots: 'index', follow: 'follow', bigImage: true, ogType: 'article', card: 'summary_large_image', handle: '', theme: '', viewport: true, charset: true };
const steps = [
  ['Empty', {}],
  ['+ title', { title: "How to feed a sourdough starter: a beginner's schedule" }],
  ['+ description', { desc: 'Feed your starter once a day at room temperature, or once a week in the fridge. Ratios, timings and signs it is ready to bake with.' }],
  ['+ address', { url: 'https://example.com/sourdough/feeding/' }],
  ['+ site name', { site: 'Crumb Notes' }],
  ['+ image', { image: 'https://example.com/sourdough/share.jpg' }],
  ['+ image text', { imageAlt: 'A jar of bubbly starter' }],
];
let cur = { ...empty };
const rows = steps.map(([n, add]) => { cur = { ...cur, ...add }; return { n, lines: buildMeta(cur).split('\n').length }; });
console.log(JSON.stringify(rows));
const svg = chart({
  title: 'Lines of tags written as the form fills up', xLabel: 'Field added', yLabel: 'Lines of HTML',
  series: [{ name: 'Lines', kind: 'line', x: rows.map((_, i) => i + 1), y: rows.map((r) => r.lines) }, { name: 'Lines', noLegend: true, kind: 'dots', x: rows.map((_, i) => i + 1), y: rows.map((r) => r.lines), size: 4, colour: 'var(--c-blog)' }],
  xTicks: rows.map((_, i) => i + 1), xFmt: (t) => (rows[t - 1]?.n ?? '').replace('description', 'descr.'), xDomain: [0.5, 7.5], yDomain: [0, 20], yTicks: [0, 5, 10, 15, 20],
  desc: rows.map((r) => `${r.n}: ${r.lines} lines`).join(', '), height: 260, width: 600,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'lines', figure(svg, 'Lines written by buildMeta() for the sourdough example, adding one field at a time, with the tool\'s default settings. Recomputed with the tool\'s own code.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
