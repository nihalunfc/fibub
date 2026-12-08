// Figures for src/blog/guides/bowling-score.md, made with the maths of the Bowling score tool
// (src/lib/everyday/bowling-score.ts: scoreGame).
// Run: node --experimental-transform-types scripts/blog-figures/bowling-score-guide.mjs
import fs from 'node:fs';
import { scoreGame } from '../../src/lib/everyday/bowling-score.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/bowling-score.md', import.meta.url);
const ks = Array.from({ length: 13 }, (_, i) => i);
const score = (toks) => scoreGame(toks).total;
// k strikes from the start, then only gutter balls; k spares of 5 then gutter balls
const strikes = ks.map((k) => score([...'X'.repeat(Math.min(k, 12)), ...'-'.repeat(21)]));
const spares = ks.slice(0, 11).map((k) => score(Array.from({ length: 21 }, (_, i) => (i < 2 * k ? (i % 2 ? '/' : '5') : '-'))));
const game = scoreGame('9/ X 8/ 72 X X 9- 81 X 7/5');
const run = game.frames.map((f) => f.score);
console.log(JSON.stringify({ strikes, spares, run, total: game.total }));
const fig1 = chart({
  title: 'Score after k strikes in a row, then gutter balls', xLabel: 'Strikes at the start of the game', yLabel: 'Final score',
  series: [{ name: 'Strikes', kind: 'line', x: ks, y: strikes }, { name: 'Spares (5 and /)', kind: 'line', x: ks.slice(0, 11), y: spares }],
  xDomain: [0, 12], yDomain: [0, 300], height: 300,
  desc: `Strikes score ${strikes[3]} for 3, ${strikes[6]} for 6 and ${strikes[12]} for 12 (a perfect game); the spares line grows more slowly.`,
});
const fig2 = chart({
  title: 'Running total, frame by frame', xLabel: 'Frame', yLabel: 'Total so far',
  series: [{ name: 'Example game', kind: 'line', x: run.map((_, i) => i + 1), y: run }, { name: '', kind: 'dots', x: run.map((_, i) => i + 1), y: run, size: 3.5, noLegend: true }],
  xDomain: [1, 10], xTicks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], yDomain: [0, 180], height: 280,
  desc: `The running total of the worked example ends at ${game.total}.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'strikes', figure(fig1, 'Figure 1. scoreGame() on strings of k strikes followed by misses, and on k pairs of "5 then /" (spares with 5 pins) followed by misses. Each extra strike is worth more because it is counted again in the two frames before it.'));
  md = inject(md, 'running', figure(fig2, 'Figure 2. The frame totals scoreGame() gives for the worked-example game. A frame total appears only once the bonus balls it needs have been rolled.'));
  fs.writeFileSync(ART, md); console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
