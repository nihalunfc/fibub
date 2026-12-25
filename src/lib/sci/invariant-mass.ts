// Invariant masses from four-vectors, cuts, histograms and binned Poisson maximum-likelihood fits of a signal peak
// (Gaussian, Breit-Wigner, Voigt, Crystal Ball, double-sided Crystal Ball) on a polynomial or exponential background,
// with Hesse errors, pulls, signal yields and local significances. Plain TypeScript with no DOM.
// Checked against numpy and scipy in tests/research2/invariant-mass.mjs.

// ---------- random numbers ----------
export function rng(seed: number) {
  let a = seed >>> 0 || 1;
  const u = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  let spare: number | null = null;
  const normal = () => { if (spare !== null) { const s = spare; spare = null; return s; } let x = 0, y = 0, r = 0; do { x = 2 * u() - 1; y = 2 * u() - 1; r = x * x + y * y; } while (r >= 1 || r === 0); const f = Math.sqrt((-2 * Math.log(r)) / r); spare = y * f; return x * f; };
  const poisson = (mu: number) => { if (mu <= 0) return 0; if (mu > 60) return Math.max(0, Math.round(mu + Math.sqrt(mu) * normal())); const L = Math.exp(-mu); let k = 0, p = 1; do { k++; p *= u(); } while (p > L); return k - 1; };
  return { u, normal, poisson };
}

// ---------- special functions ----------
export function erf(x: number): number {
  const ax = Math.abs(x);
  if (ax < 2.5) { let sum = 0, term = ax; for (let n = 0; n < 80; n++) { sum += term / (2 * n + 1); term *= (-ax * ax) / (n + 1); if (Math.abs(term) < 1e-18) break; } const r = (2 / Math.sqrt(Math.PI)) * sum; return x < 0 ? -r : r; }
  const r = 1 - erfcPos(ax); return x < 0 ? -r : r;
}
function erfcPos(x: number): number { let t = x; for (let k = 70; k >= 1; k--) t = x + k / 2 / t; return Math.exp(-x * x) / (Math.sqrt(Math.PI) * t); }
export function erfc(x: number): number { if (x >= 2.5) return erfcPos(x); if (x <= -2.5) return 2 - erfcPos(-x); return 1 - erf(x); }
/** One-sided p-value of a significance of z standard deviations. */
export const pValue = (z: number) => 0.5 * erfc(z / Math.SQRT2);

// Faddeeva function w(z) by Weideman's rational approximation (SIAM J. Numer. Anal. 31, 1994), N = 32 terms.
const WN = 32;
const WCOEF = (() => {
  const M = 2 * WN, L = Math.sqrt(WN / Math.SQRT2), f = new Float64Array(2 * M);
  for (let k = -M + 1; k <= M - 1; k++) { const th = (k * Math.PI) / M, t = L * Math.tan(th / 2); f[k + M] = Math.exp(-t * t) * (L * L + t * t); }
  const a: number[] = [];
  for (let k = 1; k <= WN; k++) { let s = 0; for (let n = 0; n < 2 * M; n++) s += f[(n + M) % (2 * M)] * Math.cos((2 * Math.PI * k * n) / (2 * M)); a.push(s / (2 * M)); }
  return { a, L };
})();
export function faddeeva(x: number, y: number): [number, number] {
  // w(z) for y >= 0 ; for y < 0 use w(z) = 2 exp(-z^2) - w(-z)
  if (y < 0) { const [r, i] = faddeeva(-x, -y); const e = Math.exp(y * y - x * x), c = Math.cos(-2 * x * y), s = Math.sin(-2 * x * y); return [2 * e * c - r, 2 * e * s - i]; }
  const { a, L } = WCOEF;
  // Z = (L + i z)/(L - i z), z = x + i y
  const nr = L - y, ni = x, dr = L + y, di = -x, dd = dr * dr + di * di;
  const Zr = (nr * dr + ni * di) / dd, Zi = (ni * dr - nr * di) / dd;
  let pr = 0, pi = 0; // Horner on a[WN-1] .. a[0]
  for (let k = WN - 1; k >= 0; k--) { const tr = pr * Zr - pi * Zi + a[k], ti = pr * Zi + pi * Zr; pr = tr; pi = ti; }
  // w = 2 p / (L - i z)^2 + (1/sqrt(pi)) / (L - i z)
  const br = L + y, bi = -x, b2 = br * br + bi * bi; // L - i z = (L + y) - i x
  const sqr = br * br - bi * bi, sqi = 2 * br * bi, s2 = sqr * sqr + sqi * sqi;
  const w1r = (2 * (pr * sqr + pi * sqi)) / s2, w1i = (2 * (pi * sqr - pr * sqi)) / s2;
  return [w1r + br / (Math.sqrt(Math.PI) * b2), w1i - bi / (Math.sqrt(Math.PI) * b2)];
}

// ---------- four-vectors ----------
export type P4 = [number, number, number, number]; // E, px, py, pz
export function fromPtEtaPhiM(pt: number, eta: number, phi: number, m: number): P4 {
  const px = pt * Math.cos(phi), py = pt * Math.sin(phi), pz = pt * Math.sinh(eta);
  return [Math.sqrt(px * px + py * py + pz * pz + m * m), px, py, pz];
}
export function massOf(v: P4[]): number {
  let E = 0, x = 0, y = 0, z = 0; for (const p of v) { E += p[0]; x += p[1]; y += p[2]; z += p[3]; }
  const m2 = E * E - x * x - y * y - z * z;
  if (m2 >= 0) return Math.sqrt(m2);
  return m2 > -1e-9 * E * E ? 0 : NaN;
}
export const pairMass = (a: P4, b: P4) => massOf([a, b]);

// ---------- reading a table of events ----------
export type Table = { headers: string[]; cols: Float64Array[]; n: number };
export function parseEvents(text: string): Table {
  const lines = text.replace(/\r\n?/g, '\n').split('\n').filter((l) => l.trim() && !l.trim().startsWith('#'));
  if (!lines.length) return { headers: [], cols: [], n: 0 };
  const sep = lines[0].includes('\t') ? '\t' : lines[0].includes(';') ? ';' : lines[0].includes(',') ? ',' : null;
  const split = (l: string) => (sep ? l.split(sep) : l.trim().split(/\s+/)).map((c) => c.trim().replace(/^"(.*)"$/, '$1'));
  const first = split(lines[0]);
  const isHead = first.some((c) => c !== '' && !Number.isFinite(Number(c.replace(',', '.'))));
  const headers = isHead ? first.map((c, i) => c || `col${i + 1}`) : first.map((_, i) => `col${i + 1}`);
  const body = isHead ? lines.length - 1 : lines.length, w = headers.length;
  const cols = headers.map(() => new Float64Array(body));
  for (let r = 0; r < body; r++) { const cells = split(lines[r + (isHead ? 1 : 0)]); for (let c = 0; c < w; c++) { const s = cells[c]; cols[c][r] = s === undefined || s === '' ? NaN : Number(s); } }
  return { headers, cols, n: body };
}

export type Role = 'ignore' | 'E' | 'px' | 'py' | 'pz' | 'pt' | 'eta' | 'phi' | 'm' | 'Q' | 'iso' | 'M';
export const ROLES: Role[] = ['ignore', 'E', 'px', 'py', 'pz', 'pt', 'eta', 'phi', 'm', 'Q', 'iso', 'M'];
export type ColMap = { role: Role; idx: number }[]; // one entry per column; idx = particle number 1..4 (0 for M)
export function autoMap(headers: string[]): ColMap {
  return headers.map((h) => {
    const t = h.trim();
    if (/^(M|mass|minv|m_?inv|invariant_?mass|m_?ll|mll|m_?mumu)$/i.test(t) && !/^m$/.test(t)) return { role: 'M' as Role, idx: 0 };
    const m = /^(?:[A-Za-z]+[_ ])?(E|px|py|pz|pt|eta|phi|m|mass|Q|charge|q|iso|isolation|reliso)[_ ]?(\d)$/i.exec(t);
    if (!m) return { role: 'ignore' as Role, idx: 1 };
    const k = m[1].toLowerCase(), idx = Number(m[2]);
    const role: Role = k === 'e' ? 'E' : k === 'm' || k === 'mass' ? 'm' : k === 'q' || k === 'charge' ? 'Q' : k === 'iso' || k === 'isolation' || k === 'reliso' ? 'iso' : (k as Role);
    return { role, idx };
  });
}
/** Particle numbers for which the table has a usable four-vector. */
export function particlesIn(map: ColMap): number[] {
  const has = (idx: number, r: Role) => map.some((c) => c.role === r && c.idx === idx);
  const out: number[] = [];
  for (let k = 1; k <= 4; k++) if ((has(k, 'E') && has(k, 'px') && has(k, 'py') && has(k, 'pz')) || (has(k, 'pt') && has(k, 'eta') && has(k, 'phi'))) out.push(k);
  return out;
}

export type Cuts = { ptMin: number; etaMax: number; charge: 'any' | 'os' | 'ss'; isoMax: number; extra: { col: number; lo: number; hi: number }[] };
export type Selection = { particles: number[]; assumedMass: number };
export type Events = { mass: Float64Array; pass: Uint8Array; flow: { label: string; n: number }[] };

/** Masses of the chosen particles' sum for every row, and which rows pass the cuts (with a cut flow). */
export function selectEvents(t: Table, map: ColMap, sel: Selection, cuts: Cuts, range: [number, number]): Events {
  const col = (idx: number, r: Role) => { const i = map.findIndex((c) => c.role === r && c.idx === idx); return i < 0 ? null : t.cols[i]; };
  const n = t.n, mass = new Float64Array(n).fill(NaN), pass = new Uint8Array(n);
  const Mc = map.findIndex((c) => c.role === 'M');
  const parts = sel.particles.map((k) => ({ k, E: col(k, 'E'), px: col(k, 'px'), py: col(k, 'py'), pz: col(k, 'pz'), pt: col(k, 'pt'), eta: col(k, 'eta'), phi: col(k, 'phi'), m: col(k, 'm'), Q: col(k, 'Q'), iso: col(k, 'iso') }));
  const useM = sel.particles.length === 0 && Mc >= 0;
  const flow: { label: string; n: number }[] = [{ label: 'All events', n }];
  const vecs: P4[] = parts.map(() => [0, 0, 0, 0]);
  const ptOf = (p: (typeof parts)[0], r: number) => (p.pt ? p.pt[r] : p.px && p.py ? Math.hypot(p.px[r], p.py[r]) : NaN);
  const etaOf = (p: (typeof parts)[0], r: number) => { if (p.eta) return p.eta[r]; if (p.px && p.py && p.pz) { const pt = Math.hypot(p.px[r], p.py[r]); return Math.asinh(p.pz[r] / pt); } return NaN; };
  let nValid = 0, nPt = 0, nEta = 0, nQ = 0, nIso = 0, nEx = 0, nRange = 0;
  for (let r = 0; r < n; r++) {
    let m: number;
    if (useM) m = t.cols[Mc][r];
    else {
      for (let j = 0; j < parts.length; j++) {
        const p = parts[j];
        if (p.E && p.px && p.py && p.pz) vecs[j] = [p.E[r], p.px[r], p.py[r], p.pz[r]];
        else if (p.pt && p.eta && p.phi) vecs[j] = fromPtEtaPhiM(p.pt[r], p.eta[r], p.phi[r], p.m ? p.m[r] : sel.assumedMass);
        else vecs[j] = [NaN, NaN, NaN, NaN];
      }
      m = massOf(vecs);
    }
    mass[r] = m;
    if (!Number.isFinite(m)) continue;
    nValid++;
    let ok = true;
    if (cuts.ptMin > 0 && parts.length) for (const p of parts) { const v = ptOf(p, r); if (!(v >= cuts.ptMin)) ok = false; }
    if (!ok) continue; nPt++;
    if (cuts.etaMax > 0 && parts.length) for (const p of parts) { const v = etaOf(p, r); if (!(Math.abs(v) <= cuts.etaMax)) ok = false; }
    if (!ok) continue; nEta++;
    if (cuts.charge !== 'any' && parts.length) {
      let s = 0, bad = false; for (const p of parts) { if (!p.Q) { bad = true; break; } s += Math.sign(p.Q[r]); }
      if (!bad) ok = cuts.charge === 'os' ? s === 0 : Math.abs(s) === parts.length;
    }
    if (!ok) continue; nQ++;
    if (cuts.isoMax > 0 && parts.length) for (const p of parts) if (p.iso && !(p.iso[r] <= cuts.isoMax)) ok = false;
    if (!ok) continue; nIso++;
    for (const e of cuts.extra) { if (e.col < 0) continue; const v = t.cols[e.col][r]; if (!(v >= e.lo && v <= e.hi)) ok = false; }
    if (!ok) continue; nEx++;
    if (m >= range[0] && m < range[1]) { nRange++; pass[r] = 1; }
  }
  flow.push({ label: 'Mass could be computed', n: nValid }, { label: 'pt cut', n: nPt }, { label: 'eta cut', n: nEta }, { label: 'Charge requirement', n: nQ }, { label: 'Isolation cut', n: nIso }, { label: 'Extra column cuts', n: nEx }, { label: 'Inside the histogram range', n: nRange });
  return { mass, pass, flow };
}

export function histogram(values: ArrayLike<number>, pass: Uint8Array | null, lo: number, hi: number, nb: number, logBins = false): { edges: number[]; counts: number[] } {
  const edges: number[] = [];
  for (let i = 0; i <= nb; i++) edges.push(logBins ? lo * Math.pow(hi / lo, i / nb) : lo + ((hi - lo) * i) / nb);
  const counts = new Array(nb).fill(0);
  for (let r = 0; r < values.length; r++) {
    if (pass && !pass[r]) continue; const v = values[r];
    if (!(v >= lo && v < hi)) continue;
    let b = logBins ? Math.floor((Math.log(v / lo) / Math.log(hi / lo)) * nb) : Math.floor(((v - lo) / (hi - lo)) * nb);
    if (b >= nb) b = nb - 1; if (b < 0) b = 0; counts[b]++;
  }
  return { edges, counts };
}

// ---------- signal shapes ----------
export type SigKind = 'gauss' | 'bw' | 'voigt' | 'cb' | 'dscb';
export const SIG_NAMES: Record<SigKind, string> = { gauss: 'Gaussian', bw: 'Breit-Wigner', voigt: 'Voigt (Breit-Wigner x Gaussian)', cb: 'Crystal Ball', dscb: 'Double-sided Crystal Ball' };
export const SQ2PI = Math.sqrt(2 * Math.PI);

export const gaussPdf = (x: number, mu: number, s: number) => Math.exp(-0.5 * ((x - mu) / s) ** 2) / (s * SQ2PI);
export const gaussCdf = (x: number, mu: number, s: number) => 0.5 * erfc(-(x - mu) / (s * Math.SQRT2));
export const bwPdf = (x: number, m: number, g: number) => (g / (2 * Math.PI)) / ((x - m) ** 2 + (g * g) / 4);
export const bwCdf = (x: number, m: number, g: number) => 0.5 + Math.atan((2 * (x - m)) / g) / Math.PI;
/** Voigt profile: Gaussian sigma s, Lorentzian full width gamma (FWHM). */
export function voigtPdf(x: number, m: number, s: number, g: number) { const [re] = faddeeva((x - m) / (s * Math.SQRT2), g / (2 * s * Math.SQRT2)); return re / (s * SQ2PI); }

/** Double-sided Crystal Ball in t = (x - mu)/sigma, normalised to 1 over t. nR/aR = 0 means "pure Gaussian on that side" is not allowed; use large n. */
function dscbParts(aL: number, nL: number, aR: number, nR: number) {
  const AL = Math.pow(nL / aL, nL) * Math.exp(-aL * aL / 2), BL = nL / aL - aL;
  const AR = Math.pow(nR / aR, nR) * Math.exp(-aR * aR / 2), BR = nR / aR - aR;
  const core = Math.sqrt(Math.PI / 2) * (erf(aL / Math.SQRT2) + erf(aR / Math.SQRT2));
  const tailL = (AL * Math.pow(nL / aL, 1 - nL)) / (nL - 1), tailR = (AR * Math.pow(nR / aR, 1 - nR)) / (nR - 1);
  return { AL, BL, AR, BR, core, tailL, tailR, norm: core + tailL + tailR };
}
export function dscbPdf(x: number, mu: number, s: number, aL: number, nL: number, aR: number, nR: number): number {
  const p = dscbParts(aL, nL, aR, nR), t = (x - mu) / s; let v: number;
  if (t < -aL) v = p.AL * Math.pow(p.BL - t, -nL); else if (t > aR) v = p.AR * Math.pow(p.BR + t, -nR); else v = Math.exp(-t * t / 2);
  return v / (p.norm * s);
}
export function dscbCdf(x: number, mu: number, s: number, aL: number, nL: number, aR: number, nR: number): number {
  const p = dscbParts(aL, nL, aR, nR), t = (x - mu) / s;
  const Fcore = (u: number) => Math.sqrt(Math.PI / 2) * (erf(u / Math.SQRT2) + erf(aL / Math.SQRT2));
  let F: number;
  if (t < -aL) F = (p.AL * Math.pow(p.BL - t, 1 - nL)) / (nL - 1);
  else if (t <= aR) F = p.tailL + Fcore(t);
  else F = p.tailL + p.core + (p.tailR - (p.AR * Math.pow(p.BR + t, 1 - nR)) / (nR - 1));
  return F / p.norm;
}
/** One-sided Crystal Ball (tail on the low side): the right side is the Gaussian. */
export const cbPdf = (x: number, mu: number, s: number, a: number, n: number) => dscbPdf(x, mu, s, a, n, 40, 2);
export const cbCdf = (x: number, mu: number, s: number, a: number, n: number) => dscbCdf(x, mu, s, a, n, 40, 2);

// ---------- the fit model ----------
export type BgKind = 'poly' | 'exp';
export type Spec = {
  kind: SigKind; nPeaks: number; bg: BgKind; bgOrder: number; tieWidths: boolean;
  /** edges of the bins in the fit (equal widths) and their counts */
  edges: number[]; counts: number[];
};
export type Param = { id: string; label: string; value: number; fixed: boolean; lo: number; hi: number; kind: 'mean' | 'width' | 'yield' | 'shape' | 'bg' };
const bgNames = ['c1', 'c2', 'c3', 'c4', 'c5'];

/** Parameter list in canonical order for a spec, with the given starting values (missing ones get defaults). */
export function makeParams(spec: Spec, start: Partial<Record<string, number>> & { fixed?: Record<string, boolean> } = {}): Param[] {
  const { edges, counts } = spec, lo = edges[0], hi = edges[edges.length - 1], span = hi - lo;
  const P: Param[] = [];
  const add = (id: string, label: string, def: number, plo: number, phi: number, kind: Param['kind'], fixedDef = false) => P.push({ id, label, value: start[id] ?? def, fixed: start.fixed?.[id] ?? fixedDef, lo: plo, hi: phi, kind });
  const total = counts.reduce((a, b) => a + b, 0);
  for (let k = 1; k <= spec.nPeaks; k++) {
    add(`mean${k}`, spec.nPeaks > 1 ? `Peak ${k} mass` : 'Mass', lo + (span * k) / (spec.nPeaks + 1), lo, hi, 'mean');
    if (spec.kind !== 'bw' && (k === 1 || !spec.tieWidths)) add(`sigma${k}`, spec.nPeaks > 1 && !spec.tieWidths ? `Peak ${k} sigma` : 'Resolution sigma', span / 30, span * 1e-4, span, 'width');
    add(`N${k}`, spec.nPeaks > 1 ? `Peak ${k} yield` : 'Signal yield', total * 0.1 / spec.nPeaks, 0, 1e12, 'yield');
  }
  if (spec.kind === 'bw' || spec.kind === 'voigt') add('gamma', 'Natural width Gamma', span / 40, span * 1e-5, span, 'shape');
  if (spec.kind === 'cb') { add('alpha', 'Tail start alpha', 1.5, 0.05, 10, 'shape'); add('n', 'Tail power n', 3, 1.05, 100, 'shape'); }
  if (spec.kind === 'dscb') { add('alphaL', 'Low tail alpha', 1.5, 0.05, 10, 'shape'); add('nL', 'Low tail n', 3, 1.05, 100, 'shape'); add('alphaR', 'High tail alpha', 1.5, 0.05, 10, 'shape'); add('nR', 'High tail n', 3, 1.05, 100, 'shape'); }
  add('B', 'Background count', total * 0.9, 0, 1e12, 'bg');
  if (spec.bg === 'exp') add('lam', 'Background slope', 1, -60, 60, 'bg');
  else for (let d = 1; d <= spec.bgOrder; d++) add(bgNames[d - 1], `Background c${d}`, 0, -50, 50, 'bg');
  return P;
}

const GL3 = [[-Math.sqrt(0.6), 5 / 9], [0, 8 / 9], [Math.sqrt(0.6), 5 / 9]];
const GL8X = [-0.9602898564975363, -0.7966664774136267, -0.5255324099163290, -0.1834346424956498, 0.1834346424956498, 0.5255324099163290, 0.7966664774136267, 0.9602898564975363];
const GL8W = [0.1012285362903763, 0.2223810344533745, 0.3137066458778873, 0.3626837833783620, 0.3626837833783620, 0.3137066458778873, 0.2223810344533745, 0.1012285362903763];

function bgShape(spec: Spec, v: Record<string, number>, u: number): number { // u in [0,1] across the fit range
  if (spec.bg === 'exp') return Math.exp(-v.lam * u);
  const x = 2 * u - 1; let t0 = 1, t1 = x, s = 1;
  for (let d = 1; d <= spec.bgOrder; d++) { const T = d === 1 ? t1 : 2 * x * t1 - t0; if (d > 1) { t0 = t1; t1 = T; } s += v[bgNames[d - 1]] * T; }
  return s;
}

/** Expected counts per bin for parameter values (and each component separately if `parts`). Negative background gives NaN. */
export function expected(spec: Spec, values: Record<string, number>, parts?: { sig: number[][]; bg: number[] }): number[] {
  const { edges } = spec, nb = edges.length - 1, lo = edges[0], hi = edges[nb], span = hi - lo, v = values;
  const mu = new Array(nb).fill(0);
  const bgv = new Array(nb).fill(0);
  // background: shape integrated per bin, normalised over the fit range
  let norm = 0, bad = false;
  for (let i = 0; i < nb; i++) {
    const a = edges[i], b = edges[i + 1];
    let integ = 0;
    if (spec.bg === 'exp') { const ua = (a - lo) / span, ub = (b - lo) / span; integ = Math.abs(v.lam) < 1e-9 ? ub - ua : (Math.exp(-v.lam * ua) - Math.exp(-v.lam * ub)) / v.lam; }
    else for (const [g, w] of GL3) { const u = ((a + b) / 2 + (g * (b - a)) / 2 - lo) / span; const s = bgShape(spec, v, u); if (s < 0) bad = true; integ += (w * (b - a) * s) / (2 * span); }
    bgv[i] = integ; norm += integ;
  }
  if (bad || !(norm > 0)) return mu.fill(NaN);
  for (let i = 0; i < nb; i++) { bgv[i] = (v.B * bgv[i]) / norm; mu[i] = bgv[i]; }
  if (parts) parts.bg = bgv.slice();
  for (let k = 1; k <= spec.nPeaks; k++) {
    const m = v[`mean${k}`], s = spec.kind === 'bw' ? 0 : spec.tieWidths && k > 1 ? v.sigma1 * (m / v.mean1) : v[`sigma${k}`], N = v[`N${k}`];
    const comp: number[] = [];
    for (let i = 0; i < nb; i++) {
      const a = edges[i], b = edges[i + 1]; let p: number;
      switch (spec.kind) {
        case 'gauss': p = gaussCdf(b, m, s) - gaussCdf(a, m, s); break;
        case 'bw': p = bwCdf(b, m, v.gamma) - bwCdf(a, m, v.gamma); break;
        case 'cb': p = cbCdf(b, m, s, v.alpha, v.n) - cbCdf(a, m, s, v.alpha, v.n); break;
        case 'dscb': p = dscbCdf(b, m, s, v.alphaL, v.nL, v.alphaR, v.nR) - dscbCdf(a, m, s, v.alphaL, v.nL, v.alphaR, v.nR); break;
        default: {
          const sc = Math.min(s, v.gamma) * 1.2, ns = Math.min(12, Math.max(1, Math.ceil((b - a) / sc)));
          p = 0; const h = (b - a) / ns;
          for (let j = 0; j < ns; j++) { const c = a + (j + 0.5) * h; for (let q = 0; q < 8; q++) p += GL8W[q] * (h / 2) * voigtPdf(c + GL8X[q] * h / 2, m, s, v.gamma); }
        }
      }
      comp.push(N * p); mu[i] += N * p;
    }
    if (parts) parts.sig.push(comp);
  }
  return mu;
}

export const sigPdfAt = (spec: Spec, v: Record<string, number>, k: number, x: number) => {
  const m = v[`mean${k}`], s = spec.kind === 'bw' ? 0 : spec.tieWidths && k > 1 ? v.sigma1 * (m / v.mean1) : v[`sigma${k}`];
  switch (spec.kind) { case 'gauss': return gaussPdf(x, m, s); case 'bw': return bwPdf(x, m, v.gamma); case 'voigt': return voigtPdf(x, m, s, v.gamma); case 'cb': return cbPdf(x, m, s, v.alpha, v.n); default: return dscbPdf(x, m, s, v.alphaL, v.nL, v.alphaR, v.nR); }
};

/** Poisson negative log-likelihood sum(mu - n ln mu) (the constant sum(ln n!) is left out). */
export function nll(counts: number[], mu: number[]): number {
  let f = 0;
  for (let i = 0; i < counts.length; i++) { const m = mu[i]; if (!(m >= 0)) return 1e30; if (m === 0) { if (counts[i] > 0) return 1e30; continue; } f += m - counts[i] * Math.log(m); }
  return f;
}
/** Baker-Cousins likelihood chi-squared: 2 sum(mu - n + n ln(n/mu)). */
export function deviance(counts: number[], mu: number[]): number {
  let d = 0; for (let i = 0; i < counts.length; i++) { const n = counts[i], m = Math.max(mu[i], 1e-300); d += m - n + (n > 0 ? n * Math.log(n / m) : 0); } return 2 * d;
}

// ---------- minimiser: Levenberg-Marquardt on the Poisson likelihood, then a Hesse step ----------
function solve(A: number[][], b: number[]): number[] | null {
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-300) return null; [M[c], M[p]] = [M[p], M[c]];
    for (let r = c + 1; r < n; r++) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
  }
  const x = new Array(n).fill(0);
  for (let r = n - 1; r >= 0; r--) { let s = M[r][n]; for (let k = r + 1; k < n; k++) s -= M[r][k] * x[k]; x[r] = s / M[r][r]; }
  return x;
}
export function invert(A: number[][]): number[][] | null {
  const n = A.length, cols: number[][] = [];
  for (let j = 0; j < n; j++) { const e = new Array(n).fill(0); e[j] = 1; const x = solve(A, e); if (!x) return null; cols.push(x); }
  return A.map((_, i) => cols.map((c) => c[i]));
}

export type FitResult = {
  params: Param[]; values: Record<string, number>; errors: Record<string, number>; nll: number; converged: boolean; iterations: number;
  covOK: boolean; cov: number[][]; freeIds: string[]; mu: number[]; chi2: number; pearson: number; ndf: number; warnings: string[];
};

export function fit(spec: Spec, startParams: Param[], opt: { maxIter?: number } = {}): FitResult {
  const params = startParams.map((p) => ({ ...p })), free = params.map((p, i) => i).filter((i) => !params[i].fixed);
  const counts = spec.counts, nb = counts.length, warnings: string[] = [];
  const toVals = (th: number[]) => { const o: Record<string, number> = {}; params.forEach((p, i) => (o[p.id] = th[i])); return o; };
  const th = params.map((p) => Math.min(p.hi, Math.max(p.lo, p.value)));
  const f = (t: number[]) => nll(counts, expected(spec, toVals(t)));
  let cur = f(th), lam = 1e-3, converged = false, iter = 0;
  const scale = (i: number) => Math.max(Math.abs(th[i]), (spec.edges[spec.edges.length - 1] - spec.edges[0]) * 1e-3, 1e-6);
  const jac = (t: number[]) => {
    const mu0 = expected(spec, toVals(t)); const J: number[][] = [];
    for (const i of free) { const h = 1e-5 * (params[i].kind === 'yield' || params[i].kind === 'bg' ? Math.max(Math.abs(t[i]), 1) : scale(i)); const a = t.slice(), b = t.slice(); a[i] = Math.min(params[i].hi, t[i] + h); b[i] = Math.max(params[i].lo, t[i] - h); const ma = expected(spec, toVals(a)), mb = expected(spec, toVals(b)); J.push(ma.map((v, k) => (v - mb[k]) / (a[i] - b[i] || 1e-300))); }
    return { mu: mu0, J };
  };
  if (!free.length) converged = true;
  for (iter = 0; iter < (opt.maxIter ?? 300) && free.length; iter++) {
    const { mu, J } = jac(th);
    if (mu.some((m) => !Number.isFinite(m))) { warnings.push('The background shape goes negative at the starting values; try a lower order or a plain exponential.'); break; }
    const nf = free.length, g = new Array(nf).fill(0), A = Array.from({ length: nf }, () => new Array(nf).fill(0));
    for (let i = 0; i < nb; i++) { const m = Math.max(mu[i], 1e-12), r = 1 - counts[i] / m, w = counts[i] / (m * m); for (let a = 0; a < nf; a++) { g[a] += r * J[a][i]; for (let b = a; b < nf; b++) A[a][b] += w * J[a][i] * J[b][i]; } }
    for (let a = 0; a < nf; a++) for (let b = 0; b < a; b++) A[a][b] = A[b][a];
    let improved = false;
    for (let tries = 0; tries < 30; tries++) {
      const M = A.map((r, a) => r.map((v, b) => (a === b ? v * (1 + lam) + 1e-12 * (1 + Math.abs(v)) : v)));
      const d = solve(M, g.map((v) => -v));
      if (d) {
        const nt = th.slice(); free.forEach((i, a) => { nt[i] = Math.min(params[i].hi, Math.max(params[i].lo, th[i] + d[a])); });
        const fn = f(nt);
        if (fn < cur) { const dec = cur - fn; free.forEach((i) => (th[i] = nt[i])); cur = fn; lam = Math.max(lam / 5, 1e-9); improved = true; if (dec < 1e-9 * (1 + Math.abs(cur)) && tries === 0) converged = true; break; }
      }
      lam = Math.min(lam * 5, 1e9);
    }
    if (!improved) { converged = true; break; }
    if (converged) break;
  }
  if (!converged && free.length) warnings.push('The fit stopped before it settled; try better starting values or a narrower range.');
  params.forEach((p, i) => (p.value = th[i]));
  // Hesse: finite-difference second derivatives of the likelihood
  const nf = free.length, errors: Record<string, number> = {}, cov: number[][] = [];
  let covOK = false;
  if (nf) {
    const { mu, J } = jac(th); const A = Array.from({ length: nf }, () => new Array(nf).fill(0));
    for (let i = 0; i < nb; i++) { const m = Math.max(mu[i], 1e-12), w = counts[i] / (m * m); for (let a = 0; a < nf; a++) for (let b = 0; b < nf; b++) A[a][b] += w * J[a][i] * J[b][i]; }
    const inv0 = invert(A); const h = free.map((i, a) => { const e = inv0 && inv0[a][a] > 0 ? Math.sqrt(inv0[a][a]) : 0; return Math.max(e * 0.1, 1e-6 * Math.max(Math.abs(th[i]), 1e-3)); });
    const H = Array.from({ length: nf }, () => new Array(nf).fill(0));
    const fa = (da: [number, number][]) => { const t = th.slice(); for (const [a, s] of da) t[free[a]] += s; return f(t); };
    for (let a = 0; a < nf; a++) {
      H[a][a] = (fa([[a, h[a]]]) - 2 * cur + fa([[a, -h[a]]])) / (h[a] * h[a]);
      for (let b = a + 1; b < nf; b++) { const v = (fa([[a, h[a]], [b, h[b]]]) - fa([[a, h[a]], [b, -h[b]]]) - fa([[a, -h[a]], [b, h[b]]]) + fa([[a, -h[a]], [b, -h[b]]])) / (4 * h[a] * h[b]); H[a][b] = H[b][a] = v; }
    }
    let C = invert(H);
    covOK = !!C && C.every((r, a) => r[a] > 0 && Number.isFinite(r[a]));
    if (!covOK) { warnings.push('The Hesse matrix is not positive, so the errors come from the Gauss-Newton approximation; treat them with care.'); C = inv0; }
    if (C) { for (let a = 0; a < nf; a++) { cov.push(C[a].slice()); errors[params[free[a]].id] = C[a][a] > 0 ? Math.sqrt(C[a][a]) : NaN; } }
    free.forEach((i) => { if (th[i] <= params[i].lo * (1 + 1e-9) + 1e-12 || th[i] >= params[i].hi * (1 - 1e-9)) { if (!(params[i].lo === 0 && params[i].kind === 'yield' && th[i] > 0)) warnings.push(`${params[i].label} sits at its limit.`); } });
  }
  const mu = expected(spec, toVals(th));
  const ndf = nb - nf, pearson = counts.reduce((s, n, i) => s + (mu[i] > 0 ? (n - mu[i]) ** 2 / mu[i] : 0), 0);
  return { params, values: toVals(th), errors, nll: cur, converged, iterations: iter, covOK, cov, freeIds: free.map((i) => params[i].id), mu, chi2: deviance(counts, mu), pearson, ndf, warnings };
}

/** Local significance of each peak from the likelihood ratio: refit with that yield fixed at zero. */
export function significance(spec: Spec, best: FitResult, k: number): { z: number; dnll: number; p: number } {
  const ps = best.params.map((p) => ({ ...p }));
  for (const p of ps) { if (p.id === `N${k}`) { p.value = 0; p.fixed = true; } if (p.id === `mean${k}` || p.id === `sigma${k}`) p.fixed = true; if (p.id === 'gamma' && spec.nPeaks === 1) p.fixed = true; }
  // shape parameters that only affect the peak are irrelevant when its yield is zero; fix them too
  for (const p of ps) if (p.kind === 'shape' && spec.nPeaks === 1) p.fixed = true;
  const b = fit(spec, ps);
  const d = Math.max(0, b.nll - best.nll), z = Math.sqrt(2 * d) * (best.values[`N${k}`] >= 0 ? 1 : -1);
  return { z, dnll: d, p: pValue(z) };
}

/** Width of the fitted peak: FWHM and the effective sigma (half the 16%-84% interval) from the shape's own distribution function. */
export function peakWidths(spec: Spec, v: Record<string, number>, k: number): { fwhm: number; sigmaEff: number } {
  const m = v[`mean${k}`], s = spec.kind === 'bw' ? 0 : spec.tieWidths && k > 1 ? v.sigma1 * (m / v.mean1) : v[`sigma${k}`];
  const scale = Math.max(s, spec.kind === 'bw' ? v.gamma : 0, spec.kind === 'voigt' ? v.gamma : 0) * 10 + 1e-12;
  const pdf = (x: number) => sigPdfAt(spec, v, k, x);
  const ymax = pdf(m), half = ymax / 2;
  const find = (dir: number) => { let a = 0, b = scale * 5; if (pdf(m + dir * b) > half) return b; for (let i = 0; i < 80; i++) { const c = (a + b) / 2; if (pdf(m + dir * c) > half) a = c; else b = c; } return (a + b) / 2; };
  const fwhm = find(1) + find(-1);
  // quantiles by integrating the pdf numerically on a fine grid over +-40 scale
  const n = 6000, lo = m - scale * 40, hi = m + scale * 40, dx = (hi - lo) / n;
  let cum = 0, q16 = NaN, q84 = NaN, tot = 0; const cdf: number[] = [];
  for (let i = 0; i <= n; i++) { tot += pdf(lo + i * dx) * dx; cdf.push(tot); }
  for (let i = 0; i <= n; i++) { const c = cdf[i] / tot; if (Number.isNaN(q16) && c >= 0.158655) q16 = lo + i * dx; if (Number.isNaN(q84) && c >= 0.841345) { q84 = lo + i * dx; break; } }
  void cum;
  return { fwhm, sigmaEff: (q84 - q16) / 2 };
}

// ---------- the built-in example: a seeded set of dimuon events ----------
export const PDG = { jpsi: 3.0969, psi2s: 3.6861, ups1: 9.4603, ups2: 10.0233, ups3: 10.3552, z: 91.1876, muon: 0.1056584 };
type Comp = { name: string; mass: number; width: number; n: number };
const COMPONENTS: Comp[] = [
  { name: 'J/psi', mass: PDG.jpsi, width: 9.3e-5, n: 16000 }, { name: 'psi(2S)', mass: PDG.psi2s, width: 2.94e-4, n: 1100 },
  { name: 'Y(1S)', mass: PDG.ups1, width: 5.4e-5, n: 6000 }, { name: 'Y(2S)', mass: PDG.ups2, width: 3.2e-5, n: 1800 }, { name: 'Y(3S)', mass: PDG.ups3, width: 2.0e-5, n: 1000 },
  { name: 'Z', mass: PDG.z, width: 2.4952, n: 9000 },
];
export const EXAMPLE_COLUMNS = ['E1', 'px1', 'py1', 'pz1', 'pt1', 'eta1', 'phi1', 'Q1', 'iso1', 'E2', 'px2', 'py2', 'pz2', 'pt2', 'eta2', 'phi2', 'Q2', 'iso2', 'M'];

/** Seeded dimuon events with J/psi, psi(2S), Upsilon(1S,2S,3S) and Z peaks over a falling continuum (about 60000 events). Columns as EXAMPLE_COLUMNS. */
export function exampleEvents(seed = 20261207, scale = 1): Table {
  const R = rng(seed), cols = EXAMPLE_COLUMNS.map(() => [] as number[]);
  const mm = PDG.muon;
  const push = (M0: number, kind: 'peak' | 'cont', ss: boolean) => {
    for (let tries = 0; tries < 400; tries++) {
      const ptP = -(2 + 0.12 * M0) * Math.log(1 - R.u() + 1e-12), y = R.normal() * 1.6, phi0 = 2 * Math.PI * R.u();
      const cosT = 2 * R.u() - 1, sinT = Math.sqrt(1 - cosT * cosT), ph = 2 * Math.PI * R.u();
      const ps = Math.sqrt(Math.max(0, M0 * M0 / 4 - mm * mm)), Es = M0 / 2;
      const mT = Math.hypot(M0, ptP), E = mT * Math.cosh(y), pz = mT * Math.sinh(y), bx = (ptP * Math.cos(phi0)) / E, by = (ptP * Math.sin(phi0)) / E, bz = pz / E;
      const g = E / M0, b2 = bx * bx + by * by + bz * bz;
      const boost = (e: number, px: number, py: number, pz2: number): P4 => { const bp = bx * px + by * py + bz * pz2, g2 = b2 > 0 ? (g - 1) / b2 : 0; return [g * (e + bp), px + g2 * bp * bx + g * bx * e, py + g2 * bp * by + g * by * e, pz2 + g2 * bp * bz + g * bz * e]; };
      const mu: P4[] = [boost(Es, ps * sinT * Math.cos(ph), ps * sinT * Math.sin(ph), ps * cosT), boost(Es, -ps * sinT * Math.cos(ph), -ps * sinT * Math.sin(ph), -ps * cosT)];
      // detector: resolution 1.3 % in pt plus an occasional radiative loss
      const sm = mu.map((v) => { let f = 1 + 0.013 * R.normal(); if (R.u() < 0.1) f *= 1 - 0.1 * -Math.log(1 - R.u()) * 0.5; const px = v[1] * f, py = v[2] * f, pz2 = v[3] * f; return [Math.sqrt(px * px + py * py + pz2 * pz2 + mm * mm), px, py, pz2] as P4; });
      const info = sm.map((v) => { const pt = Math.hypot(v[1], v[2]); return { pt, eta: Math.asinh(v[3] / pt), phi: Math.atan2(v[2], v[1]) }; });
      if (info.some((i) => i.pt < 3 || Math.abs(i.eta) > 2.4)) continue;
      const q1 = R.u() < 0.5 ? 1 : -1, q2 = ss ? q1 : -q1, mean = kind === 'peak' ? 0.07 : 0.28;
      const iso = () => -mean * Math.log(1 - R.u());
      const row = [...sm[0], info[0].pt, info[0].eta, info[0].phi, q1, iso(), ...sm[1], info[1].pt, info[1].eta, info[1].phi, q2, iso(), massOf(sm)];
      row.forEach((v, i) => cols[i].push(v));
      return;
    }
  };
  for (const c of COMPONENTS) for (let i = 0; i < Math.round(c.n * scale); i++) {
    let M0: number;
    if (c.width > 0.5) { do { M0 = c.mass + (c.width / 2) * Math.tan(Math.PI * (R.u() - 0.5)); } while (M0 < 50 || M0 > 130); } else M0 = c.mass + c.width * R.normal();
    push(M0, 'peak', false);
  }
  // continuum: density proportional to M^-2.8 from 2 to 150 GeV; 7 % same-sign pairs
  const a = 2, b = 150, p = -2.8, ca = Math.pow(a, p + 1), cb = Math.pow(b, p + 1);
  for (let i = 0; i < Math.round(60000 * scale); i++) push(Math.pow(ca + R.u() * (cb - ca), 1 / (p + 1)), 'cont', R.u() < 0.07);
  // shuffle rows (so that the file does not list components in blocks)
  const n = cols[0].length, order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(R.u() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  return { headers: EXAMPLE_COLUMNS.slice(), cols: cols.map((c) => Float64Array.from(order, (i) => c[i])), n };
}

export function tableToCsv(t: Table, digits = 5): string {
  const lines = [t.headers.join(',')];
  for (let r = 0; r < t.n; r++) lines.push(t.cols.map((c) => +c[r].toFixed(digits)).join(','));
  return lines.join('\n') + '\n';
}

/** A toy histogram: Poisson fluctuations around the expected counts of a model (for tests and "fit a toy"). */
export function toyCounts(spec: Spec, values: Record<string, number>, seed: number): number[] {
  const R = rng(seed), mu = expected(spec, values); return mu.map((m) => R.poisson(m));
}
