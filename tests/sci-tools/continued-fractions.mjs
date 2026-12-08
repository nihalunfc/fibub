// #T1368 Continued fractions. Reference values are exact: the continued fraction of log2(3/2) computed by integer
// comparison of powers, its convergents and semiconvergents, the Pythagorean apotome 1200(7 log2 3 - 11) and limma
// 1200(8 - 5 log2 3) with their exact octave identity, Legendre's criterion in both directions (this is the
// regression check for the missing factor of q the helper used to carry), and Fermat's Pell challenge x^2 - 61y^2 = 1.
// Added with /blog/discoveries/pythagorean-tuning-convergents-semiconvergents/.
import { cfRational, convergents, semiconvergents, evalCF, parseNumber, approxError, legendre, pell, sternBrocotPath, pathRuns, altForm, bestApprox } from '../../src/lib/sci/continued-fractions.ts';

export default async (check, h) => {
  // ---- the exact continued fraction of log_p(q) for positive rationals, by integer comparison only.
  const gcdb = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a || 1n; };
  const red = (p, q) => { const d = gcdb(p, q); return [p / d, q / d]; };
  const fmul = (a, b) => red(a[0] * b[0], a[1] * b[1]);
  const fle = (a, b) => a[0] * b[1] <= b[0] * a[1];
  const cfLog = (p, q, terms) => {
    const out = [];
    for (let k = 0; k < terms; k++) {
      let n = 0n, pw = [1n, 1n];
      while (fle(fmul(pw, p), q)) { pw = fmul(pw, p); n++; }
      out.push(n);
      const r = red(q[0] * pw[1], q[1] * pw[0]);
      if (r[0] === r[1]) break;
      [p, q] = [r, p];
    }
    return out;
  };

  const T = cfLog([2n, 1n], [3n, 2n], 10);
  check(`continued-fractions: log2(3/2) = [0; 1, 1, 2, 2, 3, 1, 5, 2, 23] (got ${T.join(', ')})`, T.join(',') === '0,1,1,2,2,3,1,5,2,23');
  {
    const f = evalCF(T);
    check(`continued-fractions: those ten terms evaluate back to 9126/15601 exactly (got ${f.p}/${f.q})`, f.p === 9126n && f.q === 15601n);
    check('continued-fractions: and cfRational(9126, 15601) returns the same terms', cfRational(9126n, 15601n).join(',') === T.join(','));
  }
  {
    const q = convergents(T).map((c) => String(c.q)).join(',');
    check(`continued-fractions: the convergent denominators of log2(3/2) are 1, 1, 2, 5, 12, 41, 53, 306, 665, 15601 (got ${q})`, q === '1,1,2,5,12,41,53,306,665,15601');
    // the semiconvergents supply 3, 7, 17 and 29 and nothing else below 53
    const extra = new Set();
    for (let k = 1; k < T.length; k++) for (const f of semiconvergents(T, k)) if (f.q <= 53n) extra.add(Number(f.q));
    const got = [...extra].sort((a, b) => a - b).join(',');
    check(`continued-fractions: convergents plus semiconvergents give the scale sizes 1, 2, 3, 5, 7, 12, 17, 29, 41, 53 (got ${got})`, got === '1,2,3,5,7,12,17,29,41,53');
  }

  // ---- the Pythagorean intervals, as closed forms in log2 3.
  {
    const L3 = Math.log2(3), cents = (p, q) => 1200 * Math.log2(p / q);
    h.near('continued-fractions: apotome 3^7/2^11 = 1200(7 log2 3 - 11) cents', cents(2187, 2048), 1200 * (7 * L3 - 11), 1e-9);
    h.near('continued-fractions: limma 2^8/3^5 = 1200(8 - 5 log2 3) cents', cents(256, 243), 1200 * (8 - 5 * L3), 1e-9);
    h.near('continued-fractions: Pythagorean comma 3^12/2^19 = apotome - limma', cents(531441, 524288), cents(2187, 2048) - cents(256, 243), 1e-9);
    // 5 apotomes + 7 limmas is exactly one octave, and the identity is algebraic: 5(7a - 11) + 7(8 - 5a) = 1 for any a.
    h.near('continued-fractions: 5 apotomes + 7 limmas = 1200 cents exactly', 5 * cents(2187, 2048) + 7 * cents(256, 243), 1200, 1e-9);
    for (const a of [L3, 1.5, 2, 0]) h.near(`continued-fractions: the closing identity 5(7a-11) + 7(8-5a) = 1 holds for a = ${a}`, 5 * (7 * a - 11) + 7 * (8 - 5 * a), 1, 1e-12);
    // the printed continued fractions of the three intervals
    check('continued-fractions: 2187/2048 = [1; 14, 1, 2, 1, 3, 9]', cfRational(2187n, 2048n).join(',') === '1,14,1,2,1,3,9');
    check('continued-fractions: 256/243 = [1; 18, 1, 2, 4]', cfRational(256n, 243n).join(',') === '1,18,1,2,4');
  }

  // ---- Legendre's criterion, in both directions. This is the regression check for the helper's factor of q.
  {
    const X = parseNumber('0.584962500721156181453738943947816508');
    const yes = [[1n, 2n], [3n, 5n], [7n, 12n], [31n, 53n]], no = [[2n, 3n], [4n, 7n], [10n, 17n], [17n, 29n], [24n, 41n]];
    for (const [p, q] of yes) check(`continued-fractions: Legendre certifies ${p}/${q} as a convergent of log2(3/2)`, legendre(X, p, q) === true);
    for (const [p, q] of no) check(`continued-fractions: Legendre does not certify ${p}/${q} (q^2 x error ${(Number(q) * Number(q) * approxError(X, p, q)).toFixed(4)} is above 1/2)`, legendre(X, p, q) === false);
    // the criterion is exactly "q^2 x error below 1/2", which is what the tool's guide says
    let worst = 0;
    for (const [p, q] of [...yes, ...no]) {
      const v = Number(q) * Number(q) * approxError(X, p, q);
      if ((v < 0.5) !== legendre(X, p, q)) worst = 1;
    }
    check('continued-fractions: legendre() agrees with q^2 x error < 1/2 on every one of those nine fractions', worst === 0);
    // and on pi, the textbook pair
    const PI = parseNumber('3.14159265358979323846264338327950288');
    check('continued-fractions: Legendre certifies 22/7 for pi', legendre(PI, 22n, 7n) === true);
    check('continued-fractions: Legendre does not certify 11/4 for pi', legendre(PI, 11n, 4n) === false);
    h.near('continued-fractions: |pi - 22/7| = 0.00126449', approxError(PI, 22n, 7n), Math.abs(Math.PI - 22 / 7), 1e-12);
  }

  // ---- Stern-Brocot path: its run lengths are the continued-fraction terms.
  {
    check('continued-fractions: Stern-Brocot path of 31/53 is LRLLRRLLL', sternBrocotPath(31n, 53n) === 'LRLLRRLLL');
    check('continued-fractions: its run lengths are the terms after the leading 0', pathRuns(sternBrocotPath(31n, 53n)).join(',') === '1,1,2,2,3');
    check('continued-fractions: Stern-Brocot path of 7/12 is LRLLR', sternBrocotPath(7n, 12n) === 'LRLLR');
  }

  // ---- independent anchors: Fermat's Pell challenge and the two forms of a finite expansion.
  {
    const p = pell(61n);
    check(`continued-fractions: the least solution of x^2 - 61 y^2 = 1 is 1766319049, 226153980 (got ${p.x}, ${p.y})`, p.x === 1766319049n && p.y === 226153980n);
    check('continued-fractions: and it really solves the equation', p.x * p.x - 61n * p.y * p.y === 1n);
    const p2 = pell(2n);
    check('continued-fractions: the least solution for n = 2 is 3, 2', p2.x === 3n && p2.y === 2n);
    check('continued-fractions: altForm([..., a] ) = [..., a-1, 1] and evaluates to the same number', evalCF(altForm(cfRational(415n, 93n))).p === 415n);
    // The best approximation with a bounded denominator need not be a convergent: 333/106 is too big, and the
    // closest fraction with q <= 100 is the semiconvergent 311/99, seven times closer than 22/7.
    const b = bestApprox(parseNumber('3.14159265358979323846'), 100n);
    check(`continued-fractions: the best approximation of pi with denominator at most 100 is 311/99 (got ${b.p}/${b.q})`, b.p === 311n && b.q === 99n);
    check('continued-fractions: and it really is closer than 22/7', approxError(parseNumber('3.14159265358979323846'), 311n, 99n) < approxError(parseNumber('3.14159265358979323846'), 22n, 7n));
  }
};
