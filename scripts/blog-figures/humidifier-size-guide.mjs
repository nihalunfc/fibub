// Figure for src/blog/guides/humidifier-size.md, made with the tool's own maths (src/lib/everyday/humidifier-size.ts).
// Run: node --experimental-transform-types scripts/blog-figures/humidifier-size-guide.mjs
import fs from 'node:fs';
import { need, fToC, TIGHTNESS, SQFT, FT } from '../../src/lib/everyday/humidifier-size.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/humidifier-size.md', import.meta.url);
const volM3 = 1000 * 9 * FT ** 3;
const gal = (ach, tOut, target = 40) => need({ volumeM3: volM3, ach, inC: fToC(68), targetRh: target, outC: fToC(tOut), outRh: 70 }).galDay;
for (const t of TIGHTNESS) console.log(t.id, gal(t.ach, 10).toFixed(2), need({ volumeM3: volM3, ach: t.ach, inC: fToC(68), targetRh: 40, outC: fToC(10), outRh: 70 }).litresDay.toFixed(1));
console.log('avg 40F', gal(0.6, 40).toFixed(2), 'avg -10F', gal(0.6, -10).toFixed(2), 'avg 10F 30%', gal(0.6, 10, 30).toFixed(2), volM3.toFixed(1));
const T = Array.from({ length: 13 }, (_, i) => -10 + i * 5);
const fig = chart({
  title: 'Water a 1,000 sq ft home loses, by outdoor cold', xLabel: 'Outdoor temperature (°F), 70% humidity', yLabel: 'US gallons a day',
  series: TIGHTNESS.map((t, i) => ({ name: t.id[0].toUpperCase() + t.id.slice(1), kind: 'line', x: T, y: T.map((x) => +gal(t.ach, x).toFixed(2)), dash: i === 0 ? '5 4' : undefined })),
  xDomain: [-10, 50], yDomain: [0, 12], height: 290,
  desc: `Water lost to dry air rises as it gets colder outside. At 10 °F an average house at 40% needs ${gal(0.6, 10).toFixed(1)} gallons a day, a tight one ${gal(0.35, 10).toFixed(1)} and a loose one ${gal(1, 10).toFixed(1)}.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'cold', figure(fig, 'US gallons a day from need() in src/lib/everyday/humidifier-size.ts for 1,000 sq ft with a 9 ft ceiling, kept at 68 °F and 40% humidity, with outdoor air at 70% humidity. The lines fall to near zero around 50 °F because mild outdoor air already holds nearly as much water as the target.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
