// Figures for src/blog/discoveries/lap1-jwst-metal-poor-star-complex-z-6-64-magnitude-check.md, made with the maths of the
// Cosmology calculator (src/lib/sci/cosmo.ts), the Redshift calculator (src/lib/sci/redshift.ts) and the
// Magnitude and flux converter (src/lib/sci/photometry.ts).
// Run: node scripts/blog-figures/lap1-jwst-metal-poor-star-complex-z-6-64-magnitude-check.mjs
import fs from 'node:fs';
import { cosmology, omegaR, presets } from '../../src/lib/sci/cosmo.ts';
import { LINES } from '../../src/lib/sci/redshift.ts';
import { toJy } from '../../src/lib/sci/photometry.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/lap1-jwst-metal-poor-star-complex-z-6-64-magnitude-check.md', import.meta.url);

// From the paper (Vanzella et al. 2023, A&A 678, A173, doi:10.1051/0004-6361/202346981, CC BY 4.0):
// z = 6.639 ± 0.004; magnification mu >~ 100 (total 120 ± 9); stacked-image depth m ≃ 30.4 (2 sigma);
// intrinsic m_UV > 35.6 and M_UV > -11.2; 12 + log(O/H) <~ 6.3; stellar mass <~ 1e4 solar masses.
const Z = 6.639, MU = 120, DEPTH = 30.4, M_INT = 35.6, OH = 6.3, OH_SUN = 8.69; // solar O/H: Asplund et al. 2009
const cos = (p, rad = true) => { const Or = rad ? omegaR(p.H0) : 0; return { H0: p.H0, Om: p.Om, Or, OL: 1 - p.Om - Or }; };
const absMag = (m, r) => m - r.distMod + 2.5 * Math.log10(1 + Z); // flat f_nu spectrum: K-correction is -2.5 log(1+z)

const runs = {};
for (const [k, p] of Object.entries(presets)) {
  const r = cosmology(cos(p), Z);
  runs[k] = { distMod: +r.distMod.toFixed(3), M_UV: +absMag(M_INT, r).toFixed(2), ageZ_Myr: Math.round(r.ageZ * 1000), lookback_Gyr: +r.lookback.toFixed(2), age0_Gyr: +r.age0.toFixed(2), frac_pct: +(100 * r.ageZ / r.age0).toFixed(2) };
}
const round = cosmology(cos(presets.round), Z);
const out = {
  runs,
  kTerm: +(2.5 * Math.log10(1 + Z)).toFixed(3),
  M_noK: +(M_INT - round.distMod).toFixed(2),
  intrinsicFromDepth: +(DEPTH + 2.5 * Math.log10(MU)).toFixed(2),
  intrinsicMu100: +(DEPTH + 2.5 * Math.log10(100)).toFixed(2),
  depth_nJy: +(toJy(DEPTH, 'ab', 1.5, null) * 1e9).toFixed(1),
  intrinsic_nJy: +(toJy(M_INT, 'ab', 1.5, null) * 1e9).toFixed(3),
  lines_um: Object.fromEntries(LINES.filter((l) => ['lya', 'hb', 'oiii', 'ha'].includes(l.id)).map((l) => [l.name, +(l.nm * (1 + Z) / 1000).toFixed(3)])),
  haShift_um_dz: +(0.656281 * 0.004).toFixed(4),
  ZoverZsun_pct: +(100 * 10 ** (OH - OH_SUN)).toFixed(2), oneIn: Math.round(1 / 10 ** (OH - OH_SUN)),
  age6625_round: Math.round(cosmology(cos(presets.round), 6.625).ageZ * 1000), age6625_p18: Math.round(cosmology(cos(presets.planck18), 6.625).ageZ * 1000),
};
console.log(JSON.stringify(out, null, 1));

// Figure 1: the intrinsic UV limit against the lensing magnification the paper's depth implies.
const mus = Array.from({ length: 121 }, (_, i) => 10 ** (i / 120 * Math.log10(300)));
const fig1 = chart({
  title: 'How faint LAP1 must be, for each magnification', xLabel: 'Lensing magnification μ', yLabel: 'Absolute UV magnitude limit',
  series: [{ name: 'Undetected at m = 30.4, H0 = 70, Ωm = 0.3', kind: 'line', x: mus, y: mus.map((m) => absMag(DEPTH + 2.5 * Math.log10(m), round)) }],
  xDomain: [1, 300], yDomain: [-17, -10], yTicks: [-17, -16, -15, -14, -13, -12, -11, -10],
  vlines: [{ x: MU, text: 'μ = 120' }], hlines: [{ y: absMag(M_INT, round), text: `M = ${absMag(M_INT, round).toFixed(2)}` }],
  desc: 'Absolute UV magnitude limit against lensing magnification from 1 to 300. Without lensing an object undetected at magnitude 30.4 at redshift 6.64 could be as bright as about minus 16.4; at magnification 120 the limit is about minus 11.25.',
  height: 280,
});

// Figure 2: where each rest-frame line lands at z = 6.639, against the 5.3 µm red end of JWST's NIRSpec.
const ls = LINES.filter((l) => ['lya', 'hb', 'oiii', 'ha'].includes(l.id));
const rest = Array.from({ length: 61 }, (_, i) => 0.1 + i * 0.01);
const fig2 = chart({
  title: 'Where LAP1\'s lines land at z = 6.639', xLabel: 'Rest wavelength (µm)', yLabel: 'Observed wavelength (µm)',
  series: [
    { name: 'λ observed = (1 + z) λ rest', kind: 'line', x: rest, y: rest.map((l) => l * (1 + Z)) },
    { name: 'Lyα, Hβ, [O III], Hα', kind: 'dots', x: ls.map((l) => l.nm / 1000), y: ls.map((l) => l.nm * (1 + Z) / 1000) },
  ],
  xDomain: [0.1, 0.7], yDomain: [0, 6], yTicks: [0, 1, 2, 3, 4, 5, 6],
  hlines: [{ y: 5.3, text: 'NIRSpec red end, 5.3 µm' }],
  desc: 'Observed against rest wavelength at redshift 6.639. Lyman alpha lands at 0.93 micrometres, H beta at 3.71, [O III] 5007 at 3.82 and H alpha at 5.01, just inside the 5.3 micrometre red end of JWST NIRSpec.',
  height: 280,
});

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'limit', figure(fig1, 'Figure 1. From the Cosmology calculator\'s distance modulus: an object too faint to see at magnitude 30.4, magnified 120 times, must be fainter than absolute UV magnitude −11.25, the paper\'s −11.2. Without the lens the same image would only rule out objects brighter than about −16.4.'));
  md = inject(md, 'lines', figure(fig2, 'Figure 2. From the Redshift calculator\'s rest wavelengths: at z = 6.639 Hα arrives at 5.01 µm, which only JWST\'s near-infrared spectrograph can reach, while the oxygen line that measures metals lands at 3.82 µm.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
