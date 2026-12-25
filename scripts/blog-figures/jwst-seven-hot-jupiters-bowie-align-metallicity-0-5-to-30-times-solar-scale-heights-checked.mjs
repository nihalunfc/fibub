// Figures and numbers for the BOWIE-ALIGN seven-hot-Jupiter retrievals article (Ahrer et al. 2026, MNRAS 554, stag2026).
// Every number is worked out with the Transmission spectra tool's own maths (src/lib/sci/transmission-spectra.ts).
import fs from 'node:fs';
import { tsm, gravity, scaleHeight, featureSize, heightsAt, grid, R_JUP, R_EARTH, M_JUP, M_EARTH, R_SUN } from '../../src/lib/sci/transmission-spectra.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/jwst-seven-hot-jupiters-bowie-align-metallicity-0-5-to-30-times-solar-scale-heights-checked.md', import.meta.url);

// Survey-design table (Kirk et al. 2024, RASTI 3, 691): mass (MJ), radius (RJ), Teq (K), K magnitude, printed TSM, aligned?
export const PLANETS = [
  { n: 'WASP-17b', m: 0.477, r: 1.932, T: 1755, K: 10.2, tsm: 488, al: false },
  { n: 'WASP-94Ab', m: 0.452, r: 1.720, T: 1604, K: 8.9, tsm: 590, al: false },
  { n: 'TrES-4b', m: 0.494, r: 1.838, T: 1795, K: 10.3, tsm: 302, al: true },
  { n: 'HAT-P-30b', m: 0.711, r: 1.417, T: 1630, K: 9.2, tsm: 333, al: false },
  { n: 'WASP-15b', m: 0.592, r: 1.408, T: 1676, K: 9.7, tsm: 201, al: false },
  { n: 'NGTS-2b', m: 0.670, r: 1.536, T: 1638, K: 9.8, tsm: 189, al: true },
  { n: 'KELT-7b', m: 1.280, r: 1.496, T: 2028, K: 7.5, tsm: 287, al: true },
];
const MU = 2.3; // our assumption: hydrogen-helium gas, as in the tool's default
export const R = { rows: [] };
for (const p of PLANETS) {
  const Re = (p.r * R_JUP) / R_EARTH, Me = (p.m * M_JUP) / M_EARTH;
  const t1 = tsm(Re, Me, p.T, 1, p.K); // TSM with a 1 R_sun star; TSM goes as 1/Rs^2
  const Rs = Math.sqrt(t1.value / p.tsm); // the stellar radius that reproduces the printed TSM
  const g = gravity(p.m * M_JUP, p.r * R_JUP), H = scaleHeight(p.T, MU, g);
  const ppm = featureSize(H, p.r * R_JUP, Rs * R_SUN) * 1e6;
  R.rows.push({ n: p.n, al: p.al, Re, scale: t1.scale, inRange: t1.inRange, Rs, g, Hkm: H / 1e3, ppm, depth: ((p.r * R_JUP) / (Rs * R_SUN)) ** 2 * 100 });
}
const by = (n) => R.rows.find((r) => r.n === n);
// HAT-P-30 b: the companion single-planet paper prints R* = 1.215 +- 0.051 R_sun.
R.hat30 = { Rs: by('HAT-P-30b').Rs, printed: 1.215, sig: (by('HAT-P-30b').Rs - 1.215) / 0.051, tsmAt1215: tsm((1.417 * R_JUP) / R_EARTH, (0.711 * M_JUP) / M_EARTH, 1630, 1.215, 9.2).value };
R.ppmRange = [Math.min(...R.rows.map((r) => r.ppm)), Math.max(...R.rows.map((r) => r.ppm))];
R.ratio17to7 = by('WASP-17b').ppm / by('KELT-7b').ppm;
// A metal-rich atmosphere is heavier: the scale height goes as 1/mu. Illustration for WASP-17b only.
const w17 = PLANETS[0], g17 = gravity(w17.m * M_JUP, w17.r * R_JUP);
R.w17mu = [2.3, 2.4, 2.5].map((mu) => ({ mu, Hkm: scaleHeight(w17.T, mu, g17) / 1e3, ppm: featureSize(scaleHeight(w17.T, mu, g17), w17.r * R_JUP, by('WASP-17b').Rs * R_SUN) * 1e6 }));
// WASP-17b C/O and metallicity in four reductions (paper's Table 3, equilibrium-chemistry retrieval)
R.w17 = { co: [0.25, 0.172, 0.217, 0.122], met: [17.1, 16.9, 19.3, 31.6] };

// Figure 1: feature size against scale height, one point per planet
const f1 = figure(chart({
  title: 'One scale height of atmosphere, in transit depth', xLabel: 'Scale height H (km), μ = 2.3', yLabel: 'Depth change per H (ppm)',
  series: R.rows.map((r) => ({ name: r.al ? 'Aligned orbit' : 'Misaligned orbit', noLegend: true, kind: 'dots', size: 4, colour: r.al ? 'var(--c-tools)' : 'var(--c-blog)', x: [r.Hkm], y: [r.ppm], label: { text: r.n, dx: ['NGTS-2b', 'WASP-94Ab', 'WASP-17b'].includes(r.n) ? -7 : 7, anchor: ['NGTS-2b', 'WASP-94Ab', 'WASP-17b'].includes(r.n) ? 'end' : 'start', dy: r.n === 'WASP-15b' ? 14 : r.n === 'TrES-4b' ? 12 : 4 } }))
    .concat([{ name: 'Misaligned orbit', colour: 'var(--c-blog)', kind: 'dots', x: [], y: [] }, { name: 'Aligned orbit', colour: 'var(--c-tools)', kind: 'dots', x: [], y: [] }]),
  xDomain: [400, 2200], yDomain: [0, 500], xTicks: [500, 1000, 1500, 2000], xFmt: (v) => String(v),
  desc: `Feature sizes run from ${R.ppmRange[0].toFixed(0)} ppm (KELT-7b) to ${R.ppmRange[1].toFixed(0)} ppm (WASP-17b) per scale height, a factor of ${R.ratio17to7.toFixed(1)}.`,
}), 'Figure 1. Scale height kT/(μ m_u g) and the transit-depth change of one scale height, 2HRp/Rs², from the Transmission spectra tool for each BOWIE-ALIGN planet. Masses, radii and temperatures are the survey paper\'s; stellar radii are recovered from its printed TSM values (see the table); μ = 2.3 is our assumption. Orange: misaligned orbits; blue: aligned.');

// Figure 2: the same illustrative bands (in scale heights) on WASP-17b and KELT-7b across the NIRSpec G395H range
const bands = [{ name: 'H2O', centre: 2.9, fwhm: 0.6, height: 2 }, { name: 'SO2', centre: 4.05, fwhm: 0.1, height: 0.5 }, { name: 'CO2', centre: 4.33, fwhm: 0.15, height: 2.5 }, { name: 'CO', centre: 4.7, fwhm: 0.35, height: 0.8 }];
const lam = grid(2.87, 5.14, 200);
const rel = (p) => lam.map((l) => (heightsAt(l, { alpha: 0, lamRef: 3.9, bands }) - heightsAt(3.9, { alpha: 0, lamRef: 3.9, bands })) * p.ppm);
R.co2peak = { w17: (heightsAt(4.33, { alpha: 0, lamRef: 3.9, bands }) - heightsAt(3.9, { alpha: 0, lamRef: 3.9, bands })) * by('WASP-17b').ppm, k7: (heightsAt(4.33, { alpha: 0, lamRef: 3.9, bands }) - heightsAt(3.9, { alpha: 0, lamRef: 3.9, bands })) * by('KELT-7b').ppm };
const f2 = figure(chart({
  title: 'Same atmosphere in scale heights, different size in ppm', xLabel: 'Wavelength (µm)', yLabel: 'Depth above 3.9 µm (ppm)',
  series: [{ name: 'WASP-17b', x: lam, y: rel(by('WASP-17b')) }, { name: 'KELT-7b', x: lam, y: rel(by('KELT-7b')), dash: '5 4' }],
  xDomain: [2.87, 5.14], yDomain: [-100, 1300], vlines: [{ x: 4.33, text: 'CO₂' }, { x: 4.05, text: 'SO₂', left: true }],
  desc: `With identical band heights in scale heights, the CO2 peak is ${R.co2peak.w17.toFixed(0)} ppm on WASP-17b and ${R.co2peak.k7.toFixed(0)} ppm on KELT-7b.`,
}), 'Figure 2. An illustrative spectrum from the tool\'s band model: water at 2.9 µm, SO₂, CO₂ and CO with the same heights in scale heights on both planets (our choice of heights, not the paper\'s retrieved spectra). Only the conversion to ppm differs. This is why the sample is compared in units of scale height.');

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'feature', f1); md = inject(md, 'spectrum', f2);
fs.writeFileSync(ART, md);
console.log(JSON.stringify(R, (k, v) => (typeof v === 'number' ? +v.toPrecision(4) : v)));
