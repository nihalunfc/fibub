// Figure for src/blog/guides/censoring-simulator.md: one simulated study (the tool's simulate(), seed 7) read three
// ways, against the true curve. simulate() and naive() from src/lib/sci/survtools.ts, kaplanMeier() and survivalAt()
// from src/lib/sci/survival.ts, as the tool uses them. Run: node scripts/blog-figures/censoring-simulator-guide.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { simulate, naive } from '../../src/lib/sci/survtools.ts';
import { kaplanMeier, survivalAt } from '../../src/lib/sci/survival.ts';

const ART = new URL('../../src/blog/guides/censoring-simulator.md', import.meta.url);
const P = { n: 400, median: 30, accrual: 24, followUp: 24, dropout: -Math.log(1 - 0.08) / 12, seed: 7 };
const people = simulate(P);
const km = kaplanMeier(people.map((p) => p.t), people.map((p) => p.e));
const grid = Array.from({ length: 49 }, (_, i) => i);
const truth = (t) => Math.exp((-Math.LN2 / P.median) * t);
const r = (x) => +(x * 100).toFixed(2);
const at = (t) => ({ truth: r(truth(t)), km: r(survivalAt(km, t)), asSurv: r(naive(people, t).asSurvivors), dropped: r(naive(people, t).dropped) });
const ev = people.filter((p) => p.e).length, end = people.filter((p) => p.why === 'end').length, lost = people.filter((p) => p.why === 'lost').length;
const svg = chart({
  title: 'One simulated study, read three ways', xLabel: 'Months', yLabel: 'Event-free (%)',
  series: [
    { name: 'Kaplan-Meier', kind: 'line', x: grid, y: grid.map((t) => r(survivalAt(km, t))) },
    { name: 'Censored counted as event-free', kind: 'line', x: grid, y: grid.map((t) => r(naive(people, t).asSurvivors)), dash: '6 4' },
    { name: 'Censored left out', kind: 'line', x: grid, y: grid.map((t) => r(naive(people, t).dropped)), dash: '2 3' },
    { name: 'True curve', kind: 'line', x: grid, y: grid.map((t) => r(truth(t))), colour: 'var(--muted)' },
  ],
  xDomain: [0, 48], yDomain: [0, 100],
  desc: 'The Kaplan-Meier line follows the true curve; counting censored people as event-free drifts too high and leaving them out drifts too low.', height: 300,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'sim', figure(svg, `400 made-up people, true median 30 months, recruited over 24 months, followed 24 more, 8 % a year lost to follow-up (seed 7). ${ev} had the event, ${end} were still event-free at the end and ${lost} were lost. Simulated data, not a real study.`));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB', { ev, end, lost }, at(24), at(36), at(46));
