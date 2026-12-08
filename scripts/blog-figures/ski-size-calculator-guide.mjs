// Chart for src/blog/guides/ski-size-calculator.md, made with src/lib/everyday/ski-size-calculator.ts (the tool's own maths).
// Run: node --experimental-transform-types scripts/blog-figures/ski-size-calculator-guide.mjs
import fs from 'node:fs';
import { skiSize, refWeightKg } from '../../src/lib/everyday/ski-size-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/ski-size-calculator.md', import.meta.url);
const H = Array.from({ length: 11 }, (_, i) => 150 + i * 5); // 150 to 200 cm, average weight for height
const ser = (a, name) => ({ name, kind: 'line', x: H, y: H.map((h) => skiSize(h, refWeightKg(h), 30, a, 'allmountain').lengthCm) });
console.log(JSON.stringify([178].map((h) => ['beginner', 'intermediate', 'expert'].map((a) => skiSize(h, 70, 30, a, 'allmountain').lengthCm))), skiSize(178, 70, 30, 'intermediate', 'allmountain').poleCm);
const fig = chart({
  title: 'Ski length by height and ability', xLabel: 'Height (cm)', yLabel: 'Ski length (cm)',
  series: [ser('beginner', 'Beginner'), ser('intermediate', 'Intermediate'), ser('expert', 'Expert')],
  desc: 'All-mountain ski length against height 150 to 200 cm for beginner, intermediate and expert skiers of average weight; at 178 cm: 165, 175 and 185 cm.', height: 300,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'length', figure(fig, 'Figure 1. Ski length for an all-mountain skier of typical weight, from the tool\'s own code. The three lines sit 10 cm apart: ability moves you along the range, height sets the range.'));
fs.writeFileSync(ART, md); console.log('chart', (fig.length / 1024).toFixed(1), 'KB');
