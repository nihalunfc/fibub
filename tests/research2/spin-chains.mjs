// Checks for src/lib/sci/spin-chains.ts against numpy (dense matrices built with Kronecker products), the free-fermion solution of the
// transverse-field Ising ring, the Bethe-ansatz limit and conformal field theory. Run with `node tests/research2/spin-chains.mjs`.
import * as S from '../../src/lib/sci/spin-chains.ts';
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg} (got ${a}, want ${b})`);
const mk = (Sp, L, pbc, p) => S.modelFrom(Sp, L, pbc, p);
// minimum over all Sz sectors (matches numpy full diagonalisation)
function lowestAll(m, k) {
  const lv = [];
  if (!S.conservesSz(m)) { const B = S.makeBasis(m.S, m.L, null); return S.lowest(S.buildH(m, B), k, false).values; }
  const top = Math.round(2 * m.S * m.L);
  for (let mz2 = -top; mz2 <= top; mz2 += 2) { const B = S.makeBasis(m.S, m.L, mz2), H = S.buildH(m, B); lv.push(...S.lowest(H, Math.min(k, B.n), false).values); }
  lv.sort((a, b) => a - b); return lv;
}
// 1 L = 2 Heisenberg: singlet -3/4, triplet 1/4; L = 3 open chain: -1, 0 ... (S1.S2 + S2.S3 spectrum: -1, -1/... ) use L=4 ring: -2, -1, 0
{ const a = S.analyse(mk(0.5, 2, false, { Jx: 1, Jy: 1, Jz: 1 }), { k: 2, mz2: 0 }); near(a.levels[0], -0.75, 1e-12, 'L=2 singlet energy -3/4'); near(a.levels[1], 0.25, 1e-12, 'L=2 triplet energy 1/4'); }
{ const lv = lowestAll(mk(0.5, 3, false, { Jx: 1, Jy: 1, Jz: 1 }), 8); near(lv[0], -1, 1e-12, 'L=3 open chain ground energy -1 (spin 1/2 doublets)'); }
{ const lv = lowestAll(mk(0.5, 4, true, { Jx: 1, Jy: 1, Jz: 1 }), 3); near(lv[0], -2, 1e-12, 'L=4 ring ground energy -2'); }
// 2 numpy references
near(S.analyse(mk(0.5, 6, false, { Jx: 1, Jy: 1, Jz: 0.5 }), { k: 4 }).levels[0], -2.0978876383, 1e-9, 'XXZ L=6 open, Delta=0.5: E0 (numpy)');
{ const a = S.analyse(mk(0.5, 8, true, { Jx: 1, Jy: 1, Jz: 1 }), { k: 3, ent: true, corr: true, site: 0 });
  near(a.e0, -3.6510934089, 1e-9, 'Heisenberg ring L=8: E0 (numpy)'); near(a.ent[3], 1.0511658766, 1e-8, 'Heisenberg ring L=8: half-chain entropy (numpy SVD)'); near(a.ent[0], Math.log(2), 1e-9, 'single-site entropy ln 2 (singlet ground state)');
  const zz = [0.25, -0.15212889203904903, 0.06525930133709794, -0.0629842737465936, 0.049707728897089284];
  near(Math.max(...zz.map((v, i) => Math.abs(v - a.zz[i]))), 0, 1e-9, 'Heisenberg ring L=8: <Sz_0 Sz_r> for r = 0..4 (numpy)'); }
near(lowestAll(mk(0.5, 7, false, { Jx: 1, Jy: 1, Jz: 0.7, J2: 0.4, hx: 0.3, hz: 0.2, hd: 0.5 }), 1)[0], -2.4864535088, 1e-8, 'J1-J2 XXZ with fields and a defect, L=7: E0 (numpy)');
near(lowestAll(mk(1, 5, false, { Jx: 1, Jy: 1, Jz: 1 }), 1)[0], -5.8302125228, 1e-8, 'spin-1 Heisenberg L=5 open: E0 (numpy)');
near(lowestAll(mk(1, 4, true, { Jx: 1, Jy: 1, Jz: 1, D: 0.3, hz: 0.1 }), 1)[0], -5.2428882308, 1e-8, 'spin-1 with D and hz, L=4 ring: E0 (numpy)');
// 3 free fermions
{ const g = 1.3, a = S.analyse(mk(0.5, 8, true, { Jx: 0, Jy: 0, Jz: -4, hx: -2 * g }), { k: 3 }); near(a.e0, -12.0294012096, 1e-8, 'TFIM L=8, g=1.3: E0 (numpy)'); near(a.e0, S.tfimExact(8, 1, g, true)[0], 1e-9, 'TFIM L=8: E0 equals the free-fermion sum'); }
{ const a = S.analyse(mk(0.5, 16, true, { Jx: 0, Jy: 0, Jz: -4, hx: -2 }), { k: 2, ent: true }); near(a.e0, -20.404594474756657, 1e-8, 'TFIM L=16 critical: E0 equals free fermions (Lanczos, 65536 states)');
  near(a.gap, 0.0982537, 1e-6, 'TFIM L=16 critical: gap equals 2(eps1 - eps0)'); ok(Math.abs(a.central.c - 0.5) < 0.04, `TFIM critical central charge about 1/2 (fit ${a.central.c.toFixed(3)})`); }
// 4 Bethe limit trend and conformal charge
{ const e = (L) => S.analyse(mk(0.5, L, true, { Jx: 1, Jy: 1, Jz: 1 }), { k: 1 }).e0PerSite, inf = 0.25 - Math.log(2);
  const corr = (L) => e(L) + Math.PI ** 2 / (12 * L * L); ok(Math.abs(corr(16) - inf) < 2e-4 && Math.abs(corr(16) - inf) < Math.abs(corr(8) - inf), `Heisenberg E0/L corrected for finite size approaches 1/4 - ln 2 (${corr(8).toFixed(5)}, ${corr(16).toFixed(5)}, limit ${inf.toFixed(5)})`); }
{ const a = S.analyse(mk(0.5, 16, true, { Jx: 1, Jy: 1, Jz: 0 }), { k: 1, ent: true }); ok(Math.abs(a.central.c - 1) < 0.1, `XX ring: central charge about 1 (fit ${a.central.c.toFixed(3)})`); }
// 5 Majumdar-Ghosh and level statistics
near(S.analyse(mk(0.5, 12, true, { Jx: 1, Jy: 1, Jz: 1, J2: 0.5 }), { k: 1 }).e0PerSite, -0.375, 1e-9, 'Majumdar-Ghosh point: E0/L = -3/8 exactly');
{ const r = S.analyse(mk(0.5, 12, false, { Jx: 1, Jy: 1, Jz: 0.5, J2: 0.5, hd: 0.9 }), { ratio: true, k: 1 }).ratio.value; ok(r > 0.48 && r < 0.56, `chaotic XXZ with defect: <r> = ${r.toFixed(3)} close to GOE 0.531`); }
// 6 dynamics: energy conserved, Neel start has <Sz_stagger> = 1/2 at t = 0 and 2-site exact oscillation
{ const q = S.quench(mk(0.5, 2, false, { Jx: 1, Jy: 1, Jz: 1 }), 'neel', 3, 6);
  // two sites: |ud> = (|T0> + |S>)/sqrt2 ; echo = cos^2((E_T - E_S) t/2) with gap 1 -> cos^2(t/2)
  ok(q.t.every((t, i) => Math.abs(q.loschmidt[i] - Math.cos(t / 2) ** 2) < 1e-9), 'two-site quench: Loschmidt echo = cos^2(t/2)'); }
{ const q = S.quench(mk(0.5, 8, true, { Jx: 1, Jy: 1, Jz: 1 }), 'neel', 4, 8); ok(Math.abs(q.energy[8] - q.energy[0]) < 1e-9 && Math.abs(q.stagger[0] - 0.5) < 1e-12, 'Neel quench: energy conserved and staggered Sz = 1/2 at t = 0'); }
// 7 edge cases
ok(S.validate(mk(0.5, 20, true, {})) !== '', 'too many sites is refused with a message'); ok(S.validate(mk(0.5, 2, true, {})) !== '', 'two-site ring is refused');
{ let msg = ''; try { S.analyse(mk(0.5, 4, false, { Jx: 1, Jy: 1, Jz: 1 }), { mz2: 3 }); } catch (e) { msg = e.message; } ok(msg.includes('not possible'), 'impossible Sz sector gives a message'); }
// 8 Pauli-sigma convention (fields and couplings as in papers), against numpy dense diagonalisation of H = sum J sigma sigma + h sum sigma
{ const sg = (Sp, L, pbc, p) => S.fromSigma(mk(Sp, L, pbc, p));
  const e = (m, k) => lowestAll(m, k);
  const a = e(sg(0.5, 8, false, { Jz: -1, hx: -1 }), 3); near(a[0], -9.8379514475, 1e-8, 'sigma units: open TFIM L = 8 at g = 1: E0 (numpy)'); near(a[2], -8.7432994872, 1e-8, '... and the third level');
  near(e(sg(0.5, 10, true, { Jz: -1, hx: -0.7 }), 2)[1], -11.2642726074, 1e-8, 'sigma units: TFIM ring L = 10, g = 0.7: first excited level');
  near(e(sg(0.5, 6, true, { Jx: 1, Jy: 1, Jz: 1, hz: 1 }), 1)[0], -11.2111025509, 1e-8, 'sigma units: Heisenberg ring N = 6 with field h = 1 on sigma_z: E0 (numpy; the VQE paper value -11.21110)');
  near(e(sg(0.5, 5, true, { Jx: 1, Jy: 1, Jz: 1, hz: 1 }), 1)[0], -8.472135955, 1e-8, 'sigma units: Heisenberg ring N = 5 with h = 1: -8.47214 (differs by exactly 1 from the field-free -7.47214)');
  near(e(sg(0.5, 6, false, { Jx: 1, Jy: 1, Jz: 0.8, hx: 0.3, hz: 0.5 }), 1)[0], -9.3219252002, 1e-8, 'sigma units: open XXZ chain with fields hx and hz: E0 (numpy)');
  const m0 = mk(0.5, 6, true, { Jx: 1, Jy: 1, Jz: 0.7, hx: 0.2, hz: -0.4, hd: 0.1 }), m1 = S.toSigma(S.fromSigma(m0)); ok(Object.keys(S.SIGMA_FACTOR).every((k) => Math.abs(m1[k] - m0[k]) < 1e-14), 'toSigma undoes fromSigma'); }
// 9 a z field: the automatic sector walks to the lowest-energy Sz block (not just Sz = 0 or 1/2)
{ const m = S.fromSigma(mk(0.5, 5, true, { Jx: 1, Jy: 1, Jz: 1, hz: 1 })); near(S.analyse(m, { k: 1 }).e0, -8.472135955, 1e-8, 'odd ring with hz = 1: automatic sector finds E0 = -8.47214 (Sz = -1/2), not the Sz = +1/2 value -6.47214');
  const m2 = S.fromSigma(mk(0.5, 5, true, { Jx: 1, Jy: 1, Jz: 1, hz: -1 })); near(S.analyse(m2, { k: 1 }).e0, -8.472135955, 1e-8, '... and the same for hz = -1 (mirror image)');
  for (const h of [0.3, 1.5, 3.2]) { const mm = S.fromSigma(mk(0.5, 8, true, { Jx: 1, Jy: 1, Jz: 1, hz: h })); near(S.analyse(mm, { k: 1 }).e0, lowestAll(mm, 1)[0], 1e-9, `ring of 8 with hz = ${h} (sigma units): automatic sector equals the minimum over all sectors`); }
  const m3 = mk(0.5, 8, true, { Jx: 1, Jy: 1, Jz: 1 }); near(S.analyse(m3, { k: 1 }).e0, lowestAll(m3, 1)[0], 1e-10, 'without a field the automatic sector is unchanged'); }
process.exit(fails ? 1 : 0);
