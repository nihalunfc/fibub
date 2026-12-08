// Figures for src/blog/guides/elo-calculator.md, made with the maths of the Elo calculator
// (src/lib/sports/elo-calculator.ts: expected, play).
// Run: node --experimental-transform-types scripts/blog-figures/elo-calculator-guide.mjs
import fs from 'node:fs';
import { expected, play } from '../../src/lib/sports/elo-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/elo-calculator.md', import.meta.url);
const gaps = Array.from({ length: 41 }, (_, i) => -800 + i * 40); // opponent rating minus yours
const R = 1500;
const e0 = gaps.map((g) => +expected(R, R + g).toFixed(4)), e1 = gaps.map((g) => +expected(R, R + g, true).toFixed(4));
const win = (k) => gaps.map((g) => +play(R, [{ opp: R + g, res: 'W' }], k, 'fixed').change.toFixed(2));
console.log(JSON.stringify({ e400: expected(R, R + 400), e800: expected(R, R + 800), e800cap: expected(R, R + 800, true), w20: win(20)[20], w20far: win(20)[40], w40: win(40)[20] }));
const fig1 = chart({
  title: 'Expected score against a player 1500 vs ...', xLabel: 'Opponent rating minus yours', yLabel: 'Expected score (0 to 1)',
  series: [{ name: 'Plain formula', kind: 'line', x: gaps, y: e0 }, { name: 'Gap capped at 400', kind: 'line', x: gaps, y: e1, dash: '5 3' }],
  xDomain: [-800, 800], yDomain: [0, 1], hlines: [{ y: 0.5, text: 'equal: 0.5' }], height: 290,
  desc: 'Expected score falls from 0.99 when you are 800 points stronger to 0.01 when 800 weaker; capping the gap at 400 flattens the two ends at 0.91 and 0.09.',
});
const fig2 = chart({
  title: 'Rating points won for a win', xLabel: 'Opponent rating minus yours', yLabel: 'Points gained',
  series: [10, 20, 40].map((k) => ({ name: `K = ${k}`, kind: 'line', x: gaps, y: win(k) })),
  xDomain: [-800, 800], yDomain: [0, 40], height: 290,
  desc: 'A win over an equal player gains K/2 points; a win over someone 400 stronger gains about 0.91 K; over someone 400 weaker about 0.09 K.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'expected', figure(fig1, 'Figure 1. expected() for a player rated 1500, without and with the FIDE cap that treats gaps over 400 as 400 (the cap applies below 2650).'));
  md = inject(md, 'gain', figure(fig2, 'Figure 2. play() for one win from a rating of 1500, for three K-factors. The curve is K times (1 minus the expected score).'));
  fs.writeFileSync(ART, md); console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
