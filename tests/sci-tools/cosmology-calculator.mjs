// Cosmology calculator dark energy models (src/lib/sci/darkenergy.ts). Each model's closed-form density
// ln(rho/rho0) = 3∫(1 + w)/a da from a to 1 is checked against a numerical integral of its own w(a); the models
// reduce to ΛCDM and to each other where they should; and a flat universe of pure w = −1/3 fluid has the exact
// comoving distance (c/H0) ln(1 + z).
import { cosmology, distModAt, baoRatios } from '../../src/lib/sci/cosmo.ts';
import { DE_MODELS, DE_BY_ID, wAt, rhoRatio, deLnF } from '../../src/lib/sci/darkenergy.ts';

export default async (check) => {
  const bg = { H0: 70, Om: 0.3, OL: 0.7, Or: 0 };
  const near = (a, b, tol) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
  // Closed form against a numerical integral of w, for every model that writes w(a) down.
  for (const m of DE_MODELS) {
    if (!m.w) continue;
    const p = m.params.map((q) => q.def), a = 0.25, N = 20000; let s = 0;
    for (let i = 0; i < N; i++) { const x0 = a + ((1 - a) * i) / N, x1 = a + ((1 - a) * (i + 1)) / N, xm = (x0 + x1) / 2; s += (3 * (1 + m.w(xm, p)) / xm) * (x1 - x0); }
    check(`dark energy: ${m.short} density matches ∫ of its own w (z = 3)`, near(m.lnf(a, p, bg), s, 1e-6));
    check(`dark energy: ${m.short} density is 1 today`, Math.abs(m.lnf(1, p, bg)) < 1e-12);
  }
  // Reductions: w = −1 in every form is ΛCDM.
  const L = cosmology(bg, 2);
  for (const [id, p] of [['wcdm', [-1]], ['cpl', [-1, 0]], ['jbp', [-1, 0]], ['ba', [-1, 0]], ['log', [-1, 0]], ['linear', [-1, 0]]]) {
    const r = cosmology({ ...bg, de: { model: id, p } }, 2);
    check(`dark energy: ${id} with w = −1 is ΛCDM`, near(r.dl, L.dl, 1e-9) && near(r.age0, L.age0, 1e-9));
  }
  check('dark energy: CPL with wa = 0 is wCDM', near(cosmology({ ...bg, de: { model: 'cpl', p: [-0.8, 0] } }, 1.5).dc, cosmology({ ...bg, de: { model: 'wcdm', p: [-0.8] } }, 1.5).dc, 1e-9));
  check('dark energy: wCDM density scales as (1 + z)^(3(1 + w))', near(rhoRatio({ ...bg, de: { model: 'wcdm', p: [-0.8] } }, 1), 2 ** 0.6, 1e-12));
  check('dark energy: CPL w(z = ∞) → w0 + wa', near(wAt({ ...bg, de: { model: 'cpl', p: [-0.752, -0.86] } }, 1e6), -1.612, 1e-5));
  check('dark energy: JBP returns to w0 at high z and peaks at z = 1', near(wAt({ ...bg, de: { model: 'jbp', p: [-0.9, -0.4] } }, 1e6), -0.9, 1e-5) && near(wAt({ ...bg, de: { model: 'jbp', p: [-0.9, -0.4] } }, 1), -1, 1e-12));
  // Exact: flat, no matter, all w = −1/3 fluid: E = 1 + z, comoving distance (c/H0) ln(1 + z), age 1/H0.
  { const c = { H0: 70, Om: 0, OL: 1, Or: 0, de: { model: 'wcdm', p: [-1 / 3] } }, r = cosmology(c, 3);
    check('dark energy: w = −1/3 universe has D_C = (c/H0) ln(1 + z)', near(r.dc, (299792.458 / 70) * Math.log(4), 1e-6));
    check('dark energy: w = −1/3 universe is 1/H0 old', near(r.age0, 977.792 / 70, 1e-4)); }
  // Early dark energy: exact today, tends to Ωe early, w from the density slope.
  { const c = { H0: 70, Om: 0.3, OL: 0.7, Or: 0, de: { model: 'ede', p: [-1, 0.03] } };
    check('dark energy: early DE density is 1 today', Math.abs(deLnF(c, 1)) < 1e-12);
    const a = 1e-4, frac = (c.OL * Math.exp(deLnF(c, a))) / (c.Om * a ** -3 + c.OL * Math.exp(deLnF(c, a)));
    check('dark energy: early DE fraction tends to Ωe = 0.03', near(frac, 0.03, 1e-3));
    check('dark energy: early DE behaves like matter during matter domination (w ≈ 0 at z = 1000)', Math.abs(wAt(c, 1000)) < 0.01); }
  // DESI DR2 + CMB + DES-SN5YR evolving dark energy against ΛCDM: supernovae near z = 0.5 are brighter (smaller μ) at fixed H0, Ωm.
  { const d = { ...bg, de: { model: 'cpl', p: [-0.752, -0.86] } }, dm = distModAt(d, 0.5) - distModAt(bg, 0.5);
    check('dark energy: DESI-style CPL changes μ(z = 0.5) by a few hundredths of a magnitude', dm < 0 && dm > -0.1);
    check('dark energy: distModAt agrees with cosmology()', near(distModAt(d, 1.2, 4000), cosmology(d, 1.2).distMod, 1e-8)); }
  // BAO: D_V/r_d at z = 0.51 for Planck-like flat ΛCDM (Ωm 0.3111, H0 67.66, r_d 147.09) is about 12.8 (D_M ≈ 1952 Mpc / 147.09 ≈ 13.3).
  { const b = baoRatios({ H0: 67.66, Om: 0.3111, OL: 0.6889, Or: 0 }, 0.51, 147.09); check('dark energy: BAO ratios are in the DESI range at z = 0.51', b.DM > 12.5 && b.DM < 14 && b.DH > 21 && b.DH < 23); }
  check('dark energy: every fit points at a real model', DE_MODELS.every((m) => m.kind === 'model' || DE_BY_ID[m.uses]));
};
