// Checks for src/lib/sci/topological-bands.ts against PythTB 2.0 (energies, Chern numbers, a ribbon; values in topological-bands.ref.json),
// numpy (a Hermitian eigenproblem), analytic band formulas and exact topological statements. Run with `node tests/research2/topological-bands.mjs`.
import { readFileSync } from 'node:fs';
import * as T from '../../src/lib/sci/topological-bands.ts';
const REF = JSON.parse(readFileSync(new URL('./topological-bands.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg} (got ${a}, want ${b})`);
const P = Object.fromEntries(T.PRESETS.map((p) => [p.id, p]));
const mk = (id, over = {}) => T.evalModel(T.presetModel(P[id]), over);
const worst = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));

// 1 numpy: a fixed 6x6 Hermitian matrix
{ const n = 6, re = new Float64Array(n * n), im = new Float64Array(n * n);
  for (let i = 0; i < n; i++) { for (let j = i + 1; j < n; j++) { const a = Math.sin(i + 2 * j + 1), b = Math.cos(3 * i - j); re[i * n + j] = a; im[i * n + j] = b; re[j * n + i] = a; im[j * n + i] = -b; } re[i * n + i] = Math.cos(i * 1.3); }
  const e = T.hermEig({ n, re, im }), want = [-3.747046929261796, -1.5894676610980865, 0.20959757411601854, 1.4327685971358175, 2.1774291232146386, 2.6465013639773094];
  ok(worst(Array.from(e.values), want) < 1e-12, `Hermitian eigenvalues match numpy.linalg.eigvalsh (largest difference ${worst(Array.from(e.values), want).toExponential(2)})`);
  let r = 0; for (let m = 0; m < n; m++) for (let i = 0; i < n; i++) { let sr = 0, si = 0; for (let j = 0; j < n; j++) { sr += re[i * n + j] * e.vre[j * n + m] - im[i * n + j] * e.vim[j * n + m]; si += re[i * n + j] * e.vim[j * n + m] + im[i * n + j] * e.vre[j * n + m]; } r = Math.max(r, Math.abs(sr - e.values[m] * e.vre[i * n + m]), Math.abs(si - e.values[m] * e.vim[i * n + m])); }
  ok(r < 1e-12, `eigenvectors satisfy H v = E v (residual ${r.toExponential(2)})`); }
// 2 Haldane bands against PythTB at three k points, three parameter sets
for (const [id, over] of [['h1', {}], ['h2', { t2: 0.2, M: 0.5, phi: 0.6 }], ['h3', { M: 1.0 }]]) {
  const M = mk('haldane', over), ks = [[0.1, 0.2], [0.37, 0.81], [2 / 3, 1 / 3]]; let w = 0;
  ks.forEach((k, i) => { w = Math.max(w, worst(Array.from(T.bandsAt(M, k[0], k[1])), REF[id].E[i])); });
  ok(w < 1e-9, `Haldane bands (${id}) match PythTB at 3 k-points (largest difference ${w.toExponential(2)})`);
}
// 3 Haldane Chern numbers: PythTB (h1 = +1, h3 = 0), sign flips with phi, boundary M = 3 sqrt(3) t2 sin(phi)
near(T.chernFHS(mk('haldane'), 1, 30).Craw, 1, 1e-9, 'Haldane (t2 0.1, M 0.2, phi pi/2): C = +1, as PythTB 1.00002');
near(T.chernFHS(mk('haldane', { M: 1 }), 1, 30).Craw, 0, 1e-9, 'Haldane with M = 1: C = 0, as PythTB');
near(T.chernFHS(mk('haldane', { phi: -Math.PI / 2 }), 1, 30).Craw, -1, 1e-9, 'Haldane: phi -> -phi flips the Chern number');
{ const b = 3 * Math.sqrt(3) * 0.2 * Math.sin(0.6); const c = (m, ph = 0.6) => T.chernFHS(mk('haldane', { t2: 0.2, M: m, phi: ph }), 1, 36).C;
  ok(c(0.97 * b) === 1 && c(1.03 * b) === 0 && c(-0.97 * b) === 1 && c(-1.03 * b) === 0, `Haldane phase boundary at |M| = 3 sqrt(3) t2 sin(phi) = ${b.toFixed(4)}`); ok(c(0.5 * b, -0.6) === -1, 'Haldane: phi = -0.6 gives C = -1'); }
// 4 QWZ against PythTB: energies and Chern numbers
for (const m of [-1, 1, 3, 0.5]) { const M = mk('qwz', { m }); const e = T.bandsAt(M, 0.13, 0.29); ok(worst(Array.from(e), REF.qwz[m.toFixed(1)].E) < 1e-9, `QWZ bands at m = ${m} match PythTB`); near(T.chernFHS(M, 1, 30).Craw, Math.round(REF.qwz[m.toFixed(1)].C), 1e-9, `QWZ Chern number at m = ${m} matches PythTB (${Math.round(REF.qwz[m.toFixed(1)].C)})`); }
{ const out = [-3, -2.2, -1.5, -0.5, 0.5, 1.5, 2.2, 3].map((m) => Math.abs(T.chernFHS(mk('qwz', { m }), 1, 30).C)); ok(out.join() === '0,0,1,1,1,1,0,0', `QWZ |C| = 1 for 0 < |m| < 2 and 0 for |m| > 2 (got ${out})`); }
// 5 SSH: energies vs PythTB, Zak phase pi for t2 > t1, winding, edge zero modes
{ const a = mk('ssh', { t1: 0.5, t2: 1 }), b = mk('ssh', { t1: 1, t2: 0.5 });
  ok(worst(Array.from(T.bandsAt(a, 0.21)), REF.ssh['0.5,1.0'].E) < 1e-12 && worst(Array.from(T.bandsAt(b, 0.21)), REF.ssh['1.0,0.5'].E) < 1e-12, 'SSH bands at k = 0.21 match PythTB');
  near(Math.abs(T.zakPhase(a, 1)), Math.PI, 1e-6, 'SSH with t2 > t1: Zak phase = pi'); near(T.zakPhase(b, 1), 0, 1e-6, 'SSH with t2 < t1: Zak phase = 0');
  ok(Math.abs(T.winding(a)) === 1 && T.winding(b) === 0, 'SSH winding number 1 (t2 > t1) and 0 (t2 < t1)');
  const e = T.chainSpectrum(a, 20).values.map(Math.abs).sort((x, y) => x - y); ok(e[0] < 1e-3 && e[1] < 1e-3 && e[2] > 0.3, `open SSH chain (t2 > t1) has two zero modes (${e[0].toExponential(1)}, ${e[1].toExponential(1)}; next ${e[2].toFixed(3)})`);
  const f = T.chainSpectrum(b, 20).values.map(Math.abs).sort((x, y) => x - y); ok(f[0] > 0.3, 'open SSH chain (t2 < t1) has no zero modes'); }
// 6 Kitaev chain: Zak phase pi for |mu| < 2t; BdG energy formula
{ const z = (mu) => Math.abs(T.zakPhase(mk('kitaev', { mu }), 1)); ok(z(0) > 3.1 && z(1.9) > 3.1 && z(-1.5) > 3.1 && z(2.1) < 0.05 && z(-3) < 0.05, 'Kitaev chain: Zak phase pi for |mu| < 2t, 0 outside');
  const M = mk('kitaev', { mu: 0.7, Dl: 0.6 }), k = 0.23, xi = -2 * Math.cos(2 * Math.PI * k) - 0.7, d = 2 * 0.6 * Math.sin(2 * Math.PI * k), E = Math.hypot(xi, d); near(T.bandsAt(M, k)[1], E, 1e-12, 'Kitaev BdG energy sqrt(xi^2 + (2 D sin k)^2)'); }
// 7 graphene analytic and gap closing
{ const M = mk('graphene'), k = [0.21, 0.34], f = Math.hypot(1 + Math.cos(2 * Math.PI * k[0]) + Math.cos(2 * Math.PI * k[1]), Math.sin(2 * Math.PI * k[0]) + Math.sin(2 * Math.PI * k[1])); near(T.bandsAt(M, ...k)[1], f, 1e-12, 'graphene band energy t |1 + e^(ik1) + e^(ik2)|'); near(T.bandsAt(M, 2 / 3, 1 / 3)[1], 0, 1e-12, 'graphene Dirac point at K = (2/3, 1/3)'); }
// 8 gauge invariance of the FHS method: random phases on every eigenvector, other grid sizes, shifted origin, relabelled orbitals
{ const M = mk('haldane'); const a = T.chernFHS(M, 1, 20, 0), b = T.chernFHS(M, 1, 20, 12345), c = T.chernFHS(M, 1, 33, 0);
  near(b.Craw, a.Craw, 1e-9, 'FHS Chern number unchanged by random eigenvector phases (gauge invariance)'); near(c.Craw, a.Craw, 1e-9, 'FHS Chern number the same on a 33 x 33 grid');
  const sh = { ...M, pos: Float64Array.from(M.pos, (v, i) => v + (i % 2 ? 0.11 : 0.37)) }; near(T.chernFHS(sh, 1, 20).Craw, a.Craw, 1e-9, 'Chern number does not depend on the origin of the cell');
  const sum = a.curvature.reduce((x, y) => x + y, 0) * (2 * Math.PI / 20) ** 2 / (2 * Math.PI); near(sum, 1, 1e-9, 'curvature map integrates to 2 pi C'); }
// 9 Wilson-loop flow winds by the Chern number; Z2 of Kane-Mele and BHZ
{ const f = T.wilsonFlow(mk('haldane'), 1, 24, 40, true); ok(f.chernFlow === 1, `Wannier-centre flow of Haldane winds once (${f.chernFlow})`);
  const km = T.wilsonFlow(mk('km'), 2, 30, 50); ok(km.z2 === 1 && km.kramers, 'Kane-Mele: Z2 = 1 with Kramers pairs at ky = 0, 1/2');
  near(T.chernFHS(mk('km'), 2, 16).Craw, 0, 1e-9, 'Kane-Mele: total Chern number of the occupied pair is 0');
  ok(T.wilsonFlow(mk('km', { lr: 0.05 }), 2, 30, 50).z2 === 1, 'Kane-Mele with Rashba coupling (Sz not conserved): Z2 = 1');
  ok(T.wilsonFlow(mk('km', { lv: 0.6 }), 2, 30, 50).z2 === 0, 'Kane-Mele with a large sublattice potential: Z2 = 0 (trivial)');
  const z = (m) => T.wilsonFlow(mk('bhz', { M: m }), 2, 30, 50).z2; ok(z(-1) === 0 && z(1) === 1 && z(3) === 1 && z(5) === 0, `BHZ: Z2 = 0, 1, 1, 0 at M = -1, 1, 3, 5 (gap closings at 0, 4B, 8B = 0, 2, 4)`);
  const g = T.wilsonFlow(mk('haldane', { M: 1 }), 1, 20, 40, false); ok(g.z2 === null, 'a single occupied band has no Z2 (reports null)'); }
// 10 Thouless pump of the Rice-Mele chain: pumped charge 1 per cycle
{ const th = Array.from({ length: 41 }, (_, i) => (2 * Math.PI * i) / 40), z = T.unwrap(th.map((t) => T.zakPhase(mk('rm', { th: t }), 1, 120)));
  near(Math.abs(z[40] - z[0]) / (2 * Math.PI), 1, 1e-6, 'Rice-Mele pump: the Zak phase advances by 2 pi per cycle (charge 1)');
  const f = T.scan(T.presetModel(P.rm), 'th', [0, 1, 2], null, [], 1, {}); ok(f.every((q) => Number.isFinite(q.gap)), 'scan returns finite gaps'); }
// 11 ribbon against PythTB cut_piece (12 cells, Haldane zigzag ribbon)
{ const M = mk('haldane'); let w = 0; REF.ribbon.ks.forEach((k, i) => { const e = Array.from(T.embedEig(T.ribbonH(M, k, 12)).values); w = Math.max(w, worst(e, REF.ribbon.E[i])); });
  ok(w < 1e-8, `Haldane ribbon (12 cells) bands match PythTB cut_piece at 3 k-points (largest difference ${w.toExponential(2)})`);
  const rb = T.ribbonBands(M, 20, 21); let gapStates = 0; rb.E.forEach((E, i) => E.forEach((v, m) => { if (Math.abs(v) < 0.25 && Math.abs(rb.edge[i][m]) > 0.15) gapStates++; })); ok(gapStates >= 4, `Haldane ribbon has in-gap edge states (${gapStates} counted)`);
  const q = T.ribbonBands(mk('haldane', { M: 1 }), 20, 21); let g2 = 0; q.E.forEach((E, i) => E.forEach((v, m) => { if (Math.abs(v) < 0.25) g2++; })); ok(g2 === 0, 'trivial Haldane ribbon (M = 1) has no states in the gap'); }
// 12 parsing and edge cases
{ let msg = ''; try { T.parseModel(2, 'A 0 0 0', 'A Z 0 0 1', ''); } catch (e) { msg = e.message; } ok(/not an orbital name/.test(msg), `unknown orbital gives a friendly message ("${msg}")`);
  msg = ''; try { T.evalModel(T.parseModel(1, 'A 0 e', 'A A 1 t', 't = 1')); } catch (e) { msg = e.message; } ok(msg.length > 0, 'bad energy expression is reported');
  msg = ''; try { T.evalModel(T.parseModel(1, 'A 0 0', 'A A 1 foo', '')); } catch (e) { msg = e.message; } ok(/Unknown name "foo"/.test(msg), 'unknown parameter name is reported');
  const one = T.evalModel(T.parseModel(1, 'A 0 0', 'A A 1 -1', '')); near(T.bandsAt(one, 0.25)[0], -2 * Math.cos(Math.PI / 2), 1e-12, 'single-orbital chain E = -2 cos k'); ok(Number.isNaN(T.gapInfo(one, 1).direct), 'a single band has no gap (NaN, shown as a message)');
  near(T.compileExpr('exp(i*pi)')({})[0], -1, 1e-12, 'exp(i pi) = -1 in the expression parser'); }
// real-space Chern marker (Bianco and Resta 2011) of an open flake against numpy (dense eigh and the projector product P X P Y P)
{ const R = JSON.parse(readFileSync(new URL('./topological-bands.marker.ref.json', import.meta.url), 'utf8'));
  { const L = R.qwz.L, r = T.chernMarker(mk('qwz', { m: 1 }), 1, L, L, { mu: 0 });
    near(r.marker[3 * L + 3], R.qwz.center[0], 1e-9, 'QWZ flake 8 x 8: marker of a central cell equals numpy'); near(r.marker[3 * L + 4], R.qwz.center[2], 1e-9, '... and of the neighbouring cell');
    near(r.marker[0], R.qwz.corner, 1e-8, '... and of the corner cell (edge value, -2.94 = not the Chern number)'); near(r.marker[0 * L + 4], R.qwz.edge, 1e-8, '... and of an edge cell');
    near(r.total, 0, 1e-9, 'marker sums to zero over a finite flake'); near(r.trace, 64, 1e-9, 'half of the 128 states are filled (trace of P)'); near(r.bulk, R.qwz.sum4, 1e-9, 'average of the central 4 x 4 cells equals numpy');
    ok(Math.abs(r.bulk - T.chernFHS(mk('qwz', { m: 1 }), 1, 24).Craw) < 0.02, `bulk marker ${r.bulk.toFixed(4)} equals the zone-sum Chern number ${T.chernFHS(mk('qwz', { m: 1 }), 1, 24).C} in the same sign (default mid-gap energy)`); }
  { const r = T.chernMarker(mk('haldane', { t2: 0.2, M: 0.3 }), 1, 6, 6, { mu: 0 });
    near(r.marker[2 * 6 + 2], R.haldane.center[0], 1e-9, 'Haldane flake 6 x 6 (honeycomb orbital positions): central marker equals numpy'); near(r.marker[0], R.haldane.corner, 1e-8, '... corner cell equals numpy'); near(r.total, 0, 1e-9, '... sums to zero'); }
  { const r = T.chernMarker(mk('qwz', { m: 3 }), 1, 8, 8), r2 = T.chernMarker(mk('qwz', { m: -1 }), 1, 8, 8); near(r.bulk, 0, 1e-3, 'trivial QWZ (m = 3): bulk marker 0'); near(r2.bulk, 1, 5e-3, 'QWZ m = -1: bulk marker +1 (sign of the zone-sum Chern number)'); }
  { const r = T.chernMarker(mk('qwz', { m: 1 }), 1, 12, 12, { disorder: 0.8, seed: 3 }), r0 = T.chernMarker(mk('qwz', { m: 1 }), 1, 12, 12, { disorder: 0.8, seed: 3 }); ok(Math.abs(r.bulk + 1) < 0.1 && r.marker.every((v, i) => v === r0.marker[i]), `disorder W = 0.8 keeps the marker near -1 (${r.bulk.toFixed(3)}) and the seed repeats it exactly`); }
  { let bad = 0; for (const f of [() => T.chernMarker(mk('qwz'), 1, 2, 2), () => T.chernMarker(mk('qwz'), 2, 6, 6), () => T.chernMarker(mk('qwz'), 1, 40, 40), () => T.chernMarker(T.evalModel(T.presetModel(T.PRESETS.find((p) => p.dim === 1))), 1, 6, 6)]) { try { f(); } catch { bad++; } } ok(bad === 4, 'too small a flake, no gap bands, too many orbitals and 1D models give errors'); }
  ok(T.applyConvention(1, 'berry') === -1 && T.applyConvention(1, 'pythtb') === 1, 'sign convention switch flips the sign'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
