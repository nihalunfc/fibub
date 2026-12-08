// Egyptian fractions: maths checks.
// Added 2026-12-08 with /blog/discoveries/binary-egyptian-fractions-mean-value-3-over-pi-squared/
// (Xiao and Zhai 2020, Open Mathematics 18(1) 1250-1265, doi:10.1515/math-2020-0091).
// Everything here is pinned to a closed form or to exact rational arithmetic, never to a printed decimal.
import { splits, expansions, erdosStraus, sumUnits, greedy, RHIND, twoTermRule } from '../../src/lib/sci/egyptian-fractions.ts';

const dSquare = (n) => { let r = 1, x = n; for (let p = 2; p * p <= x; p++) { let e = 0; while (x % p === 0) { x /= p; e++; } if (e) r *= 2 * e + 1; } if (x > 1) r *= 3; return r; };
const allOneMod4 = (n) => { if (n % 2 === 0) return false; let x = n; for (let p = 3; p * p <= x; p += 2) if (x % p === 0) { if (p % 4 !== 1) return false; while (x % p === 0) x /= p; } return !(x > 1 && x % 4 !== 1); };

export default async (check) => {
  // 1/n = 1/x + 1/y gives (x - n)(y - n) = n^2, so the ordered count is d(n^2) and splits() lists the x < y half.
  { let bad = 0; for (let n = 1; n <= 400; n++) if (2 * splits(n).length + 1 !== dSquare(n)) bad++;
    check('egyptian: 2|splits(n)| + 1 = d(n^2) for every n up to 400', bad === 0); }
  // Every listed pair really adds to 1/n, in exact big-integer rationals.
  { let bad = 0; for (let n = 1; n <= 200; n++) for (const s of splits(n)) { const f = sumUnits([BigInt(s.x), BigInt(s.y)]); if (f.p !== 1n || f.q !== BigInt(n)) bad++; }
    check('egyptian: every split of 1/n adds back to exactly 1/n', bad === 0); }
  { const s = splits(6).map((p) => `${p.x}/${p.y}`).join(' ');
    check('egyptian: splits(6) is 7/42, 8/24, 9/18, 10/15', s === '7/42 8/24 9/18 10/15'); }
  // Two-term expansions of 4/n vanish exactly on the odd n whose prime factors are all 1 mod 4.
  { let bad = 0, none = 0, noThree = 0;
    for (let n = 1; n <= 400; n++) {
      const two = expansions(4n, BigInt(n), 2, { maxSolutions: 1e9, distinct: false }).list.length === 0;
      if (two !== allOneMod4(n)) bad++;
      if (two) { none++; if (n > 1 && erdosStraus(n).list.length === 0) noThree++; }
    }
    check('egyptian: 4/n has no two-term expansion exactly when n is odd with all prime factors 1 mod 4 (n <= 400)', bad === 0 && none > 0);
    check('egyptian: every such n above 1 still has a three-term (Erdos-Straus) expansion', noThree === 0); }
  { const e = expansions(4n, 11n, 2, { maxSolutions: 1e9, distinct: false }).list;
    check('egyptian: 4/11 = 1/3 + 1/33 is its only two-term expansion', e.length === 1 && e[0].map(String).join(',') === '3,33');
    check('egyptian: 4/25 has no two-term expansion but ten three-term ones', expansions(4n, 25n, 2, { maxSolutions: 1e9, distinct: false }).list.length === 0 && erdosStraus(25).list.length === 10); }
  // The Rhind Mathematical Papyrus 2/n table: every stored row must add to exactly 2/n.
  { let bad = 0; for (const k of Object.keys(RHIND)) { const f = sumUnits(RHIND[k].map(BigInt)); if (f.p !== 2n || f.q !== BigInt(k)) bad++; }
    check('egyptian: every Rhind papyrus row adds to exactly 2/n', bad === 0 && Object.keys(RHIND).length > 5); }
  { const g = greedy(2n, 13n).dens.map(String).join(',');
    check('egyptian: greedy 2/13 is 1/7 + 1/91, shorter than the papyrus 1/8 + 1/52 + 1/104', g === '7,91' && RHIND[13].join(',') === '8,52,104'); }
  // The two-term rule 2/n = 1/((n+1)/2) + 1/(n(n+1)/2) for odd n, as an exact identity.
  { let bad = 0; for (let n = 3; n <= 101; n += 2) { const f = sumUnits(twoTermRule(n).map(BigInt)); if (f.p !== 2n || f.q !== BigInt(n)) bad++; }
    check('egyptian: the odd two-term rule adds to exactly 2/n for every odd n up to 101', bad === 0); }
};
