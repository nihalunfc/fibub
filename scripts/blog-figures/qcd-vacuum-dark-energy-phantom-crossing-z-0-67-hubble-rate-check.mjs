// Figures for src/blog/discoveries/qcd-vacuum-dark-energy-phantom-crossing-z-0-67-hubble-rate-check.md,
// made with the Graphing calculator's maths (src/lib/sci/grapher.ts: readCurve and keyPoints, the same code the
// tool page runs), Simpson's rule from the Numerical methods teacher (src/lib/sci/numerics.ts) and the
// Cosmology calculator (src/lib/sci/cosmo.ts) for the standard ΛCDM comparison.
// Run: node scripts/blog-figures/qcd-vacuum-dark-energy-phantom-crossing-z-0-67-hubble-rate-check.mjs
import { readCurve, keyPoints } from '../../src/lib/sci/grapher.ts';
import { simpson } from '../../src/lib/sci/numerics.ts';
import { cosmology, omegaR, C_KMS } from '../../src/lib/sci/cosmo.ts';
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/qcd-vacuum-dark-energy-phantom-crossing-z-0-67-hubble-rate-check.md', import.meta.url);
// From the paper (Lee, van de Bruck, Di Valentino, Van Waerbeke & Zhitnitsky 2026, ApJ 1012, 172,
// doi:10.3847/1538-4357/aeb9cc, CC BY 4.0; numbers read in the arXiv version 2606.20036):
// Eq. 17 H(z) = H̄β/2 + sqrt((H̄β/2)² + (8πG/3)ρ_t), Eq. 19 ρ_DE = 3H̄Hβ/(8πG), Eq. 22 β(z) = A_q/(1 + exp((z − z_q)/Δz_q))
// with β(−1) = 1. Table 2, CMB-SPA + Pantheon+ + DESI: QCD-DE H0 67.74, Ωm 0.3109, z_q 0.66, Δz_q 0.83, H̄ 59.1 (+3.8/−4.4);
// ΛCDM H0 68.15, Ωm 0.3046, H̄ 56.83. Same with DES-Dovekie supernovae: QCD-DE z_q 0.68, Δz_q 0.82, H0 67.74, Ωm 0.3109.
// Phantom crossing "z ~ 0.67" (text). Our assumption: radiation from the CMB temperature (omegaR), flat universe.
const model = (H0, Om, zq, dz) => {
  const Or = omegaR(H0), A = 1 + Math.exp(-(1 + zq) / dz);
  const beta = (z) => A / (1 + Math.exp((z - zq) / dz));
  const hb = (1 - Om - Or) / beta(0); // H̄/H0 from H(0) = H0 (flat)
  const E = (z) => { const b = (hb * beta(z)) / 2, x = 1 + z; return b + Math.sqrt(b * b + Om * x ** 3 + Or * x ** 4); };
  const rho = (z) => hb * beta(z) * E(z); // ρ_DE / today's critical density
  const w = (z) => { const h = 1e-5; return -1 + ((1 + z) / 3) * (Math.log(rho(z + h)) - Math.log(rho(z - h))) / (2 * h); };
  return { H0, Om, Or, A, beta, hb, E, rho, w };
};
const PP = model(67.74, 0.3109, 0.66, 0.83), DD = model(67.74, 0.3109, 0.68, 0.82);
const r4 = (v) => +v.toFixed(4);
// What a reader types into the Graphing calculator (numbers rounded as they appear in the article).
const B = `(${PP.A.toFixed(5)}/(1 + e^((x - 0.66)/0.83)))`, hb = PP.hb.toFixed(4), hh = (PP.hb / 2).toFixed(4);
const typed = `y = ${hb}*${B}*(${hh}*${B} + sqrt((${hh}*${B})^2 + 0.3109(1 + x)^3))`;
const fTyped = readCurve(typed).make({}).f, kp = keyPoints(fTyped, 0, 3);
const peak = kp.find((p) => p.what === 'max'), y0 = kp.find((p) => p.what === 'y-intercept');
const peakDD = keyPoints(DD.rho, 0, 3).find((p) => p.what === 'max');
// ΛCDM's H̄ is the far-future (de Sitter) rate H0·sqrt(ΩΛ): typed as y = 68.15 sqrt(0.3046(1+x)^3 + 0.6954), read at x = −1.
const lcdmTyped = readCurve('y = 68.15sqrt(0.3046(1 + x)^3 + 0.6954)').make({}).f(-1);
const L = { H0: 68.15, Om: 0.3046, Or: omegaR(68.15) }; L.OL = 1 - L.Om - L.Or;
const lcdmRhoNow = L.OL;
// Ages and distances in the QCD-DE model by Simpson's rule (a = u² as in the Cosmology calculator).
const HG = 977.7922216807891; // Gyr × km/s/Mpc
const ageQ = (HG / PP.H0) * simpson((u) => (u === 0 ? 0 : (2 * u) / (u * u * PP.E(1 / (u * u) - 1))), 0, 1, 4000);
const dmQ = (z) => (C_KMS / PP.H0) * simpson((zz) => 1 / PP.E(zz), 0, z, 2000);
const lc = (z) => cosmology({ H0: L.H0, Om: L.Om, OL: L.OL, Or: L.Or }, z);
const res = {
  A: PP.A.toFixed(5), beta0: PP.beta(0).toFixed(4), Hbar: (PP.hb * PP.H0).toFixed(2), HbarDD: (DD.hb * DD.H0).toFixed(2), hb, typedLen: typed.length,
  typed, rho0: y0.y.toFixed(4), peakZ: peak.x.toFixed(3), peakRho: peak.y.toFixed(4), peakZDD: peakDD.x.toFixed(3),
  wNow: PP.w(0).toFixed(3), wAt: Object.fromEntries([0.3, 0.5, 1, 1.5, 2].map((z) => [z, PP.w(z).toFixed(3)])),
  lcdmHbar: lcdmTyped.toFixed(2), lcdmHbarR: (L.H0 * Math.sqrt(L.OL)).toFixed(2),
  rhoRiseZ0toPeak: ((peak.y / y0.y - 1) * 100).toFixed(1),
  ageQ: ageQ.toFixed(3), ageL: lc(0).age0.toFixed(3),
  dm: Object.fromEntries([0.5, 1, 2].map((z) => [z, { q: dmQ(z).toFixed(0), l: lc(z).dm.toFixed(0), pct: ((dmQ(z) / lc(z).dm - 1) * 100).toFixed(2) }])),
  Hz: Object.fromEntries([0.5, 1, 2].map((z) => [z, { q: (PP.H0 * PP.E(z)).toFixed(2), l: lc(z).Hz.toFixed(2) }])),
  lookbackPeak: lc(+peak.x.toFixed(2)).lookback.toFixed(2),
  future: { q: (PP.hb * PP.H0).toFixed(2), l: (L.H0 * Math.sqrt(L.OL)).toFixed(2) },
};
console.log(JSON.stringify(res, null, 1));

const zs = Array.from({ length: 301 }, (_, k) => k / 100);
const fig1 = chart({
  title: 'Dark-energy density: QCD vacuum model against a constant',
  xLabel: 'Redshift z (0 = today)', yLabel: 'Share of today\'s critical density',
  series: [
    { name: 'QCD vacuum model (best fit)', kind: 'line', x: zs, y: zs.map((z) => PP.rho(z)) },
    { name: 'ΛCDM constant (best fit)', kind: 'line', x: zs, y: zs.map(() => lcdmRhoNow), colour: 'var(--c-tools)', dash: '6 4' },
  ],
  xDomain: [0, 3], yDomain: [0.2, 0.8], xTicks: [0, 0.5, 1, 1.5, 2, 2.5, 3], yTicks: [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8],
  vlines: [{ x: peak.x, text: `peak z = ${peak.x.toFixed(2)}` }],
  desc: `The model's dark energy density rises from ${y0.y.toFixed(3)} today to a peak of ${peak.y.toFixed(3)} at z = ${peak.x.toFixed(2)}, then falls away at higher redshift; the ΛCDM constant stays at ${lcdmRhoNow.toFixed(3)}.`,
  height: 280,
});
const fig2 = chart({
  title: 'Effective equation of state w(z) of the QCD vacuum model',
  xLabel: 'Redshift z', yLabel: 'w',
  series: [
    { name: 'Pantheon+ fit', kind: 'line', x: zs, y: zs.map((z) => PP.w(z)) },
    { name: 'DES-Dovekie fit', kind: 'line', x: zs, y: zs.map((z) => DD.w(z)), colour: 'var(--c-tools)', dash: '5 3' },
  ],
  xDomain: [0, 3], yDomain: [-2.2, -0.8], xTicks: [0, 0.5, 1, 1.5, 2, 2.5, 3], yTicks: [-2.2, -2, -1.8, -1.6, -1.4, -1.2, -1, -0.8],
  hlines: [{ y: -1, text: 'w = −1 (cosmological constant)' }],
  desc: `w is about ${PP.w(0).toFixed(2)} today, crosses −1 at z = ${peak.x.toFixed(2)} and is below −1 (phantom-like) at higher redshift, about ${PP.w(2).toFixed(2)} at z = 2.`,
  height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'density', figure(fig1, `Figure 1. Dark energy density in units of today's critical density, from the paper's Eqs. 17, 19 and 22 with its CMB + Pantheon+ + DESI best fit (H0 = 67.74, Ωm = 0.3109, z_q = 0.66, Δz_q = 0.83) and H̄ fixed by flatness, evaluated with fibub's Graphing calculator maths. The dashed line is the ΛCDM best fit from the same data (ΩΛ = ${lcdmRhoNow.toFixed(4)}). The peak is where the effective equation of state crosses −1.`));
md = inject(md, 'eos', figure(fig2, `Figure 2. Effective equation of state w = −1 + (1 + z)/3 · d ln ρ_DE/dz worked out from the same curves, for the paper's two supernova choices. Below the dashed line the density grows with time, which an ordinary scalar field cannot do; here it happens with no new field.`));
fs.writeFileSync(ART, md);
