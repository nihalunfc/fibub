// Figures for src/blog/discoveries/red-giant-pairs-numax-from-spectroscopic-gravity.md, made with the maths of the
// Stellar oscillations tool (src/lib/sci/asteroseismology.ts: expected, envelopeFwhm, dnuFromNumax, scaling).
// Run: node scripts/blog-figures/red-giant-pairs-numax-from-spectroscopic-gravity.mjs
import fs from 'node:fs';
import * as A from '../../src/lib/sci/asteroseismology.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/red-giant-pairs-numax-from-spectroscopic-gravity.md', import.meta.url);

// Inputs: Choi, Espinoza-Rojas and Hekker (2026), A&A 710, A143, doi:10.1051/0004-6361/202659277 (CC BY).
// Table 1 gives APOGEE DR17 Teff and log g for both components of six blended pairs (plus KIC 3122188, LAMOST values).
// The paper's own selection rule is "nu_max differing by less than 30 % of their mean"; its envelope width law is 0.66 nu_max^0.88.
const PAIRS = [
  { id: 'AB1', a: { lg: 2.91, t: 4850.6 }, b: { lg: 2.92, t: 4769.9 } },
  { id: 'AB2', a: { lg: 2.50, t: 4732.5 }, b: { lg: 2.69, t: 4519.4 } },
  { id: 'AB3', a: { lg: 2.94, t: 4979.6 }, b: { lg: 2.72, t: 4973.6 } },
  { id: 'AB4', a: { lg: 2.52, t: 4752.5 }, b: { lg: 2.46, t: 4695.5 } },
  { id: 'AB5', a: { lg: 2.28, t: 4552.6 }, b: { lg: 2.54, t: 4667.0 } },
  { id: 'AB6', a: { lg: 2.49, t: 4737.1 }, b: { lg: 2.40, t: 4885.6 } },
];
// nu_max from log g and Teff: feed the tool M/R^2 = 10^(log g - log g_sun) with R = 1 Rsun, so only g and Teff matter.
const numaxOf = (s) => A.expected(Math.pow(10, s.lg - A.SUN.logg), 1, s.t).numax;

const rows = PAIRS.map((p) => {
  const na = numaxOf(p.a), nb = numaxOf(p.b), mean = (na + nb) / 2, diff = Math.abs(na - nb);
  const fwhm = A.envelopeFwhm(mean);
  const star = (nu, t) => { const dnu = A.dnuFromNumax(nu); const s = A.scaling({ numax: nu, dnu, teff: t }); return { nu, dnu, M: s.M, R: s.R, L: s.L, eps: A.epsilonRG(dnu) }; };
  return { id: p.id, na, nb, mean, diff, pct: (100 * diff) / mean, fwhm, overlap: diff / fwhm, dlogg: Math.abs(p.a.lg - p.b.lg), A: star(na, p.a.t), B: star(nb, p.b.t) };
});

// Closed forms the article quotes and tests/sci-tools pins.
const WINDOW_DEX = Math.log10(23 / 17);                 // |delta nu| < 0.30 * mean  <=>  ratio < 23/17
const CROSSOVER = Math.pow(0.66 / 0.30, 1 / 0.12);      // where 0.66 nu^0.88 = 0.30 nu
const MASS_EXP = 3 - 4 * 0.772;                         // M ~ nu_max^(-0.088) once Delta_nu is taken from the nu_max relation
const RAD_EXP = 1 - 2 * 0.772;
const KIC3122188 = numaxOf({ lg: 3.43, t: 5620 });

// Figure 1: how far apart each pair sits, against the paper's 30 % rule and against one envelope width.
const nuAxis = Array.from({ length: 60 }, (_, i) => 15 * Math.pow(10 ** (1 / 20), i)).filter((v) => v <= 3200);
const fig1 = chart({
  title: 'Six blended pairs: how far apart their power excesses sit',
  xLabel: 'Mean predicted ν_max (µHz, log scale)', yLabel: 'Separation (% of the mean)',
  series: [
    { name: 'One envelope width', kind: 'line', x: nuAxis.map((v) => Math.log10(v)), y: nuAxis.map((v) => +(100 * A.envelopeFwhm(v) / v).toFixed(2)) },
    { name: 'Pair (from APOGEE log g)', kind: 'dots', x: rows.map((r) => Math.log10(r.mean)), y: rows.map((r) => +r.pct.toFixed(1)), size: 4 },
  ],
  xDomain: [Math.log10(15), Math.log10(3200)], yDomain: [0, 70],
  xFmt: (v) => { const u = Math.pow(10, v); return u >= 1000 ? (u / 1000).toFixed(0) + 'k' : String(Math.round(u)); },
  xTicks: [15, 30, 100, 300, 714, 3090].map((v) => Math.log10(v)),
  hlines: [{ y: 30, text: "the paper's 30 % rule" }],
  vlines: [{ x: Math.log10(CROSSOVER), text: '714 µHz', left: true, dy: 150 }],
  desc: 'Separation between the two predicted nu_max values of each pair, as a percentage of their mean, against the oscillation envelope width. The envelope width stays above 30 per cent of nu_max for every red giant and crosses it only near 714 microhertz.',
  height: 290,
});

// Figure 2: the two power excesses of the closest and the widest pair, as Gaussians of the tool's envelope width.
const gauss = (f, nu, fwhm) => Math.exp(-0.5 * ((f - nu) / (fwhm / 2.3548200450309493)) ** 2);
const band = (lo, hi) => Array.from({ length: 130 }, (_, i) => lo + ((hi - lo) * i) / 129);
const mk = (r, lo, hi) => { const f = band(lo, hi); return [
  { name: `${r.id}-A`, kind: 'line', x: f, y: f.map((v) => +gauss(v, r.na, A.envelopeFwhm(r.na)).toFixed(2)) },
  { name: `${r.id}-B`, kind: 'line', x: f, y: f.map((v) => +gauss(v, r.nb, A.envelopeFwhm(r.nb)).toFixed(2)), dash: '5 4' },
]; };
const ab1 = rows.find((r) => r.id === 'AB1'), ab5 = rows.find((r) => r.id === 'AB5');
const fig2 = chart({
  title: 'AB1 blends into one hump; AB5 should show two',
  xLabel: 'Frequency (µHz)', yLabel: 'Envelope (peak = 1)',
  series: [...mk(ab1, 20, 220), ...mk(ab5, 5, 90).map((s) => ({ ...s, colour: s.dash ? 'var(--muted)' : 'var(--ink)' }))],
  xDomain: [0, 220], yDomain: [0, 1.15],
  desc: 'Oscillation envelopes of both components of pairs AB1 and AB5, drawn as Gaussians with the width the tool gives. AB1 overlaps almost completely; AB5 shows two separate humps.',
  height: 280,
});

const out = {
  rows: rows.map((r) => ({ id: r.id, nuA: +r.na.toFixed(2), nuB: +r.nb.toFixed(2), mean: +r.mean.toFixed(2), pct: +r.pct.toFixed(1), fwhm: +r.fwhm.toFixed(2), overlap: +r.overlap.toFixed(3), dlogg: +r.dlogg.toFixed(2), MA: +r.A.M.toFixed(2), RA: +r.A.R.toFixed(2), MB: +r.B.M.toFixed(2), RB: +r.B.R.toFixed(2), dnuA: +r.A.dnu.toFixed(2), dnuB: +r.B.dnu.toFixed(2) })),
  WINDOW_DEX: +WINDOW_DEX.toFixed(5), CROSSOVER: +CROSSOVER.toFixed(1), MASS_EXP: +MASS_EXP.toFixed(3), RAD_EXP: +RAD_EXP.toFixed(3), KIC3122188: +KIC3122188.toFixed(1),
};
console.log(JSON.stringify(out, null, 1));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'spread', figure(fig1, 'Figure 1. For each of the six pairs, the gap between the two nu_max values we predict from APOGEE surface gravity and temperature, as a percentage of their mean. The line is the width of a red giant’s oscillation envelope from the same power law the paper uses. Three pairs sit above the paper’s 30 per cent selection rule.'));
  md = inject(md, 'humps', figure(fig2, 'Figure 2. The two oscillation envelopes of the closest pair (AB1) and the widest (AB5), each a Gaussian of the width the tool gives at its own nu_max, scaled to the same peak. Heights are not predicted; only the positions and widths come from the tool.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
