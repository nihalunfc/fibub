// Checks of src/lib/sci/fokker-planck.ts against closed forms and numpy quadrature (reference values computed with numpy 2.5, trapezoid on 400001 points).
import * as F from '../../src/lib/sci/fokker-planck.ts';
let bad = 0;
const check = (name, ok, extra = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name} ${extra}`); if (!ok) bad++; };
const near = (a, b, rel, abs = 0) => Math.abs(a - b) <= Math.max(abs, rel * Math.abs(b));

// 1. Ornstein-Uhlenbeck: mean x0 e^(-t), variance D (1 - e^(-2t)) + s0^2 e^(-2t)
const ou = { A: (x) => -x, D: () => 0.5, xl: -4, xr: 4, n: 400, left: 'reflecting', right: 'reflecting' };
const g = F.makeGrid(ou), r = F.evolve(ou, F.gaussianStart(g, -4, 2, 0.15), 4, 600), k = r.t.length - 1;
check('OU mean at t = 4', near(r.mean[k], 2 * Math.exp(-4), 2e-3), r.mean[k]);
check('OU sd at t = 4', near(r.sd[k], Math.sqrt(0.5 * (1 - Math.exp(-8)) + 0.0225 * Math.exp(-8)), 1e-4), r.sd[k]);
check('mass conserved with reflecting walls', Math.abs(r.mass[k] - 1) < 1e-10, r.mass[k]);
check('density never negative', r.snaps.every((p) => Math.min(...p) >= -1e-12));
// 2. Stationary state of OU is Gaussian of variance 0.5
const st = F.stationary(ou), m = F.moments(g, st);
check('OU stationary variance 0.5', near(m.sd ** 2, 0.5, 2e-4), m.sd ** 2);
// 3. Two absorbing walls: MFPT x(L-x)/(2D) and the sine-series survival probability
const box = { A: () => 0, D: () => 1, xl: 0, xr: 1, n: 400, left: 'absorbing', right: 'absorbing' };
const T = F.mfptGrid(box);
{ const xc = (120 + 0.5) / 400; check('box MFPT is x(1-x)/2 at the cell centre', near(T[120], xc * (1 - xc) / 2, 1e-4), T[120]); }
const rb = F.evolve(box, F.gaussianStart(F.makeGrid(box), 0, 0.3, 0.01), 0.6);
let S = 0; for (let n = 1; n < 400; n += 2) S += (4 / (n * Math.PI)) * Math.sin(n * Math.PI * 0.3) * Math.exp(-n * n * Math.PI ** 2 * 0.6);
check('box survival at t = 0.6 (series 0.002761)', near(rb.mass.at(-1), S, 2e-3), rb.mass.at(-1));
check('lost mass + surviving mass = 1', Math.abs(rb.mass.at(-1) + rb.lostLeft.at(-1) + rb.lostRight.at(-1) - 1) < 1e-6);
// 4. Double well: exact MFPT from numpy quadrature 64.236909 (to the target x = 0.8), 30.821328 (to the top)
const P = { U: (x) => x ** 4 / 4 - x * x / 2, kT: 0.1, gamma: 1 };
const K = F.kramers(P, -2.2, -1, 0, 0.8, 2);
check('double well MFPT to x = 0.8', near(K.mfpt, 64.236909, 1e-4), K.mfpt);
const { A, D } = F.fromPotential(P, 2);
check('MFPT to the barrier top', near(F.mfptQuad(A, D, -2.2, 0, -1, 24000), 30.821328, 1e-4));
const esc = { A, D, xl: -2.2, xr: 0.8, n: 500, left: 'reflecting', right: 'absorbing' };
const Tg = F.mfptGrid(esc)[Math.floor(1.2 / 3 * 500)];
check('grid MFPT agrees with quadrature', near(Tg, K.mfpt, 3e-3), Tg);
check('Kramers formula within 25 % at barrier 2.5 kT', near(K.rate, K.exactRate, 0.25), `${K.rate} vs ${K.exactRate}`);
check('Kramers formula within 5 % at barrier 12.5 kT (kT = 0.02)', (() => { const K2 = F.kramers({ ...P, kT: 0.02 }, -2.2, -1, 0, 0.8, 2); return near(K2.rate, K2.exactRate, 0.05); })());
const cp = F.criticalPoints(P.U, -2.2, 2.2);
check('critical points of the double well', cp.minima.length === 2 && near(cp.minima[0], -1, 1e-5) && near(cp.minima[1], 1, 1e-5) && cp.maxima.length === 1 && Math.abs(cp.maxima[0]) < 1e-5);
// 5. Non-constant D: Cox-Ingersoll-Ross stationary mean m and variance m s^2 / (2 k) (gamma law)
const cir = { A: (x) => 1.5 * (1 - x), D: (x) => 0.64 * x / 2, xl: 0, xr: 5, n: 600, left: 'reflecting', right: 'reflecting' };
const gc = F.makeGrid(cir), mc = F.moments(gc, F.stationary(cir, gc));
check('CIR stationary mean 1', near(mc.mean, 1, 5e-3), mc.mean);
check('CIR stationary variance 0.21333', near(mc.sd ** 2, 0.64 / 3, 2e-2), mc.sd ** 2);
// 6. Barometric law: truncated exponential mean 1/2 - 6/(e^12 - 1)
const baro = { A: () => -1, D: () => 0.5, xl: 0, xr: 6, n: 300, left: 'reflecting', right: 'reflecting' };
const gb = F.makeGrid(baro), mb = F.moments(gb, F.stationary(baro, gb));
check('sedimentation mean height 0.49996', near(mb.mean, 0.5 - 6 / Math.expm1(12), 2e-4), mb.mean);
// Edge cases
let msg = ''; try { F.makeGrid({ ...ou, D: () => 0 }); } catch (e) { msg = e.message; }
check('zero diffusion gives a friendly message', /diffusion D must be positive/.test(msg), msg);
msg = ''; try { F.mfptGrid(ou); } catch (e) { msg = e.message; }
check('first passage needs an absorbing wall', /absorbing/.test(msg));
msg = ''; try { F.makeGrid({ ...ou, xr: -5 }); } catch (e) { msg = e.message; }
check('reversed box message', /right end/.test(msg));
if (bad) { console.log(`${bad} failed`); process.exit(1); }
console.log('all passed');
