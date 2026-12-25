// Figures for src/blog/discoveries/mazama-cleetwood-eruption-column-height-mass-eruption-rate-power-law-check.md, made with
// the maths of the Eruption column tool (src/lib/sci/eruption.ts: Mastin power law and Morton-Taylor-Turner plume theory).
// Run: node scripts/blog-figures/mazama-cleetwood-eruption-column-height-mass-eruption-rate-power-law-check.mjs
import fs from 'node:fs';
import { vFromHeight, heightFromV, mttFlux, qFromFlux, totals } from '../../src/lib/sci/eruption.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/mazama-cleetwood-eruption-column-height-mass-eruption-rate-power-law-check.md', import.meta.url);

// Inputs from the paper: Wiejaczka and Giachetti (2022), Front. Earth Sci. 10:853021 (CC BY 4.0), with its 2023 corrigendum.
// Lower Cleetwood eruption of Mount Mazama (about 7.7 ka). Three plume heights with the mass eruption rates tied to them.
const PAPER = [
  { label: 'Rossi-type model, lower Cleetwood', H: 19, Q: 3.1e7 },
  { label: 'Carey and Sparks model', H: 25, Q: 8.6e7 },
  { label: 'Earlier estimate (Young 1990)', H: 30, Q: 2e8 },
];
const A = 2.0, B = 0.241, RHO = 2500;                         // Mastin et al. (2009) defaults of the tool; OUR dense-rock density
const THERM = { cp: 1100, dT: 1000, rhoA: 1.0, cA: 1000, tA: 273 }; // the tool's default heat values (OUR assumption)
const ALPHA = 0.1, N = 0.01;
const VOL_BULK_KM3 = 0.98;                                     // lower Cleetwood deposit volume, non-DRE (paper, after corrigendum)
const r = (v, n = 2) => +v.toFixed(n);

const mastinQ = (H) => vFromHeight(H, A, B) * RHO;
const mttQ = (H) => qFromFlux(mttFlux(H * 1000, ALPHA, N), THERM);
const rows = PAPER.map((p) => ({ ...p, mastin: mastinQ(p.H), mtt: mttQ(p.H), ratio: mastinQ(p.H) / p.Q, backH: heightFromV(p.Q / RHO, A, B) }));
// How long would the lower Cleetwood have lasted? mass = bulk volume x deposit bulk density (OUR assumption, scanned) / MER.
const durations = [600, 1000, 1400].map((rb) => ({ rb, hours: [3.1e7, 8.6e7].map((Q) => (VOL_BULK_KM3 * 1e9 * rb) / Q / 3600) }));
const tot3h = totals(3.1e7, 3 * 3600, RHO, 1000);

const HS = Array.from({ length: 71 }, (_, i) => 12 + i * 0.3); // 12 to 33 km
const lg = (v) => r(Math.log10(v), 3);
const fig1 = chart({
  title: 'Column height against mass eruption rate', xLabel: 'Column height above the vent (km)', yLabel: 'Mass eruption rate (kg/s)',
  series: [
    { name: 'Power law, a = 2.00, b = 0.241', kind: 'line', x: HS.map((h) => r(h, 1)), y: HS.map((h) => lg(mastinQ(h))) },
    { name: 'Plume theory, default values', kind: 'line', dash: '5 4', x: HS.map((h) => r(h, 1)), y: HS.map((h) => lg(mttQ(h))) },
    { name: "The paper's three pairs", kind: 'dots', x: PAPER.map((p) => p.H), y: PAPER.map((p) => lg(p.Q)), size: 5 },
  ],
  xDomain: [12, 33], yDomain: [6.5, 8.6], yTicks: [7, 8], yFmt: (v) => `1e${v}`,
  desc: 'On a log scale, the Mastin power law passes through the paper\'s three pairs of plume height and mass eruption rate. Plume theory with the tool\'s default heat values gives rates about three times lower.',
  height: 280,
});
const fig2 = chart({
  title: 'How long the lower Cleetwood could have lasted', xLabel: 'Mass eruption rate (millions of kg/s)', yLabel: 'Duration (hours)',
  series: [600, 1000, 1400].map((rb) => ({ name: `deposit density ${rb} kg/m³`, kind: 'line', x: [20, 100], y: [20, 100].map((q) => r((VOL_BULK_KM3 * 1e9 * rb) / (q * 1e6) / 3600, 2)) })),
  xDomain: [20, 100], yDomain: [0, 20],
  desc: 'A deposit of 0.98 cubic kilometres, divided by the mass eruption rate, gives a duration of a few hours to under half a day, for three assumed deposit densities.',
  height: 260,
});

console.log(JSON.stringify({
  rows: rows.map((x) => ({ H: x.H, paperQ: x.Q, mastinQ: +x.mastin.toPrecision(3), ratio: r(x.ratio, 3), mtt: +x.mtt.toPrecision(3), backH: r(x.backH, 2), V: Math.round(vFromHeight(x.H, A, B)) })),
  durations: durations.map((d) => ({ rb: d.rb, h31: r(d.hours[0], 1), h86: r(d.hours[1], 1) })), tot3h,
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'hq', figure(fig1, 'Figure 1. The tool\'s power law (solid) against the three height and mass-rate pairs printed in the paper (dots), and the plume-theory curve (dashed) with the tool\'s default heat, air and entrainment values, which are our assumptions.'));
  md = inject(md, 'dur', figure(fig2, 'Figure 2. Duration implied by the lower Cleetwood deposit volume of 0.98 km³ (from the paper) for a range of mass eruption rates, using three assumed deposit bulk densities (our assumption).'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
