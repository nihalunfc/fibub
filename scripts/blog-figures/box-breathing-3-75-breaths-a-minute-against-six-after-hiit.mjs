// Figures for src/blog/discoveries/box-breathing-3-75-breaths-a-minute-against-six-after-hiit.md, made with the
// Breathing exercise's own maths (src/lib/everyday/breathing.ts), plus heart-rate-zones (src/lib/sci/hrzones.ts) and
// effect-size-converter (src/lib/sci/effectsize.ts).
// Paper: Kasap M, Aydin GR (2025), PLOS ONE 20(11): e0336615, doi:10.1371/journal.pone.0336615 (CC BY 4.0).
// Run: node scripts/blog-figures/box-breathing-3-75-breaths-a-minute-against-six-after-hiit.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { PATTERNS, breathsPerMin, cycleLen, phaseAt } from '../../src/lib/everyday/breathing.ts';
import { maxHR, hrAt } from '../../src/lib/sci/hrzones.ts';
import { independent, paired } from '../../src/lib/sci/effectsize.ts';
const ART = new URL('../../src/blog/discoveries/box-breathing-3-75-breaths-a-minute-against-six-after-hiit.md', import.meta.url);

const box = PATTERNS.box, six = { name: '6 breaths a minute (5-5)', in: 5, hold1: 0, out: 5, hold2: 0 };
for (const p of [box, six, PATTERNS.coherent, PATTERNS['478']]) console.log(`${p.name}: cycle ${cycleLen(p)} s, ${breathsPerMin(p).toFixed(3)} breaths a minute, ${(100 * (p.hold1 + p.hold2) / cycleLen(p)).toFixed(0)} % of the time holding`);
// One 60 s rest, sampled every 0.1 s with the tool's phaseAt().
const sample = (p) => { let held = 0, starts = 0, prev = null; for (let i = 0; i < 600; i++) { const s = phaseAt(i / 10, p); if (s.phase === 'Hold' || s.phase === 'Rest') held += 0.1; if (s.phase === 'Breathe in' && prev !== 'Breathe in') starts++; prev = s.phase; } return { held: +held.toFixed(1), starts, at60: phaseAt(60, p) }; };
for (const p of [box, six]) { const r = sample(p); console.log(`${p.name} in one 60 s rest: ${r.starts} breaths begun, ${r.held} s holding, at 60 s: ${r.at60.phase} (cycle ${r.at60.cycle})`); }
console.log('ten 60 s rests (our reading): box', (10 * breathsPerMin(box)).toFixed(1), 'breaths; 5-5', (10 * breathsPerMin(six)).toFixed(1), 'breaths; box holding', 10 * sample(box).held, 's');
console.log('6 bpm is', (1 / 10).toFixed(2), 'Hz; box', (breathsPerMin(box) / 60).toFixed(4), 'Hz; tool coherent', (breathsPerMin(PATTERNS.coherent) / 60).toFixed(4), 'Hz');

// Heart rate against the Tanaka maximum at the group's mean age.
const age = 20.95, hmax = maxHR(age, 'tanaka');
console.log('Tanaka HRmax at', age, ':', hmax.toFixed(2), '; 85-95 %:', hrAt(0.85, hmax).toFixed(1), '-', hrAt(0.95, hmax).toFixed(1));
const HR = [['Box', 164.65, 9.40], ['Spontaneous', 159.05, 10.38], ['6 a minute', 154.77, 12.18]];
for (const [k, m] of HR) console.log(`${k}: ${m} bpm = ${(100 * m / hmax).toFixed(1)} % of HRmax`);

// Cohen's d from the printed means and SDs (n = 40 each): pooled SD (independent()) and average SD (paired().dav).
const n = 40;
const pairs = [
  ['HR, box vs 6 a minute', 164.65, 9.40, 154.77, 12.18, 0.907],
  ['Recovery time, box vs 6 a minute', 753.02, 150.60, 675.70, 157.24, 0.502],
  ['RPE, box vs 6 a minute', 17.27, 1.30, 15.25, 1.08, 1.694],
  ['RPE, box vs spontaneous', 17.27, 1.30, 15.25, 1.35, 1.525],
];
const rows = [];
for (const [k, m1, s1, m2, s2, paper] of pairs) {
  const ind = independent({ m1, s1, n1: n, m2, s2, n2: n });
  const dav = -paired({ m1, s1, m2, s2, n, r: 0.5 }).dav;
  // Rounding budget: means +/- 0.005 (or 0.005 in their last place), SDs likewise; worst cases of the pooled-SD d.
  const u = k.startsWith('RPE') || k.startsWith('HR') ? 0.005 : 0.005;
  const lo = independent({ m1: m1 - u, s1: s1 + u, n1: n, m2: m2 + u, s2: s2 + u, n2: n }).d, hi = independent({ m1: m1 + u, s1: s1 - u, n1: n, m2: m2 - u, s2: s2 - u, n2: n }).d;
  const loA = -paired({ m1: m1 - u, s1: s1 + u, m2: m2 + u, s2: s2 + u, n, r: 0.5 }).dav, hiA = -paired({ m1: m1 + u, s1: s1 - u, m2: m2 - u, s2: s2 - u, n, r: 0.5 }).dav;
  console.log(`${k}: pooled-SD d ${ind.d.toFixed(3)} [${lo.toFixed(3)}, ${hi.toFixed(3)}], average-SD d ${dav.toFixed(3)} [${loA.toFixed(3)}, ${hiA.toFixed(3)}], paper ${paper}`);
  rows.push([k, ind.d, dav, paper]);
}
// What a paired dz would be at different within-person correlations, for the HR pair.
for (const r of [0.3, 0.5, 0.7]) console.log(`HR dz if the within-person correlation were ${r}: ${(-paired({ m1: 164.65, s1: 9.40, m2: 154.77, s2: 12.18, n, r }).dz).toFixed(2)}`);

// Figure 1: lung-fullness trace over one 60 s rest from the tool's phaseAt().
const ts = Array.from({ length: 241 }, (_, i) => i / 4);
const fig1 = chart({
  title: 'One 60-second rest, paced by the Breathing exercise',
  xLabel: 'Time in the rest (s)', yLabel: 'Lungs (0 = empty, 1 = full)',
  series: [
    { name: 'Box 4-4-4-4 (3.75 a minute)', kind: 'line', x: ts, y: ts.map((t) => +phaseAt(t, box).size.toFixed(3)) },
    { name: '5-5 (6 a minute)', kind: 'line', dash: '6 4', x: ts, y: ts.map((t) => +phaseAt(t, six).size.toFixed(3)) },
  ],
  xDomain: [0, 60], yDomain: [0, 1.25], xTicks: [0, 10, 20, 30, 40, 50, 60], yTicks: [0, 0.5, 1],
  desc: 'In a 60 second rest the box pattern begins 4 breaths and holds the breath for 28 seconds; the 5-5 pattern makes 6 full breaths with no hold.',
});
// Figure 2: post-exercise heart rate as % of the Tanaka maximum, with the 85-95 % work band.
const fig2 = chart({
  title: 'Heart rate after the session, as a share of estimated maximum',
  xLabel: 'Condition (1 = box, 2 = spontaneous, 3 = 6 a minute)', yLabel: '% of Tanaka maximum (193 bpm)',
  series: [
    { name: 'Mean', kind: 'dots', x: [1, 2, 3], y: HR.map(([, m]) => +(100 * m / hmax).toFixed(2)), size: 5 },
    { name: 'Mean ± SD', kind: 'line', x: [1, 1], y: [100 * (164.65 - 9.40) / hmax, 100 * (164.65 + 9.40) / hmax].map((v) => +v.toFixed(2)) },
    { name: '', noLegend: true, kind: 'line', x: [2, 2], y: [100 * (159.05 - 10.38) / hmax, 100 * (159.05 + 10.38) / hmax].map((v) => +v.toFixed(2)) },
    { name: '', noLegend: true, kind: 'line', x: [3, 3], y: [100 * (154.77 - 12.18) / hmax, 100 * (154.77 + 12.18) / hmax].map((v) => +v.toFixed(2)) },
  ],
  xDomain: [0.5, 3.5], yDomain: [70, 100], xTicks: [1, 2, 3], yTicks: [70, 75, 80, 85, 90, 95, 100],
  hlines: [{ y: 85, text: '85 % (work target floor)' }],
  desc: 'After the session, mean heart rate was 85.2 % of the estimated maximum with box breathing, 82.3 % with spontaneous breathing and 80.1 % with 6 breaths a minute.',
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'trace', figure(fig1, 'Figure 1. How full the lungs are through one 60-second rest, from the Breathing exercise\'s phaseAt(): box breathing (4 s in, 4 s hold, 4 s out, 4 s rest) and the paper\'s 5-5 pattern. Breathing in is drawn as a straight rise, as the tool\'s pacer circle grows.'));
md = inject(md, 'hr', figure(fig2, 'Figure 2. Post-exercise heart rate (mean and ±1 SD, from the paper\'s text) divided by the Tanaka estimate of maximum heart rate at the group\'s mean age of 20.95 years (193.3 bpm), worked out with the Heart rate zones maths.'));
fs.writeFileSync(ART, md);
console.log('svg bytes', fig1.length, fig2.length);
