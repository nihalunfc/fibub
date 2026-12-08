// Density matrices: partial trace, entropies, concurrence, negativity, fidelity and quantum channels for small systems.
// Plain TypeScript, no DOM. Complex matrices are stored row by row in two Float64Arrays (re, im). Hermitian eigenproblems use cyclic Jacobi.

export type CM = { n: number; re: Float64Array; im: Float64Array };
export const zeros = (n: number): CM => ({ n, re: new Float64Array(n * n), im: new Float64Array(n * n) });
export const identity = (n: number): CM => { const m = zeros(n); for (let i = 0; i < n; i++) m.re[i * n + i] = 1; return m; };
export const clone = (a: CM): CM => ({ n: a.n, re: Float64Array.from(a.re), im: Float64Array.from(a.im) });

// ---------------------------------------------------------------- complex number parser: 0.5, 1/sqrt(2), i, 0.5-0.5i, 3i, (1+i)/2, exp(i*pi/4)
export function parseComplex(src: string): [number, number] {
  const s = src.replace(/\s+/g, '').replace(/,/g, '.').replace(/√/g, 'sqrt').replace(/π/g, 'pi').replace(/−/g, '-').replace(/×/g, '*');
  let pos = 0;
  type C = [number, number];
  const mul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const div = (a: C, b: C): C => { const d = b[0] * b[0] + b[1] * b[1]; if (d === 0) throw new Error('division by zero'); return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  const cpow = (a: C, b: C): C => {
    if (a[0] === 0 && a[1] === 0) return [b[0] === 0 && b[1] === 0 ? 1 : 0, 0];
    if (b[1] === 0 && Number.isInteger(b[0]) && Math.abs(b[0]) <= 64) { let r: C = [1, 0]; for (let k = 0; k < Math.abs(b[0]); k++) r = mul(r, a); return b[0] < 0 ? div([1, 0], r) : r; }
    const lr = Math.log(Math.hypot(a[0], a[1])), th = Math.atan2(a[1], a[0]), er = b[0] * lr - b[1] * th, ei = b[1] * lr + b[0] * th; return [Math.exp(er) * Math.cos(ei), Math.exp(er) * Math.sin(ei)];
  };
  const peek = () => s[pos];
  function expr(): C { let v = term(); while (peek() === '+' || peek() === '-') { const op = s[pos++], t = term(); v = op === '+' ? [v[0] + t[0], v[1] + t[1]] : [v[0] - t[0], v[1] - t[1]]; } return v; }
  function term(): C { let v = unary(); while (true) { const c = peek(); if (c === '*') { pos++; v = mul(v, unary()); } else if (c === '/') { pos++; v = div(v, unary()); } else if (c !== undefined && (c === '(' || /[0-9.a-z]/.test(c))) v = mul(v, unary()); else break; } return v; }
  function unary(): C { if (peek() === '-') { pos++; const v = unary(); return [-v[0], -v[1]]; } if (peek() === '+') { pos++; return unary(); } return power(); }
  function power(): C { const b = atom(); if (peek() === '^') { pos++; return cpow(b, unary()); } return b; }
  function atom(): C {
    const c = peek();
    if (c === '(') { pos++; const v = expr(); if (peek() !== ')') throw new Error('missing )'); pos++; return v; }
    const m = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/.exec(s.slice(pos));
    if (m && !(m[2] && /^e[+-]?\d+$/.test(m[2]) === false)) {
      pos += m[0].length; const v = Number(m[0]);
      if (peek() === 'i' && !/[a-z]/.test(s[pos + 1] ?? '')) { pos++; return [0, v]; }
      return [v, 0];
    }
    const w = /^[a-z]+/.exec(s.slice(pos));
    if (w) {
      pos += w[0].length; const name = w[0];
      if (name === 'i' || name === 'j') return [0, 1];
      if (name === 'pi') return [Math.PI, 0];
      if (name === 'e') return [Math.E, 0];
      if (peek() === '(') {
        pos++; const a = expr(); if (peek() !== ')') throw new Error('missing )'); pos++;
        switch (name) {
          case 'sqrt': { const r = Math.hypot(a[0], a[1]), th = Math.atan2(a[1], a[0]); return [Math.sqrt(r) * Math.cos(th / 2), Math.sqrt(r) * Math.sin(th / 2)]; }
          case 'exp': return [Math.exp(a[0]) * Math.cos(a[1]), Math.exp(a[0]) * Math.sin(a[1])];
          case 'cos': return [Math.cos(a[0]) * Math.cosh(a[1]), -Math.sin(a[0]) * Math.sinh(a[1])];
          case 'sin': return [Math.sin(a[0]) * Math.cosh(a[1]), Math.cos(a[0]) * Math.sinh(a[1])];
          case 'conj': return [a[0], -a[1]];
          case 'abs': return [Math.hypot(a[0], a[1]), 0];
        }
        throw new Error(`unknown function ${name}`);
      }
      throw new Error(`unknown name ${name}`);
    }
    throw new Error(pos >= s.length ? 'the number ends too early' : `unexpected "${s[pos]}"`);
  }
  if (s === '') throw new Error('empty entry');
  const v = expr(); if (pos < s.length) throw new Error(`unexpected "${s[pos]}"`);
  if (!Number.isFinite(v[0]) || !Number.isFinite(v[1])) throw new Error('not a finite number');
  return v;
}
/** Split a list or table of complex numbers: separators are spaces, commas, semicolons and newlines (a comma between digits is a separator). */
export function parseList(text: string): [number, number][] {
  const toks = text.replace(/[\[\]{}|⟩>]/g, ' ').split(/[\n;]+|\s*,\s*|\s{1,}(?=[-+]?[\d.(a-z√π])(?![^()]*\))/i).map((t) => t.trim()).filter(Boolean);
  // re-join tokens that are halves of one number such as "0.5 + 0.5i": a lone sign or operator joins its neighbours
  const out: string[] = [];
  for (let k = 0; k < toks.length; k++) { let t = toks[k]; while (k + 1 < toks.length && (/[-+*/^]$/.test(t) || /^[*/^]/.test(toks[k + 1]))) t += toks[++k]; out.push(t); }
  return out.map((t, i) => { try { return parseComplex(t); } catch (e) { throw new Error(`entry ${i + 1} ("${t}"): ${(e as Error).message}`); } });
}
export function parseMatrixRows(text: string): [number, number][][] {
  const rows = text.split(/\n|;/).map((r) => r.trim()).filter(Boolean);
  return rows.map((r) => parseList(r));
}

// ---------------------------------------------------------------- basic complex matrix algebra
export function mul(a: CM, b: CM): CM {
  const n = a.n, c = zeros(n);
  for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) { const ar = a.re[i * n + k], ai = a.im[i * n + k]; if (ar === 0 && ai === 0) continue; for (let j = 0; j < n; j++) { const br = b.re[k * n + j], bi = b.im[k * n + j]; c.re[i * n + j] += ar * br - ai * bi; c.im[i * n + j] += ar * bi + ai * br; } }
  return c;
}
export function dagger(a: CM): CM { const n = a.n, c = zeros(n); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { c.re[j * n + i] = a.re[i * n + j]; c.im[j * n + i] = -a.im[i * n + j]; } return c; }
export const trace = (a: CM): number => { let t = 0; for (let i = 0; i < a.n; i++) t += a.re[i * a.n + i]; return t; };
export function add(a: CM, b: CM, s = 1): CM { const c = clone(a); for (let i = 0; i < c.re.length; i++) { c.re[i] += s * b.re[i]; c.im[i] += s * b.im[i]; } return c; }
export function scale(a: CM, s: number): CM { const c = clone(a); for (let i = 0; i < c.re.length; i++) { c.re[i] *= s; c.im[i] *= s; } return c; }
export function kron(a: CM, b: CM): CM {
  const n = a.n * b.n, c = zeros(n);
  for (let i = 0; i < a.n; i++) for (let j = 0; j < a.n; j++) for (let k = 0; k < b.n; k++) for (let l = 0; l < b.n; l++) {
    const ar = a.re[i * a.n + j], ai = a.im[i * a.n + j], br = b.re[k * b.n + l], bi = b.im[k * b.n + l], r = (i * b.n + k) * n + (j * b.n + l);
    c.re[r] = ar * br - ai * bi; c.im[r] = ar * bi + ai * br;
  }
  return c;
}
export function fromRows(rows: [number, number][][]): CM { const n = rows.length; const m = zeros(n); rows.forEach((r, i) => r.forEach((v, j) => { m.re[i * n + j] = v[0]; m.im[i * n + j] = v[1]; })); return m; }
export function outer(psi: [number, number][]): CM { const n = psi.length, m = zeros(n); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { m.re[i * n + j] = psi[i][0] * psi[j][0] + psi[i][1] * psi[j][1]; m.im[i * n + j] = psi[i][1] * psi[j][0] - psi[i][0] * psi[j][1]; } return m; }
export const hermDeviation = (a: CM): number => { let d = 0; for (let i = 0; i < a.n; i++) for (let j = 0; j < a.n; j++) d = Math.max(d, Math.abs(a.re[i * a.n + j] - a.re[j * a.n + i]), Math.abs(a.im[i * a.n + j] + a.im[j * a.n + i])); return d; };

// ---------------------------------------------------------------- Hermitian eigenproblem: cyclic Jacobi, A = U diag(w) U^dagger, eigenvalues ascending
export function eigH(a: CM): { values: number[]; U: CM } {
  const n = a.n, A = clone(a), U = identity(n);
  for (let i = 0; i < n; i++) A.im[i * n + i] = 0;
  const off = () => { let s = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) s += A.re[i * n + j] ** 2 + A.im[i * n + j] ** 2; return s; };
  let scaleN = 0; for (let i = 0; i < n * n; i++) scaleN += A.re[i] ** 2 + A.im[i] ** 2;
  for (let sweep = 0; sweep < 60; sweep++) {
    if (off() <= 1e-30 * Math.max(scaleN, 1e-300)) break;
    for (let p = 0; p < n - 1; p++) for (let q = p + 1; q < n; q++) {
      const xr = A.re[p * n + q], xi = A.im[p * n + q], r = Math.hypot(xr, xi);
      if (r < 1e-300) continue;
      const cph = xr / r, sph = xi / r; // e^{i phi}
      const theta = (A.re[q * n + q] - A.re[p * n + p]) / (2 * r);
      const t = (theta >= 0 ? 1 : -1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
      // J = D R with D = diag(1, e^{-i phi}), R = [[c, s], [-s, c]]
      const jpp: [number, number] = [c, 0], jpq: [number, number] = [s, 0], jqp: [number, number] = [-s * cph, s * sph], jqq: [number, number] = [c * cph, -c * sph];
      for (const M of [A, U]) for (let i = 0; i < n; i++) { // columns: M <- M J
        const pr = M.re[i * n + p], pi = M.im[i * n + p], qr = M.re[i * n + q], qi = M.im[i * n + q];
        M.re[i * n + p] = pr * jpp[0] - pi * jpp[1] + qr * jqp[0] - qi * jqp[1]; M.im[i * n + p] = pr * jpp[1] + pi * jpp[0] + qr * jqp[1] + qi * jqp[0];
        M.re[i * n + q] = pr * jpq[0] - pi * jpq[1] + qr * jqq[0] - qi * jqq[1]; M.im[i * n + q] = pr * jpq[1] + pi * jpq[0] + qr * jqq[1] + qi * jqq[0];
      }
      for (let j = 0; j < n; j++) { // rows: A <- J^dagger A
        const pr = A.re[p * n + j], pi = A.im[p * n + j], qr = A.re[q * n + j], qi = A.im[q * n + j];
        A.re[p * n + j] = jpp[0] * pr + jpp[1] * pi + jqp[0] * qr + jqp[1] * qi; A.im[p * n + j] = jpp[0] * pi - jpp[1] * pr + jqp[0] * qi - jqp[1] * qr;
        A.re[q * n + j] = jpq[0] * pr + jpq[1] * pi + jqq[0] * qr + jqq[1] * qi; A.im[q * n + j] = jpq[0] * pi - jpq[1] * pr + jqq[0] * qi - jqq[1] * qr;
      }
    }
  }
  const idx = Array.from({ length: n }, (_, i) => i).sort((x, y) => A.re[x * n + x] - A.re[y * n + y]);
  const values = idx.map((i) => A.re[i * n + i]), V = zeros(n);
  idx.forEach((src, dst) => { for (let i = 0; i < n; i++) { V.re[i * n + dst] = U.re[i * n + src]; V.im[i * n + dst] = U.im[i * n + src]; } });
  return { values, U: V };
}
/** f(A) for Hermitian A through its eigenvalues. */
export function matFun(a: CM, f: (x: number) => number): CM {
  const { values, U } = eigH(a), n = a.n, out = zeros(n), fv = values.map(f);
  for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const ur = U.re[i * n + k], ui = U.im[i * n + k], vr = U.re[j * n + k], vi = U.im[j * n + k];
    out.re[i * n + j] += fv[k] * (ur * vr + ui * vi); out.im[i * n + j] += fv[k] * (ui * vr - ur * vi);
  }
  return out;
}

// ---------------------------------------------------------------- composite systems
export const prod = (dims: number[]) => dims.reduce((x, y) => x * y, 1);
function strides(dims: number[]): number[] { const s = new Array(dims.length).fill(1); for (let k = dims.length - 2; k >= 0; k--) s[k] = s[k + 1] * dims[k + 1]; return s; }
/** Keep the listed subsystems (0-based, in increasing order) and trace out the rest. */
export function partialTrace(rho: CM, dims: number[], keep: number[]): CM {
  const st = strides(dims), n = rho.n, keepSorted = [...keep].sort((a, b) => a - b), traced = dims.map((_, k) => k).filter((k) => !keepSorted.includes(k));
  const dk = keepSorted.map((k) => dims[k]), dt = traced.map((k) => dims[k]), nk = prod(dk), nt = prod(dt), out = zeros(nk);
  const offset = (idxs: number[], which: number[]) => idxs.reduce((s, v, p) => s + v * st[which[p]], 0);
  const dec = (v: number, ds: number[]) => { const r = new Array(ds.length); for (let k = ds.length - 1; k >= 0; k--) { r[k] = v % ds[k]; v = Math.floor(v / ds[k]); } return r; };
  const kOff = Array.from({ length: nk }, (_, a) => offset(dec(a, dk), keepSorted)), tOff = Array.from({ length: nt }, (_, b) => offset(dec(b, dt), traced));
  for (let a = 0; a < nk; a++) for (let c = 0; c < nk; c++) { let sr = 0, si = 0; for (let b = 0; b < nt; b++) { const r = (kOff[a] + tOff[b]) * n + kOff[c] + tOff[b]; sr += rho.re[r]; si += rho.im[r]; } out.re[a * nk + c] = sr; out.im[a * nk + c] = si; }
  return out;
}
/** Partial transpose on the listed subsystems. */
export function partialTranspose(rho: CM, dims: number[], on: number[]): CM {
  const n = rho.n, st = strides(dims), out = zeros(n);
  const dec = (v: number) => dims.map((d, k) => Math.floor(v / st[k]) % d);
  for (let i = 0; i < n; i++) { const di = dec(i); for (let j = 0; j < n; j++) { const dj = dec(j); let i2 = 0, j2 = 0; for (let k = 0; k < dims.length; k++) { const swap = on.includes(k); i2 += (swap ? dj[k] : di[k]) * st[k]; j2 += (swap ? di[k] : dj[k]) * st[k]; } out.re[i2 * n + j2] = rho.re[i * n + j]; out.im[i2 * n + j2] = rho.im[i * n + j]; } }
  return out;
}

// ---------------------------------------------------------------- measures (log base 2 by default)
export const LOGS = { bits: Math.LN2, nats: 1 } as const;
export function entropy(rho: CM, unit = 1): number { const w = eigH(rho).values; let s = 0; for (const x of w) if (x > 1e-14) s -= x * Math.log(x); return Math.max(0, s / unit); }
export const purity = (rho: CM): number => { let s = 0; for (let i = 0; i < rho.n; i++) for (let j = 0; j < rho.n; j++) s += rho.re[i * rho.n + j] ** 2 + rho.im[i * rho.n + j] ** 2; return s; };
export function negativity(rho: CM, dims: number[], partyA: number[]): number { const w = eigH(partialTranspose(rho, dims, partyA)).values; let s = 0; for (const x of w) if (x < 0) s -= x; return s; }
/** Wootters concurrence of a two-qubit state. */
export function concurrence(rho: CM): number {
  if (rho.n !== 4) throw new Error('Concurrence needs two qubits (dimensions 2 2).');
  const sy = zeros(2); sy.im[1] = -1; sy.im[2] = 1; const yy = kron(sy, sy);
  const conj = clone(rho); for (let i = 0; i < conj.im.length; i++) conj.im[i] = -conj.im[i];
  const tilde = mul(mul(yy, conj), yy), sq = matFun(rho, (x) => Math.sqrt(Math.max(0, x)));
  const R = mul(mul(sq, tilde), sq); for (let i = 0; i < 4; i++) R.im[i * 4 + i] = 0;
  const l = eigH(R).values.map((x) => Math.sqrt(Math.max(0, x))).sort((a, b) => b - a);
  return Math.max(0, l[0] - l[1] - l[2] - l[3]);
}
export function entanglementOfFormation(c: number, unit = 1): number { const h = (x: number) => (x <= 0 || x >= 1 ? 0 : -x * Math.log(x) - (1 - x) * Math.log(1 - x)); return h((1 + Math.sqrt(Math.max(0, 1 - c * c))) / 2) / unit; }
/** Uhlmann fidelity F = (Tr sqrt(sqrt(rho) sigma sqrt(rho)))^2. */
export function fidelity(rho: CM, sigma: CM): number {
  const sq = matFun(rho, (x) => Math.sqrt(Math.max(0, x))), M = mul(mul(sq, sigma), sq); for (let i = 0; i < M.n; i++) M.im[i * M.n + i] = 0;
  let t = 0; for (const x of eigH(M).values) t += Math.sqrt(Math.max(0, x)); return Math.min(1, t * t);
}
export function traceDistance(rho: CM, sigma: CM): number { let s = 0; for (const x of eigH(add(rho, sigma, -1)).values) s += Math.abs(x); return s / 2; }
/** Relative entropy S(rho || sigma); Infinity when the support of rho is not inside the support of sigma. */
export function relativeEntropy(rho: CM, sigma: CM, unit = 1): number {
  const { values: wr, U } = eigH(rho), ws = eigH(sigma), n = rho.n; let tot = 0;
  const lg = matFun(sigma, (x) => (x > 1e-14 ? Math.log(x) : 0));
  for (let k = 0; k < n; k++) {
    if (wr[k] < 1e-14) continue;
    // <u_k| log sigma |u_k>, plus a check that u_k has no weight on the null space of sigma
    let q = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const ar = U.re[i * n + k], ai = -U.im[i * n + k], br = U.re[j * n + k], bi = U.im[j * n + k]; q += (ar * br - ai * bi) * lg.re[i * n + j] - (ar * bi + ai * br) * lg.im[i * n + j]; }
    let nullW = 0; ws.values.forEach((x, m) => { if (x < 1e-12) { let ur = 0, ui = 0; for (let i = 0; i < n; i++) { const vr = ws.U.re[i * n + m], vi = ws.U.im[i * n + m]; ur += vr * U.re[i * n + k] + vi * U.im[i * n + k]; ui += vr * U.im[i * n + k] - vi * U.re[i * n + k]; } nullW += ur * ur + ui * ui; } });
    if (nullW > 1e-9) return Infinity;
    tot += wr[k] * (Math.log(wr[k]) - q);
  }
  return Math.max(0, tot / unit);
}

// ---------------------------------------------------------------- channels (Kraus operators on one subsystem)
export type ChannelId = 'depolarising' | 'dephasing' | 'bitflip' | 'ampdamp' | 'phaseflip';
export const CHANNELS: { id: ChannelId; name: string; note: string }[] = [
  { id: 'depolarising', name: 'Depolarising', note: 'With probability p the qubit is replaced by the maximally mixed state: rho -> (1-p) rho + p (I/2) x Tr rho.' },
  { id: 'dephasing', name: 'Dephasing (phase flip)', note: 'With probability p a Z error acts: rho -> (1-p) rho + p Z rho Z. Kills coherences, keeps populations. p = 1/2 is complete dephasing.' },
  { id: 'bitflip', name: 'Bit flip', note: 'With probability p an X error acts: rho -> (1-p) rho + p X rho X.' },
  { id: 'phaseflip', name: 'Bit-and-phase flip', note: 'With probability p a Y error acts: rho -> (1-p) rho + p Y rho Y.' },
  { id: 'ampdamp', name: 'Amplitude damping', note: 'Energy loss: |1> decays to |0> with probability p (gamma). Kraus operators K0 = diag(1, sqrt(1-p)), K1 = sqrt(p) |0><1|.' },
];
const mat2 = (a: number[], b: number[]): CM => ({ n: 2, re: Float64Array.from(a), im: Float64Array.from(b) });
export function kraus(id: ChannelId, p: number): CM[] {
  const I = mat2([1, 0, 0, 1], [0, 0, 0, 0]), X = mat2([0, 1, 1, 0], [0, 0, 0, 0]), Y = mat2([0, 0, 0, 0], [0, -1, 1, 0]), Z = mat2([1, 0, 0, -1], [0, 0, 0, 0]);
  switch (id) {
    case 'depolarising': return [scale(I, Math.sqrt(1 - 3 * p / 4)), scale(X, Math.sqrt(p / 4)), scale(Y, Math.sqrt(p / 4)), scale(Z, Math.sqrt(p / 4))];
    case 'dephasing': return [scale(I, Math.sqrt(1 - p)), scale(Z, Math.sqrt(p))];
    case 'bitflip': return [scale(I, Math.sqrt(1 - p)), scale(X, Math.sqrt(p))];
    case 'phaseflip': return [scale(I, Math.sqrt(1 - p)), scale(Y, Math.sqrt(p))];
    case 'ampdamp': return [mat2([1, 0, 0, Math.sqrt(1 - p)], [0, 0, 0, 0]), mat2([0, Math.sqrt(p), 0, 0], [0, 0, 0, 0])];
  }
}
/** Embed a single-subsystem operator K (dimension dims[k]) into the full space as I x K x I. */
export function embed(K: CM, dims: number[], k: number): CM { let m: CM = identity(prod(dims.slice(0, k)) || 1); m = kron(m, K); return kron(m, identity(prod(dims.slice(k + 1)) || 1)); }
export function applyChannel(rho: CM, dims: number[], k: number, id: ChannelId, p: number): CM {
  if (dims[k] !== 2) throw new Error(`Subsystem ${k + 1} has dimension ${dims[k]}: the channels here act on one qubit.`);
  let out = zeros(rho.n);
  for (const K of kraus(id, p)) { const E = embed(K, dims, k); out = add(out, mul(mul(E, rho), dagger(E))); }
  return out;
}

// ---------------------------------------------------------------- building states
export type InputMode = 'ket' | 'rho' | 'mix';
export function parseDims(text: string): number[] {
  const d = text.trim().split(/[\s,x×;]+/).filter(Boolean).map(Number);
  if (!d.length) throw new Error('Type the subsystem dimensions, for example 2 2 for two qubits.');
  if (d.some((x) => !Number.isInteger(x) || x < 2 || x > 16)) throw new Error('Each dimension is a whole number from 2 to 16 (2 is a qubit, 3 a qutrit).');
  if (prod(d) > 64) throw new Error(`The whole system has ${prod(d)} levels; this tool handles up to 64 (for example 6 qubits).`);
  return d;
}
export function buildState(text: string, mode: InputMode, n: number): CM {
  let rho: CM;
  if (mode === 'ket') {
    const v = parseList(text); if (v.length !== n) throw new Error(`A state of this system has ${n} amplitudes, but ${v.length} were typed.`);
    const nn = v.reduce((s, c) => s + c[0] * c[0] + c[1] * c[1], 0); if (nn < 1e-24) throw new Error('All amplitudes are zero: a state cannot be zero.');
    rho = outer(v.map((c) => [c[0] / Math.sqrt(nn), c[1] / Math.sqrt(nn)] as [number, number]));
  } else if (mode === 'rho') {
    const rows = parseMatrixRows(text); if (rows.length !== n) throw new Error(`A density matrix of this system has ${n} rows, but ${rows.length} were typed (one row per line).`);
    rows.forEach((r, i) => { if (r.length !== n) throw new Error(`Row ${i + 1} has ${r.length} entries, but ${n} are needed.`); });
    rho = fromRows(rows);
    const dev = hermDeviation(rho); if (dev > 1e-6) throw new Error(`The matrix is not Hermitian (entry [i][j] must be the complex conjugate of [j][i]; largest gap ${dev.toPrecision(2)}).`);
    for (let i = 0; i < n; i++) rho.im[i * n + i] = 0;
    const t = trace(rho); if (!(t > 1e-12)) throw new Error('The trace must be positive.');
    if (Math.abs(t - 1) > 1e-9) rho = scale(rho, 1 / t);
    const m = eigH(rho).values[0]; if (m < -1e-9) throw new Error(`The matrix has a negative eigenvalue (${m.toPrecision(3)}), so it is not a physical state.`);
  } else {
    const lines = text.split('\n').map((l) => l.trim()).filter(Boolean); if (!lines.length) throw new Error('Type at least one line: weight: amplitudes.');
    rho = zeros(n); let wsum = 0;
    lines.forEach((l, i) => {
      const m = /^([^:|]+)[:|](.*)$/.exec(l); if (!m) throw new Error(`Line ${i + 1}: write it as  weight: amplitudes  (for example 0.5: 1 0 0 1).`);
      let w: [number, number]; try { w = parseComplex(m[1]); } catch (e) { throw new Error(`Line ${i + 1}: weight "${m[1].trim()}": ${(e as Error).message}`); }
      if (w[1] !== 0 || w[0] < 0) throw new Error(`Line ${i + 1}: the weight must be a number that is not negative.`);
      const v = parseList(m[2]); if (v.length !== n) throw new Error(`Line ${i + 1}: ${n} amplitudes are needed, but ${v.length} were typed.`);
      const nn = v.reduce((s, c) => s + c[0] * c[0] + c[1] * c[1], 0); if (nn < 1e-24) throw new Error(`Line ${i + 1}: all amplitudes are zero.`);
      rho = add(rho, outer(v.map((c) => [c[0] / Math.sqrt(nn), c[1] / Math.sqrt(nn)] as [number, number])), w[0]); wsum += w[0];
    });
    if (!(wsum > 0)) throw new Error('The weights add up to zero.');
    rho = scale(rho, 1 / wsum);
  }
  return rho;
}
const fmtC = (re: number, im: number, d = 4): string => {
  const r = Math.abs(re) < 5e-13 ? 0 : re, i = Math.abs(im) < 5e-13 ? 0 : im, f = (x: number) => String(+x.toFixed(d));
  if (i === 0) return f(r); if (r === 0) return `${f(i)}i`; return `${f(r)}${i < 0 ? '-' : '+'}${f(Math.abs(i))}i`;
};
export const fmtComplex = fmtC;


// ---------------------------------------------------------------- negativity conventions, three-tangle, discord
/** Trace norm of the partial transpose, ||rho^TA||_1 = 1 + 2 N. */
export function traceNormPT(rho: CM, dims: number[], partyA: number[]): number { return 1 + 2 * negativity(rho, dims, partyA); }
/**
 * The three-tangle of a pure three-qubit state (Coffman, Kundu and Wootters 2000): tau = C^2_{A(BC)} - C^2_{AB} - C^2_{AC}, with C^2_{A(BC)} = 2 (1 - Tr rho_A^2).
 * Numerical floor: each pair concurrence comes from a square root of eigenvalues that are zero up to rounding (about 1e-16), so it carries
 * an error near sqrt(1e-16) = 1e-8 and tau (for example of the W state, exactly 0) comes out near 1e-8. A result with |tau| <= THREE_TANGLE_TOL (1e-7)
 * is therefore reported as 0, with `zero: true` and the unrounded value in `tauRaw`, so nothing is hidden: it means "0 within 1e-7".
 * Genuine values below 1e-7 cannot be told from zero by this method.
 */
export const THREE_TANGLE_TOL = 1e-7;
export type ThreeTangle = { tau: number; tauRaw: number; tol: number; zero: boolean; c2: [number, number, number]; pair: [number, number, number] };
export function threeTangle(rho: CM, dims: number[]): ThreeTangle {
  if (dims.length !== 3 || dims.some((d) => d !== 2)) throw new Error('The three-tangle needs three qubits (dimensions 2 2 2).');
  if (purity(rho) < 1 - 1e-9) throw new Error('The three-tangle (as defined by Coffman, Kundu and Wootters) is for a pure three-qubit state. Enter a pure state, or use the mixed-state roof, which this tool does not compute.');
  const c2 = [0, 1, 2].map((k) => 2 * (1 - purity(partialTrace(rho, dims, [k])))) as [number, number, number];
  const pair = [concurrence(partialTrace(rho, dims, [0, 1])), concurrence(partialTrace(rho, dims, [0, 2])), concurrence(partialTrace(rho, dims, [1, 2]))] as [number, number, number];
  const tauRaw = c2[0] - pair[0] ** 2 - pair[1] ** 2, zero = Math.abs(tauRaw) <= THREE_TANGLE_TOL;
  return { tau: zero ? 0 : Math.max(0, tauRaw), tauRaw, tol: THREE_TANGLE_TOL, zero, c2, pair };
}
/**
 * Horodecki CHSH parameter of a two-qubit state (Horodecki, Horodecki and Horodecki 1995): the largest CHSH value any choice of measurements can reach is
 * 2 sqrt(M), where M is the sum of the two largest eigenvalues of R^T R and R_ij = Tr(rho sigma_i x sigma_j) is the 3x3 correlation matrix.
 * Above 2 (the classical bound) the state violates a Bell inequality; the quantum ceiling is 2 sqrt(2) (Tsirelson).
 */
export const CHSH_CLASSICAL = 2;
export const CHSH_TSIRELSON = 2 * Math.SQRT2;
export type Chsh = { chsh: number; M: number; eigenvalues: [number, number, number]; violates: boolean; R: number[][] };
export function horodeckiCHSH(rho: CM): Chsh {
  if (rho.n !== 4) throw new Error('The Horodecki CHSH value needs two qubits (dimensions 2 2).');
  const P = [zeros(2), zeros(2), zeros(2)];
  P[0].re[1] = 1; P[0].re[2] = 1; P[1].im[1] = -1; P[1].im[2] = 1; P[2].re[0] = 1; P[2].re[3] = -1;
  const R: number[][] = [0, 1, 2].map((i) => [0, 1, 2].map((j) => trace(mul(rho, kron(P[i], P[j])))));
  const G = zeros(3);
  for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { let t = 0; for (let k = 0; k < 3; k++) t += R[k][a] * R[k][b]; G.re[a * 3 + b] = t; }
  const w = eigH(G).values.map((x) => Math.max(0, x)).sort((x, y) => y - x) as [number, number, number], M = w[0] + w[1];
  const chsh = 2 * Math.sqrt(M);
  return { chsh, M, eigenvalues: w, violates: chsh > CHSH_CLASSICAL + 1e-9, R };
}
const h2 = (x: number) => (x <= 1e-15 || x >= 1 - 1e-15 ? 0 : -x * Math.log(x) - (1 - x) * Math.log(1 - x));
/** Quantum discord of a two-qubit state (Ollivier and Zurek 2001): D = I(A:B) - max over projective measurements on one qubit of J. The measurement direction is searched over the Bloch sphere (grid, then pattern-search refinement). `measure` is the qubit measured: 1 or 2. Result in nats unless `unit` is given. */
export type Discord = { discord: number; mutual: number; classical: number; theta: number; phi: number };
export function discord(rho: CM, measure: 1 | 2 = 2, unit = 1): Discord {
  if (rho.n !== 4) throw new Error('Quantum discord is computed here for two qubits (dimensions 2 2).');
  let r = rho;
  if (measure === 1) { r = zeros(4); const sw = [0, 2, 1, 3]; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { r.re[sw[i] * 4 + sw[j]] = rho.re[i * 4 + j]; r.im[sw[i] * 4 + sw[j]] = rho.im[i * 4 + j]; } }
  const rA = partialTrace(r, [2, 2], [0]), sA = entropy(rA), sB = entropy(partialTrace(r, [2, 2], [1])), sAB = entropy(r), mutual = sA + sB - sAB;
  // conditional entropy of A after measuring B along (theta, phi): sum_s p_s S(rho_A|s)
  const cond = (th: number, ph: number): number => {
    const c = Math.cos(th / 2), s = Math.sin(th / 2);
    // v0 = (c, e^{i ph} s); v1 = (-e^{-i ph} s, c)
    const vv = [{ r: [c, s * Math.cos(ph)], i: [0, s * Math.sin(ph)] }, { r: [-s * Math.cos(ph), c], i: [s * Math.sin(ph), 0] }];
    let tot = 0;
    for (const v of vv) {
      const m = [0, 0, 0, 0, 0, 0, 0, 0]; // M[a][a'] re,im
      for (let a = 0; a < 2; a++) for (let a2 = 0; a2 < 2; a2++) {
        let sr = 0, si = 0;
        for (let b = 0; b < 2; b++) for (let b2 = 0; b2 < 2; b2++) {
          const k = (a * 2 + b) * 4 + a2 * 2 + b2, rr = r.re[k], ri = r.im[k];
          // conj(v_b) * rho * v_b2
          const xr = v.r[b] * v.r[b2] + v.i[b] * v.i[b2], xi = v.r[b] * v.i[b2] - v.i[b] * v.r[b2];
          sr += xr * rr - xi * ri; si += xr * ri + xi * rr;
        }
        m[(a * 2 + a2) * 2] = sr; m[(a * 2 + a2) * 2 + 1] = si;
      }
      const p = m[0] + m[6]; if (p < 1e-14) continue;
      const rad = Math.sqrt(((m[0] - m[6]) / p) ** 2 + 4 * (m[2] ** 2 + m[3] ** 2) / (p * p));
      tot += p * h2((1 + Math.min(1, rad)) / 2);
    }
    return tot;
  };
  // grid over the hemisphere (n and -n give the same measurement), then pattern search from the best few
  const NT = 24, NP = 24, cand: { v: number; t: number; p: number }[] = [];
  for (let i = 0; i <= NT; i++) for (let j = 0; j < NP; j++) { const t = (Math.PI * i) / NT, p = (Math.PI * j) / NP; cand.push({ v: cond(t, p), t, p }); }
  cand.sort((x, y) => x.v - y.v);
  let best = cand[0];
  for (const c0 of cand.slice(0, 8)) {
    let { t, p, v } = c0, step = Math.PI / NT;
    while (step > 1e-9) {
      let moved = false;
      for (const [dt, dp] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const nv = cond(t + dt * step, p + dp * step); if (nv < v - 1e-15) { v = nv; t += dt * step; p += dp * step; moved = true; break; } }
      if (!moved) step /= 2;
    }
    if (v < best.v) best = { v, t, p };
  }
  const classical = sA - best.v, d = Math.max(0, mutual - classical);
  return { discord: (Math.abs(d) < 1e-12 ? 0 : d) / unit, mutual: mutual / unit, classical: classical / unit, theta: best.t, phi: best.p };
}
/** Closed form of Luo (2008), Phys. Rev. A 77, 042303 for a Bell-diagonal state with correlation coefficients c1, c2, c3 (rho = (I + sum c_i sigma_i x sigma_i)/4), in bits. */
export function discordBellDiagonal(c1: number, c2: number, c3: number): number {
  const c = Math.max(Math.abs(c1), Math.abs(c2), Math.abs(c3)), f = (x: number) => (x <= 1e-15 ? 0 : x * Math.log2(x));
  return 0.25 * (f(1 - c1 - c2 - c3) + f(1 - c1 + c2 + c3) + f(1 + c1 - c2 + c3) + f(1 + c1 + c2 - c3)) - 0.5 * (f(1 - c) + f(1 + c))
}

// ---------------------------------------------------------------- the whole analysis
export type Analysis = {
  n: number; dims: number[]; purity: number; entropy: number; linearEntropy: number; eigenvalues: number[]; rank: number; pure: boolean;
  keep: number[]; reduced: CM | null; sA: number | null; sB: number | null; mutual: number | null; negativity: number | null; negFull: number | null; logNeg: number | null; logNeg2: number | null;
  threeTangle: ThreeTangle | null; discordB: Discord | null; discordA: Discord | null;
  chsh: Chsh | null; concurrence: number | null; eof: number | null; ppt: boolean | null; fidelity: number | null; trace: number | null; relent: number | null;
};
export function analyse(rho: CM, dims: number[], keep: number[], unit: number, sigma: CM | null): Analysis {
  const ev = eigH(rho).values.map((x) => (Math.abs(x) < 1e-13 ? 0 : x)), pu = purity(rho), S = entropy(rho, unit);
  const a: Analysis = { n: rho.n, dims, purity: pu, entropy: S, linearEntropy: (rho.n / (rho.n - 1)) * (1 - pu), eigenvalues: ev.slice().reverse(), rank: ev.filter((x) => x > 1e-9).length, pure: pu > 1 - 1e-9,
    keep, reduced: null, sA: null, sB: null, mutual: null, negativity: null, negFull: null, logNeg: null, logNeg2: null, threeTangle: null, discordB: null, discordA: null, chsh: null, concurrence: null, eof: null, ppt: null, fidelity: null, trace: null, relent: null };
  if (dims.length > 1 && keep.length > 0 && keep.length < dims.length) {
    const A = partialTrace(rho, dims, keep), rest = dims.map((_, k) => k).filter((k) => !keep.includes(k)), B = partialTrace(rho, dims, rest);
    a.reduced = A; a.sA = entropy(A, unit); a.sB = entropy(B, unit); a.mutual = a.sA + a.sB - S;
    a.negativity = negativity(rho, dims, keep); a.negFull = 2 * a.negativity; a.logNeg = Math.log(2 * a.negativity + 1) / unit; a.logNeg2 = Math.log2(2 * a.negativity + 1); a.ppt = a.negativity < 1e-9;
  }
  if (rho.n === 4 && dims.length === 2) { a.chsh = horodeckiCHSH(rho); a.concurrence = concurrence(rho); a.eof = entanglementOfFormation(a.concurrence, unit); }
  if (rho.n === 4 && dims.length === 2) { a.discordB = discord(rho, 2, unit); a.discordA = discord(rho, 1, unit); }
  if (dims.length === 3 && dims.every((d) => d === 2) && a.pure) a.threeTangle = threeTangle(rho, dims);
  if (sigma) { a.fidelity = fidelity(rho, sigma); a.trace = traceDistance(rho, sigma); a.relent = relativeEntropy(rho, sigma, unit); }
  return a;
}

// ---------------------------------------------------------------- presets
export type Preset = { id: string; name: string; dims: string; mode: InputMode; text: string; keep: string; note: string; channel?: ChannelId; target?: number };
const r2 = '0.70710678118654752';
export const PRESETS: Preset[] = [
  { id: 'bell', name: 'Bell pair (|00> + |11>)/sqrt 2', dims: '2 2', mode: 'ket', text: '1/sqrt(2), 0, 0, 1/sqrt(2)', keep: '1', note: 'Maximally entangled: each qubit alone is maximally mixed (1 bit of entropy), concurrence 1, negativity 1/2.' },
  { id: 'werner', name: 'Werner state, p = 0.5', dims: '2 2', mode: 'rho', text: '0.125 0 0 0\n0 0.375 -0.25 0\n0 -0.25 0.375 0\n0 0 0 0.125', keep: '1', note: 'rho = p |singlet><singlet| + (1-p) I/4 with p = 0.5. It is entangled exactly when p > 1/3 (concurrence (3p-1)/2 = 0.25).' },
  { id: 'werner-sep', name: 'Werner state, p = 0.3 (separable)', dims: '2 2', mode: 'rho', text: '0.175 0 0 0\n0 0.325 -0.15 0\n0 -0.15 0.325 0\n0 0 0 0.175', keep: '1', note: 'Below p = 1/3 the Werner state is separable: no entanglement, but still mixed and correlated.' },
  { id: 'classical', name: 'Classically correlated (|00><00| + |11><11|)/2', dims: '2 2', mode: 'mix', text: '1: 1 0 0 0\n1: 0 0 0 1', keep: '1', note: 'Perfect classical correlation with no entanglement: mutual information 1 bit, but zero negativity and concurrence.' },
  { id: 'product', name: 'Product state |0>|+>', dims: '2 2', mode: 'ket', text: '1/sqrt(2), 1/sqrt(2), 0, 0', keep: '1', note: 'A product state: pure, no correlations, every measure of entanglement is zero.' },
  { id: 'ghz', name: 'GHZ state, 3 qubits', dims: '2 2 2', mode: 'ket', text: '1/sqrt(2), 0, 0, 0, 0, 0, 0, 1/sqrt(2)', keep: '1', note: 'Tracing out any one qubit leaves a classical mixture of 000 and 111: all entanglement is destroyed (the two-qubit reduced state is separable).' },
  { id: 'w', name: 'W state, 3 qubits', dims: '2 2 2', mode: 'ket', text: '0, 1/sqrt(3), 1/sqrt(3), 0, 1/sqrt(3), 0, 0, 0', keep: '1 2', note: 'Unlike GHZ, the W state keeps pairwise entanglement after one qubit is lost: the two-qubit reduced state has concurrence 2/3.' },
  { id: 'qutrit', name: 'Two qutrits, maximally entangled', dims: '3 3', mode: 'ket', text: '1, 0, 0, 0, 1, 0, 0, 0, 1', keep: '1', note: 'Dimension 3 each: entropy of each side is log2 3 = 1.585 bits. (Concurrence is defined only for two qubits.)' },
  { id: 'ampdamp', name: 'Bell pair through amplitude damping', dims: '2 2', mode: 'ket', text: '1/sqrt(2), 0, 0, 1/sqrt(2)', keep: '1', channel: 'ampdamp', target: 1, note: 'Pick a channel strength p below: entanglement of a Bell pair decays under amplitude damping on one qubit (concurrence sqrt(1-p)).' },
];
export type SweepRow = { p: number; purity: number; entropy: number; negativity: number | null; concurrence: number | null; fidelity: number };
export function channelSweep(rho: CM, dims: number[], keep: number[], target: number, id: ChannelId, unit: number, steps = 40): SweepRow[] {
  const rows: SweepRow[] = [];
  for (let i = 0; i <= steps; i++) {
    const p = i / steps, out = applyChannel(rho, dims, target, id, p);
    rows.push({ p, purity: purity(out), entropy: entropy(out, unit), negativity: dims.length > 1 && keep.length > 0 && keep.length < dims.length ? negativity(out, dims, keep) : null, concurrence: out.n === 4 ? concurrence(out) : null, fidelity: fidelity(rho, out) });
  }
  return rows;
}
