// Figures for src/blog/discoveries/neodymium-150-coincidence-interval-is-feldman-cousins-at-b-2p53.md,
// made with the maths of the Upper limits tool (src/lib/sci/upper-limits.ts).
// Run: node scripts/blog-figures/neodymium-150-coincidence-interval-is-feldman-cousins-at-b-2p53.mjs
import fs from 'node:fs';
import * as U from '../../src/lib/sci/upper-limits.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/neodymium-150-coincidence-interval-is-feldman-cousins-at-b-2p53.md', import.meta.url);

// Values stated in the paper: Barabash, A. S. et al. (2025), European Physical Journal C 85: 174,
// doi:10.1140/epjc/s10052-025-13901-y (CC BY 4.0, from Crossref). Coincidence search for the 2nu2beta decay
// of 150Nd to the 740.5 keV 0+1 level of 150Sm, through the 334.0 and 406.5 keV gamma pair:
// n0 = 9 counts, known mean background b = 2.53(21), signal interval 3.80-10.3 counts at 68.27 % CL,
// efficiency 0.000426(2), selection efficiency 0.893, 4.10(7)e23 nuclei of 150Nd, live time 5.845 yr,
// sample mass 2381 g, and T1/2 = [0.98 +0.69 -0.36 (stat)] x 10^20 yr.
const P = { n0: 9, b: 2.53, db: 0.21, eff: 0.000426, esel: 0.893, N: 4.10e23, t: 5.845, loPrinted: 3.80, hiPrinted: 10.3 };
const none = (b) => ({ kind: 'none', b, db: 0 });
const CL68 = 0.6827, CL90 = 0.90;
const half = (S) => (Math.LN2 * P.N * P.t * P.eff * P.esel) / S; // years

const iv68 = U.fcInterval(P.n0, none(P.b), CL68);
const iv90 = U.fcInterval(P.n0, none(P.b), CL90);
const iv68g = U.fcInterval(P.n0, { kind: 'gauss', b: P.b, db: P.db }, CL68);
const R = {
  iv68: [iv68.lo, iv68.hi], iv90: [iv90.lo, iv90.hi], iv68gauss: [iv68g.lo, iv68g.hi],
  at2p50: (() => { const v = U.fcInterval(P.n0, none(2.50), CL68); return [v.lo, v.hi]; })(),
  at2p60: (() => { const v = U.fcInterval(P.n0, none(2.60), CL68); return [v.lo, v.hi]; })(),
  central: P.n0 - P.b,
  T: half(P.n0 - P.b), Tlo: half(iv68.hi), Thi: half(iv68.lo),
  T90: [half(iv90.hi), half(iv90.lo)],
  p: U.pValue(P.n0, none(P.b)), Z: U.zFromP(U.pValue(P.n0, none(P.b))), Zasimov: U.zAsimov(P.n0 - P.b, P.b),
  methods: {
    fc: iv90.hi, classical: U.classicalUpper(P.n0, none(P.b), CL90), cls: U.clsCountUpper(P.n0, none(P.b), CL90),
    bayesFlat: U.bayesUpper(P.n0, none(P.b), CL90, 'flat'), bayesJeffreys: U.bayesUpper(P.n0, none(P.b), CL90, 'jeffreys'),
    rolke: U.rolke(P.n0, none(P.b), CL90).hi,
  },
  expected90: U.expectedLimits('fc', none(P.b), CL90),
  lines: [[334.0, 616, 141, 0.0212], [406.5, 341, 111, 0.0217]].map(([E, S, dS, e]) => ({
    E, S, dS, eff: e,
    Thalf: (Math.LN2 * P.N * P.t * e) / S,
    expected: (Math.LN2 * P.N * P.t * e) / half(P.n0 - P.b),
  })),
};
R.lines.forEach((l) => { l.sigma = (l.S - l.expected) / l.dS; });
R.methodHalf = Object.fromEntries(Object.entries(R.methods).map(([k, v]) => [k, half(v)]));

// ---------- Figure 1: the Feldman-Cousins confidence belt ----------
const tab = U.fcTable(none(P.b), CL68, 40);
const tab90 = U.fcTable(none(P.b), CL90, 40);
const fig1 = chart({
  title: 'Feldman-Cousins belt for a background of 2.53', xLabel: 'Signal counts μ', yLabel: 'Counts seen, n',
  series: [
    { name: '68.27 %', kind: 'line', x: tab.belt.mu, y: tab.belt.nlo },
    { name: '68.27 % ', kind: 'line', noLegend: true, x: tab.belt.mu, y: tab.belt.nhi, colour: 'var(--c-blog)' },
    { name: '90 %', kind: 'line', x: tab90.belt.mu, y: tab90.belt.nlo, colour: 'var(--c-tools)', dash: '5 4' },
    { name: '90 % ', kind: 'line', noLegend: true, x: tab90.belt.mu, y: tab90.belt.nhi, colour: 'var(--c-tools)', dash: '5 4' },
  ],
  xDomain: [0, 18], yDomain: [0, 24],
  hlines: [{ y: P.n0, text: 'n = 9 seen' }],
  vlines: [{ x: iv68.lo, text: '3.81' }, { x: iv68.hi, text: '10.25' }],
  desc: 'The acceptance bands of the Feldman-Cousins construction for a known background of 2.53 counts. The horizontal line at nine counts cuts the 68.27 per cent band between signal values 3.81 and 10.25.',
  height: 300,
});

// ---------- Figure 2: the interval endpoints as the background is varied ----------
const BS = Array.from({ length: 101 }, (_, i) => (i * 5) / 100);
const lows = BS.map((b) => U.fcInterval(P.n0, none(b), CL68).lo);
const highs = BS.map((b) => U.fcInterval(P.n0, none(b), CL68).hi);
const fig2 = chart({
  title: 'Only one background reproduces the printed 3.80', xLabel: 'Assumed mean background, counts', yLabel: 'Interval endpoint, signal counts',
  series: [
    { name: 'Lower end', kind: 'line', x: BS, y: lows },
    { name: 'Upper end', kind: 'line', x: BS, y: highs, colour: 'var(--c-tools)' },
  ],
  xDomain: [0, 5], yDomain: [0, 14],
  hlines: [{ y: P.loPrinted, text: 'printed 3.80' }, { y: P.hiPrinted, text: 'printed 10.3' }],
  vlines: [{ x: P.b, text: 'b = 2.53' }],
  desc: 'Both ends of the 68.27 per cent Feldman-Cousins interval for nine observed counts fall by one count for every extra count of background. The printed 3.80 picks out a background of 2.53.',
  height: 290,
});

// ---------- Figure 3: half-life against signal counts, with the two intervals ----------
const SS = Array.from({ length: 121 }, (_, i) => 1.5 + (i * (16 - 1.5)) / 120);
const fig3 = chart({
  title: 'From counts to a half-life', xLabel: 'Signal counts attributed to the decay', yLabel: 'T½ (10²⁰ years)',
  series: [{ name: '', noLegend: true, kind: 'line', x: SS, y: SS.map((S) => half(S) / 1e20) }],
  xDomain: [1.5, 16], yDomain: [0, 4],
  bands: [{ x0: iv68.lo, x1: iv68.hi, text: '68.27 %' }],
  vlines: [{ x: P.n0 - P.b, text: '6.47' }, { x: iv90.lo, text: '90 %', left: true, dy: 18 }, { x: iv90.hi, text: '90 %', dy: 18 }],
  hlines: [{ y: half(P.n0 - P.b) / 1e20, text: '0.977' }],
  desc: 'The half-life implied by a given number of signal counts, with the shaded 68.27 per cent Feldman-Cousins interval and the 90 per cent endpoints marked. The central value is 0.977 times ten to the twenty years.',
  height: 290,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'belt', figure(fig1, `Figure 1. The Feldman-Cousins confidence belt the Upper limits tool constructs for a known mean background of 2.53 counts, at 68.27 % and 90 % confidence. Reading across at the nine counts the paper saw gives [${iv68.lo.toFixed(3)}, ${iv68.hi.toFixed(3)}] and [${iv90.lo.toFixed(3)}, ${iv90.hi.toFixed(3)}] signal counts.`));
md = inject(md, 'bscan', figure(fig2, 'Figure 2. Both ends of the 68.27 % interval for nine observed counts, as the assumed background is varied. The printed lower end of 3.80 is reproduced only at b = 2.53, the paper’s own first-approach background; b = 2.5 would have printed 3.84.'));
md = inject(md, 'halflife', figure(fig3, 'Figure 3. The half-life that follows from a given signal count, with the paper’s own efficiency, selection efficiency, nuclide count and live time. The shaded band is the 68.27 % Feldman-Cousins interval; the outer marks are the 90 % endpoints.'));
fs.writeFileSync(ART, md);

console.log(JSON.stringify(R, null, 1));
console.log('sizes', fig1.length, fig2.length, fig3.length);
