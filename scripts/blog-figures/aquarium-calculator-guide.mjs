// Figure for src/blog/guides/aquarium-calculator.md, made with the calculator's own maths
// (src/lib/everyday/aquarium-calculator.ts: footprint, aquarium, heaterWatts, HEATERS).
// Run: node --experimental-transform-types scripts/blog-figures/aquarium-calculator-guide.mjs
import fs from 'node:fs';
import { footprint, aquarium, heaterWatts, HEATERS, GAL_L, IN_CM, LB_KG } from '../../src/lib/everyday/aquarium-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/aquarium-calculator.md', import.meta.url);
const U = IN_CM, foot = footprint('rect', 36 * U, 18 * U);
const r = aquarium({ foot, height: 16 * U, gap: 1 * U, subDepth: 2 * U, decorPct: 8 });
const dT = ((77 - 70) * 5) / 9, w = heaterWatts(r.real, dT);
console.log({ rim: r.gross.toFixed(1), rimGal: (r.gross / GAL_L).toFixed(1), waterline: r.atWaterline.toFixed(1), sub: r.sub.toFixed(1), displaced: r.displaced.toFixed(1), decor: r.decor.toFixed(1), real: r.real.toFixed(1), gal: (r.real / GAL_L).toFixed(1), lb: (r.weightKg / LB_KG).toFixed(0), kg: r.weightKg.toFixed(0), dT: dT.toFixed(1), watts: w.toFixed(0), heater: HEATERS.find((x) => x >= w), filter: (r.real * 4).toFixed(0), filterGal: (r.real * 4 / GAL_L).toFixed(0), change: (r.real / 4).toFixed(1), stock: (r.real / GAL_L * 0.5).toFixed(1) });
const depths = Array.from({ length: 17 }, (_, i) => i * 0.25);
const heights = [12, 16, 21];
const series = heights.map((h, i) => ({ name: `${h} in tall`, kind: 'line', x: depths, y: depths.map((d) => { const a = aquarium({ foot, height: h * U, gap: 1 * U, subDepth: d * U, decorPct: 8 }); return +(100 * a.real / a.gross).toFixed(1); }), dash: i === 1 ? undefined : i ? '2 3' : '6 4' }));
console.log(series.map((s) => [s.name, s.y[8]]));
const svg = chart({
  title: 'Real water as a share of the rim volume', xLabel: 'Gravel depth (inches)', yLabel: 'Real water (% of rim volume)',
  series, xDomain: [0, 4], yDomain: [65, 95], height: 260,
  desc: `With 2 inches of gravel, 8% decor and a 1 inch gap, a 36 x 18 inch tank keeps ${series[0].y[8]}% of its rim volume at 12 inches tall, ${series[1].y[8]}% at 16 and ${series[2].y[8]}% at 21.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'share', figure(svg, 'Real water left in a 36 x 18 inch tank, as a percent of its full-to-the-rim volume, for gravel from 0 to 4 inches deep, a 1 inch gap and 8% decor, at three heights. Worked out with the calculator\'s own functions and its 60% displacement rule of thumb.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
