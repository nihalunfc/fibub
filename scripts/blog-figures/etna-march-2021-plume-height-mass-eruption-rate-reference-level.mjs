// Figures for src/blog/discoveries/etna-march-2021-plume-height-mass-eruption-rate-reference-level.md, made with the
// maths of the Eruption column tool (src/lib/sci/eruption.ts: the Mastin power law and the Morton-Taylor-Turner plume).
// Run: node scripts/blog-figures/etna-march-2021-plume-height-mass-eruption-rate-reference-level.mjs
import fs from 'node:fs';
import { heightFromV, vFromHeight, mttHeight, fluxFromQ, totals } from '../../src/lib/sci/eruption.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/etna-march-2021-plume-height-mass-eruption-rate-reference-level.md', import.meta.url);

// Power law and plume-theory settings: the Eruption column tool's own defaults.
const A = 2.00, B = 0.241, RHO = 2500;                                   // Mastin et al. (2009); DRE density kg/m3
const TH = { cp: 1100, dT: 1000, rhoA: 1.0, cA: 1000, tA: 273 };          // magma and air thermal values
const ALPHA = 0.1;                                                        // top-hat entrainment coefficient
const VENT = 3.3;                                                         // km above sea level, OUR assumption for Etna's summit craters

const hAboveVent = (Q) => heightFromV(Q / RHO, A, B);                     // km above the vent
const qForHeight = (hAsl, vent = VENT) => vFromHeight(hAsl - vent, A, B) * RHO;
const mttTop = (Q, N) => mttHeight(fluxFromQ(Q, TH), ALPHA, N).top / 1000;

// The paper's three periods on 12 March 2021 (Mt Etna).
const PERIODS = [
  { when: '06:30-07:45 UTC', hours: 1.25, Q: 12000, hAsl: 5.8 },
  { when: '08:00-09:45 UTC', hours: 1.75, Q: 58800, hAsl: 10 },
  { when: '10:00-10:30 UTC', hours: 0.5, Q: 6300, hAsl: null },
];
for (const p of PERIODS) {
  const hv = hAboveVent(p.Q), t = totals(p.Q, p.hours * 3600, RHO);
  console.log(`${p.when}: Q = ${p.Q} kg/s -> power law ${hv.toFixed(2)} km above the vent = ${(hv + VENT).toFixed(2)} km a.s.l.` +
    (p.hAsl ? `, paper says ${p.hAsl} km a.s.l.; that height needs ${qForHeight(p.hAsl).toFixed(0)} kg/s (${(qForHeight(p.hAsl) / p.Q).toFixed(1)} times)` : '') +
    `; mass ${(t.mass / 1e6).toFixed(1)} kt, DRE ${(t.dre / 1e3).toFixed(1)} thousand m3`);
  console.log(`   plume theory tops: N = 0.010 -> ${(mttTop(p.Q, 0.010) + VENT).toFixed(2)} km a.s.l., N = 0.012 -> ${(mttTop(p.Q, 0.012) + VENT).toFixed(2)} km a.s.l.`);
}
// The buoyancy frequency plume theory would need for the 08:00-09:45 pair.
{ let lo = 0.002, hi = 0.05; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; mttTop(58800, m) > 10 - VENT ? (lo = m) : (hi = m); }
  console.log('plume theory reaches 10 km a.s.l. at 58,800 kg/s only if N =', lo.toFixed(5), '1/s'); }
console.log('erupted mass if the rate were 377,180 kg/s for 1.75 h:', (totals(377180, 1.75 * 3600, RHO).mass / 1e6).toFixed(0), 'kt');

// Figure 1: height against rate, the two models and the paper's points.
const lq = Array.from({ length: 101 }, (_, i) => 3 + (i * 3) / 100); // log10 of the mass eruption rate, 1e3 to 1e6
const fig1 = chart({
  title: 'Column height against mass eruption rate',
  xLabel: 'Mass eruption rate (kg/s)', yLabel: 'Column top (km above sea level)',
  width: 560, height: 330, yDomain: [3, 15],
  series: [
    { name: 'Power law (Mastin 2009)', x: lq, y: lq.map((l) => hAboveVent(10 ** l) + VENT) },
    { name: 'Plume theory, N = 0.010/s', x: lq, y: lq.map((l) => mttTop(10 ** l, 0.010) + VENT), dash: '5 4' },
    { name: 'Plume theory, N = 0.012/s', x: lq, y: lq.map((l) => mttTop(10 ** l, 0.012) + VENT), dash: '2 3' },
    { name: 'The paper’s two pairs', x: [Math.log10(12000), Math.log10(58800)], y: [5.8, 10], kind: 'dots', size: 4 },
  ],
  xFmt: (t) => (Number.isInteger(t) ? `1e${t}` : ''),
  xTicks: [3, 3.5, 4, 4.5, 5, 5.5, 6],
  hlines: [{ y: 11.5, text: 'satellite cloud top, 11.5 km' }, { y: VENT, text: 'vent, 3.3 km' }],
  desc: 'Both models put a 12,000 kg/s plume near 6 km above sea level, close to the paper. Neither can lift a 10 km column on 58,800 kg/s: the power law needs 377,000 kg/s.',
});

// Figure 2: how much the answer depends on the vent elevation you assume.
const vents = Array.from({ length: 81 }, (_, i) => 2.0 + i * 0.05);
const fig2 = chart({
  title: 'A 10 km column: the rate depends on where you measure from',
  xLabel: 'Vent elevation assumed (km above sea level)', yLabel: 'Mass eruption rate needed (kg/s)',
  width: 560, height: 310, yDomain: [4, 6.2],
  series: [{ name: 'Power law, for a 10 km a.s.l. top', x: vents, y: vents.map((v) => Math.log10(qForHeight(10, v))) }],
  yFmt: (t) => `1e${t.toFixed(1)}`,
  hlines: [{ y: Math.log10(58800), text: 'the paper’s 58,800 kg/s' }],
  vlines: [{ x: VENT, text: 'Etna’s summit' }],
  desc: 'Reading the 10 km column height above sea level over a 3.3 km vent demands 377,000 kg/s; the paper’s 58,800 kg/s would only fit a vent more than 5.7 km above sea level.',
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'models', figure(fig1, 'Figure 1. Column top against mass eruption rate for the Eruption column tool’s two models, with Etna’s summit taken as 3.3 km above sea level (our assumption). The dots are the two height-and-rate pairs printed in the paper.'));
md = inject(md, 'vent', figure(fig2, 'Figure 2. The mass eruption rate the power law needs to loft a column to 10 km above sea level, against the vent elevation you measure the height from. Note the logarithmic rate axis.'));
fs.writeFileSync(ART, md);
console.log('figures written');
