// Monodromy of polynomial roots: move one coefficient round a loop, follow the roots continuously, and read off the
// permutation. Discriminant zeros (where roots collide), words in loops, commutators and the derived series of the
// monodromy group (Arnold's topological argument that the general quintic has no formula in radicals). No DOM.
export type Cx = [number, number];
export type Perm = number[];
const add = (a: Cx, b: Cx): Cx => [a[0] + b[0], a[1] + b[1]];
const sub = (a: Cx, b: Cx): Cx => [a[0] - b[0], a[1] - b[1]];
const mul = (a: Cx, b: Cx): Cx => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const div = (a: Cx, b: Cx): Cx => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
const abs = (a: Cx) => Math.hypot(a[0], a[1]);

/** p(z) and p'(z) for ascending coefficients. */
export function evalPoly(c: Cx[], z: Cx): [Cx, Cx] {
  let p: Cx = [0, 0], d: Cx = [0, 0];
  for (let i = c.length - 1; i >= 0; i--) { d = add(mul(d, z), p); p = add(mul(p, z), c[i]); }
  return [p, d];
}
/** Aberth-Ehrlich iterations from the given starting roots (they move to the nearest roots). */
export function refine(c: Cx[], start: Cx[], maxIt = 100): { roots: Cx[]; ok: boolean } {
  const r = start.map((z) => [z[0], z[1]] as Cx), n = r.length;
  let ok = false;
  for (let it = 0; it < maxIt; it++) {
    let worst = 0;
    for (let i = 0; i < n; i++) {
      const [p, d] = evalPoly(c, r[i]);
      if (abs(p) === 0) continue;
      const ratio = abs(d) === 0 ? [1e-3, 1e-3] as Cx : div(p, d);
      let s: Cx = [0, 0];
      for (let j = 0; j < n; j++) if (j !== i) { const df = sub(r[i], r[j]); if (abs(df) > 0) s = add(s, div([1, 0], df)); }
      const w = div(ratio, sub([1, 0], mul(ratio, s)));
      if (!Number.isFinite(w[0]) || !Number.isFinite(w[1])) continue;
      r[i] = sub(r[i], w); worst = Math.max(worst, abs(w) / (1 + abs(r[i])));
    }
    if (worst < 1e-14) { ok = true; break; }
  }
  return { roots: r, ok };
}
/** All roots of a polynomial with ascending complex coefficients (leading coefficient must be non-zero). */
export function polyRoots(c: Cx[]): Cx[] {
  let n = c.length - 1; while (n > 0 && abs(c[n]) < 1e-300) n--;
  if (n < 1) return [];
  const co = c.slice(0, n + 1), lead = co[n];
  let R = 0; for (let i = 0; i < n; i++) R = Math.max(R, abs(div(co[i], lead)));
  R = 1 + R; const rad = Math.min(R, 2 * Math.max(...co.slice(0, n).map((z, i) => Math.pow(abs(div(z, lead)), 1 / (n - i)))) + 1e-3);
  const start: Cx[] = []; for (let k = 0; k < n; k++) { const a = (2 * Math.PI * k) / n + 0.4; start.push([rad * Math.cos(a) * 0.9, rad * Math.sin(a) * 0.9]); }
  return refine(co, start, 400).roots;
}
/** Determinant of a complex square matrix (Gaussian elimination with pivoting). */
function det(m: Cx[][]): Cx {
  const n = m.length, a = m.map((r) => r.map((z) => [z[0], z[1]] as Cx)); let d: Cx = [1, 0];
  for (let i = 0; i < n; i++) {
    let p = i; for (let r = i + 1; r < n; r++) if (abs(a[r][i]) > abs(a[p][i])) p = r;
    if (abs(a[p][i]) === 0) return [0, 0];
    if (p !== i) { [a[p], a[i]] = [a[i], a[p]]; d = [-d[0], -d[1]]; }
    d = mul(d, a[i][i]);
    for (let r = i + 1; r < n; r++) { const f = div(a[r][i], a[i][i]); for (let c2 = i; c2 < n; c2++) a[r][c2] = sub(a[r][c2], mul(f, a[i][c2])); }
  }
  return d;
}
/** Discriminant of a polynomial with ascending coefficients (degree n, any leading coefficient). */
export function discriminant(c: Cx[]): Cx {
  const n = c.length - 1; if (n < 1) return [0, 0];
  if (n === 1) return [1, 0];
  const dc: Cx[] = []; for (let i = 1; i <= n; i++) dc.push([c[i][0] * i, c[i][1] * i]);
  const N = 2 * n - 1, m: Cx[][] = Array.from({ length: N }, () => Array.from({ length: N }, () => [0, 0] as Cx));
  for (let r = 0; r < n - 1; r++) for (let k = 0; k <= n; k++) m[r][r + k] = c[n - k];
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) m[n - 1 + r][r + k] = dc[n - 1 - k];
  const res = det(m), sgn = (n * (n - 1)) / 2 % 2 ? -1 : 1, q = div(res, c[n]);
  return [sgn * q[0], sgn * q[1]];
}
const withCoef = (base: Cx[], k: number, a: Cx) => base.map((z, i) => (i === k ? a : z));
/** Values of coefficient k (others fixed) at which the polynomial has a repeated root. */
export function discriminantZeros(base: Cx[], k: number): Cx[] {
  const n = base.length - 1, M = 2 * n - 1, a0 = base[k];
  let R = 1; for (const z of base) R = Math.max(R, abs(z)); R += 1;
  const u: Cx[] = [], D: Cx[] = [];
  for (let j = 0; j < M; j++) { const th = (2 * Math.PI * j) / M; u.push([R * Math.cos(th), R * Math.sin(th)]); D.push(discriminant(withCoef(base, k, add(a0, u[j])))); }
  const e: Cx[] = []; // e_m = d_m R^m = (1/M) sum D_j exp(-i m theta_j)
  for (let m = 0; m < M; m++) { let s: Cx = [0, 0]; for (let j = 0; j < M; j++) { const th = (-2 * Math.PI * j * m) / M; s = add(s, mul(D[j], [Math.cos(th), Math.sin(th)])); } e.push([s[0] / M, s[1] / M]); }
  const mx = Math.max(...e.map(abs)); if (!(mx > 0)) return [];
  let deg = M - 1; while (deg > 0 && abs(e[deg]) < 1e-9 * mx) deg--;
  let lo = 0; while (lo < deg && abs(e[lo]) < 1e-9 * mx) lo++;
  const zs: Cx[] = []; for (let i = 0; i < lo; i++) zs.push(a0);
  if (deg - lo >= 1) { const x = polyRoots(e.slice(lo, deg + 1)); for (const z of x) zs.push(add(a0, [R * z[0], R * z[1]])); }
  // a repeated zero of the discriminant (for example x^5 + a at a = 0) comes out as a tight cluster: merge it into one point
  const merged: Cx[] = [];
  for (const z of zs) { const m = merged.findIndex((w) => abs(sub(w, z)) < 2e-3 * (1 + abs(z))); if (m < 0) merged.push(z); else merged[m] = [(merged[m][0] + z[0]) / 2, (merged[m][1] + z[1]) / 2]; }
  if (merged.length < zs.length) return merged;
  // polish each zero with Newton on the exact discriminant (numerical derivative)
  return zs.map((z) => { let a = z; for (let i = 0; i < 6; i++) { const h = 1e-6 * (1 + abs(a)), f0 = discriminant(withCoef(base, k, a)), f1 = discriminant(withCoef(base, k, add(a, [h, 0]))), d = div(sub(f1, f0), [h, 0]); if (abs(d) < 1e-300) break; const st = div(f0, d); if (abs(st) > 0.1 * (1 + abs(a))) break; a = sub(a, st); } return a; });
}

// ---- tracking roots along a path ----
export type Track = { ok: boolean; collisionAt: number; message: string; states: Cx[][]; trails: Cx[][]; perm: Perm; finalRoots: Cx[] };
const minSep = (r: Cx[]) => { let m = Infinity; for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) m = Math.min(m, abs(sub(r[i], r[j]))); return m; };
/** Distance from point p to the segment ab. */
export function segDist(p: Cx, a: Cx, b: Cx): number {
  const ab = sub(b, a), t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1]) / (ab[0] * ab[0] + ab[1] * ab[1] || 1)));
  return abs(sub(p, [a[0] + t * ab[0], a[1] + t * ab[1]]));
}
export function trackPath(base: Cx[], k: number, path: Cx[], roots0: Cx[], zeros: Cx[] = []): Track {
  const n = roots0.length, trails: Cx[][] = roots0.map((r) => [r]), states: Cx[][] = [roots0.map((r) => [r[0], r[1]] as Cx)];
  let r = roots0.map((z) => [z[0], z[1]] as Cx);
  const fail = (i: number, message: string): Track => ({ ok: false, collisionAt: i, message, states, trails, perm: [], finalRoots: r });
  for (let s = 1; s < path.length; s++) {
    for (const z of zeros) if (segDist(z, path[s - 1], path[s]) < 1e-9 * (1 + abs(z))) return fail(s, 'The path goes through a discriminant zero: two or more roots meet, so there is no way to say which is which afterwards.');
    const advance = (from: Cx, to: Cx, depth: number): boolean => {
      const co = withCoef(base, k, to), res = refine(co, r, 80), nr = res.roots, ms = minSep(r);
      let moved = 0; for (let i = 0; i < n; i++) moved = Math.max(moved, abs(sub(nr[i], r[i])));
      const sep = minSep(nr);
      if (res.ok && sep > 1e-9 && moved < 0.35 * Math.min(ms, 1e9)) { r = nr; for (let i = 0; i < n; i++) trails[i].push(nr[i]); return true; }
      if (depth > 40 || sep < 1e-9 || ms < 1e-9) return false;
      const mid: Cx = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
      return advance(from, mid, depth + 1) && advance(mid, to, depth + 1);
    };
    if (!advance(path[s - 1], path[s], 0)) return fail(s, 'Two roots collide on this path (the step shrinks to nothing), so the tracking stops.');
    states.push(r.map((z) => [z[0], z[1]] as Cx));
  }
  // permutation: root i ends where root j started
  const perm: Perm = [], used = new Set<number>();
  for (let i = 0; i < n; i++) { let bj = 0, bd = Infinity; for (let j = 0; j < n; j++) { const d = abs(sub(r[i], roots0[j])); if (d < bd) { bd = d; bj = j; } } perm.push(bj); used.add(bj); }
  if (used.size !== n) return fail(path.length - 1, 'The path does not return to its start, so there is no permutation.');
  return { ok: true, collisionAt: -1, message: '', states, trails, perm, finalRoots: r };
}

// ---- loops ----
export function circlePath(centre: Cx, radius: number, startAngle = 0, n = 240): Cx[] {
  const p: Cx[] = []; for (let i = 0; i <= n; i++) { const a = startAngle + (2 * Math.PI * i) / n; p.push([centre[0] + radius * Math.cos(a), centre[1] + radius * Math.sin(a)]); }
  p[n] = [p[0][0], p[0][1]]; return p;
}
export type Lassos = { base: Cx; zeros: Cx[]; paths: Cx[][]; radii: number[] };
/** One lasso per discriminant zero: straight to the zero, once round it anticlockwise, straight back. The base point is chosen
 *  far away so the straight tails never come near another zero. */
export function makeLassos(zeros: Cx[], centre: Cx): Lassos {
  let far = 1; for (const z of zeros) far = Math.max(far, abs(sub(z, centre)));
  far *= 1.8; let base: Cx = [centre[0], centre[1] - far];
  for (let t = 0; t < 40; t++) {
    const ang = zeros.map((z) => Math.atan2(z[1] - base[1], z[0] - base[0]));
    let gap = Infinity; for (let i = 0; i < ang.length; i++) for (let j = i + 1; j < ang.length; j++) { let d = Math.abs(ang[i] - ang[j]); d = Math.min(d, 2 * Math.PI - d); gap = Math.min(gap, d); }
    if (gap > 0.05) break;
    const a = -Math.PI / 2 + 0.13 * (t + 1) * (t % 2 ? 1 : -1); base = [centre[0] + far * Math.cos(a), centre[1] + far * Math.sin(a)];
  }
  const paths: Cx[][] = [], radii: number[] = [];
  zeros.forEach((z, i) => {
    let rho = Infinity;
    zeros.forEach((w, j) => { if (j !== i) { rho = Math.min(rho, abs(sub(z, w)), segDist(z, base, w)); } });
    if (!Number.isFinite(rho)) rho = abs(sub(z, base)) * 0.5;
    rho = Math.min(0.4 * rho, 0.4 * abs(sub(z, base)), 0.3); radii.push(rho);
    const dir = div(sub(z, base), [abs(sub(z, base)), 0]), p: Cx = [z[0] - rho * dir[0], z[1] - rho * dir[1]], a0 = Math.atan2(p[1] - z[1], p[0] - z[0]);
    const path: Cx[] = [];
    for (let s = 0; s <= 30; s++) path.push([base[0] + ((p[0] - base[0]) * s) / 30, base[1] + ((p[1] - base[1]) * s) / 30]);
    for (let s = 1; s <= 60; s++) { const a = a0 + (2 * Math.PI * s) / 60; path.push([z[0] + rho * Math.cos(a), z[1] + rho * Math.sin(a)]); }
    path[path.length - 1] = [p[0], p[1]];
    for (let s = 29; s >= 0; s--) path.push([base[0] + ((p[0] - base[0]) * s) / 30, base[1] + ((p[1] - base[1]) * s) / 30]);
    paths.push(path);
  });
  return { base, zeros, paths, radii };
}
/** Path of a word: lower case letter a, b, c ... = lasso number 0, 1, 2 ... anticlockwise; capital = the inverse (reversed). */
export function wordPath(l: Lassos, word: string): Cx[] {
  const out: Cx[] = [];
  for (const ch of word) {
    const i = ch.toLowerCase().charCodeAt(0) - 97; if (i < 0 || i >= l.paths.length) continue;
    const p = ch === ch.toLowerCase() ? l.paths[i] : [...l.paths[i]].reverse();
    for (let s = out.length ? 1 : 0; s < p.length; s++) out.push(p[s]);
  }
  if (!out.length) out.push(l.base);
  return out;
}
export const wordValid = (l: Lassos, w: string) => /^[a-zA-Z]*$/.test(w) && [...w].every((ch) => ch.toLowerCase().charCodeAt(0) - 97 < l.paths.length);

// ---- permutations ----
export const idPerm = (n: number): Perm => Array.from({ length: n }, (_, i) => i);
/** apply p first, then q */
export const compose = (p: Perm, q: Perm): Perm => p.map((x) => q[x]);
export const inverse = (p: Perm): Perm => { const r = new Array(p.length); p.forEach((x, i) => (r[x] = i)); return r; };
export const isId = (p: Perm) => p.every((x, i) => x === i);
export const commutator = (g: Perm, h: Perm): Perm => compose(compose(compose(g, h), inverse(g)), inverse(h));
export function cycles(p: Perm): number[][] {
  const seen = new Array(p.length).fill(false), out: number[][] = [];
  for (let i = 0; i < p.length; i++) { if (seen[i]) continue; const c = [i]; seen[i] = true; let j = p[i]; while (j !== i) { c.push(j); seen[j] = true; j = p[j]; } if (c.length > 1) out.push(c); }
  return out;
}
export const cycleString = (p: Perm) => { const c = cycles(p); return c.length ? c.map((x) => '(' + x.map((i) => i + 1).join(' ') + ')').join('') : 'identity'; };
export const permOrder = (p: Perm) => { const g = (a: number, b: number): number => (b ? g(b, a % b) : a); return cycles(p).reduce((o, c) => (o * c.length) / g(o, c.length), 1); };
export const permSign = (p: Perm) => (cycles(p).reduce((s, c) => s + c.length - 1, 0) % 2 ? -1 : 1);
const key = (p: Perm) => p.join(',');
/** Subgroup generated by the permutations (closure). */
export function closure(gens: Perm[], n: number, cap = 5000): Perm[] {
  const id = idPerm(n), seen = new Map<string, Perm>([[key(id), id]]); const queue: Perm[] = [id];
  for (let h = 0; h < queue.length && seen.size < cap; h++) for (const g of gens) { const x = compose(queue[h], g), k = key(x); if (!seen.has(k)) { seen.set(k, x); queue.push(x); } }
  return [...seen.values()];
}
/** Orders of the derived series G > G' > G'' > ... until it reaches 1 (solvable) or stops shrinking (not solvable). */
export function derivedSeries(gens: Perm[], n: number): { orders: number[]; solvable: boolean } {
  let G = closure(gens, n); const orders = [G.length];
  for (let it = 0; it < 12 && G.length > 1; it++) {
    const seen = new Map<string, Perm>(); for (const g of G) for (const h of G) { const c = commutator(g, h); seen.set(key(c), c); }
    const next = closure([...seen.values()], n); orders.push(next.length);
    if (next.length === G.length) break; G = next;
  }
  return { orders, solvable: orders[orders.length - 1] === 1 };
}
/** Balanced nested commutator word of a given level over the available letters: level 0 = a letter, level L = [W, W'] with W' built from shifted letters. */
export function nestedWord(level: number, nletters: number, shift = 0): string {
  if (level === 0) return String.fromCharCode(97 + (shift % nletters));
  const x = nestedWord(level - 1, nletters, shift), y = nestedWord(level - 1, nletters, shift + 1);
  return x + y + invWord(x) + invWord(y);
}
export const invWord = (w: string) => [...w].reverse().map((c) => (c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase())).join('');
/** Permutation of a word from the generator permutations (gens[i] for letter i). */
export function wordPerm(gens: Perm[], word: string, n: number): Perm {
  let p = idPerm(n);
  for (const ch of word) { const i = ch.toLowerCase().charCodeAt(0) - 97; if (i < 0 || i >= gens.length) continue; p = compose(p, ch === ch.toLowerCase() ? gens[i] : inverse(gens[i])); }
  return p;
}
