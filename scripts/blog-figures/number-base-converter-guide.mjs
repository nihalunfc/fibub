// Figure for src/blog/guides/number-base-converter.md, made with the converter's own size table (src/lib/dev/bases.ts: SIZE_UNITS).
// Run: node scripts/blog-figures/number-base-converter-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { SIZE_UNITS } from '../../src/lib/dev/bases.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/number-base-converter.md', import.meta.url);
const bits = (id) => SIZE_UNITS.find((u) => u.id === id).bits;
const pairs = [['KB', 'KiB'], ['MB', 'MiB'], ['GB', 'GiB'], ['TB', 'TiB']];
// How much smaller "1 decimal unit" looks when shown in binary units, in %.
const gap = pairs.map(([d, b]) => +((1 - bits(d) / bits(b)) * 100).toFixed(2));
console.log(JSON.stringify(pairs.map((p, i) => [p[0], gap[i]])));
const svg = chart({
  title: 'How much smaller a decimal size looks in binary units', xLabel: 'Prefix', yLabel: 'Shortfall (%)',
  series: [{ name: 'gap', kind: 'line', x: [1, 2, 3, 4], y: gap }, { name: '', kind: 'dots', x: [1, 2, 3, 4], y: gap, size: 4, noLegend: true, colour: 'var(--c-blog)' }],
  xTicks: [1, 2, 3, 4], xFmt: (t) => pairs[t - 1][0] + ' vs ' + pairs[t - 1][1], xDomain: [0.6, 4.4], yDomain: [0, 10],
  desc: `1 KB is ${gap[0]}% less than 1 KiB, 1 MB ${gap[1]}%, 1 GB ${gap[2]}% and 1 TB ${gap[3]}% less than its binary partner.`, height: 250,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'gap', figure(svg, 'The shortfall when a decimal unit (1,000 steps) is shown in binary units (1,024 steps), from the converter\'s own size table. It grows by about 2.3 points with each prefix.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
