// Figures for src/blog/discoveries/south-pole-telescope-cmb-lensing-map-sigma8-omega-m-0-6046-degeneracy-and-2-percent-error-checked.md,
// made with the linear matter power spectrum and growth of the Matter power spectrum tool (src/lib/sci/matter-power-spectrum.ts),
// omegaR from the Cosmology calculator (src/lib/sci/cosmo.ts) and propagate from the Uncertainty calculator (src/lib/sci/uncertainty.ts).
// Run: node scripts/blog-figures/south-pole-telescope-cmb-lensing-map-sigma8-omega-m-0-6046-degeneracy-and-2-percent-error-checked.mjs
const SLUG = 'south-pole-telescope-cmb-lensing-map-sigma8-omega-m-0-6046-degeneracy-and-2-percent-error-checked';
import fs from 'node:fs';
import { PLANCK_LIKE, buildSpectrum, growth } from '../../src/lib/sci/matter-power-spectrum.ts';
import { omegaR } from '../../src/lib/sci/cosmo.ts';
import { propagate } from '../../src/lib/sci/uncertainty.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL(`../../src/blog/discoveries/${SLUG}.md`, import.meta.url);
// From the paper (Omori et al. 2026, arXiv:2608.31136, CC BY 4.0): sigma8 Om^0.25 = 0.6046 +- 0.0096 alone, 0.6020 +- 0.0084 with ACT and Planck
// lensing; amplitude 2 %; S8 = 0.811 +- 0.011 with DES Y3; 1500 deg2 less about 4 % masked; L = 30 to 3000; signal-dominated to L about 450.
const DH = 2997.92458; // Mpc/h

/** CMB lensing convergence power C_L in the Limber approximation with linear P(k), source at z = 1090 (flat LCDM plus radiation in distances). */
function lensing(c) {
  const S = buildSpectrum({ ...c, z: 0 }), Or = omegaR(c.h * 100), N = 400, du = Math.log(1091) / N;
  const E = (z) => Math.sqrt(c.Om * (1 + z) ** 3 + Or * (1 + z) ** 4 + 1 - c.Om - Or), g = (u) => Math.exp(u) / E(Math.exp(u) - 1);
  const z = [0], chi = [0];
  for (let i = 1; i <= N; i++) { const a = (i - 1) * du; chi.push(chi[i - 1] + (DH * du / 6) * (g(a) + 4 * g(a + du / 2) + g(a + du))); z.push(Math.exp(i * du) - 1); }
  const D0 = growth(c, 0).D, D = z.map((v) => (v < 900 ? growth(c, v, 1000).D : 1 / (1 + v)) / D0), cs = chi[N];
  // per unit ln(1+z)
  const part = (L, i) => { const x = chi[i]; if (!x) return 0; const W = ((1.5 * c.Om) / DH ** 2) * (1 + z[i]) * x * ((cs - x) / cs); return (W / x) ** 2 * S.P((L + 0.5) / x) * D[i] ** 2 * (DH / E(z[i])) * (1 + z[i]); };
  const C = (L) => { let s = 0; for (let i = 0; i <= N; i++) s += (i === 0 || i === N ? 1 : i % 2 ? 4 : 2) * part(L, i); return (s * du) / 3; };
  return { C, part, z, chi, du, S };
}
const P = PLANCK_LIKE, ob = P.Ob * P.h ** 2, om = P.Om * P.h ** 2;
const mk = (o) => { const c = { ...P, ...o }; c.Ob = ob / c.h ** 2; return c; };
const A = lensing(P);
const Bc = mk({ Om: 0.26, h: Math.sqrt(om / 0.26), sigma8: P.sigma8 * (P.Om / 0.26) ** 0.25 }), B = lensing(Bc), B0 = lensing({ ...Bc, sigma8: P.sigma8 });
const Ls = [50, 100, 200, 400, 600, 1000, 2000];
const slope = (f) => { const e = 0.02, a = lensing(f(1 + e)), b = lensing(f(1 - e)); return Ls.map((L) => +(Math.log(a.C(L) / b.C(L)) / Math.log((1 + e) / (1 - e)) / 2).toFixed(3)); };
const median = (L) => { const t = A.C(L); let s = 0; for (let i = 1; i < A.z.length; i++) { s += ((A.part(L, i) + A.part(L, i - 1)) / 2) * A.du; if (s > t / 2) return A.z[i]; } };
// Precision of one overall amplitude: Gaussian mode counting, white noise in the convergence equal to the signal at L = 450.
const fsky = (1500 * 0.96) / 41252.96, noise = A.C(450);
const nodes = Array.from({ length: 41 }, (_, i) => 30 * 100 ** (i / 40)), cv = nodes.map((L) => Math.log(A.C(L)));
const Ci = (L) => { const t = (Math.log(L / 30) / Math.log(100)) * 40, i = Math.min(39, Math.floor(t)); return Math.exp(cv[i] + (cv[i + 1] - cv[i]) * (t - i)); };
const sigA = (hi, n) => { let s = 0; for (let L = 30; L <= hi; L++) s += (L + 0.5) * (Ci(L) / (Ci(L) + n)) ** 2; return 1 / Math.sqrt(fsky * s); };
const inp = (name, value, spread) => ({ name, value, spread, dist: 'normal' });
const Omx = propagate((v) => ((v[0] * Math.sqrt(0.3)) / v[1]) ** 4, [inp('S', 0.811, 0.011), inp('x', 0.602, 0.0084)], 0.6827);
const fnu = (m) => m / 93.14 / om;
console.log(JSON.stringify({
  chiStarMpc: A.chi.at(-1) / P.h, planck: P.sigma8 * P.Om ** 0.25, pull: (P.sigma8 * P.Om ** 0.25 - 0.6046) / 0.0096, amp: (0.6046 / (P.sigma8 * P.Om ** 0.25)) ** 2,
  Ls, halfSlopeFixedOmh2: slope((f) => mk({ Om: P.Om * f, h: P.h / Math.sqrt(f) })), halfSlopeFixedh: slope((f) => mk({ Om: P.Om * f })),
  B: { h: Bc.h, Ob: Bc.Ob, s8: Bc.sigma8 }, ratio: Ls.map((L) => [L, (B.C(L) / A.C(L)).toFixed(3), (B0.C(L) / A.C(L)).toFixed(3)]),
  medianZ: [100, 400, 1000].map((L) => [L, median(L).toFixed(2)]), fsky, sigA450: sigA(450, 0), sigAall: sigA(3000, noise),
  weight: (0.0084 / 0.0096) ** 2, Om: [Omx.y, Omx.uc], S8planck: P.sigma8 * Math.sqrt(P.Om / 0.3), nu: [0.06, 0.072].map((m) => [m, fnu(m), 8 * fnu(m)]),
  tool: [P, { ...P, Om: 0.26, h: 0.742, Ob: 0.0407, sigma8: 0.851 }].map((c) => { const s = buildSpectrum({ ...c, z: 2 }); return { D: s.Dz / s.D0, s8z: s.sigmaR(8), As: s.As, omhh: s.pars.omhh, x: c.sigma8 * c.Om ** 0.25 }; }),
}, null, 1));

const grid = Array.from({ length: 41 }, (_, i) => 30 * 100 ** (i / 40)), lx = grid.map((L) => Math.log10(L)), xT = [1.4771, 2, 2.4771, 3, 3.4771], xF = (v) => String(Math.round(10 ** v));
const fig1 = chart({
  title: 'Two different universes, one lensing signal',
  xLabel: 'Multipole L (smaller patches of sky to the right)', yLabel: 'Lensing power ÷ standard model',
  series: [
    { name: 'Ωm 0.26, σ8 0.851 (same σ8Ωm^0.25)', x: lx, y: grid.map((L) => B.C(L) / A.C(L)), colour: 'var(--ink)' },
    { name: 'Ωm 0.26, σ8 0.811', x: lx, y: grid.map((L) => B0.C(L) / A.C(L)), colour: 'var(--c-tools)', dash: '6 4' },
  ],
  xDomain: [1.4771, 3.52], yDomain: [0.88, 1.06], xTicks: xT, xFmt: xF, yTicks: [0.9, 0.95, 1, 1.05],
  hlines: [{ y: 1.02, text: 'dashed grey: ±2 %' }, { y: 0.98 }],
  desc: 'Ratio of CMB lensing power to the standard model. With matter density 0.26 and sigma8 raised to keep sigma8 times Omega-m to the 0.25 fixed, the ratio stays within 2 percent of 1 from L = 30 to 3000. With sigma8 left at 0.811 it is 8 to 10 percent low.',
  height: 290,
});
const Lz = [100, 400, 1000], cols = ['var(--c-blog)', 'var(--c-tools)', 'var(--ink)'], idx = A.z.map((_, i) => i).filter((i) => i % 3 === 0 && A.z[i] > 0.05 && A.z[i] < 110);
const fig2 = chart({
  title: 'Where the lensing happens',
  xLabel: 'Redshift z', yLabel: 'Share of the signal per unit ln(1+z)',
  series: Lz.map((L, k) => ({ name: `L = ${L}`, x: idx.map((i) => Math.log10(1 + A.z[i])), y: idx.map((i) => A.part(L, i) / A.C(L)), colour: cols[k], dash: ['', '6 4', '2 3'][k] || undefined })),
  xDomain: [0, 2], yDomain: [0, 0.8], xTicks: [0, 1, 2, 5, 10, 30, 99].map((z) => Math.log10(1 + z)), xFmt: (v) => String(Math.round(10 ** v - 1)), yTicks: [0, 0.2, 0.4, 0.6, 0.8],
  desc: 'Share of the CMB lensing signal from each redshift for L = 100, 400 and 1000. Half of it comes from beyond redshift 1.9, 2.9 and 3.5.',
  height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'ratio', figure(fig1, 'Figure 1. Our linear-theory calculation. Lowering Ωm from 0.315 to 0.26 at fixed Ωmh² weakens the lensing by 8 to 10 % (dashed). Raising σ8 so that σ8Ωm^0.25 is unchanged brings it back to within 2 % on every scale the map uses (solid).'));
md = inject(md, 'kernel', figure(fig2, 'Figure 2. Our calculation of which redshifts bend the light, for three angular scales. Large patches (L = 100) are lensed by nearer matter; small ones by matter further away.'));
fs.writeFileSync(ART, md);
