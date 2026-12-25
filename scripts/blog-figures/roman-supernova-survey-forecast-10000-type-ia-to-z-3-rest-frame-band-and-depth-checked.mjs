// Figures and numbers for src/blog/discoveries/roman-supernova-survey-forecast-10000-type-ia-to-z-3-rest-frame-band-and-depth-checked.md,
// made with the maths of the Redshift calculator (src/lib/sci/redshift.ts: zFromLambda), the Cosmology calculator
// (src/lib/sci/cosmo.ts: cosmology) and the Magnitude converter (src/lib/sci/photometry.ts: BANDS, toJy, fromJy). Run:
//   node scripts/blog-figures/roman-supernova-survey-forecast-10000-type-ia-to-z-3-rest-frame-band-and-depth-checked.mjs
import fs from 'node:fs';
import { zFromLambda } from '../../src/lib/sci/redshift.ts';
import { cosmology } from '../../src/lib/sci/cosmo.ts';
import { BANDS, toJy, fromJy } from '../../src/lib/sci/photometry.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/roman-supernova-survey-forecast-10000-type-ia-to-z-3-rest-frame-band-and-depth-checked.md', import.meta.url);

// From the paper: Kessler et al. (2025), ApJ 993, 116, doi:10.3847/1538-4357/ae07c9 (CC BY 4.0); arXiv 2506.04402v2.
// Table 1: WIDE 18.27 deg2, z_target 0.9, filters RZJ / RYH; DEEP 6.47 deg2, z_target 1.7, filters ZYH / ZJF; 5-day cadence.
// Sec. III.2: computed areas 18.61 and 6.58 deg2; WFI field of view 0.281 deg2. Sec. II: 122.5 days WFI + 35.3 days prism = 157.8.
// Table 2 (5 sigma depth, AB): WIDE R 26.55, Z 26.22, Y 26.24, J 26.54, H 26.85; DEEP Z 26.84, Y 26.86, J 26.86, H 26.95, F 27.08.
// Target S/N 14.5 (WIDE, bands redder than R) and 12.2 (DEEP, redder than Z). Table 4: Roman 9945, LSST WFD 803, DDF 3677 SNe Ia
// pass cuts; simulation to z = 2.95. Fiducial flat LCDM, Om = 0.315, H0 = 70. FoM 356 / 470 / 492 (z-binned / rebinned /
// unbinned), 403 without LSST-DDF, requirement 326.
// Not from the paper: Roman filter centres from the filter names (R062 = 0.62 um ... F184 = 1.84 um); the SN Ia peak
// M_B = -19.152 (Vega) from Newman et al. (2026, ApJ 1006, 178); the matched-band K-correction -2.5 log10(1 + z)
// (Hogg et al. 2002, astro-ph/0210394), all our assumptions for a rough peak-brightness check.
const COS = { H0: 70, Om: 0.315, OL: 0.685, Or: 0 };
const FILT = { R: 0.62, Z: 0.87, Y: 1.06, J: 1.29, H: 1.58, F: 1.84 };
const B = BANDS.find((b) => b.id === 'B'), V = BANDS.find((b) => b.id === 'V');
const R = {};

// 1. Where rest-frame B and V land at each tier's target redshift, and which filter name is nearest.
const nearest = (um) => Object.entries(FILT).sort((a, b) => Math.abs(a[1] - um) - Math.abs(b[1] - um))[0][0];
R.bands = [0.9, 1.7].map((z) => {
  const bObs = B.lam * (1 + z), vObs = V.lam * (1 + z);
  return { z, Bobs: bObs, Vobs: vObs, nearB: nearest(bObs), nearV: nearest(vObs), zBack: zFromLambda(bObs * 1000, B.lam * 1000) };
});
// 2. Survey footprint in WFI fields, the area check and the sample totals.
R.fieldsWide = 18.61 / 0.281; R.fieldsDeep = 6.58 / 0.281; R.areaRatio = [18.61 / 18.27, 6.58 / 6.47];
R.days = 122.5 + 35.3; R.total = 9945 + 803 + 3677;
// 3. Rough peak brightness of a Type Ia supernova: M_B (Vega) -> AB with the Magnitude converter, then
// m_AB = M_B,AB + mu(z) - 2.5 log10(1 + z).
R.MBab = fromJy(toJy(-19.152, 'vega', B.lam, B.vegaJy), B.lam, null).ab;
const mPeak = (z) => R.MBab + cosmology(COS, z).distMod - 2.5 * Math.log10(1 + z);
R.peak = [0.5, 0.9, 1.7, 2.5, 2.95].map((z) => ({ z, dl: cosmology(COS, z).dl, mu: cosmology(COS, z).distMod, m: mPeak(z), lookback: cosmology(COS, z).lookback }));
const sn = (m, depth) => 5 * 10 ** (0.4 * (depth - m));
R.snWideZ = sn(mPeak(0.9), 26.22); R.snDeepJ = sn(mPeak(1.7), 26.86);
R.sn295H = sn(mPeak(2.95), 26.95); R.sn295F = sn(mPeak(2.95), 27.08);
// Redshift where a peak SN Ia reaches the WIDE Z and DEEP H 5-sigma depths (bisection on mPeak).
const reach = (depth) => { let lo = 0.1, hi = 6; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (mPeak(m) < depth) lo = m; else hi = m; } return (lo + hi) / 2; };
R.reachWideZ = reach(26.22); R.reachDeepH = reach(26.95);
R.dimWide = mPeak(0.9) - mPeak(0.5);

// Figure 1: where rest-frame B and V are observed, against Roman's filter names.
const zs = [];
for (let z = 0; z <= 3.0001; z += 0.05) zs.push(+z.toFixed(2));
const f1 = figure(chart({
  title: 'Where a supernova’s rest-frame B and V light lands', xLabel: 'Redshift z', yLabel: 'Observed wavelength (µm)',
  series: [
    { name: 'rest B (0.438 µm)', colour: 'var(--c-blog)', x: zs, y: zs.map((z) => B.lam * (1 + z)) },
    { name: 'rest V (0.545 µm)', colour: 'var(--c-tools)', x: zs, y: zs.map((z) => V.lam * (1 + z)), dash: '5 4' },
  ],
  hlines: Object.entries(FILT).map(([k, v]) => ({ y: v, text: k })),
  vlines: [{ x: 0.9, text: 'WIDE' }, { x: 1.7, text: 'DEEP' }],
  xDomain: [0, 3], yDomain: [0.4, 2.0],
  desc: `At z = 0.9 rest B is seen at ${R.bands[0].Bobs.toFixed(3)} µm, at z = 1.7 at ${R.bands[1].Bobs.toFixed(3)} µm.`,
}), `Figure 1. The Redshift calculator's stretch, observed wavelength = rest wavelength × (1 + z), for the B and V bands. Horizontal lines are Roman's filters at the centres their names give (R062 to F184). At the WIDE tier's target z = 0.9 rest B lands at ${R.bands[0].Bobs.toFixed(2)} µm, nearest Z, and rest V at ${R.bands[0].Vobs.toFixed(2)} µm, nearest Y; at the DEEP tier's z = 1.7 they land at ${R.bands[1].Bobs.toFixed(2)} and ${R.bands[1].Vobs.toFixed(2)} µm, nearest Y/J and H. The tiers' filter sets (RZJ/RYH and ZYH/ZJF) cover both.`);

// Figure 2: rough peak magnitude of a Type Ia supernova against the 5-sigma depths.
const zz = [], mm = [];
for (let z = 0.3; z <= 3.0001; z += 0.05) { zz.push(+z.toFixed(2)); mm.push(mPeak(z)); }
const f2 = figure(chart({
  title: 'Rough peak brightness of a Type Ia supernova against Roman’s depths', xLabel: 'Redshift z', yLabel: 'Peak AB magnitude',
  series: [{ name: 'Peak (M_B = −19.15, matched-band K)', colour: 'var(--c-blog)', x: zz, y: mm }],
  hlines: [{ y: 26.22, text: 'WIDE Z, 5σ 26.22' }, { y: 26.95, text: 'DEEP H, 5σ 26.95' }],
  vlines: [{ x: 2.95, text: 'z = 2.95' }],
  xDomain: [0.3, 3], yDomain: [21, 28], yReverse: true,
  desc: `Peak about ${mPeak(0.9).toFixed(2)} at z = 0.9 and ${mPeak(1.7).toFixed(2)} at z = 1.7.`,
}), `Figure 2. Our rough peak magnitude: the Magnitude converter turns M_B = −19.152 (Vega) into ${R.MBab.toFixed(2)} AB, the Cosmology calculator adds the distance modulus (flat, Ωm = 0.315, H0 = 70, the paper's fiducial), and a matched-band K-correction of −2.5 log(1 + z) is applied. Dashed lines are two of the paper's 5σ depths. A peak supernova stays brighter than the WIDE Z depth to z ≈ ${R.reachWideZ.toFixed(1)} and than the DEEP H depth to z ≈ ${R.reachDeepH.toFixed(1)}, so peak brightness alone does not stop the simulated sample at z = 2.95: the S/N targets have to hold before and after peak too, when the supernova is fainter, and the paper also models host-galaxy light, which we leave out.`);

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'bands', f1); md = inject(md, 'depth', f2);
fs.writeFileSync(ART, md);
console.log(JSON.stringify(R, (k, v) => (typeof v === 'number' ? +v.toPrecision(5) : v)));
