// Checks for src/lib/sci/floquet-systems.ts against scipy (DOP853 propagation, ref/floquet-systems.json from ref/floquet-systems.py),
// exact solutions (circular drive, rotating-wave Rabi splitting, coherent destruction of tunnelling with J0, dynamic localisation)
// and the convergence of the van Vleck high-frequency expansion. Run with `node tests/research2/floquet-systems.mjs`.
import * as F from '../../src/lib/sci/floquet-systems.ts';
import { besselJ } from '../../src/lib/sci/special-functions.ts';
import { readFileSync } from 'node:fs';
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const maxd = (a, b) => Math.max(...a.map((x, i) => Math.abs(x - b[i])));
const REF = JSON.parse(readFileSync(new URL('./ref/floquet-systems.json', import.meta.url), 'utf8'));
const j0 = (x) => besselJ(0, x);
const tl = (delta, tun, amp, omega, axis) => ({ delta, tun, amp, omega, axis });
// 1 scipy quasienergies
ok(maxd(F.twoLevelFloquet(tl(1.3, 0.4, 0.9, 2.1, 'x')).eps, REF.tl_x) < 1e-7, 'two-level, x drive: quasienergies equal scipy');
ok(maxd(F.twoLevelFloquet(tl(0.2, 1.1, 1.5, 2.7, 'z')).eps, REF.tl_z) < 1e-7, 'two-level, z drive: quasienergies equal scipy');
const lat = (o) => ({ kind: 'ssh', J: 1, v: 1, w: 0.6, V: 1.2, p: 1, q: 3, drive: 'none', amp: 0, omega: 3, ...o });
const eps = (c, k) => F.floquet(F.latticeH(c, k), c.omega, 160).eps;
ok(maxd(eps(lat({ drive: 'stagger', amp: 0.8, omega: 3 }), 0.7), REF.ssh_stag) < 1e-7, 'SSH with staggered drive at k = 0.7: equals scipy');
ok(maxd(eps(lat({ kind: 'harper', drive: 'field', amp: 1.5, omega: 2.5 }), 0.4), REF.harper_field) < 1e-7, 'Harper q = 3 with field drive at k = 0.4: equals scipy');
ok(maxd(eps(lat({ drive: 'field', amp: 2, omega: 4 }), -1.1), REF.ssh_field) < 1e-7, 'SSH with field drive at k = -1.1: equals scipy');
// 2 population from the up state
{ const r = F.evolveTwoLevel(tl(1.3, 0.4, 0.9, 2.1, 'x'), [1, 0, 0, 0], 5, 50), i = r.t.findIndex((t) => Math.abs(t - 5) < 1e-9); ok(i > 0 && Math.abs(r.pUp[i] - REF.pup5) < 5e-3, `up-state population at t = ${r.t[i].toFixed(3)} equals scipy (${r.pUp[i].toFixed(4)} vs ${REF.pup5.toFixed(4)})`); }
// 3 exact results
{ const w = 2.4, d = 1.0, A = 0.37, e = F.twoLevelFloquet(tl(d, 0, A, w, 'circ')).eps; ok(maxd(e, F.circularExact(d, A, w)) < 1e-8, 'circular drive: exact rotating-frame quasienergies'); }
{ const d = 1, A = 0.02, e = F.twoLevelFloquet(tl(d, 0, A, d, 'x')).eps; const sp = d - (e[1] - e[0]); ok(Math.abs(sp - F.rwaSplitting(d, A, d)) < 2e-4, `resonant Rabi splitting (modulo omega) equals the rotating-wave value A (${sp.toFixed(5)})`); }
for (const ratio of [0.5, 1.0, 1.2024]) { const w = 25, A = ratio * w / 2, e = F.twoLevelFloquet(tl(0, 1, A, w, 'z')).eps; ok(Math.abs((e[1] - e[0]) - F.cdtSplitting(1, A, w, j0)) < 5e-3, `CDT: splitting at 2A/omega = ${(2 * ratio).toFixed(3)} equals tun |J0| = ${F.cdtSplitting(1, A, w, j0).toFixed(4)} (got ${(e[1] - e[0]).toFixed(4)})`); }
{ const e = F.twoLevelFloquet(tl(0, 1, 2.404825557695773 * 25 / 2, 25, 'z')).eps; ok(e[1] - e[0] < 5e-3, 'CDT: tunnelling stops at the first zero of J0 (2A/omega = 2.4048)'); }
// 4 gauge and unitarity: quasienergies do not depend on the starting time t0
{ const p = tl(1.3, 0.4, 0.9, 2.1, 'x'), a = F.twoLevelFloquet(p, 0).eps, b = F.twoLevelFloquet(p, 1.234).eps; ok(maxd(a, b) < 1e-9, 'quasienergies are independent of the start time t0'); const U = F.twoLevelFloquet(p).U, UU = F.cmFrom([[0, 0], [0, 0]]); void UU; let nr = 0; for (let i = 0; i < 2; i++) nr += U.re[i * 2] ** 2 + U.im[i * 2] ** 2; ok(Math.abs(nr - 1) < 1e-10, 'U(T) is unitary (column norm 1)'); }
// 5 single band chain: eps(k) = -2 J J0(F/omega) cos k
{ const c = lat({ kind: 'chain', J: 1, drive: 'field', amp: 3, omega: 2 }); let m = 0; for (const k of [-2.5, -0.9, 0.3, 1.7, 3]) { const e = eps(c, k)[0], ex = F.fold(F.chainBandExact(1, 1.5, k, j0), 2); m = Math.max(m, Math.abs(e - ex)); } ok(m < 1e-8, `driven chain: quasienergy band is exactly -2 J J0(F/omega) cos k (max diff ${m.toExponential(1)})`); }
// 6 undriven SSH bands equal +-|v + w e^{ik}|
{ const c = lat({}); const e = F.hermEig(F.latticeH(c, 0.9)(0)).w, ex = Math.hypot(1 + 0.6 * Math.cos(0.9), 0.6 * Math.sin(0.9)); ok(Math.abs(e[1] - ex) < 1e-12 && Math.abs(e[0] + ex) < 1e-12, 'undriven SSH bands are +-|v + w exp(ik)|'); }
// 7 dynamic localisation: <x^2> = 2 J^2 t^2 undriven, strongly suppressed at the zero of J0
{ const a = F.chainSpread(1, 0, 3, 6, 6, 128), i = a.t.length - 1; ok(Math.abs(a.x2[i] / (2 * a.t[i] ** 2) - 1) < 1e-3, `undriven chain spreads ballistically, <x^2> = 2 J^2 t^2 (${(a.x2[i] / (2 * a.t[i] ** 2)).toFixed(4)})`);
  const b = F.chainSpread(1, 2.404825557695773 * 8, 8, 6, 6, 128); ok(b.x2[b.t.length - 1] < 0.03 * a.x2[i], 'at F/omega = 2.4048 (zero of J0) the packet stays put (dynamic localisation)'); }
// 8 high-frequency expansion: exact circular-drive shift and error scaling for the linear drive
{ const d = 1, A = 0.4, errs = []; for (const w of [8, 16, 32]) { const p = tl(d, 0, A, w, 'circ'), eff = F.vanVleck(F.twoLevelH(p), w), s1 = F.foldedSpectrum(F.cmFrom([[0, 0], [0, 0]]), w); void s1; const h1 = F.madd(eff.h0, eff.h1), sp = F.foldedSpectrum(h1, w), ex = F.circularExact(d, A, w); errs.push(maxd(sp, ex)); }
  ok(errs[1] < errs[0] / 3 && errs[2] < errs[1] / 3, `circular drive: first-order van Vleck error falls as omega increases (${errs.map((e) => e.toExponential(1))})`); }
{ const e1 = [], e2 = []; for (const w of [10, 20, 40]) { const p = tl(1, 0.3, 0.8, w, 'x'), H = F.twoLevelH(p), ex = F.twoLevelFloquet(p).eps, ef = F.vanVleck(H, w), a = F.foldedSpectrum(F.madd(ef.h0, ef.h1), w), b = F.foldedSpectrum(F.madd(F.madd(ef.h0, ef.h1), ef.h2), w); e1.push(maxd(a, ex)); e2.push(maxd(b, ex)); }
  ok(e2[2] < e2[1] / 5 && e2[1] < e2[0] / 5 && e2[2] < e1[2] / 3, `linear drive: second-order van Vleck error scales about omega^-3 (${e2.map((e) => e.toExponential(1))}), better than first order`); }
// 9 Floquet-Magnus depends on t0 but its spectrum agrees to first order
{ const p = tl(1, 0.3, 0.8, 30, 'x'), H = F.twoLevelH(p), m0 = F.floquetMagnus(H, 30, 0), ex = F.twoLevelFloquet(p).eps, sp = F.foldedSpectrum(F.madd(m0.f0, m0.f1), 30); ok(maxd(sp, ex) < 3e-3, `Floquet-Magnus to first order reproduces the quasienergies at high frequency (${maxd(sp, ex).toExponential(1)})`); const m1 = F.floquetMagnus(H, 30, 0.4); ok(Math.abs(m1.f1.im[0]) + Math.abs(m1.f1.re[1]) + Math.abs(m1.f1.im[1]) !== Math.abs(m0.f1.im[0]) + Math.abs(m0.f1.re[1]) + Math.abs(m0.f1.im[1]), 'the Floquet-Magnus operator depends on the start time t0'); }
// 10 edge cases
ok(F.validateTwoLevel(tl(1, 0, 1, 0, 'x')) !== '' && F.validateTwoLevel(tl(NaN, 0, 1, 1, 'x')) !== '' && F.validateTwoLevel(tl(1, 0, -1, 1, 'x')) !== '', 'zero omega, NaN and negative amplitude are refused with a message');
ok(F.validateLattice(lat({ kind: 'harper', p: 3, q: 3 })) !== '' && F.validateLattice(lat({ kind: 'harper', p: 1, q: 3, drive: 'stagger' })) !== '', 'bad Harper p/q and an odd cell with staggered drive are refused');
{ const e = F.twoLevelFloquet(tl(1, 0, 0, 2, 'x')).eps; ok(maxd(e, [-0.5, 0.5]) < 1e-9, 'no drive: quasienergies are +-delta/2'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
