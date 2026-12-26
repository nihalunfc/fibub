// Figures for src/blog/discoveries/swot-satellite-maps-tsunami-loyalty-islands-2023-speed-dispersion-and-fault-size-checked.md,
// made with the maths of the Wave calculator (src/lib/sci/waves.ts) and the Earthquake locator (src/lib/sci/quake.ts).
// Run: node scripts/blog-figures/swot-satellite-maps-tsunami-loyalty-islands-2023-speed-dispersion-and-fault-size-checked.mjs
import fs from 'node:fs';
import { wave, G } from '../../src/lib/sci/waves.ts';
import { gcDistance, momentMagnitude, momentFromMw, seismicMoment } from '../../src/lib/sci/quake.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/swot-satellite-maps-tsunami-loyalty-islands-2023-speed-dispersion-and-fault-size-checked.md', import.meta.url);
// Roger et al. (2026), NHESS 26, 943-954: median depth, first snapshot time, speed, epicentre, fault plane, slip, magnitude.
const DEPTH = 3000, T0 = 61 * 60, EPI = [-23.35, 170.89], LEN = 95e3, WID = 48e3, SLIP = 1.7, MW = 7.7;
const RIG = [30, 50]; // GPa: our assumptions (the paper does not print its rigidity)

/** Period (s) of a wave of length L (m) in water of depth h, then all the tool's wave properties for it. */
const byLength = (L, h = DEPTH) => { const k = (2 * Math.PI) / L; return wave((2 * Math.PI) / Math.sqrt(G * k * Math.tanh(k * h)), h); };
const reach = (L) => (byLength(L).Cg * T0) / 1000; // km covered by the wave energy at the first snapshot
const longWave = Math.sqrt(G * DEPTH), area = LEN * WID;
const ratio = (mw, mu) => momentFromMw(mw) / seismicMoment(mu * 1e9, area, SLIP);

console.log(JSON.stringify({
  longWaveKmh: longWave * 3.6, reachLongKm: (longWave * T0) / 1000, km5min: longWave * 300 / 1000, sec8km: 8000 / longWave,
  north18S: gcDistance(...EPI, -18, EPI[1]), south29S: gcDistance(...EPI, -29, EPI[1]),
  waves: [10, 20, 30, 50, 100, 120].map((L) => { const w = byLength(L * 1000); return { L, T: w.T ?? w.L / w.C, C: w.C, Cg: w.Cg, CgKmh: w.Cg * 3.6, reach: reach(L * 1000) }; }),
  tool132: wave(132, DEPTH), tool586: wave(586, DEPTH),
  mw: RIG.map((mu) => momentMagnitude(seismicMoment(mu * 1e9, area, SLIP))), m0_30: seismicMoment(30e9, area, SLIP), m0_77: momentFromMw(MW),
  ratio30: [7.65, 7.7, 7.75].map((m) => ratio(m, 30)), ratio50: [7.65, 7.7, 7.75].map((m) => ratio(m, 50)),
  slip30: ratio(MW, 30) * SLIP, slip50: ratio(MW, 50) * SLIP, rigidityNeeded: ratio(MW, 1),
}, (k, v) => (typeof v === 'number' ? +v.toPrecision(5) : v), 1));

// Figure 1: how far waves of each length have travelled at the first snapshot.
const ls = Array.from({ length: 58 }, (_, i) => 6 + i * 2);
const fig1 = chart({
  title: 'Distance covered 61 minutes after the earthquake', xLabel: 'Wavelength (km)', yLabel: 'Distance (km)',
  series: [
    { name: 'wave energy, 3,000 m of water', x: ls, y: ls.map((L) => +reach(L * 1000).toFixed(1)) },
    { name: 'waves in the table', kind: 'dots', size: 4, x: [10, 20, 30, 50, 100], y: [10, 20, 30, 50, 100].map((L) => +reach(L * 1000).toFixed(1)) },
  ],
  xDomain: [0, 122], yDomain: [100, 700], hlines: [{ y: +((longWave * T0) / 1000).toFixed(1), text: 'long-wave limit, 628 km' }],
  desc: 'In 3,000 metres of water, energy in 10 kilometre waves covers 262 kilometres in 61 minutes, 20 kilometre waves 440, 50 kilometre waves 586, and 100 kilometre waves 617, close to the limit of 628 kilometres.', height: 300,
});
// Figure 2: magnitude against slip for the paper's fault plane, two rigidities.
const ss = Array.from({ length: 31 }, (_, i) => +(1 + i * 0.1).toFixed(1));
const fig2 = chart({
  title: 'Magnitude of a 95 km by 48 km fault', xLabel: 'Average slip (m)', yLabel: 'Moment magnitude Mw',
  series: RIG.map((mu, i) => ({ name: `rigidity ${mu} GPa`, x: ss, y: ss.map((s) => +momentMagnitude(seismicMoment(mu * 1e9, area, s)).toFixed(4)), dash: i ? '6 4' : undefined })),
  xDomain: [1, 4], yDomain: [7.3, 7.95], hlines: [{ y: MW, text: '' }], vlines: [{ x: SLIP, text: 'slip used: 1.7 m' }],
  desc: 'With 1.7 metres of slip the fault gives magnitude 7.51 at a rigidity of 30 gigapascals and 7.66 at 50. A dashed line marks 7.7, reached at 3.3 metres and 2.0 metres of slip.', height: 300,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'reach', figure(fig1, 'Figure 1. How far the energy of each wavelength travels in 61 minutes, from the Wave calculator’s group speed in 3,000 m of water. A single depth is our simplification.'));
  md = inject(md, 'slip', figure(fig2, 'Figure 2. Moment magnitude against average slip for the paper’s fault plane, from the Earthquake locator’s formula. The horizontal dashed line is the reported Mw 7.7. The rigidities are our assumptions.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
