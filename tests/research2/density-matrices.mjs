// Checks for src/lib/sci/density-matrices.ts against numpy/scipy (partial trace, partial transpose, Wootters concurrence, scipy sqrtm fidelity, logm relative entropy). Run with `node tests/research2/density-matrices.mjs`.
import * as D from '../../src/lib/sci/density-matrices.ts';
import { readFileSync } from 'node:fs';
const ref = JSON.parse(readFileSync(new URL('./density-matrices.ref.json', import.meta.url)));
const B = D.LOGS.bits; let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg} (got ${a}, want ${b})`);
const ket = (txt) => D.buildState(txt, 'ket', D.parseList(txt).length);
const P = (id) => D.PRESETS.find((p) => p.id === id);
const build = (id) => { const p = P(id), dims = D.parseDims(p.dims); return { rho: D.buildState(p.text, p.mode, D.prod(dims)), dims }; };
// 1 Bell pair
{ const { rho, dims } = build('bell'), a = D.analyse(rho, dims, [0], B, null);
  near(a.sA, ref.bell.S_A, 1e-12, 'Bell: entropy of one qubit = 1 bit'); near(a.negativity, ref.bell.neg, 1e-12, 'Bell: negativity 1/2'); near(a.concurrence, ref.bell.C, 1e-12, 'Bell: concurrence 1'); near(a.purity, 1, 1e-12, 'Bell: pure'); near(a.entropy, 0, 1e-12, 'Bell: S(rho) = 0'); near(a.mutual, 2, 1e-12, 'Bell: mutual information 2 bits'); }
// 2 Werner p = 1/2 against numpy
{ const { rho, dims } = build('werner'), a = D.analyse(rho, dims, [0], B, D.identity(4).re.length ? D.scale(D.identity(4), 0.25) : null);
  near(a.entropy, ref.werner5.S, 1e-10, 'Werner 0.5: von Neumann entropy'); near(a.purity, ref.werner5.pur, 1e-12, 'Werner 0.5: purity 0.4375'); near(a.negativity, ref.werner5.neg, 1e-10, 'Werner 0.5: negativity 1/8'); near(a.concurrence, ref.werner5.C, 1e-6, 'Werner 0.5: concurrence (3p-1)/2 = 1/4');
  near(a.mutual, ref.werner5.I, 1e-10, 'Werner 0.5: mutual information'); near(a.relent, ref.werner5.Dmix, 1e-9, 'Werner 0.5: relative entropy to I/4 = log2 4 - S'); const bell = build('bell').rho; near(D.fidelity(rho, bell), ref.werner5.F_bell, 1e-6, 'Werner 0.5: fidelity with the Bell pair'); near(D.traceDistance(rho, bell), ref.werner5.T_bell, 1e-9, 'Werner 0.5: trace distance to the Bell pair'); }
// 3 separable Werner state has no entanglement
{ const { rho, dims } = build('werner-sep'), a = D.analyse(rho, dims, [0], B, null); near(a.negativity, 0, 1e-12, 'Werner 0.3: no negativity (PPT)'); near(a.concurrence, 0, 1e-8, 'Werner 0.3: concurrence 0'); ok(a.ppt, 'Werner 0.3 flagged as PPT'); }
// 4 three qubits: GHZ and W
{ const { rho, dims } = build('ghz'); near(D.analyse(rho, dims, [0], B, null).sA, ref.ghz.S1, 1e-12, 'GHZ: one qubit entropy 1 bit'); near(D.analyse(rho, dims, [0], B, null).negativity, ref.ghz.neg_1_23, 1e-12, 'GHZ: negativity 1 | 23 is 1/2');
  near(D.concurrence(D.partialTrace(rho, dims, [0, 1])), ref.ghz.C12, 1e-9, 'GHZ: pair concurrence 0 after tracing one qubit'); }
{ const { rho, dims } = build('w'); const r12 = D.partialTrace(rho, dims, [0, 1]);
  near(D.entropy(D.partialTrace(rho, dims, [0]), B), ref.w.S1, 1e-10, 'W: one-qubit entropy 0.9183 bits'); near(D.concurrence(r12), ref.w.C12, 1e-9, 'W: pair concurrence 2/3'); near(D.negativity(rho, dims, [0]), ref.w.neg_1_23, 1e-10, 'W: negativity 1 | 23'); near(D.negativity(r12, [2, 2], [0]), ref.w.neg12, 1e-10, 'W: pair negativity'); }
// 5 random full-rank pair of states vs scipy sqrtm / logm
{ const R = D.fromRows(ref.rand_R.map((r) => r.map((c) => [c[0], c[1]]))), Sg = D.fromRows(ref.rand_S.map((r) => r.map((c) => [c[0], c[1]]))), a = D.analyse(R, [2, 2], [0], B, Sg);
  near(a.entropy, ref.rand.S, 1e-10, 'random state: entropy'); near(a.purity, ref.rand.pur, 1e-12, 'random state: purity'); near(a.sA, ref.rand.SA, 1e-10, 'random state: S(A)'); near(a.sB, ref.rand.SB, 1e-10, 'random state: S(B)');
  near(a.concurrence, ref.rand.C, 1e-8, 'random state: concurrence (Wootters)'); near(a.negativity, ref.rand.neg, 1e-10, 'random state: negativity'); near(a.fidelity, ref.rand.F, 1e-8, 'random pair: fidelity (sqrtm)'); near(a.trace, ref.rand.T, 1e-10, 'random pair: trace distance'); near(a.relent, ref.rand.D, 1e-8, 'random pair: relative entropy (logm)'); }
// 6 channels
{ const { rho, dims } = build('bell');
  const a = D.applyChannel(rho, dims, 1, 'ampdamp', 0.36); near(D.concurrence(a), ref.bell_amp.C, 1e-6, 'amplitude damping p = 0.36: concurrence = sqrt(1-p) = 0.8'); near(D.negativity(a, dims, [0]), ref.bell_amp.neg, 1e-10, 'amplitude damping: negativity'); near(D.entropy(a, B), ref.bell_amp.S, 1e-8, 'amplitude damping: entropy'); near(D.purity(a), ref.bell_amp.pur, 1e-12, 'amplitude damping: purity');
  const d = D.applyChannel(rho, dims, 0, 'depolarising', 0.4); near(D.concurrence(d), ref.bell_dep.C, 1e-6, 'depolarising p = 0.4: concurrence 1 - p'); near(D.entropy(d, B), ref.bell_dep.S, 1e-9, 'depolarising: entropy'); near(D.fidelity(rho, d), ref.bell_dep.F, 1e-6, 'depolarising: fidelity with the input 1 - 3p/4');
  const k = ket('1, 1, 0, 1'), f = D.applyChannel(k, [2, 2], 1, 'dephasing', 0.2); near(D.fidelity(k, f), ref.dephase.F, 1e-6, 'dephasing: fidelity'); near(D.concurrence(f), ref.dephase.C, 1e-6, 'dephasing: concurrence'); near(D.trace(f), 1, 1e-12, 'channel keeps the trace 1'); }
// 7 qutrits, parser, errors, edge cases
{ const { rho, dims } = build('qutrit'), a = D.analyse(rho, dims, [0], B, null); near(a.sA, ref.qutrit.S, 1e-12, 'qutrits: entropy log2 3'); near(a.negativity, ref.qutrit.neg, 1e-12, 'qutrits: negativity (d-1)/2 = 1'); ok(a.concurrence === null, 'qutrits: no concurrence'); }
{ const c = D.parseComplex('exp(i*pi/4)/sqrt(2)'); near(c[0], 0.5, 1e-12, 'parser: exp(i pi/4)/sqrt 2 real part'); near(c[1], 0.5, 1e-12, 'parser: imaginary part'); const z = D.parseList('0.5-0.5i, 3i, 1/sqrt(2)'); ok(z.length === 3 && z[0][1] === -0.5 && z[1][1] === 3, 'parser: list of complex numbers'); }
for (const [txt, mode, n, want] of [['1, 0, 0', 'ket', 4, '4 amplitudes'], ['0 0 0 0', 'ket', 4, 'zero'], ['1 0\n0 1', 'rho', 4, '4 rows'], ['1 1\n0 0', 'rho', 2, 'not Hermitian'], ['2 0\n0 -1', 'rho', 2, 'negative eigenvalue'], ['1 0 0 foo', 'ket', 4, 'foo']]) {
  let msg = ''; try { D.buildState(txt, mode, n); } catch (e) { msg = e.message; } ok(msg.includes(want), `friendly error for "${txt.replace(/\n/g, '/')}": ${msg}`); }
{ let m = ''; try { D.parseDims('2 2 2 2 2 2 2'); } catch (e) { m = e.message; } ok(m.includes('up to 64'), 'too many levels gives a message'); }
// hermitian eigensolver with degeneracy
{ const A = D.scale(D.identity(3), 2); const e = D.eigH(A); near(e.values[0], 2, 1e-12, 'degenerate eigenvalues'); const U = e.U; const g = D.mul(D.dagger(U), U); near(g.re[0] + g.re[4] + g.re[8], 3, 1e-12, 'eigenvectors orthonormal'); }
const sw = D.channelSweep(build('bell').rho, [2, 2], [0], 1, 'ampdamp', B, 20); near(sw[20].concurrence, 0, 1e-6, 'sweep: Bell pair fully damped has no entanglement'); near(sw[0].purity, 1, 1e-12, 'sweep: p = 0 keeps the state');
// 8 wishlist 2026-12-08: both negativity conventions, three-tangle, quantum discord
// References: tests/research2/density-matrices-wish.ref.json, computed independently in python (scipy Nelder-Mead over the Bloch sphere for discord; Cayley hyperdeterminant 4|Det| for the three-tangle, Coffman-Kundu-Wootters 2000); closed forms: Luo (2008) PRA 77, 042303 for Bell-diagonal states; Werner state has c1 = c2 = c3 = -p.
const wish = JSON.parse(readFileSync(new URL('./density-matrices-wish.ref.json', import.meta.url)));
{ const { rho, dims } = build('werner'), a = D.analyse(rho, dims, [0], B, null);
  near(a.negFull, 0.25, 1e-10, 'Werner 0.5: ||rho^T||_1 - 1 = 2 x negativity = 1/4'); near(a.logNeg2, Math.log2(1.25), 1e-10, 'Werner 0.5: log2 ||rho^T||_1');
  near(D.traceNormPT(rho, dims, [0]), 1.25, 1e-10, 'Werner 0.5: trace norm of the partial transpose 1.25'); const bell = build('bell'); const b = D.analyse(bell.rho, bell.dims, [0], B, null);
  near(b.negFull, 1, 1e-12, 'Bell: full-excess negativity 1'); near(b.logNeg2, 1, 1e-12, 'Bell: log negativity 1 bit'); }
{ const g = build('ghz'), w = build('w'), tg = D.threeTangle(g.rho, g.dims), tw = D.threeTangle(w.rho, w.dims);
  near(tg.tau, wish.tau.ghz, 1e-10, 'GHZ: three-tangle 1'); near(tg.tau, 1, 1e-10, 'GHZ: three-tangle equals 1 exactly'); near(tw.tau, 0, 1e-9, 'W: three-tangle 0');
  near(tw.c2[0], 8 / 9, 1e-10, 'W: C^2_A(BC) = 8/9'); near(tw.pair[0], 2 / 3, 1e-9, 'W: pair concurrence 2/3 (so 4/9 + 4/9 = 8/9)');
  wish.tau.states.forEach((st, i) => { const rho = D.outer(st.re.map((x, k) => [x, st.im[k]])); near(D.threeTangle(rho, [2, 2, 2]).tau, st.tau, 5e-8, `random pure state ${i + 1}: three-tangle vs hyperdeterminant`); });
  const m = D.scale(D.identity(8), 1 / 8); let msg = ''; try { D.threeTangle(m, [2, 2, 2]); } catch (e) { msg = e.message; } ok(msg.includes('pure'), 'three-tangle of a mixed state gives a friendly message'); }
for (const p of ['0.3', '0.5', '0.9', '1']) { const pp = Number(p), rho = D.buildState(`${(1 - pp) / 4} 0 0 0\n0 ${(1 + pp) / 4} ${-pp / 2} 0\n0 ${-pp / 2} ${(1 + pp) / 4} 0\n0 0 0 ${(1 - pp) / 4}`, 'rho', 4);
  near(D.discord(rho, 2, B).discord, wish.werner[p === '1' ? '1.0' : p], 1e-7, `Werner p = ${p}: discord vs scipy`); near(D.discordBellDiagonal(-pp, -pp, -pp), wish.werner[p === '1' ? '1.0' : p], 1e-9, `Werner p = ${p}: Luo closed form vs scipy`); near(D.discord(rho, 2, B).discord, D.discordBellDiagonal(-pp, -pp, -pp), 1e-7, `Werner p = ${p}: discord vs closed form`); }
for (const t of wish.bd) { const [c1, c2, c3] = t.c, q = (x) => x / 4, rho = D.zeros(4), set = (i, j, v) => { rho.re[i * 4 + j] = v; };
  // (I + c1 XX + c2 YY + c3 ZZ)/4 in the basis 00 01 10 11
  set(0, 0, q(1 + c3)); set(1, 1, q(1 - c3)); set(2, 2, q(1 - c3)); set(3, 3, q(1 + c3)); set(0, 3, q(c1 - c2)); set(3, 0, q(c1 - c2)); set(1, 2, q(c1 + c2)); set(2, 1, q(c1 + c2));
  near(D.discord(rho, 2, B).discord, t.d, 1e-7, `Bell-diagonal ${t.c}: discord vs scipy`); near(D.discord(rho, 2, B).discord, D.discordBellDiagonal(c1, c2, c3), 1e-7, `Bell-diagonal ${t.c}: discord vs Luo closed form`); near(D.discord(rho, 1, B).discord, t.d, 1e-7, `Bell-diagonal ${t.c}: symmetric, measuring A gives the same`); }
wish.rand.forEach((r, i) => { const rho = D.fromRows(r.re.map((row, a) => row.map((x, b) => [x, r.im[a][b]]))); near(D.discord(rho, 2, B).discord, r.dB, 2e-7, `random state ${i + 1}: discord, measuring B`); near(D.discord(rho, 1, B).discord, r.dA, 2e-7, `random state ${i + 1}: discord, measuring A`); });
{ const bell = build('bell'); near(D.discord(bell.rho, 2, B).discord, 1, 1e-8, 'Bell pair: discord 1 bit'); const cl = build('classical'); near(D.discord(cl.rho, 2, B).discord, 0, 1e-8, 'classically correlated state: discord 0'); const pr = build('product'); near(D.discord(pr.rho, 2, B).discord, 0, 1e-8, 'product state: discord 0'); }
// 9 (#154, #155) Horodecki CHSH parameter and the documented three-tangle floor
{ const bell = build('bell').rho; near(D.horodeckiCHSH(bell).chsh, 2 * Math.SQRT2, 1e-12, 'CHSH: Bell pair reaches the Tsirelson bound 2 sqrt 2');
  near(D.CHSH_TSIRELSON, 2.8284271247461903, 1e-15, 'Tsirelson bound constant'); ok(D.horodeckiCHSH(bell).violates, 'CHSH: Bell pair violates the classical bound 2');
  const mix = D.add(D.scale(bell, 0.85), D.outer([[0, 0], [1, 0], [0, 0], [0, 0]]), 0.15); near(D.horodeckiCHSH(mix).chsh, 2.4041630560342617, 1e-12, 'CHSH: 0.85 Bell + 0.15 |01><01| matches numpy (R^T R eigenvalues 0.7225, 0.7225, 0.49)');
  const prod = D.outer([[1, 0], [0, 0], [0, 0], [0, 0]]); near(D.horodeckiCHSH(prod).chsh, 2, 1e-12, '|00> gives CHSH 2: sits exactly on the classical bound'); ok(!D.horodeckiCHSH(prod).violates, '|00> does not violate');
  for (const pw of [0.3, 0.5, 0.9]) { const wr = D.buildState(`${(1 - pw) / 4} 0 0 0\n0 ${(1 + pw) / 4} ${-pw / 2} 0\n0 ${-pw / 2} ${(1 + pw) / 4} 0\n0 0 0 ${(1 - pw) / 4}`, 'rho', 4); near(D.horodeckiCHSH(wr).chsh, 2 * Math.SQRT2 * pw, 1e-12, `CHSH: Werner p = ${pw} is 2 sqrt 2 p`); }
  const rnd = D.buildState('0.29476917920857321 0.11203848839451389-0.028971929321215197i 0.16848311899833915-0.055728131198565872i 0.094649008153146003-0.051286275502641671i\n0.11203848839451389+0.028971929321215197i 0.28997178226530496 0.1481031218652725+0.04599657977788895i 0.13136625821377668+0.038328197516153316i\n0.16848311899833915+0.055728131198565872i 0.1481031218652725-0.04599657977788895i 0.2742967279046481 0.17285918415308479+0.030578628402190739i\n0.094649008153146003+0.051286275502641671i 0.13136625821377668-0.038328197516153316i 0.17285918415308479-0.030578628402190739i 0.14096231062147382', 'rho', 4);
  near(D.horodeckiCHSH(rnd).chsh, 1.1633505259948085, 1e-9, 'CHSH: random mixed state vs numpy (seed 7)');
  let threw = false; try { D.horodeckiCHSH(D.identity(8)); } catch (e) { threw = true; } ok(threw, 'CHSH needs two qubits');
  const w = build('w'), tw = D.threeTangle(w.rho, w.dims); ok(tw.zero && tw.tau === 0 && Math.abs(tw.tauRaw) <= 1e-7 && tw.tol === 1e-7, `three-tangle of W: reported 0 within ${tw.tol}, raw value ${tw.tauRaw} kept`);
  const g = build('ghz'), tg = D.threeTangle(g.rho, g.dims); ok(!tg.zero && Math.abs(tg.tauRaw - 1) < 1e-10, 'three-tangle of GHZ is not flagged as zero'); }
if (fails) { console.log(`${fails} FAILED`); process.exit(1); } console.log('all passed');
