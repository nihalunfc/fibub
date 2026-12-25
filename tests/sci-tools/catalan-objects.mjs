// #T1683 Catalan objects. Checks of the Catalan numbers, the Dyck-word-to-triangulation chain, the Narayana
// refinement and the Fuss-Catalan formula.
import { binom, catalan, dyckAll, isDyck, tree, triangulation, diagonals, validTriangulation, narayana, peaks, chords, noCrossing, ballotAhead, ballotLevel, ratio, ratioSeries } from '../../src/lib/sci/catalan-objects.ts';

const fuss = (m, n) => binom((m + 1) * n, n) / BigInt(m * n + 1);
// Rooted (m+1)-ary trees with n internal nodes, counted by plain recursion with no closed form in sight.
const aryCount = (deg, n) => {
  const memo = new Map();
  const f = (k) => {
    if (k === 0) return 1n;
    if (memo.has(k)) return memo.get(k);
    let s = 0n;
    const walk = (left, slots, prod) => { if (slots === 0) { if (left === 0) s += prod; return; } for (let a = 0; a <= left; a++) walk(left - a, slots - 1, prod * f(a)); };
    walk(k - 1, deg, 1n); memo.set(k, s); return s;
  };
  return f(n);
};

export default async (check, h) => {
  // Added 2026-12-08 with /blog/discoveries/fuss-catalan-polygon-dissections/ (Selim, Saracevic, Stosic, Aydin
  // and Zajmovic 2025, Mathematics 13(23): 3837, doi:10.3390/math13233837).
  check('cat: C(0..8)', [0, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => String(catalan(n))).join() === '1,1,2,5,14,42,132,429,1430');
  check('cat: C(30) = 3814986502092304', catalan(30) === 3814986502092304n);

  // The paper's Fuss-Catalan formula must collapse to the Catalan numbers at m = 1, as an identity.
  let fussBad = 0;
  for (let n = 0; n <= 40; n++) if (fuss(1, n) !== catalan(n)) fussBad++;
  check('cat: Fuss-Catalan binom((m+1)n,n)/(mn+1) at m = 1 is Catalan, n = 0..40', fussBad === 0);
  // and agree with an independent count of the (m+1)-ary trees the paper backtracks over.
  for (const m of [2, 3]) {
    let bad = 0;
    for (let n = 1; n <= 6; n++) if (fuss(m, n) !== aryCount(m + 1, n)) bad++;
    check(`cat: Fuss-Catalan m = ${m} matches the (m+1)-ary tree recursion, n = 1..6`, bad === 0);
  }
  check('cat: quadrangulations of a 12-gon = binom(15,5)/11 = 273', fuss(2, 5) === 273n);

  // The whole chain, exhaustively: every Dyck word becomes a distinct valid triangulation of the (n+2)-gon.
  for (let n = 1; n <= 8; n++) {
    const W = dyckAll(n), tris = W.map((w) => triangulation(tree(w)));
    const keys = new Set(tris.map((t) => diagonals(t, n).map((d) => d.join('-')).sort().join(' ')));
    check(`cat: n = ${n}: C(n) Dyck words, all valid, all distinct, n-1 diagonals each`,
      BigInt(W.length) === catalan(n) && W.every(isDyck) && tris.every((t) => validTriangulation(t, n))
      && BigInt(keys.size) === catalan(n) && tris.every((t) => diagonals(t, n).length === n - 1)
      && W.every((w) => noCrossing(chords(w))));
  }

  // The Narayana refinement the paper does not use: triangulations by number of ears.
  for (const n of [4, 6, 8]) {
    const hist = new Array(n).fill(0);
    for (const w of dyckAll(n)) hist[peaks(w) - 1]++;
    const nar = Array.from({ length: n }, (_, i) => Number(narayana(n, i + 1)));
    check(`cat: ears of all triangulations at n = ${n} are the Narayana numbers, summing to C(n)`,
      hist.join() === nar.join() && BigInt(hist.reduce((a, b) => a + b, 0)) === catalan(n));
  }
  check('cat: Narayana row for n = 8', Array.from({ length: 8 }, (_, i) => String(narayana(8, i + 1))).join() === '1,28,196,490,490,196,28,1');

  // Ballot counts, and the asymptotic ratio where it is still finite.
  check('cat: ballot A=5 B=3 always ahead, and A=B=4 never behind, are both C(4)', ballotAhead(5, 3) === 14n && ballotLevel(4, 4) === 14n);
  h.rel('cat: exact / asymptotic ratio at n = 200', ratio(200), ratioSeries(200), 2e-4);
  check('cat: the ratio helper gives NaN once C(n) leaves the double range (n = 520)', Number.isNaN(ratio(520)) && !Number.isNaN(ratio(519)));
};
