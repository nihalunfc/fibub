// Charge deconvolution for electrospray mass spectra, in plain TypeScript (no DOM).
// Finds charge-state series from a peak list with the pairwise method: for two peaks of one series whose charges
// differ by k, with m/z values a < b (a carries the higher charge), the charge on a is z = k (b - h) / (b - a),
// where h is the mass added per charge (a proton, 1.007276 u, in positive mode). The neutral mass is then
// M = z (a - h). Candidates are clustered, then every cluster is checked against the whole peak list.
// Also: a zero-charge spectrum by mapping each peak to mass for every charge, and the charge of a resolved
// isotope envelope from the spacing of its peaks (about 1.00235 / z in m/z).
export const PROTON = 1.007276;
export const ISOTOPE_SPACING = 1.00235;

export type MzPeak = { mz: number; i: number };
export type Opts = { zMin: number; zMax: number; tolPpm: number; h: number; minPeaks: number; minPct: number };
export const DEFAULTS: Opts = { zMin: 3, zMax: 60, tolPpm: 100, h: PROTON, minPeaks: 4, minPct: 1 };

/** m/z of charge z for neutral mass M (h per charge: +proton, or a negative value for negative mode). */
export const mzOf = (M: number, z: number, h = PROTON) => M / z + h;

/** Parse "m/z intensity" lines (any separator). Rows without a number are skipped. */
export function parsePairs(text: string): MzPeak[] {
  const out: MzPeak[] = [];
  for (const line of text.split(/\r?\n/)) {
    const p = line.trim().split(/[\s,;\t]+/).map(Number);
    if (p.length >= 1 && Number.isFinite(p[0]) && p[0] > 0) out.push({ mz: p[0], i: p.length >= 2 && Number.isFinite(p[1]) ? p[1] : 1 });
  }
  return out.sort((a, b) => a.mz - b.mz);
}

/** A profile (many points per peak) has points closer together than a tenth of a typical peak spacing: here, more than 400 points. */
export const looksLikeProfile = (p: MzPeak[]) => p.length > 400;

/** Centroid a profile: local maxima above thrFrac of the tallest, parabolic top. */
export function pickProfile(p: MzPeak[], thrFrac = 0.01): MzPeak[] {
  let max = 0; for (const q of p) max = Math.max(max, q.i);
  const out: MzPeak[] = [];
  for (let k = 1; k < p.length - 1; k++) {
    const a = p[k - 1].i, b = p[k].i, c = p[k + 1].i;
    if (b < thrFrac * max || !(b > a) || !(b >= c)) continue;
    const d = a - 2 * b + c, off = d ? (0.5 * (a - c)) / d : 0, dx = (p[k + 1].mz - p[k - 1].mz) / 2;
    out.push({ mz: p[k].mz + off * dx, i: b - 0.25 * (a - c) * off });
  }
  return out;
}

export type Match = { z: number; mz: number; i: number; mass: number; ppm: number };
export type Series = { mass: number; sd: number; sdPpm: number; matches: Match[]; explained: number; zLow: number; zHigh: number; support: number; score: number };

/** Find charge-state series. */
export function findSeries(input: MzPeak[], o: Partial<Opts> = {}): { series: Series[]; used: number } {
  const op = { ...DEFAULTS, ...o };
  let max = 0; for (const p of input) max = Math.max(max, p.i);
  const peaks = input.filter((p) => p.i >= (op.minPct / 100) * max && p.mz > Math.abs(op.h)).sort((a, b) => b.i - a.i).slice(0, 400).sort((a, b) => a.mz - b.mz);
  const n = peaks.length, tol = op.tolPpm * 1e-6;
  if (n < 3) return { series: [], used: n };
  const total = peaks.reduce((s, p) => s + p.i, 0);
  // 1. pair candidates
  const cand: { M: number; w: number }[] = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const a = peaks[i].mz, b = peaks[j].mz, d = b - a;
    if (d < 1e-9) continue;
    for (let k = 1; k <= 3; k++) {
      const z = (k * (b - op.h)) / d;
      if (z < op.zMin + 0 || z > op.zMax + k) continue;
      const zi = Math.round(z), dz = Math.abs(z - zi), allow = Math.min(0.2, Math.max(0.04, (zi * tol * (a + b)) / d));
      if (dz > allow || zi < op.zMin || zi > op.zMax || zi - k < 1) continue;
      cand.push({ M: (zi * (a - op.h) + (zi - k) * (b - op.h)) / 2, w: Math.sqrt(peaks[i].i * peaks[j].i) });
    }
  }
  if (!cand.length) return { series: [], used: n };
  cand.sort((a, b) => a.M - b.M);
  // 2. cluster candidates: neighbours closer than the tolerance (on M) belong together
  const clusters: { M: number; cnt: number }[] = []; let cur: typeof cand = [cand[0]];
  const flush = () => { const m = cur.map((c) => c.M).sort((a, b) => a - b); clusters.push({ M: m[Math.floor(m.length / 2)], cnt: cur.length }); };
  for (let k = 1; k < cand.length; k++) { if (cand[k].M - cand[k - 1].M <= tol * cand[k].M) cur.push(cand[k]); else { flush(); cur = [cand[k]]; } }
  flush();
  clusters.sort((a, b) => b.cnt - a.cnt);
  // 3. check each cluster against the whole peak list; peaks used by a better series are not used again
  const taken = new Uint8Array(n), series: Series[] = [];
  const nearest = (mz: number) => { let lo = 0, hi = n - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (peaks[m].mz < mz) lo = m + 1; else hi = m; } return [lo - 1, lo].filter((x) => x >= 0 && x < n); };
  for (const c of clusters.slice(0, 40)) {
    if (c.cnt < 2) break;
    let M = c.M, matches: { z: number; idx: number }[] = [];
    for (let pass = 0; pass < 3; pass++) {
      matches = [];
      for (let z = op.zMin; z <= op.zMax; z++) {
        const e = mzOf(M, z, op.h); if (e <= 0) continue;
        let best = -1, bd = Infinity;
        for (const x of nearest(e)) { const dv = Math.abs(peaks[x].mz - e); if (!taken[x] && dv < bd) { bd = dv; best = x; } }
        if (best >= 0 && bd <= Math.max(tol * e, 1e-6)) matches.push({ z, idx: best });
      }
      if (matches.length < 2) break;
      let sw = 0, sm = 0; for (const m of matches) { sw += peaks[m.idx].i; sm += peaks[m.idx].i * m.z * (peaks[m.idx].mz - op.h); }
      M = sm / sw;
    }
    if (matches.length < op.minPeaks) continue;
    // keep the longest run of charges with at most one missing charge between neighbours
    matches.sort((a, b) => a.z - b.z);
    let run: typeof matches = [], best: typeof matches = [];
    for (const m of matches) { if (run.length && m.z - run[run.length - 1].z > 2) { if (run.length > best.length) best = run; run = []; } run.push(m); }
    if (run.length > best.length) best = run;
    if (best.length < op.minPeaks) continue;
    const ms: Match[] = best.map((m) => { const p = peaks[m.idx], mass = m.z * (p.mz - op.h); return { z: m.z, mz: p.mz, i: p.i, mass, ppm: 0 }; });
    let sw = 0, sm = 0; for (const m of ms) { sw += m.i; sm += m.i * m.mass; }
    const mean = sm / sw;
    ms.forEach((m) => (m.ppm = ((m.mass - mean) / mean) * 1e6));
    const rms = Math.sqrt(ms.reduce((s, m) => s + (m.mass - mean) ** 2, 0) / ms.length);
    const explained = ms.reduce((s, m) => s + m.i, 0) / total;
    series.push({ mass: mean, sd: rms, sdPpm: (rms / mean) * 1e6, matches: ms, explained, zLow: ms[0].z, zHigh: ms[ms.length - 1].z, support: c.cnt, score: explained * Math.min(1, ms.length / 8) });
    best.forEach((m) => (taken[m.idx] = 1));
  }
  series.sort((a, b) => b.score - a.score);
  return { series, used: n };
}

/**
 * Zero-charge spectrum: every peak is placed at M = z (mz - h) for each z from zMin to zMax with a Gaussian of
 * width z times the peak's own width (sigmaMz, in m/z units, from mz / R), and the heights are added.
 */
export function deconvolve(peaks: MzPeak[], o: { zMin: number; zMax: number; h: number; mMin: number; mMax: number; step: number; resolving: number }): { m: number[]; y: number[] } {
  const { zMin, zMax, h, mMin, mMax, step, resolving } = o, size = Math.min(400000, Math.max(2, Math.floor((mMax - mMin) / step) + 1)), y = new Float64Array(size);
  for (const p of peaks) {
    const sg = p.mz / resolving / 2.3548;
    for (let z = zMin; z <= zMax; z++) {
      const M = z * (p.mz - h); if (M < mMin - 5 * z * sg || M > mMax + 5 * z * sg) continue;
      const s = z * sg, k0 = Math.max(0, Math.ceil((M - 4 * s - mMin) / step)), k1 = Math.min(size - 1, Math.floor((M + 4 * s - mMin) / step));
      for (let k = k0; k <= k1; k++) { const d = (mMin + k * step - M) / s; y[k] += p.i * Math.exp(-0.5 * d * d); }
    }
  }
  return { m: Array.from({ length: size }, (_, k) => mMin + k * step), y: Array.from(y) };
}

/** Local maxima of a zero-charge spectrum above a fraction of the tallest. */
export function pickMasses(m: number[], y: number[], frac = 0.1): { mass: number; i: number }[] {
  let max = 0; for (const v of y) max = Math.max(max, v);
  const out: { mass: number; i: number }[] = [];
  for (let k = 1; k < y.length - 1; k++) if (y[k] >= frac * max && y[k] > y[k - 1] && y[k] >= y[k + 1]) {
    const d = y[k - 1] - 2 * y[k] + y[k + 1], off = d ? (0.5 * (y[k - 1] - y[k + 1])) / d : 0;
    out.push({ mass: m[k] + off * (m[1] - m[0]), i: y[k] - 0.25 * (y[k - 1] - y[k + 1]) * off });
  }
  return out;
}

export type Envelope = { z: number; zFit: number; mz: number; mass: number; lowMass: number; peaks: MzPeak[]; spacing: number };
/**
 * High-resolution data: find isotope envelopes, each a run of at least three peaks about 1.00235 / z apart.
 * `tolMz` is the allowed deviation of each peak from the ideal position, in m/z units.
 */
export function findEnvelopes(input: MzPeak[], o: { zMax?: number; h?: number; spacing?: number; tolMz?: number; minPct?: number; minPeaks?: number } = {}): Envelope[] {
  const zMax = o.zMax ?? 30, h = o.h ?? PROTON, sp = o.spacing ?? ISOTOPE_SPACING, minPeaks = o.minPeaks ?? 3;
  let max = 0; for (const p of input) max = Math.max(max, p.i);
  const peaks = input.filter((p) => p.i >= ((o.minPct ?? 2) / 100) * max).sort((a, b) => a.mz - b.mz), n = peaks.length, taken = new Uint8Array(n);
  const order = [...peaks.keys()].sort((a, b) => peaks[b].i - peaks[a].i), out: Envelope[] = [];
  for (const a of order) {
    if (taken[a]) continue;
    let best: { z: number; idx: number[] } | null = null, bestScore = 0;
    for (let z = 1; z <= zMax; z++) {
      const d = sp / z, tol = o.tolMz ?? Math.min(0.2 * d, 0.02), idx: number[] = [a];
      for (const dir of [-1, 1]) {
        let cur = a;
        for (let step = 1; step <= 12; step++) {
          const target = peaks[cur].mz + dir * d; let f = -1, bd = tol;
          for (let x = Math.max(0, cur - 40); x < Math.min(n, cur + 40); x++) { const dv = Math.abs(peaks[x].mz - target); if (!taken[x] && dv <= bd && x !== cur) { bd = dv; f = x; } }
          if (f < 0) break; idx.push(f); cur = f;
        }
      }
      if (idx.length < minPeaks) continue;
      const s = idx.reduce((t, x) => t + peaks[x].i, 0) * (1 + 0.02 * idx.length);
      if (s > bestScore * 1.0001) { bestScore = s; best = { z, idx }; }
    }
    if (!best) { taken[a] = 1; continue; }
    const ps = best.idx.map((x) => peaks[x]).sort((p, q) => p.mz - q.mz);
    // spacing by least squares on peak number against m/z
    const nn = ps.length, mx = ps.reduce((t, p) => t + p.mz, 0) / nn, my = (nn - 1) / 2; let sxy = 0, sxx = 0;
    ps.forEach((p, k) => { sxy += (p.mz - mx) * (k - my); sxx += (p.mz - mx) ** 2; });
    const spacing = sxx / sxy, ctr = ps.reduce((t, p) => t + p.i * p.mz, 0) / ps.reduce((t, p) => t + p.i, 0);
    out.push({ z: best.z, zFit: sp / spacing, mz: ctr, mass: best.z * (ctr - h), lowMass: best.z * (ps[0].mz - h), peaks: ps, spacing });
    best.idx.forEach((x) => (taken[x] = 1));
  }
  return out.sort((p, q) => q.peaks.reduce((t, x) => t + x.i, 0) - p.peaks.reduce((t, x) => t + x.i, 0));
}

/** A made-up protein ESI spectrum: charge states zLow..zHigh with a Gaussian envelope, m/z jitter in ppm (seeded). */
export function syntheticPeaks(M: number, o: { zLow: number; zHigh: number; centre?: number; width?: number; scale?: number; jitterPpm?: number; seed?: number; h?: number }): MzPeak[] {
  const { zLow, zHigh } = o, c = o.centre ?? (zLow + zHigh) / 2, w = o.width ?? 3.5, h = o.h ?? PROTON; let seed = o.seed ?? 7;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296 - 0.5) * 2;
  const out: MzPeak[] = [];
  for (let z = zLow; z <= zHigh; z++) out.push({ mz: mzOf(M, z, h) * (1 + ((o.jitterPpm ?? 0) * rnd()) * 1e-6), i: (o.scale ?? 1000) * Math.exp(-0.5 * ((z - c) / w) ** 2) });
  return out.sort((a, b) => a.mz - b.mz);
}
/** Gaussian profile through peaks: resolving power R, sampled every `step` m/z. */
export function toProfile(peaks: MzPeak[], R: number, step: number, lo: number, hi: number): MzPeak[] {
  const out: MzPeak[] = [];
  for (let x = lo; x <= hi; x += step) { let s = 0; for (const p of peaks) { const sg = p.mz / R / 2.3548; if (Math.abs(x - p.mz) < 5 * sg) s += p.i * Math.exp(-0.5 * ((x - p.mz) / sg) ** 2); } out.push({ mz: x, i: s }); }
  return out;
}
