// Checks for src/lib/sci/cosmic-recombination.ts. References:
//  - scipy.integrate.solve_ivp (Radau, rtol 1e-10) integrating the same Peebles ODE with the same constants, starting from the Saha state;
//  - CAMB 1.6 (its RECFAST implementation, with the double-Gaussian corrections this tool leaves out) for x_e(z), z_*, r_*, theta_*, z_drag, r_drag and, with
//    reionisation at z_re = 7.685 (the value CAMB gives for tau = 0.0544), the optical depth;
//  - the exact Saha equation. Run: node tests/research2/cosmic-recombination.mjs
import * as R from '../../src/lib/sci/cosmic-recombination.ts';
let fails = 0;
const close = (a, b, tol, msg) => { const ok = Math.abs(a - b) <= tol; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg} (${+a.toPrecision(6)} vs ${+b.toPrecision(6)}, tol ${tol})`); if (!ok) fails++; };
const rel = (a, b, tol, msg) => close(a / b, 1, tol, msg);
const yes = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };
const P = R.PLANCK_RECOMB, T = R.solveRecombination(P);
const SP = { planck: {"1300": [0.569363083, 3545.86656], "1100": [0.14558254, 3000.74283], "1000": [0.04846702, 2728.12247], "800": [0.00353626464, 2181.29185], "400": [0.000521929122, 1063.08616], "200": [0.000337451362, 466.290057], "50": [0.00023868795, 50.6532456]}, f1: {"1300": [0.569402447, 3545.86656], "1100": [0.145724089, 3000.74286], "1000": [0.048667225, 2728.12288], "800": [0.00373944382, 2181.3898], "400": [0.00058097017, 1065.8185], "200": [0.000377607461, 471.974724], "50": [0.000268718823, 52.4756358]}, highb: {"1300": [0.524110449, 3545.86604], "1100": [0.119007933, 3000.73633], "1000": [0.0381900325, 2728.09571], "800": [0.00264724506, 2180.68188], "400": [0.000372885078, 1052.76544], "200": [0.000239094378, 447.201365], "50": [0.000166636676, 45.3867564]} };
const CAMB = { planck: {"1500": 0.95486816, "1300": 0.56157205, "1100": 0.14507362, "1000": 0.048788924, "900": 0.012737793, "800": 0.003563686, "600": 0.00096590553, "400": 0.00052244628, "200": 0.00033766914, "100": 0.00027284948, "50": 0.00023879754}, highb: {"1500": 0.94414047, "1300": 0.52634265, "1100": 0.12394877, "1000": 0.04042507, "900": 0.010363618, "800": 0.0028310729, "600": 0.00074625365, "400": 0.00040090286, "200": 0.00025757354, "100": 0.0002068642, "50": 0.000180053}, lowm: {"1500": 0.95547755, "1300": 0.55499302, "1100": 0.13772048, "1000": 0.045609821, "900": 0.011783942, "800": 0.0032553761, "600": 0.00086784109, "400": 0.00046609835, "200": 0.0002994972, "100": 0.00024127074, "50": 0.00021077494} };
const CD = { planck: {"zstar": 1089.9042, "rstar": 144.24234, "thetastar": 1.0403887, "zdrag": 1060.0164, "rdrag": 146.88862}, highb: {"zstar": 1082.5857, "rstar": 138.6171, "thetastar": 1.0208035, "zdrag": 1075.6243, "rdrag": 139.18212}, lowm: {"zstar": 1086.6509, "rstar": 156.1839, "thetastar": 0.99501941, "zdrag": 1057.3256, "rdrag": 159.12885}, neff4: {"zstar": 1090.3194, "rstar": 139.78396, "thetastar": 1.008812, "zdrag": 1060.3465, "rdrag": 142.39672} };
// 1. the integrator against scipy's Radau for the same equations (three parameter sets)
const sets = { planck: P, f1: { ...P, fudge: 1 }, highb: { ...P, Ob: 0.07, Yp: 0.25 } };
for (const [k, p] of Object.entries(sets)) { const t = R.solveRecombination(p);
  for (const z of Object.keys(SP[k])) { const [xe, tm] = SP[k][z]; rel(R.at(t, t.xeRec, +z), xe, 1.5e-3, `${k}: x_e(z=${z}) vs scipy Radau`); if (+z <= 800 && +z >= 50) rel(R.at(t, t.Tm, +z), tm, 2e-3, `${k}: T_m(z=${z}) vs scipy Radau`); } }
// 2. x_e against CAMB/RECFAST (the double-Gaussian corrections are worth up to about 1.5% near z = 1300)
for (const [k, p] of Object.entries({ planck: P, highb: { ...P, Ob: 0.030 / 0.674 ** 2, Om: (0.030 + (0.315 - 0.0493) * 0.674 ** 2) / 0.674 ** 2 }, lowm: { ...P, h: 0.7, Om: (0.0493 * 0.674 ** 2 + 0.08) / 0.49, Ob: 0.0493 * 0.674 ** 2 / 0.49, Yp: 0.26 } })) {
  const t = R.solveRecombination(p); for (const z of [1100, 1000, 800, 600, 400, 200, 100]) rel(R.at(t, t.xeRec, z), CAMB[k][z], 0.022, `${k}: x_e(z=${z}) vs CAMB RECFAST`); }
// 3. last scattering, drag epoch, sound horizon, angular scale vs CAMB (Planck-like)
const zstar = R.crossing(T, T.tauRec, 1), rs = R.soundHorizonAt(P, zstar), dm = R.comovingDistanceMpc(P, zstar), zd = R.dragEpoch(T);
close(zstar, CD.planck.zstar, 1.0, 'z_* (tau = 1) vs CAMB');
rel(rs, CD.planck.rstar, 0.002, 'sound horizon r_* vs CAMB');
rel(100 * rs / dm, CD.planck.thetastar, 0.001, '100 theta_* vs CAMB');
close(zd, CD.planck.zdrag, 1.0, 'drag epoch z_d vs CAMB');
rel(R.soundHorizonAt(P, zd), CD.planck.rdrag, 0.002, 'drag sound horizon r_d vs CAMB');
{ const p = { ...P, Neff: 4 }, t = R.solveRecombination(p), zs = R.crossing(t, t.tauRec, 1); rel(R.soundHorizonAt(p, zs), CD.neff4.rstar, 0.003, 'r_* for N_eff = 4 vs CAMB'); close(zs, CD.neff4.zstar, 1.0, 'z_* for N_eff = 4 vs CAMB'); }
// 4. visibility function: integrates to 1 - exp(-tau_max) and peaks near z_* (width about 190 in z for Planck)
{ let s = 0; for (let i = 0; i < T.z.length - 1; i++) s += 0.5 * (T.gRec[i] + T.gRec[i + 1]) * (T.z[i] - T.z[i + 1]); close(s, 1 - Math.exp(-T.tauRec[0]), 2e-3, 'integral of g(z) dz = 1 - exp(-tau)'); }
{ const v = R.visibilityPeak(T); yes(v.z > 1060 && v.z < 1090 && v.fwhm > 150 && v.fwhm < 250, `visibility peak ${v.z.toFixed(1)}, FWHM ${v.fwhm.toFixed(0)}`); }
// 5. Saha: the equation itself, and the textbook half-ionisation redshift
{ const fHe = 0, s = R.sahaXe(3000, 5e9, fHe), kB = 1.380649e-23, th = Math.pow(2 * Math.PI * 9.1093837015e-31 * kB * 3000 / (6.62607015e-34) ** 2, 1.5), S = th * Math.exp(-13.598434 * 1.602176634e-19 / (kB * 3000)) / 5e9;
  rel(s.xe * s.xp / (1 - s.xp), S, 1e-9, 'Saha equation x_e x_p / (1 - x_p) = S is satisfied'); }
close(R.sahaHalfRedshift(P), 1369, 5, 'hydrogen-only Saha half-ionisation redshift (computed independently: about 1369)');
yes(R.at(T, T.xsaha, 800) < 1e-5 && R.at(T, T.xeRec, 800) > 3e-3, 'Saha predicts far too fast a recombination (at z = 800 it is below 1e-5; Peebles gives 3.5e-3)');
// 6. reionisation: tau for z_re = 7.685 (CAMB tau = 0.0544; CAMB also reionises helium at z = 3.5, which adds about 2%)
{ const t = R.solveRecombination({ ...P, zre: 7.685143774665495 }); rel(R.at(t, t.tau, 40), 0.0544, 0.03, 'optical depth of tanh reionisation at z_re = 7.685 vs 0.0544'); close(R.at(t, t.xe, 3), 1 + 0.245 / (4 * 0.755), 1e-3, 'x_e after reionisation is 1 + fHe'); }
// 7. edge cases
yes(R.recombProblem({ ...P, Ob: 0.4 }) !== null && R.recombProblem({ ...P, h: NaN }) !== null && R.recombProblem(P) === null, 'bad inputs give a message');
yes(T.xe.every((v) => Number.isFinite(v) && v > 0) && T.tau.every(Number.isFinite), 'no NaN in the solution');
yes(R.at(T, T.xeRec, 8000) > 1.1, 'helium is doubly ionised at z = 8000 so x_e > 1.1');
process.exit(fails ? 1 : 0);
