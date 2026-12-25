// Percolation: site and bond percolation on square, triangular, honeycomb (brick-wall) and simple cubic lattices.
// Newman-Ziff (2000, 2001) sweep for all occupation probabilities at once, spanning probability, crossing-point threshold estimate,
// finite-size scaling collapse, cluster-size distribution and box-counting fractal dimension. Plain TypeScript, no DOM.
import { rng } from './spin-chains.ts';

export type LatticeKind = 'square' | 'triangular' | 'honeycomb' | 'cubic';
export type Mode = 'site' | 'bond';
export const KINDS: Record<LatticeKind, { name: string; dim: 2 | 3; maxL: number }> = {
  square: { name: 'Square', dim: 2, maxL: 512 }, triangular: { name: 'Triangular', dim: 2, maxL: 512 }, honeycomb: { name: 'Honeycomb (brick-wall)', dim: 2, maxL: 512 }, cubic: { name: 'Simple cubic (3D)', dim: 3, maxL: 48 },
};
/** Known thresholds (exact where a closed form exists, otherwise the best numerical values from the literature quoted for comparison only). */
export function threshold(kind: LatticeKind, mode: Mode): { pc: number; exact: boolean; text: string } {
  const s = Math.sin(Math.PI / 18);
  if (kind === 'square') return mode === 'bond' ? { pc: 0.5, exact: true, text: '1/2 (Kesten 1980)' } : { pc: 0.592746, exact: false, text: '0.592746 (numerical)' };
  if (kind === 'triangular') return mode === 'site' ? { pc: 0.5, exact: true, text: '1/2 (Sykes and Essam 1964)' } : { pc: 2 * s, exact: true, text: '2 sin(pi/18) = 0.347296 (Sykes and Essam 1964)' };
  if (kind === 'honeycomb') return mode === 'bond' ? { pc: 1 - 2 * s, exact: true, text: '1 - 2 sin(pi/18) = 0.652704 (Sykes and Essam 1964)' } : { pc: 0.697043, exact: false, text: '0.697043 (numerical)' };
  return mode === 'site' ? { pc: 0.3116, exact: false, text: '0.3116 (numerical)' } : { pc: 0.2488, exact: false, text: '0.2488 (numerical)' };
}
export const EXPONENTS = { nu2: 4 / 3, tau2: 187 / 91, df2: 91 / 48, nu3: 0.8765, tau3: 2.189, df3: 2.5226 };

// ---------------------------------------------------------------- lattice
export type Lattice = { kind: LatticeKind; mode: Mode; L: number; n: number; eu: Int32Array; ev: Int32Array; adjPtr: Int32Array; adj: Int32Array; flag: Uint8Array; dim: 2 | 3; items: number };
export function buildLattice(kind: LatticeKind, mode: Mode, L: number): Lattice {
  const dim = KINDS[kind].dim, n = dim === 3 ? L * L * L : L * L, eu: number[] = [], ev: number[] = [];
  const id2 = (x: number, y: number) => y * L + x;
  if (dim === 2) {
    for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
      const a = id2(x, y);
      if (kind === 'square') { if (x + 1 < L) { eu.push(a); ev.push(id2(x + 1, y)); } if (y + 1 < L) { eu.push(a); ev.push(id2(x, y + 1)); } }
      else if (kind === 'triangular') { if (x + 1 < L) { eu.push(a); ev.push(id2(x + 1, y)); } if (y + 1 < L) { eu.push(a); ev.push(id2(x, y + 1)); } if (x + 1 < L && y + 1 < L) { eu.push(a); ev.push(id2(x + 1, y + 1)); } }
      else { if (x + 1 < L) { eu.push(a); ev.push(id2(x + 1, y)); } if (y + 1 < L && (x + y) % 2 === 0) { eu.push(a); ev.push(id2(x, y + 1)); } }
    }
  } else {
    const id3 = (x: number, y: number, z: number) => (z * L + y) * L + x;
    for (let z = 0; z < L; z++) for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { const a = id3(x, y, z); if (x + 1 < L) { eu.push(a); ev.push(id3(x + 1, y, z)); } if (y + 1 < L) { eu.push(a); ev.push(id3(x, y + 1, z)); } if (z + 1 < L) { eu.push(a); ev.push(id3(x, y, z + 1)); } }
  }
  const deg = new Int32Array(n + 1); for (let i = 0; i < eu.length; i++) { deg[eu[i] + 1]++; deg[ev[i] + 1]++; }
  for (let i = 0; i < n; i++) deg[i + 1] += deg[i];
  const fill = deg.slice(0, n), adj = new Int32Array(2 * eu.length);
  for (let i = 0; i < eu.length; i++) { adj[fill[eu[i]]++] = ev[i]; adj[fill[ev[i]]++] = eu[i]; }
  const flag = new Uint8Array(n), layer = dim === 3 ? L * L : L;
  for (let v = 0; v < layer; v++) flag[v] |= 1;           // top layer
  for (let v = n - layer; v < n; v++) flag[v] |= 2;       // bottom layer
  return { kind, mode, L, n, eu: Int32Array.from(eu), ev: Int32Array.from(ev), adjPtr: deg, adj, flag, dim, items: mode === 'site' ? n : eu.length };
}

// ---------------------------------------------------------------- Newman-Ziff sweep
export type Sweep = { M: number; span: Float64Array; pinf: Float64Array; chi: Float64Array; runs: number };
const find = (par: Int32Array, i: number) => { while (par[i] >= 0) { if (par[par[i]] >= 0) par[i] = par[par[i]]; i = par[i]; } return i; };
export function nzSweep(lat: Lattice, runs: number, seed: number, stop?: () => boolean): Sweep {
  const u = rng(seed), n = lat.n, M = lat.items, par = new Int32Array(n), fl = new Uint8Array(n), perm = new Int32Array(M);
  const span = new Float64Array(M + 1), pinf = new Float64Array(M + 1), chi = new Float64Array(M + 1);
  let done = 0;
  for (let r = 0; r < runs; r++) {
    if (stop?.() && r > 0) break;
    for (let i = 0; i < M; i++) perm[i] = i;
    for (let i = M - 1; i > 0; i--) { const j = Math.floor(u() * (i + 1)), t = perm[i]; perm[i] = perm[j]; perm[j] = t; }
    let smax = 1, sumSq = 0, spanned = false;
    const site = lat.mode === 'site';
    if (site) par.fill(-1000000000); else { par.fill(-1); fl.set(lat.flag); sumSq = n; if (lat.flag.some((f) => f === 3)) spanned = true; }
    const union = (a: number, b: number) => {
      let ra = find(par, a), rb = find(par, b); if (ra === rb) return;
      if (par[ra] > par[rb]) { const t = ra; ra = rb; rb = t; }
      const sa = -par[ra], sb = -par[rb]; sumSq += 2 * sa * sb; par[ra] -= sb; par[rb] = ra; fl[ra] |= fl[rb];
      if (sa + sb > smax) smax = sa + sb; if (fl[ra] === 3) spanned = true;
    };
    for (let k = 0; k < M; k++) {
      const it = perm[k];
      if (site) {
        par[it] = -1; fl[it] = lat.flag[it]; sumSq += 1; if (smax < 1) smax = 1; if (fl[it] === 3) spanned = true;
        for (let e = lat.adjPtr[it]; e < lat.adjPtr[it + 1]; e++) { const w = lat.adj[e]; if (par[w] > -1000000000) union(it, w); }
      } else union(lat.eu[it], lat.ev[it]);
      const m = k + 1, occ = site ? m : n;
      if (spanned) span[m] += 1;
      pinf[m] += smax / n; chi[m] += occ > smax ? (sumSq - smax * smax) / (occ - smax) : 0;
    }
    done++;
  }
  for (let m = 0; m <= M; m++) { span[m] /= done; pinf[m] /= done; chi[m] /= done; }
  return { M, span, pinf, chi, runs: done };
}
/** Convolve canonical averages Q_n with the binomial weights B(M, n, p). */
export function convolve(Q: Float64Array, M: number, p: number): number {
  if (p <= 0) return Q[0]; if (p >= 1) return Q[M];
  const mean = M * p, sd = Math.sqrt(M * p * (1 - p)), lo = Math.max(0, Math.floor(mean - 9 * sd - 3)), hi = Math.min(M, Math.ceil(mean + 9 * sd + 3));
  const lf = logFact(M), lp = Math.log(p), lq = Math.log(1 - p); let s = 0, wsum = 0;
  for (let n = lo; n <= hi; n++) { const w = Math.exp(lf[M] - lf[n] - lf[M - n] + n * lp + (M - n) * lq); s += w * Q[n]; wsum += w; }
  return s / wsum;
}
const LF = new Map<number, Float64Array>();
function logFact(M: number) { let a = LF.get(M); if (!a) { a = new Float64Array(M + 1); for (let i = 1; i <= M; i++) a[i] = a[i - 1] + Math.log(i); LF.set(M, a); } return a; }

export type Curve = { L: number; M: number; runs: number; p: number[]; span: number[]; pinf: number[]; chi: number[] };
export function curveOf(lat: Lattice, sw: Sweep, p: number[]): Curve {
  return { L: lat.L, M: sw.M, runs: sw.runs, p, span: p.map((x) => convolve(sw.span, sw.M, x)), pinf: p.map((x) => convolve(sw.pinf, sw.M, x)), chi: p.map((x) => convolve(sw.chi, sw.M, x)) };
}
/** Crossing points of the spanning-probability curves of neighbouring sizes; returns each crossing and their mean. */
export function crossing(curves: Curve[]): { pairs: { L1: number; L2: number; p: number }[]; mean: number; sd: number } {
  const pairs: { L1: number; L2: number; p: number }[] = [];
  for (let i = 0; i + 1 < curves.length; i++) {
    const a = curves[i], b = curves[i + 1];
    for (let k = 1; k < a.p.length; k++) {
      const d0 = a.span[k - 1] - b.span[k - 1], d1 = a.span[k] - b.span[k];
      if (a.span[k] > 0.02 && a.span[k] < 0.98 && d0 > 0 && d1 <= 0) { const t = d0 / (d0 - d1); pairs.push({ L1: a.L, L2: b.L, p: a.p[k - 1] + t * (a.p[k] - a.p[k - 1]) }); break; }
    }
  }
  const mean = pairs.reduce((s, x) => s + x.p, 0) / (pairs.length || 1);
  return { pairs, mean: pairs.length ? mean : NaN, sd: pairs.length > 1 ? Math.sqrt(pairs.reduce((s, x) => s + (x.p - mean) ** 2, 0) / (pairs.length - 1)) : NaN };
}
/** Collapse: x = (p - pc) L^(1/nu). Returns a spread measure (smaller is a better collapse). */
export function collapseSpread(curves: Curve[], pc: number, nu: number): number {
  const xs = curves.map((c) => c.p.map((p) => (p - pc) * Math.pow(c.L, 1 / nu)));
  const lo = Math.max(...xs.map((x) => x[0])), hi = Math.min(...xs.map((x) => x[x.length - 1])), lo2 = Math.max(lo, -4), hi2 = Math.min(hi, 4); if (!(hi2 > lo2)) return Infinity;
  let tot = 0, cnt = 0;
  for (let g = 0; g < 60; g++) {
    const x = lo2 + (hi2 - lo2) * g / 59, ys: number[] = [];
    curves.forEach((c, ci) => { const X = xs[ci]; let j = 0; while (j < X.length - 2 && X[j + 1] < x) j++; if (X[j] <= x && x <= X[j + 1]) { const t = (x - X[j]) / (X[j + 1] - X[j]); ys.push(c.span[j] + t * (c.span[j + 1] - c.span[j])); } });
    if (ys.length >= 2) { const m = ys.reduce((a, b) => a + b, 0) / ys.length; tot += ys.reduce((a, b) => a + (b - m) ** 2, 0) / ys.length; cnt++; }
  }
  return cnt ? tot / cnt : Infinity;
}
export function bestNu(curves: Curve[], pc: number): number {
  let best = 1, bs = Infinity; for (let nu = 0.5; nu <= 2.5001; nu += 0.01) { const s = collapseSpread(curves, pc, nu); if (s < bs) { bs = s; best = nu; } } return best;
}

// ---------------------------------------------------------------- snapshot: clusters at one p
export type Snapshot = { L: number; dim: 2 | 3; labels: Int32Array; sizes: Map<number, number>; spanLabel: number; largest: number; largestLabel: number; n: number; occupied: number; meanSize: number; pinf: number; spans: boolean; slice: Int32Array };
export function snapshot(lat: Lattice, p: number, seed: number): Snapshot {
  const u = rng(seed), n = lat.n, par = new Int32Array(n).fill(-1), fl = new Uint8Array(n), occ = new Uint8Array(n);
  let occupied = 0;
  if (lat.mode === 'site') { for (let i = 0; i < n; i++) if (u() < p) { occ[i] = 1; occupied++; } } else { occ.fill(1); occupied = n; }
  for (let i = 0; i < n; i++) if (occ[i]) fl[i] = lat.flag[i];
  const un = (a: number, b: number) => { let ra = find(par, a), rb = find(par, b); if (ra === rb) return; if (par[ra] > par[rb]) { const t = ra; ra = rb; rb = t; } par[ra] += par[rb]; par[rb] = ra; fl[ra] |= fl[rb]; };
  if (lat.mode === 'site') { for (let i = 0; i < lat.eu.length; i++) if (occ[lat.eu[i]] && occ[lat.ev[i]]) un(lat.eu[i], lat.ev[i]); }
  else for (let i = 0; i < lat.eu.length; i++) if (u() < p) un(lat.eu[i], lat.ev[i]);
  const labels = new Int32Array(n).fill(-1), sizes = new Map<number, number>(); let largest = 0, largestLabel = -1, spanLabel = -1;
  for (let i = 0; i < n; i++) if (occ[i]) { const r = find(par, i); labels[i] = r; if (!sizes.has(r)) { const s = -par[r]; sizes.set(r, s); if (s > largest) { largest = s; largestLabel = r; } if (fl[r] === 3 && (spanLabel < 0 || s > sizes.get(spanLabel)!)) spanLabel = r; } }
  let s1 = 0, s2 = 0; for (const [r, s] of sizes) if (r !== largestLabel) { s1 += s; s2 += s * s; }
  const L = lat.L, slice = lat.dim === 3 ? labels.slice((L >> 1) * L * L, ((L >> 1) + 1) * L * L) : labels;
  return { L, dim: lat.dim, labels, sizes, spanLabel, largest, largestLabel, n, occupied, meanSize: s1 ? s2 / s1 : 0, pinf: largest / n, spans: spanLabel >= 0, slice };
}
/** Cluster-size distribution n_s (clusters of size s per site), log-binned, from many snapshots, and a power-law fit n_s ~ s^-tau over a size window. */
export function clusterDistribution(lat: Lattice, p: number, seed: number, samples: number) {
  const hist = new Map<number, number>(); let maxS = 1;
  for (let k = 0; k < samples; k++) { const sn = snapshot(lat, p, seed + 7919 * k); for (const [r, s] of sn.sizes) if (r !== sn.largestLabel || sn.largest < 0.2 * sn.n) { hist.set(s, (hist.get(s) ?? 0) + 1); if (s > maxS) maxS = s; } }
  const bins: { s: number; n: number }[] = [], ratio = 1.5; let lo = 1;
  while (lo <= maxS) { const hi = Math.max(lo + 1, Math.ceil(lo * ratio)); let cnt = 0; for (let s = lo; s < hi; s++) cnt += hist.get(s) ?? 0; const w = hi - lo; if (cnt > 0) bins.push({ s: Math.sqrt(lo * (hi - 1 || lo)), n: cnt / (w * samples * lat.n) }); lo = hi; }
  return { bins, maxS };
}
export function fitPower(x: number[], y: number[], lo: number, hi: number) {
  const pts = x.map((v, i) => [Math.log(v), Math.log(y[i]), v] as const).filter((p) => p[2] >= lo && p[2] <= hi && Number.isFinite(p[1]));
  if (pts.length < 3) return null; const n = pts.length, mx = pts.reduce((a, p) => a + p[0], 0) / n, my = pts.reduce((a, p) => a + p[1], 0) / n;
  let sxx = 0, sxy = 0; for (const p of pts) { sxx += (p[0] - mx) ** 2; sxy += (p[0] - mx) * (p[1] - my); }
  const slope = sxy / sxx; let res = 0; for (const p of pts) res += (p[1] - my - slope * (p[0] - mx)) ** 2;
  return { slope, se: Math.sqrt(res / Math.max(n - 2, 1) / sxx), n };
}
/** Box-counting dimension of the spanning (or largest) cluster in a 2D lattice, averaged over lattices. */
export function fractalDimension(lat: Lattice, p: number, seed: number, samples: number) {
  if (lat.dim !== 2) throw new Error('Box counting is available for the 2D lattices.');
  const L = lat.L, sizes: number[] = []; for (let b = 1; b <= L / 4; b *= 2) sizes.push(b);
  const acc = new Array(sizes.length).fill(0); let used = 0;
  for (let k = 0; k < samples; k++) {
    const sn = snapshot(lat, p, seed + 104729 * k), target = sn.spanLabel >= 0 ? sn.spanLabel : sn.largestLabel; if (target < 0) continue; used++;
    sizes.forEach((b, i) => { const nb = Math.ceil(L / b), seen = new Uint8Array(nb * nb); let c = 0; for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) if (sn.labels[y * L + x] === target) { const id = Math.floor(y / b) * nb + Math.floor(x / b); if (!seen[id]) { seen[id] = 1; c++; } } acc[i] += c; });
  }
  if (!used) throw new Error('No cluster found: try a larger p.');
  const eps = sizes.map((b) => b), counts = acc.map((v) => v / used), usable = eps.map((e, i) => i).filter((i) => i >= 1 && counts[i] > 3); // boxes of size 1 mostly measure the lattice, not the fractal
  const f = fitPower(usable.map((i) => 1 / eps[i]), usable.map((i) => counts[i]), 0, 1e9);
  return { eps, counts, d: f ? f.slope : NaN, se: f?.se ?? NaN, used };
}

/** Summed-area table of a 0/1 mask on an L x L grid ((L + 1)^2 entries) and the number of mask cells in the box |dx|, |dy| <= r around (cx, cy) (the box must lie inside the grid). */
export function summedArea(mask: ArrayLike<number>, L: number): Float64Array { const W = L + 1, S = new Float64Array(W * W); for (let y = 0; y < L; y++) { let row = 0; for (let x = 0; x < L; x++) { row += mask[y * L + x] ? 1 : 0; S[(y + 1) * W + x + 1] = S[y * W + x + 1] + row; } } return S; }
export function boxSum(S: Float64Array, L: number, cx: number, cy: number, r: number): number { const W = L + 1, x0 = cx - r, x1 = cx + r + 1, y0 = cy - r, y1 = cy + r + 1; return S[y1 * W + x1] - S[y0 * W + x1] - S[y1 * W + x0] + S[y0 * W + x0]; }
/** Mass-radius scaling of the spanning (or largest) cluster at p (use p_c): M(r) = number of cluster sites within the box |dx|, |dy| <= r centred on a random site of the cluster,
 *  averaged over many centres per lattice (summed-area table, so every centre costs O(1)) and over lattices. M(r) ~ r^df, so the log-log slope is the fractal dimension
 *  (91/48 = 1.8958 on 2D lattices). Centres stay at least r from the edge, so boxes are never cut; the largest radius is L/4. */
export function massRadius(lat: Lattice, p: number, seed: number, runs: number, centres = 200, window?: [number, number], spanningOnly = true) {
  if (lat.dim !== 2) throw new Error('Mass-radius scaling is available for the 2D lattices.');
  const L = lat.L, radii: number[] = []; for (let r = 2; r <= L / 4; r *= 2) radii.push(r);
  const win = window ?? [4, L / 16]; // r = 2 sees the lattice, the largest radii see the edge of the sample
  if (radii.length < 3) throw new Error('Use a lattice of at least 32 x 32 for the mass-radius fit.');
  const sum = new Float64Array(radii.length), cnt = new Float64Array(radii.length), sumRun = radii.map(() => [] as number[]);
  let used = 0, spanned = 0; const u = rng(seed ^ 0x5bd1e995);
  for (let k = 0; k < runs; k++) {
    const sn = snapshot(lat, p, seed + 15485863 * k), target = sn.spanLabel >= 0 ? sn.spanLabel : spanningOnly ? -1 : sn.largestLabel; if (target < 0) continue; used++; if (sn.spanLabel >= 0) spanned++;
    const mask = new Uint8Array(L * L); for (let i = 0; i < L * L; i++) mask[i] = sn.labels[i] === target ? 1 : 0; const S = summedArea(mask, L);
    const sites: number[] = []; for (let i = 0; i < L * L; i++) if (sn.labels[i] === target) sites.push(i);
    const box = (cx: number, cy: number, r: number) => boxSum(S, L, cx, cy, r);
    radii.forEach((r, ri) => { let tot = 0, c = 0; const inner = sites.filter((i) => { const x = i % L, y = (i - x) / L; return x >= r && x < L - r && y >= r && y < L - r; }); if (!inner.length) return; for (let t = 0; t < centres; t++) { const i = inner[Math.floor(u() * inner.length)], x = i % L, y = (i - x) / L; tot += box(x, y, r); c++; } sum[ri] += tot / c; cnt[ri]++; sumRun[ri].push(tot / c); });
  }
  if (!used) throw new Error('No spanning cluster in any run: use more runs or a larger p.');
  const mass = radii.map((_, i) => (cnt[i] ? sum[i] / cnt[i] : NaN)), size = radii.map((r) => 2 * r + 1);
  const ok = radii.map((r, i) => i).filter((i) => radii[i] >= win[0] && radii[i] <= win[1] && Number.isFinite(mass[i]) && mass[i] > 0);
  const f = fitPower(ok.map((i) => size[i]), ok.map((i) => mass[i]), 0, 1e9);
  // local slopes between neighbouring radii, and a standard error from the run-to-run spread of the fitted slopes (blocks of runs)
  const local = radii.slice(1).map((_, i) => (Number.isFinite(mass[i]) && Number.isFinite(mass[i + 1]) ? Math.log(mass[i + 1] / mass[i]) / Math.log(size[i + 1] / size[i]) : NaN));
  const slopes: number[] = []; const nb = Math.min(8, Math.floor(used / 2)); if (nb >= 2) for (let b = 0; b < nb; b++) { const idx = ok.filter((i) => sumRun[i].length >= used - 1 || true); const m = idx.map((i) => { const v = sumRun[i].filter((_, j) => j % nb === b); return v.length ? v.reduce((a, c) => a + c, 0) / v.length : NaN; }); const g = fitPower(idx.map((i) => size[i]), m, 0, 1e9); if (g) slopes.push(g.slope); }
  const mean = slopes.reduce((a, c) => a + c, 0) / (slopes.length || 1), blockSe = slopes.length > 1 ? Math.sqrt(slopes.reduce((a, c) => a + (c - mean) ** 2, 0) / (slopes.length - 1) / slopes.length) : NaN;
  return { radii, mass, local, d: f ? f.slope : NaN, se: blockSe, fitSe: f?.se ?? NaN, used, spanned, window: win };
}

// ---------------------------------------------------------------- exact enumeration for tiny lattices
export function exactSpan(lat: Lattice, p: number): number {
  const M = lat.items; if (M > 24) throw new Error('Too many items to enumerate.');
  let total = 0;
  for (let mask = 0; mask < (1 << M); mask++) {
    let k = 0; for (let m = mask; m; m &= m - 1) k++;
    const w = Math.pow(p, k) * Math.pow(1 - p, M - k); if (!w) continue;
    const par = new Int32Array(lat.n).fill(-1), fl = new Uint8Array(lat.n); let spanned = false;
    const un = (a: number, b: number) => { let ra = find(par, a), rb = find(par, b); if (ra === rb) return; par[ra] += par[rb]; par[rb] = ra; fl[ra] |= fl[rb]; if (fl[ra] === 3) spanned = true; };
    if (lat.mode === 'site') {
      for (let i = 0; i < lat.n; i++) if (mask & (1 << i)) { fl[i] = lat.flag[i]; if (fl[i] === 3) spanned = true; } else par[i] = -1000000;
      for (let i = 0; i < lat.eu.length; i++) { const a = lat.eu[i], b = lat.ev[i]; if ((mask & (1 << a)) && (mask & (1 << b))) un(a, b); }
    } else { for (let i = 0; i < lat.n; i++) fl[i] = lat.flag[i]; for (let i = 0; i < lat.n; i++) if (fl[i] === 3) spanned = true; for (let i = 0; i < M; i++) if (mask & (1 << i)) un(lat.eu[i], lat.ev[i]); }
    if (spanned) total += w;
  }
  return total;
}
export function checkSettings(kind: LatticeKind, Ls: number[], runs: number): string {
  if (!Ls.length) return 'Give at least two sizes, for example 16, 32, 64.';
  const K = KINDS[kind]; for (const L of Ls) { if (!Number.isInteger(L) || L < 4) return 'Sizes are whole numbers of at least 4.'; if (L > K.maxL) return `${K.name} sizes are limited to ${K.maxL}.`; }
  if (!Number.isInteger(runs) || runs < 1) return 'Use at least 1 run.';
  const cost = Ls.reduce((s, L) => s + (K.dim === 3 ? L ** 3 * 3 : L * L * 2), 0) * runs; if (cost > 6e8) return 'That is too much work for the browser: use fewer runs or smaller sizes.';
  return '';
}
