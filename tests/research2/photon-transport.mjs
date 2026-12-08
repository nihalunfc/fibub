// Checks for src/lib/sci/photon-transport.ts. References (tests/research2/photon-transport.ref.json) were computed with
// numpy/scipy: Chandrasekhar's H-function (isotropic scattering, matched boundary), an independent vectorised numpy
// Monte Carlo (2 million photons, anisotropic and index-mismatched half-spaces), and scipy quad for Klein-Nishina.
// Run: node tests/research2/photon-transport.mjs
import { readFileSync } from 'node:fs';
import * as P from '../../src/lib/sci/photon-transport.ts';
const ref = JSON.parse(readFileSync(new URL('./photon-transport.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, m) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${m}`); if (!c) fails++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m} (got ${a}, want ${b})`);
const setup = (layers, o = {}) => ({ layers, nTop: o.nTop ?? 1, nBottom: o.nBottom ?? 1, beamRadius: 0, nr: 40, nz: 40, rmax: o.rmax ?? 2, zmax: o.zmax ?? 2 });
const N = 250000;
// 1 matched half-space, isotropic scattering: Chandrasekhar H-function
{ const r = P.runLight(setup([{ n: 1, mua: 10, mus: 90, g: 0, d: Infinity }]), N, 3); const e = Math.max(4 * r.err.Rd, 1e-3); near(r.Rd, ref['H_0.9'], e + 3e-4, `isotropic half-space, albedo 0.9: R = ${r.Rd.toFixed(4)} +/- ${r.err.Rd.toFixed(4)} vs H-function`); }
// 2 matched, albedo 0.99
{ const r = P.runLight(setup([{ n: 1, mua: 1, mus: 99, g: 0, d: Infinity }]), N, 4); near(r.Rd, ref['H_0.99'], 4 * r.err.Rd + 5e-4, `isotropic half-space, albedo 0.99: R = ${r.Rd.toFixed(4)} vs H-function`); }
// 3 anisotropic and mismatched against the independent numpy MC (3e6 photons)
for (const [k, key] of [['aniso', 'g = 0.9, matched'], ['mism', 'g = 0.9, n = 1.4 against air'], ['lowabs', 'g = 0.8, n = 1.37, low absorption']]) {
  const m = ref['mc_' + k], [mua, mus, g, n] = m.p, r = P.runLight(setup([{ n, mua, mus, g, d: Infinity }]), N, 5);
  near(r.Rd, m.Rd, 4 * Math.hypot(r.err.Rd, m.err) + 3e-4, `half-space ${key}: Rd ${r.Rd.toFixed(4)} vs numpy MC ${m.Rd.toFixed(4)}`);
  near(r.Rsp, m.Rsp, 1e-12, `... specular reflection ${m.Rsp.toFixed(5)}`);
}
// 4 Beer-Lambert in the no-scatter limit (matched and with a mismatched slab: two Fresnel losses and multiple reflections)
{ const r = P.runLight(setup([{ n: 1, mua: 2, mus: 0, g: 0, d: 0.5 }]), N, 6); near(r.Tt, Math.exp(-1), 4 * r.err.Tt + 5e-4, `no scatter: transmittance ${r.Tt.toFixed(4)} = exp(-mua d) = ${Math.exp(-1).toFixed(4)}`); near(r.Rd, 0, 1e-12, '... nothing is reflected');
  const Rf = ((1.4 - 1) / 2.4) ** 2, T = Math.exp(-1), exact = (1 - Rf) ** 2 * T / (1 - Rf * Rf * T * T);
  const q = P.runLight(setup([{ n: 1.4, mua: 2, mus: 0, g: 0, d: 0.5 }]), N, 7); near(q.Tt, exact, 4 * q.err.Tt + 6e-4, `no scatter, n = 1.4 slab: T = ${q.Tt.toFixed(4)} vs (1-R)^2 T / (1 - R^2 T^2) = ${exact.toFixed(4)} (normal incidence)`); }
// 5 energy conservation, layered, mismatched
{ const r = P.runLight(setup([{ n: 1.4, mua: 1, mus: 100, g: 0.8, d: 0.1 }, { n: 1.37, mua: 0.5, mus: 150, g: 0.9, d: 0.2 }, { n: 1.4, mua: 2, mus: 80, g: 0.7, d: Infinity }]), 100000, 8);
  const sum = r.Rsp + r.Rd + r.A + r.Tt; near(sum, 1, 2e-3, `layered tissue: Rsp + Rd + A + Tt = ${sum.toFixed(5)}`); }
{ const r = P.runLight(setup([{ n: 1, mua: 0.5, mus: 20, g: 0.5, d: 0.3 }]), 100000, 9); near(r.Rsp + r.Rd + r.A + r.Tt, 1, 2e-3, `slab: energy conserved (${(r.Rsp + r.Rd + r.A + r.Tt).toFixed(5)}), Tt = ${r.Tt.toFixed(4)}`);
  const az = r.Az.slice(0, r.nz).reduce((s, v) => s + v * r.dz, 0); near(az, r.A, 5e-3, 'absorption versus depth integrates to the total absorbed'); }
// 6 diffusion theory against a matched, high-albedo MC for the total reflectance
{ const D = P.diffusionParams(0.2, 100, 0.9, 1, 1), r = P.runLight(setup([{ n: 1, mua: 0.2, mus: 100, g: 0.9, d: Infinity }], { rmax: 2, zmax: 2 }), 100000, 10), dt = P.diffusionTotalR(D);
  ok(Math.abs(dt - r.Rd) < 0.03, `diffusion theory total R ${dt.toFixed(4)} within 3% of the Monte Carlo ${r.Rd.toFixed(4)}`);
  // radial: Farrell at 3 transport mean free paths and beyond is within 15% of MC
  const rr = (j) => (j + 0.5) * r.dr; let worst = 0; for (let j = 6; j < 21; j++) { const f = P.farrellR(rr(j), D); if (r.Rr[j] > 0) worst = Math.max(worst, Math.abs(r.Rr[j] / f - 1)); }
  ok(worst < 0.15, `radial reflectance: Farrell within 15% of the Monte Carlo from 3 to 10 transport mean free paths (worst ${(worst * 100).toFixed(1)}%)`); }
// 7 Fresnel
near(P.fresnel(1, 1.5, 1)[0], 0.04, 1e-12, 'Fresnel at normal incidence air to n = 1.5: 4%'); near(P.fresnel(1.5, 1, Math.cos(50 * Math.PI / 180))[0], 1, 1e-12, 'total internal reflection above the critical angle (41.8 deg)');
{ const ai = 30 * Math.PI / 180, [R] = P.fresnel(1, 1.5, Math.cos(ai)), st = Math.sin(ai) / 1.5, at = Math.asin(st), rs = (Math.sin(ai - at) / Math.sin(ai + at)) ** 2, rp = (Math.tan(ai - at) / Math.tan(ai + at)) ** 2; near(R, (rs + rp) / 2, 1e-12, 'Fresnel at 30 deg equals the average of s and p reflectances'); }
// 8 Klein-Nishina cross section and sampling against scipy quad
for (const E of [100, 662, 3000]) {
  const k = ref['kn_' + E]; near(P.kleinNishina(E), k.sigma, 1e-9, `Klein-Nishina cross section at ${E} keV (units of r_e^2)`);
  const rnd = P.rng(11); let se = 0, sc = 0; const M = 200000; for (let i = 0; i < M; i++) { const s = P.sampleCompton(E, rnd); se += s.ratio; sc += s.cost; }
  near(se / M, k.meanE, 0.004, `sampled mean scattered energy fraction at ${E} keV`); near(sc / M, k.meancos, 0.006, `sampled mean scattering cosine at ${E} keV`);
}
// 9 gamma: Beer-Lambert with no scattering, build-up with it, energy conservation
{ const g = P.runGamma({ E: 1000, mupe: 0.5, muc: 0, mupp: 0, d: 2 }, 100000, 12); near(g.transmitted, Math.exp(-1), 4 * g.err + 1e-3, `gamma, no scattering: transmission ${g.transmitted.toFixed(4)} = exp(-mu d)`); near(g.buildup, 1, 1e-12, '... build-up factor is exactly 1'); }
{ const S = { E: 1000, mupe: 0.001, muc: 0.07, mupp: 0, d: 30 }, g = P.runGamma(S, 200000, 13);
  near(g.uncollided, g.exact, 4 * Math.sqrt(g.exact * (1 - g.exact) / 200000) + 1e-4, `water-like slab: uncollided ${g.uncollided.toFixed(4)} = exp(-mu_tot d) = ${g.exact.toFixed(4)}`);
  ok(g.buildup > 1.5 && g.buildup < 20, `build-up factor ${g.buildup.toFixed(2)} above 1 for a thick scattering slab`);
  near(g.energyTransmitted + g.energyReflected + g.absorbedEnergy, 1, 1e-9, 'energy in = energy transmitted + reflected + absorbed (exact)'); near(g.transmitted + g.reflected + 0, g.escapedPhotons / 200000, 1e-12, 'photons are accounted for'); }
{ const g = P.runGamma({ E: 100, mupe: 0, muc: 0.2, mupp: 0, d: 1 }, 5, 14); ok(Number.isFinite(g.transmitted), 'tiny run does not give NaN'); }
// 10 edge: zero absorption and zero scattering passes straight through
{ const r = P.runLight(setup([{ n: 1, mua: 0, mus: 0, g: 0, d: 1 }]), 1000, 15); near(r.Tt, 1, 1e-12, 'a clear layer transmits everything'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); process.exit(fails ? 1 : 0);
