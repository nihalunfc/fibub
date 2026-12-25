// Figures for src/blog/guides/league-table.md, made with the maths of the League table maker
// (src/lib/gaps/league-table.ts: parseResults, standings).
// Run: node --experimental-transform-types scripts/blog-figures/league-table-guide.mjs
import fs from 'node:fs';
import { parseResults, standings } from '../../src/lib/gaps/league-table.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/league-table.md', import.meta.url);
// A made-up season of four teams, one match between each pair.
const TEXT = 'Ash 1-1 Birch\nAsh 0-0 Cedar\nAsh 2-2 Dune\nBirch 1-0 Cedar\nBirch 2-0 Dune\nCedar 3-1 Dune';
const { matches, bad } = parseResults(TEXT);
const wins = [1, 1.5, 2, 2.5, 3, 3.5, 4];
const teams = ['Ash', 'Birch', 'Cedar', 'Dune'];
const pts = (w) => Object.fromEntries(standings(matches, { win: w, draw: 1, loss: 0 }, 'gd-gf-h2h').map((r) => [r.team, r.pts]));
const order = (w) => standings(matches, { win: w, draw: 1, loss: 0 }, 'gd-gf-h2h').map((r) => `${r.rank} ${r.team} ${r.pts}`);
console.log(JSON.stringify({ bad, two: order(2), three: order(3) }));
const fig = chart({
  title: 'Points for each team as a win is worth more', xLabel: 'Points for a win (draw = 1, loss = 0)', yLabel: 'League points',
  series: teams.map((t) => ({ name: t, kind: 'line', x: wins, y: wins.map((w) => pts(w)[t]) })),
  xDomain: [1, 4], yDomain: [0, 10], xTicks: [1, 2, 3, 4], vlines: [{ x: 2, text: '2-1-0' }, { x: 3, text: '3-1-0' }], height: 300,
  desc: 'Ash, who drew every game, is level with Cedar on 3 points when a win is worth 2, and falls behind once a win is worth more.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'points', figure(fig, 'Figure 1. standings() for the six made-up results used in the worked example, run with the points for a win from 1 to 4. Lines cross where the order changes: Ash and Cedar are level at 2 points for a win, and Cedar pulls ahead above that.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1), 'KB');
}
