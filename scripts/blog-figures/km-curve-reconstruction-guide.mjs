// Figure for src/blog/guides/km-curve-reconstruction.md: a round trip. 300 simulated people (simulate() from
// src/lib/sci/survtools.ts, seed 3) give a Kaplan-Meier curve; we keep only its corner points and a numbers-at-risk table
// every 6 months, as a reader of a paper would have, rebuild the people with guyot() and draw both curves.
// Run: node scripts/blog-figures/km-curve-reconstruction-guide.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { simulate, guyot } from '../../src/lib/sci/survtools.ts';
import { kaplanMeier, survivalAt } from '../../src/lib/sci/survival.ts';

const ART = new URL('../../src/blog/guides/km-curve-reconstruction.md', import.meta.url);
const people = simulate({ n: 300, median: 24, accrual: 24, followUp: 36, dropout: 0.01, seed: 3 });
const km0 = kaplanMeier(people.map((p) => p.t), people.map((p) => p.e));
// "Digitise": read the true curve every 0.5 months (what a careful reader clicks along the steps).
const grid = Array.from({ length: 121 }, (_, i) => i * 0.5);
const pts = grid.map((t) => ({ t, s: survivalAt(km0, t) }));
const risk = [0, 6, 12, 18, 24, 30, 36, 42, 48, 54].map((t) => ({ t, n: people.filter((p) => p.t >= t).length }));
const g = guyot(pts, risk);
const km1 = kaplanMeier(g.times, g.events);
const r = (x) => +(x * 100).toFixed(2);
const med = (km) => grid.find((t) => survivalAt(km, t) <= 0.5);
const svg = chart({
  title: 'Original and rebuilt Kaplan-Meier curves', xLabel: 'Months', yLabel: 'Event-free (%)',
  series: [{ name: 'Original (300 simulated people)', kind: 'line', x: grid, y: grid.map((t) => r(survivalAt(km0, t))) }, { name: 'Rebuilt with the Guyot method', kind: 'line', x: grid, y: grid.map((t) => r(survivalAt(km1, t))), dash: '5 4' }],
  xDomain: [0, 60], yDomain: [0, 100],
  desc: 'The rebuilt curve lies on top of the original; at 12, 24, 36 and 48 months they differ by less than half a percentage point.', height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'rt', figure(svg, `A round trip with simulated data: the original curve, and the curve from ${g.times.length} people rebuilt from its points and a numbers-at-risk table every 6 months. Events: ${people.filter((p) => p.e).length} original, ${g.events.filter((e) => e).length} rebuilt.`));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB', risk.map((x) => x.n).join(' '), [12, 24, 36, 48].map((t) => `${t}: ${r(survivalAt(km0, t))} vs ${r(survivalAt(km1, t))}`).join('; '), 'medians', med(km0), med(km1), 'events', people.filter((p) => p.e).length, g.events.filter((e) => e).length, g.warnings);
