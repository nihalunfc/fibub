// Checks for src/lib/sci/electric-double-layer.ts against scipy (electric-double-layer.ref.json: CODATA constants, solve_ivp for the
// nonlinear Poisson-Boltzmann profile, brute-force DLVO grids and brentq for the critical coagulation concentration) and closed forms.
// Run with `node tests/research2/electric-double-layer.mjs`.
import { readFileSync } from 'node:fs';
import * as L from '../../src/lib/sci/electric-double-layer.ts';
const REF = JSON.parse(readFileSync(new URL('./electric-double-layer.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const rel = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.abs(b), `${msg} (got ${a}, want ${b})`);
const T = 298.15, er = 78.54, nacl = L.salt(1, 1, 0.1), cacl2 = L.salt(2, 1, 0.01);
rel(L.debyeLength(nacl, T, er), REF['debye_nacl_0.1'], 1e-9, 'Debye length, 0.1 M NaCl at 25 °C');
rel(L.debyeLength(cacl2, T, er), REF['debye_cacl2_0.01'], 1e-9, 'Debye length, 0.01 M CaCl2');
rel(L.ionicStrength(cacl2), 0.03, 1e-12, 'ionic strength of 0.01 M CaCl2 is 0.03 M');
rel(L.grahame(nacl, T, er, 0.05), REF.sigma_nacl_50mV, 1e-9, 'Grahame charge for 1:1 at 50 mV');
rel(L.grahameZZ(1, 0.1, T, er, 0.05), REF.sigma_nacl_50mV, 1e-9, 'Grahame closed form for z:z');
rel(L.grahame(cacl2, T, er, -0.08), REF.sigma_cacl2_m80mV, 1e-9, 'Grahame charge for 2:1 at -80 mV (general mixture)');
{ const p = L.profile(cacl2, T, er, -0.08, 10e-9, 1000); for (const [x, v] of REF.pb_cacl2) { const i = Math.round(x / 1e-11); rel(p.psi[i], v, 1e-5, `nonlinear PB potential at ${x * 1e9} nm, CaCl2 (scipy solve_ivp)`); } }
{ const k = L.kappa(nacl, T, er), p = L.profile(nacl, T, er, 0.1, 5e-9, 500); rel(p.psi[200], L.gouyChapmanZZ(1, T, 0.1, k, 2e-9), 1e-6, 'RK4 profile matches the Gouy-Chapman closed form at 2 nm, 100 mV'); }
{ const k = L.kappa(nacl, T, er), y = (L.E * 0.03) / (L.KB * T); rel(L.diffuseCap(nacl, T, er, 0.03), L.EPS0 * er * k * Math.cosh(y / 2), 1e-7, 'diffuse capacitance = εκ cosh(eψ/2kT)'); }
{ const s = L.stern(nacl, T, er, 0.2, 'psi', 0.1); rel(s.psiD + s.sigma / 0.2, 0.1, 1e-9, 'Stern: ψ0 = ψd + σ/C_H'); rel(1 / s.cTot, 1 / 0.2 + 1 / s.cD, 1e-12, 'Stern: capacitors in series'); const t = L.stern(nacl, T, er, 0.2, 'sigma', s.sigma); rel(t.psi0, 0.1, 1e-8, 'Stern: charge mode inverts potential mode'); }
{ const { A, B } = L.dhAB(T, er); rel(A, REF.A, 1e-10, 'Debye-Hückel A at 25 °C (0.509)'); rel(B, REF.B, 1e-10, 'Debye-Hückel B in 1/Å (0.329)'); }
rel(L.logGamma('limiting', 1, 0.001, T, er), -REF.A * Math.sqrt(0.001), 1e-12, 'limiting law, 1:1 at 1 mM');
rel(L.logGamma('davies', 4, 0.1, T, er), -REF.A * 4 * (Math.sqrt(0.1) / (1 + Math.sqrt(0.1)) - 0.03), 1e-12, 'Davies, z = 2 at I = 0.1');
{ const p = { z: 1, c: 0.01, T, epsR: er, psi0: -0.025, A: 1e-20, R: 100e-9, geo: 'spheres' }, f = L.dlvoFeatures(p); rel(f.barrier / (L.KB * T), REF.barrier_sph[0], 1e-4, 'DLVO barrier, spheres R = 100 nm, 10 mM, -25 mV (in kT)'); rel(f.dBarrier, REF.barrier_sph[1], 0.01, 'DLVO barrier position'); }
for (const geo of ['spheres', 'plates']) for (const z of [1, 2, 3]) rel(L.ccc(z, T, er, -0.05, 1e-20, geo), REF.ccc[`${geo}${z}`], 2e-3, `critical coagulation concentration, ${geo}, z = ${z} (brentq on the barrier)`);
{ const big = (z) => L.ccc(z, T, er, -5, 1e-20, 'spheres'); rel(big(1) / big(2), 64, 1e-6, 'Schulze-Hardy: CCC ratio z=1/z=2 is 2^6 at high potential'); }
rel(L.henryF(1e-4), 1, 1e-3, 'Henry f → 1 (Hückel) for small κa'); rel(L.henryF(1e5), 1.5, 1e-3, 'Henry f → 1.5 (Smoluchowski) for large κa');
{ const mu = L.mobility(-0.03, er, 0.8904e-3, 1.5); rel(mu, -0.03 * L.EPS0 * er / 0.8904e-3, 1e-12, 'Smoluchowski μ = εζ/η'); rel(L.zetaFromMobility(mu, er, 0.8904e-3, 1.5), -0.03, 1e-12, 'mobility to zeta round trip'); }
ok(L.grahame(nacl, T, er, 0) === 0 && L.stern(nacl, T, er, Infinity, 'psi', 0).sigma === 0, 'zero potential carries zero charge');
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
