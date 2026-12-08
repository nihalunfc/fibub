// Classical control, the everyday jobs of MATLAB's Control Toolbox: transfer functions typed as polynomials or as
// zeros, poles and gain, a time delay as a Pade fraction, the root locus with its breakaway points, asymptotes and
// imaginary-axis crossings, the Routh table, Bode and Nyquist data with gain and phase margins, and the step and
// impulse response of the closed loop. Plain TypeScript, no DOM.
//   Loop: forward path K*G(s), feedback H(s), so L(s) = K G(s) H(s) and closed loop T = K G / (1 + K G H).

export type C = { re: number; im: number };
export const c = (re: number, im = 0): C => ({ re, im });
export const cadd = (a: C, b: C): C => c(a.re + b.re, a.im + b.im);
export const csub = (a: C, b: C): C => c(a.re - b.re, a.im - b.im);
export const cmul = (a: C, b: C): C => c(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
export const cdiv = (a: C, b: C): C => { const d = b.re * b.re + b.im * b.im; return c((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d); };
export const cabs = (a: C) => Math.hypot(a.re, a.im);
export const carg = (a: C) => Math.atan2(a.im, a.re);

/** Polynomial coefficients, highest power first: [1, 3, 2] is s^2 + 3s + 2. */
export type Poly = number[];

export function trim(p: Poly, tol = 0): Poly {
  let i = 0; while (i < p.length - 1 && Math.abs(p[i]) <= tol) i++;
  return p.slice(i);
}
export const padd = (a: Poly, b: Poly): Poly => {
  const n = Math.max(a.length, b.length), r = new Array(n).fill(0);
  a.forEach((v, i) => { r[n - a.length + i] += v; }); b.forEach((v, i) => { r[n - b.length + i] += v; });
  return trim(r);
};
export const pscale = (a: Poly, k: number): Poly => a.map((v) => v * k);
export const pmul = (a: Poly, b: Poly): Poly => {
  const r = new Array(a.length + b.length - 1).fill(0);
  for (let i = 0; i < a.length; i++) for (let j = 0; j < b.length; j++) r[i + j] += a[i] * b[j];
  return r;
};
export const pderiv = (a: Poly): Poly => (a.length < 2 ? [0] : a.slice(0, -1).map((v, i) => v * (a.length - 1 - i)));
export const degree = (a: Poly) => trim(a).length - 1;
export function peval(p: Poly, s: C): C { let r = c(0); for (const k of p) r = cadd(cmul(r, s), c(k)); return r; }
export function pevalReal(p: Poly, x: number): number { let r = 0; for (const k of p) r = r * x + k; return r; }

/** Polynomial with the given (complex) roots; conjugate pairs must both be listed. */
export function fromRoots(roots: C[]): Poly {
  let p: C[] = [c(1)];
  for (const r of roots) {
    const q: C[] = new Array(p.length + 1).fill(null).map(() => c(0));
    p.forEach((v, i) => { q[i] = cadd(q[i], v); q[i + 1] = csub(q[i + 1], cmul(v, r)); });
    p = q;
  }
  return p.map((v) => v.re);
}

/** All roots of a polynomial (Aberth-Ehrlich iteration, polished by Newton). Exact zeros are taken out first. */
export function roots(p0: Poly): C[] {
  let p = trim(p0, 0);
  const out: C[] = [];
  while (p.length > 1 && p[p.length - 1] === 0) { out.push(c(0)); p = p.slice(0, -1); }
  const n = p.length - 1;
  if (n < 1) return out;
  if (n === 1) { out.push(c(-p[1] / p[0])); return out; }
  const a = p.map((v) => v / p[0]);
  if (n === 2) {
    const d = a[1] * a[1] - 4 * a[2];
    if (d >= 0) { const sq = Math.sqrt(d), q = -0.5 * (a[1] + (a[1] >= 0 ? sq : -sq)); const r1 = q, r2 = q === 0 ? 0 : a[2] / q; out.push(c(r1 / 1), c(r2)); if (q === 0) { out[out.length - 2] = c(0); } }
    else { out.push(c(-a[1] / 2, Math.sqrt(-d) / 2), c(-a[1] / 2, -Math.sqrt(-d) / 2)); }
    return out;
  }
  // Initial guesses on a circle whose radius follows the root-size estimate.
  let rad = 0; for (let k = 1; k <= n; k++) rad = Math.max(rad, Math.pow(Math.abs(a[k]), 1 / k));
  rad = Math.max(rad * 0.7, 1e-3);
  const z: C[] = Array.from({ length: n }, (_, k) => { const th = (2 * Math.PI * k) / n + 0.4; return c(rad * Math.cos(th), rad * Math.sin(th)); });
  const dp = pderiv(a);
  for (let it = 0; it < 300; it++) {
    let worst = 0;
    for (let i = 0; i < n; i++) {
      const f = peval(a, z[i]), fp = peval(dp, z[i]);
      if (cabs(f) === 0) continue;
      const ratio = cdiv(f, fp);
      let sum = c(0);
      for (let j = 0; j < n; j++) if (j !== i) { const d = csub(z[i], z[j]); if (cabs(d) > 0) sum = cadd(sum, cdiv(c(1), d)); }
      const corr = cdiv(ratio, csub(c(1), cmul(ratio, sum)));
      if (!Number.isFinite(corr.re) || !Number.isFinite(corr.im)) continue;
      z[i] = csub(z[i], corr);
      worst = Math.max(worst, cabs(corr) / Math.max(1, cabs(z[i])));
    }
    if (worst < 1e-15) break;
  }
  for (const r of z) { if (Math.abs(r.im) < 1e-9 * Math.max(1, Math.abs(r.re))) r.im = 0; out.push(r); }
  return out;
}

// ---------- typing a polynomial or a list of roots ----------
/** Read "s^2 + 3s + 2", "(s+1)(s+2)", "2*(s+3)" or a coefficient list "1 3 2" / "[1, 3, 2]". */
export function parsePoly(text: string): Poly {
  const t = text.trim();
  if (!t) throw new Error('Type a polynomial, like s^2 + 3s + 2, or its coefficients, like 1 3 2.');
  if (/^[\[\]\d\s,;.eE+-]+$/.test(t) && !/[+-]\s*\d/.test(t.replace(/^\s*[+-]/, '').replace(/[eE][+-]\d/g, 'e0')) || /^\[.*\]$/.test(t)) {
    const parts = t.replace(/[\[\]]/g, '').split(/[\s,;]+/).filter(Boolean);
    const v = parts.map(Number);
    if (!v.length || v.some((x) => !Number.isFinite(x))) throw new Error('A coefficient list holds numbers only, like 1 3 2.');
    return trim(v);
  }
  let i = 0;
  const peek = () => t[i];
  const ws = () => { while (i < t.length && /\s/.test(t[i])) i++; };
  const fail = () => { throw new Error('Could not read the polynomial. Use s, numbers, + - * ^ and brackets, like (s+1)(s+2) or 2s^2 + 3.'); };
  function expr(): Poly { ws(); let r = term(); for (;;) { ws(); if (peek() === '+') { i++; r = padd(r, term()); } else if (peek() === '-') { i++; r = padd(r, pscale(term(), -1)); } else break; } return r; }
  function term(): Poly {
    ws(); let neg = false; while (peek() === '-' || peek() === '+') { if (peek() === '-') neg = !neg; i++; ws(); }
    let r = power();
    for (;;) {
      ws();
      if (peek() === '*') { i++; r = pmul(r, power()); }
      else if (peek() === '(' || peek() === 's' || peek() === 'S' || (peek() !== undefined && /[\d.]/.test(peek()))) r = pmul(r, power());
      else break;
    }
    return neg ? pscale(r, -1) : r;
  }
  function power(): Poly {
    ws(); const b = atom(); ws();
    if (peek() === '^') { i++; ws(); let neg = false; if (peek() === '-') { neg = true; i++; } const m = /^\d+/.exec(t.slice(i)); if (!m || neg) fail(); i += m![0].length; const e = Number(m![0]); if (e > 40) throw new Error('Powers above 40 are not supported.'); let r: Poly = [1]; for (let k = 0; k < e; k++) r = pmul(r, b); return r; }
    return b;
  }
  function atom(): Poly {
    ws(); const ch = peek();
    if (ch === '(') { i++; const r = expr(); ws(); if (peek() !== ')') fail(); i++; return r; }
    if (ch === 's' || ch === 'S') { i++; return [1, 0]; }
    const m = /^(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/.exec(t.slice(i));
    if (!m) fail();
    i += m![0].length; return [Number(m![0])];
  }
  const r = expr(); ws(); if (i < t.length) fail();
  if (r.some((v) => !Number.isFinite(v))) fail();
  return trim(r);
}

/** Read a list of roots: "-1, -2", "-1 +- 2j", "0, -3+4j". A complex number with a "±" or "+-" adds its conjugate. */
export function parseRoots(text: string): C[] {
  const out: C[] = [];
  const t = text.replace(/\+\/-/g, '±').replace(/\+-/g, '±').replace(/\s*±\s*/g, '±').replace(/\s*([+-])\s*(?=[\d.]+\s*[ji]\b)/g, '$1');
  for (const tok of t.split(/[,;\s]+/).filter(Boolean)) {
    const m = /^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)?(?:([+±-])((?:\d+\.?\d*|\.\d+)?(?:e[+-]?\d+)?)[ji])?$/i.exec(tok);
    const m2 = /^([+-]?(?:\d+\.?\d*|\.\d+)?(?:e[+-]?\d+)?)[ji]$/i.exec(tok);
    if (m2 && m2[1] !== undefined && !m) { const b = m2[1] === '' || m2[1] === '+' ? 1 : m2[1] === '-' ? -1 : Number(m2[1]); out.push(c(0, b)); if (b !== 0) out.push(c(0, -b)); continue; }
    if (!m || (m[1] === undefined && m[2] === undefined)) throw new Error(`"${tok}" is not a number. Write roots like -1, -2 or -1±2j.`);
    const re = m[1] === undefined ? 0 : Number(m[1]);
    if (m[2] === undefined) { out.push(c(re)); continue; }
    const imRaw = m[3] === '' ? 1 : Number(m[3]);
    if (!Number.isFinite(imRaw) || !Number.isFinite(re)) throw new Error(`"${tok}" is not a number.`);
    if (m[2] === '±') { out.push(c(re, imRaw)); if (imRaw !== 0) out.push(c(re, -imRaw)); }
    else out.push(c(re, m[2] === '-' ? -imRaw : imRaw));
  }
  // Complex roots must come in conjugate pairs so the polynomial is real.
  const left = out.filter((r) => r.im !== 0).slice();
  for (const r of left) {
    const k = left.findIndex((q) => Math.abs(q.re - r.re) < 1e-12 * Math.max(1, Math.abs(r.re)) && Math.abs(q.im + r.im) < 1e-12 * Math.max(1, Math.abs(r.im)));
    if (k < 0) throw new Error('A complex root needs its conjugate too. Write -1±2j or list both -1+2j and -1-2j.');
    left.splice(k, 1);
  }
  return out;
}

// ---------- transfer functions ----------
export type TF = { num: Poly; den: Poly };
export const tfEval = (g: TF, s: C): C => cdiv(peval(g.num, s), peval(g.den, s));

/** Pade approximation of the delay e^(-sT), order n (n up to 8): returns the fraction N(-sT)/N(sT). */
export function pade(T: number, n: number): TF {
  const f = (k: number): number => (k <= 1 ? 1 : k * f(k - 1));
  const co: number[] = [];
  for (let k = 0; k <= n; k++) co.push((f(2 * n - k) * f(n)) / (f(2 * n) * f(k) * f(n - k)));
  const den: Poly = [], num: Poly = [];
  for (let k = n; k >= 0; k--) { den.push(co[k] * Math.pow(T, k)); num.push(co[k] * Math.pow(-T, k)); }
  return { num, den };
}

export type Loop = { num: Poly; den: Poly; fnum: Poly; fden: Poly; delay: number; padeOrder: number };
/** The loop: forward path G(s) = num/den, feedback H(s) = fnum/fden, optional delay in the forward path. */
export function makeLoop(g: TF, h: TF, delay = 0, padeOrder = 3): Loop {
  const gn = trim(g.num), gd = trim(g.den), hn = trim(h.num), hd = trim(h.den);
  if (gd.every((v) => v === 0) || hd.every((v) => v === 0)) throw new Error('A denominator cannot be zero.');
  if (gn.every((v) => v === 0)) throw new Error('The numerator is zero, so the loop gain is zero. Type a non-zero numerator.');
  if (hn.every((v) => v === 0)) throw new Error('The feedback numerator is zero. Type H(s) = 1 for plain feedback.');
  if (delay < 0) throw new Error('The delay cannot be negative.');
  return { num: gn, den: gd, fnum: hn, fden: hd, delay, padeOrder };
}
/** Rational open loop (without K) used for roots and the locus: G*H with the delay as a Pade fraction. */
export function rationalLoop(l: Loop): TF {
  let num = pmul(l.num, l.fnum), den = pmul(l.den, l.fden);
  if (l.delay > 0) { const p = pade(l.delay, l.padeOrder); num = pmul(num, p.num); den = pmul(den, p.den); }
  // cancel an exact common leading scale so the polynomials stay tidy
  return { num: trim(num), den: trim(den) };
}
/** L(jw) with the delay applied exactly. */
export function loopAt(l: Loop, K: number, w: number): C {
  const s = c(0, w);
  let v = cmul(cdiv(peval(l.num, s), peval(l.den, s)), cdiv(peval(l.fnum, s), peval(l.fden, s)));
  v = c(v.re * K, v.im * K);
  if (l.delay > 0) v = cmul(v, c(Math.cos(w * l.delay), -Math.sin(w * l.delay)));
  return v;
}
export const openLoopPoles = (l: Loop) => roots(rationalLoop(l).den);
export const openLoopZeros = (l: Loop) => roots(rationalLoop(l).num);

/** Characteristic polynomial den + K num of the closed loop. */
export const charPoly = (l: Loop, K: number): Poly => { const r = rationalLoop(l); return padd(r.den, pscale(r.num, K)); };
export const closedLoopPoles = (l: Loop, K: number): C[] => roots(charPoly(l, K));

// ---------- Routh-Hurwitz ----------
export type Routh = { rows: { power: number; cells: number[] }[]; signChanges: number; special: string[]; stable: boolean };
/** Routh table of a real polynomial; a zero first entry is replaced by a tiny epsilon, a zero row by the derivative of the auxiliary polynomial. */
export function routh(p0: Poly): Routh {
  const p = trim(p0);
  const n = p.length - 1;
  const special: string[] = [];
  if (n < 1) return { rows: [{ power: 0, cells: [p[0] ?? 0] }], signChanges: 0, special, stable: true };
  const cols = Math.ceil((n + 1) / 2);
  const r: number[][] = [new Array(cols).fill(0), new Array(cols).fill(0)];
  p.forEach((v, i) => { r[i % 2][Math.floor(i / 2)] = v; });
  const scale = Math.max(...p.map(Math.abs)), EPS = 1e-9 * scale;
  for (let k = 2; k <= n; k++) {
    const a = r[k - 2], b = r[k - 1];
    if (b.every((v) => Math.abs(v) <= 1e-12 * scale)) {
      // zero row: use the auxiliary polynomial from the row above
      const pw = n - (k - 2);
      const aux = a.map((v, j) => [v, pw - 2 * j] as const).filter(([, e]) => e >= 0);
      special.push(`Row s^${n - k + 1} is all zeros: roots in symmetric pairs (on the imaginary axis or mirrored). Using the derivative of the auxiliary polynomial.`);
      for (let j = 0; j < cols; j++) b[j] = j < aux.length && aux[j][1] > 0 ? aux[j][0] * aux[j][1] : 0;
    }
    const row = new Array(cols).fill(0);
    if (Math.abs(b[0]) <= 1e-12 * scale) { b[0] = EPS; special.push(`The first entry of row s^${n - k + 1} is zero: replaced by a tiny positive number.`); }
    for (let j = 0; j < cols - 1; j++) row[j] = (b[0] * a[j + 1] - a[0] * b[j + 1]) / b[0];
    r.push(row);
  }
  const first = r.map((x) => x[0]);
  let changes = 0; for (let i = 1; i < first.length; i++) if (first[i - 1] * first[i] < 0) changes++;
  const rows = r.map((cells, i) => ({ power: n - i, cells: cells.slice(0, Math.max(1, Math.ceil((n - i + 1) / 2))) }));
  return { rows, signChanges: changes, special, stable: changes === 0 && !special.length && first.every((v) => v > 0 || first.every((x) => x < 0)) };
}

const rhp = (rs: C[], tol = 1e-7) => rs.filter((r) => r.re > tol * Math.max(1, cabs(r))).length;

// ---------- root locus ----------
export type Branch = { re: number[]; im: number[] };
export type Locus = { K: number[]; branches: Branch[]; kmax: number };
function matchRoots(prev: C[], now: C[]): C[] {
  const n = prev.length, used = new Array(n).fill(false), out: C[] = new Array(n);
  const pairs: [number, number, number][] = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) pairs.push([cabs(csub(prev[i], now[j])), i, j]);
  pairs.sort((a, b) => a[0] - b[0]);
  const taken = new Array(n).fill(false);
  for (const [, i, j] of pairs) { if (used[i] || taken[j]) continue; out[i] = now[j]; used[i] = true; taken[j] = true; }
  return out;
}
/** Automatic top gain: the gain where the branches have gone well past the open-loop poles and zeros. */
export function autoKmax(l: Loop): number {
  const r = rationalLoop(l), n = r.den.length - 1, m = r.num.length - 1;
  const pz = [...roots(r.den), ...roots(r.num)];
  const scale = Math.max(1e-3, ...pz.map(cabs));
  const k0 = Math.abs(r.den[0] / r.num[0]);
  if (n <= m) { // branches end at finite zeros: go until the closed-loop poles are close to the zeros
    let K = k0 / 1000;
    for (let it = 0; it < 90; it++, K *= 1.25) { const cp = roots(padd(r.den, pscale(r.num, K))), zs = roots(r.num); if (zs.length && cp.every((q) => zs.some((z) => cabs(csub(q, z)) < 0.05 * scale))) return K; }
    return K;
  }
  let K = k0 / 1000;
  for (let it = 0; it < 120; it++, K *= 1.2) {
    const cp = roots(padd(r.den, pscale(r.num, K)));
    if (Math.max(...cp.map(cabs)) > 5 * scale && cp.filter((q) => cabs(q) > 4 * scale).length >= n - m) return K;
  }
  return K;
}
/** The locus for K from 0 to kmax (K = 0 is the open-loop poles). Samples are refined where a branch moves a long way. */
export function locus(l: Loop, kmax: number, maxPoints = 1800): Locus {
  const r = rationalLoop(l), n = r.den.length - 1;
  const ro = (K: number) => roots(padd(r.den, pscale(r.num, K)));
  const pz = [...roots(r.den), ...roots(r.num)];
  const scale = Math.max(1e-3, ...pz.map(cabs));
  const start = Math.max(kmax * 1e-6, 1e-300);
  const Ks: number[] = [0];
  const N0 = 260;
  for (let i = 0; i <= N0; i++) Ks.push(start * Math.pow(kmax / start, i / N0));
  const polesAt: C[][] = [roots(r.den).length === n ? roots(r.den) : ro(0)];
  let prev = polesAt[0];
  const outK: number[] = [0], outR: C[][] = [prev];
  const tol = 0.05 * scale * 3;
  const step = (Ka: number, Kb: number, ra: C[], depth: number) => {
    const rb = matchRoots(ra, ro(Kb));
    const jump = Math.max(...rb.map((q, i) => cabs(csub(q, ra[i]))));
    if (jump > tol && depth < 14 && outK.length < maxPoints) { const Km = Ka === 0 ? Kb / 2 : Math.sqrt(Ka * Kb); const rm = step(Ka, Km, ra, depth + 1); return step(Km, Kb, rm, depth + 1); }
    outK.push(Kb); outR.push(rb); return rb;
  };
  for (let i = 1; i < Ks.length; i++) prev = step(Ks[i - 1], Ks[i], prev, 0);
  const branches: Branch[] = Array.from({ length: n }, (_, b) => ({ re: outR.map((x) => x[b].re), im: outR.map((x) => x[b].im) }));
  return { K: outK, branches, kmax };
}

export type Special = { sigma: number; K: number };
/** Breakaway and break-in points: real s where d/ds(den/num) = 0 and the gain K = -den/num is positive. */
export function breakpoints(l: Loop): Special[] {
  const r = rationalLoop(l);
  const dd = padd(pmul(pderiv(r.den), r.num), pscale(pmul(r.den, pderiv(r.num)), -1));
  if (dd.length < 2 && dd[0] === 0) return [];
  const out: Special[] = [];
  const scale = Math.max(1, ...roots(dd).map((x) => cabs(x)));
  for (const z of roots(dd)) {
    if (Math.abs(z.im) > 1e-6 * scale) continue;
    const num = pevalReal(r.num, z.re); if (Math.abs(num) < 1e-12) continue;
    const K = -pevalReal(r.den, z.re) / num;
    if (K > 1e-9 && Number.isFinite(K)) out.push({ sigma: z.re, K });
  }
  // a double root of the characteristic polynomial: drop points that are not a locus point (checked by the closed-loop poles)
  const real = out.filter((o) => closedLoopPoles(l, o.K).some((q) => Math.abs(q.re - o.sigma) < 1e-4 * Math.max(1, Math.abs(o.sigma))));
  return real.sort((a, b) => b.sigma - a.sigma);
}
/** Asymptotes of the n - m branches that go to infinity. */
export function asymptotes(l: Loop): { count: number; centroid: number; angles: number[] } {
  const r = rationalLoop(l), n = r.den.length - 1, m = r.num.length - 1, q = n - m;
  if (q <= 0) return { count: 0, centroid: 0, angles: [] };
  const sp = roots(r.den).reduce((a, x) => a + x.re, 0), sz = roots(r.num).reduce((a, x) => a + x.re, 0);
  // the sign of the leading coefficients decides whether the locus is drawn for K > 0 (180 + k 360) or not
  const angles = Array.from({ length: q }, (_, k) => ((2 * k + 1) * 180) / q);
  return { count: q, centroid: (sp - sz) / q, angles };
}
export type Crossing = { K: number; w: number };
/** Gains where the closed-loop poles reach the imaginary axis, with the crossing frequency (w = 0 means through the origin). */
export function jwCrossings(l: Loop, kmax: number): Crossing[] {
  const r = rationalLoop(l);
  const out: Crossing[] = [];
  const count = (K: number) => rhp(roots(padd(r.den, pscale(r.num, K))), 1e-9);
  const N = 600, start = kmax * 1e-6;
  const grid = [0, ...Array.from({ length: N + 1 }, (_, i) => start * Math.pow(kmax / start, i / N))];
  let cprev = count(grid[0] === 0 ? 1e-12 * kmax : 0);
  for (let i = 1; i < grid.length; i++) {
    const ci = count(grid[i]);
    if (ci !== cprev) {
      let lo = grid[i - 1], hi = grid[i];
      for (let it = 0; it < 80; it++) { const mid = (lo + hi) / 2; if (count(mid) === cprev) lo = mid; else hi = mid; }
      const K = (lo + hi) / 2, cp = roots(padd(r.den, pscale(r.num, K)));
      const q = cp.reduce((b, x) => (Math.abs(x.re) / Math.max(1, cabs(x)) < Math.abs(b.re) / Math.max(1, cabs(b)) ? x : b), cp[0]);
      const w = Math.abs(q.im) < 1e-6 * Math.max(1, cabs(q)) ? 0 : Math.abs(q.im);
      if (!out.some((o) => Math.abs(o.K - K) < 1e-6 * K)) out.push({ K, w });
    }
    cprev = ci;
  }
  return out;
}
export type StableRange = { from: number; to: number };
/** Intervals of K (K >= 0) where every closed-loop pole is in the left half plane. */
export function stableRanges(l: Loop, kmax: number): StableRange[] {
  const cross = jwCrossings(l, kmax).map((x) => x.K).sort((a, b) => a - b);
  const edges = [0, ...cross, Infinity], out: StableRange[] = [];
  for (let i = 0; i < edges.length - 1; i++) {
    const a = edges[i], b = edges[i + 1];
    const mid = Number.isFinite(b) ? (a + b) / 2 : a === 0 ? kmax : Math.max(a * 1.5, kmax);
    const mid2 = a === 0 ? Math.min(mid, (Number.isFinite(b) ? b : kmax) * 1e-3 + 1e-12) : mid;
    const poles = closedLoopPoles(l, i === 0 ? mid2 : mid);
    if (poles.every((p) => p.re < -1e-9)) {
      if (out.length && out[out.length - 1].to === a) out[out.length - 1].to = b; else out.push({ from: a, to: b });
    }
  }
  return out;
}

// ---------- frequency response ----------
export type Freq = { w: number[]; mag: number[]; db: number[]; phase: number[]; re: number[]; im: number[] };
export function autoOmega(l: Loop): [number, number] {
  const r = rationalLoop(l);
  const pz = [...roots(r.den), ...roots(r.num)].map(cabs).filter((x) => x > 1e-9);
  const lo = pz.length ? Math.min(...pz) : 1, hi = pz.length ? Math.max(...pz) : 1;
  let a = Math.pow(10, Math.floor(Math.log10(lo)) - 2), b = Math.pow(10, Math.ceil(Math.log10(hi)) + 2);
  if (l.delay > 0) b = Math.max(b, 10 / l.delay * 3);
  return [a, b];
}
/** Bode data of L(jw) = K G H, phase unwrapped (degrees, continuous from the first point). */
export function frequency(l: Loop, K: number, w0: number, w1: number, n = 800): Freq {
  const w: number[] = [], mag: number[] = [], db: number[] = [], phase: number[] = [], re: number[] = [], im: number[] = [];
  let prev = 0, first = true;
  for (let i = 0; i < n; i++) {
    const x = w0 * Math.pow(w1 / w0, i / (n - 1)), v = loopAt(l, K, x);
    let ph = (carg(v) * 180) / Math.PI;
    if (first) { // start on the branch continuous with the low-frequency behaviour (integrators give -90, -180, ...)
      first = false;
    } else { while (ph - prev > 180) ph -= 360; while (ph - prev < -180) ph += 360; }
    prev = ph; const m = cabs(v);
    w.push(x); mag.push(m); db.push(20 * Math.log10(Math.max(m, 1e-300))); phase.push(ph); re.push(v.re); im.push(v.im);
  }
  return { w, mag, db, phase, re, im };
}
export type Margins = { gm: number | null; gmDb: number | null; wpc: number | null; pm: number | null; wgc: number | null; allGc: number[]; allPc: number[]; }
/** Gain and phase margins. Crossovers are found on a fine grid and refined by bisection (works with a delay too). */
export function margins(l: Loop, K: number, w0?: number, w1?: number): Margins {
  const [a0, b0] = autoOmega(l); const lo = w0 ?? a0, hi = w1 ?? b0;
  const N = 4000;
  const ws = Array.from({ length: N }, (_, i) => lo * Math.pow(hi / lo, i / (N - 1)));
  const lm = (w: number) => Math.log(cabs(loopAt(l, K, w)));
  // phase relative to -180 as a continuous function: use the unwrapped phase
  const f = frequency(l, K, lo, hi, N);
  const gcs: number[] = [], pcs: number[] = [];
  for (let i = 1; i < N; i++) {
    const g0 = lm(ws[i - 1]), g1 = lm(ws[i]);
    if (g0 === 0 || (g0 > 0) !== (g1 > 0)) {
      let x = ws[i - 1], y = ws[i];
      for (let it = 0; it < 70; it++) { const mid = Math.sqrt(x * y); if ((lm(mid) > 0) === (g0 > 0)) x = mid; else y = mid; }
      gcs.push(Math.sqrt(x * y));
    }
    // phase crossing of -180 + 360 k
    const p0 = f.phase[i - 1] + 180, p1 = f.phase[i] + 180;
    const k0 = Math.floor(p0 / 360), k1 = Math.floor(p1 / 360);
    if (k0 !== k1 || p0 % 360 === 0) {
      const target = (Math.max(k0, k1)) * 360 - 180; // the crossed multiple
      const ph = (w: number) => unwrapAt(l, K, w, lo, f, ws);
      let x = ws[i - 1], y = ws[i];
      const sgn = f.phase[i - 1] < target;
      for (let it = 0; it < 70; it++) { const mid = Math.sqrt(x * y); if ((ph(mid) < target) === sgn) x = mid; else y = mid; }
      const wc = Math.sqrt(x * y), v = loopAt(l, K, wc);
      if (Math.abs(v.im) < 1e-6 * Math.max(1, cabs(v)) && v.re < 0 && Math.abs(target - (-180)) % 360 < 1e-6) pcs.push(wc);
      else if (Math.abs(v.im) < 1e-6 * Math.max(1, cabs(v)) && v.re < 0) pcs.push(wc);
    }
  }
  // gain margin: at the phase crossover with the lowest frequency where |L| < 1 matters most; report the one closest to |L| = 1
  let gm: number | null = null, wpc: number | null = null;
  for (const w of pcs) { const m = cabs(loopAt(l, K, w)); if (gm === null || Math.abs(Math.log(1 / m)) < Math.abs(Math.log(gm))) { gm = 1 / m; wpc = w; } }
  let pm: number | null = null, wgc: number | null = null;
  for (const w of gcs) {
    const v = loopAt(l, K, w); const ph = phaseNear(l, K, w, lo, f, ws);
    const margin = (((ph + 180) % 360) + 360) % 360; const val = margin > 180 ? margin - 360 : margin;
    if (pm === null || Math.abs(val) < Math.abs(pm)) { pm = val; wgc = w; }
    void v;
  }
  return { gm, gmDb: gm === null ? null : 20 * Math.log10(gm), wpc, pm, wgc, allGc: gcs, allPc: pcs };
}
function phaseNear(l: Loop, K: number, w: number, lo: number, f: Freq, ws: number[]): number {
  // interpolate the unwrapped phase on the grid, refined with the exact value mod 360
  let i = Math.max(1, ws.findIndex((x) => x >= w)); if (i < 0) i = ws.length - 1;
  const t = (Math.log(w) - Math.log(ws[i - 1])) / (Math.log(ws[i]) - Math.log(ws[i - 1]));
  const interp = f.phase[i - 1] + t * (f.phase[i] - f.phase[i - 1]);
  const exact = (carg(loopAt(l, K, w)) * 180) / Math.PI;
  const k = Math.round((interp - exact) / 360);
  return exact + 360 * k;
}
const unwrapAt = phaseNear;

// ---------- time response ----------
type Mat = number[][];
const matmul = (A: Mat, B: Mat): Mat => A.map((r) => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));
const matadd = (A: Mat, B: Mat): Mat => A.map((r, i) => r.map((v, j) => v + B[i][j]));
function expm(A: Mat): Mat {
  const n = A.length;
  const norm = Math.max(...A.map((r) => r.reduce((s, v) => s + Math.abs(v), 0)));
  let sq = Math.max(0, Math.ceil(Math.log2(Math.max(norm, 1e-12))) + 2);
  const sc = Math.pow(2, -sq);
  const As = A.map((r) => r.map((v) => v * sc));
  let term: Mat = A.map((r, i) => r.map((_, j) => (i === j ? 1 : 0))), sum: Mat = term.map((r) => r.slice());
  for (let k = 1; k <= 20; k++) { term = matmul(term, As).map((r) => r.map((v) => v / k)); sum = matadd(sum, term); }
  while (sq-- > 0) sum = matmul(sum, sum);
  void n;
  return sum;
}
export type SS = { A: Mat; B: number[]; Cr: number[]; D: number };
/** Controllable canonical state space of num/den (needs deg num <= deg den). */
export function toStateSpace(num0: Poly, den0: Poly): SS {
  const den = trim(den0), num = trim(num0);
  const n = den.length - 1;
  if (num.length - 1 > n) throw new Error('The closed loop is improper (more zeros than poles), so its time response is not defined.');
  if (n === 0) return { A: [[0]], B: [0], Cr: [0], D: num[0] / den[0] };
  const a = den.map((v) => v / den[0]);
  const nn = new Array(n + 1).fill(0); num.forEach((v, i) => { nn[n + 1 - num.length + i] = v / den[0]; });
  const D = nn[0];
  const A: Mat = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let j = 0; j < n; j++) A[0][j] = -a[j + 1];
  for (let i = 1; i < n; i++) A[i][i - 1] = 1;
  const Cr = Array.from({ length: n }, (_, j) => nn[j + 1] - a[j + 1] * D);
  const B = new Array(n).fill(0); B[0] = 1;
  return { A, B, Cr, D };
}
export function closedLoopTF(l: Loop, K: number): TF {
  const r = rationalLoop(l);
  // T = K G / (1 + K G H): numerator K * numG * (Pade) * denH, denominator den + K num of the full loop
  let gn = pmul(l.num, l.fden), gd = pmul(l.den, l.fden);
  void gd;
  let fwdNum = l.num, fwdDen = l.den;
  if (l.delay > 0) { const p = pade(l.delay, l.padeOrder); fwdNum = pmul(fwdNum, p.num); fwdDen = pmul(fwdDen, p.den); }
  gn = pscale(pmul(fwdNum, l.fden), K);
  const den = padd(pmul(r.den, [1]), pscale(r.num, K));
  return { num: trim(gn), den: trim(den) };
}
export type Resp = { t: number[]; y: number[] };
/** Step (or impulse) response of the closed loop on n+1 equally spaced times up to tEnd, exact for a step input. */
export function timeResponse(T: TF, tEnd: number, kind: 'step' | 'impulse' = 'step', n = 1000): Resp {
  const ss = toStateSpace(T.num, T.den), m = ss.A.length, dt = tEnd / n;
  const t: number[] = [], y: number[] = [];
  let x = new Array(m).fill(0);
  if (kind === 'impulse') x = ss.B.slice();
  const M: Mat = Array.from({ length: m + 1 }, () => new Array(m + 1).fill(0));
  for (let i = 0; i < m; i++) { for (let j = 0; j < m; j++) M[i][j] = ss.A[i][j] * dt; M[i][m] = ss.B[i] * dt; }
  const E = expm(M);
  for (let k = 0; k <= n; k++) {
    t.push(k * dt);
    y.push(ss.Cr.reduce((s, v, i) => s + v * x[i], 0) + (kind === 'step' ? ss.D : 0));
    const nx = new Array(m).fill(0);
    for (let i = 0; i < m; i++) { let s = 0; for (let j = 0; j < m; j++) s += E[i][j] * x[j]; nx[i] = s + (kind === 'step' ? E[i][m] : 0); }
    x = nx;
  }
  return { t, y };
}
export type Metrics = { final: number; riseTime: number | null; overshoot: number; peak: number; peakTime: number; settling: number | null; sse: number; stable: boolean };
export function stepMetrics(r: Resp, finalValue: number, stable: boolean): Metrics {
  const { t, y } = r;
  const fin = finalValue;
  const peakIdx = y.reduce((b, v, i) => (Math.abs(v) > Math.abs(y[b]) ? i : b), 0);
  const peak = y[peakIdx], os = fin !== 0 && stable ? Math.max(0, ((peak - fin) / Math.abs(fin)) * 100) : 0;
  let rise: number | null = null;
  if (stable && fin !== 0) {
    const lo = 0.1 * fin, hi = 0.9 * fin; let t1: number | null = null, t2: number | null = null;
    const cross = (a: number, b: number, level: number, ta: number, tb: number) => ta + ((level - a) / (b - a)) * (tb - ta);
    for (let i = 1; i < y.length; i++) {
      if (t1 === null && (fin > 0 ? y[i] >= lo : y[i] <= lo)) t1 = cross(y[i - 1], y[i], lo, t[i - 1], t[i]);
      if (t2 === null && (fin > 0 ? y[i] >= hi : y[i] <= hi)) { t2 = cross(y[i - 1], y[i], hi, t[i - 1], t[i]); break; }
    }
    if (t1 !== null && t2 !== null) rise = t2 - t1;
  }
  let settle: number | null = null;
  if (stable) {
    const band = 0.02 * Math.abs(fin || 1); let last = -1;
    for (let i = 0; i < y.length; i++) if (Math.abs(y[i] - fin) > band) last = i;
    settle = last === y.length - 1 ? null : last < 0 ? 0 : t[last] + (t[last + 1] - t[last]) / 2;
  }
  return { final: fin, riseTime: rise, overshoot: os, peak, peakTime: t[peakIdx], settling: settle, sse: 1 - fin, stable };
}
export function dcGain(T: TF): number { const n = pevalReal(T.num, 0), d = pevalReal(T.den, 0); return d === 0 ? NaN : n / d; }
/** Time span that shows the settling of a stable loop, or the growth of an unstable one. */
export function autoTime(poles: C[]): number {
  const stableRe = poles.filter((p) => p.re < -1e-9).map((p) => -p.re);
  const unstable = poles.filter((p) => p.re > 1e-9).map((p) => p.re);
  const wn = Math.max(...poles.map(cabs), 1e-6);
  let t: number;
  if (unstable.length) t = 6 / Math.max(...unstable);
  else if (stableRe.length) t = 7 / Math.min(...stableRe);
  else t = 20 / wn;
  t = Math.max(t, 4 / wn * Math.PI);
  const nice = Math.pow(10, Math.floor(Math.log10(t))); const u = t / nice;
  return nice * (u <= 1 ? 1 : u <= 2 ? 2 : u <= 5 ? 5 : 10);
}
export type Dominant = { pole: C; zeta: number; wn: number; real: boolean };
export function dominant(poles: C[]): Dominant | null {
  const st = poles.filter((p) => p.re < -1e-9);
  if (!st.length || st.length < poles.length) { const c2 = poles.filter((p) => p.re < 0); if (!c2.length) return null; }
  const pool = poles.filter((p) => p.re < 0);
  if (!pool.length) return null;
  const p = pool.reduce((b, x) => (Math.abs(x.re) < Math.abs(b.re) ? x : b), pool[0]);
  const wn = cabs(p);
  return { pole: p, zeta: wn > 0 ? -p.re / wn : 1, wn, real: Math.abs(p.im) < 1e-9 * Math.max(1, wn) };
}
/** Static error constants of the open loop L = G H: Kp, Kv, Ka and the type (number of integrators). */
export function errorConstants(l: Loop, K: number): { type: number; Kp: number; Kv: number; Ka: number } {
  const r = rationalLoop(l);
  let dn = r.den.slice(), type = 0; while (dn.length > 1 && dn[dn.length - 1] === 0) { dn = dn.slice(0, -1); type++; }
  let nn = r.num.slice(), zeros = 0; while (nn.length > 1 && nn[nn.length - 1] === 0) { nn = nn.slice(0, -1); zeros--; }
  const g = (nn[nn.length - 1] / dn[dn.length - 1]) * K;
  const net = type + zeros;
  return { type: net, Kp: net === 0 ? g : net > 0 ? Infinity : 0, Kv: net === 1 ? g : net > 1 ? Infinity : 0, Ka: net === 2 ? g : net > 2 ? Infinity : 0 };
}

// ---------- Nyquist ----------
export type Nyquist = { re: number[]; im: number[]; encirclements: number; P: number; Z: number; origin: number; warn: string | null };
/** Nyquist curve of L(jw), w > 0 (the mirror image is the conjugate), with the clockwise encirclements of -1 and Z = N + P. */
export function nyquist(l: Loop, K: number, w0?: number, w1?: number, n = 2000): Nyquist {
  const [a, b] = autoOmega(l); const lo = w0 ?? a, hi = w1 ?? b;
  const re: number[] = [], im: number[] = []; let A = 0, prev = 0;
  for (let i = 0; i < n; i++) {
    const w = lo * Math.pow(hi / lo, i / (n - 1)), v = loopAt(l, K, w);
    re.push(v.re); im.push(v.im);
    let ang = Math.atan2(v.im, v.re + 1);
    if (i === 0) prev = ang; else { while (ang - prev > Math.PI) ang -= 2 * Math.PI; while (ang - prev < -Math.PI) ang += 2 * Math.PI; A += ang - prev; prev = ang; }
  }
  const r = rationalLoop(l);
  let k = 0; { let dn = r.den.slice(); while (dn.length > 1 && dn[dn.length - 1] === 0) { dn = dn.slice(0, -1); k++; } }
  let nz = 0; { let nn = r.num.slice(); while (nn.length > 1 && nn[nn.length - 1] === 0) { nn = nn.slice(0, -1); nz++; } }
  k -= nz;
  // the curve from w = lo to hi; below lo the phase of 1+L is that of L (large) or 1 (small)
  const first = loopAt(l, K, lo);
  const startArg = Math.atan2(first.im, first.re + 1);
  const lowArg = k > 0 ? (-k * Math.PI) / 2 + (r.num[r.num.length - 1 - nz] / r.den[r.den.length - 1 - (k + nz)] * K < 0 ? Math.PI : 0) : 0; // phase of 1+L as w -> 0+
  const wrapTo = (x: number, ref: number) => { while (x - ref > Math.PI) x -= 2 * Math.PI; while (x - ref < -Math.PI) x += 2 * Math.PI; return x; };
  const lowStart = k > 0 ? wrapTo(lowArg, startArg) : startArg;
  const Afull = A + (startArg - lowStart); // from w = 0+ to the end
  const Delta = 2 * Afull - k * Math.PI; // whole imaginary axis plus the indentation round the origin poles
  const N = Math.round(-Delta / (2 * Math.PI)) || 0;
  const poles = roots(r.den), P = poles.filter((p) => p.re > 1e-9).length;
  const onAxis = poles.filter((p) => Math.abs(p.re) < 1e-9 && Math.abs(p.im) > 1e-9).length;
  const warn = onAxis ? 'The loop has poles on the imaginary axis away from the origin; the encirclement count ignores their indentations.' : l.delay > 0 ? 'With a delay the count uses the exact delay and ends at the highest frequency shown.' : null;
  return { re, im, encirclements: N, P, Z: N + P, origin: k, warn };
}

// ---------------------------------------------------------------- PI / PID controller
/** PID with a first-order derivative filter: C(s) = kp + ki/s + kd s / (tf s + 1). tf is the filter time constant in seconds (0 = no filter, allowed only when kd = 0). */
export type PID = { kp: number; ki: number; kd: number; tf: number };
/** Which gain the locus is drawn over: 'all' scales the whole controller (K C(s) G(s)); 'kp', 'ki' or 'kd' sweeps that one gain from 0 with the others fixed. */
export type PidVary = 'all' | 'kp' | 'ki' | 'kd';
const tfSum = (parts: TF[]): TF => {
  let num: Poly = [0], den: Poly = [1];
  for (const p of parts) { num = padd(pmul(num, p.den), pmul(p.num, den)); den = pmul(den, p.den); }
  return { num: trim(num), den: trim(den) };
};
const pidParts = (p: PID, skip?: PidVary): TF[] => {
  if (![p.kp, p.ki, p.kd, p.tf].every(Number.isFinite) || p.tf < 0) throw new Error('Type numbers for kp, ki, kd and the filter time (0 or more).');
  const out: TF[] = [];
  if (p.kp !== 0 && skip !== 'kp') out.push({ num: [p.kp], den: [1] });
  if (p.ki !== 0 && skip !== 'ki') out.push({ num: [p.ki], den: [1, 0] });
  if (p.kd !== 0 && skip !== 'kd') { if (!(p.tf > 0)) throw new Error('A derivative term needs a filter time above 0 (try 0.1 times kd/kp), or set kd to 0.'); out.push({ num: [p.kd, 0], den: [p.tf, 1] }); }
  return out;
};
/** The controller C(s) as one fraction (kp + ki/s + kd s/(tf s + 1) put over a common denominator). */
export function pidTF(p: PID): TF {
  const parts = pidParts(p);
  if (!parts.length) throw new Error('All three gains are zero, so the controller does nothing. Give kp, ki or kd a value.');
  return tfSum(parts);
}
const one = (v: PidVary, p: PID): TF => (v === 'kp' ? { num: [1], den: [1] } : v === 'ki' ? { num: [1], den: [1, 0] } : (pidParts({ ...p, kd: 1 }), { num: [1, 0], den: [p.tf, 1] }));
/**
 * Loops for a PID on the plant G with feedback H and a delay.
 *  - `locus`: the loop to hand to locus(), routh(), breakpoints() ...: its closed-loop poles at gain K are those of the real loop with the swept gain equal to K.
 *    For 'all' it is C(s) G(s) with K as an overall factor; for one gain it is C1 G H P / (1 + C0 G H P) over a common denominator (C0 the other terms, C1 the swept term, P the Pade delay).
 *  - `at(K)`: the real loop and gain to use for Bode, Nyquist, margins and the step response (the actual C(s) G(s), delay kept exact).
 */
export function pidLoops(p: PID, vary: PidVary, g: TF, h: TF, delay = 0, padeOrder = 3) {
  const build = (c: TF) => makeLoop({ num: pmul(c.num, g.num), den: pmul(c.den, g.den) }, h, delay, padeOrder);
  if (vary === 'all') { const l = build(pidTF(p)); return { locus: l, at: (K: number) => ({ loop: l, K }) }; }
  const parts = pidParts(p, vary), c0 = parts.length ? tfSum(parts) : null, c1 = one(vary, p);
  const A = rationalLoop(makeLoop(g, h, delay, padeOrder));
  const c0n = c0 ? c0.num : [0], c0d = c0 ? c0.den : [1];
  const num = pmul(pmul(c1.num, A.num), c0d), den = pmul(c1.den, padd(pmul(c0d, A.den), pmul(c0n, A.num)));
  const locus = makeLoop({ num, den }, { num: [1], den: [1] }, 0, 1);
  const at = (K: number) => {
    const c = tfSum([...parts, { num: pscale(c1.num, K), den: c1.den }]);
    return { loop: build(c), K: 1 };
  };
  return { locus, at };
}
