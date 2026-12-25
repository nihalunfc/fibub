// Figure for src/blog/guides/sweat-rate-calculator.md.
// The Sweat rate calculator keeps its maths inside src/tools/sweat-rate-calculator/Tool.astro, so the lines marked
// "copied" are taken from that file's calc() and run here in Node. Run: node scripts/blog-figures/sweat-rate-calculator-guide.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/sweat-rate-calculator.md', import.meta.url);
function calc(pre, post, drunk, urine, min, sh = 80) {
  const lostKg = pre - post, hours = min / 60;            // copied
  const sweat = lostKg + drunk - urine;                   // copied
  const rate = sweat / hours, pct = (lostKg / pre) * 100; // copied
  const perH = rate * (sh / 100);                         // copied
  const nextLoss = Math.max(0, (rate - perH) * hours / pre * 100); // copied (plan line)
  return { lostKg, sweat, rate, pct, perH, nextLoss, after: [lostKg * 1.25, lostKg * 1.5] };
}
// Our worked example: 58.4 kg before, 57.6 kg after, 600 mL drunk, 100 mL urine, 75 minutes.
console.log(JSON.stringify(calc(58.4, 57.6, 0.6, 0.1, 75)));
// Chart: a made-up 65 kg runner with a 1.2 L/h sweat rate. Loss after t hours when drinking a share of the sweat rate,
// using the same (rate - perH) * hours / pre * 100 as the tool's plan line.
const PRE = 65, RATE = 1.2, mins = Array.from({ length: 37 }, (_, i) => i * 5);
const loss = (share) => mins.map((m) => +((RATE - RATE * share / 100) * (m / 60) / PRE * 100).toFixed(3));
const svg = chart({
  title: 'A 65 kg runner sweating 1.2 L an hour', xLabel: 'Minutes of exercise', yLabel: 'Body mass lost (%)',
  series: [
    { name: 'Drinks nothing', kind: 'line', x: mins, y: loss(0) },
    { name: 'Drinks 50%', kind: 'line', x: mins, y: loss(50) },
    { name: 'Drinks 80%', kind: 'line', x: mins, y: loss(80) },
  ],
  hlines: [{ y: 2, text: '2% guide' }], xDomain: [0, 180], yDomain: [0, 3.5],
  desc: `Drinking nothing, the runner passes 2% after about ${Math.round(2 / 100 * PRE / RATE * 60)} minutes; drinking 80% of sweat, the loss after 3 hours is ${loss(80).at(-1).toFixed(2)}%.`, height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'loss', figure(svg, 'Share of body mass lost over a long session for a made-up runner (65 kg, 1.2 L of sweat an hour) who drinks nothing, half or 80% of the sweat rate. The dashed line is the 2% guide. Worked out with the formula copied from the tool; an estimate, not medical advice.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB', Math.round(2 / 100 * PRE / RATE * 60), loss(50).at(-1), loss(80).at(-1));
