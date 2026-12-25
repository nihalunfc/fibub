// Figures for src/blog/guides/team-generator.md, made with the tool's own code (src/lib/gaps/team-generator.ts: parseNames, makeTeams).
// Run: node --experimental-transform-types scripts/blog-figures/team-generator-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { parseNames, makeTeams, teamCount } from '../../src/lib/gaps/team-generator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/team-generator.md', import.meta.url);
// Our own made-up squad: ten players, skills 1 to 5, three teams ("teams of 4" gives 4, 3 and 3 people).
const text = 'Ann: 5\nBen: 5\nCy: 5\nDee: 4\nEve: 3\nFay: 3\nGus: 2\nHal: 2\nIvy: 1\nJo: 1';
const people = parseNames(text);
const k = teamCount(people.length, 'size', 4);
let seed = 12345; const rand = (n) => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return Math.floor((seed / 4294967296) * n); }; // seeded, so the chart repeats
const RUNS = 3000;
const spread = (balanced) => {
  const out = [];
  for (let i = 0; i < RUNS; i++) {
    const r = makeTeams(people, k, balanced, [], rand);
    const avg = r.teams.map((t) => t.total / t.members.length);
    out.push(Math.max(...avg) - Math.min(...avg));
  }
  return out;
};
const bins = [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.25, 2.5];
const share = (a) => bins.map((b, i) => +(100 * a.filter((v) => (i === bins.length - 1 ? v >= b : v >= b && v < bins[i + 1])).length / a.length).toFixed(1));
const ran = spread(false), bal = spread(true);
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
const sizes = makeTeams(people, k, true, [], rand).teams.map((t) => t.members.length);
const fig = chart({
  title: 'How uneven the teams come out', xLabel: 'Gap between best and worst team average skill (points)', yLabel: 'Share of shuffles (%)',
  series: [
    { name: 'Fully random', kind: 'line', x: bins, y: share(ran) },
    { name: 'Balanced by skill', kind: 'line', x: bins, y: share(bal) },
  ],
  xDomain: [0, 2.5], desc: `Over ${RUNS} shuffles of ten players into three teams, a fully random split averages a ${mean(ran).toFixed(2)} point gap between the best and worst team; the balanced split averages ${mean(bal).toFixed(2)}.`, height: 290,
});
console.log(JSON.stringify({ k, sizes, meanRandom: +mean(ran).toFixed(2), meanBalanced: +mean(bal).toFixed(2), maxBal: +Math.max(...bal).toFixed(2), maxRan: +Math.max(...ran).toFixed(2), balShare: share(bal), ranShare: share(ran), totals: makeTeams(people, k, true, [], rand).teams.map((t) => t.total) }));
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'spread', figure(fig, `Figure 1. Ten made-up players (skills 5, 5, 5, 4, 3, 3, 2, 2, 1, 1) split into three teams of 4, 3 and 3, ${RUNS} times each way with the tool's makeTeams(). Each line shows how often the best and worst team averages were that far apart. A seeded random source was used so the chart repeats.`));
fs.writeFileSync(ART, md);
console.log('Chart written:', (fig.length / 1024).toFixed(1), 'KB');
