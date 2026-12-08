// Checks for src/lib/sci/stabilizer-codes.ts: tableau against numpy state vectors, code properties, decoders on all
// weight-1 errors, the repetition code against its exact formula, and surface-code threshold trends.
// Run: node tests/research2/stabilizer-codes.mjs
import { readFileSync } from 'node:fs';
import * as S from '../../src/lib/sci/stabilizer-codes.ts';
import { minWeightPerfectMatching } from '../../src/lib/sci/stabilizer-codes-matching.ts';
const ref = JSON.parse(readFileSync(new URL('./stabilizer-codes.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, m) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${m}`); if (!c) fails++; };
// 1 tableau against numpy state vectors: <P> for every Pauli string
{ let bad = 0, total = 0;
  for (const c of ref) { const t = new S.Tableau(c.n), rand = S.rng(1); for (const [g, a, b] of c.gates) S.applyGate(t, { g, q: b === undefined ? [a] : [a, b] }, rand);
    const strs = ['']; for (let i = 0; i < c.n; i++) { const next = []; for (const s of strs) for (const ch of 'IXYZ') next.push(s + ch); strs.length = 0; strs.push(...next); }
    for (const p of strs) { total++; if (t.expectation(p) !== (c.nz[p] ?? 0)) bad++; } }
  ok(bad === 0, `tableau expectation values equal numpy state vectors for ${ref.length} random Clifford circuits (2 to 5 qubits, ${total} Pauli strings, ${bad} wrong)`); }
// 2 measurement statistics: Bell state gives equal outcomes, GHZ gives all equal, deterministic X|0>
{ const c = S.parseCircuit('H 0; CNOT 0 1; CNOT 1 2; M 0; M 1; M 2'); let eq = 0, ones = 0; for (let s = 0; s < 200; s++) { const r = S.runCircuit(c, s).measurements.map((m) => m.bit); if (r[0] === r[1] && r[1] === r[2]) eq++; ones += r[0]; } ok(eq === 200 && ones > 70 && ones < 130, `GHZ state: all three outcomes always equal and random (${ones}/200 ones)`);
  const t = S.runCircuit(S.parseCircuit('X 0; M 0'), 1).measurements[0].bit; ok(t === 1, 'X then measure gives 1 with no randomness'); }
// 3 code properties
for (const [c, d] of [[S.SHOR9, 3], [S.STEANE7, 3], [S.FIVE_QUBIT, 3], [S.repetitionCode(5), 5]]) { const v = S.verifyCode(c); ok(v.length === 0, `${c.id}: stabilizers commute, are independent and the logicals are valid`); ok(S.bruteDistance(c) === d, `${c.id}: brute-force distance is ${d}`); }
for (const d of [3, 5, 7, 9, 11]) { const c = S.surfaceCode(d); const dist = S.sectorsOf(c).map((s) => S.graphDistance(s.graph)); ok(S.verifyCode(c).length === 0 && c.stabs.length === d * d - 1 && dist[0] === d && dist[1] === d, `surface code d = ${d}: ${d * d - 1} independent commuting stabilizers, graph distance ${dist.join(' and ')}`); }
ok(S.bruteDistance(S.surfaceCode(3)) === 3, 'surface code d = 3: brute-force distance 3 over all Paulis');
// 4 blossom matching against brute force
{ let s = 99; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; let bad = 0;
  for (let k = 0; k < 150; k++) { const n = 2 * (1 + Math.floor(r() * 6)), w = Array.from({ length: n }, () => Array(n).fill(Infinity)), edges = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (r() < 0.8) { const x = 1 + Math.floor(r() * 9); w[i][j] = w[j][i] = x; edges.push([i, j, x]); }
    const memo = new Map(), f = (m) => { if (m === (1 << n) - 1) return 0; if (memo.has(m)) return memo.get(m); let i = 0; while ((m >> i) & 1) i++; let b = Infinity; for (let j = i + 1; j < n; j++) if (!((m >> j) & 1) && w[i][j] < Infinity) b = Math.min(b, w[i][j] + f(m | (1 << i) | (1 << j))); memo.set(m, b); return b; };
    const ref0 = f(0), mt = minWeightPerfectMatching(n, edges); if (ref0 === Infinity) { if (mt) bad++; continue; } if (!mt) { bad++; continue; } let tot = 0; for (let i = 0; i < n; i++) if (i < mt[i]) tot += w[i][mt[i]]; if (tot !== ref0) bad++; }
  ok(bad === 0, 'minimum-weight perfect matching (blossom) equals exhaustive search on 150 random graphs'); }
// 5 every weight-1 error is corrected by every decoder that applies
{ const cases = [[S.SHOR9, ['lookup']], [S.STEANE7, ['lookup']], [S.FIVE_QUBIT, ['lookup']], [S.repetitionCode(5), ['lookup', 'uf', 'mwpm']], [S.surfaceCode(3), ['lookup', 'uf', 'mwpm']], [S.surfaceCode(5), ['uf', 'mwpm']], [S.surfaceCode(7), ['uf', 'mwpm']]];
  for (const [c, decs] of cases) for (const dec of decs) { let bad = 0, cnt = 0; const T = dec === 'lookup' ? S.lookupTable(c) : null, secs = dec === 'lookup' ? null : S.sectorsOf(c), St = c.stabs.map(S.pauliFromString);
    for (let q = 0; q < c.n; q++) for (const ch of c.protect === 'X' ? 'X' : 'XYZ') { const e = S.pauliFromString('I'.repeat(c.n)); if (ch !== 'Z') e.x[q] = 1; if (ch !== 'X') e.z[q] = 1; cnt++;
      if (T) { const corr = S.lookupDecode(T, S.syndromeOf(c, e, St), c.n); if (S.isLogical(c, S.mul(e, corr)) || S.syndromeOf(c, S.mul(e, corr), St).some((v) => v)) bad++; }
      else { let fail = false; for (const sec of secs) { const v = sec.type === 'X' ? e.x : e.z, g = sec.graph, flip = new Uint8Array(g.nNodes); for (const ed of g.edges) if (v[ed.q]) { flip[ed.a] ^= 1; if (ed.b >= 0) flip[ed.b] ^= 1; } const defs = []; for (let i = 0; i < g.nNodes; i++) if (flip[i]) defs.push(i); const cr = S.decodeGraph(g, defs, dec); let par = 0; for (let i = 0; i < c.n; i++) par ^= (v[i] ^ cr[i]) & g.test[i]; if (par) fail = true; } if (fail) bad++; } }
    ok(bad === 0, `${c.id} (${c.n} qubits) ${dec} decoder corrects all ${cnt} single-qubit errors`); } }
// 6 repetition code logical error rate against the exact formula
{ for (const [n, p, dec] of [[5, 0.1, 'mwpm'], [5, 0.1, 'uf'], [5, 0.1, 'lookup'], [7, 0.2, 'mwpm']]) { const shots = 30000, r = S.runMC({ code: S.repetitionCode(n), noise: 'X', p, decoder: dec, shots, seed: 5 }), exact = S.repetitionAnalytic(n, p), sd = Math.sqrt((exact * (1 - exact)) / shots);
    ok(Math.abs(r.fails / shots - exact) < 4 * sd, `repetition n = ${n}, p = ${p}, ${dec}: Monte Carlo ${(r.fails / shots).toFixed(5)} equals the exact ${exact.toFixed(5)} within 4 sigma`); } }
ok(Math.abs(S.repetitionAnalytic(3, 0.1) - (3 * 0.01 * 0.9 + 0.001)) < 1e-15, 'repetition formula for n = 3: 3p^2(1-p) + p^3');
// 7 surface-code threshold, code capacity and phenomenological
{ const run = (d, p, noise, dec, shots, extra = {}) => S.runMC({ code: S.surfaceCode(d), noise, p, decoder: dec, shots, seed: 11 + d, ...extra }).fails / shots;
  const lo = [3, 5, 7].map((d) => run(d, 0.05, 'X', 'mwpm', 4000)), hi = [3, 5, 7].map((d) => run(d, 0.15, 'X', 'mwpm', 2000));
  ok(lo[0] > lo[1] && lo[1] > lo[2], `code capacity, MWPM, p = 5 %: logical error falls with distance (${lo.map((v) => v.toFixed(4)).join(', ')})`);
  ok(hi[0] < hi[1] && hi[1] < hi[2], `code capacity, MWPM, p = 15 %: logical error grows with distance (${hi.map((v) => v.toFixed(3)).join(', ')})`);
  const ps = [0.08, 0.09, 0.1, 0.11, 0.12, 0.13], a = ps.map((p) => run(5, p, 'X', 'mwpm', 3000)), b = ps.map((p) => run(9, p, 'X', 'mwpm', 1500)), x = S.crossing(ps, a, b);
  ok(x !== null && x > 0.09 && x < 0.12, `code capacity threshold (d = 5 against 9, MWPM) is near 10 % (found ${x === null ? 'none' : (100 * x).toFixed(1) + ' %'})`);
  const dec3 = [5, 7].map((d) => run(d, 0.015, 'phenom', 'mwpm', 1500)), dec4 = [5, 7].map((d) => run(d, 0.04, 'phenom', 'mwpm', 800));
  ok(dec3[0] > dec3[1], `phenomenological, MWPM, p = 1.5 %: d = 7 beats d = 5 (${dec3.map((v) => v.toFixed(3)).join(', ')})`);
  ok(dec4[0] < dec4[1], `phenomenological, MWPM, p = 4 %: d = 7 loses to d = 5 (${dec4.map((v) => v.toFixed(3)).join(', ')})`);
  const pp = [0.02, 0.025, 0.03, 0.035, 0.04], pa = pp.map((p) => run(5, p, 'phenom', 'mwpm', 2000)), pb = pp.map((p) => run(7, p, 'phenom', 'mwpm', 1200)), px = S.crossing(pp, pa, pb);
  ok(px !== null && px > 0.022 && px < 0.04, `phenomenological threshold (d = 5 against 7, MWPM, rounds = d) is about 3 % (found ${px === null ? 'none' : (100 * px).toFixed(1) + ' %'})`);
  const mw = run(5, 0.08, 'X', 'mwpm', 4000), uf = run(5, 0.08, 'X', 'uf', 4000); ok(mw <= uf * 1.1 + 0.005, `MWPM is at least as good as union-find at p = 8 % (${mw.toFixed(4)} against ${uf.toFixed(4)})`);
  const ufx = [3, 5, 7].map((d) => run(d, 0.04, 'X', 'uf', 4000)); ok(ufx[0] > ufx[2], `union-find below threshold improves with distance (${ufx.map((v) => v.toFixed(4)).join(', ')})`);
  const dp = [3, 5].map((d) => run(d, 0.08, 'dep', 'mwpm', 3000)); ok(dp[0] > dp[1], `depolarising noise at 8 %: d = 5 beats d = 3 (${dp.map((v) => v.toFixed(3)).join(', ')})`); }
// 8 tableau-based syndrome extraction agrees with the symplectic syndrome; encoded state survives corrected single errors
{ let bad = 0, cnt = 0, bad2 = 0;
  for (const c of [S.SHOR9, S.STEANE7, S.FIVE_QUBIT, S.repetitionCode(5)]) { const St = c.stabs.map(S.pauliFromString), T = S.lookupTable(c), r = S.rng(3);
    for (let k = 0; k < 12; k++) { const e = S.sampleError(c.n, 0.25, c.protect === 'X' ? 'X' : 'dep', r), { t, rand } = S.encodeTableau(c, k); S.applyPauli(t, e);
      const syn = c.stabs.map((s) => S.measurePauli(t, s, c.n, rand)), want = S.syndromeOf(c, e, St); cnt++; if (syn.some((v, i) => v !== want[i])) bad++; }
    for (let q = 0; q < c.n; q++) { const { t, rand } = S.encodeTableau(c, q + 100), e = S.pauliFromString('I'.repeat(c.n)); e.x[q] = 1; S.applyPauli(t, e); const syn = c.stabs.map((s) => S.measurePauli(t, s, c.n, rand)); S.applyPauli(t, S.lookupDecode(T, syn, c.n)); if (S.measurePauli(t, c.logZ, c.n, rand) !== 0) bad2++; } }
  ok(bad === 0, `syndromes measured with ancillas on the tableau equal the algebraic syndromes (${cnt} random errors on 4 codes)`); ok(bad2 === 0, 'encoded logical |0> survives every single bit flip after decoding (tableau run)'); }
// 9 edge cases and the same seed
{ let m = ''; try { S.surfaceCode(4); } catch (e) { m = e.message; } ok(m.includes('odd'), 'even surface distance gives a message'); m = ''; try { S.parseCircuit('H 0; FOO 1'); } catch (e) { m = e.message; } ok(m.includes('not a gate'), 'unknown gate gives a message'); m = ''; try { S.parseCircuit('CNOT 1 1'); } catch (e) { m = e.message; } ok(m.includes('differ'), 'CNOT on one qubit gives a message');
  const a = S.runMC({ code: S.surfaceCode(5), noise: 'dep', p: 0.1, decoder: 'uf', shots: 500, seed: 4 }), b = S.runMC({ code: S.surfaceCode(5), noise: 'dep', p: 0.1, decoder: 'uf', shots: 500, seed: 4 }); ok(a.fails === b.fails, 'the same seed gives the same Monte Carlo result');
  ok(S.runMC({ code: S.surfaceCode(3), noise: 'X', p: 0, decoder: 'mwpm', shots: 100, seed: 1 }).fails === 0, 'no noise, no logical errors'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); process.exit(fails ? 1 : 0);
