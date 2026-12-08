// #546 knot and braid diagram drawer: maths checks. Reference Alexander polynomials made with sympy by a different
// route: the UNreduced Burau matrices [[1 − t, t], [1, 0]], det of I − ψ(β) with its last row and column deleted
// (exact rational functions), for the named knots and 25 random braids on 2 to 5 strands (random.seed(546)).
// The named values also match the standard knot tables (trefoil t − 1 + t⁻¹, figure-eight −t + 3 − t⁻¹, 5_2
// 2t − 3 + 2t⁻¹, 6_1 −2t + 5 − 2t⁻¹, T(3,4) t³ − t² + 1 − t⁻² + t⁻³, Hopf link t − 1).
import { parseBraid, wordText, permutation, components, writhe, freeReduce, linking, alexander, alexanderForms, lpText, lp, mul, div, det, burau, evalUnit, NAMED } from '../../src/lib/sci/braids.ts';

const REF = [[2, [1], [0, [1]]], [2, [1, 1, 1], [-1, [1, -1, 1]]], [3, [1, -2, 1, -2], [-1, [-1, 3, -1]]], [2, [1, 1, 1, 1, 1], [-2, [1, -1, 1, -1, 1]]], [3, [1, 1, 1, 2, -1, 2], [-1, [2, -3, 2]]], [4, [1, 1, 2, -1, -3, 2, -3], [-1, [-2, 5, -2]]], [3, [1, 1, 1, -2, 1, -2], [-2, [-1, 3, -3, 3, -1]]], [3, [1, 1, -2, 1, -2, -2], [-2, [1, -3, 5, -3, 1]]], [2, [1, 1, 1, 1, 1, 1, 1], [-3, [1, -1, 1, -1, 1, -1, 1]]], [3, [1, 2, 1, 2, 1, 2, 1, 2], [-3, [1, -1, 0, 1, 0, -1, 1]]], [2, [1, 1], [0, [-1, 1]]], [2, [1, 1, 1, 1], [0, [-1, 1, -1, 1]]], [3, [1, -2, 1, -2, 1, -2], [0, [1, -4, 6, -4, 1]]], [2, [-1, 1, -1, -1, 1], [0, [1]]], [4, [3], [0, []]], [3, [2, 1, -1, 2, 2, -2], [0, []]], [4, [-3, -1], [0, []]], [3, [2, -1, 2, 1, 2, 1, -1, 2, -1, -2, 1, 2], [0, [1, -2, 1]]], [5, [1], [0, []]], [3, [-2, 2, 2], [0, []]], [2, [1, 1, -1], [0, [1]]], [2, [1, -1, 1, 1, 1, -1, -1, -1, 1], [0, [1]]], [4, [1, 3, 1, -3, 3, 1], [0, []]], [2, [-1, -1, 1, 1, -1, -1], [0, [-1, 1]]], [4, [-1, 1, -3, 3, 1, 1, -2], [0, []]], [5, [-2], [0, []]], [5, [1, -2, -2, -3, 2, -2, 3, -4, -2, 4], [0, []]], [3, [-1, -1, -2, -1, 1, 1, 1], [0, []]], [2, [1, -1, -1, -1, -1, -1, -1, -1, -1], [-3, [1, -1, 1, -1, 1, -1, 1]]], [2, [-1], [0, [1]]], [4, [1, 3, -2, 1, -1, 2, -2, -3, -3, -3], [0, [-1, 1]]], [2, [1, 1, 1, 1, 1], [-2, [1, -1, 1, -1, 1]]], [5, [-3, 1, -1, -1, -3, 3, -2, 2, -2, -1, 1], [0, []]], [3, [-1, -1, 2, 2, 2, -2, 2, -1, -2, -1, 2], [0, [-1, 2, -2, 1]]], [3, [2, 2, -1, -1, 2, 1, -1, 2, -2], [0, [-1, 2, -2, 1]]], [3, [-2, -2], [0, []]], [2, [1, 1, 1, -1, 1, -1, 1, -1, 1, -1], [0, [-1, 1]]], [2, [1], [0, [1]]]];

export default async (check) => {
  const same = (D, [lo, c]) => (c.length === 0 ? D.c.length === 0 : D.lo === lo && D.c.length === c.length && D.c.every((x, k) => x === BigInt(c[k])));
  { const bad = REF.filter(([n, w, ref]) => !same(alexander({ n, word: w }), ref)); check(`braids: Alexander polynomial agrees with sympy (unreduced Burau) on ${REF.length} braids ${bad.map((b) => b[1].join(' ')).join(' | ')}`, bad.length === 0); }
  const T = Object.fromEntries(NAMED.map((k) => [k.id, lpText(alexander(parseBraid(k.word)))]));
  check('braids: named table values', T['0_1'] === '1' && T['3_1'] === 't − 1 + t^-1' && T['4_1'] === '−t + 3 − t^-1' && T['5_2'] === '2t − 3 + 2t^-1' && T['6_1'] === '−2t + 5 − 2t^-1' && T['8_19'] === 't^3 − t^2 + 1 − t^-2 + t^-3' && T['L2a1'] === 't − 1' && T['L6a4'] === 't^4 − 4t^3 + 6t^2 − 4t + 1');
  check('braids: knot determinants |Δ(−1)|: trefoil 3, figure-eight 5, 5_2 7, 6_1 9', [['3_1', 3n], ['4_1', 5n], ['5_2', 7n], ['6_1', 9n]].every(([id, d]) => { const v = evalUnit(alexander(parseBraid(NAMED.find((k) => k.id === id).word)), -1n); return (v < 0n ? -v : v) === d; }));
  // Reading words.
  check('braids: reads σ1 σ2^-1, s1 s2^-1, σ₁σ₂⁻¹, 1 -2, a B', ['σ1 σ2^-1', 's1 s2^-1', 'σ₁σ₂⁻¹', '1 -2', 'a B', 'σ_1 σ_2^{-1}'].every((s) => parseBraid(s).word.join() === '1,-2'));
  check('braids: powers and brackets: (σ1 σ2^-1)^2 and (σ1 σ2)^-1', parseBraid('(σ1 σ2^-1)^2').word.join() === '1,-2,1,-2' && parseBraid('(σ1 σ2)^-1').word.join() === '-2,-1' && parseBraid('σ1^-3').word.join() === '-1,-1,-1');
  check('braids: strands from the word or set higher', parseBraid('σ3').n === 4 && parseBraid('σ1', 5).n === 5 && parseBraid('a').n === 2);
  { let ok = 0; for (const bad of ['', 'σ0', 'x?', '(σ1', 'σ1)', 'σ12']) { try { parseBraid(bad); } catch { ok++; } } check('braids: bad words rejected (empty, σ0, junk, brackets, too many strands)', ok === 6); }
  // Invariants.
  { const b = parseBraid('σ1 σ2^-1 σ1 σ2^-1'); check('braids: figure-eight: 4 crossings, writhe 0, one component, permutation', b.word.length === 4 && writhe(b) === 0 && components(b).length === 1 && permutation(b).join() === '1,2,0'); }
  { const b = parseBraid('σ1^2'); check('braids: Hopf link: 2 components, linking number 1', components(b).length === 2 && linking(b)[0][1] === 1); }
  check('braids: Borromean rings: 3 components, pairwise linking 0', (() => { const b = parseBraid('(σ1 σ2^-1)^3'), L = linking(b); return components(b).length === 3 && L.flat().every((v) => v === 0); })());
  check('braids: free reduction', freeReduce([1, 2, -2, -1, 3]).join() === '3' && freeReduce([-1, 2, 1], true).join() === '2');
  check('braids: word text', wordText([1, -2]) === 'σ1 σ2⁻¹');
  // Polynomial arithmetic and Burau.
  check('braids: exact polynomial division (t^3 − 1)/(t − 1) = t^2 + t + 1', lpText(div(lp([-1, 0, 0, 1]), lp([-1, 1]))) === 't^2 + t + 1');
  check('braids: Burau of σ1σ1⁻¹ is the identity', (() => { const B = burau(parseBraid('σ1 σ2 σ1^-1 σ2^-1 σ2 σ1 σ2^-1 σ1^-1')); return B.every((r, i) => r.every((e, j) => lpText(e) === (i === j ? '1' : '0'))); })());
  check('braids: braid relation σ1σ2σ1 = σ2σ1σ2 in Burau', (() => { const a = burau(parseBraid('σ1 σ2 σ1')), b = burau(parseBraid('σ2 σ1 σ2')); return a.every((r, i) => r.every((e, j) => lpText(e) === lpText(b[i][j]))); })());
  check('braids: determinant of a polynomial matrix', lpText(det([[lp([1, 1]), lp([2])], [lp([1]), lp([0, 1])]])) === 't^2 + t − 2');
  check('braids: product', lpText(mul(lp([1, -1]), lp([1, 1]))) === '−t^2 + 1');
  // Paper test, 2026-12-08: Chbili, N. (2024), "The Fox Trapezoidal Conjecture for Alternating Knots",
  // Symmetry 16(4): 495, doi:10.3390/sym16040495 (CC BY 4.0). Its Figure 2 prints the Alexander polynomial of
  // the weaving knot W(3,5) = 10_123, the closure of (sigma1 sigma2^-1)^5. Determinants are pinned to L_n^2
  // (Lucas numbers from their own recurrence, OEIS A000032), never to a decimal.
  {
    const coeffs = (w) => alexander(parseBraid(w)).c.map(Number);
    const w5 = parseBraid('(\u03c31 \u03c32^-1)^5');
    check('braids: W(3,5) is a knot with 10 crossings and writhe 0', components(w5).length === 1 && w5.word.length === 10 && writhe(w5) === 0);
    check('braids: W(3,5) Alexander coefficients are the published 1,-6,15,-24,29,-24,15,-6,1',
      coeffs('(\u03c31 \u03c32^-1)^5').join() === '1,-6,15,-24,29,-24,15,-6,1');
    check('braids: W(3,5) degree 4, so Murasugi gives genus 4 for 10_123', (coeffs('(\u03c31 \u03c32^-1)^5').length - 1) / 2 === 4);
    check('braids: W(3,7) Alexander coefficients 1,-8,28,-62,104,-140,155,...',
      coeffs('(\u03c31 \u03c32^-1)^7').join() === '1,-8,28,-62,104,-140,155,-140,104,-62,28,-8,1');
    const L = [2n, 1n]; for (let i = 2; i <= 14; i++) L.push(L[i - 1] + L[i - 2]);
    const dets = [5, 7, 11, 13].map((n) => { const v = evalUnit(alexander(parseBraid(`(\u03c31 \u03c32^-1)^${n}`)), -1n); return v < 0n ? -v : v; });
    check('braids: det W(3,n) = L_n^2 for n = 5, 7, 11, 13 (121, 841, 39601, 271441)',
      dets.every((d, k) => { const n = [5, 7, 11, 13][k]; return d === L[n] * L[n]; }));
    // The three conditions the survey discusses, on |a_i|: alternating signs (Murasugi), Fox's trapezoid and
    // Stoimenow log-concavity. Every alternating knot in the table passes; the non-alternating 8_19 must fail.
    const pass = (c) => {
      const a = c.map(Math.abs), mx = Math.max(...a), f = a.indexOf(mx), l = a.lastIndexOf(mx);
      const alt = c.every((x, i) => i === 0 || x * c[i - 1] < 0);
      const trap = a.every((x, i) => (i === 0 || i > f ? true : x > a[i - 1])) && a.every((x, i) => (i <= l ? true : x < a[i - 1])) && a.slice(f, l + 1).every((x) => x === mx);
      const log = a.every((x, i) => i === 0 || i === a.length - 1 || x * x >= a[i - 1] * a[i + 1]);
      return alt && trap && log;
    };
    const altIds = ['3_1', '4_1', '5_1', '5_2', '6_1', '6_2', '6_3', '7_1'];
    check('braids: Fox trapezoid and log-concavity hold for every alternating knot in the table',
      altIds.every((id) => pass(coeffs(NAMED.find((k) => k.id === id).word))));
    check('braids: W(3,n) passes all three conditions with a plateau of exactly 1, n = 5..25',
      [5, 7, 11, 13, 17, 19, 23, 25].every((n) => { const c = coeffs(`(\u03c31 \u03c32^-1)^${n}`); const a = c.map(Math.abs), mx = Math.max(...a); return pass(c) && a.lastIndexOf(mx) === a.indexOf(mx); }));
    const c819 = coeffs(NAMED.find((k) => k.id === '8_19').word);
    check('braids: the non-alternating 8_19 has an interior zero and fails all three (the control)',
      c819.slice(1, -1).includes(0) && !pass(c819));
  }

  // ---- #177 conventions, #178 more named knots. Each added knot is checked by two routes that share no code with the Burau computation:
  //  (a) a Kauffman-bracket STATE SUM written below (Temperley-Lieb loops by union-find), giving the Jones polynomial V(t) = (-A^3)^(-writhe) <D>, t = A^-4;
  //  (b) a closed form: the torus-knot formulas for Delta and V, or the twist-knot Conway polynomial 1 + k z^2 (derived from the skein relation), or Jones of the 4-plat [m,1,1].
  {
    const mp = (a, b) => { const r = new Map(); for (const [e1, c1] of a) for (const [e2, c2] of b) { const e = e1 + e2, v = (r.get(e) || 0n) + c1 * c2; if (v === 0n) r.delete(e); else r.set(e, v); } return r; };
    const ma = (a, b) => { const r = new Map(a); for (const [e, c] of b) { const v = (r.get(e) || 0n) + c; if (v === 0n) r.delete(e); else r.set(e, v); } return r; };
    const dd = new Map([[2, -1n], [-2, -1n]]); const dpow = [new Map([[0, 1n]])]; const dp = (k) => { while (dpow.length <= k) dpow.push(mp(dpow[dpow.length - 1], dd)); return dpow[k]; };
    const bracket = (n, word, closure = 'braid') => {
      const L = word.length; let tot = new Map();
      for (let st = 0; st < (1 << L); st++) {
        const par = Array.from({ length: (L + 1) * n }, (_, i) => i); const find = (x) => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; }; const uni = (a, b) => { a = find(a); b = find(b); if (a !== b) par[a] = b; };
        let a = 0, b = 0;
        for (let l = 0; l < L; l++) { const g = word[l], i = Math.abs(g) - 1, bit = (st >> l) & 1, ident = (g > 0) === (bit === 0); if (bit === 0) a++; else b++;
          for (let j = 0; j < n; j++) if (j !== i && j !== i + 1) uni(l * n + j, (l + 1) * n + j);
          if (ident) { uni(l * n + i, (l + 1) * n + i); uni(l * n + i + 1, (l + 1) * n + i + 1); } else { uni(l * n + i, l * n + i + 1); uni((l + 1) * n + i, (l + 1) * n + i + 1); } }
        if (closure === 'braid') for (let j = 0; j < n; j++) uni(j, L * n + j); else for (let j = 0; j < n; j += 2) { uni(j, j + 1); uni(L * n + j, L * n + j + 1); }
        const roots = new Set(); for (let x = 0; x < (L + 1) * n; x++) roots.add(find(x));
        tot = ma(tot, mp(new Map([[a - b, 1n]]), dp(roots.size - 1)));
      }
      return tot;
    };
    // Jones polynomial of a closed braid as a Map t-exponent -> coefficient
    const jonesOf = (b) => { const w = writhe(b), f = new Map([[-3 * w, w % 2 ? -1n : 1n]]), g = mp(f, bracket(b.n, b.word)), V = new Map(); for (const [e, c] of g) { if (e % 4 !== 0) return null; V.set(-e / 4, c); } return V; };
    const seq = (V) => { const ks = [...V.keys()], lo = Math.min(...ks), hi = Math.max(...ks); return Array.from({ length: hi - lo + 1 }, (_, i) => Number(V.get(lo + i) || 0n)); };
    const sameSeq = (x, y) => x.join() === y.join() || x.join() === [...y].reverse().join();
    const vAt = (V, t) => { let r = 0; for (const [e, c] of V) r += Number(c) * t ** e; return r; };
    const spanOf = (V) => Math.max(...V.keys()) - Math.min(...V.keys());
    // plat sequence of the 4-plat [a1, a2, ...] = sigma2^a1 sigma1^-a2 sigma2^a3 ... with caps on (1,2),(3,4) at both ends; the Jones polynomial is fixed up to the writhe by V(1) = 1 and integer powers of t
    const platSeq = (...a) => { const w = []; a.forEach((x, i) => { for (let k = 0; k < x; k++) w.push(i % 2 === 0 ? 2 : -1); }); const br = bracket(4, w, 'plat');
      for (let sh = 0; sh < 4; sh++) for (const sg of [1n, -1n]) { const m = new Map(); let ok = true; for (const [e, c] of br) { const e2 = e + sh; if (((e2 % 4) + 4) % 4 !== 0) { ok = false; break; } m.set(e2 / 4, c * sg); } if (ok && [...m.values()].reduce((x, y) => x + y, 0n) === 1n) return seq(m); } return null; };
    const knotOf = (id) => { const k = NAMED.find((x) => x.id === id); const b = parseBraid(k.word); return { k, b, D: alexander(b), V: jonesOf(b) }; };
    const coeffs = (D) => D.c.map(Number);
    const polyDiv = (num, den) => { const out = []; const r = num.slice(); for (let i = r.length - den.length; i >= 0; i--) { const q = r[i + den.length - 1] / den[den.length - 1]; out[i] = q; for (let j = 0; j < den.length; j++) r[i + j] -= q * den[j]; } return { q: out, rem: r.every((x) => x === 0) }; };
    const pm = (a, b) => { const r = new Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { r[i + j] += x * y; })); return r; };
    const mono = (n, c = 1) => { const r = new Array(n + 1).fill(0); r[n] = c; r[0] = -1; return r; }; // t^n - 1
    const added = ['7_2', '9_1', 'T2_11', '10_124', 'T3_7', 'T4_5', 'alt8-4112', 'alt10-4114', 'alt12-4134', 'alt12-5115', 'alt12-132141', 'alt12-312213'];
    check('braids: all twelve added named knots are in the table and are knots (one component)', added.every((id) => { const k = NAMED.find((x) => x.id === id); return k && components(parseBraid(k.word)).length === 1; }));
    check('braids: ids in the named table are unique', new Set(NAMED.map((k) => k.id)).size === NAMED.length);
    // every added knot: Delta(1) = 1, symmetric, Jones V(1) = 1, |V(-1)| = |Delta(-1)| (two algorithms), and no two share a Delta
    check('braids: added knots: Delta(1) = 1, Delta symmetric, V(1) = 1 and |V(-1)| = |Delta(-1)| from the independent bracket', added.every((id) => { const { D, V } = knotOf(id); return V && evalUnit(D, 1n) === 1n && D.c.every((x, i) => x === D.c[D.c.length - 1 - i]) && Math.abs(vAt(V, 1) - 1) < 1e-9 && Math.abs(Math.abs(vAt(V, -1)) - Math.abs(Number(evalUnit(D, -1n)))) < 1e-6; }));
    check('braids: added knots have pairwise different Alexander polynomials', new Set(added.map((id) => coeffs(knotOf(id).D).join())).size === added.length);
    // torus knots: Delta = (t^pq - 1)(t - 1) / ((t^p - 1)(t^q - 1)); V = t^((p-1)(q-1)/2) (1 - t^(p+1) - t^(q+1) + t^(p+q)) / (1 - t^2)
    for (const [id, p, q] of [['9_1', 2, 9], ['T2_11', 2, 11], ['10_124', 3, 5], ['T3_7', 3, 7], ['T4_5', 4, 5]]) {
      const { D, V } = knotOf(id), num = pm(mono(p * q), [-1, 1]), den = pm(mono(p), mono(q)), r = polyDiv(num, den);
      check(`braids: T(${p},${q}) Alexander polynomial equals (t^${p * q} - 1)(t - 1)/((t^${p} - 1)(t^${q} - 1))`, r.rem && coeffs(D).join() === r.q.join());
      const jn = new Array(p + q + 1).fill(0); jn[0] += 1; jn[p + 1] -= 1; jn[q + 1] -= 1; jn[p + q] += 1; const jr = polyDiv(jn, [-1, 0, 1]); // divide by t^2 - 1
      const wantSeq = jr.q.map((x) => -x); // sign: dividing by (t^2 - 1) gives the negative of dividing by (1 - t^2)
      check(`braids: T(${p},${q}) Jones polynomial from the bracket equals the closed form (up to mirror image)`, V && jr.rem && sameSeq(seq(V), wantSeq));
    }
    // twist knot 7_2: Conway 1 + 3 z^2 -> Delta = 3t - 5 + 3 t^-1; Jones equals that of the 4-plat [5,1,1] built from the continued fraction 5 + 1/2
    { const { D, V } = knotOf('7_2'); check('braids: 7_2 Alexander polynomial 3t - 5 + 3t^-1 (twist knot with 5 half-twists: Conway polynomial 1 + 3z^2)', coeffs(D).join() === '3,-5,3');
      check('braids: 7_2 Jones polynomial equals the 4-plat [5,1,1] built independently from the rational construction, span 7 = crossing number', V && sameSeq(seq(V), platSeq(5, 1, 1)) && spanOf(V) === 7); }
    // alternating 3-braids: reduced alternating diagram, so Jones span = crossings (Kauffman, Murasugi, Thistlethwaite) and span of Delta = crossings - 2 (3 Seifert circles); signs of Delta alternate
    for (const [id, c] of [['alt8-4112', 8], ['alt10-4114', 10], ['alt12-4134', 12], ['alt12-5115', 12], ['alt12-132141', 12], ['alt12-312213', 12]]) {
      const { b, D, V } = knotOf(id), a = coeffs(D);
      check(`braids: ${id} has ${c} crossings, Jones span ${c}, Delta span ${c - 2} and alternating coefficient signs`, b.word.length === c && V && spanOf(V) === c && a.length - 1 === c - 2 && a.every((x, i) => i === 0 || x * a[i - 1] < 0));
    }
    // standard (positive-power) form
    { const f = alexanderForms(parseBraid('σ1^3')), g = alexanderForms(parseBraid('σ1 σ2^-1 σ1 σ2^-1')), h = alexanderForms(parseBraid('σ1^2'));
      check('braids: alexanderForms: trefoil centred t - 1 + t^-1, standard t^2 - t + 1 (shift 1); figure-eight standard -t^2 + 3t - 1; Delta(1) = 1 both', lpText(f.centred) === 't − 1 + t^-1' && f.standard.lo === 0 && f.standard.c.join() === '1,-1,1' && f.shift === 1 && g.standard.c.join() === '-1,3,-1' && evalUnit(f.standard, 1n) === 1n && evalUnit(g.standard, 1n) === 1n);
      check('braids: alexanderForms: a link keeps its form (Hopf link t - 1, shift 0)', h.shift === 0 && h.standard.c.join() === h.centred.c.join()); }
  }
};
