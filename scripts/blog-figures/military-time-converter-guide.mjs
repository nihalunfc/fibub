// Figure for src/blog/guides/military-time-converter.md, from src/lib/everyday/military-time-converter.ts.
// Run: node --experimental-transform-types scripts/blog-figures/military-time-converter-guide.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { to12, chart as day } from '../../src/lib/everyday/military-time-converter.ts';
const H = Array.from({ length: 24 }, (_, h) => h), y = H.map((h) => to12(h, 0).h12);
console.log(y.join(','), day()[0].say, day()[15].say);
const fig = chart({ title: 'The 12-hour clock repeats; the 24-hour clock does not', xLabel: '24-hour time (hour)', yLabel: 'Hour shown on a 12-hour clock',
  series: [{ name: 'Hour shown on a 12-hour clock', kind: 'step', x: H, y }], xDomain: [0, 23], yDomain: [0, 12], xTicks: [0, 3, 6, 9, 12, 15, 18, 21, 23], height: 280,
  desc: `Hours 0 and 12 both show as 12 (${y[0]} and ${y[12]}), and 7 appears at 7 and at 19 (${y[7]} and ${y[19]}).` });
const ART = new URL('../../src/blog/guides/military-time-converter.md', import.meta.url);
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'hours', figure(fig, "From to12() in the military time converter's code. Each 12-hour reading appears twice a day, once in the morning and once in the evening, so a 24-hour hour is needed to tell them apart."));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
