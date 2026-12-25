// Figures for src/blog/guides/darts-scorer.md, made with the maths of the Darts scorer
// (src/lib/everyday/darts-scorer.ts: checkout, applyVisit, average3).
// Run: node --experimental-transform-types scripts/blog-figures/darts-scorer-guide.mjs
import fs from 'node:fs';
import { checkout, applyVisit, average3 } from '../../src/lib/everyday/darts-scorer.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/darts-scorer.md', import.meta.url);
const xs = Array.from({ length: 169 }, (_, i) => i + 2);
const need = xs.map((s) => { const r = checkout(s, true); return r ? r.length : 0; });
const none = xs.filter((_, i) => need[i] === 0);
const count = [1, 2, 3].map((n) => need.filter((v) => v === n).length);
// Fig 2: the three-dart average that goes with winning a 501 leg in n darts (nothing wasted on busts).
const nd = Array.from({ length: 37 }, (_, i) => i + 9);
const avg = nd.map((n) => +average3(501, n).toFixed(1));
console.log(JSON.stringify({ count, none, avg9: avg[0], avg15: avg[6], avg30: avg[21], avg45: avg[36], bust: applyVisit(32, 33, true).bust }));
// Group the scores 2 to 170 in tens (2-9, 10-19, ... 160-170) and count how many finish in 1, 2 or 3 darts, or cannot.
const bands = Array.from({ length: 17 }, (_, i) => i * 10);
const inBand = (b) => xs.map((s, i) => [s, need[i]]).filter(([s]) => s >= Math.max(b, 2) && s < b + 10 || (b === 160 && s === 170));
const bandCount = (n) => bands.map((b) => inBand(b).filter(([, v]) => v === n).length);
const fig1 = chart({
  title: 'How many darts the finish needs, by score left', xLabel: 'Score left (start of each block of ten)', yLabel: 'Scores in the block',
  series: [[1, '1 dart'], [2, '2 darts'], [3, '3 darts'], [0, 'no finish']].map(([n, name]) => ({ name, kind: 'line', x: bands, y: bandCount(n) })),
  xDomain: [0, 160], xTicks: [0, 20, 40, 60, 80, 100, 120, 140, 160], yDomain: [0, 10], height: 290,
  desc: `Of the scores 2 to 170, ${count[0]} finish with one dart, ${count[1]} with two and ${count[2]} need three; ${none.length} cannot be finished: ${none.join(', ')}.`,
});
const fig2 = chart({
  title: 'Three-dart average for a 501 leg won in n darts', xLabel: 'Darts thrown in the leg', yLabel: 'Three-dart average',
  series: [{ name: 'Average', kind: 'line', x: nd, y: avg }],
  xDomain: [9, 45], xTicks: [9, 15, 21, 27, 33, 39, 45], yDomain: [0, 180], hlines: [{ y: 100, text: '100 average' }], height: 290,
  desc: `A nine-dart leg is an average of ${avg[0]}; 15 darts gives ${avg[6]}, 30 darts ${avg[21]} and 45 darts ${avg[36]}.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'finish', figure(fig1, 'Figure 1. checkout() for every score from 2 to 170 with double out on, counted in blocks of ten (the last block is 160 to 170). Each line counts the scores whose best route takes that many darts; "no finish" scores need a set-up score first.'));
  md = inject(md, 'average', figure(fig2, 'Figure 2. average3() for 501 points scored in 9 to 45 darts: points divided by darts, times 3. It falls quickly at first and slowly after, so the first few darts saved matter most.'));
  fs.writeFileSync(ART, md); console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
