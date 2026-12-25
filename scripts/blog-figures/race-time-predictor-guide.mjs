// Figure for src/blog/guides/race-time-predictor.md, made with the predictor's own code (src/lib/everyday/racepredict.ts: riegel, cameron, paceSec).
// Run: node scripts/blog-figures/race-time-predictor-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { MILE, riegel, cameron, paceSec, parseTime } from '../../src/lib/everyday/racepredict.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/race-time-predictor.md', import.meta.url);
const T1 = parseTime('27:30'), D1 = 5000; // the guide's made-up runner
const km = Array.from({ length: 42 }, (_, i) => i + 1).map((k) => Math.max(k, MILE / 1000)).concat([42.195]);
const ds = [...new Set(km.map((k) => +k.toFixed(3)))];
const minPerKm = (t, d) => +(paceSec(t, d, 1000) / 60).toFixed(3);
const r = ds.map((k) => minPerKm(riegel(T1, D1, k * 1000), k * 1000));
const c = ds.map((k) => minPerKm(cameron(T1, D1, k * 1000), k * 1000));
const gap = ds.map((k, i) => [k, Math.round((c[i] - r[i]) * 60 * k)]); // seconds between the two finish times
console.log(JSON.stringify(gap.filter(([k]) => [1.609, 5, 10, 21, 30, 42.195].includes(k))));
const mmss = (m) => `${Math.floor(m)}:${String(Math.round((m % 1) * 60)).padStart(2, '0')}`;
const svg = chart({
  title: 'Predicted pace from a 27:30 5 km', xLabel: 'Race distance (km)', yLabel: 'Pace (min per km)',
  series: [{ name: 'Riegel (k = 1.06)', kind: 'line', x: ds, y: r }, { name: 'Cameron', kind: 'line', x: ds, y: c, dash: '5 4' }],
  xDomain: [0, 43], yDomain: [4.8, 6.6], yFmt: mmss, vlines: [{ x: 21.0975, text: 'Half' }, { x: 42.195, text: 'Marathon', left: true }],
  desc: `From a 27:30 5 km, Riegel gives ${mmss(r.at(-1))} per km for the marathon and Cameron ${mmss(c.at(-1))}.`, height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'pace', figure(svg, 'Predicted average pace for every distance from 1 mile to the marathon, from one made-up 5 km of 27:30, using the predictor\'s riegel() and cameron() functions. Slower pace is higher on the chart.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
