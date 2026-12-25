// #T1399 collatz-dynamics: orbits, step counts, stopping times and the loops of ax+b, pinned to OEIS and to
// src/blog/discoveries/collatz-four-to-the-p-family-hits-the-step-floor.md (Fu and Wang 2026, MCA 31(1): 23).
import { orbit, totalSteps, stoppingTime, longest, findCycles, smooth, COLLATZ } from '../../src/lib/sci/collatz-dynamics.ts';

const L3 = Math.log2(3);
// Rising and falling phase counts, plus the logarithmic bookkeeping term.
const phases = (n) => {
  const o = orbit(BigInt(n), COLLATZ, 3000);
  let up = 0, dn = 0, slack = 0;
  for (let i = 0; i + 1 < o.path.length; i++) {
    if (o.path[i + 1] > o.path[i]) { up++; slack += Math.log2(1 + 1 / (3 * Number(o.path[i]))); } else dn++;
  }
  return { up, dn, slack, steps: o.steps, peak: o.peak };
};

export default async (check, h) => {
  // OEIS A006877 record-setting starts, and the stopping time of 27 (96) which is NOT its step count (111).
  check('collatz: 27, 97, 871 and 6171 take 111, 118, 178 and 261 steps (OEIS A006577)',
    [[27, 111], [97, 118], [871, 178], [6171, 261]].every(([n, s]) => totalSteps(BigInt(n)) === s));
  check('collatz: 27 peaks at 9232', orbit(27n).peak === 9232n);
  check('collatz: the stopping time of 27 is 96, not its step count', stoppingTime(27n) === 96 && totalSteps(27n) === 111);
  check('collatz: the longest orbit below 10000 starts at 6171 (OEIS A006877)', longest(10000).n === 6171 && longest(10000).steps === 261);

  // The paper's three phase pairs, and the pair for its worked example 9.
  check('collatz: phase pairs (N-up, N-down) are (2,5) for 3, (1,4) for 5 and (41,70) for 27',
    [[3, 2, 5], [5, 1, 4], [27, 41, 70]].every(([n, u, d]) => { const p = phases(n); return p.up === u && p.dn === d; }));
  check('collatz: the start 9 has the pair (6, 13)', phases(9).up === 6 && phases(9).dn === 13);
  h.near('collatz: log2(28) - log2(9) = 1.6374299206152916', Math.log2(28) - Math.log2(9), 1.6374299206152916, 1e-15);

  // Exact bookkeeping: N-down = log2(start) + N-up log2 3 + sum log2(1 + 1/3x). Closed form, so no decimal is pinned.
  for (const n of [3, 5, 9, 27, 97, 871, 6171]) {
    const p = phases(n);
    h.near(`collatz: the logarithmic identity closes for the start ${n}`, p.dn, Math.log2(n) + p.up * L3 + p.slack, 1e-12);
  }

  // The family (4^p - 1)/3: exactly 2p + 1 steps, exactly one rising step, peak exactly 4^p.
  let familyOk = true;
  for (let p = 2; p <= 20; p++) {
    const x = (4n ** BigInt(p) - 1n) / 3n;
    const o = orbit(x, COLLATZ, 400);
    let up = 0; for (let i = 0; i + 1 < o.path.length; i++) if (o.path[i + 1] > o.path[i]) up++;
    if (o.steps !== 2 * p + 1 || up !== 1 || o.peak !== 4n ** BigInt(p)) familyOk = false;
  }
  check('collatz: (4^p - 1)/3 takes exactly 2p + 1 steps with one rise and peak 4^p, for p = 2..20', familyOk);
  // p = 1 is the degenerate case: X = 1 is already on the loop, and 1 -> 4 -> 2 -> 1 is 3 = 2(1) + 1 steps.
  check('collatz: p = 1 gives the loop itself, 1 -> 4 -> 2 -> 1 in 3 steps', (4n ** 1n - 1n) / 3n === 1n && orbit(1n).steps === 3);

  // The floor: every odd start needs at least 1 + log2(3n + 1) steps, attained only on the family.
  let floorOk = true; const attained = [];
  for (let n = 3; n <= 2001; n += 2) {
    const s = totalSteps(BigInt(n)), f = 1 + Math.log2(3 * n + 1);
    if (s < f - 1e-9) floorOk = false;
    if (Math.abs(s - f) < 1e-9) attained.push(n);
  }
  check('collatz: no odd start below 2001 beats the floor 1 + log2(3n + 1)', floorOk);
  check('collatz: the floor is attained exactly on 5, 21, 85, 341 and 1365', attained.join(',') === '5,21,85,341,1365');

  // Loops: 3n + 1 has only 1, 4, 2 up to 400; 3n - 1 has three (through 1, 5 and 17; Lagarias 1985).
  const plus = findCycles(COLLATZ, 400, 4000, 60), minus = findCycles({ a: 3n, b: -1n }, 400, 4000, 60);
  check('collatz: 3n + 1 has one loop up to 400, the period-three orbit 1, 4, 2',
    plus.cycles.length === 1 && plus.cycles[0].cycle.join(',') === '1,4,2' && plus.unsettled.length === 0);
  check('collatz: 3n - 1 has three loops, through 1, 5 and 17, of lengths 2, 5 and 18',
    minus.cycles.length === 3 && minus.cycles.map((c) => `${c.min}:${c.cycle.length}`).join(' ') === '1:2 5:5 17:18');

  // The smooth real extension agrees with the map on whole numbers (so the cobweb is the same dynamics).
  check('collatz: the smooth extension equals the map at 1..6', [1, 2, 3, 4, 5, 6].every((k) => Math.abs(smooth(k) - (k % 2 ? 3 * k + 1 : k / 2)) < 1e-9));
};
