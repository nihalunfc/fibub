// Figure for src/blog/guides/racket-scorer.md, made with the Racket scorer's own rules (src/lib/everyday/racket-scorer.ts: newMatch, point).
// Run: node --experimental-transform-types --no-warnings scripts/blog-figures/racket-scorer-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { registerHooks } from 'node:module';
// The libs import siblings without an extension (fine for the site's bundler); let Node find the .ts file too.
registerHooks({ resolve(s, c, next) { try { return next(s, c); } catch (e) { if (/^\.\.?\//.test(s) && !/\.\w+$/.test(s)) return next(s + '.ts', c); throw e; } } });
const { newMatch, point } = await import('../../src/lib/everyday/racket-scorer.ts');
const { chart, figure, inject } = await import('./svg.mjs');
const ART = new URL('../../src/blog/guides/racket-scorer.md', import.meta.url);

// A simulation, not real match data: side A wins every rally with probability p, whatever the sport, and we play one
// game (one set in tennis) with the page's own rules, 3000 times per point. Seeded so the chart is the same every run.
let seed = 20261208;
const rnd = () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const SPORTS = [['Tennis (one set)', 'tennis'], ['Badminton', 'badminton'], ['Table tennis', 'tabletennis'], ['Pickleball (side-out)', 'pickleball']];
const N = 3000, ps = Array.from({ length: 11 }, (_, i) => 0.5 + i * 0.02);
const sim = (sport, p) => {
  let wins = 0, pts = 0;
  for (let n = 0; n < N; n++) {
    let s = newMatch({ sport, bestOf: 1, doubles: false }, 0);
    // A wins each rally with chance p. In side-out pickleball only the server scores, so the rules themselves decide who gains a point.
    while (s.winner < 0) s = point(s, rnd() < p ? 0 : 1);
    wins += s.winner === 0 ? 1 : 0; pts += s.played;
  }
  return { win: 100 * wins / N, len: pts / N };
};
const res = SPORTS.map(([name, sport]) => ({ name, sport, r: ps.map((p) => sim(sport, p)) }));
console.log(JSON.stringify(res.map((s) => ({ sport: s.sport, at60: s.r[5], at50: s.r[0] }))));
const svg = chart({
  title: 'Chance the stronger side wins one game', xLabel: 'Chance A wins any single rally (%)', yLabel: 'Chance A wins the game (%)',
  series: res.map((s) => ({ name: s.name, kind: 'line', x: ps.map((p) => Math.round(p * 100)), y: s.r.map((v) => +v.win.toFixed(1)) })),
  xDomain: [50, 70], yDomain: [40, 100],
  desc: 'With a 60% chance on each rally, the stronger side wins a whole game about ' + res.map((s) => s.name + ' ' + Math.round(s.r[5].win) + '%').join(', ') + '.', height: 300,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'edge', figure(svg, 'Simulated games, 3000 per point, played through the scorer\'s own point() rules with an even rally chance for each side. Not real match data. A small edge on each rally turns into a large edge over a whole game, and longer games (badminton to 21, a tennis set) magnify it more than games to 11.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
}
