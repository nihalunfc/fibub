// Optimal stopping: the secretary problem and its relatives. Plain TypeScript, no DOM.

/** Secretary problem: P(pick the best) when you skip the first r of n and then take the first candidate better than all before. */
export function secretaryP(n: number, r: number): number {
  if (n < 1) return 0;
  if (r <= 0) return 1 / n;
  if (r >= n) return 0;
  let s = 0; for (let k = r + 1; k <= n; k++) s += 1 / (k - 1);
  return (r / n) * s;
}
export function secretaryCurve(n: number): number[] { const o: number[] = []; for (let r = 0; r < n; r++) o.push(secretaryP(n, r)); return o; }
export function bestCutoff(n: number): { r: number; p: number } {
  let best = 0, bp = secretaryP(n, 0);
  for (let r = 1; r < n; r++) { const p = secretaryP(n, r); if (p > bp + 1e-15) { bp = p; best = r; } }
  return { r: best, p: bp };
}

/** Expected rank (1 = best) of the pick when you must take someone and only see relative ranks (Chow, Moriguti, Robbins, Samuels 1964). */
export function minRank(n: number): { expected: number; accept: number[] } {
  // C[i] = expected final rank if we pass candidate i (1-based) and play on optimally. accept[i] = largest relative rank worth taking at i.
  const C = new Array(n + 1).fill(Infinity), accept = new Array(n + 1).fill(0);
  if (n === 1) return { expected: 1, accept: [0, 1] };
  C[n - 1] = (n + 1) / 2; accept[n] = n;
  for (let i = n - 1; i >= 1; i--) {
    const cont = C[i], f = (n + 1) / (i + 1);
    accept[i] = Math.min(i, Math.floor(cont / f + 1e-12));
    if (i > 1) { let s = 0; for (let y = 1; y <= i; y++) s += Math.min(y * f, cont); C[i - 1] = s / i; }
  }
  // C[0]: the first candidate always has relative rank 1.
  const expected = n === 2 ? Math.min(3 / 2, C[1]) : Math.min((n + 1) / 2, C[1]);
  return { expected, accept };
}

/** Full information, values iid uniform on [0,1], goal: the overall maximum. d_k solves sum_{j=1..k} (d^-j - 1)/j = 1 (k candidates still to come). */
export function fullInfoThreshold(k: number): number {
  if (k <= 0) return 0;
  const f = (d: number) => { let s = 0, p = 1; for (let j = 1; j <= k; j++) { p /= d; s += (p - 1) / j; } return s - 1; };
  let lo = 1e-9, hi = 1; for (let it = 0; it < 200; it++) { const m = (lo + hi) / 2; if (f(m) > 0) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
export function fullInfoThresholds(n: number): number[] { const o: number[] = []; for (let i = 1; i <= n; i++) o.push(fullInfoThreshold(n - i)); return o; }
/** Win probability of the threshold rule (stop at the first record above d_k), computed on a fine grid of the record value. */
export function fullInfoWin(n: number, grid = 4000): number {
  if (n <= 0) return 0;
  const xs = new Float64Array(grid + 1); for (let g = 0; g <= grid; g++) xs[g] = g / grid;
  let C = new Float64Array(grid + 1); // C_k(x): win prob continuing from a record x with k to come
  for (let k = 1; k <= n - 1; k++) {
    const prev = C, next = new Float64Array(grid + 1);
    // G(y) = max(y^(k-1), C_{k-1}(y)); integral_x^1 G(y) dy by cumulative trapezoid from the top
    let acc = 0; const h = 1 / grid;
    for (let g = grid; g >= 0; g--) {
      const y = xs[g], G = Math.max(Math.pow(y, k - 1), prev[g]);
      if (g < grid) { const y2 = xs[g + 1], G2 = Math.max(Math.pow(y2, k - 1), prev[g + 1]); acc += (G + G2) * h / 2; }
      next[g] = y * prev[g] + acc;
    }
    C = next;
  }
  let w = 0; const h = 1 / grid;
  for (let g = 0; g < grid; g++) { const a = Math.max(Math.pow(xs[g], n - 1), C[g]), b = Math.max(Math.pow(xs[g + 1], n - 1), C[g + 1]); w += (a + b) * h / 2; }
  return w;
}

/** House selling: k offers still to come, uniform on [0,1], recall not allowed. v_k = expected value of playing on optimally; accept an offer above v_{k}. */
export function houseThresholds(n: number): number[] { const v = [0]; for (let k = 1; k <= n; k++) v.push((1 + v[k - 1] * v[k - 1]) / 2); return v; }
/** Search with cost c per look at offers uniform on [lo, hi] and no deadline: reservation price and expected looks. */
export function costOfLooking(lo: number, hi: number, c: number) {
  const w = hi - lo; if (!(w > 0) || !(c >= 0)) return null;
  if (c >= w / 2) return { reservation: lo + w / 2, looks: 1, net: lo + w / 2 - c, gross: lo + w / 2, wholeRange: true };
  const V = hi - Math.sqrt(2 * c * w), looks = w / (hi - V);
  return { reservation: V, looks, net: V, gross: (V + hi) / 2, wholeRange: false };
}

/** Bruss odds algorithm: independent events with success chances p_i. Returns the first index (0-based) to stop from and the win probability. */
export function odds(p: number[]) {
  const n = p.length; let sum = 0, s = n, prod = 1, rs = 0;
  for (let i = n - 1; i >= 0; i--) {
    if (p[i] >= 1) { s = i; sum = Infinity; prod *= 0; break; }
    const r = p[i] / (1 - p[i]); sum += r; s = i;
    if (sum >= 1) break;
  }
  // success probability: exactly one success among indices s..n-1
  let q = 1; for (let i = s; i < n; i++) q *= 1 - p[i];
  let rr = 0; for (let i = s; i < n; i++) rr += p[i] >= 1 ? 0 : p[i] / (1 - p[i]);
  const win = p.slice(s).some((x) => x >= 1) ? (p.slice(s).filter((x) => x >= 1).length === 1 ? p.slice(s).reduce((a, x) => a * (x >= 1 ? 1 : 1 - x), 1) : 0) : q * rr;
  void prod; void rs;
  return { start: s, sum: Math.min(sum, 1e9), win };
}

/** Deterministic pseudo-random generator for simulations (mulberry32). */
export function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** Play the cutoff rule `games` times on random orders; returns the share that picked the best and the mean rank. */
export function simulateCutoff(n: number, r: number, games: number, seed = 1) {
  const rnd = rng(seed); let wins = 0, rankSum = 0;
  const v = new Float64Array(n);
  for (let g = 0; g < games; g++) {
    for (let i = 0; i < n; i++) v[i] = rnd();
    let bestSeen = -1; for (let i = 0; i < r; i++) if (v[i] > bestSeen) bestSeen = v[i];
    let pick = n - 1; for (let i = r; i < n; i++) if (v[i] > bestSeen) { pick = i; break; }
    let rank = 1, max = -1; for (let i = 0; i < n; i++) { if (v[i] > v[pick]) rank++; if (v[i] > max) max = v[i]; }
    if (v[pick] === max) wins++; rankSum += rank;
  }
  return { win: wins / games, meanRank: rankSum / games };
}
/** Full-information threshold rule simulated. */
export function simulateFullInfo(n: number, games: number, seed = 1) {
  const rnd = rng(seed), d = fullInfoThresholds(n); let wins = 0; const v = new Float64Array(n);
  for (let g = 0; g < games; g++) {
    let max = -1; for (let i = 0; i < n; i++) { v[i] = rnd(); if (v[i] > max) max = v[i]; }
    let pick = n - 1, rec = -1; for (let i = 0; i < n; i++) { if (v[i] > rec) { rec = v[i]; if (v[i] >= d[i]) { pick = i; break; } } }
    if (v[pick] === max) wins++;
  }
  return wins / games;
}
