// Figures for src/blog/discoveries/east-greenland-humpback-fin-minke-whales-2015-2024-abundance-growth-and-prey-estimates-checked.md,
// made with the maths of the Population growth models tool (src/lib/sci/popgrowth.ts) and the Uncertainty calculator (src/lib/sci/uncertainty.ts).
// Run: node scripts/blog-figures/east-greenland-humpback-fin-minke-whales-2015-2024-abundance-growth-and-prey-estimates-checked.mjs
import fs from 'node:fs';
import { expN, expTime } from '../../src/lib/sci/popgrowth.ts';
import { propagate, rng } from '../../src/lib/sci/uncertainty.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/east-greenland-humpback-fin-minke-whales-2015-2024-abundance-growth-and-prey-estimates-checked.md', import.meta.url);
// Heide-Jørgensen et al. (2026), Front. Mar. Sci. 13, Table 1: [estimate, 95 % low, 95 % high] for whales in 2015 and 2024,
// and [median, 2.5 %, 97.5 %] for tonnes of prey in 120 days at the mean daily rate.
const SP = {
  humpback: { a: [4223, 1845, 9666], b: [3898, 2096, 7247], eat: [246895, 138215, 393226] },
  fin: { a: [6440, 3901, 10632], b: [5155, 2540, 10462], eat: [523953, 274724, 911529] },
  minke: { a: [2762, 1160, 6574], b: [6370, 3490, 11626], eat: [85001, 26448, 264071] },
};
const YEARS = 9, SIGHT = [[2007, 7], [2015, 26], [2024, 150]], MAX = 0.118; // MAX: Zerbini, Clapham and Wade (2010), per year
const DAYS = 120, DAYS_SD = 24, MASS_CV = 0.10; // the paper's
const RATE_CV = 0.13; // our assumption: the paper does not print the spread of the daily rate
const N = 300000;

const logSd = ([, lo, hi]) => Math.log(hi / lo) / (2 * 1.96), rMax = Math.log(1 + MAX);
const change = Object.fromEntries(Object.entries(SP).map(([n, { a, b, eat }]) => {
  const res = propagate((v) => (v[1] - v[0]) / YEARS, [{ name: 'a', value: Math.log(a[0]), spread: logSd(a), dist: 'normal' }, { name: 'b', value: Math.log(b[0]), spread: logSd(b), dist: 'normal' }]);
  const mean = (a[0] + b[0]) / 2, sd = Math.abs(a[0] - b[0]) / Math.SQRT2;
  return [n, { la: Math.log(a[0]), lb: Math.log(b[0]), sa: logSd(a), sb: logSd(b), mid: [Math.sqrt(a[1] * a[2]), Math.sqrt(b[1] * b[2])], ratio: b[0] / a[0],
    ratioLo: Math.exp(YEARS * (res.y - 1.96 * res.uc)), ratioHi: Math.exp(YEARS * (res.y + 1.96 * res.uc)), r: res.y, ur: res.uc, z: res.y / res.uc, pctYr: 100 * (Math.exp(res.y) - 1), mean, sdBetween: sd, cvBetween: sd / mean, kgPerWhaleDay: (eat[0] * 1000) / mean / DAYS }];
}));

/** Prey simulated the paper's way: whales x rate x mass x days, each species scaled to its printed median. */
function simulate(mode) {
  const R = rng(5), ln = (cv) => { const s = Math.sqrt(Math.log(1 + cv * cv)); return Math.exp(s * R.z() - (s * s) / 2); };
  const total = new Float64Array(N), out = {}, at = (s, p) => s[Math.floor(p * (s.length - 1))];
  for (const [n, { a, b, eat }] of Object.entries(SP)) {
    const { mean, cvBetween } = change[n], x = new Float64Array(N);
    for (let i = 0; i < N; i++) {
      const whales = mode === 'between' ? ln(cvBetween) : (a[0] * Math.exp(logSd(a) * R.z()) + b[0] * Math.exp(logSd(b) * R.z())) / 2 / mean;
      x[i] = whales * ln(MASS_CV) * ln(RATE_CV) * (Math.max(0, DAYS + DAYS_SD * R.z()) / DAYS);
    }
    const s = x.slice().sort(), k = eat[0] / at(s, 0.5);
    out[n] = [0.025, 0.975].map((p) => at(s, p) * k);
    for (let i = 0; i < N; i++) total[i] += x[i] * k;
  }
  total.sort(); out.total = [0.5, 0.025, 0.975].map((p) => at(total, p));
  return out;
}
const rate = (n0, n1, t) => Math.log(n1 / n0) / t;
console.log(JSON.stringify({
  change, between: simulate('between'), within: simulate('within'),
  sum2015: Object.values(SP).reduce((s, x) => s + x.a[0], 0), sum2024: Object.values(SP).reduce((s, x) => s + x.b[0], 0),
  sightings: { r1: rate(7, 26, 8), r2: rate(26, 150, 9), pct1: 100 * (Math.exp(rate(7, 26, 8)) - 1), pct2: 100 * (Math.exp(rate(26, 150, 9)) - 1) },
  rMax, from26: expN(26, rMax, 9), from7to2015: expN(7, rMax, 8), from7: expN(7, rMax, 17), yearsTo150: expTime(7, rMax, 150),
  minkeTool: { atNine: expN(2762, 0.0929, 9), doubling: Math.LN2 / 0.0929, growth: 100 * (Math.exp(0.0929) - 1) }, minkeAtMax: expN(2762, rMax, 9),
}, (_, v) => (typeof v === 'number' ? +v.toPrecision(5) : v), 1));

const names = Object.keys(SP), pick = (key, off) => ({ x: names.map((_, i) => i + 1 + off), y: names.map((n) => +Math.log10(SP[n][key][0]).toFixed(4)), errors: names.map((n) => +((1.96 * logSd(SP[n][key])) / Math.LN10).toFixed(4)) });
const fig1 = chart({
  title: 'Whale counts from the air, with 95 % ranges', xLabel: 'Species', yLabel: 'Whales, thousands (log scale)',
  series: [{ name: '2015 survey', kind: 'dots', size: 5, ...pick('a', -0.1) }, { name: '2024 survey', kind: 'dots', size: 5, ...pick('b', 0.1) }],
  xDomain: [0.5, 3.5], xTicks: [1, 2, 3], xFmt: (t) => names[t - 1], yDomain: [3, 4.2], yTicks: [1000, 2000, 5000, 10000].map(Math.log10), yFmt: (t) => String(Math.round(10 ** t) / 1000),
  desc: 'Humpback, fin and minke whale estimates for 2015 and 2024. The 95 percent ranges of the two surveys overlap for all three species, including minke whales, whose estimate rose from 2,762 to 6,370.', height: 300,
});
const ys = Array.from({ length: 18 }, (_, i) => 2007 + i);
const fig2 = chart({
  title: 'Humpbacks seen from survey ships', xLabel: 'Year', yLabel: 'Humpback whales seen',
  series: [{ name: 'fastest growth by births, 11.8 % a year', x: ys, y: ys.map((t) => +expN(7, rMax, t - 2007).toFixed(2)) }, { name: 'seen by the surveys', kind: 'dots', size: 5, x: SIGHT.map((s) => s[0]), y: SIGHT.map((s) => s[1]) }],
  xDomain: [2006, 2025], yDomain: [0, 165], xTicks: [2007, 2011, 2015, 2019, 2024], xFmt: String,
  desc: 'Ship surveys saw 7 humpbacks in 2007, 26 in 2015 and over 150 in 2024. Growing from 7 at the fastest rate births allow would give only 17 by 2015 and 47 by 2024.', height: 290,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'counts', figure(fig1, 'Figure 1. Estimates and 95 % ranges printed in the paper’s Table 1, on a scale where equal steps are equal ratios.'));
  md = inject(md, 'sightings', figure(fig2, 'Figure 2. Sightings printed in the paper (“over 150” drawn at 150), against exponential growth from 7 whales at the highest rate thought plausible for humpbacks. The sightings are not corrected for survey effort.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
