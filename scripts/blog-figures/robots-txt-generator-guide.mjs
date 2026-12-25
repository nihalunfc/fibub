// Figure for src/blog/guides/robots-txt-generator.md, made with the generator's own code (src/lib/web/robots.ts: buildSitemap).
// Run: node scripts/blog-figures/robots-txt-generator-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { buildSitemap } from '../../src/lib/web/robots.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/robots-txt-generator.md', import.meta.url);
const N = 50000, site = 'https://www.riverbakery.example';
// Size of a 50,000-entry sitemap (each with a lastmod date) for address lengths from 40 to 2,000 characters.
const lens = [40, 100, 200, 400, 600, 800, 1000, 1200, 1500, 2000];
const mb = lens.map((L) => {
  const pad = 'p'.repeat(Math.max(1, L - site.length - 8));
  const entries = Array.from({ length: N }, (_, i) => ({ loc: `${site}/${pad}${String(i).padStart(6, '0')}`, lastmod: '2026-12-01' }));
  return +(Buffer.byteLength(buildSitemap(entries)) / 1e6).toFixed(2);
});
console.log(JSON.stringify(lens.map((l, i) => [l, mb[i]])));
const svg = chart({
  title: 'Size of a 50,000-page sitemap.xml', xLabel: 'Average address length (characters)', yLabel: 'File size (MB)',
  series: [{ name: 'buildSitemap()', kind: 'line', x: lens, y: mb }, { name: '', kind: 'dots', x: lens, y: mb, noLegend: true, colour: 'var(--c-blog)' }],
  xDomain: [0, 2000], yDomain: [0, 110], hlines: [{ y: 50, text: '50 MB limit' }],
  desc: `A 50,000-entry sitemap is ${mb[0]} MB with 40-character addresses and reaches 50 MB only when addresses average more than about 930 characters.`, height: 260,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'size', figure(svg, 'Sitemap size for 50,000 pages, each with a lastmod date, measured from the XML the generator writes. The dashed line is the 50 MB limit per file in the sitemaps.org protocol.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
