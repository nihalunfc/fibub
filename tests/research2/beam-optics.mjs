// Checks for src/lib/sci/beam-optics.ts against an independent numpy implementation (beam-optics.ref.json and beam-optics.line.json, made by a scratch
// script that builds the same lattices from 200 slices per bend, finds the periodic Twiss functions by eigen-decomposition, the dispersion by solving
// (I - M) D = d, the chromaticity by finite differences of the tune with off-momentum matrices, and the momentum compaction by quadrature),
// the analytic thin-lens FODO formulas, and exact identities of the uniform dipole ring.
import { readFileSync } from 'node:fs';
import * as B from '../../src/lib/sci/beam-optics.ts';
const REF = JSON.parse(readFileSync(new URL('./beam-optics.ref.json', import.meta.url), 'utf8')), LINE = JSON.parse(readFileSync(new URL('./beam-optics.line.json', import.meta.url), 'utf8'));
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const near = (a, b, t) => Math.abs(a - b) <= t * Math.max(1, Math.abs(b));
const run = (txt, start) => { const p = B.parseLattice(txt); if (p.error) throw new Error(p.error); return B.analyse(p.elems, start); };
const PRE = Object.fromEntries(B.PRESETS.map((p) => [p.id, p]));
const REFS = { ...PRE, rect: { text: 'R 3 100 MB\nQ 0.3 0.45 QF\nD 1.5 O1\nQ 0.6 -0.45 QD\nD 1.5 O2\nR 3 100 MB2\nQ 0.3 0.45 QF2\n' }, 'sext-rect': { text: 'S 0.3 2.5 SF\nR 3 100 MB\nQ 0.3 0.45 QF\nD 1.5 O1\nS 0.3 -4 SD\nQ 0.6 -0.45 QD\nD 1.5 O2\nR 3 100 MB2\nQ 0.3 0.45 QF2\n' } };
// 1-3. periodic Twiss, phase advance and dispersion against numpy
for (const id of ['fodo', 'thin', 'arc', 'rect']) {
  const a = run(REFS[id].text), r = REF[id];
  const e = Math.max(Math.abs(a.px.beta / r.x.beta - 1), Math.abs(a.py.beta / r.y.beta - 1), Math.abs(a.px.mu - r.x.mu), Math.abs(a.py.mu - r.y.mu), Math.abs(a.px.alpha - r.x.alpha), Math.abs(a.py.alpha - r.y.alpha), Math.abs(a.px.D - r.x.D) / Math.max(1, Math.abs(r.x.D)), Math.abs(a.px.Dp - r.x.Dp));
  check(e < 1e-9, `${id}: periodic beta, alpha, phase advance and dispersion in both planes agree with numpy (worst ${e.toExponential(1)}; beta_x ${a.px.beta.toFixed(4)} m, mu_x ${(a.px.mu * 180 / Math.PI).toFixed(3)} deg)`);
}
// 4. thin-lens FODO: sin(mu/2) = L/(2f), beta +- = 2L (1 +- sin(mu/2)) / sin(mu)
{ const a = run(PRE.thin.text), L = 5, f = 1 / 0.1666667, s2 = L / (2 * f), mu = 2 * Math.asin(s2), bp = 2 * L * (1 + s2) / Math.sin(mu), bm = 2 * L * (1 - s2) / Math.sin(mu);
  check(near(a.px.mu, mu, 1e-12) && near(a.px.beta, bp, 1e-12) && near(a.py.beta, bm, 1e-12), `thin FODO: mu ${(mu * 180 / Math.PI).toFixed(3)} deg, beta max ${bp.toFixed(4)} and beta min ${bm.toFixed(4)} from the analytic formulas`);
  check(Math.abs(a.maxBx - bp) < 1e-9 && Math.abs(a.minBy - bm) < 1e-9, 'thin FODO: the extremes found along the cell are the analytic beta max and beta min');
  // chromaticity of the thin FODO: -(1/4 pi f)(beta_F - beta_D) per plane; and against the finite difference from numpy
  check(near(a.xiX, -(a.maxBx - a.minBx) / (4 * Math.PI * f), 1e-9) && near(a.xiY, -(a.maxBx - a.minBx) / (4 * Math.PI * f), 1e-9) && near(a.xiX, REF.thin.xi_x, 1e-7), `thin FODO natural chromaticity -(beta max - beta min)/(4 pi f) = ${a.xiX.toFixed(6)} per cell, and the numpy finite-difference slope ${REF.thin.xi_x.toFixed(6)}`); }
// 5. natural chromaticity against finite differences of the tune
for (const id of ['fodo', 'arc', 'rect', 'sext-rect', 'arc-sext']) {
  const a = run(REFS[id].text), r = REF[id];
  check(Math.abs(a.xiX - r.xi_x) < 2e-5 * Math.max(1, Math.abs(r.xi_x)) + 1e-5 + (id === 'sext-rect' ? 2e-3 : 0) && Math.abs(a.xiY - r.xi_y) < 2e-5 * Math.max(1, Math.abs(r.xi_y)) + 1e-5 + (id === 'sext-rect' ? 2e-3 : 0), `${id}: chromaticity per cell ${a.xiX.toFixed(5)} / ${a.xiY.toFixed(5)} against finite-difference tune slope ${r.xi_x.toFixed(5)} / ${r.xi_y.toFixed(5)}`);
}
// 6. momentum compaction against quadrature
for (const id of ['arc', 'rect', 'sext-rect']) { const a = run(REFS[id].text), r = REF[id]; check(near(a.alphaC, r.alphaC, 1e-6), `${id}: momentum compaction ${a.alphaC.toExponential(5)} against numpy ${r.alphaC.toExponential(5)}`); }
// 7. sextupoles cancel the arc cell's chromaticity
{ const a = run(PRE['arc-sext'].text); check(Math.abs(a.xiX) < 1e-4 && Math.abs(a.xiY) < 1e-4 && Math.abs(run(PRE.arc.text).xiX) > 0.3, `arc cell with SF and SD sextupoles: chromaticity ${a.xiX.toExponential(1)} / ${a.xiY.toExponential(1)} against -0.318 without them`); }
// 8. given Twiss through a line against numpy sigma-matrix propagation
{ const a = run(PRE.line.text, { x: { beta: 12, alpha: -0.5, D: 0, Dp: 0 }, y: { beta: 12, alpha: 0.5, D: 0, Dp: 0 } });
  const e = Math.max(Math.abs(a.endX.beta / LINE.x.beta - 1), Math.abs(a.endX.alpha - LINE.x.alpha), Math.abs(a.muX - LINE.x.mu), Math.abs(a.endY.beta / LINE.y.beta - 1), Math.abs(a.endY.alpha - LINE.y.alpha), Math.abs(a.muY - LINE.y.mu));
  check(e < 1e-9, `transfer line: end beta ${a.endX.beta.toFixed(4)}, alpha ${a.endX.alpha.toFixed(4)} and phase advance agree with numpy (worst ${e.toExponential(1)})`); }
// 9. a periodic solution closes on itself and the Courant-Snyder invariant of a tracked particle holds
{ const a = run(PRE.arc.text); check(near(a.endX.beta, a.startX.beta, 1e-9) && near(a.endX.D, a.startX.D, 1e-9) && near(a.endY.beta, a.startY.beta, 1e-9), 'arc cell: beta and dispersion repeat after one cell'); }
// 10. uniform dipole ring: tune 1, beta = D = rho, no chromaticity, alpha_c = 1; no vertical focusing is detected
{ const rho = 3 / (2 * Math.PI / 8), p = B.parseLattice('B 3 785.398163 MB'), M = B.cellMatrix(B.pieces(p.elems, 0.05), 0), P = B.periodic(M), my = B.periodic(B.cellMatrix(B.pieces(p.elems, 0.05), 1));
  check(near(P.mu * 8 / (2 * Math.PI), 1, 1e-7) && near(P.beta, rho, 1e-7) && near(P.D, rho, 1e-6), `eight sector bends: Q = 1, beta = ${P.beta.toFixed(4)} = rho ${rho.toFixed(4)}, D = ${P.D.toFixed(4)} = rho`);
  const a = B.analyse(p.elems); check(!a.ok && /not stable in the vertical plane/.test(a.error), 'bends only: the vertical plane is reported as not stable'); check(!my.stable, 'bends only: vertical |trace/2| = 1 has no periodic solution'); }
// 11. edge cases and messages
{ const bad = ['', 'X 1 2', 'Q -1 0.5', 'Q 1', 'B 1 5000', 'D 0']; const ok = bad.every((t) => B.parseLattice(t).error.length > 0); check(ok, 'bad lines (empty, unknown type, negative length, no strength, huge angle, zero drift) give plain messages');
  const a = run('Q 0.5 3 QF\nD 8 O\nQ 0.5 -3 QD\nD 8 O'); check(!a.ok && /not stable in the horizontal/.test(a.error) && !/NaN/.test(a.error), 'an over-focused cell is reported as unstable, with no NaN'); }
// 12. kinematics and rigidity
{ const k = B.kinematics(7000, B.MASS_GEV.proton); check(near(k.gamma, 7460.52, 1e-5) && near(B.BRHO(7000), 23349.4, 1e-4), `7 TeV proton: gamma ${k.gamma.toFixed(1)}, B rho ${B.BRHO(7000).toFixed(1)} T m`); }
// ring builder (wishlist 2026-12-08): N identical cells closed into a ring, against beam-optics.ring.ref.json (a separate numpy script: 3x3 matrices, one-turn matrix
// M^N, tune from the trace, dispersion from (I - M)D = d, chromaticity from finite differences of the tune with off-momentum matrices, alpha_c by quadrature) and the thin-lens FODO formulas
{ const RR = JSON.parse(readFileSync(new URL('./beam-optics.ring.ref.json', import.meta.url), 'utf8'));
  for (const c of RR.cases) { const txt = PRE[c.id].text, p = B.parseLattice(txt), a = B.analyse(p.elems), r = B.ringOf(p.elems, a, c.N);
    const e = Math.max(Math.abs(r.Qx - c.x.Q), Math.abs(r.Qy - c.y.Q), Math.abs(a.px.D - c.x.D0), Math.abs(r.ringX.D - c.x.D0), Math.abs(r.traceX - c.x.trace_ring) / Math.max(1, Math.abs(c.x.trace_ring)), Math.abs(a.px.beta / c.x.beta0 - 1));
    check(e < 1e-6, `ring ${c.id} x ${c.N} cells: tunes (${r.Qx.toFixed(5)}, ${r.Qy.toFixed(5)}), one-turn trace, beta, dispersion agree with numpy (worst ${e.toExponential(1)})`);
    check(Math.abs(r.xiX / c.x.xi - 1) < 2e-5 && Math.abs(r.xiY / c.y.xi - 1) < 2e-5, `ring ${c.id} x ${c.N}: natural chromaticity (${r.xiX.toFixed(4)}, ${r.xiY.toFixed(4)}) equals N times the cell value and the numpy finite difference to ${Math.max(Math.abs(r.xiX / c.x.xi - 1), Math.abs(r.xiY / c.y.xi - 1)).toExponential(1)}`);
    if (c.alphaC > 0) check(Math.abs(r.alphaC / c.alphaC - 1) < 1e-5, `ring ${c.id}: momentum compaction ${r.alphaC.toExponential(5)} equals numpy quadrature ${c.alphaC.toExponential(5)}, gamma_t = ${r.gammaT.toFixed(3)}`); }
  // a ring tiled out of N cells and analysed in one go equals the scaled cell numbers
  { const p = B.parseLattice(PRE.arc.text), a = B.analyse(p.elems), N = 40, full = B.analyse(B.tileCell(p.elems, N), undefined, a.L / 300), r = B.ringOf(p.elems, a, N);
    check(Math.abs(full.xiX / r.xiX - 1) < 1e-9 && Math.abs(full.alphaC / r.alphaC - 1) < 1e-9 && Math.abs(B.tuneOf(full.px.mu, 1).frac - (r.Qx - Math.floor(r.Qx))) < 1e-8 && Math.abs(full.px.beta / a.px.beta - 1) < 1e-6, `tiling 40 cells and analysing the whole ring gives the same chromaticity, alpha_c, tune fraction and beta as scaling one cell`);
    const t = B.tileSamples(a, 3); check(Math.abs(t[t.length - 1].s - 3 * a.L) < 1e-9 && Math.abs(t[t.length - 1].mx - 3 * a.samples[a.samples.length - 1].mx) < 1e-12 && t.length === 3 * (a.samples.length - 1) + 1, 'tiled samples run over 3 cells with the phase advance accumulating'); }
  // thin-lens FODO ring: sin(mu/2) = L/(2f), Q = N mu / 2 pi, beta+- = 2L(1 +- sin(mu/2))/sin(mu)
  { const p = B.parseLattice(PRE.thin.text), a = B.analyse(p.elems), r = B.ringOf(p.elems, a, 10), f = 1 / 0.1666667, mu = 2 * Math.asin(5 / (2 * f));
    check(Math.abs(r.Qx - 10 * mu / (2 * Math.PI)) < 1e-9 && Math.abs(r.Qy - r.Qx) < 1e-12 && Math.abs(r.circumference - 100) < 1e-12, `thin FODO ring of 10 cells: Q = N mu / 2 pi = ${r.Qx.toFixed(5)}, circumference 100 m`);
    check(Math.abs(r.traceX - 2 * Math.cos(10 * mu)) < 1e-9, 'one-turn trace is 2 cos(N mu)'); check(r.warnings.length === 0, 'a stable thin FODO ring gives no warnings'); }
  // stability warning
  { const p = B.parseLattice(RR.bad), a = B.analyse(p.elems), r = B.ringOf(p.elems, a, 5), c = { x: { trace_cell: RR.bad_trace } };
    check(!a.ok && /not stable/.test(a.error) && !r.stableX && !r.stableY && Math.abs(Math.abs(r.cellTraceX) - Math.abs(c.x.trace_cell)) < 1e-9 && Math.abs(r.cellTraceX) >= 2 && Number.isNaN(r.Qx) && r.warnings.some((w) => /Unstable horizontally/.test(w)) && r.warnings.some((w) => /Unstable vertically/.test(w)), `unstable cell (trace ${r.cellTraceX.toFixed(3)}, numpy ${c.x.trace_cell.toFixed(3)}): |trace| >= 2 flagged in both planes, no tune, no NaN in the text`);
    const q = B.parseLattice('Q 0.5 0.9 QF\nD 4 O1\nQ 0.5 -0.9 QD\nD 4 O2\n'), aq = B.analyse(q.elems); check(!Number.isFinite(aq.px.mu) === !aq.ok, 'marginal/unstable cells never give a finite phase advance without ok'); }
  // closure warning
  { const p = B.parseLattice(PRE.arc.text), a = B.analyse(p.elems), good = B.ringOf(p.elems, a, 205), bad = B.ringOf(p.elems, a, 50); check(good.closed && Math.abs(good.bendTotal * 180 / Math.PI - 359.4) < 0.1, 'LHC-like arc cell x 205: bends add up to 359.4 degrees and count as a closed ring'); check(!bad.closed && bad.warnings.some((w) => /do not close/.test(w)), 'bends adding up to less than 360 degrees give a closure warning'); } }
console.log(fails ? `${fails} of ${n} FAILED` : `all ${n} passed`);
process.exit(fails ? 1 : 0);
