// Figures for src/blog/discoveries/voting-bloc-power-indices-against-a-published-example.md, made with the maths
// of the Voting power indices tool (src/lib/sci/powerindex.ts: power() for Banzhaf and Shapley-Shubik by
// generating-function dynamic programming, mwcIndices() for Deegan-Packel, Holler and Johnston).
// Run: node scripts/blog-figures/voting-bloc-power-indices-against-a-published-example.mjs
import fs from 'node:fs';
import { power, mwcIndices } from '../../src/lib/sci/powerindex.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/voting-bloc-power-indices-against-a-published-example.md', import.meta.url);

// The paper's worked example: the weighted voting game [5; 3, 1, 1, 1, 3] with the three middle players
// forming one bloc. Staudacher, Wagner and Filipp (2021), Games 13(1): 6, doi 10.3390/g13010006 (CC BY 4.0).
const W = [3, 1, 1, 1, 3];
const Q = 5;

// ---- 1. The whole game along the quota, for an insider and an outsider.
{
  const QS = Array.from({ length: 9 }, (_, i) => i + 1);
  const sh = QS.map((q) => power({ quota: q, weights: W }).shapley);
  const bz = QS.map((q) => power({ quota: q, weights: W }).banzhafAbs);
  const fig = chart({
    title: 'Power in [q; 3, 1, 1, 1, 3] as the quota rises',
    xLabel: 'quota q (total weight 9)', yLabel: 'index value',
    xDomain: [1, 9], xTicks: QS, yDomain: [0, 0.75],
    series: [
      { name: 'Shapley–Shubik, a weight-3 player', x: QS, y: sh.map((v) => v[0]), kind: 'step' },
      { name: 'Shapley–Shubik, a weight-1 player', x: QS, y: sh.map((v) => v[1]), kind: 'step', dash: '5 3' },
      { name: 'Banzhaf (absolute), a weight-1 player', x: QS, y: bz.map((v) => v[1]), kind: 'step', dash: '2 3' },
    ],
    vlines: [{ x: 5, text: 'the paper’s quota', dy: 14 }],
    desc: 'Both indices for a weight-3 and a weight-1 player in the five-player game, against the quota from 1 to 9; the quota of 5 the paper uses is marked.',
  });
  var fig1 = fig;
}

// ---- 2. The quotient game [q; 3, 3, 3], which is what the bloc turns the game into.
{
  const QS = Array.from({ length: 9 }, (_, i) => i + 1);
  const r = QS.map((q) => power({ quota: q, weights: [3, 3, 3] }));
  const fig = chart({
    title: 'The game between the three blocs',
    xLabel: 'quota q (total weight 9)', yLabel: 'index value per bloc',
    xDomain: [1, 9], xTicks: QS, yDomain: [0, 1.05],
    series: [
      { name: 'Shapley–Shubik', x: QS, y: r.map((x) => x.shapley[0]), kind: 'step' },
      { name: 'Banzhaf (absolute)', x: QS, y: r.map((x) => x.banzhafAbs[0]), kind: 'step', dash: '5 3' },
      { name: 'winning coalitions ÷ 8', x: QS, y: r.map((x) => x.winning / 8), kind: 'step', dash: '2 3' },
    ],
    vlines: [{ x: 5, text: 'two blocs of three win', dy: 14, left: true }],
    desc: 'In the three-bloc quotient game every bloc is symmetric, so Shapley-Shubik is one third and the absolute Banzhaf index one half for quotas of 4, 5 and 6.',
  });
  var fig2 = fig;
}

// ---- 3. What the three small players are worth, as their common weight changes.
{
  const WS = Array.from({ length: 30 }, (_, i) => +((i + 1) / 10).toFixed(1));
  const res = WS.map((w) => power({ quota: 5, weights: [3, w, w, w, 3] }));
  const fig = chart({
    title: 'How much a small player’s weight buys',
    xLabel: 'common weight of the three middle players', yLabel: 'Shapley–Shubik index',
    xDomain: [0.1, 3], yDomain: [0, 0.45],
    series: [
      { name: 'a weight-3 player', x: WS, y: res.map((r) => r.shapley[0]), kind: 'step' },
      { name: 'one of the three', x: WS, y: res.map((r) => r.shapley[1]), kind: 'step', dash: '5 3' },
    ],
    hlines: [{ y: 1 / 9, text: 'the paper’s Owen value for a bloc member, 1/9' }, { y: 1 / 5, text: 'five equal players, 1/5' }],
    vlines: [{ x: 1, text: 'the paper’s game', dy: 28 }],
    desc: 'The Shapley-Shubik index of a weight-3 player and of one of the three middle players, as the middle weight runs from 0.1 to 3 at a fixed quota of 5.',
  });
  var fig3 = fig;
}

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'quota', figure(fig1, 'The five-player game along its quota, with no bloc. Made with power() from src/lib/sci/powerindex.ts.'));
md = inject(md, 'quotient', figure(fig2, 'The quotient game between the three blocs, [q; 3, 3, 3]. Made with power() from src/lib/sci/powerindex.ts.'));
md = inject(md, 'weight', figure(fig3, 'Shapley–Shubik against the common weight of the three middle players, quota fixed at 5. Made with power() from src/lib/sci/powerindex.ts.'));
fs.writeFileSync(ART, md);

// --- Console: every number the article quotes, as fractions where they are exact.
const fr = (x) => { for (let d = 1; d <= 60; d++) for (let n = 0; n <= d * 4; n++) if (Math.abs(n / d - x) < 1e-12) return `${n}/${d}`; return x.toFixed(6); };
const g = power({ quota: Q, weights: W }), m = mwcIndices({ quota: Q, weights: W });
console.log('swings', g.swings.join(), 'winning', g.winning, 'proper', g.proper, 'pivots', g.pivots.join(), 'of', g.orderings);
console.log('banzhafAbs', g.banzhafAbs.map(fr).join(' '), '| banzhaf', g.banzhaf.map(fr).join(' '), '| shapley', g.shapley.map(fr).join(' '));
console.log('johnston', m.johnston.map(fr).join(' '), '| deegan-packel', m.deeganPackel.map(fr).join(' '), '| holler', m.holler.map(fr).join(' '), '| mwc', m.mwc, 'vulnerable', m.vulnerable);
const e = power({ quota: Q, weights: [3, 3, 3] });
console.log('quotient shapley', e.shapley.map(fr).join(' '), 'banzhafAbs', e.banzhafAbs.map(fr).join(' '), 'winning', e.winning);
console.log('bloc member on the Shapley scale: 2/15 ->', fr(1 / 9), 'ratio', fr((1 / 9) / (2 / 15)), (100 * ((1 / 9) / (2 / 15) - 1)).toFixed(3) + ' %');
console.log('outsider on the Shapley scale:   3/10 ->', fr(1 / 3), 'ratio', fr((1 / 3) / (3 / 10)), '+' + (100 * ((1 / 3) / (3 / 10) - 1)).toFixed(3) + ' %');
