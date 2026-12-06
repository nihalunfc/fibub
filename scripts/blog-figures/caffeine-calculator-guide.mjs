// Figure for src/blog/guides/caffeine-calculator.md. The caffeine calculator's maths lives only inside
// src/tools/caffeine-calculator/Tool.astro, so its `at()` level function is copied here line for line
// (with the drinks and half-life passed in instead of read from the page).
// Run: node scripts/blog-figures/caffeine-calculator-guide.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/caffeine-calculator.md', import.meta.url);
// Copied from Tool.astro: const at = (h: number) => rows.reduce((s, r) => (r.t <= h ? s + r.mg * Math.pow(0.5, (h - r.t) / hl) : s), 0);
const level = (rows, hl) => (h) => rows.reduce((s, r) => (r.t <= h ? s + r.mg * Math.pow(0.5, (h - r.t) / hl) : s), 0);

const rows = [{ mg: 63, t: 7.5 }, { mg: 80, t: 15 }, { mg: 34, t: 19 }]; // espresso, energy drink, cola
const bed = 23.5;
const hours = Array.from({ length: 121 }, (_, i) => 6 + i * 0.2); // 06:00 to 06:00 next day
const hls = [3, 5, 7];
for (const hl of hls) console.log(`half-life ${hl} h: ${level(rows, hl)(bed).toFixed(1)} mg at bedtime`, rows.map((r) => (r.mg * Math.pow(0.5, (bed - r.t) / hl)).toFixed(1)));
console.log('total', rows.reduce((s, r) => s + r.mg, 0));
const hh = (h) => String(Math.round(h) % 24).padStart(2, '0') + ':00';
const svg = chart({
  title: 'Espresso 07:30, energy drink 15:00, cola 19:00', xLabel: 'Time of day', yLabel: 'Caffeine in the body (mg)',
  series: hls.map((hl, i) => ({ name: `Half-life ${hl} h`, kind: 'line', x: hours, y: hours.map((h) => +level(rows, hl)(h).toFixed(1)), dash: i === 1 ? undefined : i ? '2 3' : '6 4' })),
  xDomain: [6, 30], yDomain: [0, 120], xTicks: [6, 10, 14, 18, 22, 26, 30], xFmt: hh, vlines: [{ x: bed, text: 'bed 23:30', left: true }], height: 270,
  desc: `At 23:30 about ${level(rows, 5)(bed).toFixed(0)} mg is left with a 5-hour half-life, ${level(rows, 3)(bed).toFixed(0)} mg with 3 hours and ${level(rows, 7)(bed).toFixed(0)} mg with 7 hours.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'curve', figure(svg, 'Estimated caffeine in the body from 06:00 to 06:00 the next day for the student in the example (177 mg in all), at half-lives of 3, 5 and 7 hours, worked out with the calculator\'s own formula. An estimate, not medical advice.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
