// Figures and numbers for src/blog/discoveries/fornax-a-red-giant-distance-19-95-mpc-early-type-supernova-ladder-gives-h0-75.md,
// made with the maths of the Cosmology calculator (src/lib/sci/cosmo.ts: cosmology, redshiftFrom), the Magnitude converter
// (src/lib/sci/photometry.ts: toJy, fromJy), the Uncertainty calculator (src/lib/sci/uncertainty.ts: propagate) and the
// Redshift calculator (src/lib/sci/redshift.ts: velocity). Run:
//   node scripts/blog-figures/fornax-a-red-giant-distance-19-95-mpc-early-type-supernova-ladder-gives-h0-75.mjs
import fs from 'node:fs';
import { cosmology, redshiftFrom } from '../../src/lib/sci/cosmo.ts';
import { BANDS, toJy, fromJy } from '../../src/lib/sci/photometry.ts';
import { propagate } from '../../src/lib/sci/uncertainty.ts';
import { velocity } from '../../src/lib/sci/redshift.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/fornax-a-red-giant-distance-19-95-mpc-early-type-supernova-ladder-gives-h0-75.md', import.meta.url);

// From the paper: Newman et al. (2026), ApJ 1006, 178, doi:10.3847/1538-4357/ae8090 (CC BY 4.0), Table 4 and Sec. 5.
// TRGB: NGC 1316 F814W 27.45, NGC 1380 F090W 27.00, NGC 1404 F814W 27.18, NGC 4457 F814W 27.07;
// M_TRGB F814W -4.049, F090W -4.32; mu 31.50, 31.32, 31.23, 31.12; D 19.95, 18.37, 17.62, 16.75 Mpc; NGC 4636 mu 31.12, D 16.8.
// Fiducial M_B = -19.152 +- 0.059, -5 a_B = -3.536 +- 0.027 (so 5 a_B = 3.536), -5 a_B = M_B - 5 log H0 + 25.
// H0 = 75.3 +- 1.7 (stat) +- 2.4 (sys); with SN 1994D 74.4 +- 1.6 +- 2.4; Planck 67.4 +- 0.5; tensions 2.7 and 2.4 sigma.
// Hubble flow: 124 ZTF SNe Ia, 0.023 < z < 0.06, rms 0.106 mag; calibrator scatter 0.096 mag (5 SNe).
const GAL = [
  ['NGC 1316 (Fornax A)', 27.45, -4.049, 31.50, 19.95],
  ['NGC 1380', 27.00, -4.32, 31.32, 18.37],
  ['NGC 1404', 27.18, -4.049, 31.23, 17.62],
  ['NGC 4457', 27.07, -4.049, 31.12, 16.75],
  ['NGC 4636 (literature)', null, null, 31.12, 16.8],
];
const MB = -19.152, uMB = 0.059, A5 = 3.536, uA5 = 0.027;
const LCDM = (H0) => ({ H0, Om: 0.3, OL: 0.7, Or: 0 }); // our assumption for the Hubble-flow sums: flat, Om = 0.3
const R = {};

// 1. Distance modulus and distance: mu = m - M, then the Cosmology calculator started from the luminosity distance.
R.gal = GAL.map(([n, m, M, mu, D]) => {
  const z = redshiftFrom(LCDM(75.3), 'dl', D);
  return { n, muFromTip: m != null ? m - M : null, muPaper: mu, muFromD: cosmology(LCDM(75.3), z).distMod, Mly: D * 3.261564, zHubble: z };
});
// 2. H0 from the intercept: 5 log H0 = M_B + 25 + 5 a_B, with GUM propagation of the two quoted errors.
const h = propagate((v) => 10 ** ((v[0] + 25 + v[1]) / 5), [
  { name: 'M_B', value: MB, spread: uMB, dist: 'normal' }, { name: '5a_B', value: A5, spread: uA5, dist: 'normal' }]);
R.H0 = h.y; R.uH0 = h.uc; R.shares = h.rows.map((r) => [r.name, r.share]);
R.tension = (75.3 - 67.4) / Math.hypot(2.9, 0.5); R.tension94D = (74.4 - 67.4) / Math.hypot(Math.hypot(1.6, 2.4), 0.5);
R.calibOnly = 75.3 * Math.log(10) / 5 * (0.096 / Math.sqrt(5)); R.flowOnly = 75.3 * Math.log(10) / 5 * (0.106 / Math.sqrt(124));
// 3. The Hubble-flow window and the gap between H0 = 75.3 and 67.4.
R.window = [0.023, 0.06].map((z) => ({ z, cz: velocity(z, 'optical'), dl753: cosmology(LCDM(75.3), z).dl, mu753: cosmology(LCDM(75.3), z).distMod, mu674: cosmology(LCDM(67.4), z).distMod }));
R.dmuGap = R.window[0].mu674 - R.window[0].mu753;
// 4. How bright SN 2006dd was at peak in Fornax A, and an SN Ia at z = 0.06: the Magnitude converter's B band (Vega 4063 Jy).
const B = BANDS.find((b) => b.id === 'B');
R.mPeak1316 = MB + 31.50; R.Jy1316 = toJy(R.mPeak1316, 'vega', B.lam, B.vegaJy); R.ab1316 = fromJy(R.Jy1316, B.lam, B.vegaJy).ab;
R.mPeak006 = MB + R.window[1].mu753; R.Jy006 = toJy(R.mPeak006, 'vega', B.lam, B.vegaJy); R.ratio = R.Jy1316 / R.Jy006;

// Figure 1: Hubble diagram for the two H0 values over the paper's Hubble-flow window.
const zs = [], m1 = [], m2 = [];
for (let z = 0.01; z <= 0.0701; z += 0.002) { zs.push(+z.toFixed(3)); m1.push(cosmology(LCDM(75.3), z).distMod); m2.push(cosmology(LCDM(67.4), z).distMod); }
const f1 = figure(chart({
  title: 'Distance modulus against redshift for two values of H0', xLabel: 'Redshift z', yLabel: 'Distance modulus μ (mag)',
  series: [
    { name: 'H0 = 75.3 (this paper)', colour: 'var(--c-blog)', x: zs, y: m1 },
    { name: 'H0 = 67.4 (Planck)', colour: 'var(--c-tools)', x: zs, y: m2, dash: '5 4' },
  ],
  bands: [{ x0: 0.023, x1: 0.06, text: 'the 124 ZTF supernovae' }],
  xDomain: [0.01, 0.07], yDomain: [33, 38],
  desc: `At z = 0.023 the two lines are ${R.dmuGap.toFixed(3)} mag apart; the paper's Hubble-flow scatter is 0.106 mag per supernova.`,
}), `Figure 1. The Cosmology calculator's distance modulus for a flat universe with Ωm = 0.3 (our assumption), with H0 = 75.3 and 67.4 km/s/Mpc. The shaded band is the paper's Hubble-flow window, 0.023 < z < 0.06. The two lines stay ${R.dmuGap.toFixed(2)} mag apart, about twice the scatter of a single supernova (0.106 mag), and 124 supernovae beat that scatter down to about ${(0.106 / Math.sqrt(124)).toFixed(3)} mag.`);

// Figure 2: H0 implied by the calibrated supernova brightness M_B.
const Ms = [], Hs = [];
for (let M = -19.45; M <= -18.95001; M += 0.01) { Ms.push(+M.toFixed(2)); Hs.push(10 ** ((M + 25 + A5) / 5)); }
const f2 = figure(chart({
  title: 'H0 against the calibrated supernova peak brightness', xLabel: 'Peak absolute magnitude M_B (mag)', yLabel: 'H0 (km/s/Mpc)',
  series: [
    { name: 'H0 = 10^((M_B + 25 + 5a_B)/5)', colour: 'var(--c-blog)', x: Ms, y: Hs },
    { name: 'This paper', kind: 'dots', size: 5, colour: 'var(--ink)', x: [MB], y: [R.H0] },
  ],
  bands: [{ x0: MB - uMB, x1: MB + uMB, text: '±0.059' }],
  hlines: [{ y: 67.4, text: 'Planck 67.4' }],
  xDomain: [-19.45, -18.95], yDomain: [60, 85],
  desc: `M_B = -19.152 gives H0 = ${R.H0.toFixed(2)}; Planck's 67.4 needs M_B = ${(5 * Math.log10(67.4) - 25 - A5).toFixed(3)}.`,
}), `Figure 2. With the Hubble-flow intercept fixed at 5a_B = 3.536 mag, H0 follows from the calibrators' M_B alone. The paper's M_B = −19.152 ± 0.059 gives ${R.H0.toFixed(1)} ± ${R.uH0.toFixed(1)} km/s/Mpc (Uncertainty calculator, these two errors only). Planck's 67.4 would need supernovae ${(MB - (5 * Math.log10(67.4) - 25 - A5)).toFixed(2)} mag brighter than measured, that is M_B = ${(5 * Math.log10(67.4) - 25 - A5).toFixed(3)}.`);

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'hubble', f1); md = inject(md, 'h0', f2);
fs.writeFileSync(ART, md);
R.MBplanck = 5 * Math.log10(67.4) - 25 - A5;
console.log(JSON.stringify(R, (k, v) => (typeof v === 'number' ? +v.toPrecision(5) : v)));
