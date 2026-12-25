// Figures for src/blog/discoveries/surgical-clerkship-attendance-124-activities-group-means-reconcile.md, made with the
// Attendance calculator's own maths. Its calc() lives inside src/tools/attendance-calculator/Tool.astro, so it is copied
// here line for line (keep in step with that file).
// Run: node scripts/blog-figures/surgical-clerkship-attendance-124-activities-group-means-reconcile.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/discoveries/surgical-clerkship-attendance-124-activities-group-means-reconcile.md', import.meta.url);

// --- copied from src/tools/attendance-calculator/Tool.astro ---
/** Pure maths on whole classes. p is the target in percent. */
const calc = (a, t, p) => {
  const pct = (a / t) * 100;
  const miss = Math.max(0, Math.floor((100 * a - p * t) / p + 1e-9));
  let need = 0, impossible = false;
  if (pct < p - 1e-9) { if (p >= 100) impossible = true; else need = Math.ceil((p * t - 100 * a) / (100 - p) - 1e-9); }
  return { pct, ok: pct >= p - 1e-9, miss, need, impossible };
};
// --- end of copy ---

// Paper: Al Shenawi H, Yaghan R, Almarabheh A, Al Shenawi N (2021), BMC Medical Education 21: 396, doi:10.1186/s12909-021-02833-2 (CC BY 4.0).
const T = 44 + 5 + 75; // problem-based, simulation-centre and hospital activities per rotation
const N = 331, MEAN = 64.53, SD = 24.98;
const PERF = [['Weak (below 65 %)', 42, 47.95], ['Good (65 to 75 %)', 108, 57.62], ['Very good (75 to 85 %)', 126, 67.82], ['Excellent (85 % and up)', 55, 83.16]];
const BANDS = [['50 % or less', 102, 69.97, 35], ['50 to 59 %', 22, 73.10, 55], ['60 to 69 %', 31, 74.33, 65], ['70 to 79 %', 56, 76.69, 75], ['80 to 89 %', 65, 78.83, 85], ['90 to 100 %', 55, 79.67, 95]];
console.log('activities per rotation', T);
console.log('students: performance groups', PERF.reduce((s, r) => s + r[1], 0), '; attendance bands', BANDS.reduce((s, r) => s + r[1], 0), '; men + women', 111 + 220);
const wPerf = PERF.reduce((s, r) => s + r[1] * r[2], 0) / N, wSex = (111 * 59.76 + 220 * 66.92) / N;
console.log('mean attendance from performance groups', wPerf.toFixed(3), '; from men and women', wSex.toFixed(3), '; printed', MEAN);
console.log('mean performance implied by the attendance bands', (BANDS.reduce((s, r) => s + r[1] * r[2], 0) / N).toFixed(2));
const pooled = (66.92 - 59.76) / (2.483 * Math.sqrt(1 / 111 + 1 / 220));
const between = 111 * (59.76 - MEAN) ** 2 + 220 * (66.92 - MEAN) ** 2, within = Math.sqrt((330 * SD ** 2 - between) / 329);
console.log('pooled SD implied by t = 2.483:', pooled.toFixed(2), '; within-sex SD from the total SD 24.98:', within.toFixed(2));
for (const [k, n, a] of PERF) console.log(`${k}: ${a} % = ${(a * T / 100).toFixed(1)} of ${T} activities`);
console.log('mean student:', (MEAN * T / 100).toFixed(1), 'activities; tool on 80 of 124 at 75 %:', JSON.stringify(calc(80, T, 75)));
for (const p of [50, 60, 70, 75, 80, 90]) { const a = Math.ceil(p * T / 100 - 1e-9); console.log(`${p} % of ${T}: at least ${a} activities, tool says ${calc(a, T, p).pct.toFixed(2)} %`); }
console.log('fixed rotation, 75 % rule: absences allowed', T - Math.ceil(0.75 * T), '; tool on 124 of 124 says can miss', calc(T, T, 75).miss);
console.log('tool on 103 of 124 (Excellent group mean):', JSON.stringify(calc(103, T, 75)), '; 60 of 124 (Weak):', JSON.stringify(calc(60, T, 75)));
console.log('check-it: 84 of 124 ->', JSON.stringify(calc(84, T, 75)), '; 93 of 124 ->', JSON.stringify(calc(93, T, 75)), '; 31 of 40 ->', JSON.stringify(calc(31, 40, 75)));

// Figure 1: performance against attendance band (band centres are our assumption), with the 75 % line in activities.
const fig1 = chart({
  title: 'Clerkship performance by attendance band (331 students)',
  xLabel: 'Attendance (% of 124 activities)', yLabel: 'Mean performance (%)',
  series: [{ name: 'Band means', kind: 'line', x: BANDS.map((b) => b[3]), y: BANDS.map((b) => b[2]) }, { name: 'dots', kind: 'dots', noLegend: true, x: BANDS.map((b) => b[3]), y: BANDS.map((b) => b[2]), size: 4 }],
  xDomain: [20, 100], yDomain: [66, 82], xTicks: [20, 40, 60, 80, 100], yTicks: [66, 70, 74, 78, 82],
  vlines: [{ x: calc(93, T, 75).pct, text: '75 % = 93 of 124', left: true }],
  desc: 'Mean clerkship performance rises from 70.0 % for students attending half or less of the 124 activities to 79.7 % for those attending 90 % or more. A 75 % rule would mean 93 of 124 activities.',
});
// Figure 2: the tool's "can miss" against the absences a fixed 124-activity rotation still allows, for a student who has attended everything so far.
const held = Array.from({ length: 125 }, (_, i) => i).filter((t) => t > 0);
const fig2 = chart({
  title: 'Absences left under a 75 % rule, for a student with full attendance so far',
  xLabel: 'Activities held so far (of 124)', yLabel: 'Activities that can still be missed',
  series: [
    { name: 'Tool: can miss (more activities added)', kind: 'step', x: held, y: held.map((t) => calc(t, t, 75).miss) },
    { name: 'Fixed 124-activity rotation', kind: 'line', dash: '6 4', x: held, y: held.map(() => T - Math.ceil(0.75 * T)) },
  ],
  xDomain: [0, 124], yDomain: [0, 45], xTicks: [0, 31, 62, 93, 124], yTicks: [0, 10, 20, 30, 40],
  desc: 'The tool counts every missed class as one more class held, so after 124 attended it says 41 can be missed. In a fixed rotation of 124 activities, a 75 % rule allows 31 absences in all.',
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'bands', figure(fig1, 'Figure 1. Mean clerkship performance in each attendance band, from the paper\'s text. Band centres on the x-axis are our assumption (the lowest band is drawn at 35 %). The dashed line is 75 % of the 124 activities, worked out with the Attendance calculator.'));
md = inject(md, 'miss', figure(fig2, 'Figure 2. The Attendance calculator\'s "can miss" assumes each missed class is added to the classes held. In a rotation with a fixed number of activities, the absences allowed are fixed instead: 124 − 93 = 31 under a 75 % rule. Made with the tool\'s calc().'));
fs.writeFileSync(ART, md);
console.log('svg bytes', fig1.length, fig2.length);
