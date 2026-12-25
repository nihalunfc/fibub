// Checks for src/lib/sci/superfluid-helium.ts. References: scipy (quad of the Bose and Boltzmann integrals for rho_n,
// minimize_scalar for the Landau critical velocity, numerical derivatives of the Landau free energy for S, C and second
// sound, quad of S for the fountain pressure) and exact identities (h/m4, the phonon limit u2 = u1/sqrt 3, v = dE/dP for rings).
import * as S from '../../src/lib/sci/superfluid-helium.ts';
let fails = 0;
const rel = (a, b, tol, msg) => { const ok = Math.abs(a - b) <= tol * Math.abs(b); console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg} (${+a.toPrecision(8)} vs ${+b.toPrecision(8)}, rel tol ${tol})`); if (!ok) fails++; };
const yes = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };
const L = S.SVP;

rel(S.KAPPA, 9.969293620545747e-8, 1e-12, 'quantum of circulation h/m4 (m^2/s)');
rel(S.landauVelocity(L).v, 58.59057498962172, 1e-9, 'Landau critical velocity (scipy minimize_scalar of eps/p)');
for (const [T, v] of [[0.5, 0.0011076259120496154], [1.0, 0.017722014592793846], [1.6, 0.11614299483533375]]) rel(S.thermo(L, T).rhoNph, v, 1e-8, `phonon rho_n at ${T} K (scipy quad, Bose)`);
for (const [T, v] of [[0.5, 0.00021528775912493274], [1.0, 0.9053831554806803], [1.6, 18.790105315100874]]) {
  const s2 = (L.mu * S.KB * T) / L.p0 ** 2;
  rel(S.thermo(L, T).rhoNr * (1 + 6 * s2 + 3 * s2 * s2), v, 1e-6, `roton rho_n at ${T} K: Landau formula times the Gaussian moment 1 + 6x + 3x^2 equals the full Boltzmann integral`);
}
for (const [T, u2, s, c] of [[1.0, 20.470126955677276, 2276.99503539327, 13604.502640873761], [1.6, 22.59096971119649, 32475.889410579835, 158157.6856551692]]) {
  const t = S.thermo(L, T);
  rel(t.S, s, 1e-6, `entropy at ${T} K (-dF/dT numerically)`); rel(t.C, c, 1e-4, `heat capacity at ${T} K (T dS/dT numerically)`); rel(S.secondSound(L, T), u2, 1e-4, `second sound at ${T} K`);
}
rel(S.fountain(L, 1.5, 0.01).dP, 239.21834675179198, 1e-8, 'fountain pressure 1.50 to 1.51 K (Pa, quad of S)');
rel(S.secondSound(L, 0.2), L.c / Math.sqrt(3), 1e-4, 'phonon gas limit: u2 = u1 / sqrt 3 at 0.2 K');
// vortex rings: v = dE/dP when the core volume a^2 R is kept fixed
for (const core of ['hollow', 'solid']) {
  const R = 1e-6, a = 1.3e-10, dR = R * 1e-6, aOf = (r) => a * Math.sqrt(R / r);
  const p1 = S.vortexRing(145, R + dR, aOf(R + dR), core), p0 = S.vortexRing(145, R - dR, aOf(R - dR), core);
  rel((p1.E - p0.E) / (p1.P - p0.P), S.vortexRing(145, R, a, core).v, 1e-6, `${core}-core ring: v = dE/dP`);
}
rel(S.bucket(1, 0.01).n, 2 / S.KAPPA, 1e-12, 'rotating bucket: vortex density 2 Omega / kappa');
// edges
{ const t = S.thermo(L, 0.01); yes(Number.isFinite(t.rhoN) && t.rhoN >= 0 && t.nRot === 0, 'T = 0.01 K: finite, rotons frozen out'); }
yes(Number.isNaN(S.secondSound(L, 3.5)), 'far above the lambda point the model gives no second sound (rho_n > rho)');
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
process.exit(fails ? 1 : 0);
