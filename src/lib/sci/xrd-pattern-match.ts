// XRD pattern match: compare a measured powder pattern with reference peak lists the user supplies, score each
// reference, search for the best combination of up to three phases, and estimate phase amounts from the reference
// intensity ratio (RIR). Also simulates a reference list from a CIF (structure factors from Cromer-Mann scattering
// factors, Lorentz-polarisation factor, no preferred orientation). Plain TypeScript, no DOM.
// The scoring is fibub's own and simple (coverage x intensity agreement x position agreement); it is not the
// figure of merit of any commercial program. No reference patterns are included: you supply them.
import { findPeaks, type Peak } from './xrd.ts';
import { readStructure, expand } from './cif.ts';
import { recipMetric } from './miller.ts';
import { ff } from './xrd-pattern-match-ff.ts';

const RAD = Math.PI / 180;
export const dToTT = (d: number, lambda: number) => (lambda / (2 * d) <= 1 ? (2 * Math.asin(lambda / (2 * d))) / RAD : NaN);
export const ttToD = (tt: number, lambda: number) => lambda / (2 * Math.sin((tt * RAD) / 2));

export type RefPeak = { d: number; r: number; hkl?: string };
export type Ref = { name: string; rir: number | null; peaks: RefPeak[]; note?: string };
export type ObsPeak = { tt: number; d: number; h: number; a: number; fwhm: number };

/** Two columns: 2theta and intensity. Header lines are skipped. */
export function parsePattern(text: string): { x: number[]; y: number[] } {
  const x: number[] = [], y: number[] = [];
  for (const line of text.split(/\r?\n/)) {
    const t = line.trim(); if (!t || /^[#;%]/.test(t)) continue;
    const p = t.split(/[\s,;\t]+/).map(Number);
    if (p.length >= 2 && Number.isFinite(p[0]) && Number.isFinite(p[1])) { x.push(p[0]); y.push(p[1]); }
  }
  return { x, y };
}

/**
 * Reference peak lists. A phase starts with a line beginning > or #: its name, then optional "RIR 3.4" (I/Icor) and
 * "unit=d" or "unit=tt". Lines below give d (or 2theta) and intensity first, anything after is ignored (hkl, notes).
 */
export function parseRefs(text: string, defaultUnit: 'd' | 'tt', lambdaRef: number): { refs: Ref[]; problems: string[] } {
  const refs: Ref[] = [], problems: string[] = []; let cur: Ref | null = null, unit = defaultUnit;
  const start = (name: string, rir: number | null, u: 'd' | 'tt') => { cur = { name, rir, peaks: [] }; unit = u; refs.push(cur); };
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim(); if (!line) continue;
    if (/^[>#]/.test(line)) {
      const body = line.replace(/^[>#]\s*/, '');
      const rir = /\bRIR\s*[=:]?\s*([\d.]+)/i.exec(body), u = /\bunit\s*=\s*(d|tt|2theta|2θ)/i.exec(body);
      const name = body.replace(/[|;,]?\s*\bRIR\s*[=:]?\s*[\d.]+/i, '').replace(/[|;,]?\s*\bunit\s*=\s*\S+/i, '').replace(/[|;,\s]+$/, '').trim() || `Reference ${refs.length + 1}`;
      start(name, rir ? Number(rir[1]) : null, u ? (/^d$/i.test(u[1]) ? 'd' : 'tt') : defaultUnit); continue;
    }
    const p = line.split(/[\s,;\t]+/); const a = Number(p[0]), b = Number(p[1]);
    if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
    if (!cur) start('Reference 1', null, defaultUnit);
    const d = unit === 'd' ? a : ttToD(a, lambdaRef);
    if (!(d > 0) || !(b >= 0) || !Number.isFinite(d)) { problems.push(`Skipped "${line.slice(0, 30)}" in ${cur!.name}.`); continue; }
    cur!.peaks.push({ d, r: b, hkl: p.slice(2).join('') && !Number.isFinite(Number(p[2])) ? undefined : undefined });
  }
  for (const r of refs) { const m = Math.max(0, ...r.peaks.map((p) => p.r)); if (m > 0) r.peaks.forEach((p) => (p.r = (100 * p.r) / m)); r.peaks.sort((a, b) => b.d - a.d); }
  return { refs: refs.filter((r) => r.peaks.length), problems };
}

export function refToText(r: Ref): string {
  return `> ${r.name}${r.rir ? ` | RIR ${r.rir}` : ''} | unit=d\n${r.peaks.map((p) => `${p.d.toFixed(4)} ${p.r.toFixed(1)}${p.hkl ? ' ' + p.hkl : ''}`).join('\n')}\n`;
}

/** Observed peaks from a scan. */
export function observedPeaks(x: number[], y: number[], lambda: number, minFrac = 0.02, max = 80): ObsPeak[] {
  const { peaks } = findPeaks(x, y, { minFrac, max, shape: 'gauss', bgWidth: 4 });
  return peaks.filter((p: Peak) => p.height > 0 && p.area > 0).map((p) => ({ tt: p.tt, d: ttToD(p.tt, lambda), h: p.height, a: p.area, fwhm: p.fwhm }));
}

// ---------- scoring ----------
export type Match = { j: number; i: number; dtt: number };
export type Fit = { ref: Ref; peaks: { tt: number; r: number; d: number }[]; shift: number; scale: number; matches: Match[]; expected: number; coverage: number; intensity: number; position: number; fom: number };

export type MatchOpts = { lambda: number; tol: number; maxShift: number; minRel: number };

function refPeaksIn(ref: Ref, o: MatchOpts, lo: number, hi: number) {
  const out: { tt: number; r: number; d: number }[] = [];
  for (const p of ref.peaks) { const tt = dToTT(p.d, o.lambda); if (Number.isFinite(tt) && tt >= lo - o.maxShift && tt <= hi + o.maxShift && p.r >= o.minRel) out.push({ tt, r: p.r, d: p.d }); }
  return out;
}
function nearest(obs: ObsPeak[], tt: number): number {
  let lo = 0, hi = obs.length - 1; if (hi < 0) return -1;
  while (lo < hi) { const m = (lo + hi) >> 1; if (obs[m].tt < tt) lo = m + 1; else hi = m; }
  return lo > 0 && Math.abs(obs[lo - 1].tt - tt) < Math.abs(obs[lo].tt - tt) ? lo - 1 : lo;
}
function matchAt(obs: ObsPeak[], rp: { tt: number; r: number }[], shift: number, tol: number): Match[] {
  const m: Match[] = [];
  rp.forEach((p, j) => { const i = nearest(obs, p.tt + shift); if (i >= 0 && Math.abs(obs[i].tt - (p.tt + shift)) <= tol) m.push({ j, i, dtt: obs[i].tt - (p.tt + shift) }); });
  return m;
}
const detLimit = (obs: ObsPeak[]) => 0.8 * Math.min(...obs.map((p) => p.a));
/** An expected line that falls on the shoulder of a measured peak (within 1.2 widths) cannot be judged missing. */
function hidden(obs: ObsPeak[], tt: number, tol: number): boolean { const i = nearest(obs, tt); return i >= 0 && Math.abs(obs[i].tt - tt) <= Math.max(1.2 * obs[i].fwhm, tol); }

/** Score one reference against the observed peaks. */
export function scoreRef(obs: ObsPeak[], ref: Ref, o: MatchOpts, range: [number, number]): Fit {
  const rp = refPeaksIn(ref, o, range[0], range[1]);
  const empty: Fit = { ref, peaks: rp, shift: 0, scale: 0, matches: [], expected: 0, coverage: 0, intensity: 0, position: 0, fom: 0 };
  if (!rp.length || !obs.length) return empty;
  let best = 0, bw = -1;
  for (let sh = -o.maxShift; sh <= o.maxShift + 1e-9; sh += 0.01) {
    const w = matchAt(obs, rp, sh, o.tol).reduce((s, m) => s + rp[m.j].r * (1 - Math.abs(m.dtt) / (o.tol * 1.5)), 0) - 1e-6 * Math.abs(sh);
    if (w > bw) { bw = w; best = sh; }
  }
  const matches = matchAt(obs, rp, best, o.tol);
  if (!matches.length) return { ...empty, shift: best };
  let s = matches.reduce((t, m) => t + obs[m.i].a * rp[m.j].r, 0) / matches.reduce((t, m) => t + rp[m.j].r ** 2, 0);
  for (let it = 0; it < 3; it++) {
    const ok = matches.filter((m) => { const q = obs[m.i].a / (s * rp[m.j].r); return q > 0.25 && q < 4; });
    if (!ok.length) break; s = ok.reduce((t, m) => t + obs[m.i].a * rp[m.j].r, 0) / ok.reduce((t, m) => t + rp[m.j].r ** 2, 0);
  }
  return finish(obs, ref, rp, best, matches, s, o);
}
function finish(obs: ObsPeak[], ref: Ref, rp: { tt: number; r: number; d: number }[], shift: number, matches: Match[], s: number, o: MatchOpts): Fit {
  const dl = detLimit(obs), mj = new Set(matches.map((m) => m.j));
  let exp = 0, expW = 0, hitW = 0;
  rp.forEach((p, j) => { if (s * p.r >= dl && (mj.has(j) || !hidden(obs, p.tt + shift, o.tol))) { exp++; expW += p.r; if (mj.has(j)) hitW += p.r; } });
  const C = expW > 0 ? hitW / expW : 0;
  let num = 0, den = 0, dev = 0;
  for (const m of matches) { const a = obs[m.i].a, e = s * rp[m.j].r; num += Math.abs(a - e); den += a + e; dev += Math.abs(m.dtt) / o.tol; }
  const S = den > 0 ? Math.max(0, 1 - num / den) : 0, P = matches.length ? Math.max(0, 1 - dev / matches.length) : 0;
  let fom = 100 * C * (0.5 + 0.5 * S) * (0.7 + 0.3 * P);
  if (matches.length < Math.min(3, Math.max(1, exp))) fom *= 0.5;
  return { ref, peaks: rp, shift, scale: s, matches, expected: exp, coverage: C, intensity: S, position: P, fom };
}

/** Rank every reference by its score. */
export function rankRefs(obs: ObsPeak[], refs: Ref[], o: MatchOpts, range: [number, number]): Fit[] {
  return refs.map((r) => scoreRef(obs, r, o, range)).sort((a, b) => b.fom - a.fom);
}

// ---------- combinations ----------
export type Combo = { fits: Fit[]; scales: number[]; explained: number; score: number; fractions: { name: string; share: number; wt: number | null }[]; unexplained: ObsPeak[]; rirUsed: boolean };

/** Non-negative least squares by coordinate descent for a handful of unknowns. */
function nnls(cols: number[][], y: number[]): number[] {
  const k = cols.length, s = new Array(k).fill(0), res = y.slice();
  const nn = cols.map((c) => c.reduce((t, v) => t + v * v, 0));
  for (let it = 0; it < 300; it++) {
    let ch = 0;
    for (let a = 0; a < k; a++) {
      if (!nn[a]) continue;
      let dot = 0; for (let r = 0; r < y.length; r++) dot += cols[a][r] * res[r];
      const ns = Math.max(0, s[a] + dot / nn[a]), d = ns - s[a];
      if (d) { for (let r = 0; r < y.length; r++) res[r] -= d * cols[a][r]; s[a] = ns; ch = Math.max(ch, Math.abs(d) / (Math.abs(ns) + 1e-12)); }
    }
    if (ch < 1e-9) break;
  }
  return s;
}

/** Jointly scale several phases (shared peaks are shared) and score the combination. */
export function scoreCombo(obs: ObsPeak[], fits: Fit[], o: MatchOpts): Combo {
  const K = fits.length, dl = detLimit(obs);
  let s = fits.map((f) => f.scale);
  for (let outer = 0; outer < 4; outer++) {
    // rows are weighted by 1 / area so that every peak counts about equally (a few big, overlapped peaks would otherwise decide)
    const cols: number[][] = Array.from({ length: K }, () => []), y: number[] = [];
    for (let i = 0; i < obs.length; i++) { y.push(1); for (let k = 0; k < K; k++) cols[k].push(0); }
    fits.forEach((f, k) => f.matches.forEach((m) => (cols[k][m.i] += f.peaks[m.j].r / obs[m.i].a)));
    // expected but unmatched peaks pull the scale down (row target 0)
    fits.forEach((f, k) => { const mj = new Set(f.matches.map((m) => m.j)); f.peaks.forEach((p, j) => { if (!mj.has(j) && s[k] * p.r >= dl && !hidden(obs, p.tt + f.shift, o.tol)) { y.push(0); for (let a = 0; a < K; a++) cols[a].push(a === k ? p.r / dl : 0); } }); });
    s = nnls(cols, y);
  }
  const pred = new Array(obs.length).fill(0);
  fits.forEach((f, k) => f.matches.forEach((m) => (pred[m.i] += s[k] * f.peaks[m.j].r)));
  const total = obs.reduce((t, p) => t + p.a, 0), explained = total ? obs.reduce((t, p, i) => t + Math.min(p.a, pred[i]), 0) / total : 0;
  const refit = fits.map((f, k) => finish(obs, f.ref, f.peaks, f.shift, f.matches, s[k], o));
  const q = refit.map((f) => Math.max(1e-6, f.coverage * (0.5 + 0.5 * f.intensity) * (0.7 + 0.3 * f.position)));
  const geo = Math.exp(q.reduce((t, v) => t + Math.log(v), 0) / K);
  const unexplained = obs.filter((p, i) => pred[i] < 0.5 * p.a);
  const strong = s.map((v) => v * 100), rirUsed = fits.every((f) => f.ref.rir && f.ref.rir > 0);
  const w = strong.map((v, k) => (rirUsed ? v / fits[k].ref.rir! : v)), sw = w.reduce((a, b) => a + b, 0) || 1;
  return { fits: refit, scales: s, explained, score: 100 * explained * geo, fractions: fits.map((f, k) => ({ name: f.ref.name, share: (100 * strong[k]) / (strong.reduce((a, b) => a + b, 0) || 1), wt: rirUsed ? (100 * w[k]) / sw : null })), unexplained, rirUsed };
}

/** Best combination of up to `maxPhases` of the best-ranked references. A phase is only added if it raises the score by at least 2. */
export function bestCombo(obs: ObsPeak[], ranked: Fit[], o: MatchOpts, maxPhases = 3, pool = 10): Combo | null {
  const cand = ranked.filter((f) => f.matches.length >= 2 && f.coverage >= 0.3).slice(0, pool);
  if (!cand.length) return null;
  let best: Combo | null = null;
  for (let K = 1; K <= Math.min(maxPhases, cand.length); K++) {
    let bk: Combo | null = null;
    const pick = (start: number, chosen: Fit[]) => {
      if (chosen.length === K) { const c = scoreCombo(obs, chosen, o); if (!bk || c.score > bk.score) bk = c; return; }
      for (let a = start; a < cand.length; a++) pick(a + 1, [...chosen, cand[a]]);
    };
    pick(0, []);
    if (bk && (!best || (bk as Combo).score > best.score + 2)) best = bk;
  }
  return best;
}

// ---------- simulate from a CIF ----------
export type SimOpts = { lambda: number; ttMax: number; B?: number; minRel?: number };
/**
 * Powder pattern of a CIF: every reflection hkl to the cut-off, structure factor from the atoms in the cell
 * (occupancy times scattering factor, with an overall Debye-Waller factor exp(-B s^2)), intensity |F|^2 times the
 * Lorentz-polarisation factor (1 + cos^2 2theta) / (sin^2 theta cos theta); equivalent reflections are added, which
 * gives the multiplicity. Intensities are for an ideal powder and approximate (no ions, no anomalous scattering).
 */
export function simulateCif(text: string, o: SimOpts): Ref {
  const st = readStructure(text), atoms = expand(st), G = recipMetric(st.cell), warn: string[] = [];
  const els = [...new Set(atoms.map((a) => a.el))], missing = els.filter((e) => ff(e, 0) === null);
  if (missing.length) throw new Error(`No scattering factor for ${missing.join(', ')}.`);
  const dmin = o.lambda / (2 * Math.sin((Math.min(o.ttMax, 170) * RAD) / 2)), B = o.B ?? 0;
  const hm = Math.floor(st.cell.a / dmin), km = Math.floor(st.cell.b / dmin), lm = Math.floor(st.cell.c / dmin);
  if ((2 * hm + 1) * (2 * km + 1) * (2 * lm + 1) > 3e6) throw new Error('The cell is too large for this angle range; lower the maximum 2θ.');
  type R = { d: number; I: number; hkl: [number, number, number] };
  const refl: R[] = [];
  const cos2 = (x: number) => Math.cos(x);
  for (let h = -hm; h <= hm; h++) for (let k = -km; k <= km; k++) for (let l = -lm; l <= lm; l++) {
    if (!h && !k && !l) continue;
    const q = G[0][0] * h * h + G[1][1] * k * k + G[2][2] * l * l + 2 * (G[0][1] * h * k + G[0][2] * h * l + G[1][2] * k * l);
    if (!(q > 0)) continue;
    const d = 1 / Math.sqrt(q); if (d < dmin) continue;
    const s = 1 / (2 * d), s2 = s * s, dw = Math.exp(-B * s2);
    let re = 0, im = 0;
    for (const a of atoms) { const f = ff(a.el, s)! * a.occ * dw, ph = 2 * Math.PI * (h * a.f[0] + k * a.f[1] + l * a.f[2]); re += f * cos2(ph); im += f * Math.sin(ph); }
    const th = Math.asin(Math.min(1, o.lambda / (2 * d))), c2 = Math.cos(2 * th);
    refl.push({ d, I: (re * re + im * im) * ((1 + c2 * c2) / (Math.sin(th) ** 2 * Math.cos(th))), hkl: [h, k, l] });
  }
  refl.sort((a, b) => b.d - a.d);
  const groups: { d: number; I: number; hkl: [number, number, number] }[] = [];
  for (const r of refl) {
    const g = groups[groups.length - 1];
    if (g && Math.abs(g.d - r.d) / g.d < 2e-5) { g.I += r.I; if (r.hkl.every((v) => v >= 0) && !g.hkl.every((v) => v >= 0)) g.hkl = r.hkl; else if (r.hkl.every((v) => v >= 0) && g.hkl.every((v) => v >= 0) && r.hkl.join() > g.hkl.join()) g.hkl = r.hkl; }
    else groups.push({ d: r.d, I: r.I, hkl: r.hkl });
  }
  const top = Math.max(...groups.map((g) => g.I));
  const peaks = groups.filter((g) => g.I >= (o.minRel ?? 0.1) / 100 * top).map((g) => ({ d: g.d, r: (100 * g.I) / top, hkl: `(${g.hkl.join(' ')})` }));
  void warn;
  return { name: st.name || 'CIF', rir: null, peaks, note: `${atoms.length} atoms in the cell; Cu-like geometry, no preferred orientation.` };
}

// ---------- made-up examples ----------
/** Gaussian profile pattern from references with given scales (area units), fwhm in degrees, seeded noise. */
export function synthPattern(parts: { ref: Ref; scale: number }[], o: { lambda: number; from: number; to: number; step: number; fwhm: number; noise?: number; bg?: number; seed?: number; shift?: number }) {
  const x: number[] = [], y: number[] = []; let seed = o.seed ?? 11; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296 - 0.5) * 2;
  const pk: { tt: number; a: number }[] = [];
  for (const p of parts) for (const q of p.ref.peaks) { const tt = dToTT(q.d, o.lambda); if (Number.isFinite(tt) && tt > o.from - 1 && tt < o.to + 1) pk.push({ tt: tt + (o.shift ?? 0), a: p.scale * q.r }); }
  const sg = o.fwhm / 2.3548, k = 1 / (sg * Math.sqrt(2 * Math.PI));
  for (let t = o.from; t <= o.to + 1e-9; t += o.step) { let v = o.bg ?? 0; for (const q of pk) { const u = (t - q.tt) / sg; if (Math.abs(u) < 6) v += q.a * k * Math.exp(-0.5 * u * u); } x.push(+t.toFixed(4)); y.push(v + (o.noise ?? 0) * rnd()); }
  return { x, y };
}
