// Figures for src/blog/discoveries/little-red-dots-globular-clusters-in-formation-number-density-lifetime-and-mass-loss-checked.md,
// made with Simpson's rule (src/lib/sci/numerics.ts, Numerical methods teacher), ages from src/lib/sci/cosmo.ts (Cosmology calculator),
// star() from src/lib/sci/blackbody.ts (Blackbody calculator) and rng from src/lib/sci/uncertainty.ts (Uncertainty calculator).
// Run: node scripts/blog-figures/little-red-dots-globular-clusters-in-formation-number-density-lifetime-and-mass-loss-checked.mjs
const SLUG = 'little-red-dots-globular-clusters-in-formation-number-density-lifetime-and-mass-loss-checked';
import fs from 'node:fs';
import { simpson } from '../../src/lib/sci/numerics.ts';
import { cosmology } from '../../src/lib/sci/cosmo.ts';
import { star, WIEN_LAM, R_SUN, L_SUN } from '../../src/lib/sci/blackbody.ts';
import { rng } from '../../src/lib/sci/uncertainty.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL(`../../src/blog/discoveries/${SLUG}.md`, import.meta.url);
// From the paper (Chisholm et al. 2026, ApJL 1004 L4, CC BY 4.0): Schechter fit of the UV luminosity function (after Kokorev et al.),
// limits M_UV -23 to -15, lifetime 1 Myr, z = 2 to 10, flat cosmology 67.4 / 0.315, 16 % of the UV from the cluster, M/L_UV = 1e6 / 2e6 per angstrom.
const A0 = -1.5, MS = -20.7, PHI = 5e-6, BRIGHT = -23, FAINT = -15, T_LIFE = 1e-3; // Gyr
const cos = { H0: 67.4, Om: 0.315, OL: 0.685, Or: 0 };
const phi = (M, a = A0, ms = MS, p = PHI) => { const q = 10 ** (0.4 * (ms - M)); return 0.4 * Math.LN10 * p * q ** (a + 1) * Math.exp(-q); };
const dens = (lo, hi, a, ms, p, n = 200) => simpson((M) => phi(M, a, ms, p), lo, hi, n);
const n0 = dens(BRIGHT, FAINT);
const age = (z) => cosmology(cos, z).ageZ;
const span = (z1, z2) => age(z1) - age(z2);
const tot = (z1, z2, n = n0) => (n / T_LIFE) * span(z1, z2);

// UV magnitude to birth mass: L_lambda at 1500 A in Lsun per A, 16 % of it from the cluster.
const PC_CM = 3.0856775814913673e18;
const logM = (M) => Math.log10((0.16 * 0.5 * 4 * Math.PI * (10 * PC_CM) ** 2 * 10 ** (-0.4 * (M + 48.6)) * 2.99792458e18) / 1500 ** 2 / (L_SUN * 1e7));
const magOf = (l) => FAINT - 2.5 * (l - logM(FAINT));
const born = (l) => phi(magOf(l)) * 2.5; // per dex of birth mass
const left = (l, loss) => { const m = 10 ** l, m0 = m + loss; return (born(Math.log10(m0)) * m) / m0; };
const peak = (loss) => { let b = [0, 0]; for (let l = 3; l < 7; l += 0.005) { const v = left(l, loss); if (v > b[1]) b = [l, v]; } return b[0]; };
const total1e5 = dens(BRIGHT, magOf(5)) / n0; // born above 1e5 Msun: the ones that outlive a loss of 1e5

// Error budget: independent normal errors on the three Schechter numbers (our assumption; their correlation is not used).
const R = rng(1), draws = [];
for (let i = 0; i < 20000; i++) { const a = A0 + 0.4 * R.z(), m = MS + 0.7 * R.z(), p = PHI + 2e-6 * R.z(); if (p > 0) draws.push(tot(2, 10, dens(BRIGHT, FAINT, a, m, p, 60))); }
draws.sort((a, b) => a - b);
const q = (f) => +draws[Math.floor(f * draws.length)].toFixed(3);

// The star: Eddington luminosity, temperature at 1,000 au, escape speed, hydrogen lifetime.
const G = 6.6743e-11, MP = 1.67262192e-27, C = 2.99792458e8, ST = 6.6524587e-29, MSUN = 1.98841e30, AU = 1.495978707e11;
const LE = (4 * Math.PI * G * MP * C * MSUN) / ST / L_SUN, RAU = (1000 * AU) / R_SUN;
const teff = (L, r) => 5772 * (L / r ** 2) ** 0.25;
const M55 = 10 ** 5.5;
console.log(JSON.stringify({
  n0, simpson32: dens(BRIGHT, FAINT, A0, MS, PHI, 32), brighterThan17: dens(BRIGHT, -17) / n0,
  spans: [[2, 10], [2, 4], [4, 8], [3, 10]].map(([a, b]) => [a, b, span(a, b).toFixed(3), tot(a, b).toFixed(3)]), ages: [2, 4, 8, 10].map((z) => [z, age(z).toFixed(3)]),
  alpha: [-1.1, -1.9].map((a) => [a, tot(2, 10, dens(BRIGHT, FAINT, a)).toFixed(3)]), mc: { p16: q(0.16), p50: q(0.5), p84: q(0.84), p2: q(0.025), p97: q(0.975) },
  mass: [logM(BRIGHT), logM(FAINT)], survive: total1e5, nSurvive: total1e5 * tot(2, 10), peak: [5e4, 1e5, 2e5].map(peak),
  LE, L55: LE * M55, T55: teff(LE * M55, RAU), vesc: Math.sqrt((2 * G * M55 * MSUN) / (1000 * AU)) / 1e3, A2ratio: 1e9 / (LE * 53956), A2au: (Math.sqrt(1e9) * (5772 / 7000) ** 2 * R_SUN) / AU,
  fuelMyr: (0.75 * 0.007 * C * C * MSUN) / (LE * L_SUN) / 3.15576e13, rsun: RAU, star4000: star(4000, 215032).Lsun, wien: [4000, 7000].map((T) => (WIEN_LAM / T) * 1e9),
}, null, 1));

const mags = Array.from({ length: 61 }, (_, i) => -23 + i * (8 / 60));
const cum = (a) => mags.map((m) => Math.log10(Math.max(1e-9, tot(2, 10, dens(BRIGHT, Math.max(m, BRIGHT + 0.01), a)))));
const fig1 = chart({
  title: 'The total depends on the faintest objects counted',
  xLabel: 'Faintest UV magnitude counted (fainter to the right)', yLabel: 'Total formed (per Mpc³)',
  series: [
    { name: 'faint slope −1.5', x: mags, y: cum(-1.5), colour: 'var(--ink)' },
    { name: '−1.9', x: mags, y: cum(-1.9), colour: 'var(--c-tools)', dash: '6 4' },
    { name: '−1.1', x: mags, y: cum(-1.1), colour: 'var(--c-blog)', dash: '2 3' },
    { name: 'globular clusters today', x: [-21, -15], y: [Math.log10(0.75), Math.log10(0.75)], colour: 'var(--muted)' },
  ],
  xDomain: [-21, -15], yDomain: [-3, 0.4], xTicks: [-21, -20, -19, -18, -17, -16, -15], yTicks: [-3, -2, -1, 0], yFmt: (v) => String(+(10 ** v).toPrecision(1)),
  desc: 'Total number of little red dots formed per cubic megaparsec between redshift 10 and 2, against the faintest UV magnitude included, for three faint-end slopes. At magnitude -15 the slopes -1.1, -1.5 and -1.9 give 0.09, 0.34 and 1.7.',
  height: 300,
});
const ls = Array.from({ length: 76 }, (_, i) => 4 + i * 0.04), ok = (f) => ls.map((l) => { const v = (f(l) / T_LIFE) * span(2, 10); return +v.toFixed(5); });
const fig2 = chart({
  title: 'Losing 100,000 Suns turns a falling curve into a hump',
  xLabel: 'log₁₀ cluster mass (Suns)', yLabel: 'Clusters per Mpc³ per factor of 10',
  series: [
    { name: 'at birth', x: ls, y: ok(born), colour: 'var(--c-tools)', dash: '6 4' },
    { name: 'after losing 10⁵ Suns each', x: ls, y: ok((l) => left(l, 1e5)), colour: 'var(--ink)' },
  ],
  xDomain: [4, 7], yDomain: [0, 0.6], xTicks: [4, 4.5, 5, 5.5, 6, 6.5, 7], yTicks: [0, 0.2, 0.4, 0.6],
  vlines: [{ x: 5.3, text: 'observed peak, 5.3' }],
  desc: 'Cluster mass function at birth, falling steadily with mass, and after every cluster loses 100,000 solar masses: a hump that peaks at log mass 5.2, close to the observed 5.3.',
  height: 290,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'total', figure(fig1, 'Figure 1. Our integral of the paper\'s luminosity function, turned into a total formed between redshifts 10 and 2 for a 1-million-year lifetime. The grey line, 0.75, is the paper\'s estimate of globular clusters today (150 per large galaxy × 0.005 galaxies per Mpc³).'));
md = inject(md, 'hump', figure(fig2, 'Figure 2. Our calculation. Dashed: birth masses from the luminosity function, using the paper\'s light-to-mass conversion. Solid: the same clusters after each loses 100,000 Suns, the paper\'s mass loss.'));
fs.writeFileSync(ART, md);
