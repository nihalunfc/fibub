// Figures and numbers for src/blog/discoveries/mg-b2016-112-dual-black-holes-175-pc-apart-at-z-3-273-scale-flux-and-lens-checked.md,
// made with the maths of the Cosmology calculator (src/lib/sci/cosmo.ts: cosmology), the Gravitational lensing tool
// (src/lib/sci/gravitational-lensing.ts: distances, einsteinSIS, massInEinstein, delayScale) and the Counting statistics tool
// (src/lib/sci/phcount.ts: netRate). Run:
//   node scripts/blog-figures/mg-b2016-112-dual-black-holes-175-pc-apart-at-z-3-273-scale-flux-and-lens-checked.mjs
import fs from 'node:fs';
import { cosmology } from '../../src/lib/sci/cosmo.ts';
import { distances, einsteinSIS, massInEinstein } from '../../src/lib/sci/gravitational-lensing.ts';
import { netRate } from '../../src/lib/sci/phcount.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/mg-b2016-112-dual-black-holes-175-pc-apart-at-z-3-273-scale-flux-and-lens-checked.md', import.meta.url);

// From the paper: Schwartz, Sisk-Reynes and Barnacka (2026), ApJ, doi:10.3847/1538-4357/aeaed4 (CC BY 4.0), arXiv 2609.38590.
// Planck 2020: H0 67.4, Om 0.315, OL 0.685. Source z 3.273, lens z 1.01. Separation 175 pc = 0.022 arcsec.
// Images A-B 3.4 arcsec apart. Magnifications: source 1 (image C, inside the caustic) ~350; source 2 (A+B) ~2.
// Counts 0.5-7 keV: source 1 139, source 2 167, about 1 background count; 165 ks live time (164.68 ks).
// Intrinsic rest 2-30 keV luminosities: source 1 3.6e42 erg/s, source 2 8.3e44 erg/s. XMM 2002 flux (3.3 ± 0.3)e-14 erg/cm2/s (0.5-7 keV).
// N_H source 1: 72 ± 20 e22 (free index), 34 ± 10 e22 (index 1.7), > 4e22 at 3 sigma. Archival Chandra 12 April 2000; last pointing March 2025.
const Z = 3.273, ZL = 1.01, PL = { H0: 67.4, Om: 0.315, OL: 0.685, Or: 0 };
const R = {};
const c = cosmology(PL, Z);
R.kpcPerArcsec = c.kpcPerArcsec; R.pcPerMas = c.kpcPerArcsec; R.masFor175 = 175 / c.kpcPerArcsec; R.pcFor22 = 22 * c.kpcPerArcsec;
R.ageZ = c.ageZ; R.lookback = c.lookback; R.dl = c.dl; R.da = c.da;
R.hstPc = 50 * cosmology(PL, 3).kpcPerArcsec; // 50 mas at z = 3
// Rest-frame band of the observed 0.5-7 keV, and back.
R.restBand = [0.5 * (1 + Z), 7 * (1 + Z)]; R.obsOf2to30 = [2 / (1 + Z), 30 / (1 + Z)];
// Time dilation: 12 April 2000 to March 2025 observed.
R.spanObs = 2025.2 - 2000.28; R.spanRest = R.spanObs / (1 + Z); R.obsFor57 = 5.7 * (1 + Z);
// Magnified (observed) flux from L × mu / (4 pi D_L^2); rest 2-30 keV maps onto observed 0.47-7.0 keV, so no extra K-correction.
const CM = 3.0856775814913673e24 * c.dl, A = 4 * Math.PI * CM * CM;
R.F1 = 3.6e42 * 350 / A; R.F2 = 8.3e44 * 2 / A; R.Fsum = R.F1 + R.F2; R.xmmPull = (R.Fsum - 3.3e-14) / 0.3e-14;
R.Lratio = 8.3e44 / 3.6e42; R.Fratio = R.F1 / R.F2; R.countRatio = 139 / 167;
// Counts: net rate and its Poisson error for each source, background 1 count shared (0.5 each, same exposure for the background).
const T = 164.68e3;
R.n1 = netRate(139, T, 0.5, T); R.n2 = netRate(167, T, 0.5, T);
// Lens: SIS with Einstein radius half the A-B separation (our simplification; the paper uses a fuller model).
const LC = { H0: 67.4, Om: 0.315 }, d = distances(ZL, Z, LC);
R.Dl = d.Dl; R.Ds = d.Ds; R.Dls = d.Dls;
const thE = 3.4 / 2;
let lo = 50, hi = 800; for (let k = 0; k < 80; k++) { const m = (lo + hi) / 2; (einsteinSIS(m, d) < thE) ? (lo = m) : (hi = m); }
R.sigma = lo; R.mass = massInEinstein(thE, d); R.rEkpc = thE * cosmology(PL, ZL).kpcPerArcsec;

// Figure 1: how many parsecs one milliarcsecond spans, against redshift (Planck 2020).
const zs = [], pc = [];
for (let z = 0.2; z <= 6.001; z += 0.1) { zs.push(+z.toFixed(2)); pc.push(cosmology(PL, z).kpcPerArcsec); }
const f1 = figure(chart({
  title: 'Parsecs in one milliarcsecond, by redshift (Planck 2020)', xLabel: 'Redshift z', yLabel: 'pc per mas',
  series: [
    { name: 'Cosmology calculator', colour: 'var(--c-blog)', x: zs, y: pc },
    { name: 'MG B2016+112', kind: 'dots', size: 5, colour: 'var(--ink)', x: [Z], y: [c.kpcPerArcsec] },
  ],
  vlines: [{ x: Z, text: 'z = 3.273' }],
  xDomain: [0, 6], yDomain: [0, 9],
  desc: `At z = 3.273 one mas is ${c.kpcPerArcsec.toFixed(2)} pc, so 175 pc is ${R.masFor175.toFixed(1)} mas.`,
}), `Figure 1. The Cosmology calculator's angular scale for the paper's Planck 2020 values (H0 = 67.4, Ωm = 0.315). The curve peaks near z = 1.6 and falls slowly after it. At the quasar's z = 3.273 one milliarcsecond is ${c.kpcPerArcsec.toFixed(2)} pc, so the 175 pc gap between the two black holes is ${R.masFor175.toFixed(1)} mas on the sky, about 1/${Math.round(1000 / R.masFor175)} of an arcsecond.`);

// Figure 2: SIS Einstein radius against the lens galaxy's velocity dispersion, lens at z = 1.01, source at z = 3.273.
const sg = [], te = [];
for (let s = 100; s <= 450; s += 5) { sg.push(s); te.push(einsteinSIS(s, d)); }
const f2 = figure(chart({
  title: 'Einstein radius against the lens galaxy\'s velocity dispersion', xLabel: 'Velocity dispersion σ (km/s)', yLabel: 'Einstein radius (arcsec)',
  series: [{ name: 'SIS lens, z = 1.01 to 3.273', colour: 'var(--c-blog)', x: sg, y: te }],
  hlines: [{ y: thE, text: 'half the A-B gap, 1.7″' }],
  xDomain: [100, 450], yDomain: [0, 3.5],
  desc: `An Einstein radius of 1.7 arcsec needs σ ≈ ${R.sigma.toFixed(0)} km/s.`,
}), `Figure 2. The Gravitational lensing tool's singular isothermal sphere (SIS) for a lens at z = 1.01 and a source at z = 3.273 (flat, H0 = 67.4, Ωm = 0.315). Taking the Einstein radius as half the 3.4″ A-B separation (our simplification) needs a lens with σ ≈ ${R.sigma.toFixed(0)} km/s and about ${(R.mass / 1e11).toFixed(1)} × 10¹¹ solar masses inside ${R.rEkpc.toFixed(1)} kpc: a massive galaxy, which is what makes the images so far apart.`);

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'scale', f1); md = inject(md, 'lens', f2);
fs.writeFileSync(ART, md);
console.log(JSON.stringify(R, (k, v) => (typeof v === 'number' ? +v.toPrecision(5) : v)));
