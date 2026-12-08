// Collatz dynamics: the 3x+1 map and its relatives ax+b, long orbits with big integers, stopping times and
// peaks for 1..N, the tree of reverse paths, cycle search, and the smooth extension to the real and complex
// numbers. Pure maths, no DOM. (number-patterns has the small first look; this goes deeper.)

export type Rule = { a: bigint; b: bigint };
export const COLLATZ: Rule = { a: 3n, b: 1n };

/** One step: halve if even, otherwise a*n + b. */
export function step(n: bigint, r: Rule = COLLATZ): bigint { return n % 2n === 0n ? n / 2n : r.a * n + r.b; }

export type Orbit = { path: bigint[]; end: 'one' | 'cycle' | 'zero' | 'limit' | 'big'; cycleStart: number; steps: number; peak: bigint };
/** Follow n until it reaches 1 (for the classic rule) or repeats a value, or hits a limit on steps or digits. */
export function orbit(n: bigint, r: Rule = COLLATZ, maxSteps = 5000, maxDigits = 400): Orbit {
  const path: bigint[] = [n], seen = new Map<bigint, number>([[n, 0]]); let peak = n, cur = n;
  const classic = r.a === 3n && r.b === 1n;
  for (let i = 1; i <= maxSteps; i++) {
    cur = step(cur, r); path.push(cur); if (cur > peak) peak = cur;
    if (cur <= 0n) return { path, end: 'zero', cycleStart: -1, steps: i, peak };
    if (classic && cur === 1n) return { path, end: 'one', cycleStart: path.length - 1, steps: i, peak };
    const at = seen.get(cur); if (at !== undefined) return { path, end: 'cycle', cycleStart: at, steps: i, peak };
    seen.set(cur, i);
    if (cur.toString().length > maxDigits) return { path, end: 'big', cycleStart: -1, steps: i, peak };
  }
  return { path, end: 'limit', cycleStart: -1, steps: maxSteps, peak };
}

/** Number of halving-or-tripling steps for n to reach 1 (the classic rule), by the plain rule. */
export function totalSteps(n: bigint): number { let c = 0; while (n !== 1n) { n = n % 2n === 0n ? n / 2n : 3n * n + 1n; c++; } return c; }
/** Steps until the orbit first drops below its start (the "stopping time"). n = 1 gives 0. */
export function stoppingTime(n: bigint): number { const s = n; let c = 0; while (n >= s && !(n === 1n && c > 0)) { if (n === 1n) return 0; n = n % 2n === 0n ? n / 2n : 3n * n + 1n; c++; } return c; }

/** Total steps and peak height for every n up to N (index n), with memory so the whole list costs about N steps. */
export function table(N: number): { steps: Uint32Array; peak: Float64Array } {
  const steps = new Uint32Array(N + 1), peak = new Float64Array(N + 1); peak[1] = 1;
  const stack: number[] = [];
  for (let s = 2; s <= N; s++) {
    let n = s; stack.length = 0;
    while (n >= s || steps[n] === 0 && n !== 1) { // n >= s: not yet known
      if (n < s && steps[n] !== 0) break;
      stack.push(n); n = n % 2 === 0 ? n / 2 : 3 * n + 1;
      if (n === 1) break;
    }
    // now n is 1 or a known value below s
    let st = n === 1 ? 0 : steps[n], pk = n === 1 ? 1 : peak[n];
    for (let i = stack.length - 1; i >= 0; i--) { const v = stack[i]; st++; if (v > pk) pk = v; if (v <= N) { steps[v] = st; peak[v] = pk; } }
  }
  return { steps, peak };
}
/** The number up to N with the most steps, and its steps. */
export function longest(N: number): { n: number; steps: number } {
  const { steps } = table(N); let best = 1, mx = 0; for (let n = 1; n <= N; n++) if (steps[n] > mx) { mx = steps[n]; best = n; } return { n: best, steps: mx };
}

/** Numbers that reach 1 in exactly d reverse steps, for d = 0..depth (the tree of inverse paths). Returns one list per level. */
export function treeLevels(depth: number, r: Rule = COLLATZ, cap = 4000): bigint[][] {
  const levels: bigint[][] = [[1n]]; const seen = new Set<bigint>([1n]);
  for (let d = 1; d <= depth; d++) {
    const next: bigint[] = [];
    for (const m of levels[d - 1]) {
      const cands: bigint[] = [2n * m]; const t = m - r.b;
      if (t > 0n && t % r.a === 0n) { const o = t / r.a; if (o % 2n === 1n) cands.push(o); }
      for (const c of cands) if (!seen.has(c) && next.length < cap) { seen.add(c); next.push(c); }
    }
    levels.push(next); if (!next.length) break;
  }
  return levels;
}
/** Parents of m in the tree: 2m and (m - b)/a when that is an odd whole number above 0. */
export function parents(m: bigint, r: Rule = COLLATZ): bigint[] {
  const out = [2n * m], t = m - r.b; if (t > 0n && t % r.a === 0n && (t / r.a) % 2n === 1n) out.push(t / r.a); return out;
}

export type Cycle = { cycle: bigint[]; min: bigint };
/** Search starts 1..limit for cycles of the rule ax+b; returns the distinct cycles, plus how many starts were still unsettled after maxSteps. */
export function findCycles(r: Rule, limit = 200, maxSteps = 4000, maxDigits = 60): { cycles: Cycle[]; unsettled: number[] } {
  const cycles = new Map<string, Cycle>(); const unsettled: number[] = []; const add = (cyc: bigint[]) => {
    let mi = 0; cyc.forEach((v, i) => { if (v < cyc[mi]) mi = i; });
    const rot = cyc.slice(mi).concat(cyc.slice(0, mi)), key = rot.join(','); if (!cycles.has(key)) cycles.set(key, { cycle: rot, min: rot[0] });
  };
  for (let s = 1; s <= limit; s++) {
    const o = orbit(BigInt(s), r, maxSteps, maxDigits);
    if (o.end === 'cycle') add(o.path.slice(o.cycleStart, o.path.length - 1));
    else if (o.end === 'one') add([1n, 4n, 2n]);
    else unsettled.push(s);
  }
  return { cycles: [...cycles.values()].sort((x, y) => (x.min < y.min ? -1 : 1)), unsettled };
}

// ---- smooth extension: f(z) = (2 + 7z - (2 + 5z) cos(pi z)) / 4, equal to the Collatz map on whole numbers ----
export function smooth(x: number): number { return (2 + 7 * x - (2 + 5 * x) * Math.cos(Math.PI * x)) / 4; }
/** Complex version; returns [re, im]. cos(a + ib) = cos a cosh b - i sin a sinh b. */
export function smoothC(zr: number, zi: number): [number, number] {
  const a = Math.PI * zr, b = Math.PI * zi, cr = Math.cos(a) * Math.cosh(b), ci = -Math.sin(a) * Math.sinh(b);
  const pr = 2 + 5 * zr, pi = 5 * zi; // (2 + 5z)
  return [(2 + 7 * zr - (pr * cr - pi * ci)) / 4, (7 * zi - (pr * ci + pi * cr)) / 4];
}
/** Escape count of z under the smooth map (|z| beyond bound), or -1 if it stays within `max` steps. */
export function smoothEscape(zr: number, zi: number, max = 60, bound = 1e5): number {
  for (let i = 0; i < max; i++) { const [a, b] = smoothC(zr, zi); zr = a; zi = b; if (!(Math.abs(zr) < bound && Math.abs(zi) < 40)) return i + 1; }
  return -1;
}
