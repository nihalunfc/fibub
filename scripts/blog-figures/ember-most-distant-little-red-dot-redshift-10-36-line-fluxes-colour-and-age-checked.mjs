// Figures for src/blog/discoveries/ember-most-distant-little-red-dot-redshift-10-36-line-fluxes-colour-and-age-checked.md,
// made with the maths of the Magnitude and flux converter (src/lib/sci/photometry.ts) and the Cosmology calculator (src/lib/sci/cosmo.ts).
// Run: node scripts/blog-figures/ember-most-distant-little-red-dot-redshift-10-36-line-fluxes-colour-and-age-checked.mjs
import fs from 'node:fs';
import { cosmology } from '../../src/lib/sci/cosmo.ts';
import { toJy, fromJy } from '../../src/lib/sci/photometry.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/ember-most-distant-little-red-dot-redshift-10-36-line-fluxes-colour-and-age-checked.md', import.meta.url);
// Tanaka et al. (2026), ApJL 1012 L27: redshift, UV magnitude at rest 1450 Å, slopes and turnover of f_λ ∝ λ^β, colour, cosmology.
const Z = 10.361, MUV = -20.16, B_UV = -2.26, B_OPT = 1.17, B_ERR = [0.70, 0.74], TURN = 0.356, COLOUR = 1.82, C_ERR = 0.1;
const COSMO = { H0: 67.4, Om: 0.315, OL: 0.685, Or: 0 };
// Line flux (1e-20 erg/s/cm²) and rest equivalent width (Å) from the paper; rest wavelengths (µm) are standard values.
const LINES = [['C II', 0.1335, 73.5, 12.4], ['N IV]', 0.1485, 46.9, 10.0], ['C IV', 0.1550, 94.3, 22.2], ['[Ne III] 3869', 0.3869, 14.8, 20.7], ['[Ne III] 3967 + Hε', 0.3968, 14.9, 20.0], ['Hδ', 0.4102, 16.6, 21.6], ['Hγ', 0.4342, 17.8, 21.4], ['[O III] 4363', 0.4364, 26.5, 31.8]];
const F444 = 4.4, F770 = 7.7, W770 = 7.7 / 3.5; // µm: nominal filter centres; width from the MIRI resolving power 3.5

const k = 1 + Z, c = cosmology(COSMO, Z);
const mUV = MUV + c.distMod - 2.5 * Math.log10(k), jyUV = toJy(mUV, 'ab', 0.145 * k, null);
const f0 = fromJy(jyUV, 0.145 * k, null).cgs_lam;
/** Broken power law through the UV point: flux in nJy at an observed wavelength (µm). */
const model = (obs) => { const l = obs / k, f = f0 * (Math.min(l, TURN) / 0.145) ** B_UV * (l > TURN ? (l / TURN) ** B_OPT : 1); return toJy(f, 'cgs_lam', obs, null) * 1e9; };
const cont = LINES.map(([name, l, f, w]) => { const obs = l * k, flam = (f * 1e-20) / (w * k); return { name, obs, flam, nJy: toJy(flam, 'cgs_lam', obs, null) * 1e9, model: model(obs) }; });
const colour = (b) => 2.5 * (b + 2) * Math.log10(F770 / F444);
const boost = 10 ** (0.4 * COLOUR), c2 = cosmology(COSMO, 9.288);
const relErr = (v, up, dn) => (up + dn) / 2 / v;

console.log(JSON.stringify({
  ageMyr: c.ageZ * 1000, lookback: c.lookback, dl: c.dl, distMod: c.distMod, ageMyr_z9288: c2.ageZ * 1000,
  mUV, nJyUV: jyUV * 1e9, lamUV: 0.145 * k, f0, dropFactor: (jyUV * 1e9) / 3.3,
  cont: cont.map((x) => ({ ...x, ratio: x.nJy / x.model })),
  colour: [B_OPT - B_ERR[0], B_OPT, B_OPT + B_ERR[1], -2].map(colour), slopeNeeded: COLOUR / 2.5 / Math.log10(F770 / F444) - 2,
  boost, haObs: 0.65646 * k, hbObs: 0.48627 * k, oiiiObs: 0.50082 * k, lyaObs: 0.121567 * k, turnObs: TURN * k,
  ewFlat: ((boost - 1) * W770 * 1e4) / k, ewNarrow: ((boost - 1) * 1.8e4) / k,
  logRatio: Math.log10(26.5 / 17.8), logErr: Math.hypot(relErr(26.5, 7.0, 7.8), relErr(17.8, 7.4, 7.1)) / Math.LN10,
  hdOverHg: 16.6 / 17.8, hdOverHgErr: (16.6 / 17.8) * Math.hypot(relErr(16.6, 6.2, 6.8), relErr(17.8, 7.4, 7.1)),
  turnSigma: (0.3646 - TURN) / 0.010,
}, (_, v) => (typeof v === 'number' ? +v.toPrecision(5) : v), 1));

const ls = Array.from({ length: 74 }, (_, i) => +(1.4 + i * 0.1).toFixed(2));
const fig1 = chart({
  title: 'EMBER’s brightness, rebuilt from printed numbers', xLabel: 'Observed wavelength (µm)', yLabel: 'Brightness (nJy)',
  series: [
    { name: 'paper’s slopes', x: ls, y: ls.map((l) => +model(l).toFixed(1)) },
    { name: 'line flux ÷ width', kind: 'dots', size: 4, x: cont.map((x) => +x.obs.toFixed(3)), y: cont.map((x) => +x.nJy.toFixed(1)) },
    { name: 'MIRI, from the colour', kind: 'dots', size: 5, x: [F770], y: [+(model(F444) * boost).toFixed(1)], errors: [+(model(F444) * boost * C_ERR * 0.4 * Math.LN10).toFixed(1)] },
  ],
  xDomain: [1, 9], yDomain: [0, 300], vlines: [{ x: +(0.65646 * k).toFixed(3), text: 'Hα falls here', left: true }],
  desc: 'The brightness stays near 40 nanojanskys from 1.5 to 4 micrometres, then climbs to 239 at 7.7. The eight points from line fluxes lie on the curve, and the MIRI point sits slightly below it at 218.', height: 310,
});
const bs = Array.from({ length: 31 }, (_, i) => +(-0.5 + i * 0.1).toFixed(1));
const fig2 = chart({
  title: 'Colour a smooth glow would have', xLabel: 'Optical slope β', yLabel: 'F444W − F770W (magnitudes)',
  series: [{ name: 'smooth glow, no lines', x: bs, y: bs.map((b) => +colour(b).toFixed(4)) }, { name: 'EMBER', kind: 'dots', size: 5, x: [B_OPT], y: [COLOUR], errors: [C_ERR] }],
  xDomain: [-0.5, 2.5], yDomain: [0.5, 3], bands: [{ x0: B_OPT - B_ERR[0], x1: B_OPT + B_ERR[1], text: 'slope from the spectrum' }],
  desc: `A smooth glow with the measured slope of 1.17 would show a colour of ${colour(B_OPT).toFixed(2)} magnitudes. EMBER's measured 1.82 plus or minus 0.1 lies on the line within its error.`, height: 290,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'spectrum', figure(fig1, 'Figure 1. The curve uses only the paper’s redshift, ultraviolet brightness, slopes and turning point. The dots divide each printed line flux by its printed equivalent width. The MIRI point applies the printed colour to the curve’s value at 4.4 µm. No telescope data were processed.'));
  md = inject(md, 'colour', figure(fig2, 'Figure 2. The colour expected from a smooth glow of slope β, using nominal filter centres of 4.4 and 7.7 µm. The shaded band is the paper’s range for the slope.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
