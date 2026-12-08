// Figure for src/blog/guides/powerlifting-score.md, made with the Powerlifting score tool's maths (src/lib/everyday/powerlifting-score.ts).
// Run: node --experimental-transform-types scripts/blog-figures/powerlifting-score-guide.mjs
import fs from 'node:fs';
import { wilksCoef, dotsCoef, glCoef, score } from '../../src/lib/everyday/powerlifting-score.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/powerlifting-score.md', import.meta.url);
for (const [t, b, s] of [[600, 83, 'male'], [400, 63, 'female'], [500, 74, 'male'], [500, 93, 'male']]) { const r = score(t, b, 'kg', s, 'classic', 'total'); console.log(t, b, s, r.gl.toFixed(2), r.dots.toFixed(2), r.wilks.toFixed(2)); }
// What a 500 kg total is worth at each bodyweight (men, classic), by each formula, as a share of its value at 83 kg.
const BW = Array.from({ length: 19 }, (_, i) => 55 + i * 5); // 55 to 145
const rel = (f) => BW.map((b) => +(100 * f(b) / f(83)).toFixed(1));
const series = [
  { name: 'IPF GL', kind: 'line', x: BW, y: rel((b) => glCoef('male', 'classic', 'total', b)) },
  { name: 'DOTS', kind: 'line', x: BW, y: rel((b) => dotsCoef('male', b)) },
  { name: 'Wilks (2020)', kind: 'line', x: BW, y: rel((b) => wilksCoef('male', b)), dash: '5 4' },
];
const fig = chart({
  title: 'What a lighter or heavier lifter\'s kilos are worth', xLabel: 'Bodyweight (kg, men, classic)', yLabel: 'Multiplier, 83 kg = 100', series,
  xDomain: [55, 145], yDomain: [60, 190], hlines: [{ y: 100, text: '83 kg' }], height: 300,
  desc: `Each formula's multiplier shrinks as bodyweight rises. At 55 kg a kilo counts about ${series[1].y[0]} per cent of an 83 kg lifter's kilo (DOTS), and at 145 kg about ${series[1].y[18]} per cent.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'multiplier', figure(fig, 'The multiplier from wilksCoef(), dotsCoef() and glCoef() in the Powerlifting score tool, shown relative to its value at 83 kg for men. DOTS and Wilks track each other closely; IPF GL agrees from about 85 to 100 kg but values very light lifters less (124 against about 134 at 55 kg), which is why only scores from the same formula should be compared.'));
  fs.writeFileSync(ART, md); console.log('Chart', (fig.length / 1024).toFixed(1) + ' KB');
}
