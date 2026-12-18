// Figures and numbers for src/blog/discoveries/lmc-cepheids-period-wesenheit-metallicity-distance-moduli-and-period-recovery-checked.md,
// made with the maths of the Period finder (src/lib/sci/lombscargle.ts: lombScargle, peaks, falseAlarm) and seeded random
// numbers (src/lib/sci/optimisation-solver.ts: rng). The distance and tension arithmetic is the Uncertainty calculator's
// quadrature rule written out. Run:
//   node scripts/blog-figures/lmc-cepheids-period-wesenheit-metallicity-distance-moduli-and-period-recovery-checked.mjs
import fs from 'node:fs';
import { lombScargle, peaks, falseAlarm } from '../../src/lib/sci/lombscargle.ts';
import { rng } from '../../src/lib/sci/optimisation-solver.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/lmc-cepheids-period-wesenheit-metallicity-distance-moduli-and-period-recovery-checked.md', import.meta.url);

// From the paper: Ripepi et al. (2026), A&A 708, A216, doi:10.1051/0004-6361/202556963 (CC BY 4.0).
// Eq. 3: W = alpha + beta (log P - 1) + gamma [Fe/H]; Eq. 2: parallax_phot (mas) = 10^(-0.2 (w - W - 10)).
// LMC [Fe/H] = -0.41 (Romaniello et al. 2022). Table 2: alpha, beta, gamma and mu_LMC per Wesenheit magnitude.
const BANDS = [
  // id, alpha, beta, gamma, mu, sigma_mu
  ['Gaia', -6.047, -3.309, -0.527, 18.524, 0.060],
  ['VI C89', -6.075, -3.264, -0.632, 18.418, 0.064],
  ['VI F99', -5.858, -3.173, -0.436, 18.442, 0.060],
  ['cVI', -5.869, -3.173, -0.317, 18.386, 0.057],
  ['cHVI', -6.011, -3.214, -0.509, 18.417, 0.055],
  ['VKs', -6.073, -3.289, -0.470, 18.457, 0.056],
  ['JKs C89', -6.101, -3.347, -0.387, 18.439, 0.057],
  ['JKs F99', -6.145, -3.366, -0.397, 18.446, 0.058],
];
// Geometric LMC distance (Pietrzynski et al. 2019, eclipsing binaries): 18.477 +- 0.004 (stat) +- 0.026 (sys).
const MU_GEO = 18.477, SIG_GEO = Math.hypot(0.004, 0.026), FEH = -0.41;
const kpc = (mu) => 10 ** (0.2 * mu + 1) / 1000;
const R = { geoKpc: kpc(MU_GEO), bands: [] };
for (const [id, a, b, g, mu, s] of BANDS) {
  R.bands.push({ id, kpc: kpc(mu), pct: (10 ** (0.2 * (mu - MU_GEO)) - 1) * 100, tension: (mu - MU_GEO) / Math.hypot(s, SIG_GEO), metalShift: g * FEH, metalPct: (10 ** (0.2 * g * FEH) - 1) * 100, W10: a + g * FEH });
}
const pcts = R.bands.map((x) => x.pct); R.pctRange = [Math.min(...pcts), Math.max(...pcts)];
const mus = BANDS.map((x) => x[4]); R.meanMu = mus.reduce((p, c) => p + c, 0) / mus.length; R.meanPct = (10 ** (0.2 * (R.meanMu - MU_GEO)) - 1) * 100;
const notGaia = mus.slice(1); R.meanNotGaia = notGaia.reduce((p, c) => p + c, 0) / notGaia.length; R.gaiaVsOthersPct = (10 ** (0.2 * (18.524 - R.meanNotGaia)) - 1) * 100;
// Worked star: a 10-day LMC Cepheid in cHVI. Apparent Wesenheit w = W + mu; photometric parallax by Eq. 2.
const ch = BANDS[4]; R.cHVI10 = { W: ch[1] + ch[3] * FEH, w: ch[1] + ch[3] * FEH + MU_GEO }; R.cHVI10.parallax = 10 ** (-0.2 * (R.cHVI10.w - R.cHVI10.W - 10));
// Same star with [Fe/H] ignored (gamma term dropped): distance error.
R.ignoreZ = { dMag: ch[3] * FEH, distPct: (10 ** (0.2 * ch[3] * FEH) - 1) * 100 };
// Period-error budget: dW = beta * dlogP.
R.dW1pct = Math.abs(ch[2]) * Math.log10(1.01);

// Simulation (our assumptions, not the paper's): a Cepheid with a 5.37-day period and a three-harmonic sawtooth-like
// light curve (0.45 mag peak to peak), 0.02 mag noise, observed at N random times over a 60-day window. How well does the
// Period finder's Lomb-Scargle recover the period, and what does the error do to W through beta?
const P0 = 5.37;
const lc = (t) => -0.20 * Math.sin(2 * Math.PI * t / P0) - 0.08 * Math.sin(4 * Math.PI * t / P0 + 0.6) - 0.035 * Math.sin(6 * Math.PI * t / P0 + 1.1);
function simulate(N, seed, span = 60) {
  const g = rng(seed); const t = Array.from({ length: N }, () => g.u() * span).sort((a, b) => a - b);
  const y = t.map((x) => 15.2 + lc(x) + 0.02 * g.n()); const dy = t.map(() => 0.02);
  const p = lombScargle(t, y, dy, 1 / 40, 1, 20000); const pk = peaks(p, 3);
  return { t, y, p, best: 1 / pk[0].freq, power: pk[0].power, fap: falseAlarm(pk[0].power, N, 1, t, dy) };
}
R.sim = [];
for (const N of [8, 12, 20, 40, 80]) {
  const res = []; let wrong = 0;
  for (let k = 0; k < 200; k++) { const s = simulate(N, 1000 * N + k); const e = s.best / P0 - 1; if (Math.abs(e) > 0.05) wrong++; else res.push(e); }
  const rms = Math.sqrt(res.reduce((a, b) => a + b * b, 0) / res.length);
  R.sim.push({ N, wrongPct: wrong / 2, rmsPct: rms * 100, dWmag: Math.abs(ch[2]) * Math.log10(1 + rms) });
}
const one = simulate(40, 40040);
R.one = { best: one.best, power: one.power, fap: one.fap };

// Figure 1: the periodogram for one simulated run of 40 visits.
const fx = [], fy = [];
for (let k = 0; k < one.p.freq.length; k += 4) { fx.push(1 / one.p.freq[k]); fy.push(one.p.power[k]); }
const f1 = figure(chart({
  title: 'Finding a 5.37-day Cepheid in 40 visits over 60 days (simulated)', xLabel: 'Trial period (days, log scale)', yLabel: 'Lomb-Scargle power',
  series: [{ name: 'periodogram', colour: 'var(--c-blog)', x: fx.map(Math.log10), y: fy }],
  vlines: [{ x: Math.log10(P0), text: `true 5.37 d, found ${one.best.toFixed(3)} d`, left: false }],
  xDomain: [0, Math.log10(40)], yDomain: [0, 1], xTicks: [0, Math.log10(2), Math.log10(5), 1, Math.log10(20), Math.log10(40)], xFmt: (v) => String(Math.round(10 ** v)),
  desc: `The highest peak is at ${one.best.toFixed(3)} days with power ${one.power.toFixed(2)}.`,
}), `Figure 1. A simulation with our assumptions, not Roman data: a Cepheid with a 5.37-day period and 0.45 mag swing, measured to 0.02 mag at 40 random times over 60 days, run through the Period finder's generalised Lomb-Scargle periodogram. The highest peak sits at ${one.best.toFixed(3)} days (power ${one.power.toFixed(2)}, false alarm probability ${one.fap < 1e-10 ? 'below 10⁻¹⁰' : one.fap.toExponential(1)}). The smaller peaks either side are aliases of the 60-day window.`);

// Figure 2: the eight LMC distance moduli against the geometric value.
const xi = BANDS.map((_, i) => i + 1);
const f2 = figure(chart({
  title: 'LMC distance from Cepheids in eight bands (dashed: eclipsing binaries)', xLabel: 'Wesenheit magnitude (paper’s Table 2)', yLabel: 'Distance modulus μ (mag)',
  series: [{ name: 'Cepheid PWZ distance', colour: 'var(--c-blog)', kind: 'dots', size: 3.5, x: xi, y: BANDS.map((b) => b[4]), errors: BANDS.map((b) => b[5]) }],
  hlines: [{ y: MU_GEO }],
  xDomain: [0.4, 8.6], yDomain: [18.25, 18.65], xTicks: xi, xFmt: (v) => BANDS[v - 1]?.[0].replace(' ', '') ?? '', yTicks: [18.3, 18.4, 18.5, 18.6],
  desc: `Seven of eight bands fall below the geometric 18.477; the mean is ${R.meanMu.toFixed(3)}.`,
}), `Figure 2. The LMC distance moduli the paper derives from its period-Wesenheit-metallicity relations, with their printed errors, against the geometric distance from eclipsing binaries (18.477, dashed). In distance these run from ${R.pctRange[0].toFixed(1)} % to ${R.pctRange[1] > 0 ? '+' : ''}${R.pctRange[1].toFixed(1)} % of the geometric ${R.geoKpc.toFixed(2)} kpc; every one is within ${Math.max(...R.bands.map((b) => Math.abs(b.tension))).toFixed(1)}σ of it once both errors are added in quadrature.`);

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'periodogram', f1); md = inject(md, 'moduli', f2);
fs.writeFileSync(ART, md);
console.log(JSON.stringify(R, (k, v) => (typeof v === 'number' ? +v.toPrecision(5) : v), 1));
