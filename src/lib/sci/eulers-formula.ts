// Euler's formula e^{i theta} = cos theta + i sin theta (#T1811). Pure maths, no DOM. Complex numbers are [re, im].
export type C = [number, number];
export const cis = (t: number): C => [Math.cos(t), Math.sin(t)];
export const add = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]];
export const sub = (a: C, b: C): C => [a[0] - b[0], a[1] - b[1]];
export const mul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
export const abs = (a: C) => Math.hypot(a[0], a[1]);
export const arg = (a: C) => Math.atan2(a[1], a[0]);
export const exp = (a: C): C => { const r = Math.exp(a[0]); return [r * Math.cos(a[1]), r * Math.sin(a[1])]; };
/** Principal logarithm plus 2 pi i k (the other branches). Undefined (null) at 0. */
export const log = (a: C, k = 0): C | null => (a[0] === 0 && a[1] === 0 ? null : [Math.log(abs(a)), arg(a) + 2 * Math.PI * k]);
/** z^w = exp(w (Log z + 2 pi i k)): branch k = 0 is the principal value. */
export function pow(z: C, w: C, k = 0): C | null {
  if (z[0] === 0 && z[1] === 0) return w[0] > 0 ? [0, 0] : null;
  const l = log(z, k)!; return exp(mul(w, l));
}

/** The n little rotations of (1 + i theta / n)^n: the corners z_0 = 1, z_1, ..., z_n. */
export function limitPath(theta: number, n: number): C[] {
  const f: C = [1, theta / n], out: C[] = [[1, 0]]; let z: C = [1, 0];
  for (let k = 0; k < n; k++) { z = mul(z, f); out.push(z); }
  return out;
}
/** Closed form of (1 + i theta / n)^n by modulus and angle (no rounding build-up even for huge n). */
export function limitValue(theta: number, n: number): C { const r = Math.pow(1 + (theta / n) ** 2, n / 2), a = n * Math.atan(theta / n); return [r * Math.cos(a), r * Math.sin(a)]; }
/** Partial sums s_0..s_N of sum (i theta)^k / k!, and the terms. */
export function seriesPath(theta: number, N: number): { sums: C[]; terms: C[] } {
  const sums: C[] = [], terms: C[] = []; let t: C = [1, 0], s: C = [1, 0]; terms.push(t); sums.push(s);
  for (let k = 1; k <= N; k++) { t = mul(t, [0, theta / k]); terms.push(t); s = add(s, t); sums.push(s); }
  return { sums, terms };
}
/** The n-th roots of unity e^{2 pi i k / n}. */
export const roots = (n: number): C[] => Array.from({ length: n }, (_, k) => cis((2 * Math.PI * k) / n));
/** All n values of z^(1/n) (n-th roots of z), principal first. */
export function nthRoots(z: C, n: number): C[] { const r = Math.pow(abs(z), 1 / n), a = arg(z); return Array.from({ length: n }, (_, k) => { const t = (a + 2 * Math.PI * k) / n; return [r * Math.cos(t), r * Math.sin(t)] as C; }); }
/** Principal-value reduction of an angle to (-pi, pi]. */
export const principal = (t: number) => { let a = t - 2 * Math.PI * Math.floor((t + Math.PI) / (2 * Math.PI)); if (a <= -Math.PI + 1e-15) a = Math.PI; return a; };

/** Read a complex number typed as 3, -2.5, i, -i, 2i, 1+2i, 1 - 0.5i, 3e-2+i; also "pi" and "e". Returns null if unreadable. */
export function parseComplex(s: string): C | null {
  let t = s.trim().toLowerCase().replace(/\s+/g, '').replace(/−/g, '-').replace(/,/g, '.');
  if (!t || /[0-9.]\s+[0-9.]/.test(s)) return null;
  t = t.replace(/pi|π/g, '(' + Math.PI + ')').replace(/(?<![0-9.])e(?![0-9+\-])/g, '(' + Math.E + ')');
  if (/[^0-9.+\-()ie*/]/.test(t.replace(/e(?=[+-]?\d)/g, ''))) return null;
  // split into signed terms at + or - that are not after an exponent e or an opening bracket
  const terms: string[] = []; let cur = '', depth = 0;
  for (let i = 0; i < t.length; i++) { const c = t[i]; if (c === '(') depth++; if (c === ')') depth--; if ((c === '+' || c === '-') && depth === 0 && i > 0 && !/[e*/]/.test(t[i - 1]) ) { terms.push(cur); cur = c; } else if ((c === '+' || c === '-') && depth === 0 && i > 0 && /[e]/.test(t[i - 1]) && !/\d/.test(t[i - 2] ?? '')) { terms.push(cur); cur = c; } else cur += c; }
  terms.push(cur);
  let re = 0, im = 0;
  for (const raw of terms) {
    if (!raw) return null;
    const isIm = raw.endsWith('i'); const body = isIm ? raw.slice(0, -1) : raw;
    if (!isIm && (body === '' || body === '+' || body === '-')) return null;
    const val = body === '' || body === '+' ? 1 : body === '-' ? -1 : evalNum(body);
    if (val === null || !Number.isFinite(val)) return null;
    if (isIm) im += val; else re += val;
  }
  return [re, im];
}
function evalNum(b: string): number | null {
  if (!/^[0-9.+\-()e*/]+$/.test(b)) return null;
  // tiny safe evaluator: numbers, + - * /, brackets (no eval)
  let i = 0;
  const num = (): number | null => { const m = b.slice(i).match(/^[0-9]*\.?[0-9]+(?:e[+-]?[0-9]+)?|^[0-9]+\.?/); if (!m) return null; i += m[0].length; return Number(m[0]); };
  const atom = (): number | null => { if (b[i] === '(') { i++; const v = expr(); if (b[i] !== ')') return null; i++; return v; } if (b[i] === '-') { i++; const v = atom(); return v === null ? null : -v; } if (b[i] === '+') { i++; return atom(); } return num(); };
  const term = (): number | null => { let v = atom(); while (v !== null && (b[i] === '*' || b[i] === '/')) { const o = b[i++], w = atom(); if (w === null) return null; v = o === '*' ? v * w : v / w; } return v; };
  const expr = (): number | null => { let v = term(); while (v !== null && (b[i] === '+' || b[i] === '-')) { const o = b[i++], w = term(); if (w === null) return null; v = o === '+' ? v + w : v - w; } return v; };
  const v = expr(); return i === b.length ? v : null;
}
