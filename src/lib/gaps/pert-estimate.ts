// Three-point estimates: PERT (beta) and triangular, project total on a chain of tasks, chance of meeting a deadline.
export type Row = { name: string; o: number; m: number; p: number };
export type Method = 'pert' | 'triangular';

export function rowOk(r: Row): boolean {
  return [r.o, r.m, r.p].every(Number.isFinite) && r.o >= 0 && r.o <= r.m && r.m <= r.p;
}

/** Expected time and standard deviation for one task. */
export function estimate(r: Row, method: Method): { mean: number; sd: number } {
  const { o, m, p } = r;
  if (method === 'pert') return { mean: (o + 4 * m + p) / 6, sd: (p - o) / 6 };
  const v = (o * o + m * m + p * p - o * m - o * p - m * p) / 18;
  return { mean: (o + m + p) / 3, sd: Math.sqrt(Math.max(0, v)) };
}

/** Project on a chain of tasks done one after another: means add, variances add. */
export function project(rows: Row[], method: Method): { mean: number; sd: number; n: number; bad: number } {
  let mean = 0, v = 0, n = 0, bad = 0;
  for (const r of rows) {
    if (!rowOk(r)) { bad++; continue; }
    const e = estimate(r, method);
    mean += e.mean; v += e.sd * e.sd; n++;
  }
  return { mean, sd: Math.sqrt(v), n, bad };
}

function erfc(x: number): number {
  const z = Math.abs(x), t = 1 / (1 + 0.5 * z);
  const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
  return x >= 0 ? r : 2 - r;
}
export const normalCdf = (z: number) => 0.5 * erfc(-z / Math.SQRT2);

/** Chance (0 to 1) of finishing by the deadline under a normal curve. */
export function chanceBy(mean: number, sd: number, deadline: number): number {
  if (!Number.isFinite(deadline)) return NaN;
  if (sd === 0) return deadline >= mean ? 1 : 0;
  return normalCdf((deadline - mean) / sd);
}

/** Time you will meet with probability p (0 to 1): P50 is the middle, P80 is "4 times in 5". */
export function percentile(mean: number, sd: number, p: number): number {
  let lo = -10, hi = 10;
  for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; if (normalCdf(mid) < p) lo = mid; else hi = mid; }
  return mean + sd * (lo + hi) / 2;
}
