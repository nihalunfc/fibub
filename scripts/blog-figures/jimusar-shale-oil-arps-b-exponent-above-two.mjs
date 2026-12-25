// Figures for src/blog/discoveries/jimusar-shale-oil-arps-b-exponent-above-two.md, made with the maths of the
// Decline curve tool (src/lib/sci/eng-decline.ts: rate, cumulative, timeToRate, switchTime, effectiveDecline, fitArps).
// Run: node scripts/blog-figures/jimusar-shale-oil-arps-b-exponent-above-two.mjs
import fs from 'node:fs';
import { rate, cumulative, timeToRate, switchTime, declineAt, effectiveDecline, fitArps } from '../../src/lib/sci/eng-decline.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/jimusar-shale-oil-arps-b-exponent-above-two.md', import.meta.url);
const YR = 365.25;

// Values quoted from the paper: Luo S and Su H (2022), Frontiers in Energy Research 10: 845651,
// doi:10.3389/fenrg.2022.845651 (CC BY 4.0). Its Arps hyperbolic decline (AHD) is q = qi (1 + b Di t)^(-1/b)
// with t in days; the units of Di are not stated. qi is the peak daily oil production (t/d); Np is the
// cumulative oil production (t) and T the production time (days) the paper calls "valid date".
const WELLS = [
  { id: 'JI172_H', b: 2.56, Di: 0.224, qi: 69.5, T: 2391, Np: 23274.3 },
  { id: 'JHW015', b: 5.06, Di: 0.370, qi: 17.9, T: 1775, Np: 8399.7 },
  { id: 'JI36_H', b: 2.20, Di: 0.025, qi: 31.0, T: 1328, Np: 10252.9 },
  { id: 'JHW018', b: 3.60, Di: 0.105, qi: 36.2, T: 1823, Np: 17135.5 },
  { id: 'JHW031', b: 2.17, Di: 0.046, qi: 39.7, T: 422, Np: 5575.3 },
  { id: 'JHW032', b: 1.37, Di: 0.019, qi: 52.1, T: 511, Np: 9086.9 },
  { id: 'JHW034', b: 2.88, Di: 0.011, qi: 68.9, T: 608, Np: 15789.0 },
  { id: 'JHW036', b: 1.25, Di: 0.012, qi: 80.0, T: 656, Np: 21297.0 },
  { id: 'J10022_H', b: 2.77, Di: 0.103, qi: 31.6, T: 390, Np: 3178.7 },
  { id: 'J10038_H', b: 2.65, Di: 0.051, qi: 74.0, T: 253, Np: 7590.4 },
];

// Test 1: which time unit for Di reproduces the measured cumulative oil?
const UNITS = [{ name: 'per day', f: 1 }, { name: 'per month', f: 30.4375 }, { name: 'per year', f: YR }];
const unitTest = WELLS.map((w) => {
  const r = {};
  for (const u of UNITS) r[u.name] = cumulative({ qi: w.qi, Di: w.Di / u.f, b: w.b }, w.T) / w.Np;
  return { id: w.id, ...r, qEnd: rate({ qi: w.qi, Di: w.Di, b: w.b }, w.T), eff1: effectiveDecline({ qi: 1, Di: w.Di, b: w.b }, YR) };
});
const stat = (key) => {
  const xs = unitTest.map((r) => r[key]);
  const logs = xs.map(Math.log);
  return { gm: Math.exp(logs.reduce((a, b) => a + b, 0) / xs.length), min: Math.min(...xs), max: Math.max(...xs),
    mape: (100 * xs.reduce((a, x) => a + Math.abs(x - 1), 0)) / xs.length };
};
const summary = Object.fromEntries(UNITS.map((u) => [u.name, stat(u.name)]));

// Test 2: with b > 1 the hyperbolic cumulative has no limit. Three wells, out to 500 years.
const DIVERGE = ['JHW036', 'JHW032', 'JHW015'].map((id) => {
  const w = WELLS.find((x) => x.id === id), p = { qi: w.qi, Di: w.Di, b: w.b };
  return { id, b: w.b, cum: [10, 30, 50, 100, 500].map((y) => cumulative(p, y * YR)) };
});

// Test 3: a terminal exponential decline makes the reserve finite again.
const dMinFor = (effPerYear) => -Math.log(1 - effPerYear) / YR;
const TERM = ['JHW036', 'JI172_H', 'JHW034'].flatMap((id) => {
  const w = WELLS.find((x) => x.id === id), p = { qi: w.qi, Di: w.Di, b: w.b };
  return [0.05, 0.08].map((eff) => {
    const term = { dMin: dMinFor(eff) }, sw = switchTime(p, term);
    return { id, eff, dMin: term.dMin, swDays: sw, swYears: sw / YR, qAtSwitch: rate(p, sw), eur: cumulative(p, 1e7, term),
      to30yr: cumulative(p, 30 * YR, term), free30yr: cumulative(p, 30 * YR) };
  });
});

// Test 4: can the tool recover the paper's own parameters from its own curve? Synthesise 44 monthly rates
// for JI36_H from the published b, Di and qi, round them to 0.01 t/d, and fit.
const src = WELLS.find((w) => w.id === 'JI36_H'), p0 = { qi: src.qi, Di: src.Di, b: src.b };
const tFit = [], qFit = [];
for (let m = 1; m <= 44; m++) { const t = m * 30.4375; tFit.push(t); qFit.push(+rate(p0, t).toFixed(2)); }
const fits = { capped: fitArps(tFit, qFit, 'hyperbolic', 'rate', 2), free: fitArps(tFit, qFit, 'hyperbolic', 'rate', 6),
  exp: fitArps(tFit, qFit, 'exponential'), harm: fitArps(tFit, qFit, 'harmonic') };
const fitCum = Object.fromEntries(Object.entries(fits).map(([k, f]) => [k, cumulative(f.p, src.T)]));
fitCum.truth = cumulative(p0, src.T);

// Chart 1: the unit test.
const IDX = WELLS.map((_, i) => i);
const fig1 = chart({
  title: 'Does the decline rate mean per day, month or year?',
  xLabel: 'Well (in the order the paper lists them)', yLabel: 'Arps cumulative ÷ measured cumulative',
  xDomain: [-0.4, 9.4], yDomain: [Math.log10(0.5), Math.log10(6)],
  xTicks: IDX, xFmt: (t) => String(t + 1),
  yTicks: [Math.log10(0.5), 0, Math.log10(2), Math.log10(3), Math.log10(5)], yFmt: (t) => String(+(10 ** t).toFixed(1)),
  hlines: [{ y: 0, text: 'perfect agreement' }],
  series: UNITS.map((u) => ({ name: `Di ${u.name}`, x: IDX, y: unitTest.map((r) => Math.log10(r[u.name])), kind: 'dots', size: 3 })),
  desc: 'Ratio of the Arps cumulative production to the measured cumulative oil for all ten wells, with the published decline rate read as per day, per month and per year. Only the per-day reading clusters around 1.',
});

// Chart 2: divergence and the terminal-decline fix, for JHW036 (b = 1.25).
const w36 = WELLS.find((w) => w.id === 'JHW036'), p36 = { qi: w36.qi, Di: w36.Di, b: w36.b };
const term36 = { dMin: dMinFor(0.05) };
const YRS = Array.from({ length: 101 }, (_, i) => i);
const fig2 = chart({
  title: 'A b of 1.25 has no final reserve; a decline floor gives one',
  xLabel: 'Years from first oil', yLabel: 'Cumulative oil (thousand tonnes)',
  xDomain: [0, 100], yDomain: [0, 72],
  series: [
    { name: 'Arps hyperbolic as published (b = 1.25)', x: YRS, y: YRS.map((y) => cumulative(p36, y * YR) / 1000), kind: 'line' },
    { name: 'with a 5 % a year decline floor', x: YRS, y: YRS.map((y) => cumulative(p36, y * YR, term36) / 1000), kind: 'line', dash: '5 3' },
  ],
  hlines: [{ y: w36.Np / 1000, text: 'produced by the paper’s cut-off' }],
  vlines: [{ x: switchTime(p36, term36) / YR, text: 'floor takes over', dy: 28 }],
  desc: 'Cumulative oil for well JHW036 from the published hyperbolic parameters: the plain curve keeps climbing past 67,000 tonnes at 100 years, while adding a 5 per cent a year terminal decline at 15.4 years caps the estimate near 54,500 tonnes.',
});

console.log(JSON.stringify({ unitTest, summary, DIVERGE, TERM, fits: Object.fromEntries(Object.entries(fits).map(([k, f]) => [k, { qi: f.p.qi, Di: f.p.Di, b: f.p.b, r2: f.r2, rmse: f.rmse, se: f.se }])), fitCum,
  eurJHW036: { free100: cumulative(p36, 100 * YR), term: cumulative(p36, 1e7, term36), switchYears: switchTime(p36, term36) / YR,
    toOneTonne: timeToRate(p36, 1) / YR, toOneTonneTerm: timeToRate(p36, 1, term36) / YR } }, null, 1));

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'units', figure(fig1, `Figure 1. For each of the ten wells, the cumulative oil the published Arps parameters predict over the published production time, divided by the cumulative oil the paper measured. Reading the decline rate as "per day" lands within about 15 % for eight of the ten wells; per month and per year overshoot by two to five times.`));
md = inject(md, 'eur', figure(fig2, `Figure 2. Cumulative oil for well JHW036 from its published b = 1.25 and Di = 0.012 per day. Because b is above 1 the hyperbolic curve has no finite limit, so a reserve can only be quoted with a cut-off; a 5 % a year decline floor, which the Decline curve tool applies for you, caps it at about 54,500 tonnes.`));
fs.writeFileSync(ART, md);
