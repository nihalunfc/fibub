// Checks for src/lib/sci/quantum-dynamics.ts against scipy (matrix exponential of the vectorised Liouvillian) and analytic cases.
// Run with `node tests/research2/quantum-dynamics.mjs`.
import * as Q from '../../src/lib/sci/quantum-dynamics.ts';
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg} (got ${a}, want ${b})`);
function run(model, tEnd, nt = 40, rtol = 1e-9, atol = 1e-11) { const s = new Q.Solver(model, tEnd, nt, rtol, atol); while (!s.run(1000)); if (s.error) throw new Error(s.error); return s; }
const last = (s) => s.rho[s.rho.length - 1];
const ex = (m, r, i) => Q.expect(r, m.obs[i].op);

// 1 qubit with drive, T1 and T2 against scipy expm (Delta 0.3, Omega 1.2, T1 5, T2 3, start e, t 2.5)
{
  const m = Q.buildModel('qubit', { delta: 0.3, omega: 1.2, T1: 5, T2: 3, nth: 0, theta: 0, phi: 0 }, 'e'), s = run(m, 2.5), r = last(s);
  near(ex(m, r, 0), 0.1542997065348743, 1e-7, 'qubit <sx> at t = 2.5'); near(ex(m, r, 1), 0.1946630089088629, 1e-7, 'qubit <sy>'); near(ex(m, r, 2), -0.5360530158134299, 1e-7, 'qubit <sz>');
  near(Q.trace(r, 2), 1, 1e-9, 'trace stays 1');
}
// 2 Rabi oscillations: <sz>(t) = 1 - 2 (W^2/WR^2) sin^2(WR t / 2) (detuned, no damping)
{
  const D = 0.7, W = 1.3, WR = Math.hypot(D, W), m = Q.buildModel('qubit', { delta: D, omega: W, T1: 0, T2: 0, nth: 0, theta: 0, phi: 0 }, 'e'), s = run(m, 6, 60);
  let worst = 0; s.t.forEach((t, i) => { worst = Math.max(worst, Math.abs(ex(m, s.rho[i], 2) - (1 - 2 * (W * W) / (WR * WR) * Math.sin(WR * t / 2) ** 2))); });
  ok(worst < 1e-7, `Rabi formula for <sz> at 61 times (largest difference ${worst.toExponential(2)})`);
}
// 3 T1 decay: <sz> = -1 + 2 exp(-t/T1); Ramsey: <sx> = cos(D t) exp(-t/T2)
{
  const m = Q.buildModel('qubit', { delta: 0, omega: 0, T1: 4, T2: 0, nth: 0, theta: 0, phi: 0 }, 'e'), s = run(m, 8, 16);
  ok(s.t.every((t, i) => Math.abs(ex(m, s.rho[i], 2) - (-1 + 2 * Math.exp(-t / 4))) < 1e-7), 'T1 decay: <sz> = -1 + 2 exp(-t/T1)');
  const m2 = Q.buildModel('qubit', { delta: 2, omega: 0, T1: 0, T2: 3, nth: 0, theta: 0, phi: 0 }, '+'), s2 = run(m2, 6, 30);
  ok(s2.t.every((t, i) => Math.abs(ex(m2, s2.rho[i], 0) - Math.cos(2 * t) * Math.exp(-t / 3)) < 1e-7), 'Ramsey: <sx> = cos(Delta t) exp(-t/T2)');
  const hot = run(Q.buildModel('qubit', { delta: 0, omega: 0, T1: 1, T2: 0, nth: 1, theta: 0, phi: 0 }, 'g'), 30, 5); // thermal equilibrium P(e) = n/(2n+1)
  near((1 + ex(Q.buildModel('qubit', { delta: 0, omega: 0, T1: 1, T2: 0, nth: 1, theta: 0, phi: 0 }, 'g'), last(hot), 2)) / 2, 1 / 3, 1e-6, 'thermal bath: excited population n/(2n+1) = 1/3');
}
// 4 two qubits (XX+YY, T1 8, T2 6) against scipy: populations, purity, concurrence
{
  const m = Q.buildModel('two', { d1: 0.5, d2: -0.2, o1: 0, o2: 0, J: 1, T1: 8, T2: 6, nth: 0 }, 'eg', 'xy'), r = last(run(m, 1.3, 26));
  const dg = Q.diag(r, 4), want = [0, 0.168525682911, 0.681490407315, 0.149983909775];
  ok(dg.every((v, i) => Math.abs(v - want[i]) < 1e-7), 'two qubits: populations match scipy'); near(Q.purity(r, 4), 0.6430807009595678, 1e-7, 'two qubits: purity'); near(Q.concurrence(r), 0.5054808536551578, 1e-6, 'two qubits: concurrence (Wootters)');
  const bell = Q.pureRho(Q.buildModel('two', { d1: 0, d2: 0, o1: 0, o2: 0, J: 0, T1: 0, T2: 0, nth: 0 }, 'phi+', 'zz').psi);
  near(Q.concurrence(bell), 1, 1e-9, 'Bell state: concurrence 1'); near(Q.reducedEntropy(bell, 2, 2), 1, 1e-9, 'Bell state: entanglement entropy 1 bit');
  // Werner state p|Phi+><Phi+| + (1-p) I/4 has concurrence (3p-1)/2
  const w = { re: bell.re.map((v) => 0.6 * v), im: bell.im.slice() }; for (let i = 0; i < 4; i++) w.re[i * 4 + i] += 0.4 / 4;
  near(Q.concurrence(w), (3 * 0.6 - 1) / 2, 1e-9, 'Werner state p = 0.6: concurrence 0.4');
  // swap: eg -> ge with exchange coupling J at t = pi/(2J)
  const sw = Q.buildModel('two', { d1: 0, d2: 0, o1: 0, o2: 0, J: 1, T1: 0, T2: 0, nth: 0 }, 'eg', 'xy'), rs = last(run(sw, Math.PI / 2, 4));
  near(Q.diag(rs, 4)[2], 1, 1e-7, 'exchange coupling swaps |eg> to |ge> at t = pi/(2J)');
}
// 5 Jaynes-Cummings against scipy (N = 10, delta 0.4, g 1, kappa 0.1, gamma 0.05, t = 3) and the vacuum Rabi frequency
{
  const m = Q.buildModel('jc', { N: 10, delta: 0.4, g: 1, kappa: 0.1, gamma: 0.05, nth: 0, are: 0, aim: 0, nfock: 0 }, 'e-fock'), r = last(run(m, 3, 30));
  near(ex(m, r, 0), 0.5882406888999322, 1e-7, 'JC: <sz> with losses'); near(ex(m, r, 2), 0.005243922903319435, 1e-7, 'JC: photon number');
  near(Q.reducedEntropy(r, 2, 10), 0.7335326758194332, 1e-6, 'JC: entropy of the atom (python eigvalsh)');
  const v = Q.buildModel('jc', { N: 6, delta: 0, g: 1.5, kappa: 0, gamma: 0, nth: 0, are: 0, aim: 0, nfock: 0 }, 'e-fock'), s = run(v, 4, 80);
  ok(s.t.every((t, i) => Math.abs(ex(v, s.rho[i], 1) - Math.cos(1.5 * t) ** 2) < 1e-7), 'vacuum Rabi: P(excited) = cos^2(g t), frequency 2g');
  
}
// 6 damped coherent state and the driven cavity's steady state
{
  const m = Q.buildModel('cavity', { N: 30, delta: 0.5, eps: 0, kappa: 0.2, nth: 0, are: 2, aim: 0, nfock: 0 }, 'coh'), r = last(run(m, 3, 12));
  near(ex(m, r, 0), 4 * Math.exp(-0.6), 1e-7, 'damped coherent state: <n> = |alpha|^2 exp(-kappa t)'); near(ex(m, r, 0), 2.195246544376105, 1e-7, '... and the scipy value');
  const d = Q.buildModel('cavity', { N: 30, delta: 0.3, eps: 0.5, kappa: 0.4, nth: 0, are: 0, aim: 0, nfock: 0 }, 'vac'), ss = Q.steadyState(d);
  near(ex(d, ss, 0), 1.9230769230769230, 1e-9, 'steady state: <n> = eps^2 / (kappa^2/4 + Delta^2) = 1.923077');
  const long = last(run(d, 60, 6, 1e-8, 1e-10)); near(ex(d, long, 0), 1.9230769230769230, 1e-4, 'long evolution reaches the same steady state');
}
// 7 spin 1 against scipy
{
  const m = Q.buildModel('spin', { j: 1, delta: 1, omega: 0.8, chi: 0.3, gam: 0.1, gph: 0.05, theta: 90, phi: 0, mstart: 1 }, 'coh'), r = last(run(m, 2, 20));
  near(ex(m, r, 0), -0.24791165881218086, 1e-7, 'spin-1: <Jx>'); near(ex(m, r, 1), 0.4023462510336488, 1e-7, '<Jy>'); near(ex(m, r, 2), 0.5445146924195323, 1e-7, '<Jz>');
}
// 8 Wigner function: vacuum, Fock 1, coherent state peak and normalisation
{
  const N = 20, vac = Q.pureRho(Q.fockKet(N, 0)), f1 = Q.pureRho(Q.fockKet(N, 1));
  near(Q.wigner(vac, N, [0], [0])[0][0], 1 / Math.PI, 1e-12, 'Wigner of the vacuum at the origin 1/pi'); near(Q.wigner(f1, N, [0], [0])[0][0], -1 / Math.PI, 1e-12, 'Wigner of |1> at the origin -1/pi');
  const al = { re: 1.2, im: -0.8 }, coh = Q.pureRho(Q.coherentKet(N, al.re, al.im)), x0 = Math.SQRT2 * al.re, p0 = Math.SQRT2 * al.im;
  near(Q.wigner(coh, N, [x0], [p0])[0][0], 1 / Math.PI, 1e-6, 'coherent state: peak 1/pi at (sqrt2 Re a, sqrt2 Im a)');
  near(Q.wigner(coh, N, [x0], [-p0])[0][0], Math.exp(-((2 * p0) ** 2)) / Math.PI, 1e-6, '... and a Gaussian of unit width around it');
  const xs = Array.from({ length: 121 }, (_, i) => -6 + i * 0.1), W = Q.wigner(Q.pureRho(Q.fockKet(N, 3)), N, xs, xs); let tot = 0; for (const row of W) for (const v of row) tot += v; near(tot * 0.01, 1, 1e-6, 'Wigner of |3> integrates to 1');
}
// 9 edge cases
{
  let e = ''; try { Q.buildModel('qubit', { delta: 0, omega: 1, T1: 1, T2: 5, nth: 0, theta: 0, phi: 0 }, 'e'); } catch (x) { e = x.message; } ok(e.startsWith('T2 cannot be longer'), 'T2 > 2 T1 gives a friendly message');
  e = ''; try { Q.buildModel('cavity', { N: 4, delta: 0, eps: 0, kappa: 0, nth: 0, are: 0, aim: 0, nfock: 9 }, 'fock'); } catch (x) { e = x.message; } ok(e.includes('needs at least 10 levels'), 'Fock number beyond N gives a friendly message');
  e = ''; try { Q.steadyState(Q.buildModel('cavity', { N: 4, delta: 0, eps: 0, kappa: 0, nth: 0, are: 0, aim: 0, nfock: 0 }, 'vac')); } catch (x) { e = x.message; } ok(e.includes('not unique'), 'undamped system: steady state is not unique');
}
// 12 mixed start states, negativity and spin squeezing (numpy/scipy references in quantum-dynamics.mixed.ref.json)
{ const R = JSON.parse((await import('node:fs')).readFileSync(new URL('./quantum-dynamics.mixed.ref.json', import.meta.url), 'utf8'));
  { const m = Q.buildModel('spin', { j: 3, delta: 0, omega: 0, chi: 0.2, gam: 0, gph: 0, theta: 90, phi: 0, mstart: 1 }, 'coh'), s = run(m, 3, 6);
    for (const [t, xs, xr] of R.oat_j3.res) { const i = s.t.findIndex((x) => Math.abs(x - t) < 1e-9), q = Q.spinSqueezing(s.rho[i], 3); near(q.xiS2, xs, 1e-7, `one-axis twisting j = 3, t = ${t}: xi_S^2 (Kitagawa-Ueda) equals numpy`); near(q.xiR2, xr, 1e-7, `... and xi_R^2 (Wineland) at t = ${t}`); }
    near(Q.spinSqueezing(s.rho[0], 3).xiS2, 1, 1e-12, 'a spin coherent state has xi^2 = 1 (no squeezing)'); }
  { const m = Q.buildModel('spin', { j: 2.5, delta: 0.3, omega: 0.1, chi: 0.15, gam: 0.05, gph: 0, theta: 70, phi: 20, mstart: 1 }, 'coh'), s = run(m, 3, 30);
    for (const [t, xs, xr] of R.open_j52.res) { const i = s.t.findIndex((x) => Math.abs(x - t) < 1e-9), q = Q.spinSqueezing(s.rho[i], 2.5); near(q.xiS2, xs, 2e-6, `damped j = 5/2 with fields, t = ${t}: xi_S^2 equals numpy (Lindblad expm)`); near(q.xiR2, xr, 2e-6, `... xi_R^2`); } }
  { const m = Q.buildModel('qubit', { delta: 0.9, omega: 0.4, T1: 0, T2: 0, nth: 0, theta: 0, phi: 0, Tth: 0.6 }, 'thermal'), r = m.rho0, [a, b, c, d] = R.thermal_qubit.rho[0];
    near(r.re[0], a, 1e-12, 'thermal qubit start: rho_ee equals scipy exp(-H/T)/Z'); near(r.re[1], b, 1e-12, '... real off-diagonal'); near(r.im[1], c, 1e-12, '... imaginary off-diagonal'); near(r.re[3], d, 1e-12, '... rho_gg'); near(Q.trace(r, 2), 1, 1e-12, '... trace 1'); }
  { const m = Q.buildModel('two', { d1: 0.3, d2: 0.2, o1: 0, o2: 0, J: 0.5, Jan: 0, T1: 0, T2: 0, nth: 0, Tth: 0.5 }, 'thermal'), r = m.rho0, T = R.thermal_two, d = Q.diag(r, 4);
    near(Math.max(...d.map((v, i) => Math.abs(v - T.diag[i]))), 0, 1e-12, 'thermal two-qubit start: populations equal numpy'); near(r.re[1 * 4 + 2], T.off, 1e-12, '... exchange coherence');
    near(Q.negativity(r, 2, 2).N, T.neg, 1e-9, '... negativity equals numpy'); near(Q.negativity(r, 2, 2).logN, T.logneg, 1e-9, '... log-negativity'); near(Q.concurrence(r), T.conc, 1e-8, '... concurrence'); }
  { const r = { re: Float64Array.from(R.rand23.re), im: Float64Array.from(R.rand23.im) }; near(Q.negativity(r, 2, 3).N, R.rand23.N, 1e-9, 'negativity of a random 2 x 3 state equals numpy (partial transpose over the 3-level part)'); }
  { const P = { d1: 0, d2: 0, o1: 0, o2: 0, J: 1, Jan: 0, T1: 0, T2: 0, nth: 0 };
    for (const w of [1 / 3, 0.6, 1]) { const r = Q.buildModel('two', { ...P, wmix: w }, 'psi-').rho0 ?? Q.pureRho(Q.buildModel('two', P, 'psi-').psi); near(Q.concurrence(r), Math.max(0, (3 * w - 1) / 2), 1e-9, `Werner state w = ${w.toFixed(3)}: concurrence (3w - 1)/2 (Mousavi 2024)`); near(Q.negativity(r, 2, 2).logN, Math.log2(Math.max(1, (1 + 3 * w) / 2)), 1e-9, '... log-negativity log2((1 + 3w)/2)'); }
    const r = Q.buildModel('two', { ...P, wmix: 0.4 }, 'psi-').rho0; near(Q.purity(r, 4), 0.4 * 0.4 + 2 * 0.4 * 0.6 / 4 + 0.36 / 4, 1e-12, 'purity of w|psi><psi| + (1-w) I/4'); near(Q.trace(r, 4), 1, 1e-12, '... trace'); }
  { const P = { delta: 0.2, omega: 0.7, T1: 4, T2: 3, nth: 0.1, theta: 0, phi: 0 }, mk = (w) => Q.buildModel('qubit', { ...P, wmix: w }, 'e'), w = 0.35;
    const A = run(mk(1), 2, 8), B = run(Q.buildModel('qubit', { ...P, wmix: 0 }, 'e'), 2, 8), C = run(mk(w), 2, 8); let worst = 0; for (let i = 0; i <= 8; i++) for (let k = 0; k < 4; k++) worst = Math.max(worst, Math.abs(C.rho[i].re[k] - (w * A.rho[i].re[k] + (1 - w) * B.rho[i].re[k])), Math.abs(C.rho[i].im[k] - (w * A.rho[i].im[k] + (1 - w) * B.rho[i].im[k])));
    ok(worst < 1e-8, `a mixed start evolves as the mixture of the two evolutions (linear master equation, largest difference ${worst.toExponential(1)})`); }
  { let bad = 0; for (const f of [() => Q.buildModel('qubit', { delta: 0, omega: 1, T1: 0, T2: 0, nth: 0, Tth: 0, theta: 0, phi: 0 }, 'thermal'), () => Q.buildModel('qubit', { delta: 0, omega: 1, T1: 0, T2: 0, nth: 0, theta: 0, phi: 0, wmix: 2 }, 'e'), () => Q.buildModel('qubit', { delta: 0, omega: 1, T1: 0, T2: 0, nth: 0, theta: 0, phi: 0, wmix: -2 }, 'e')]) { try { f(); } catch { bad++; } } ok(bad === 3, 'T <= 0 and a weight outside [-1/(d-1), 1] give messages'); }
  { const sq = Q.spinSqueezing({ re: new Float64Array(9).fill(0).map((_, i) => (i === 4 ? 1 : 0)), im: new Float64Array(9) }, 1); ok(Number.isNaN(sq.xiS2), 'a state with zero mean spin has no squeezing parameter (NaN, shown as a dash)'); } }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
