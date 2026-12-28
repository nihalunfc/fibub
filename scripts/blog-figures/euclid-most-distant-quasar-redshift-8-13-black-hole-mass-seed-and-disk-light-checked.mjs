// Figures for src/blog/discoveries/euclid-most-distant-quasar-redshift-8-13-black-hole-mass-seed-and-disk-light-checked.md,
// made with the maths of the Accretion disks tool (src/lib/sci/accretion-disks.ts) and the Cosmology calculator (src/lib/sci/cosmo.ts).
// Run: node scripts/blog-figures/euclid-most-distant-quasar-redshift-8-13-black-hole-mass-seed-and-disk-light-checked.mjs
import fs from 'node:fs';
import { cosmology } from '../../src/lib/sci/cosmo.ts';
import { disk, spectrum, efficiency, eddington, C, MSUN, YR } from '../../src/lib/sci/accretion-disks.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/euclid-most-distant-quasar-redshift-8-13-black-hole-mass-seed-and-disk-light-checked.md', import.meta.url);
// Wolf et al. (2026), A&A 715 A356: redshift, cosmology, Hβ width, luminosities (log erg/s), UV flux, masses, growth start.
const Z = 8.129, Z_OLD = 7.77, Z_SEED = 20, COSMO = { H0: 67.66, Om: 0.3111, OL: 0.6889, Or: 0 };
const FWHM = 3.16, L5100 = 45.30, L3000 = 45.51, F1450 = 3.47e-19, MASSES = [8.33, 8.50, 8.56, 8.76, 8.89], LAM = 0.26;
const MPC = 3.0856775814913673e24;

const age = (z) => cosmology(COSMO, z).ageZ * 1000; // Myr
const c = cosmology(COSMO, Z), dl = c.dl * MPC, wUV = 1450 * (1 + Z);
const L1450 = Math.log10(4 * Math.PI * dl * dl * F1450 * wUV);
const mAB = -2.5 * Math.log10((F1450 * wUV * wUV) / (C * 1e8)) - 48.6, M1450 = mAB - c.distMod + 2.5 * Math.log10(1 + Z);
const logM = 6.91 + 0.5 * (L5100 - 44) + 2 * Math.log10(FWHM);
const logLbol = 4.891 + 0.912 * L5100 + Math.log10(0.75);
/** Time (Myr) for a hole to grow e-fold at the Eddington limit with efficiency eta. */
const tFold = (eta) => ((eta / (1 - eta)) * MSUN * C * C) / eddington(1) / YR / 1e6;
const T = age(Z) - age(Z_SEED);
const seed = (logm, eta, rate) => 10 ** logm / Math.exp((T * rate) / tFold(eta));

const M = 10 ** 8.56, ledd = 10 ** 46.08 / eddington(M);
const d0 = disk({ mSun: M, ledd, spin: 0, rout: 1e4, profile: 'nt', fcol: 1, alpha: 0.1, X: 0.7 });
const lam = Array.from({ length: 70 }, (_, i) => 300 * (8000 / 300) ** (i / 69));
const sp = (d, w) => spectrum(d, 1, w.map((x) => C / (x * 1e-8))).nuLnu.map(Math.log10);
const d67 = disk({ mSun: M, ledd, spin: 0.674, rout: 1e4, profile: 'nt', fcol: 1, alpha: 0.1, X: 0.7 });

console.log(JSON.stringify({
  age: age(Z), ageOld: age(Z_OLD), gap: age(Z_OLD) - age(Z), T, dl: c.dl, distMod: c.distMod, L1450, mAB, M1450, logM, logLbol,
  edd: MASSES.map((m) => [m, 10 ** (46.08 - m) / 1.26e38]),
  eta: [0, 0.674, 0.9, 0.998].map((a) => [a, efficiency(a), tFold(efficiency(a)), seed(8.56, efficiency(a), 1), seed(8.56, efficiency(a), LAM)]),
  tFold01: tFold(0.1), efolds: T / tFold(0.1), seed01: [8.33, 8.56, 8.89].map((m) => seed(m, 0.1, 1)), seedHalf: seed(8.56, 0.1, 0.5), seedNow: seed(8.56, 0.1, LAM),
  growthNow: Math.exp((T * LAM) / tFold(0.1)),
  ledd, mdot: (d0.mdot / MSUN) * YR, tmax: d0.tmax, disk0: sp(d0, [1450, 3000, 5100]), disk67: sp(d67, [1450, 3000, 5100]),
}, (_, v) => (typeof v === 'number' ? +v.toPrecision(5) : v), 1));

const as = [...Array.from({ length: 45 }, (_, i) => +(i * 0.02).toFixed(2)), 0.9, 0.92, 0.94, 0.95, 0.96, 0.97, 0.98, 0.985, 0.99, 0.995, 0.998];
const seedLine = (rate) => as.map((a) => +Math.log10(seed(8.56, efficiency(a), rate)).toFixed(3));
const fig1 = chart({
  title: 'Starting mass needed at redshift 20', xLabel: 'Black hole spin', yLabel: 'Starting mass (Suns)',
  series: [
    { name: 'always full speed', x: as, y: seedLine(1) },
    { name: 'half the time', x: as, y: seedLine(0.5) },
    { name: 'at today’s 26 %', x: as, y: seedLine(LAM), colour: 'var(--ink)', dash: '6 4' },
  ],
  xDomain: [0, 1], yDomain: [1, 9], yTicks: [1, 3, 5, 7, 9], yFmt: (t) => ({ 1: '10', 3: '1k', 5: '100k', 7: '10M', 9: '1B' })[t],
  vlines: [{ x: 0.674, text: 'efficiency 10 %', left: true, dy: 200 }],
  desc: 'The starting mass needed to reach 360 million Suns rises steeply with spin. At full speed it goes from about 29 Suns with no spin to 49,000 at spin 0.67 and 45 million at spin 0.998.', height: 310,
});
const fig2 = chart({
  title: 'The disk model against the measured light', xLabel: 'Wavelength at the quasar (Å)', yLabel: 'Light output, log₁₀ (erg/s)',
  series: [
    { name: 'disk, no spin', x: lam.map((v) => +v.toFixed(0)), y: sp(d0, lam).map((v) => +v.toFixed(3)) },
    { name: 'disk, spin 0.674', x: lam.map((v) => +v.toFixed(0)), y: sp(d67, lam).map((v) => +v.toFixed(3)), dash: '6 4' },
    { name: 'measured', kind: 'dots', size: 5, colour: 'var(--ink)', x: [1450, 3000, 5100], y: [+L1450.toFixed(3), L3000, L5100] },
  ],
  xDomain: [0, 8000], yDomain: [44.6, 46.2], xTicks: [0, 2000, 4000, 6000], xFmt: (t) => t.toLocaleString('en-US'),
  desc: 'Both disk curves fall from the ultraviolet to the red. The three measured points lie within about 0.12 of the no-spin curve, below it at 1450 ångströms and above it at 3000 and 5100.', height: 310,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'seed', figure(fig1, 'Figure 1. Starting mass needed at redshift 20 to reach 10^8.56 Suns by redshift 8.129. The spin sets the efficiency, from the Accretion disks tool. Spin is held fixed for the whole time, which is our simplification. k is thousand, M million, B billion.'));
  md = inject(md, 'disk', figure(fig2, 'Figure 2. Curves: a thin disk with the paper’s mass and total light, not fitted to the points. Points: the paper’s luminosities at 3000 and 5100 Å, and our conversion of its printed flux at 1450 Å.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
