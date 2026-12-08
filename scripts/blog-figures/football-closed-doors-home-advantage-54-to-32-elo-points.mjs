// Figures for src/blog/discoveries/football-closed-doors-home-advantage-54-to-32-elo-points.md, made with the Elo
// calculator's own maths (expected and play in src/lib/sports/elo-calculator.ts).
// Run: node scripts/blog-figures/football-closed-doors-home-advantage-54-to-32-elo-points.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { expected, play } from '../../src/lib/sports/elo-calculator.ts';
const ART = new URL('../../src/blog/discoveries/football-closed-doors-home-advantage-54-to-32-elo-points.md', import.meta.url);

// Paper: Arrondel L, Duhautois R, Francon B (2024), Frontiers in Behavioral Economics, doi:10.3389/frbhe.2024.1488823
// (CC BY 4.0). 6,864 matches in 2018-19 and 2019-20, 935 behind closed doors. Table 1 (text): home win share 43.9 / 41.8,
// away win share 28.6 / 32.7, home points 1.592 / 1.509, away points 1.133 / 1.235 (with crowd / behind closed doors).
const S = [
  { k: 'With crowd', W: 43.9, A: 28.6, hp: 1.592, ap: 1.133 },
  { k: 'Behind closed doors', W: 41.8, A: 32.7, hp: 1.509, ap: 1.235 },
];
// Invert the tool's expected() for the rating gap that gives a home expected score E (bisection, 0.0001-point precision).
const gapFor = (E) => { let lo = -800, hi = 800; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (expected(1500 + m, 1500) < E) lo = m; else hi = m; } return (lo + hi) / 2; };
for (const s of S) {
  s.D = +(100 - s.W - s.A).toFixed(1);
  s.E = (s.W + s.D / 2) / 100; // a win scores 1, a draw 0.5: the same as 0.5 + (W - A)/2
  s.H = gapFor(s.E); s.Hlo = gapFor(s.E - 0.0005); s.Hhi = gapFor(s.E + 0.0005); // W - A carries +-0.1 points, so E +-0.05
  console.log(s.k, 'draws', s.D, '%; home points 3W+D', ((3 * s.W + s.D) / 100).toFixed(3), '(printed', s.hp, '); away 3A+D', ((3 * s.A + s.D) / 100).toFixed(3), '(printed', s.ap, ')');
  console.log('   home expected score', s.E.toFixed(4), '-> home advantage', s.H.toFixed(1), 'Elo points (rounding budget', s.Hlo.toFixed(1), 'to', s.Hhi.toFixed(1), '); tool check: expected(1500+H, 1500) =', (100 * expected(1500 + s.H, 1500)).toFixed(2), '%');
}
console.log('drop', (S[0].H - S[1].H).toFixed(1), 'points =', (100 * (1 - S[1].H / S[0].H)).toFixed(1), '%; probit interaction / home coefficient 0.24/0.47 =', (0.24 / 0.47).toFixed(3));
console.log('closed-door share', (100 * 935 / 6864).toFixed(2), '%; team-match rows 2 x 6864 =', 2 * 6864, 'against 11,812 observations in Table 2');
console.log('tool, rounded inputs: 1554 v 1500', (100 * expected(1554, 1500)).toFixed(1), '%; 1532 v 1500', (100 * expected(1532, 1500)).toFixed(1), '%');
// A rating system that keeps the crowd-era bonus through closed-door games: mean change per home game = K (actual - expected).
const Ecrowd = expected(1500 + S[0].H, 1500);
for (const K of [20, 30, 40]) console.log('K', K, 'per closed-door home game', (K * (S[1].E - Ecrowd)).toFixed(3), '; over 17 home games', (17 * K * (S[1].E - Ecrowd)).toFixed(2));
// The tool's own per-result changes for an equal pair with the 54-point bonus, K = 20.
const p = play(1500 + Math.round(S[0].H), [{ opp: 1500, res: 'W' }, { opp: 1500, res: 'D' }, { opp: 1500, res: 'L' }], 20, 'fixed');
console.log('tool, 1554 v 1500 at K 20: expected', (100 * p.rows[0].e).toFixed(1), '%; win', p.rows[0].change.toFixed(2), 'draw', p.rows[1].change.toFixed(2), 'loss', p.rows[2].change.toFixed(2));
const q = play(1500 + Math.round(S[0].H), [{ opp: 1500, res: 'W' }, { opp: 1500, res: 'W' }, { opp: 1500, res: 'D' }, { opp: 1500, res: 'D' }, { opp: 1500, res: 'L' }], 20, 'fixed');
console.log('tool, 5 games 2W 2D 1L at 1554 v 1500: scored', q.sumS, 'expected', q.sumE.toFixed(2), 'change', q.change.toFixed(1));

// Figure 1: the tool's expected-score curve with the two home advantages marked.
const gx = Array.from({ length: 121 }, (_, i) => -30 + i);
const fig1 = chart({
  title: 'Home side\'s expected score against its Elo bonus',
  xLabel: 'Home advantage, Elo points added to the home side', yLabel: 'Expected score (%)',
  series: [
    { name: 'Elo expected score', kind: 'line', x: gx, y: gx.map((g) => +(100 * expected(1500 + g, 1500)).toFixed(3)), noLegend: true },
    { name: 'Paper', kind: 'dots', x: S.map((s) => +s.H.toFixed(2)), y: S.map((s) => +(100 * s.E).toFixed(2)), size: 4, colour: 'var(--ink)', noLegend: true },
  ],
  xDomain: [-30, 90], yDomain: [45, 65], xTicks: [-30, 0, 30, 60, 90], yTicks: [45, 50, 55, 60, 65],
  vlines: [{ x: S[1].H, text: 'no crowd, 31.7', left: true, dy: 0 }, { x: S[0].H, text: 'crowd, 53.6' }],
  desc: 'The Elo expected score rises from 50 % at no bonus. Home sides scored 57.65 % with a crowd, a 53.6-point bonus, and 54.55 % behind closed doors, 31.7 points.',
});
// Figure 2: expected rating drift of a home side if the 53.6-point bonus is kept through closed-door games.
const n = Array.from({ length: 18 }, (_, i) => i);
const fig2 = chart({
  title: 'Rating lost by keeping the crowd bonus with no crowd',
  xLabel: 'Home games behind closed doors', yLabel: 'Expected rating change (points)',
  series: [20, 30, 40].map((K, i) => ({ name: `K = ${K}`, kind: 'line', x: n, y: n.map((g) => +(g * K * (S[1].E - Ecrowd)).toFixed(3)), dash: ['', '6 4', '2 3'][i] || undefined })),
  xDomain: [0, 17], yDomain: [-22, 0], xTicks: [0, 5, 10, 15, 17], yTicks: [-20, -15, -10, -5, 0],
  desc: 'With the crowd-era bonus kept, a home side is expected to lose 0.62 points per closed-door home game at K 20, 10.5 points over 17 games; 15.8 at K 30 and 21.1 at K 40.',
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'curve', figure(fig1, 'Figure 1. The Elo calculator\'s expected score for a home side given a bonus of so many rating points over an equal opponent. Dots: the paper\'s matches with a crowd (57.65 %) and behind closed doors (54.55 %), each read as a home win plus half a draw.'));
md = inject(md, 'drift', figure(fig2, 'Figure 2. Expected rating change of an average home side if a rating system keeps the 53.6-point crowd bonus through games with no crowd: K × (actual − expected) per game, from the tool\'s expected score. Our illustration; real systems differ.'));
fs.writeFileSync(ART, md);
