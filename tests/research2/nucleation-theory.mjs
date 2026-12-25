// Checks for src/lib/sci/nucleation-theory.ts against numpy/scipy evaluations of the closed forms (written independently
// in python, including the Becker-Doring vapour rate), exact identities and a round trip of the Avrami fit.
// Run with `node tests/research2/nucleation-theory.mjs`.
import * as N from '../../src/lib/sci/nucleation-theory.ts';
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const rel = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.abs(b), `${msg} (got ${a}, want ${b})`);
const m = 18.015e-3 / N.NA, vm = m / 998.2;
const water = (S) => ({ mode: 'vapour', T: 293.15, gamma: 0.0728, vm, S, psat: 2339, mass: m });
// Z f* n1 exp(-dG/kT) must equal the Becker-Doring formula (python)
rel(N.nucleate(water(3)).J, 3.4638272087065283, 1e-9, 'vapour rate at S = 3 equals Becker-Doring');
rel(N.nucleate(water(4)).J, 3238665606230.247, 1e-9, 'vapour rate at S = 4');
rel(N.nucleate(water(4)).rStar, 7.776757122240654e-10, 1e-9, 'critical radius at S = 4 (2 gamma vm / kT ln S)');
rel(N.nucleate(water(4)).dGkT, 45.566311907965414, 1e-9, 'barrier in kT at S = 4');
rel(N.threshold(water(2), 1e6), 3.3405053366615314, 1e-6, 'S for one drop per cm3 per second');
// melt
const vc = 63.546e-3 / N.NA / 8020, dH = 13.26e3 / N.NA, gc = N.turnbullGamma(0.45, dH, vc);
rel(gc, 0.1777855680166195, 1e-9, 'Turnbull rule gamma for copper');
const cu = { mode: 'melt', T: 1100, gamma: gc, vm: vc, Tm: 1357.77, dHf: dH, Ed: 0 }, r = N.nucleate(cu);
rel(r.J, 5972724073753966, 1e-9, 'melt rate at 1100 K'); rel(r.rStar, 1.1191560904939927e-9, 1e-9, 'melt critical radius'); rel(r.Z, 0.005720210650776936, 1e-9, 'Zeldovich factor'); rel(r.nStar, 446.26995498103986, 1e-9, 'critical cluster size');
const Tc = N.threshold(cu, 1e6); ok(Tc > 700 && Tc < 1357 && Math.abs(Math.log(N.nucleate({ ...cu, T: Tc }).J / 1e6)) < 1e-6, 'threshold temperature gives the requested rate');
// heterogeneous
rel(N.hetFactor(60), 0.15625, 1e-12, 'contact angle factor at 60 degrees'); rel(N.hetFactor(180), 1, 1e-12, 'complete non-wetting equals homogeneous'); ok(N.hetFactor(0.001) < 1e-8, 'perfect wetting removes the barrier');
rel(N.nucleate({ ...cu, theta: 60 }).dGhet / r.dG, 0.15625, 1e-12, 'heterogeneous barrier is f times the homogeneous barrier');
// identity dG* = (1/2) n* dmu = 16 pi gamma^3 vm^2 / (3 dmu^2)
rel(r.dG, 16 * Math.PI * gc ** 3 * vc ** 2 / (3 * r.dmu ** 2), 1e-12, 'barrier formula'); rel(r.dG, 0.5 * r.nStar * r.dmu, 1e-12, 'dG* = n* dmu / 2');
// JMAK
const jm = N.jmakFromGrowth(3, 1e-6, { J: 1e9 }); rel(jm.n, 4, 0, 'continuous nucleation in 3D gives n = 4'); rel(jm.K, Math.PI * 1e9 * 1e-18 / 3, 1e-12, 'K = pi J u^3 / 3');
rel(N.jmakFromGrowth(2, 1, { N: 1 }).K, Math.PI, 1e-12, 'site saturated disks K = pi N u^2'); rel(N.jmakFromGrowth(3, 1, { N: 1 }).n, 3, 0, 'site saturated 3D gives n = 3');
const t = [1, 2, 3, 4, 5, 6, 8, 10], X = [0.009950166250832004, 0.054998290499624125, 0.14434204902583525, 0.27385096292630906, 0.4282291583582126, 0.5859697778264183, 0.836377504275449, 0.957670780376795];
const fit = N.fitAvrami(t, X); rel(fit.n, 2.5, 1e-9, 'Avrami fit recovers n'); rel(fit.K, 0.01, 1e-9, 'Avrami fit recovers K'); rel(N.jmakX(5, 2.5, 0.01), X[4], 1e-12, 'JMAK fraction');
ok(N.fitAvrami([1, 2], [0.2, 0.5]) === null, 'too few points gives no fit');
// LSW: python 8 g D c Vm^2 / (9 R T)
rel(N.lswRate(0.5, 1e-9, 10, 5e-5, 300), 4.454531668249113e-21, 1e-9, 'LSW rate constant'); rel(N.lswRadius(1e-9, 1e-27, 1), Math.cbrt(2e-27), 1e-12, 'cube-root growth');
ok(N.validate({ ...cu, T: 1400 }) !== null && N.validate(water(0.5)) !== null, 'friendly errors for T above Tm and S below 1');
process.exit(fails ? 1 : 0);
