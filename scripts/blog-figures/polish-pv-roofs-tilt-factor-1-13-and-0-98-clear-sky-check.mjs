// Figures for src/blog/discoveries/polish-pv-roofs-tilt-factor-1-13-and-0-98-clear-sky-check.md, made with the
// maths of the Solar PV yield estimator (src/lib/sci/eng-pv.ts).
// Run: node scripts/blog-figures/polish-pv-roofs-tilt-factor-1-13-and-0-98-clear-sky-check.mjs
import fs from 'node:fs';
import { clearSkyYear, yieldOf, bestTilt, MONTHS } from '../../src/lib/sci/eng-pv.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/polish-pv-roofs-tilt-factor-1-13-and-0-98-clear-sky-check.md', import.meta.url);

// From the paper: Golisz et al. (2020), E3S Web Conf. 154, 05003 (CC BY 4.0).
const KWP1 = 39.78, KWP2 = 39.52, WW = 0.89;
const INS1 = 867.5, INS2 = 883.4, CC1 = 1.13, CC2 = 0.98;
const E1 = [720, 1040, 2770, 4120, 6040, 4830, 5060, 5080, 2710, 1570, 590, 450];
const E2 = [480, 820, 2500, 3560, 5780, 4620, 4930, 4480, 2130, 1110, 510, 260];
const SY1 = [18.10, 26.14, 69.63, 103.57, 151.84, 121.42, 127.20, 127.70, 68.12, 39.47, 14.83, 11.31];
const SY2 = [12.15, 20.75, 63.26, 90.08, 146.26, 116.90, 124.75, 113.36, 53.90, 28.09, 12.90, 6.58];
const T5 = [[35766, 34706, 40201, 39300], [33630, 30450, 32125, 33600]];
// Our assumptions: coordinates for the province, ground reflectance, and the opposite slope 180 degrees away.
const LAT = 53.5, LON = 20.3, ALBEDO = 0.2;
const AZ1 = 205, TILT1 = 30, AZ2A = 66, AZ2B = 246, TILT2 = 20;

const hours = clearSkyYear(LAT, LON, 2025);
const sys = (tilt, az, extra = {}) => ({ tilt, az, albedo: ALBEDO, kWp: 1, losses: 0, cloud: Array(12).fill(1), ...extra });
const GHI = yieldOf(hours, sys(0, 180)).year.ghi;
const ratio = (tilt, az) => yieldOf(hours, sys(tilt, az)).year.poa / GHI;
// Fully overcast (beam zero, diffuse = global) transposition, in closed form.
const diffuseRatio = (tilt) => { const c = Math.cos((tilt * Math.PI) / 180); return (1 + c) / 2 + (ALBEDO * (1 - c)) / 2; };
// Mixture of a clear fraction and an overcast fraction x.
const mix = (rClear, rDiff, x) => (1 - x) * rClear + x * rDiff;
const overcastShareFor = (rClear, rDiff, cc) => (rClear - cc) / (rClear - rDiff);

const r1 = ratio(TILT1, AZ1), d1 = diffuseRatio(TILT1);
const r2a = ratio(TILT2, AZ2A), r2b = ratio(TILT2, AZ2B), r2 = (r2a + r2b) / 2, d2 = diffuseRatio(TILT2);
const r2south = ratio(TILT2, 180);
const pForCC2 = (CC2 - r2a) / (r2b - r2a); // share on the west-south-west slope needed to reach 0.98 under clear sky

// Monthly sunshine factors that reproduce Object 1's measured months.
const clearMonths1 = yieldOf(hours, { tilt: TILT1, az: AZ1, albedo: ALBEDO, kWp: KWP1, losses: 1 - WW, cloud: Array(12).fill(1) }).months.map((m) => m.energy);
const fit1 = clearMonths1.map((c, i) => E1[i] / c);
const flat = 100 * INS1 / GHI;
const flatRun = yieldOf(hours, { tilt: TILT1, az: AZ1, albedo: ALBEDO, kWp: KWP1, losses: 1 - WW, cloud: Array(12).fill(flat / 100) });
const fittedRun = yieldOf(hours, { tilt: TILT1, az: AZ1, albedo: ALBEDO, kWp: KWP1, losses: 1 - WW, cloud: fit1 });
const best1 = bestTilt(hours, { az: AZ1, albedo: ALBEDO, kWp: 1, losses: 0, cloud: Array(12).fill(1) }).best;
const bestSouth = bestTilt(hours, { az: 180, albedo: ALBEDO, kWp: 1, losses: 0, cloud: Array(12).fill(1) }).best;

// Figure 1: clear-sky transposition ratio against tilt, for the three slopes, with the published factors marked.
const tilts = Array.from({ length: 61 }, (_, i) => i);
const fig1 = chart({
  title: 'Clear-sky tilted-to-horizontal ratio against tilt, 53.5° N',
  xLabel: 'Panel tilt (° from flat)', yLabel: 'Plane-of-array / horizontal',
  series: [
    { name: 'Object 1 slope, az 205°', kind: 'line', x: tilts, y: tilts.map((t) => ratio(t, AZ1)) },
    { name: 'Object 2, mean of 66° and 246°', kind: 'line', x: tilts, y: tilts.map((t) => (ratio(t, AZ2A) + ratio(t, AZ2B)) / 2) },
    { name: 'Fully overcast, any azimuth', kind: 'line', x: tilts, y: tilts.map(diffuseRatio), dash: '4 3' },
    { name: '', noLegend: true, kind: 'dots', x: [TILT1, TILT2], y: [CC1, CC2], size: 4.5, colour: 'var(--ink)' },
  ],
  xDomain: [0, 60], yDomain: [0.8, 1.3],
  hlines: [{ y: 1, text: 'flat roof' }],
  desc: `Annual clear-sky ratio of tilted to horizontal insolation against tilt for Object 1's south-west slope and for the mean of Object 2's two slopes, with the fully overcast closed form for comparison. The two black dots are the paper's published factors of ${CC1} at ${TILT1} degrees and ${CC2} at ${TILT2} degrees.`,
  height: 300,
});

// Figure 2: the same ratio against the share of the year's light arriving as overcast diffuse.
const xs = Array.from({ length: 101 }, (_, i) => i / 100);
const fig2 = chart({
  title: 'The window each roof can reach, clear sky to overcast',
  xLabel: 'Share of the year’s light arriving as overcast diffuse', yLabel: 'Plane-of-array / horizontal',
  series: [
    { name: 'Object 1, 30° at az 205°', kind: 'line', x: xs, y: xs.map((x) => mix(r1, d1, x)) },
    { name: 'Object 2, 20° split 66°/246°', kind: 'line', x: xs, y: xs.map((x) => mix(r2, d2, x)) },
    { name: 'Object 2 if it faced south', kind: 'line', x: xs, y: xs.map((x) => mix(r2south, d2, x)), dash: '4 3' },
  ],
  xDomain: [0, 1], yDomain: [0.9, 1.26],
  hlines: [{ y: CC1, text: 'published CC 1.13' }, { y: CC2, text: 'published CC 0.98' }],
  vlines: [{ x: +overcastShareFor(r1, d1, CC1).toFixed(3), text: `${(100 * overcastShareFor(r1, d1, CC1)).toFixed(0)} %` }],
  desc: `Transposition ratio against the share of the year's light arriving as fully overcast diffuse. Object 1's published factor of 1.13 is reached at ${(100 * overcastShareFor(r1, d1, CC1)).toFixed(0)} per cent overcast. Object 2's even split can only give between ${r2.toFixed(3)} and ${d2.toFixed(3)}, so its published 0.98 is never reached.`,
  height: 300,
});

// Figure 3: Object 1 month by month, measured against the tool at a flat sunshine factor.
const mi = MONTHS.map((_, i) => i + 1);
const fig3 = chart({
  title: 'Object 1 month by month: measured against a flat sunshine factor',
  xLabel: 'Month', yLabel: 'Energy (kWh)',
  series: [
    { name: 'Measured (paper)', kind: 'dots', x: mi, y: E1, size: 4 },
    { name: `Tool at a flat ${flat.toFixed(0)} % of clear sky`, kind: 'line', x: mi, y: flatRun.months.map((m) => m.energy) },
    { name: 'Tool with the fitted monthly factors', kind: 'line', x: mi, y: fittedRun.months.map((m) => m.energy), dash: '4 3' },
  ],
  xDomain: [1, 12], yDomain: [0, 6600], xTicks: mi,
  xFmt: (t) => MONTHS[Math.round(t) - 1] ?? '',
  desc: `Object 1's measured monthly energy against the estimator run with one flat sunshine factor for the whole year and with twelve fitted monthly factors. The flat factor over-predicts winter by up to ${Math.max(...flatRun.months.map((m, i) => m.energy / E1[i])).toFixed(1)} times and under-predicts May.`,
  height: 300,
});

const pct = (a, b) => +(100 * (a / b - 1)).toFixed(3);
console.log(JSON.stringify({
  sums: { e1: E1.reduce((a, b) => a + b, 0), e2: E2.reduce((a, b) => a + b, 0) },
  specificWorst: Math.max(...E1.map((e, i) => Math.abs(e / KWP1 - SY1[i])), ...E2.map((e, i) => Math.abs(e / KWP2 - SY2[i]))),
  impliedKwp1: [Math.min(...E1.map((e, i) => e / SY1[i])), Math.max(...E1.map((e, i) => e / SY1[i]))].map((v) => +v.toFixed(3)),
  impliedKwp2: [Math.min(...E2.map((e, i) => e / SY2[i])), Math.max(...E2.map((e, i) => e / SY2[i]))].map((v) => +v.toFixed(3)),
  annualSpecific: [+(34980 / KWP1).toFixed(2), +(31180 / KWP2).toFixed(2)],
  simple: [+(INS1 * CC1 * KWP1 * WW).toFixed(2), +(INS2 * CC2 * KWP2 * WW).toFixed(2)],
  table5pct: [T5[0].map((v) => pct(v, 34980)), T5[1].map((v) => pct(v, 31180))],
  ccThatFits: [+(34980 / (INS1 * KWP1 * WW)).toFixed(4), +(31180 / (INS2 * KWP2 * WW)).toFixed(4)],
  ghiClear: +GHI.toFixed(1),
  r1: +r1.toFixed(4), d1: +d1.toFixed(6), overcastShare1: +overcastShareFor(r1, d1, CC1).toFixed(4),
  r2a: +r2a.toFixed(4), r2b: +r2b.toFixed(4), r2: +r2.toFixed(4), d2: +d2.toFixed(6), r2south: +r2south.toFixed(4),
  overcastShare2: +overcastShareFor(r2, d2, CC2).toFixed(4), pForCC2: +pForCC2.toFixed(4),
  clearSkyIndex: [+(100 * INS1 / GHI).toFixed(2), +(100 * INS2 / GHI).toFixed(2)],
  flatYear: +flatRun.year.energy.toFixed(0), fittedYear: +fittedRun.year.energy.toFixed(0),
  monthlyFactorsPct: fit1.map((f) => +(100 * f).toFixed(1)),
  monthlyRatioFlat: flatRun.months.map((m, i) => +(m.energy / E1[i]).toFixed(3)),
  monthlyFlat: flatRun.months.map((m) => +m.energy.toFixed(0)),
  bestTilt: best1.tilt, bestRatio: +(best1.poa / GHI).toFixed(4), bestSouth: bestSouth.tilt, bestSouthRatio: +(bestSouth.poa / GHI).toFixed(4),
  latSensitivity: [52.5, 53, 53.5, 54].map((L) => {
    const h = clearSkyYear(L, LON, 2025), g = yieldOf(h, sys(0, 180)).year.ghi;
    return { lat: L, r1: +(yieldOf(h, sys(TILT1, AZ1)).year.poa / g).toFixed(4), r2: +((yieldOf(h, sys(TILT2, AZ2A)).year.poa + yieldOf(h, sys(TILT2, AZ2B)).year.poa) / 2 / g).toFixed(4) };
  }),
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'tilt', figure(fig1, `Figure 1. The annual clear-sky ratio of tilted to horizontal insolation against tilt at 53.5° N, for Object 1's south-west slope and for the mean of Object 2's two slopes, with the fully overcast closed form as a dashed line. The two dots are the paper's published factors: 1.13 at 30° and 0.98 at 20°.`));
  md = inject(md, 'sky', figure(fig2, `Figure 2. The same ratio against the share of the year's light arriving as fully overcast diffuse, which is the only free parameter once the geometry is fixed. Object 1's 1.13 is reached at ${(100 * overcastShareFor(r1, d1, CC1)).toFixed(0)} % overcast; Object 2's even east-west split can only reach ${r2.toFixed(3)} to ${d2.toFixed(3)}, so 0.98 lies outside it.`));
  md = inject(md, 'monthly', figure(fig3, `Figure 3. Object 1's measured monthly energy (dots, from the paper) against the estimator run with a single flat sunshine factor of ${flat.toFixed(0)} % (solid) and with the twelve monthly factors fitted to the measurements (dashed). A flat factor is right for the year and wrong for every month.`));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
