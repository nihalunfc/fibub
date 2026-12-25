// #T1628 Integer partitions. Checks of p(n), restricted counts, conjugation and the partition-set splits.
import { partitionTable, partitionCount, restrictedCounts, listPartitions, conjugate, isSelfConjugate, distinctOddCount } from '../../src/lib/sci/integer-partitions.ts';

// p*(n, k): partitions of n whose largest part is at most k.
const pStar = (n, k) => (n === 0 ? 1n : k <= 0 ? 0n : restrictedCounts('maxpart', n, k)[n]);
// p-hat(n, k): partitions of n whose smallest part is at least k.
const pHat = (n, k) => {
  if (k <= 1) return partitionCount(n);
  const set = []; for (let a = k; a <= n; a++) set.push(a);
  return restrictedCounts('set', n, 0, set)[n];
};
const maxOf = (A) => A.reduce((a, b) => (b > a ? b : a), 0n);

export default async (check, h) => {
  // Added 2026-12-08 with /blog/discoveries/integer-partition-splitting-largest-part/ (Bouyukliev, Bikov and
  // Pashinska-Gadzheva 2025, Algorithms 18(10): 655, doi:10.3390/a18100655).
  check('ip: p(8) = 22', partitionCount(8) === 22n);
  check('ip: p(100) = 190569292', partitionCount(100) === 190569292n);
  check('ip: p(200) = 3972999029388', partitionCount(200) === 3972999029388n);
  check('ip: p(1000) matches the published 31-digit value', partitionTable(1000)[1000] === 24061467864032622473692149727991n);

  // The paper's two worked values, each from the generating function and from the full list of partitions of 8.
  check('ip: p-hat(8, 2) = 7 (smallest part at least 2)', pHat(8, 2) === 7n);
  check('ip: p*(8, 2) = 5 (largest part at most 2)', pStar(8, 2) === 5n);
  const all8 = listPartitions(8);
  check('ip: the lister gives all 22 partitions of 8', all8.length === 22);
  check('ip: p-hat(8, 2) by listing', all8.filter((l) => Math.min(...l) >= 2).length === 7);
  check('ip: p*(8, 2) by listing', all8.filter((l) => Math.max(...l) <= 2).length === 5);

  // The paper's recurrence, and the conjugation identity that makes the family useful, over a whole grid.
  let recBad = 0, recSeen = 0, conjBad = 0, conjSeen = 0;
  for (let n = 1; n <= 60; n++) {
    for (let k = 1; k < n; k++) { recSeen++; if (pStar(n, k) !== pStar(n - k, k) + pStar(n, k - 1)) recBad++; }
    for (let k = 1; k <= n; k++) { conjSeen++; if (pStar(n, k) !== restrictedCounts('atmost', n, k)[n]) conjBad++; }
  }
  check('ip: p*(n,k) = p*(n-k,k) + p*(n,k-1) at all 1770 pairs with k < n <= 60', recSeen === 1770 && recBad === 0);
  check('ip: largest part <= k counts the same as at most k parts, all pairs k <= n <= 60', conjSeen === 1830 && conjBad === 0);

  // Both one-level splits really partition the search space, and the bad one's biggest block is exactly p(n-1).
  for (const n of [20, 50, 100, 200]) {
    const L = Array.from({ length: n }, (_, i) => pStar(n - (i + 1), i + 1));
    const S = Array.from({ length: n }, (_, i) => pHat(n, i + 1) - pHat(n, i + 2));
    const tot = partitionCount(n);
    check(`ip: largest-part blocks sum to p(${n})`, L.reduce((a, b) => a + b, 0n) === tot);
    check(`ip: smallest-part blocks sum to p(${n})`, S.reduce((a, b) => a + b, 0n) === tot);
    check(`ip: biggest smallest-part block of ${n} is exactly p(${n - 1})`, maxOf(S) === partitionCount(n - 1) && S[0] === partitionCount(n - 1));
  }
  // Conjugation, and Euler's self-conjugate = distinct odd parts identity.
  check('ip: conjugate of 5,3,1,1', conjugate([5, 3, 1, 1]).join() === '4,2,2,1,1');
  check('ip: conjugating twice gives the partition back', conjugate(conjugate([6, 4, 4, 1])).join() === '6,4,4,1');
  for (const n of [10, 17, 24]) check(`ip: self-conjugate partitions of ${n} = partitions into distinct odd parts`, listPartitions(n).filter(isSelfConjugate).length === distinctOddCount(n));
};
