// Figure for src/blog/guides/insulation-calculator.md. The Insulation calculator's maths lives only inside
// src/tools/insulation-calculator/Tool.astro (calc()), so the lines it needs are copied here (metric mode).
// Run: node scripts/blog-figures/insulation-calculator-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/insulation-calculator.md', import.meta.url);
// Copied from Tool.astro: MAT rows are [name, R per inch, fixed R or null]; in metric the thickness is in mm (k = IN).
const RSI = 5.678263, IN = 25.4, k = IN;
const rOf = (m, t) => (m[2] !== null ? m[2] : (m[1] * t) / k);
const kwhFor = (r, area, hdd) => (RSI / r) * area * hdd * 24 / 1000;
const FILM_IN = ['Inside air film', 0, 0.68], FILM_OUT = ['Outside air film', 0, 0.17], GYP = ['Gypsum board (plasterboard)', 0.9, null];
const BLOWN = ['Fibreglass, blown loose-fill', 2.5, null], CELL = ['Cellulose, loose-fill', 3.7, null];

// Worked example (our own numbers): 80 m2 attic floor with 100 mm of old blown fibreglass, adding 200 mm of cellulose.
const layers = [[FILM_IN, 0], [GYP, 13], [BLOWN, 100], [FILM_OUT, 0]];
const parts = layers.map(([m, t]) => rOf(m, t)), R = parts.reduce((a, b) => a + b, 0);
const area = 80, hdd = 4000, eff = 250, price = 0.15;
const add = rOf(CELL, 200), R2 = R + add, a = kwhFor(R, area, hdd), b = kwhFor(R2, area, hdd), saved = a - b, money = (saved / (eff / 100)) * price;
console.log(JSON.stringify({ parts: parts.map((p) => +p.toFixed(2)), R: +R.toFixed(2), RSI: +(R / RSI).toFixed(2), U: +(RSI / R).toFixed(3), add: +add.toFixed(2), R2: +R2.toFixed(2), RSI2: +(R2 / RSI).toFixed(2), U2: +(RSI / R2).toFixed(3), a: Math.round(a), b: Math.round(b), saved: Math.round(saved), money: Math.round(money), wattsAt20: Math.round((RSI / R) * area * 20) }));

// Chart: yearly heat through the same attic as cellulose is added, 0 to 400 mm.
const mm = Array.from({ length: 41 }, (_, i) => i * 10);
const loss = mm.map((t) => Math.round(kwhFor(R + rOf(CELL, t), area, hdd)));
const steps = [0, 50, 100, 150, 200, 250, 300].map((t) => [t, Math.round(kwhFor(R + rOf(CELL, t), area, hdd) - kwhFor(R + rOf(CELL, t + 50), area, hdd))]);
const r49 = ((49 - R) / CELL[1]) * IN;
console.log(JSON.stringify({ steps, mmForR49: Math.round(r49) }));
const svg = chart({
  title: 'Heat lost through an 80 m² attic as insulation is added', xLabel: 'Cellulose added on top (mm)', yLabel: 'Heat lost a year (kWh)',
  series: [{ name: 'Heat lost', kind: 'line', x: mm, y: loss }],
  xDomain: [0, 400], yDomain: [0, 4200], vlines: [{ x: Math.round(r49), text: 'R 49 reached' }],
  desc: `The first 50 mm of cellulose saves ${steps[0][1]} kWh a year; going from 250 to 300 mm saves only ${steps[5][1]} kWh.`, height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'returns', figure(svg, 'Yearly heat lost through an 80 m² attic floor (100 mm of old blown fibreglass) at 4,000 °C·days as cellulose is added on top. Each extra 50 mm saves less than the one before. Worked out with the arithmetic copied from the Insulation calculator.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
