// Figures for src/blog/discoveries/collatz-four-to-the-p-family-hits-the-step-floor.md, made with the maths of
// Collatz dynamics (src/lib/sci/collatz-dynamics.ts: orbit, totalSteps, findCycles).
// Run: node scripts/blog-figures/collatz-four-to-the-p-family-hits-the-step-floor.mjs
import fs from 'node:fs';
import { orbit, totalSteps, findCycles, COLLATZ } from '../../src/lib/sci/collatz-dynamics.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/collatz-four-to-the-p-family-hits-the-step-floor.md', import.meta.url);
const out = {};

// --- the paper's three up/down pairs, counted from the tool's own orbits ---
const upDown = (n) => {
  const o = orbit(BigInt(n), COLLATZ, 2000);
  let up = 0, dn = 0, slack = 0;
  for (let i = 0; i + 1 < o.path.length; i++) {
    if (o.path[i + 1] > o.path[i]) { up++; slack += Math.log2(1 + 1 / (3 * Number(o.path[i]))); } else dn++;
  }
  return { up, dn, steps: o.steps, peak: o.peak.toString(), slack, pred: Math.log2(n) + up * Math.log2(3) + slack };
};
out.pairs = Object.fromEntries([3, 5, 9, 27].map((n) => [n, upDown(n)]));

// --- the family F(p) = (4^p - 1)/3 ---
out.family = [];
for (let p = 2; p <= 24; p++) {
  const x = (4n ** BigInt(p) - 1n) / 3n, o = orbit(x, COLLATZ, 400);
  let up = 0; for (let i = 0; i + 1 < o.path.length; i++) if (o.path[i + 1] > o.path[i]) up++;
  out.family.push({ p, x: x.toString(), steps: o.steps, want: 2 * p + 1, rises: up, peak: o.peak.toString() });
}
out.familyExact = out.family.every((r) => r.steps === r.want && r.rises === 1);

// --- the floor: every odd start needs at least 1 + log2(3n+1) steps ---
const odds = [], flr = [], stp = [];
for (let n = 3; n <= 20001; n += 2) {
  const s = totalSteps(BigInt(n)), f = 1 + Math.log2(3 * n + 1);
  if (s < f - 1e-9) throw new Error('floor broken at ' + n);
  if ((n - 3) % 324 === 0) { odds.push(+Math.log2(3 * n + 1).toFixed(4)); stp.push(s); }
  if (Math.abs(s - f) < 1e-9) flr.push(n);
}
out.floorAttainedBy = flr;
const famX = out.family.filter((r) => Number(r.x) <= 20001).map((r) => +Math.log2(3 * Number(r.x) + 1).toFixed(4));
const famY = out.family.filter((r) => Number(r.x) <= 20001).map((r) => r.steps);
const xs = Array.from({ length: 25 }, (_, i) => 4 + (i * 12) / 24);
const fig1 = chart({
  title: 'Steps to reach 1, against the floor 1 + log₂(3n + 1)',
  xLabel: 'log₂(3n + 1)', yLabel: 'steps to reach 1',
  series: [
    { name: 'odd starts', kind: 'dots', x: odds, y: stp, size: 2.2 },
    { name: 'family (4ᵖ−1)/3', kind: 'dots', x: famX, y: famY, size: 4.5, colour: 'var(--c-tools)' },
    { name: 'floor 1+log₂(3n+1)', kind: 'line', x: xs, y: xs.map((v) => +(1 + v).toFixed(3)), colour: 'var(--ink)' },
  ],
  xDomain: [4, 16], yDomain: [0, 260],
  desc: 'Total steps for odd starting values plotted against the lower bound. Every point lies on or above the line, and only the family members 5, 21, 85, 341, 1365 and 5461 sit exactly on it.',
  height: 300,
});

// --- the naive extension to negative numbers: mirrored, it is the 3n - 1 map, which has three cycles ---
const MINUS = { a: 3n, b: -1n };
const found = findCycles(MINUS, 400, 4000, 60);
out.minusCycles = found.cycles.map((c) => ({ through: c.min.toString(), length: c.cycle.length, cycle: c.cycle.map(String) }));
out.plusCycles = findCycles(COLLATZ, 400, 4000, 60).cycles.map((c) => c.cycle.map(String));
const series = [];
for (const [s, name] of [[9n, 'start −9'], [5n, 'start −5'], [17n, 'start −17']]) {
  const o = orbit(s, MINUS, 60, 60);
  const x = [], y = [];
  o.path.forEach((v, i) => { if (i <= 40) { x.push(i); y.push(+Math.log2(Number(v)).toFixed(4)); } });
  series.push({ name, kind: 'line', x, y });
}
const fig2 = chart({
  title: 'Negative starts without the sign function: three different loops',
  xLabel: 'step', yLabel: 'log₂ of |value|',
  series,
  xDomain: [0, 40], yDomain: [-0.3, 9],
  desc: 'Orbits of −9, −5 and −17 under the plain rule 3x + 1 extended to negative whole numbers, shown through the mirror map 3n − 1. The first two settle into a loop of length 5 and the third into a loop of length 18.',
  height: 300,
});

console.log(JSON.stringify(out, null, 1));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'floor', figure(fig1, 'Figure 1. Steps to reach 1 for odd starting values up to 20,001 (a sample of 62 of them), against 1 + log₂(3n + 1). The solid line is that floor; the larger marks are the paper\'s family (4ᵖ − 1)/3, the only starts that touch it. Counted with the Collatz dynamics tool\'s own orbits.'));
  md = inject(md, 'negatives', figure(fig2, 'Figure 2. What the paper\'s sign function buys. Extending 3x + 1 to negative numbers without it gives, in the mirror, the 3n − 1 map: −9 and −5 fall into a loop of length 5, while −17 has a loop of its own, 18 long. Our computation, not the paper\'s.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
