// Figure for src/blog/guides/classroom-seating-plan.md, made with the tool's own functions
// (src/lib/classroom-seating-plan.ts: parseNames, parsePairs, arrange, conflicts), with a seeded random number
// generator so every run gives the same numbers.
// Run: node --experimental-transform-types scripts/blog-figures/classroom-seating-plan-guide.mjs
import fs from 'node:fs';
import { parseNames, parsePairs, arrange, conflicts } from '../../src/lib/classroom-seating-plan.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/classroom-seating-plan.md', import.meta.url);
const seeded = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const ROWS = 4, COLS = 6;
const names = parseNames('Aarav\nBella\nCarlos\nDina\nEthan\nFatima\nGrace\nHugo\nIsla\nJonah\nKiran\nLena\nMateo\nNoor\nOwen\nPriya\nQuinn\nRosa\nSami\nTara\nUma\nVictor\nWen\nYusuf');
const { pairs } = parsePairs('Ethan - Owen\nHugo & Sami\nBella and Rosa', names);
const front = ['Isla', 'Wen'];
const az = arrange(names, ROWS, COLS, 'az', front, pairs);
const rnd = arrange(names, ROWS, COLS, 'random', front, pairs, seeded(7));
console.log('A to Z row 1:', az.slice(0, COLS), 'pairs together:', conflicts(az, pairs, COLS));
console.log('Random row 1:', rnd.slice(0, COLS), 'pairs together:', conflicts(rnd, pairs, COLS));

// How often one shuffle (tries = 1, no pairs given to arrange) and the Random button (400 tries) keep k pairs apart.
const rng = seeded(2026);
const shuffle = (a) => { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
const ks = Array.from({ length: 13 }, (_, i) => i);
const one = [], button = [];
for (const k of ks) {
  let ok1 = 0, okB = 0; const N1 = 2000, NB = 200;
  for (let t = 0; t < N1; t++) { const p = shuffle(names); const pr = Array.from({ length: k }, (_, i) => [p[2 * i], p[2 * i + 1]]); if (!conflicts(arrange(names, ROWS, COLS, 'random', [], [], rng), pr, COLS).length) ok1++; }
  for (let t = 0; t < NB; t++) { const p = shuffle(names); const pr = Array.from({ length: k }, (_, i) => [p[2 * i], p[2 * i + 1]]); if (!conflicts(arrange(names, ROWS, COLS, 'random', [], pr, rng), pr, COLS).length) okB++; }
  one.push(+(100 * ok1 / N1).toFixed(1)); button.push(+(100 * okB / NB).toFixed(1));
}
console.log({ one, button });
const svg = chart({
  title: 'Keeping pairs apart on 4 rows of 6 desks', xLabel: 'Keep-apart pairs', yLabel: 'Plans with every pair apart (%)',
  series: [{ name: 'Random button (up to 400 tries)', kind: 'line', x: ks, y: button }, { name: 'One random shuffle', kind: 'line', x: ks, y: one, dash: '5 4' }],
  xDomain: [0, 12], yDomain: [0, 100], height: 260,
  desc: `One shuffle keeps 3 pairs apart ${one[3]}% of the time and 12 pairs ${one[12]}%; the Random button managed ${button[3]}% and ${button[12]}%.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'apart', figure(svg, `For 0 to 12 keep-apart pairs chosen at random from 24 pupils on 4 rows of 6 desks: the share of single shuffles (2,000 each) and of Random button plans (200 each) with no pair in neighbouring desks, diagonals included. Worked out with the tool's own functions and a fixed seed.`));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
