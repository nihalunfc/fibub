// Checks for src/lib/sci/halo-mass-function.ts. Reference numbers come from colossus (an independent implementation of the same fits, with the
// Eisenstein and Hu 1998 power spectrum, no radiation) for h = 0.7, Om = 0.3, Ob = 0.05, ns = 0.96, sigma8 = 0.8, Tcmb = 2.7255, and from scipy.integrate.quad
// for the cluster counts (colossus mass function times the comoving volume element). Run: node tests/research2/halo-mass-function.mjs
import * as H from '../../src/lib/sci/halo-mass-function.ts';
import * as M from '../../src/lib/sci/matter-power-spectrum.ts';
let fails = 0;
const close = (a, b, tol, msg) => { const ok = Math.abs(a - b) <= tol; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg} (${+a.toPrecision(6)} vs ${+b.toPrecision(6)}, tol ${tol})`); if (!ok) fails++; };
const rel = (a, b, tol, msg) => close(a / b, 1, tol, msg);
const yes = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };
const c = { ...M.PLANCK_LIKE, h: 0.7, Om: 0.3, Ob: 0.05, ns: 0.96, sigma8: 0.8, Tcmb: 2.7255 };
const h = H.buildHalo(c), Ms = [1e11, 1e13, 1e14, 1e15], d200m = H.massDefById('200m');
const REF = {
  tinker_0_200m: [0.03091126316, 0.0005093998484, 4.403152354e-05, 6.142915617e-07], tinker_0_200c: [0.02830486362, 0.0003898952069, 2.745137571e-05, 1.959644018e-07], tinker_1_vir: [0.03175004305, 0.0002812276855, 6.089998849e-06, 6.6492364e-10], tinker_1_200m: [0.03181774717, 0.0002825569727, 6.145428912e-06, 6.811763262e-10],
  st_0: [0.02948114623, 0.0004544513904, 3.73763486e-05, 6.147154449e-07], ps_0: [0.04124297963, 0.0006818074108, 4.719320298e-05, 3.202605855e-07], watson_1: [0.03167576757, 0.0003165787218, 8.483590916e-06, 1.216047568e-09], nu_1: [0.9878394623, 1.942653596, 3.0318202, 5.264251682], btink_1: [0.954902995, 2.296275416, 5.245996701, 16.95607887], bst_0: [0.7895385106, 1.269997465, 2.213813076, 5.329977274],
  duffy_1_200c: [5.30198543, 3.601127764, 2.967826647, 2.445899059], duffy_1_vir: [6.116764913, 4.212324203, 3.495600473, 2.900826736], bhatt_1_200m: [5.133315236, 4.219124359, 3.70819859, 3.159871019],
};
const row = (name, fn, ref, tol) => Ms.forEach((m, i) => rel(fn(m), ref[i], tol, `${name} at M = ${m.toExponential(0)}`));
// 1. sigma(M) is the tophat sigma of the power spectrum; the spline table reproduces it
rel(h.sigma0(H.rhoM ? 1e14 : 1e14), M.buildSpectrum({ ...c, z: 0 }).sigmaR(H.radiusOfMass(1e14, c.Om)), 1e-5, 'spline sigma(1e14) equals the direct integral');
close(h.S0.sigmaR(8), 0.8, 1e-6, 'sigma8 = 0.8');
// 2. mass functions vs colossus (sigma differs from colossus by 1e-4, which the exponential tail magnifies at 1e15)
row('Tinker08 200m z=0', (m) => H.dndlnM(h, 'tinker08', m, 0, d200m), REF.tinker_0_200m, 0.004);
row('Tinker08 200c z=0', (m) => H.dndlnM(h, 'tinker08', m, 0, H.massDefById('200c')), REF.tinker_0_200c, 0.004);
row('Tinker08 vir z=1', (m) => H.dndlnM(h, 'tinker08', m, 1, H.massDefById('vir')), REF.tinker_1_vir, 0.012);
row('Tinker08 200m z=1', (m) => H.dndlnM(h, 'tinker08', m, 1, d200m), REF.tinker_1_200m, 0.012);
row('Sheth-Tormen z=0', (m) => H.dndlnM(h, 'st', m, 0, d200m), REF.st_0, 0.006);
row('Press-Schechter z=0', (m) => H.dndlnM(h, 'ps', m, 0, d200m), REF.ps_0, 0.008);
row('Watson13 FoF z=1', (m) => H.dndlnM(h, 'watson13', m, 1, d200m), REF.watson_1, 0.012);
// 3. peak height, bias, concentration
row('peak height nu z=1', (m) => M.DELTA_C / h.sigma(m, 1), REF.nu_1, 0.002);
row('Tinker10 bias z=1', (m) => H.haloBias(M.DELTA_C / h.sigma(m, 1), 200, 'tinker10'), REF.btink_1, 0.003);
row('Sheth-Mo-Tormen bias z=0', (m) => H.haloBias(M.DELTA_C / h.sigma(m, 0), 200, 'pbs', 'st'), REF.bst_0, 0.003);
row('Duffy08 c200c z=1', (m) => H.concentration(h, 'duffy08', m, 1, '200c'), REF.duffy_1_200c, 1e-9);
row('Duffy08 c_vir z=1', (m) => H.concentration(h, 'duffy08', m, 1, 'vir'), REF.duffy_1_vir, 1e-9);
row('Bhattacharya13 c200m z=1', (m) => H.concentration(h, 'bhattacharya13', m, 1, '200m'), REF.bhatt_1_200m, 0.001);
// 4. overdensities, growth, distances
close(H.deltaMean(c, 1, { kind: 'vir', delta: 0 }), 202.9830873, 1e-6, 'Bryan-Norman virial overdensity at z = 1 (units of the mean)');
close(H.deltaMean(c, 1, { kind: 'c', delta: 200 }), 258.3333333, 1e-6, '200c in units of the mean at z = 1');
close(h.growthRatio(1), 0.6118166350681609, 1e-4, 'D(1)/D(0) vs colossus');
rel(H.comovingDistance(c, 2), 3625.9034520711834, 1e-9, 'comoving distance to z = 2 (Mpc/h)');
// 5. NFW mass conversion vs colossus changeMassDefinition (M200c = 1e14, c = 5, z = 0.5)
{ const d = (k, v) => H.deltaMean(c, 0.5, { kind: k, delta: v }), a = H.convertMass(1e14, 5, d('c', 200), d('c', 500)), b = H.convertMass(1e14, 5, d('c', 200), d('m', 200)), v = H.convertMass(1e14, 5, d('c', 200), d('vir', 0));
  rel(a.M2, 7.221139555e+13, 1e-6, 'M500c from M200c, c = 5'); close(a.c2, 3.305155632, 1e-5, 'c500c'); rel(b.M2, 1.171101357e+14, 1e-6, 'M200m from M200c'); close(b.c2, 6.279330595, 1e-5, 'c200m');
  rel(v.M2, 1.120979858e+14, 1e-6, 'Mvir from M200c'); close(H.convertMass(1e14, 5, 200, 200).ratio, 1, 1e-9, 'converting to the same overdensity changes nothing'); }
// 6. cluster counts above 2e14 Msun/h (200m) in 100 deg2 for 0.2 < z < 1 vs scipy.quad of colossus
rel(H.clusterCounts(h, 'tinker08', d200m, 2e14, 0.2, 1, 100, 40).N, 167.1019296, 0.01, 'cluster counts N (Tinker08, 100 deg2)');
// 7. identities and edge cases
{ let s = 0; const n = 20000, lo = Math.log(1e-3), hi = Math.log(1e14), d = (hi - lo) / n; for (let i = 0; i <= n; i++) s += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * H.multiplicityFn('st', Math.exp(lo + i * d), 0, 200, 0.3); s *= d / 3;
  close(s, 1, 2e-3, 'Sheth-Tormen conserves mass: integral of f(sigma) dln(1/sigma) = 1'); }
yes(H.modelProblem(c, 'tinker08', 0, { kind: 'm', delta: 100 }) !== null, 'Tinker fit refuses 100 times the mean (outside its range)');
yes(H.convertMass(1e14, 0.1, 200, 500) === null, 'conversion refuses a non-physical concentration');
yes(H.dndlnM(h, 'tinker08', 1e17, 0, d200m) < 1e-30, 'no haloes at 1e17 Msun/h');
yes(H.nGreater(h, 'st', 5e16, 0, d200m, 1e16) === 0, 'empty mass range gives zero');
process.exit(fails ? 1 : 0);
