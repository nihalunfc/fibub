// Figure for src/blog/guides/side-effect-diary.md: a made-up 21-day temperature record with the fever line, flagged by
// flags() and FEVER_C in src/lib/health/chemo.ts. Run: node scripts/blog-figures/side-effect-diary-guide.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { flags, toC, FEVER_C } from '../../src/lib/health/chemo.ts';

const ART = new URL('../../src/blog/guides/side-effect-diary.md', import.meta.url);
// Made up: mostly °C, day 10 typed in °F as the person did.
const temps = [36.6, 36.8, 36.7, 36.6, 36.9, 36.7, 37.0, 37.1, 37.4, 100.6, 37.9, 37.2, 36.9, 36.8, 36.7, 36.8, 36.6, 36.7, 36.6, 36.8, 36.7];
const days = temps.map((_, i) => i + 1);
const c = temps.map((t) => +toC(t).toFixed(2));
const flagged = days.filter((d, i) => flags({ date: '', temp: temps[i], scores: {}, note: '' }).length > 0);
const svg = chart({
  title: 'Temperature over one cycle', xLabel: 'Day of cycle', yLabel: 'Temperature (°C)',
  series: [{ name: 'Temperature', kind: 'line', x: days, y: c }, { name: 'Flagged by the tool', kind: 'dots', x: flagged, y: flagged.map((d) => c[d - 1]) }],
  xDomain: [0, 22], yDomain: [36, 39], hlines: [{ y: FEVER_C, text: '38.0 °C, call now' }], bands: [{ x0: 7, x1: 14, text: 'counts usually lowest' }],
  desc: `Temperatures stay near 36.7 °C except day 10, typed as 100.6 °F, which the tool converts to ${c[9]} °C and flags.`, height: 270,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'temp', figure(svg, `A made-up diary: one temperature a day for 21 days. The tool converts °F to °C (100.6 °F is ${c[9]} °C) and flags day ${flagged.join(', ')} at or above ${FEVER_C.toFixed(1)} °C. Not medical advice.`));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB', flagged, c[9]);
