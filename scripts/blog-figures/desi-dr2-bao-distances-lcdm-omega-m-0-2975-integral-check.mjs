// Figures for src/blog/discoveries/desi-dr2-bao-distances-lcdm-omega-m-0-2975-integral-check.md,
// made with Simpson's rule from the Numerical methods teacher (src/lib/sci/numerics.ts) and E(z) and omegaR
// from the Cosmology calculator (src/lib/sci/cosmo.ts).
// Run: node scripts/blog-figures/desi-dr2-bao-distances-lcdm-omega-m-0-2975-integral-check.mjs
import { simpson } from '../../src/lib/sci/numerics.ts';
import { E, omegaR, C_KMS } from '../../src/lib/sci/cosmo.ts';
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/desi-dr2-bao-distances-lcdm-omega-m-0-2975-integral-check.md', import.meta.url);
// From the paper (DESI Collaboration, Abdul Karim et al. 2025, Phys. Rev. D 112, 083515, doi:10.1103/tr6y-kpc6, CC BY 4.0),
// Table IV: z_eff, D_V/r_d (BGS only), D_M/r_d, D_H/r_d with 1σ errors and their correlation r_MH.
const BGS = { z: 0.295, dv: 7.942, edv: 0.075 };
const T = [
  ['LRG1', 0.510, 13.588, 0.167, 21.863, 0.425, -0.459],
  ['LRG2', 0.706, 17.351, 0.177, 19.455, 0.330, -0.404],
  ['LRG3+ELG1', 0.934, 21.576, 0.152, 17.641, 0.193, -0.416],
  ['ELG2', 1.321, 27.601, 0.318, 14.176, 0.221, -0.434],
  ['QSO', 1.484, 30.512, 0.760, 12.817, 0.516, -0.500],
  ['Lya', 2.330, 38.988, 0.531, 8.632, 0.101, -0.431],
].map(([n, z, dm, edm, dh, edh, r]) => ({ n, z, dm, edm, dh, edh, r }));
// Published BAO-only flat ΛCDM fit (as quoted in the paper and in arXiv:2507.01380 Table I): Ωm = 0.2975 ± 0.0086, h r_d = 101.54 ± 0.73 Mpc.
// Planck 2018 Ωm = 0.3111 is the Cosmology calculator's preset (src/lib/sci/cosmo.ts).
const DH0 = C_KMS / 100; // c/(100 km/s/Mpc) = 2997.92458 Mpc: distances in Mpc/h
const cos = (Om, Or = 0) => ({ H0: 100, Om, OL: 1 - Om - Or, Or });
const I = (Om, z, Or = 0, n = 200) => simpson((x) => 1 / E(cos(Om, Or), x), 0, z, n);
const pred = (Om, hrd, z, Or = 0) => { const dm = (DH0 * I(Om, z, Or)) / hrd, dh = DH0 / (hrd * E(cos(Om, Or), z)); return { dm, dh, dv: Math.cbrt(z * dm * dm * dh) }; };
const chi2 = (Om, hrd, Or = 0) => {
  let c = ((pred(Om, hrd, BGS.z, Or).dv - BGS.dv) / BGS.edv) ** 2;
  for (const t of T) {
    const p = pred(Om, hrd, t.z, Or), a = (p.dm - t.dm) / t.edm, b = (p.dh - t.dh) / t.edh;
    c += (a * a + b * b - 2 * t.r * a * b) / (1 - t.r * t.r);
  }
  return c;
};
// Profile over h r_d (golden-section) on a grid of Ωm.
const bestHrd = (Om, Or = 0) => { let a = 95, b = 108; const g = (Math.sqrt(5) - 1) / 2; for (let k = 0; k < 80; k++) { const c = b - g * (b - a), d = a + g * (b - a); if (chi2(Om, c, Or) < chi2(Om, d, Or)) b = d; else a = c; } return (a + b) / 2; };
const grid = []; for (let Om = 0.26; Om <= 0.34 + 1e-9; Om += 0.0005) { const h = bestHrd(Om); grid.push({ Om, h, c: chi2(Om, h) }); }
const min = grid.reduce((m, g) => (g.c < m.c ? g : m));
const inside = grid.filter((g) => g.c <= min.c + 1);
const OrH = omegaR(68); // our assumption for the radiation check: h = 0.68
const pub = { Om: 0.2975, hrd: 101.54 };
const rows = T.map((t) => { const p = pred(pub.Om, pub.hrd, t.z); return { n: t.n, z: t.z, dm: t.dm, pdm: p.dm.toFixed(3), pullM: ((t.dm - p.dm) / t.edm).toFixed(2), dh: t.dh, pdh: p.dh.toFixed(3), pullH: ((t.dh - p.dh) / t.edh).toFixed(2) }; });
const fap = (Om, z) => { const p = pred(Om, 100, z); return p.dm / p.dh; };
const res = {
  rows, bgs: { pdv: pred(pub.Om, pub.hrd, BGS.z).dv.toFixed(3), pull: ((BGS.dv - pred(pub.Om, pub.hrd, BGS.z).dv) / BGS.edv).toFixed(2) },
  chi2pub: chi2(pub.Om, pub.hrd).toFixed(2), chi2pubR: chi2(pub.Om, pub.hrd, OrH).toFixed(2),
  fit: { Om: min.Om.toFixed(4), hrd: min.h.toFixed(2), chi2: min.c.toFixed(2), OmLo: inside[0].Om.toFixed(4), OmHi: inside[inside.length - 1].Om.toFixed(4) },
  fitR: (() => { let b = { c: 1e9 }; for (let Om = 0.29; Om <= 0.305; Om += 0.0005) { const h = bestHrd(Om, OrH); const c = chi2(Om, h, OrH); if (c < b.c) b = { Om, h, c }; } return { Om: b.Om.toFixed(4), hrd: b.h.toFixed(2), chi2: b.c.toFixed(2) }; })(),
  planck: { chi2: chi2(0.3111, bestHrd(0.3111)).toFixed(2), hrd: bestHrd(0.3111).toFixed(2) },
  lrg1: { I: I(pub.Om, 0.51).toFixed(6), Isimp8: simpson((x) => 1 / Math.sqrt(0.2975 * (1 + x) ** 3 + 0.7025), 0, 0.51, 8).toFixed(6), dm: (DH0 * I(pub.Om, 0.51) / pub.hrd).toFixed(3), E: E(cos(pub.Om), 0.51).toFixed(6) },
  fapPub: T.map((t) => fap(pub.Om, t.z).toFixed(3)), fapPl: T.map((t) => fap(0.3111, t.z).toFixed(3)), fapObs: T.map((t) => (t.dm / t.dh).toFixed(3)),
};
console.log(JSON.stringify(res, null, 1));

const zs = Array.from({ length: 241 }, (_, k) => 0.05 + k * 0.01);
const fig1 = chart({
  title: 'DESI DR2 distances against flat ΛCDM with Ωm = 0.2975',
  xLabel: 'Effective redshift z', yLabel: 'Distance ÷ sound horizon r_d',
  series: [
    { name: 'D_M/r_d measured', kind: 'dots', x: T.map((t) => t.z), y: T.map((t) => t.dm), errors: T.map((t) => t.edm), size: 3.5 },
    { name: 'D_H/r_d measured', kind: 'dots', x: T.map((t) => t.z), y: T.map((t) => t.dh), errors: T.map((t) => t.edh), size: 3.5, colour: 'var(--c-tools)' },
    { name: 'ΛCDM', kind: 'line', x: zs, y: zs.map((z) => pred(pub.Om, pub.hrd, z).dm), colour: 'var(--ink)' },
    { kind: 'line', x: zs, y: zs.map((z) => pred(pub.Om, pub.hrd, z).dh), colour: 'var(--ink)', noLegend: true },
  ],
  xDomain: [0, 2.5], yDomain: [0, 45], xTicks: [0, 0.5, 1, 1.5, 2, 2.5], yTicks: [0, 10, 20, 30, 40],
  desc: `Six DESI DR2 redshift bins, transverse (D_M) and line-of-sight (D_H) distances in units of the sound horizon, with 1σ bars, and the flat ΛCDM curves for Ωm = 0.2975 and h r_d = 101.54 Mpc computed by Simpson's rule. Every point lies within 2σ of the curves.`,
  height: 290,
});
const fig2 = chart({
  title: 'The ratio D_M/D_H does not need r_d: it pins Ωm',
  xLabel: 'Effective redshift z', yLabel: 'D_M / D_H',
  series: [
    { name: 'DESI DR2', kind: 'dots', x: T.map((t) => t.z), y: T.map((t) => t.dm / t.dh), errors: T.map((t) => { const q = t.dm / t.dh, a = t.edm / t.dm, b = t.edh / t.dh; return q * Math.sqrt(a * a + b * b - 2 * t.r * a * b); }), size: 3.5 },
    { name: 'Ωm = 0.2975 (DESI fit)', kind: 'line', x: zs, y: zs.map((z) => fap(pub.Om, z)), colour: 'var(--ink)' },
    { name: 'Ωm = 0.3111 (Planck 2018)', kind: 'line', x: zs, y: zs.map((z) => fap(0.3111, z)), colour: 'var(--c-tools)', dash: '6 4' },
  ],
  xDomain: [0, 2.5], yDomain: [0, 5], xTicks: [0, 0.5, 1, 1.5, 2, 2.5], yTicks: [0, 1, 2, 3, 4, 5],
  desc: `Measured D_M/D_H with errors that include each bin's correlation, against flat ΛCDM for Ωm = 0.2975 and the Planck 2018 Ωm = 0.3111; the Planck curve runs slightly higher at high redshift.`,
  height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'distances', figure(fig1, `Figure 1. DESI DR2 BAO distances from the paper's Table IV (points, 1σ) and flat ΛCDM with the published BAO-only fit, Ωm = 0.2975 and h r_d = 101.54 Mpc (lines), integrated with Simpson's rule from fibub's Numerical methods teacher. D_M rises with redshift; D_H = c/(H r_d) falls.`));
md = inject(md, 'ratio', figure(fig2, `Figure 2. The Alcock-Paczynski ratio D_M/D_H, which cancels the sound horizon and the Hubble constant and depends in flat ΛCDM on Ωm alone. Error bars use each bin's printed correlation r_MH. Solid: DESI's own fit; dashed: Planck 2018's Ωm.`));
fs.writeFileSync(ART, md);
