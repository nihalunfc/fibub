// Aztec diamond / domino tilings: maths checks.
// Added 2026-12-08 with /blog/discoveries/polyomino-colouring-impossible-tilings/
// Pinned to closed forms and exact big-integer counts, never to printed decimals.
import { countTilings, countAztec, lnKasteleyn, entropyPerSquare, CATALAN, inside } from '../../src/lib/sci/aztec-diamond.ts';

// The Aztec diamond of order n drawn inside an 11 x 11 grid of blocked cells.
const aztecRegion = (n) => { const M = 13, b = new Array(M * M).fill(true); let cells = 0;
  for (let i = -n; i < n; i++) for (let j = -n; j < n; j++) if (inside(i, j, n)) { b[(i + n) * M + (j + n)] = false; cells++; }
  return { M, b, cells }; };
const board = (rows, cols, holes) => { const b = new Array(rows * cols).fill(false); for (const [r, c] of holes) b[r * cols + c] = true; return countTilings(rows, cols, b); };

export default async (check, h) => {
  // 1. The two counting routes must agree: transfer matrix = 2^(n(n+1)/2).
  { let bad = 0, cellBad = 0;
    for (let n = 1; n <= 6; n++) { const { M, b, cells } = aztecRegion(n);
      if (cells !== 2 * n * (n + 1)) cellBad++;
      if (countTilings(M, M, b) !== countAztec(n)) bad++; }
    check('aztec: the Aztec diamond region has 2n(n+1) cells for n = 1..6', cellBad === 0);
    check('aztec: transfer-matrix count equals the closed form 2^(n(n+1)/2) for n = 1..6', bad === 0);
    check('aztec: countAztec(1..6) is 2, 8, 64, 1024, 32768, 2097152',
      [1, 2, 3, 4, 5, 6].map((n) => countAztec(n).toString()).join(',') === '2,8,64,1024,32768,2097152'); }

  // 2. The chessboard, and 2 x n strips as Fibonacci numbers.
  { check('aztec: countTilings(8, 8) is exactly 12988816', countTilings(8, 8) === 12988816n);
    const F = [1n, 1n]; for (let k = 2; k <= 20; k++) F.push(F[k - 1] + F[k - 2]);
    let bad = 0; for (let n = 1; n <= 20; n++) if (countTilings(2, n) !== F[n]) bad++;
    check('aztec: 2 x n boards have Fibonacci many tilings for n = 1..20', bad === 0); }

  // 3. Colour balance is necessary: remove a corner and one more square.
  // Cell (0,0) is "even" (r + c even); a second cell of the same colour leaves an imbalance of 2.
  { let sameNonZero = 0, oppZero = 0, same = 0, opp = 0;
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { if (r === 0 && c === 0) continue;
      const t = board(8, 8, [[0, 0], [r, c]]);
      if ((r + c) % 2 === 0) { same++; if (t !== 0n) sameNonZero++; } else { opp++; if (t <= 0n) oppZero++; } }
    check('aztec: the 8 x 8 board minus a corner splits into 31 same-colour and 32 opposite-colour second cells', same === 31 && opp === 32);
    check('aztec: every same-colour second removal gives exactly 0 tilings', sameNonZero === 0);
    check('aztec: every opposite-colour second removal gives a positive count', oppZero === 0);
    check('aztec: opposite corners give 0 but two corners of one edge give 2436304',
      board(8, 8, [[0, 0], [7, 7]]) === 0n && board(8, 8, [[0, 0], [7, 0]]) === 2436304n); }

  // 4. An odd region can never be tiled.
  { let bad = 0; for (let m = 1; m <= 9; m++) for (let n = 1; n <= 9; n++) if ((m * n) % 2 === 1 && countTilings(m, n) !== 0n) bad++;
    check('aztec: every odd-area rectangle up to 9 x 9 has 0 tilings', bad === 0);
    const { M, b, cells } = (() => { const M = 11, b = new Array(M * M).fill(true); let cells = 0, even = 0;
      for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) if (Math.abs(i) + Math.abs(j) <= 5) { b[(i + 5) * M + (j + 5)] = false; cells++; if ((i + j + 10) % 2 === 0) even++; }
      return { M, b, cells, even }; })();
    check('aztec: the 61-cell odd diamond |x| + |y| <= 5 has 0 tilings', cells === 61 && countTilings(M, M, b) === 0n); }

  // 5. The entropy is a closed form, and finite boards stay below it.
  { h.rel('aztec: entropyPerSquare is Catalan’s constant over pi', entropyPerSquare, CATALAN / Math.PI, 1e-15);
    h.rel('aztec: Catalan’s constant matches its series value', CATALAN, 0.9159655941772190, 1e-15);
    const dens = [[8, 8], [8, 12], [12, 12], [40, 40], [100, 100]].map(([m, n]) => lnKasteleyn(m, n) / (m * n));
    let rising = 0; for (let k = 1; k < dens.length; k++) if (!(dens[k] > dens[k - 1])) rising++;
    check('aztec: lnKasteleyn/(mn) rises as the board grows', rising === 0);
    check('aztec: every finite board stays below the bulk entropy per square', dens.every((d) => d < entropyPerSquare));
    h.rel('aztec: the 100 x 100 board is within 1.5% of the bulk entropy', dens[dens.length - 1], entropyPerSquare, 0.015);
    check('aztec: lnKasteleyn agrees with the exact 8 x 8 count', Math.abs(lnKasteleyn(8, 8) - Math.log(12988816)) < 1e-9); }
};
