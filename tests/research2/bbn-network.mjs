// Checks for src/lib/sci/bbn-network.ts.
//  - the weak-rate integrals against scipy.integrate.quad (relative tolerance 1e-10 in the reference), at five (T, T_nu) pairs;
//  - the whole network (weak rates, plasma thermodynamics, 29 reactions) against an independent implementation in Python that integrates the same
//    equations with scipy's stiff Radau solver in ln T (state: 8 abundances) with its own spline of the plasma and weak-rate tables;
//  - PRIMAT 2024 (Pitrou et al.), the full BBN code behind the tables shipped with CAMB, for Yp and D/H over eta10 and N_eff: this small network lands
//    within 0.0006 in Yp and about 3% in D/H (see the guide for why);
//  - exact relations: detailed balance of the weak rates, mass conservation, the free decay rate at T = 0.
// Run: node tests/research2/bbn-network.mjs
import * as B from '../../src/lib/sci/bbn-network.ts';
let fails = 0;
const close = (a, b, tol, msg) => { const ok = Math.abs(a - b) <= tol; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg} (${+a.toPrecision(6)} vs ${+b.toPrecision(6)}, tol ${tol})`); if (!ok) fails++; };
const rel = (a, b, tol, msg) => close(a / b, 1, tol, msg);
const yes = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };
// 1. weak rates (units 1/(tau_n lambda_0), i.e. before the lifetime is applied)
rel(B.lambda0(), 1.691664, 1e-6, 'lambda_0 with the Coulomb factor vs scipy');
for (const [k, [a, b]] of Object.entries({"0.5_0.5": [111.20599, 8.3705494], "1.0_0.9": [1860.5208, 491.77422], "0.1_0.0714": [1.7260724, 1.0498075e-06], "2.0_2.0": [56571.227, 29631.392], "0.02_0.0143": [1.6917002, 7.737879e-31]})) { const [T, Tn] = k.split('_').map(Number), r = B.weakRates(T, Tn);
  rel(r.np, a, 5e-6, `n->p integral at T = ${T} MeV, T_nu = ${Tn} MeV`); if (b > 1e-20) rel(r.pn, b, 5e-6, `p->n integral at T = ${T} MeV, T_nu = ${Tn} MeV`); }
// detailed balance when T_nu = T: Lambda_pn / Lambda_np = exp(-Q / T)
{ const r = B.weakRates(1.0, 1.0); rel(r.pn / r.np, Math.exp(-1.29333236 / 1.0), 2e-3, 'detailed balance of the weak rates at T = 1 MeV (n/p = exp(-Q/T))'); }
{ const r = B.weakRates(0.01, 0.01 * Math.cbrt(4 / 11)); rel(r.np / B.lambda0(), 1, 5e-6, 'at T -> 0 the neutron decays at 1/tau_n'); }
// 2. the whole network against the independent Python run (eta10 = 6.1317, N_eff = 3.044, tau_n = 878.4 s unless noted)
const REF = {"std": {"Yp": 0.24714139, "DH": 2.5109414e-05, "He3H": 1.036705e-05, "Li7H": 4.7667996e-10, "T9": 0.0}, "eta3": {"Yp": 0.23966314, "DH": 7.6702639e-05, "He3H": 1.6435018e-05, "Li7H": 1.1885311e-10}, "neff4": {"Yp": 0.25907474, "DH": 2.8255572e-05, "He3H": 1.0817474e-05, "Li7H": 4.3529946e-10}, "tau": {"Yp": 0.25152426, "DH": 2.5361922e-05, "He3H": 1.040399e-05, "Li7H": 4.8146789e-10}, "dpg": {"Yp": 0.24699482, "DH": 2.5712345e-05, "He3H": 1.0531305e-05, "Li7H": 4.704752e-10}};
const runs = { std: { eta10: 6.1317, neff: 3.044, taun: 878.4 }, eta3: { eta10: 3.0, neff: 3.044, taun: 878.4 }, neff4: { eta10: 6.1317, neff: 4.0, taun: 878.4 }, tau: { eta10: 6.1317, neff: 3.044, taun: 900 }, dpg: { eta10: 6.1317, neff: 3.044, taun: 878.4, scale: { dpg: 1.1, ddn: 0.9 } } };
for (const [k, p] of Object.entries(runs)) { const r = B.runBBN({ ...p, n: 12000 }), q = REF[k];
  close(r.Yp, q.Yp, 4e-4, `${k}: Yp vs the Python Radau run`); rel(r.DH, q.DH, 4e-3, `${k}: D/H`); rel(r.He3H, q.He3H, 4e-3, `${k}: 3He/H`); rel(r.Li7H, q.Li7H, 6e-3, `${k}: 7Li/H`); }
// 3. conservation and sanity of one run
{ const r = B.runBBN({ ...B.STANDARD_BBN }), A = [1, 1, 2, 3, 3, 4, 7, 7], last = r.T9.length - 1; let m = 0; r.Y.forEach((row, s) => { m += A[s] * row[last]; });
  close(m, 1, 1e-9, 'baryon number is conserved (sum of A_i Y_i = 1)');
  yes(r.X[0][last] < 1e-10, 'all free neutrons have decayed or been used by the end');
  yes(r.T9nuc > 0.7 && r.T9nuc < 1.0 && r.tNuc > 150 && r.tNuc < 300, `helium production starts at T9 = ${r.T9nuc.toFixed(3)} after ${r.tNuc.toFixed(0)} s (textbook: about 0.9 and 3 minutes)`);
  close(r.Yp, B.yHeFromNp(r.npAtNuc), 0.012, 'Yp is close to the textbook estimate 2(n/p)/(1+n/p) from the n/p ratio at nucleosynthesis (within about 0.01)'); }
// 4. PRIMAT 2024 (CAMB table): eta10 and Delta N from the table, tau_n = 878.4 s, N_eff = 3.044 + Delta N
for (const [ob, eta, dn, yp, ypb, sy, dh] of [[0.015, 4.106107, 0.0, 0.241666, 0.242978, 0.0001102108, 4.634748e-05, 4.152036e-07], [0.02, 5.474923, 0.0, 0.244574, 0.245896, 0.0001093208, 2.934766e-05, 3.050248e-07], [0.0224, 6.131963, 0.0, 0.245674, 0.247, 0.0001090787, 2.441024e-05, 2.730473e-07], [0.025, 6.843759, 0.0, 0.246719, 0.248049, 0.000108836, 2.03416e-05, 2.46363e-07], [0.03, 8.212611, 0.0, 0.248419, 0.249755, 0.0001084712, 1.485547e-05, 2.086653e-07], [0.0224, 6.13133, -1.0, 0.231266, 0.232539, 0.0001080089, 2.109124e-05, 2.508417e-07], [0.0224, 6.13251, 1.0, 0.258157, 0.259527, 0.0001097381, 2.769756e-05, 2.948389e-07], [0.0224, 6.132993, 2.0, 0.269158, 0.270566, 0.0001101937, 3.096392e-05, 3.163714e-07]]) { const r = B.runBBN({ eta10: eta, neff: 3.044 + dn, taun: 878.4, n: 4000 });
  close(r.Yp, ypb, 0.0006, `PRIMAT Yp at omega_b = ${ob}, Delta N = ${dn}`); rel(r.DH, dh, 0.05, `PRIMAT D/H at omega_b = ${ob}, Delta N = ${dn}`); }
// 5. trends and edge cases
{ const a = B.runBBN({ ...B.STANDARD_BBN, eta10: 4, n: 3000 }), b = B.runBBN({ ...B.STANDARD_BBN, eta10: 8, n: 3000 }); yes(b.Yp > a.Yp && b.DH < a.DH, 'more baryons: more helium, less deuterium'); }
{ const a = B.runBBN({ ...B.STANDARD_BBN, neff: 3, n: 3000 }), b = B.runBBN({ ...B.STANDARD_BBN, neff: 4, n: 3000 }); yes(b.Yp > a.Yp + 0.01, 'one extra neutrino species raises Yp by about 0.013'); }
yes(B.bbnProblem({ ...B.STANDARD_BBN, eta10: -1 }) !== null && B.bbnProblem({ ...B.STANDARD_BBN, taun: 5 }) !== null && B.bbnProblem(B.STANDARD_BBN) === null, 'bad inputs give a message');
rel(B.etaFromObh2(0.0224), 6.135, 1e-3, 'eta10 from the baryon density');
process.exit(fails ? 1 : 0);
