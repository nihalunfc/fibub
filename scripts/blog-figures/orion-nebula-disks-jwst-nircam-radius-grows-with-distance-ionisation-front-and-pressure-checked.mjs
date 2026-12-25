// Figures and numbers for src/blog/discoveries/orion-nebula-disks-jwst-nircam-radius-grows-with-distance-ionisation-front-and-pressure-checked.md,
// made with the maths of the Graphing calculator (src/lib/sci/expr.ts, here written out as plain functions), the Black body
// calculator (src/lib/sci/blackbody.ts: planckLam, bandFraction, WIEN_LAM), the Telescope calculator (src/lib/astro/optics.ts: scope)
// and the case-B recombination coefficient of the Reionization tool (src/lib/sci/reionization.ts: alphaB). Run:
//   node scripts/blog-figures/orion-nebula-disks-jwst-nircam-radius-grows-with-distance-ionisation-front-and-pressure-checked.mjs
import fs from 'node:fs';
import { bandFraction, WIEN_LAM } from '../../src/lib/sci/blackbody.ts';
import { scope } from '../../src/lib/astro/optics.ts';
import { alphaB } from '../../src/lib/sci/reionization.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/orion-nebula-disks-jwst-nircam-radius-grows-with-distance-ionisation-front-and-pressure-checked.md', import.meta.url);

// From the paper: Amiot et al. (2026), A&A 708, A111, doi:10.1051/0004-6361/202558551 (CC BY 4.0).
// Distance 390 pc; theta1 Ori C Phi_EUV = 1.29e49 s^-1; disk-radius fit r_disk = 109 d^0.30 au (d projected, pc), R = 0.41;
// Eq. 5: r_IF = 1200 (Mdot/1e-8 Msun/yr)^(2/3) (Phi/1e45 s^-1)^(-1/3) (d/1 pc)^(2/3) au; 86 % of IF radii match Mdot in
// [5e-8, 1e-6] Msun/yr; mean disk radius ~50 au (NIRCam) vs ~25 au (ALMA); P_th = n_II sqrt(T_I T_II), EM = n_II^2 L,
// T_I ~ 1000 K, T_II 6000-11000 K, L = 100 +- 50 au; Pa alpha EM 5.8e6 cm^-6 pc, radio EM 9.0e5; P_th ~ 1e8-1e9 K cm^-3;
// JuMBO24 fit Teff 2900 K, Tdisk 600 K.
// Our assumptions (not the paper's): F187N (Pa alpha) at 1.87 um; JWST aperture 6.5 m; for the derivation of the 1200 au
// constant, ionised gas at 1e4 K with sound speed 10 km/s, mass per hydrogen nucleus 1.4 m_H, an r^-2 flow outside the IF
// and the Johnstone et al. (1998) balance F = alpha_B n0^2 r_IF / 3; NIRCam F444W taken as 3.9 to 5.0 um.
const PHI = 1.29e49, MSUN = 1.98841e33, YR = 3.15576e7, AU = 1.495978707e13, PCcm = 3.0856775814913673e18, MH = 1.6735575e-24;
const rIF = (mdot, d, phi = PHI) => 1200 * (mdot / 1e-8) ** (2 / 3) * (phi / 1e45) ** (-1 / 3) * d ** (2 / 3);
const rDisk = (d) => 109 * d ** 0.3;
const R = {};
R.rIF = { m5e8_d003: rIF(5e-8, 0.03), m5e8_d01: rIF(5e-8, 0.1), m1e7_d01: rIF(1e-7, 0.1), m1e6_d01: rIF(1e-6, 0.1), m1e6_d03: rIF(1e-6, 0.3), m5e8_d03: rIF(5e-8, 0.3) };
R.rDisk = { d001: rDisk(0.01), d003: rDisk(0.03), d01: rDisk(0.1), d02: rDisk(0.2), d05: rDisk(0.5) };
R.dFor25 = (25 / 109) ** (1 / 0.3); R.dFor50 = (50 / 109) ** (1 / 0.3);
// The 1200 au constant from ionisation balance.
const aB = alphaB(1e4), cs = 1e6, mu = 1.4 * MH;
const coef = (mdot, d, phi) => { const M = (mdot * MSUN) / YR, Dd = d * PCcm; return ((M * Dd) / (4 * Math.PI * mu * cs * Math.sqrt((3 * phi) / (4 * Math.PI * aB)))) ** (2 / 3) / AU; };
R.alphaB1e4 = aB; R.const = coef(1e-8, 1, 1e45);
// Angular sizes at 390 pc; JWST resolution at Pa alpha.
R.as50 = 50 / 390; R.as25 = 25 / 390; R.as109 = rDisk(0.1) / 390;
R.jwst187 = scope(6500, 1).rayleigh * 1870 / 550; R.jwstAu = R.jwst187 * 390;
R.dprojArcsec003 = 0.03 * 206264.806 / 390;
// Pressure from the emission measure.
const nFrom = (EM, Lau) => Math.sqrt(EM / (Lau * AU / PCcm));
R.nPa = nFrom(5.8e6, 100); R.nPa50 = nFrom(5.8e6, 50); R.nPa150 = nFrom(5.8e6, 150); R.nRadio = nFrom(9.0e5, 100);
R.P = { pa6000: R.nPa * Math.sqrt(1000 * 6000), pa11000: R.nPa * Math.sqrt(1000 * 11000), radio1e4: R.nRadio * Math.sqrt(1e7), pa50_11000: R.nPa50 * Math.sqrt(1000 * 11000), pa150_6000: R.nPa150 * Math.sqrt(1000 * 6000) };
// JuMBO24: star and disk black bodies.
R.peakStar = WIEN_LAM / 2900 * 1e9; R.peakDisk = WIEN_LAM / 600 * 1e9;
R.f444star = bandFraction(3.9e-6, 5.0e-6, 2900); R.f444disk = bandFraction(3.9e-6, 5.0e-6, 600);
R.f150star = bandFraction(1.33e-6, 1.67e-6, 2900); R.f150disk = bandFraction(1.33e-6, 1.67e-6, 600);

// Figure 1: disk radius fit and IF radius against projected distance.
const ds = [], fit = [], a = [], b = [], c = [];
for (let lg = -2.3; lg <= Math.log10(0.6) + 1e-9; lg += 0.02) { const d = 10 ** lg; ds.push(lg); fit.push(rDisk(d)); a.push(rIF(5e-8, d)); b.push(rIF(1e-7, d)); c.push(rIF(1e-6, d)); }
const f1 = figure(chart({
  title: 'Orion disks: size and ionisation front against distance from θ¹ Ori C', xLabel: 'Projected distance from θ¹ Ori C (pc)', yLabel: 'Radius (au)',
  series: [
    { name: 'disk radius fit, 109 d^0.30', colour: 'var(--c-blog)', x: ds, y: fit },
    { name: 'IF, 5e-8 M☉/yr', colour: 'var(--c-tools)', x: ds, y: a, dash: '5 4' },
    { name: 'IF, 1e-7', colour: 'var(--c-tools)', x: ds, y: b },
    { name: 'IF, 1e-6', colour: 'var(--ink)', x: ds, y: c },
  ],
  xDomain: [-2.3, Math.log10(0.6)], yDomain: [0, 400], xTicks: [-2, -1.5229, -1, -0.699, -0.301], xFmt: (v) => String(+(10 ** v).toPrecision(1)), yTicks: [0, 100, 200, 300, 400],
  desc: `At 0.1 pc the fit gives ${R.rDisk.d01.toFixed(0)} au and the IF radius is ${R.rIF.m5e8_d01.toFixed(0)} to ${R.rIF.m1e6_d01.toFixed(0)} au for 5e-8 to 1e-6 Msun/yr.`,
}), `Figure 1. The paper's fit for the dust disk radius seen by JWST (109 d^0.30 au) and its Eq. 5 for the radius of the ionisation front (IF) around a disk losing mass at 5 × 10⁻⁸, 10⁻⁷ and 10⁻⁶ M☉ per year, lit by θ¹ Ori C (1.29 × 10⁴⁹ ionising photons a second), typed into the Graphing calculator's maths. The disks grow only slowly with distance (from ${R.rDisk.d001.toFixed(0)} au at 0.01 pc to ${R.rDisk.d05.toFixed(0)} au at 0.5 pc), while for a fixed mass loss the front would swell as d^(2/3); the paper finds IF radii that do not track distance at all, consistent with mass loss that falls further out.`);

// Figure 2: JuMBO24 black bodies, normalised to their peaks.
const lams = [], s1 = [], s2 = [];
const B = (lam, T) => 1 / (lam ** 5 * Math.expm1(0.014387769 / (lam * T)));
const pk = (T) => B(WIEN_LAM / T, T);
for (let l = 0.5; l <= 10.0001; l += 0.05) { lams.push(l); s1.push(B(l * 1e-6, 2900) / pk(2900)); s2.push(B(l * 1e-6, 600) / pk(600)); }
const f2 = figure(chart({
  title: 'JuMBO24: a 2,900 K object with a 600 K disk, as black bodies', xLabel: 'Wavelength (µm)', yLabel: 'Brightness, each scaled to its peak',
  series: [
    { name: '2,900 K (object)', colour: 'var(--c-blog)', x: lams, y: s1 },
    { name: '600 K (disk)', colour: 'var(--c-tools)', x: lams, y: s2 },
  ],
  bands: [{ x0: 1.33, x1: 1.67, text: 'F150W' }, { x0: 3.9, x1: 5.0, text: 'F444W' }],
  xDomain: [0.5, 10], yDomain: [0, 1.1], xTicks: [1, 2, 4, 6, 8, 10], yTicks: [0, 0.5, 1],
  desc: `Peaks at ${R.peakStar.toFixed(0)} nm and ${(R.peakDisk / 1000).toFixed(2)} µm.`,
}), `Figure 2. Planck curves for the paper's best fit to JuMBO24 (an object at 2,900 K with a disk at 600 K), from the Black body calculator's maths, each scaled to its own peak. The object peaks at ${R.peakStar.toFixed(0)} nm and the disk at ${(R.peakDisk / 1000).toFixed(2)} µm. The disk puts ${(R.f444disk * 100).toFixed(0)} % of its power into NIRCam's F444W band (taken as 3.9 to 5.0 µm) against ${(R.f444star * 100).toFixed(1)} % for the object, which is why the long-wavelength filters are what reveal a disk around such a cool object.`);

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'radii', f1); md = inject(md, 'jumbo', f2);
fs.writeFileSync(ART, md);
console.log(JSON.stringify(R, (k, v) => (typeof v === 'number' ? +v.toPrecision(5) : v), 1));
