// Figure for src/blog/guides/data-usage-calculator.md, from src/lib/everyday/data-usage-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/data-usage-calculator-guide.mjs
import fs from 'node:fs';
import { monthly } from '../../src/lib/everyday/data-usage-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/data-usage-calculator.md', import.meta.url);
const H = [0, 0.5, 1, 1.5, 2, 2.5];
const gb = (id) => H.map((h) => +monthly({ hours: { [id]: h } }).total.toFixed(1));
const sd = gb('video-sd'), hd = gb('video-hd'), uhd = gb('video-4k');
console.log(sd.join(), hd.join(), uhd.join());
const fig = chart({
  title: 'Video data per month by quality', xLabel: 'Hours of video a day', yLabel: 'GB a month (one person)',
  series: [{ name: 'Standard (SD)', kind: 'line', x: H, y: sd }, { name: 'HD', kind: 'line', x: H, y: hd }, { name: '4K', kind: 'line', x: H, y: uhd }],
  xDomain: [0, 2.5], yDomain: [0, 550], hlines: [{ y: 100, text: '100 GB plan' }], height: 290,
  desc: `One person watching 2 hours a day uses ${sd[4]} GB a month in standard quality, ${hd[4]} in HD and ${uhd[4]} in 4K.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'video', figure(fig, `From monthly() in the data usage calculator with its default rates (0.7, 3 and 7 GB an hour) over 30 days. Doubling the quality step multiplies the data, so 2 hours a day of HD is ${hd[4]} GB, already more than a 100 GB plan.`));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
