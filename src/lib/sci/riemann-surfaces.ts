// #T1333 Riemann surfaces: the sheets of z^(p/q), log z and sqrt((z-a)(z-b)), and analytic continuation along a loop.
// Pure maths, no DOM.

export type C = [number, number];
export const TAU = 2 * Math.PI;

export const cmul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
export const cabs = (a: C) => Math.hypot(a[0], a[1]);
export const carg = (a: C) => Math.atan2(a[1], a[0]);
export const csub = (a: C, b: C): C => [a[0] - b[0], a[1] - b[1]];
export const cadd = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]];
export const cdiv = (a: C, b: C): C => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
/** Principal square root (branch cut on the negative real axis, Im >= 0 on the cut). */
export function csqrt(z: C): C {
  const m = cabs(z); if (m === 0) return [0, 0];
  const re = Math.sqrt((m + z[0]) / 2), im = Math.sqrt(Math.max(0, (m - z[0]) / 2));
  return [re, z[1] < 0 ? -im : im];
}

export type Kind = 'root' | 'log' | 'sqrt2';
export type Spec = { kind: Kind; p: number; q: number; a: C; b: C; sheets: number };

/** w = z^(p/q) on the surface point with polar coordinates (r, t), t any real number (t and t + 2 pi q give the same point). */
export function rootW(p: number, q: number, r: number, t: number): C {
  const m = Math.pow(r, p / q), a = (p * t) / q; return [m * Math.cos(a), m * Math.sin(a)];
}
/** w = log z on the sheet reached after turning t radians: ln r + i t. */
export const logW = (r: number, t: number): C => [Math.log(r), t];
/** sqrt((z - a)(z - b)) as sqrt(z-a) times sqrt(z-b)... scaled so that the cut is exactly the segment [a, b] (principal product after mapping a, b to -1, +1). */
export function sqrt2W(a: C, b: C, z: C): C {
  const m: C = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d: C = [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2];
  if (cabs(d) < 1e-12) return csub(z, m); // a = b: (z - a)^2 has the single-valued root z - a
  const u = cdiv(csub(z, m), d), s1 = csqrt([u[0] - 1, u[1]]), s2 = csqrt([u[0] + 1, u[1]]);
  const dd: C = csqrt(d) as C; // sqrt(d)^2 = d, so d * sqrt(u^2-1) = sqrt(d^2 (u^2 -1))
  return cmul(cmul(dd, dd), cmul(s1, s2));
}
/** w^2 for the sqrt2 surface: (z - a)(z - b). */
export const sqrt2Square = (a: C, b: C, z: C): C => cmul(csub(z, a), csub(z, b));

/** Number of sheets: q for z^(p/q) (gcd(p,q) = 1), 2 for the square-root surface, the chosen count for log (infinitely many in truth). */
export function sheetCount(s: Spec): number { return s.kind === 'root' ? s.q : s.kind === 'sqrt2' ? 2 : s.sheets; }
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));

/** What happens to w after z walks once round the origin (root and log): a factor e^{2 pi i p/q} (root) or the addition of 2 pi i (log). */
export function monodromy(s: Spec): { kind: 'factor' | 'shift'; value: C; text: string } {
  if (s.kind === 'log') return { kind: 'shift', value: [0, TAU], text: 'w becomes w + 2πi: a new sheet, and the sheets never close up' };
  if (s.kind === 'root') { const a = (TAU * s.p) / s.q; return { kind: 'factor', value: [Math.cos(a), Math.sin(a)], text: s.q === 1 ? 'w comes back to itself' : `w is multiplied by e^(2πi·${s.p}/${s.q}), a turn of ${Math.round((360 * s.p) / s.q * 1000) / 1000}°; it takes ${s.q} loops to come back` }; }
  return { kind: 'factor', value: [-1, 0], text: 'round one branch point w becomes −w (the other sheet); round both it comes back' };
}

/** Follow w continuously along the path z_k (analytic continuation). For roots and sqrt2 the candidate whose square (q-th power) matches is the one nearest the previous value. */
export function continueAlong(s: Spec, path: C[], w0: C): C[] {
  const out: C[] = [w0];
  for (let k = 1; k < path.length; k++) {
    const z = path[k], prev = out[k - 1];
    if (s.kind === 'log') {
      const l: C = [Math.log(cabs(z)), carg(z)];
      const n = Math.round((prev[1] - l[1]) / TAU); out.push([l[0], l[1] + n * TAU]);
    } else if (s.kind === 'sqrt2') {
      const w = sqrt2W(s.a, s.b, z); const cand: C[] = [w, [-w[0], -w[1]]];
      out.push(cabs(csub(cand[0], prev)) < cabs(csub(cand[1], prev)) ? cand[0] : cand[1]);
    } else {
      // w^q = z^p: the q roots are r^(p/q) e^{i (p arg z + 2 pi m)/q}
      const r = cabs(z), th = carg(z); let best: C = [0, 0], bd = Infinity;
      for (let m = 0; m < s.q; m++) { const c = rootW(s.p, s.q, r, th + (TAU * m) / s.p); const d = cabs(csub(c, prev)); if (d < bd) { bd = d; best = c; } }
      out.push(best);
    }
  }
  return out;
}
/** A circle of radius rho round centre c, `turns` times, in `steps` steps. */
export function loop(c: C, rho: number, turns: number, steps: number, start = 0): C[] {
  const out: C[] = []; for (let k = 0; k <= steps; k++) { const t = start + (TAU * turns * k) / steps; out.push([c[0] + rho * Math.cos(t), c[1] + rho * Math.sin(t)]); } return out;
}
