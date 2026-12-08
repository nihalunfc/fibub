// #T1678 Gaussian integers. Checks of the Eisenstein norm (the Loeschian form), prime splitting, primeAbove and
// the twin / cousin / sexy prime consequences.
import { norm, splitting, primeAbove, isPrimeInt, isPrimeEl, factorise, mul, r2, sumsOfTwoSquares } from '../../src/lib/sci/gaussian-integers.ts';

export default async (check, h) => {
  // Added 2026-12-08 with /blog/discoveries/loeschian-primes-eisenstein-norm/ (Griffith 2026, AppliedMath
  // 6(11): 186, doi:10.3390/appliedmath6110186).
  check('gi: the Eisenstein norm is the Loeschian form a^2 - ab + b^2', norm('w', [4, 1]) === 13 && norm('w', [5, 2]) === 19 && norm('w', [7, 3]) === 37);
  check('gi: those three are primes of Z[omega]', ['4,1', '5,2', '7,3'].every((s) => isPrimeEl('w', s.split(',').map(Number))));
  check('gi: the Gaussian norm is a^2 + b^2', norm('i', [4, 1]) === 17 && norm('i', [8, 5]) === 89);

  // The splitting criterion in both rings, over every prime below 20000.
  let wBad = 0, iBad = 0, nPrimes = 0;
  for (let n = 2; n < 20000; n++) {
    if (!isPrimeInt(n)) continue;
    nPrimes++;
    if (splitting('w', n) !== (n === 3 ? 'ramified' : n % 3 === 1 ? 'split' : 'inert')) wBad++;
    if (splitting('i', n) !== (n === 2 ? 'ramified' : n % 4 === 1 ? 'split' : 'inert')) iBad++;
  }
  check('gi: 2262 primes below 20000', nPrimes === 2262);
  check('gi: Eisenstein splitting is p = 3 ramified, 1 mod 3 split, 2 mod 3 inert', wBad === 0);
  check('gi: Gaussian splitting is p = 2 ramified, 1 mod 4 split, 3 mod 4 inert', iBad === 0);

  // Regression: primeAbove used to search only to sqrt(p), which is too short for the Eisenstein norm (it dips
  // to 3a^2/4), so every split prime from 397 up came back null and factorise threw. Fixed 2026-12-08.
  let aboveBad = 0, inertHasEl = 0;
  for (let n = 2; n < 50000; n++) {
    if (!isPrimeInt(n)) continue;
    for (const R of ['i', 'w']) {
      const t = primeAbove(R, n);
      if (splitting(R, n) === 'inert') { if (t) inertHasEl++; } else if (!t || norm(R, t) !== n) aboveBad++;
    }
  }
  check('gi: primeAbove gives an element of norm exactly p for every split or ramified prime below 50000', aboveBad === 0);
  check('gi: primeAbove gives nothing for an inert prime', inertHasEl === 0);
  check('gi: primeAbove(w, 3) is the ramified prime 2 + omega', String(primeAbove('w', 3)) === '2,1' && norm('w', primeAbove('w', 3)) === 3);
  const f397 = factorise('w', [397, 0]);
  check('gi: 397 factorises in Z[omega] into two primes of norm 397 (used to throw)',
    f397.primes.length === 2 && f397.primes.every((x) => x.norm === 397 && x.e === 1)
    && norm('w', f397.primes.reduce((a, x) => mul('w', a, x.p), [1, 0])) === 397 * 397);

  // The paper's Theorem 1 and the two neighbouring gaps, over every pair below 20000.
  const primes = []; for (let n = 2; n < 20000; n++) if (isPrimeInt(n)) primes.push(n);
  const set = new Set(primes), isL = (p) => splitting('w', p) === 'split' || p === 3;
  const pairsOf = (gap) => primes.filter((p) => p > 3 && p + gap < 20000 && set.has(p + gap));
  const twins = pairsOf(2), cousins = pairsOf(4), sexy = pairsOf(6);
  check('gi: twin primes - smaller never Loeschian, larger always (the paper Theorem 1)',
    twins.length > 300 && twins.every((p) => !isL(p) && isL(p + 2)));
  check('gi: cousin primes reverse it - smaller always Loeschian, larger never',
    cousins.length > 300 && cousins.every((p) => isL(p) && !isL(p + 4)));
  check('gi: sexy primes are both or neither, never mixed',
    sexy.length > 600 && sexy.every((p) => isL(p) === isL(p + 6)));

  // Sums of two squares, the Gaussian side of the same story.
  check('gi: r2(65) = 16 and 65 = 1 + 64 = 16 + 49', r2(65) === 16 && sumsOfTwoSquares(65).length === 2);
  check('gi: r2 is 0 for 3 mod 4 primes', r2(7) === 0 && r2(11) === 0 && r2(5) === 8);
  check('gi: 5 = (2 + i)(2 - i)', factorise('i', [5, 0]).primes.length === 2 && factorise('i', [5, 0]).primes.every((x) => x.norm === 5));
};
