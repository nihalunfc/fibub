// Figure for src/blog/guides/dice-roller.md. The Dice roller's code lives only inside src/tools/dice-roller/Tool.astro, so its
// random face picker (below) and notation reader (parse) are copied here line for line. Exact odds come from counting every way
// the dice can fall (convolution); the dots are real rolls through the copied code, so they change a little on every run.
// Run: node scripts/blog-figures/dice-roller-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/dice-roller.md', import.meta.url);
// --- copied from Tool.astro ---
const below = (n) => {
  const buf = new Uint32Array(1);
  const limit = 4294967296 - (4294967296 % n);
  do crypto.getRandomValues(buf); while (buf[0] >= limit);
  return buf[0] % n;
};
const parse = (s) => {
  const t = s.toLowerCase().replace(/\s+/g, '');
  if (!t) return 'Type some dice, like 2d6+3.';
  const out = [];
  const re = /([+-]?)(?:(\d*)d(\d+)|(\d+))/y;
  let pos = 0, dice = 0;
  while (pos < t.length) {
    re.lastIndex = pos;
    const m = re.exec(t);
    if (!m || (pos > 0 && !m[1])) return `I could not read "${s}". Try something like 2d6+3.`;
    const sign = m[1] === '-' ? -1 : 1;
    if (m[3]) {
      const n = m[2] === '' ? 1 : +m[2], sides = +m[3];
      if (n < 1 || n > 10) return 'Use 1 to 10 dice in each part, like 10d6.';
      if (sides < 2 || sides > 100) return 'A die needs 2 to 100 sides.';
      dice += n; if (dice > 20) return 'Keep to 20 dice in all.';
      out.push({ sign, n, sides });
    } else out.push({ sign, flat: +m[4] });
    pos = re.lastIndex;
    if (out.length > 8) return 'Use 8 parts or fewer.';
  }
  if (!out.some((x) => 'n' in x)) return 'Add at least one die, like 1d6.';
  return out;
};
// --- end of copy ---
const roll = (terms) => terms.reduce((tot, t) => tot + ('n' in t ? t.sign * Array.from({ length: t.n }, () => below(t.sides) + 1).reduce((a, b) => a + b, 0) : t.sign * t.flat), 0);
// Exact odds: every way the dice can fall.
const exact = (terms) => {
  let d = new Map([[0, 1]]);
  for (const t of terms) {
    const m = new Map();
    if ('flat' in t) { for (const [k, v] of d) m.set(k + t.sign * t.flat, v); }
    else { let e = new Map([[0, 1]]); for (let i = 0; i < t.n; i++) { const x = new Map(); for (const [k, v] of e) for (let f = 1; f <= t.sides; f++) x.set(k + f, (x.get(k + f) || 0) + v); e = x; }
      for (const [k, v] of d) for (const [k2, v2] of e) m.set(k + t.sign * k2, (m.get(k + t.sign * k2) || 0) + v * v2); }
    d = m;
  }
  const all = [...d.values()].reduce((a, b) => a + b, 0);
  return { dist: new Map([...d].sort((a, b) => a[0] - b[0]).map(([k, v]) => [k, v / all])), ways: d, all };
};
const ex = parse('3d6+2'), E = exact(ex);
const mean = [...E.dist].reduce((a, [k, p]) => a + k * p, 0), atLeast15 = [...E.ways].filter(([k]) => k >= 15).reduce((a, [, v]) => a + v, 0);
console.log(JSON.stringify({ parsed: ex, range: [Math.min(...E.dist.keys()), Math.max(...E.dist.keys())], mean, atLeast15, of: E.all, top: [...E.ways].filter(([, v]) => v === Math.max(...E.ways.values())), d20: exact(parse('1d20+2')).dist.get(15), bad: parse('2d6+') , big: parse('11d6') }));

// Chart: 2d6 exact versus 3,600 rolls through the copied code, and 1d12 for contrast.
const N = 3600, two = parse('2d6'), counts = new Map();
for (let i = 0; i < N; i++) { const v = roll(two); counts.set(v, (counts.get(v) || 0) + 1); }
const sums = Array.from({ length: 11 }, (_, i) => i + 2), ex2 = exact(two).dist, ex12 = exact(parse('1d12')).dist;
const sim = sums.map((s) => +(100 * (counts.get(s) || 0) / N).toFixed(2));
console.log(JSON.stringify({ sim, maxGap: Math.max(...sums.map((s, i) => Math.abs(sim[i] - 100 * ex2.get(s)))).toFixed(2) }));
const svg = chart({
  title: 'Two six-sided dice (2d6) against one twelve-sided die (1d12)', xLabel: 'Total rolled', yLabel: 'Chance (%)',
  series: [
    { name: '2d6 exact', kind: 'line', x: sums, y: sums.map((s) => +(100 * ex2.get(s)).toFixed(2)) },
    { name: `${N.toLocaleString('en-US')} rolls of 2d6`, kind: 'dots', x: sums, y: sim, size: 3.5 },
    { name: '1d12 exact', kind: 'line', x: Array.from({ length: 12 }, (_, i) => i + 1), y: Array.from({ length: 12 }, (_, i) => +(100 * ex12.get(i + 1)).toFixed(2)), dash: '5 4' },
  ],
  xDomain: [1, 12], xTicks: Array.from({ length: 12 }, (_, i) => i + 1), yDomain: [0, 20],
  desc: 'Two dice make a triangle peaking at 7 (16.7%); one twelve-sided die is flat at 8.3% for every face; real rolls land close to the triangle.', height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'sums', figure(svg, 'Exact chance of each total for 2d6 (solid) and 1d12 (dashed), counted from every way the dice can fall, with 3,600 rolls of 2d6 made by the Dice roller\'s own random code (dots; they shift a little each time the chart is rebuilt).'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
