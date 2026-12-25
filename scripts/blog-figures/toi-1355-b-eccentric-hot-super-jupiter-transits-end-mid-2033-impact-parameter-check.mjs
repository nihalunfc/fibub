// Figures for src/blog/discoveries/toi-1355-b-eccentric-hot-super-jupiter-transits-end-mid-2033-impact-parameter-check.md,
// made with the maths of the Exoplanet mass calculator (src/lib/sci/rvmass.ts) and the transit model inside the
// Transit fitter (src/lib/sci/transit.ts).
// Run: node scripts/blog-figures/toi-1355-b-eccentric-hot-super-jupiter-transits-end-mid-2033-impact-parameter-check.mjs
import fs from 'node:fs';
import { durations, blocked, fluxAt, stellarDensity } from '../../src/lib/sci/transit.ts';
import { semiMajor, semiAmplitude, R_SUN, M_JUP, AU } from '../../src/lib/sci/rvmass.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/toi-1355-b-eccentric-hot-super-jupiter-transits-end-mid-2033-impact-parameter-check.md', import.meta.url);

// Inputs. "Paper" = Watanabe et al. (2026), PASJ 78, 1992, doi:10.1093/pasj/psag103 (CC BY 4.0), numbers read in
// arXiv:2608.17387. "Assumed" = our own choice, said so in the article.
export const IN = {
  P: 2.17026355,   // days, paper (linear ephemeris)
  Ms: 2.02,        // solar masses, paper (joint fit; 2.00 +0.21/-0.13 from the SED)
  Rs: 1.881,       // solar radii, paper
  k: 0.07799,      // planet-to-star radius ratio in the TESS band, paper
  aR: 4.589,       // a/R*, paper
  aAU: 0.0400,     // au, paper
  e: 0.2203,       // eccentricity, paper
  w: 185,          // degrees, argument of periastron: round value inside the paper's four yearly fits (182.7 to 187.3)
  Mp: 5.84,        // Jupiter masses, paper
  bdot: 0.01633,   // per year, paper (cloud-free case)
  u1: 0.22, u2: 0.30, // quadratic limb darkening for an 8,300 K star in the TESS band: assumed
};
// Paper: impact parameter fitted separately for each TESS year (value, +err, -err). The epochs are the middle
// of the TESS sectors named in the paper (16-18, 24, 57-58, 77-78): our reading of the TESS calendar.
export const B = [
  [2019.80, 0.8531, 0.0046, 0.0047], [2020.33, 0.8623, 0.0052, 0.0058],
  [2022.80, 0.9040, 0.0031, 0.0032], [2024.35, 0.9275, 0.0024, 0.0025],
].map(([y, b, up, lo]) => ({ y, b, e: (up + lo) / 2 }));

// 1. Kepler's third law (the Exoplanet mass calculator's semiMajor) and the star's density from a/R*.
const a = semiMajor(IN.Ms, IN.Mp * M_JUP, IN.P);
const aR = a / (IN.Rs * R_SUN);
const rhoPaper = stellarDensity(IN.aR, IN.P);             // g/cm3 from the fitted a/R*
const rhoStar = (IN.Ms * 1.98840987e33) / ((4 / 3) * Math.PI * (IN.Rs * R_SUN * 100) ** 3);
// 2. Star wobble the planet should cause (not printed in the paper): semiAmplitude with e.
const incAt = (b) => { const rho = (1 - IN.e ** 2) / (1 + IN.e * Math.sin((IN.w * Math.PI) / 180)); return (Math.acos((b / IN.aR) / rho) * 180) / Math.PI; };
const K = semiAmplitude(IN.Mp * M_JUP, IN.Ms, IN.P, IN.e, incAt(0.88));

// 3. Weighted straight line through the four yearly b values.
const T0 = 2022;
let Sw = 0, Sx = 0, Sy = 0, Sxx = 0, Sxy = 0;
for (const r of B) { const w = 1 / r.e ** 2, x = r.y - T0; Sw += w; Sx += w * x; Sy += w * r.b; Sxx += w * x * x; Sxy += w * x * r.b; }
const D = Sw * Sxx - Sx * Sx, slope = (Sw * Sxy - Sx * Sy) / D, icpt = (Sxx * Sy - Sx * Sxy) / D, slopeErr = Math.sqrt(Sw / D);
const chi2 = B.reduce((s, r) => s + ((r.b - (icpt + slope * (r.y - T0))) / r.e) ** 2, 0);
const bAt = (y) => icpt + slope * (y - T0);
const yGraze = T0 + (1 - IN.k - icpt) / slope;  // planet starts to cut the star's edge
const yGone = T0 + (1 + IN.k - icpt) / slope;   // planet no longer touches the star
const yGonePaper = 2024.35 + (1 + IN.k - 0.9275) / IN.bdot; // from the 2024 value at the paper's own rate
const yGoneFast = T0 + (1 + IN.k - icpt) / (slope + slopeErr), yGoneSlow = T0 + (1 + IN.k - icpt) / (slope - slopeErr);

// 4. Transit shape, length and depth. The transit model is for a circular orbit, so we feed it the planet's
// distance at mid-transit, a(1 - e^2)/(1 + e sin w), and scale the length by sqrt(1 - e^2)/(1 + e sin w) for the
// planet's speed there (Winn 2010, eqs. 14 to 16).
const sw = Math.sin((IN.w * Math.PI) / 180);
const dist = IN.aR * (1 - IN.e ** 2) / (1 + IN.e * sw);
const speed = Math.sqrt(1 - IN.e ** 2) / (1 + IN.e * sw);
const model = (b) => ({ T0: 0, P: IN.P, k: IN.k, aR: dist, b, F0: 1, u1: IN.u1, u2: IN.u2 });
const t14 = (b) => (b >= 1 + IN.k ? 0 : durations(model(b)).t14 * 24 * speed);
const depth = (b) => blocked(Math.abs(b), IN.k, IN.u1, IN.u2) * 100;

const ys = Array.from({ length: 161 }, (_, i) => 2019 + i * 0.1);
const yl = [2019, 2035];
const fig1 = chart({
  title: 'TOI-1355 b slides off its star: the yearly impact parameters', xLabel: 'Year', yLabel: 'Impact parameter b',
  series: [
    { name: 'Paper, fitted each year', kind: 'dots', x: B.map((r) => r.y), y: B.map((r) => r.b), errors: B.map((r) => r.e), size: 4 },
    { name: `Our line, ${slope.toFixed(4)} a year`, kind: 'line', x: yl, y: yl.map((y) => +bAt(y).toFixed(4)) },
  ],
  xDomain: [2019, 2035], yDomain: [0.8, 1.16],
  hlines: [{ y: 1 + IN.k, text: 'b = 1 + k: no transit' }, { y: 1 - IN.k, text: 'b = 1 − k: grazing starts' }],
  vlines: [{ x: yGone, text: `≈ ${yGone.toFixed(1)}`, left: true }], xFmt: (v) => String(Math.round(v)),
  desc: `The four impact parameters from 2019 to 2024 fall on a straight line rising ${slope.toFixed(4)} a year; it crosses the grazing line in ${yGraze.toFixed(1)} and the no-transit line in ${yGone.toFixed(1)}.`,
});
const len = ys.map((y) => +t14(bAt(y)).toFixed(3));
const dep = ys.map((y) => +depth(bAt(y)).toFixed(4));
const fig2 = chart({
  title: 'Transit length and depth, year by year', xLabel: 'Year', yLabel: 'Hours, or light blocked × 0.1 %',
  series: [
    { name: 'Length (hours)', kind: 'line', x: ys, y: len },
    { name: 'Depth (units of 0.1 %)', kind: 'line', dash: true, x: ys, y: dep.map((d) => +(d * 10).toFixed(3)) },
  ],
  xDomain: [2019, 2035], yDomain: [0, Math.max(...len, ...dep.map((d) => d * 10)) * 1.1],
  vlines: [{ x: yGraze, text: 'Grazing', left: true }, { x: yGone, text: 'Gone' }], xFmt: (v) => String(Math.round(v)), height: 300,
  desc: `The transit shortens from ${len[ys.findIndex((y) => y >= 2019.8)].toFixed(2)} hours in 2019 to zero in ${yGone.toFixed(1)}; the depth holds near ${dep[8].toFixed(2)} % until grazing starts, then falls away.`,
});
const hrs = Array.from({ length: 181 }, (_, i) => -1.8 + (3.6 * i) / 180);
const shapeYears = [2019.8, 2024.35, 2028, 2032];
const fig3 = chart({
  title: 'The dip, drawn for four years', xLabel: 'Hours from mid-transit', yLabel: 'Light blocked (%)', yReverse: true,
  series: shapeYears.map((y) => ({ name: String(Math.floor(y)), kind: 'line', x: hrs, y: hrs.map((h) => +((1 - fluxAt(h / 24 / speed, model(bAt(y)))) * 100).toFixed(4)) })),
  yDomain: [0, depth(bAt(2019.8)) * 1.1], height: 300,
  desc: 'Model transits for 2019, 2024, 2028 and 2032: each is shorter and the later ones are shallow, V-shaped grazes.',
});

const at = (y) => ys.findIndex((v) => v >= y - 1e-9);
const Mimplied = IN.Ms * (IN.aR / aR) ** 3; // star mass that Kepler's law needs for the fitted a/R* and R*
const facts = {
  Mimplied: Mimplied.toFixed(3), aFromAR: ((IN.aR * IN.Rs * R_SUN) / AU).toFixed(4),
  a_AU: (a / AU).toFixed(4), aR: aR.toFixed(3), rhoFromAR: rhoPaper.toFixed(3), rhoFromMR: rhoStar.toFixed(3), K: K.toFixed(0),
  inc: B.map((r) => ({ y: r.y, i: incAt(r.b).toFixed(2) })), incGone: incAt(1 + IN.k).toFixed(2),
  slope: slope.toFixed(5), slopeErr: slopeErr.toFixed(5), icpt2022: icpt.toFixed(4), chi2: chi2.toFixed(2),
  yGraze: yGraze.toFixed(2), yGone: yGone.toFixed(2), yGonePaper: yGonePaper.toFixed(2), yGoneRange: [yGoneFast.toFixed(2), yGoneSlow.toFixed(2)],
  dist: dist.toFixed(3), speed: speed.toFixed(4),
  t14: [2019.8, 2024.35, 2026, 2028, 2030, 2032, 2033].map((y) => ({ y, b: bAt(y).toFixed(3), hours: t14(bAt(y)).toFixed(2), depthPct: depth(bAt(y)).toFixed(3) })),
};
console.log(JSON.stringify(facts, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'b', figure(fig1, 'Figure 1. The impact parameter of TOI-1355 b fitted separately for each TESS year (dots, from the paper), with a weighted straight line drawn for this article. Data: Watanabe et al. 2026, CC BY 4.0.'));
  md = inject(md, 'length', figure(fig2, 'Figure 2. Transit length (first to last contact) and depth at mid-transit, from the transit model in the Transit fitter, with b following the line in Figure 1 and the paper\'s star, planet and orbit.'));
  md = inject(md, 'shape', figure(fig3, 'Figure 3. Model dips for four years from the same model. Limb darkening is our assumption.'));
  fs.writeFileSync(ART, md);
  console.log('Charts:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
