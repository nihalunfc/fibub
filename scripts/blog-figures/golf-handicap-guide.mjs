// Figures for src/blog/guides/golf-handicap.md, made with the maths of the Golf handicap tool
// (src/lib/everyday/golf-handicap.ts: differential, handicapIndex, courseHandicap).
// Run: node --experimental-transform-types scripts/blog-figures/golf-handicap-guide.mjs
import fs from 'node:fs';
import { handicapIndex, courseHandicap } from '../../src/lib/everyday/golf-handicap.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/golf-handicap.md', import.meta.url);
// Made-up differentials, newest first (20 rounds).
const D = [14.2, 11.8, 16.5, 12.9, 10.4, 13.7, 15.1, 9.8, 12.2, 14.9, 11.1, 13.3, 16.0, 12.6, 10.9, 14.4, 13.0, 11.5, 15.7, 12.0];
const ns = Array.from({ length: 18 }, (_, i) => i + 3);
const idx = ns.map((n) => handicapIndex(D.slice(0, n)).index);
const slopes = Array.from({ length: 11 }, (_, i) => 55 + i * 10);
const ch = (i) => slopes.map((s) => courseHandicap(i, s, 72, 72).course);
console.log(JSON.stringify({ idx, used: ns.map((n) => handicapIndex(D.slice(0, n)).use), ch10: ch(10), ch20: ch(20) }));
const fig1 = chart({
  title: 'Handicap Index as the scorecards pile up', xLabel: 'Rounds on record (newest first)', yLabel: 'Handicap Index',
  series: [{ name: 'Index', kind: 'line', x: ns, y: idx }, { name: '', kind: 'dots', x: ns, y: idx, size: 3, noLegend: true }],
  xDomain: [3, 20], yDomain: [8, 13], height: 280,
  desc: `The same made-up rounds give an Index of ${idx[0]} with 3 scores, ${idx[2]} with 5 and ${idx[17]} with 20.`,
});
const fig2 = chart({
  title: 'Shots received at a par-72, rating-72 course', xLabel: 'Slope rating of the course', yLabel: 'Course handicap (shots)',
  series: [{ name: 'Index 10', kind: 'line', x: slopes, y: ch(10) }, { name: 'Index 20', kind: 'line', x: slopes, y: ch(20) }],
  xDomain: [55, 155], yDomain: [0, 30], vlines: [{ x: 113, text: 'slope 113' }], height: 280,
  desc: 'Course handicap rises with slope: a player with Index 10 gets 5 shots at slope 55 and 14 at slope 155; Index 20 gets 10 and 27.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'index', figure(fig1, 'Figure 1. handicapIndex() on 20 made-up differentials, using only the newest 3, 4, 5 ... 20 of them. The steps are Table 5.2a: fewer scores count fewer rounds and sometimes subtract 1 or 2.'));
  md = inject(md, 'slope', figure(fig2, 'Figure 2. courseHandicap() with course rating equal to par, so only the slope changes. At slope 113 the course handicap equals the Index.'));
  fs.writeFileSync(ART, md); console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
