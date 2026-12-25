// Figure for src/blog/guides/tournament-bracket-maker.md, made with the maker's own code
// (src/lib/everyday/bracket.ts: buildSingle, buildDouble, resolve, roundRobin).
// Run: node scripts/blog-figures/tournament-bracket-maker-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { buildSingle, buildDouble, resolve, roundRobin } from '../../src/lib/everyday/bracket.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/tournament-bracket-maker.md', import.meta.url);
// Play a bracket out: keep picking a winner for every live match until none is left; return the matches played (byes left out).
function played(ms, n, pick) {
  const res = {};
  for (let i = 0; i < 500; i++) {
    const rs = resolve(ms, res, n); let more = false;
    for (const r of rs.values()) if (r.live && r.winner === null) { res[r.m.id] = pick(r); more = true; }
    if (!more) return [...rs.values()].filter((r) => r.live && r.a !== -1 && r.b !== -1 && r.a !== null && r.b !== null).length;
  }
  throw new Error('did not finish');
}
const better = (r) => (r.a < r.b ? 'a' : 'b'); // the better (lower-numbered) seed wins
const ns = Array.from({ length: 15 }, (_, i) => i + 3); // 3 to 17 entrants
const single = ns.map((n) => played(buildSingle(n), n, better));
const dbl = ns.map((n) => played(buildDouble(n), n, (r) => (r.m.section === 'F' ? 'b' : better(r)))); // losers-bracket team wins the final: the longest case
const rr = ns.map((n) => roundRobin(n).flat().length);
console.log(JSON.stringify({ ns, single, dbl, rr, ten: [played(buildSingle(10), 10, better), played(buildDouble(10), 10, better), roundRobin(10).flat().length] }));
const svg = chart({
  title: 'Games needed for each format', xLabel: 'Number of entrants', yLabel: 'Games',
  series: [{ name: 'Round robin', kind: 'line', x: ns, y: rr }, { name: 'Double elimination (most)', kind: 'line', x: ns, y: dbl }, { name: 'Single elimination', kind: 'line', x: ns, y: single }],
  xDomain: [3, 17], yDomain: [0, 140],
  desc: `For 16 entrants: single elimination ${single[13]} games, double elimination up to ${dbl[13]}, round robin ${rr[13]}.`, height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'games', figure(svg, 'Games played for 3 to 17 entrants, counted by playing each bracket out with the maker\'s own code (byes not counted). Double elimination is shown for the longest case, when the final needs a second game.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
