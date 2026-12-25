// Beam optics: linear transfer matrices of a beam line or ring cell (drifts, quadrupoles, sector and rectangular bends, sextupoles,
// thin quadrupoles), periodic or given Twiss functions, dispersion, tunes, natural chromaticity and momentum compaction.
// Plain TypeScript, no DOM. Method: Courant and Snyder (1958); Wiedemann, Particle Accelerator Physics (Springer, 4th ed. 2015), chapters 3, 4 and 8;
// Lee, Accelerator Physics (World Scientific, 4th ed. 2018). Units: metres, radians, m^-2 for k1, m^-3 for k2, relative momentum offset delta.
// Motion in each plane is the 3x3 matrix [[a, b, d], [c, e, f], [0, 0, 1]] acting on (x, x', delta): the last column is the dispersion.

export type Mat3 = [number, number, number, number, number, number, number, number, number];
export type ElType = 'D' | 'Q' | 'B' | 'R' | 'S' | 'T';
export type Elem = { type: ElType; name: string; L: number; /** k1 (Q), angle in rad (B, R), k2 (S), integrated strength k1 L in 1/m (T). */ v: number };
export const TYPE_NAMES: Record<ElType, string> = { D: 'drift', Q: 'quadrupole', B: 'sector bend', R: 'rectangular bend', S: 'sextupole', T: 'thin quadrupole' };

const I3: Mat3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
export const mul = (A: Mat3, B: Mat3): Mat3 => {
  const r = new Array(9).fill(0) as Mat3;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { let s = 0; for (let k = 0; k < 3; k++) s += A[3 * i + k] * B[3 * k + j]; r[3 * i + j] = s; }
  return r;
};

/** One short piece of an element: the unit that is multiplied through the lattice. */
export type Piece = { kind: 'body' | 'edge'; el: number; l: number; h: number; k1: number; k2: number; e: number; thin: number };

/** Parse "TYPE length strength [name]" lines (# starts a comment). Types: D drift, Q quad (k1 in 1/m^2), B sector bend and R rectangular bend (bend angle in mrad), S sextupole (k2 in 1/m^3), T thin quad (k1 L in 1/m). */
export function parseLattice(text: string): { elems: Elem[]; error: string } {
  const elems: Elem[] = [];
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i].replace(/#.*$/, '').trim();
    if (!raw) continue;
    const t = raw.split(/[\s,;]+/).filter(Boolean);
    const type = t[0].toUpperCase() as ElType;
    if (!(type in TYPE_NAMES)) return { elems: [], error: `Line ${i + 1}: start with D, Q, B, R, S or T (drift, quad, sector bend, rectangular bend, sextupole, thin quad), not "${t[0]}".` };
    const L = Number(t[1]), v = t.length > 2 && !Number.isNaN(Number(t[2])) ? Number(t[2]) : (type === 'D' ? 0 : NaN);
    const name = (type === 'D' ? t[2] : t[3]) ?? `${type}${elems.length + 1}`;
    if (!Number.isFinite(L) || L < 0) return { elems: [], error: `Line ${i + 1}: the length must be a number of metres, 0 or more (${raw}).` };
    if (!Number.isFinite(v)) return { elems: [], error: `Line ${i + 1}: a ${TYPE_NAMES[type]} needs a strength after the length (${raw}).` };
    if ((type === 'B' || type === 'R') && !(L > 0)) return { elems: [], error: `Line ${i + 1}: a bend needs a length above 0.` };
    if ((type === 'B' || type === 'R') && Math.abs(v) >= 3000) return { elems: [], error: `Line ${i + 1}: a bend angle is given in milliradians and must be below 3000 (about 170 degrees).` };
    if (type === 'D' && L === 0) return { elems: [], error: `Line ${i + 1}: a drift needs a length above 0.` };
    if (type === 'T') elems.push({ type, name, L: 0, v }); else elems.push({ type, name, L, v: type === 'B' || type === 'R' ? v / 1000 : v });
    if (elems.length > 400) return { elems: [], error: 'More than 400 elements: split the lattice into a repeating cell.' };
  }
  if (!elems.length) return { elems: [], error: 'Type at least one element, for example "Q 0.5 0.6 QF" and "D 4 O1".' };
  if (!(elems.reduce((s, e) => s + e.L, 0) > 0)) return { elems: [], error: 'The cell has no length: give at least one element a length above 0.' };
  return { elems, error: '' };
}

export const length = (el: Elem[]) => el.reduce((s, e) => s + e.L, 0);

/** Cut the lattice into pieces no longer than about `ds` metres. Rectangular bends get their edge pieces. */
export function pieces(el: Elem[], ds: number): Piece[] {
  const out: Piece[] = [];
  el.forEach((e, i) => {
    const mk = (kind: 'body' | 'edge', l: number, p: Partial<Piece> = {}): Piece => ({ kind, el: i, l, h: 0, k1: 0, k2: 0, e: 0, thin: 0, ...p });
    if (e.type === 'T') { out.push(mk('body', 0, { thin: e.v })); return; }
    const n = Math.max(1, Math.ceil(e.L / ds - 1e-9)), l = e.L / n;
    const h = e.type === 'B' || e.type === 'R' ? e.v / e.L : 0;
    if (e.type === 'R') out.push(mk('edge', 0, { h, e: e.v / 2 }));
    for (let j = 0; j < n; j++) out.push(mk('body', l, { h, k1: e.type === 'Q' ? e.v : 0, k2: e.type === 'S' ? e.v : 0 }));
    if (e.type === 'R') out.push(mk('edge', 0, { h, e: e.v / 2 }));
  });
  return out;
}

/** Transfer matrix of one piece in the horizontal (plane 0) or vertical (plane 1) plane. `scale` multiplies the focusing (used for off-momentum checks). */
export function pieceMatrix(p: Piece, plane: 0 | 1, scale = 1, dispScale = 1): Mat3 {
  if (p.kind === 'edge') { const t = Math.tan(p.e) * p.h; return [1, 0, 0, plane === 0 ? t : -t, 1, 0, 0, 0, 1]; }
  if (p.thin) { const q = plane === 0 ? p.thin : -p.thin; return [1, 0, 0, -q * scale, 1, 0, 0, 0, 1]; }
  const l = p.l, h = plane === 0 ? p.h : 0, K = (plane === 0 ? p.k1 + p.h * p.h : -p.k1) * scale;
  if (!(l > 0)) return I3;
  if (Math.abs(K) < 1e-14) return [1, l, h * l * l / 2 * dispScale, 0, 1, h * l * dispScale, 0, 0, 1];
  if (K > 0) {
    const w = Math.sqrt(K), c = Math.cos(w * l), s = Math.sin(w * l);
    return [c, s / w, h * (1 - c) / K * dispScale, -w * s, c, h * s / w * dispScale, 0, 0, 1];
  }
  const w = Math.sqrt(-K), c = Math.cosh(w * l), s = Math.sinh(w * l);
  return [c, s / w, h * (1 - c) / K * dispScale, w * s, c, h * s / w * dispScale, 0, 0, 1];
}

export function cellMatrix(ps: Piece[], plane: 0 | 1): Mat3 { let M = I3; for (const p of ps) M = mul(pieceMatrix(p, plane), M); return M; }

export type Periodic = { stable: boolean; cosMu: number; mu: number; beta: number; alpha: number; D: number; Dp: number; trace: number };
/** Twiss parameters, phase advance and dispersion that repeat after one pass through `M` (a cell or a ring). */
export function periodic(M: Mat3): Periodic {
  const a = M[0], b = M[1], c = M[3], d = M[4], tr = a + d, cosMu = tr / 2;
  if (!(Math.abs(cosMu) < 1 - 1e-12) || !Number.isFinite(cosMu)) return { stable: false, cosMu, mu: NaN, beta: NaN, alpha: NaN, D: NaN, Dp: NaN, trace: tr };
  const sin = (b >= 0 ? 1 : -1) * Math.sqrt(1 - cosMu * cosMu), mu = Math.atan2(sin, cosMu) + (sin < 0 ? 2 * Math.PI : 0);
  const beta = b / sin, alpha = (a - d) / (2 * sin);
  // (I - M2) (D, D') = (M16, M26)
  const m1 = 1 - a, m2 = -b, m3 = -c, m4 = 1 - d, det = m1 * m4 - m2 * m3, r1 = M[2], r2 = M[5];
  const D = (m4 * r1 - m2 * r2) / det, Dp = (-m3 * r1 + m1 * r2) / det;
  return { stable: true, cosMu, mu, beta, alpha, D, Dp, trace: tr };
}

export type Start = { beta: number; alpha: number; D: number; Dp: number };
export type Sample = { s: number; el: number; bx: number; ax: number; mx: number; Dx: number; Dpx: number; by: number; ay: number; my: number; Dy: number; Dpy: number };
type St = { beta: number; alpha: number; mu: number; D: number; Dp: number };
function step(s: St, M: Mat3): St {
  const { beta: b0, alpha: a0 } = s, g0 = (1 + a0 * a0) / b0;
  const m11 = M[0], m12 = M[1], m21 = M[3], m22 = M[4];
  const beta = m11 * m11 * b0 - 2 * m11 * m12 * a0 + m12 * m12 * g0;
  const alpha = -m11 * m21 * b0 + (m11 * m22 + m12 * m21) * a0 - m12 * m22 * g0;
  const dmu = Math.atan2(m12, b0 * m11 - a0 * m12);
  const D = m11 * s.D + m12 * s.Dp + M[2], Dp = m21 * s.D + m22 * s.Dp + M[5];
  return { beta, alpha, mu: s.mu + (dmu < 0 ? dmu + Math.PI * 0 : dmu), D, Dp };
}

export type Analysis = {
  ok: boolean; error: string; L: number; elems: Elem[];
  px: Periodic; py: Periodic; startX: Start; startY: Start;
  samples: Sample[];
  /** Phase advance over the line (radians), per plane. */
  muX: number; muY: number;
  /** Natural chromaticity of the line (dQ/d delta), from the integral over the line. */
  xiX: number; xiY: number;
  /** Momentum compaction (1/C) integral D h ds, over the line. */
  alphaC: number;
  maxBx: number; maxBy: number; maxDx: number; minBx: number; minBy: number;
  bendAngle: number;
  /** End values after one pass. */
  endX: Start; endY: Start;
  /** Unstable planes are listed here (only when a periodic solution was asked for). */
  unstable: string[];
};

/** Run the lattice. With `start` omitted the periodic solution is used; unstable cells then give ok = false and the transfer matrices only. */
export function analyse(el: Elem[], start?: { x: Start; y: Start }, ds = 0): Analysis {
  const Ltot = length(el);
  const step0 = ds > 0 ? ds : Math.max(Ltot / 300, 1e-4);
  const ps = pieces(el, Math.min(step0, Math.max(Ltot / 40, 1e-3)));
  const Mx = cellMatrix(ps, 0), My = cellMatrix(ps, 1);
  const px = periodic(Mx), py = periodic(My);
  const bendAngle = el.reduce((s, e) => s + (e.type === 'B' || e.type === 'R' ? e.v : 0), 0);
  const base: Analysis = { ok: false, error: '', L: Ltot, elems: el, px, py, startX: { beta: NaN, alpha: NaN, D: NaN, Dp: NaN }, startY: { beta: NaN, alpha: NaN, D: NaN, Dp: NaN }, samples: [], muX: NaN, muY: NaN, xiX: NaN, xiY: NaN, alphaC: NaN, maxBx: NaN, maxBy: NaN, maxDx: NaN, minBx: NaN, minBy: NaN, bendAngle, endX: { beta: NaN, alpha: NaN, D: NaN, Dp: NaN }, endY: { beta: NaN, alpha: NaN, D: NaN, Dp: NaN }, unstable: [] };
  let sx: Start, sy: Start;
  if (start) { sx = start.x; sy = start.y; }
  else {
    if (!px.stable) base.unstable.push('horizontal');
    if (!py.stable) base.unstable.push('vertical');
    if (base.unstable.length) { base.error = `The cell is not stable in the ${base.unstable.join(' and ')} plane: |trace/2| = ${(base.unstable[0] === 'horizontal' ? Math.abs(px.cosMu) : Math.abs(py.cosMu)).toPrecision(4)} must be below 1 for beta functions to repeat. Change the quadrupole strengths or lengths, or choose "start from given Twiss" to follow a beam through a line.`; return base; }
    sx = { beta: px.beta, alpha: px.alpha, D: px.D, Dp: px.Dp }; sy = { beta: py.beta, alpha: py.alpha, D: py.D, Dp: py.Dp };
  }
  if (!(sx.beta > 0) || !(sy.beta > 0)) { base.error = 'The starting beta functions must be above 0.'; return base; }
  let X: St = { ...sx, mu: 0 }, Y: St = { ...sy, mu: 0 };
  const samples: Sample[] = [], push = (s: number, el: number) => samples.push({ s, el, bx: X.beta, ax: X.alpha, mx: X.mu, Dx: X.D, Dpx: X.Dp, by: Y.beta, ay: Y.alpha, my: Y.mu, Dy: Y.D, Dpy: Y.Dp });
  let s = 0; push(0, 0);
  // integrals with Simpson's rule need the middle of each piece, so every piece is also advanced by half its length
  let xiX = 0, xiY = 0, ac = 0;
  for (const p of ps) {
    if (p.kind === 'edge' || p.thin) {
      const Xs = X, Ys = Y;
      X = step(X, pieceMatrix(p, 0)); Y = step(Y, pieceMatrix(p, 1));
      if (p.thin) { // thin quad: beta x strength integrates to a point
        xiX += -(Xs.beta * p.thin) / (4 * Math.PI); xiY += (Ys.beta * p.thin) / (4 * Math.PI);
      }
      push(s, p.el); continue;
    }
    const half: Piece = { ...p, l: p.l / 2 };
    const X0 = X, Y0 = Y, Xm = step(X0, pieceMatrix(half, 0)), Ym = step(Y0, pieceMatrix(half, 1)), X1 = step(Xm, pieceMatrix(half, 0)), Y1 = step(Ym, pieceMatrix(half, 1));
    const f = (Xa: St, Ya: St) => {
      const kx = (p.k1 + p.h * p.h) * (1 - p.h * Xa.D) - p.k2 * Xa.D, ky = p.k1 * (1 - p.h * Xa.D) - p.k2 * Xa.D;
      return [-Xa.beta * kx / (4 * Math.PI), Ya.beta * ky / (4 * Math.PI), Xa.D * p.h];
    };
    const a = f(X0, Y0), m = f(Xm, Ym), b = f(X1, Y1), w = p.l / 6;
    xiX += w * (a[0] + 4 * m[0] + b[0]); xiY += w * (a[1] + 4 * m[1] + b[1]); ac += w * (a[2] + 4 * m[2] + b[2]);
    X = X1; Y = Y1; s += p.l; push(s, p.el);
  }
  // a sextupole is a thin kick at its centre for the linear map, so its chromatic term was counted through the thick-body integral above
  const Lc = Ltot;
  const bxs = samples.map((q) => q.bx), bys = samples.map((q) => q.by);
  return {
    ...base, ok: true, startX: sx, startY: sy, samples, muX: X.mu, muY: Y.mu, xiX, xiY, alphaC: ac / Lc,
    maxBx: Math.max(...bxs), maxBy: Math.max(...bys), minBx: Math.min(...bxs), minBy: Math.min(...bys), maxDx: Math.max(...samples.map((q) => Math.abs(q.Dx))),
    endX: { beta: X.beta, alpha: X.alpha, D: X.D, Dp: X.Dp }, endY: { beta: Y.beta, alpha: Y.alpha, D: Y.D, Dp: Y.Dp },
  };
}

// ---------------------------------------------------------------- beam
export const MASS_GEV: Record<string, number> = { proton: 0.9382720813, electron: 0.00051099895, muon: 0.1056583755, 'ion208': 193.687 };
export const BRHO = (pGeV: number, Z = 1) => pGeV / (0.299792458 * Z); // T m
/** Relativistic gamma and beta for momentum p (GeV/c) and mass (GeV). */
export function kinematics(p: number, m: number) { const E = Math.hypot(p, m), gamma = E / m, beta = p / E; return { E, gamma, beta, betagamma: p / m }; }

/** RMS beam sizes (m) along the samples for geometric emittances (m rad) and relative momentum spread. */
export function beamSize(a: Analysis, epsX: number, epsY: number, sigDelta: number) {
  return a.samples.map((q) => ({ s: q.s, sx: Math.sqrt(Math.max(0, epsX * q.bx + (q.Dx * sigDelta) ** 2)), sy: Math.sqrt(Math.max(0, epsY * q.by + (q.Dy * sigDelta) ** 2)) }));
}

/** Tune from a cell phase advance (radians), for N cells: total, integer and fractional parts. */
export function tuneOf(mu: number, N: number) { const Q = (mu * N) / (2 * Math.PI); return { Q, frac: Q - Math.floor(Q + 1e-12) }; }
export const transitionGamma = (alphaC: number) => (alphaC > 0 ? 1 / Math.sqrt(alphaC) : NaN);

// ---------------------------------------------------------------- presets
export type Preset = { id: string; name: string; text: string; N: number; p: number; mass: string; epsN: number; sigDelta: number; mode: 'periodic' | 'given'; start?: { bx: number; ax: number; by: number; ay: number; Dx: number; Dpx: number }; note: string };
export const PRESETS: Preset[] = [
  { id: 'fodo', name: 'FODO cell, 90 degrees per cell (textbook)', N: 1, p: 10, mass: 'proton', epsN: 2, sigDelta: 1e-3, mode: 'periodic',
    text: '# half focusing quad, drift, defocusing quad, drift, half focusing quad\nQ 0.25 0.5568 QF1\nD 4.75 O1\nQ 0.5 -0.5568 QD\nD 4.75 O2\nQ 0.25 0.5568 QF2\n',
    note: 'The workhorse of strong focusing: a focusing quad, a drift, a defocusing quad, a drift. Phase advance about 90 degrees; the beta functions swing between a maximum at the focusing quads and a minimum at the defocusing ones.' },
  { id: 'thin', name: 'Thin-lens FODO (analytic check)', N: 1, p: 10, mass: 'proton', epsN: 2, sigDelta: 1e-3, mode: 'periodic',
    text: '# thin lenses of focal length 6 m, half-cell length 5 m: sin(mu/2) = L/(2 f)\nT 0 0.1666667 QF\nD 5 O1\nT 0 -0.1666667 QD\nD 5 O2\n',
    note: 'Thin lenses of focal length f = 6 m with half-cell length L = 5 m give sin(mu/2) = L/(2f) = 0.4167, mu = 49.2 degrees, beta max = 2L(1+sin(mu/2))/sin(mu) = 18.70 m, beta min = 7.70 m.' },
  { id: 'arc', name: 'Ring arc cell with dipoles (LHC-like, 7 TeV)', N: 1, p: 7000, mass: 'proton', epsN: 3.75, sigDelta: 1.1e-4, mode: 'periodic',
    text: '# a 106.9 m cell: QF (half) - 3 dipoles - QD - 3 dipoles - QF (half). Dipole angle 2 pi / 1232 = 5.1 mrad each. Quad strength gives 90 degrees per cell.\nQ 1.55 0.008703 QF\nD 3.225 G1\nB 14.3 5.1 MB1\nD 0.5 G2\nB 14.3 5.1 MB2\nD 0.5 G3\nB 14.3 5.1 MB3\nD 3.225 G4\nQ 3.1 -0.008703 QD\nD 3.225 G5\nB 14.3 5.1 MB4\nD 0.5 G6\nB 14.3 5.1 MB5\nD 0.5 G7\nB 14.3 5.1 MB6\nD 3.225 G8\nQ 1.55 0.008703 QF2\n',
    note: 'A simplified arc cell of a large proton collider: six bending magnets and two quadrupoles in 106.9 m. The dipoles bend the beam, so the cell has dispersion (an off-momentum particle follows a different orbit), momentum compaction and a natural chromaticity that sextupoles must correct. Lengths and strengths are close to, but not exactly, those of a real machine.' },
  { id: 'arc-sext', name: 'The same arc cell with chromaticity-correcting sextupoles', N: 1, p: 7000, mass: 'proton', epsN: 3.75, sigDelta: 1.1e-4, mode: 'periodic',
    text: '# sextupoles next to the quads, where the dispersion is large: SF near the focusing quads (beta x large), SD near the defocusing one (beta y large)\nQ 1.55 0.008703 QF\nS 0.4 0.015912 SF\nD 2.825 G1\nB 14.3 5.1 MB1\nD 0.5 G2\nB 14.3 5.1 MB2\nD 0.5 G3\nB 14.3 5.1 MB3\nD 2.825 G4\nS 0.4 -0.032159 SD\nQ 3.1 -0.008703 QD\nS 0.4 -0.032159 SD2\nD 2.825 G5\nB 14.3 5.1 MB4\nD 0.5 G6\nB 14.3 5.1 MB5\nD 0.5 G7\nB 14.3 5.1 MB6\nD 2.825 G8\nS 0.4 0.015912 SF2\nQ 1.55 0.008703 QF2\n',
    note: 'The arc cell with a focusing sextupole (SF) and a defocusing one (SD) on each side. Their strengths were chosen so that both natural chromaticities are cancelled: compare the chromaticity here with the plain cell.' },
  { id: 'line', name: 'Quadrupole doublet in a transfer line (given Twiss)', N: 1, p: 5, mass: 'proton', epsN: 2, sigDelta: 1e-3, mode: 'given', start: { bx: 12, ax: -0.5, by: 12, ay: 0.5, Dx: 0, Dpx: 0 },
    text: 'D 2 O1\nQ 0.4 1.1 Q1\nD 0.5 O2\nQ 0.4 -1.1 Q2\nD 3 O3\nQ 0.4 1.1 Q3\nD 0.5 O4\nQ 0.4 -1.1 Q4\nD 4 O5\n',
    note: 'Not periodic: the beta functions you type at the start are carried through two quadrupole doublets. This is the job of a matching section or transfer line.' },
];

export const BEND_FIELD = (angle: number, L: number, brho: number) => (angle !== 0 && L > 0 ? (brho * angle) / L : 0);

// ---------------------------------------------------------------- ring builder: N identical cells closed into a ring
export type RingInfo = {
  N: number; circumference: number; bendTotal: number; closed: boolean;
  /** Tunes Qx, Qy of the whole ring (N times the cell phase advance over 2 pi); NaN if a plane is unstable. */
  Qx: number; Qy: number;
  /** Natural chromaticity of the whole ring (N times the cell value). */
  xiX: number; xiY: number;
  /** Momentum compaction of the ring (the same as the cell's) and transition gamma. */
  alphaC: number; gammaT: number;
  /** Trace of the one-turn matrix per plane (M^N), the stability test |trace| < 2. */
  traceX: number; traceY: number; cellTraceX: number; cellTraceY: number;
  stableX: boolean; stableY: boolean;
  /** Periodic functions of the one-turn matrix (equal to the cell's at its start). */
  ringX: Periodic; ringY: Periodic;
  warnings: string[];
};
export function matPow(M: Mat3, N: number): Mat3 { let r: Mat3 = I3, b = M, n = N; while (n > 0) { if (n & 1) r = mul(b, r); b = mul(b, b); n = Math.floor(n / 2); } return r; }
/** Ring made of N copies of the cell `el` (a cell analysed with `analyse`): one-turn matrices, tunes, chromaticity, momentum compaction, stability and closure warnings. */
export function ringOf(el: Elem[], a: Analysis, N: number): RingInfo {
  const ps = pieces(el, Math.min(Math.max(a.L / 300, 1e-4), Math.max(a.L / 40, 1e-3)));
  const Mx = matPow(cellMatrix(ps, 0), N), My = matPow(cellMatrix(ps, 1), N);
  const cx = a.px.trace, cy = a.py.trace, rx = periodic(Mx), ry = periodic(My), tx = Mx[0] + Mx[4], ty = My[0] + My[4];
  const stableX = Math.abs(cx) < 2 - 1e-12, stableY = Math.abs(cy) < 2 - 1e-12;
  const warnings: string[] = [];
  const flag = (plane: string, tr: number, cellTr: number) => {
    if (!(Math.abs(cellTr) < 2 - 1e-12)) warnings.push(`Unstable ${plane}: the cell trace is ${cellTr.toPrecision(5)}, and |trace| must be below 2 for the motion to stay bounded; the beam is lost within a few turns. Change the quadrupole strengths or the drift lengths.`);
    else if (Math.abs(cellTr) > 1.98) warnings.push(`Nearly unstable ${plane}: the cell trace is ${cellTr.toPrecision(5)}, close to the limit 2 (phase advance close to 0 or 180 degrees per cell). The beta functions become very large.`);
  };
  flag('horizontally', tx, cx); flag('vertically', ty, cy);
  const bendTotal = a.bendAngle * N, closed = a.bendAngle !== 0 && Math.abs(bendTotal - 2 * Math.PI) < 1e-2 * 2 * Math.PI;
  if (a.bendAngle !== 0 && !closed) warnings.push(`The bends add up to ${((bendTotal * 180) / Math.PI).toPrecision(5)} degrees, not 360, so the cells do not close into a ring. Change the number of cells or the dipole angles.`);
  const Qx = stableX ? tuneOf(a.px.mu, N).Q : NaN, Qy = stableY ? tuneOf(a.py.mu, N).Q : NaN;
  for (const [nm, Q] of [['horizontal', Qx], ['vertical', Qy]] as [string, number][]) {
    if (!Number.isFinite(Q)) continue; const f = Q - Math.floor(Q);
    if (f < 0.02 || f > 0.98 || Math.abs(f - 0.5) < 0.02) warnings.push(`The ${nm} tune ${Q.toPrecision(6)} is within 0.02 of an integer or half-integer resonance: field errors would be amplified.`);
  }
  const alphaC = a.alphaC;
  return { N, circumference: a.L * N, bendTotal, closed, Qx, Qy, xiX: a.xiX * N, xiY: a.xiY * N, alphaC, gammaT: transitionGamma(alphaC), traceX: tx, traceY: ty, cellTraceX: cx, cellTraceY: cy, stableX, stableY, ringX: rx, ringY: ry, warnings };
}
/** The N-cell element list of a ring (cell repeated), for tracing the whole ring in one go. */
export const tileCell = (el: Elem[], N: number): Elem[] => Array.from({ length: N }, () => el).flat();
/** Samples of the cell repeated N times: s and phase advance accumulate, the other columns repeat. */
export function tileSamples(a: Analysis, N: number): Sample[] {
  const out: Sample[] = [], n1 = a.samples.length; if (!n1) return out;
  const last = a.samples[n1 - 1];
  for (let k = 0; k < N; k++) for (let i = k ? 1 : 0; i < n1; i++) { const z = a.samples[i]; out.push({ ...z, s: z.s + k * a.L, mx: z.mx + k * last.mx, my: z.my + k * last.my, el: z.el + k * a.elems.length }); }
  return out;
}
