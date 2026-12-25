// Icon arrays (pictographs) for communicating risk: which icons are filled, in order or scattered. Plain maths, no DOM.
import { rng } from './cindex.ts';

/** Parse "12 %", "0.12", "12 in 100" or "3 in 1000" into a proportion (0-1). Plain numbers above 1 are percentages. */
export function parseRisk(s: string): number {
  const t = s.trim().replace(/,/g, '');
  const m = t.match(/^(\d+(?:\.\d+)?)\s*(?:in|out of|\/)\s*(\d+(?:\.\d+)?)$/i);
  if (m) return Number(m[1]) / Number(m[2]);
  const p = t.match(/^(\d+(?:\.\d+)?)\s*%$/);
  if (p) return Number(p[1]) / 100;
  const x = Number(t);
  if (!Number.isFinite(x) || t === '') return NaN;
  return x > 1 ? x / 100 : x;
}
/** Indices (0..n-1) of the filled icons: the first k, or k scattered with a fixed seed. */
export function filled(n: number, p: number, scatter = false, seed = 1): Set<number> {
  const k = Math.round(p * n), idx = Array.from({ length: n }, (_, i) => i);
  if (scatter) { const R = rng(seed); for (let i = n - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; } }
  return new Set(idx.slice(0, k));
}
/** Plain sentence comparing two risks: absolute difference per n and relative change. */
export function compare(p0: number, p1: number, n = 100) {
  const a = Math.round(p0 * n), b = Math.round(p1 * n), diff = b - a, rel = p0 > 0 ? (p1 - p0) / p0 : NaN;
  return { a, b, diff, rel };
}
