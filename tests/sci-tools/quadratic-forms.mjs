// #quadratic-forms: binary quadratic forms, pinned against textbook values and against
// Griffith (2026), AppliedMath 6(11):186, CC BY 4.0 (Löschian primes, the discriminant -3 form a^2 - ab + b^2).
// See src/blog/discoveries/loeschian-primes-quadratic-form-discriminant-minus-three.md
// Cox, Primes of the Form x^2 + ny^2 (2nd ed., 2013), chapters 1 and 3: the nine Heegner discriminants have
// class number 1; h(-23) = 3 with reduced forms (1,1,6), (2,-1,3), (2,1,3).
import { disc, reducePD, reducedForms, classNumber, units, isFundamental, evalForm, represent, representationCounts, primesUpTo, HEEGNER } from '../../src/lib/sci/quadratic-forms.ts';

export default async (check, h) => {
  const LO = [1, -1, 1], GA = [1, 0, 1];
  check('qforms: a^2 - ab + b^2 has discriminant -3 and reduces to x^2 + xy + y^2 in one step',
    disc(LO) === -3 && JSON.stringify(reducePD(LO).map((s) => s.form)) === '[[1,-1,1],[1,1,1]]');
  check('qforms: the nine Heegner discriminants all have class number 1 (Cox, ch. 3)',
    HEEGNER.every((d) => classNumber(-d) === 1 && isFundamental(-d)));
  check('qforms: h(-23) = 3 with reduced forms (1,1,6), (2,-1,3), (2,1,3)',
    classNumber(-23) === 3 && JSON.stringify(reducedForms(-23)) === '[[1,1,6],[2,-1,3],[2,1,3]]');
  check('qforms: 6 automorphs at D = -3, 4 at D = -4, 2 otherwise', units(-3) === 6 && units(-4) === 4 && units(-23) === 2);

  // The paper's own small examples, and its non-Löschian primes.
  check('qforms: 13 = 4^2 - 4*1 + 1^2, 19 = 5^2 - 5*2 + 2^2, 37 = 7^2 - 7*3 + 3^2 (Griffith 2026)',
    evalForm(LO, 4, 1) === 13 && evalForm(LO, 5, 2) === 19 && evalForm(LO, 7, 3) === 37);
  check('qforms: 11, 17 and 23 are not Löschian (Griffith 2026)', [11, 17, 23].every((n) => represent(LO, n).length === 0));
  check('qforms: the Mersenne prime 2^19 - 1 = 524287 is 762^2 - 762*83 + 83^2',
    evalForm(LO, 762, 83) === 524287 && represent(LO, 524287).some(([a, b]) => a === 762 && b === 83));

  // The two congruence criteria, over every prime below 20000.
  const N = 20_000, cL = representationCounts(LO, N), cG = representationCounts(GA, N), ps = primesUpTo(N);
  check(`qforms: x^2 + xy + y^2 represents a prime exactly when p = 3 or p = 1 mod 3, for all ${ps.length} primes below ${N}`,
    ps.every((p) => (cL[p] > 0) === (p === 3 || p % 3 === 1)));
  check('qforms: x^2 + y^2 represents a prime exactly when p = 2 or p = 1 mod 4, over the same range',
    ps.every((p) => (cG[p] > 0) === (p === 2 || p % 4 === 1)));
  check('qforms: every Mersenne number with an odd prime exponent is 1 mod 3, so every Mersenne prime is Löschian',
    [3, 5, 7, 13, 17, 19, 31, 61, 89, 107, 127].every((q) => (2n ** BigInt(q) - 1n) % 3n === 1n) && (2n ** 2n - 1n) === 3n);

  // The paper's canonical wedge a > 0, 0 <= b <= a/2 is a fundamental domain: it covers every Löschian number,
  // and hits every Löschian prime exactly once.
  const CAP = 50_000, canon = new Int32Array(CAP + 1);
  for (let a = 1; 3 * a * a <= 4 * CAP; a++) for (let b = 0; 2 * b <= a; b++) { const v = evalForm(LO, a, b); if (v >= 0 && v <= CAP) canon[v]++; }
  let uncovered = 0, loesch = 0;
  const cBig = representationCounts(LO, CAP);
  for (let n = 1; n <= CAP; n++) { if (cBig[n] === 0) continue; loesch++; if (canon[n] === 0) uncovered++; }
  check(`qforms: the wedge 0 <= b <= a/2 covers all ${loesch} Löschian numbers up to ${CAP} (Griffith 2026 canonical range)`, uncovered === 0);
  const psBig = primesUpTo(CAP).filter((p) => cBig[p] > 0);
  check(`qforms: each of the ${psBig.length} Löschian primes up to ${CAP} has exactly one canonical (a, b)`, psBig.every((p) => canon[p] === 1));
  check('qforms: 49 has two canonical pairs, (7, 0) and (8, 3), so the fingerprint is unique for primes only', canon[49] === 2);
  h.near('qforms: share of primes below 20000 that are Löschian is close to a half', ps.filter((p) => cL[p] > 0).length / ps.length, 0.5, 0.01);
};
