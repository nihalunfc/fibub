// Number patterns (src/lib/sci/number-patterns.ts): the Collatz orbits, split into rising and halving steps.
// Added with src/blog/discoveries/collatz-rising-step-counts-gamma-scale.md (2026-12-08).
import { collatzPath, collatzSteps } from '../../src/lib/sci/number-patterns.ts';

/** Rising steps (the 3x+1 steps) and halvings in the orbit of n. */
function split(n) {
  const p = collatzPath(BigInt(n));
  let up = 0;
  for (let i = 1; i < p.length; i++) if (p[i] > p[i - 1]) up++;
  return { steps: p.length - 1, up, down: p.length - 1 - up };
}

export default async (check, h) => {
  // The classic long orbit below 100.
  const a27 = split(27);
  check('number-patterns: the orbit of 27 has 112 entries', collatzPath(27n).length === 112);
  check('number-patterns: 27 rises 41 times and halves 70 times', a27.up === 41 && a27.down === 70);
  check('number-patterns: collatzSteps agrees with the orbit length for 27, 97 and 871',
    [27, 97, 871].every((n) => collatzSteps(n) === collatzPath(BigInt(n)).length - 1));

  // Every step is either a rise or a halving, and the orbit ends at 1, so 3^up <= n * 2^down.
  let addsUp = 0, bounded = 0, total = 0;
  for (let n = 3; n < 2000; n += 2) {
    const s = split(n); total++;
    if (s.up + s.down === s.steps) addsUp++;
    if (3n ** BigInt(s.up) <= BigInt(n) * 2n ** BigInt(s.down)) bounded++;
  }
  check('number-patterns: rises plus halvings equal the step count for every odd start under 2000', addsUp === total);
  check('number-patterns: 3^rises <= n x 2^halvings for every odd start under 2000', bounded === total);

  // The gamma scale the Collatz paper predicts is a closed form, not a decimal.
  const D = 2 - Math.log2(3);
  h.near('number-patterns: 2/(2 - log2 3)^2 is the predicted gamma scale', 2 / (D * D), 11.610617565110342, 1e-12);

  // Moments of the rising-step count over every odd start up to 20,001.
  const ups = [];
  for (let n = 3; n <= 20001; n += 2) ups.push(split(n).up);
  const mean = ups.reduce((x, y) => x + y, 0) / ups.length;
  let v = 0;
  for (const x of ups) v += (x - mean) ** 2;
  const variance = v / (ups.length - 1);
  h.near('number-patterns: variance over mean of the rising-step count is near the gamma scale', variance / mean, 10.6, 0.2);
  h.rel('number-patterns: mean rising steps match (log2 n - 1/ln 2)/(2 - log2 3) within 6 %', mean, (Math.log2(20001) - 1 / Math.LN2) / D, 0.06);
  h.near('number-patterns: the moment-matched gamma shape is mean^2 over variance', (mean * mean) / variance, 3.0775, 0.001);
};
