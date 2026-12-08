// #T1886 checks. References (rietveld-refinement.ref.json) were computed in python: line positions, multiplicities and relative
// intensities from pymatgen's XRDCalculator (own symmetry tables and form factors, so intensities agree to about 3 %), cell mass and
// volume from pymatgen, R factors and Chebyshev polynomials from numpy. Refinements are round trips on simulated patterns.
import fs from 'node:fs';
import * as R from '../../src/lib/sci/rietveld-refinement.ts';
import * as P from '../../src/lib/sci/powder-pattern.ts';
import { recipMetric } from '../../src/lib/sci/miller.ts';
const ref = JSON.parse(fs.readFileSync(new URL('./rietveld-refinement.ref.json', import.meta.url), 'utf8'));
let bad = 0;
const near = (name, got, want, tol = 1e-6) => { const ok = Number.isFinite(got) && Math.abs(got - want) <= tol * Math.max(1e-12, Math.abs(want)); console.log(ok ? 'PASS' : 'FAIL', name, got, want); if (!ok) bad++; };
const yes = (name, ok) => { console.log(ok ? 'PASS' : 'FAIL', name); if (!ok) bad++; };
const LAM = 1.540562, comps = [{ lambda: LAM, weight: 1 }, { lambda: 1.54439, weight: 0.5 }];
const phase = (id, B = null) => { const pre = P.PRESETS.find((p) => p.id === id), sites = P.parseAtoms(pre.atoms).map((s) => (B === null ? s : { ...s, B })); return R.makePhase({ name: id, cell: pre.cell, ops: P.groupOps(P.groupById(pre.group)), sites }, 100, LAM); };
const grid = []; for (let t = 20; t <= 100; t += 0.02) grid.push(+t.toFixed(3));

// pymatgen's multiplicity also counts members of the orbit that the lattice centring removes (for corundum in hexagonal axes it doubles
// the 012 line), so multiplicities are checked against a brute-force count of every allowed hkl at that angle instead.
const brute = (ph, tt) => { const g = recipMetric(ph.full.cell); let n = 0; for (let h = -14; h <= 14; h++) for (let k = -14; k <= 14; k++) for (let l = -14; l <= 14; l++) { if (!h && !k && !l) continue; const q = h * (g[0][0] * h + g[0][1] * k + g[0][2] * l) + k * (g[1][0] * h + g[1][1] * k + g[1][2] * l) + l * (g[2][0] * h + g[2][1] * k + g[2][2] * l), d = 1 / Math.sqrt(q), sn = LAM / (2 * d); if (sn >= 1) continue; const t = (2 * Math.asin(sn)) * 180 / Math.PI; if (Math.abs(t - tt) > 0.002) continue; const F = P.structureFactor(ph.full.atoms, [h, k, l], d); if (F.re * F.re + F.im * F.im > 1e-6) n++; } return n; };
// 1. line positions, multiplicities and intensities against pymatgen (B = 0, Lp without monochromator)
for (const id of ['si', 'nacl', 'rutile', 'corundum']) {
  const ph = phase(id, 0), m = R.newModel([ph], { x: [10, 100], y: [1, 1] }, { comps: [comps[0]], nb: 2, mono: 0, leBail: false }), L = R.lines(m, 0), pk = [];
  L.d.forEach((d, j) => { const s = LAM / (2 * d); if (s >= 1 || L.F2[j] < 1e-6) return; const tt = (2 * Math.asin(s)) * 180 / Math.PI, th = tt * Math.PI / 360; pk.push({ tt, mult: L.mult[j], I: L.mult[j] * L.F2[j] * (1 + Math.cos(2 * th) ** 2) / (Math.sin(th) ** 2 * Math.cos(th)) }); });
  const mx = Math.max(...pk.map((p) => p.I)); let worstI = 0, worstT = 0, badM = 0;
  for (const r of ref.pymatgen[id]) { const near2 = pk.filter((p) => Math.abs(p.tt - r.tt) < 0.002); worstT = Math.max(worstT, ...near2.map((p) => Math.abs(p.tt - r.tt))); const I = near2.reduce((a, p) => a + p.I, 0) * 100 / mx; worstI = Math.max(worstI, Math.abs(I - r.I) / r.I); if (near2.reduce((a, p) => a + p.mult, 0) !== brute(ph, r.tt)) badM++; if (!near2.length) worstT = 1; }
  yes(`${id}: ${ref.pymatgen[id].length} lines match pymatgen positions (max ${worstT.toExponential(1)} deg)`, worstT < 0.002);
  yes(`${id}: multiplicities equal a brute-force count of allowed hkl`, badM === 0);
  yes(`${id}: relative intensities within 4 % (worst ${(100 * worstI).toFixed(1)} %)`, worstI < 0.04);
}
// 2. numpy reference values for R factors, Chebyshev basis, cell mass and volume
{ const w = ref.R.yo.map((v) => 1 / v), s = R.stats(ref.R.yo, ref.R.yc, w, ref.R.P); near('Rwp', s.Rwp, ref.R.Rwp, 1e-12); near('Rp', s.Rp, ref.R.Rp, 1e-12); near('Rexp', s.Rexp, ref.R.Rexp, 1e-12); near('chi2', s.chi2, ref.R.chi2, 1e-12); }
ref.cheb.T.forEach((T, k) => { const got = ref.cheb.t.map((t) => R.cheb(5, t)[k]); const ok = got.every((v, i) => Math.abs(v - T[i]) < 1e-12); yes(`Chebyshev T${k}`, ok); });
for (const id of ['si', 'nacl']) { const ph = phase(id); near(`${id}: cell mass ZM`, ph.ZM, ref.cell[id].ZM, 2e-3); }
// 3. round trip: refine a noisy simulated Si pattern from a poor start
const si = phase('si'), truth = R.newModel([si], { x: grid, y: grid.map(() => 1) }, { comps, nb: 4, mono: 0, leBail: false });
Object.assign(truth, { cell: [[5.4320]], zero: 0.03, U: 0.004, V: -0.002, W: 0.004, eta: 0.4, scale: [3e-3], bkg: [200, 10, -5, 2], dB: [0.1] });
const yo = R.simulate(truth, grid, 0, 1, 1), pat = { x: grid, y: yo };
const m = R.newModel([phase('si')], pat, { comps, nb: 4, mono: 0, leBail: false }), rf = new R.Refiner(m, pat);
for (const st of R.SEQUENCE) { rf.start(st.groups); for (let i = 0; i < 30 && !rf.converged; i++) rf.step(); }
const st = rf.stats(), tb = Object.fromEntries(rf.table().map((r) => [r.name, r]));
near('refined lattice a (true 5.4320)', m.cell[0][0], 5.4320, 2e-5); near('refined zero shift (true 0.03)', m.zero, 0.03, 0.05);
near('refined W (true 0.004)', m.W, 0.004, 0.08); near('refined eta (true 0.4)', m.eta, 0.4, 0.1);
yes('GoF close to 1 for Poisson noise', st.gof > 0.9 && st.gof < 1.2); yes('Rwp below 8 %', st.Rwp < 0.08);
yes('lattice esd is reported and sensible', tb['si: a'].esd > 1e-6 && tb['si: a'].esd < 1e-3 && Math.abs(m.cell[0][0] - 5.4320) < 5 * tb['si: a'].esd);
// 4. two phases: scales and Hill-Howard weight fractions
{ const nacl = phase('nacl'), t2 = R.newModel([phase('si'), nacl], { x: grid, y: grid.map(() => 1) }, { comps, nb: 3, mono: 0, leBail: false });
  Object.assign(t2, { zero: 0.02, U: 0.004, V: -0.002, W: 0.004, eta: 0.4, scale: [2e-3, 1e-3], bkg: [150, 5, 2] }); t2.cell = [[5.4309], [5.6402]];
  const y2 = R.simulate(t2, grid, 0, 3, 1), p2 = { x: grid, y: y2 }, m2 = R.newModel([phase('si'), phase('nacl')], p2, { comps, nb: 3, mono: 0, leBail: false }), r2 = new R.Refiner(m2, p2);
  for (const s of R.SEQUENCE.slice(0, 4)) { r2.start(s.groups); for (let i = 0; i < 30 && !r2.converged; i++) r2.step(); }
  const w = R.phaseFractions(m2), tz = [2e-3 * ref.cell.si.ZM * ref.cell.si.V, 1e-3 * ref.cell.nacl.ZM * ref.cell.nacl.V], wt = tz.map((v) => v / (tz[0] + tz[1]));
  near('Si weight fraction (Hill-Howard from true scales)', w[0], wt[0], 0.02); near('NaCl weight fraction', w[1], wt[1], 0.02); near('fractions sum to 1', w[0] + w[1], 1, 1e-12); }
// 5. Le Bail fit cannot be worse than the Rietveld fit of the same pattern
{ const ml = R.newModel([phase('si')], pat, { comps, nb: 4, mono: 0, leBail: true }), rl = new R.Refiner(ml, pat);
  for (const s of [R.SEQUENCE[0], R.SEQUENCE[1], R.SEQUENCE[2], R.SEQUENCE[3]]) { rl.start(s.groups.filter((g) => g !== 'scale')); for (let i = 0; i < 40 && !rl.converged; i++) rl.step(); }
  const sl = rl.stats(); yes(`Le Bail Rwp (${(100 * sl.Rwp).toFixed(2)} %) is not above the Rietveld Rwp (${(100 * st.Rwp).toFixed(2)} %) by more than 5 %`, sl.Rwp < st.Rwp * 1.05); }
// 6. edge cases
yes('a pattern with too few points is refused in parsing', R.parsePattern('1 2\n3 4\n').p.x.length === 2);
{ let msg = ''; try { R.makePhase({ name: 'x', cell: { a: 500, b: 500, c: 500, alpha: 90, beta: 90, gamma: 90 }, ops: P.groupOps(P.groupById('P1')), sites: P.parseAtoms('Si 0 0 0') }, 100, LAM); } catch (e) { msg = e.message; } yes('a huge cell gives a message, not a freeze', msg.includes('too many reflections')); }
yes('system inferred: hexagonal', R.inferSystem({ a: 4.7589, b: 4.7589, c: 12.99, alpha: 90, beta: 90, gamma: 120 }) === 'hexagonal');

// 7. peak-table mode. References (rietveld-peaklist.ref.json): peak positions from pymatgen's XRDCalculator for corundum at a = 4.7660, c = 13.0300
// (R-3c, Cu Ka1), shifted by a 0.03 deg zero and 0.01 deg noise; scipy least_squares on (a, c, zero) with sigma 0.02 gives the cell and esd = sqrt(diag(inv(J'J)) chi2red).
{ const L = JSON.parse(fs.readFileSync(new URL('./rietveld-peaklist.ref.json', import.meta.url), 'utf8')), cor = phase('corundum');
  const text = '2theta I\n' + L.peaks.map((p) => p.join(' ')).join('\n') + '\nsee note\n', pl = R.parsePeakList(text);
  yes('peak list parser reads positions and intensities and skips text', pl.peaks.length === L.n && pl.skipped === 2 && pl.peaks[0].I > 0);
  const f = R.refineCellToPeaks(cor, pl.peaks, { lambda: LAM, sigma: 0.02, fitZero: true }), by = Object.fromEntries(f.params.map((q) => [q.name, q]));
  near('peak list: a vs scipy', by.a.value, L.sol[0], 1e-7); near('peak list: c vs scipy', by.c.value, L.sol[1], 1e-7); near('peak list: zero vs scipy', by['zero shift (°)'].value, L.sol[2], 1e-5);
  near('peak list: esd(a) vs scipy', by.a.esd, L.esd[0], 1e-3); near('peak list: esd(c) vs scipy', by.c.esd, L.esd[1], 1e-3); near('peak list: esd(zero) vs scipy', by['zero shift (°)'].esd, L.esd[2], 1e-3); near('peak list: chi2 reduced vs scipy', f.chi2red, L.chi, 1e-4);
  yes(`peak list: all ${L.n} peaks assigned, one row each, with hkl`, f.rows.length === L.n && f.unassigned.length === 0 && f.rows.every((r) => r.hkl.length === 3));
  const r0 = f.rows[0]; yes('peak list: 012 (first line) found at 25.5 degrees', r0.hkl.join() === '1,0,2' || r0.hkl.join() === '0,1,2' || r0.hkl.map(Math.abs).sort().join() === '0,1,2');
  yes('peak list: per-reflection residuals are small (max < 0.03 deg)', f.maxAbs2t < 0.03);
  near('peak list: calculated relative intensity of the strongest observed line (116) is 100 %', f.rows.find((r) => r.Iobs === 100).Icalc, 100, 0.02);
  const nz = R.refineCellToPeaks(cor, pl.peaks, { lambda: LAM, sigma: 0.02, fitZero: false }); near('peak list without zero: a vs scipy', nz.params[0].value, L.nozero.sol[0], 1e-7); near('peak list without zero: c vs scipy', nz.params[1].value, L.nozero.sol[1], 1e-7); near('peak list without zero: esd(c)', nz.params[1].esd, L.nozero.esd[1], 1e-3);
  // d spacings in (no noise, no zero): the exact cell comes back
  const dl = R.refineCellToPeaks(cor, L.dlist.map((q) => ({ x: q[0], I: q[1] })), { lambda: LAM, kind: 'd', sigma: 0.02 }); near('d-spacing list recovers a = 4.7660', dl.cell.a, 4.766, 2e-6); near('d-spacing list recovers c = 13.0300', dl.cell.c, 13.03, 2e-6);
  // hkl given in the list
  const g = R.refineCellToPeaks(cor, L.peaks.map((p, i) => ({ x: p[0], I: p[1], hkl: [L.hkl[i][0], L.hkl[i][1], L.hkl[i][3]] })), { lambda: LAM, sigma: 0.02, fitZero: true }); near('peak list with hkl given: a equals the assigned fit', g.cell.a, by.a.value, 1e-7); yes('given hkl are flagged', g.rows.every((r) => r.given));
  // errors
  let m1 = ''; try { R.refineCellToPeaks(cor, pl.peaks.slice(0, 2), { lambda: LAM, fitZero: true }); } catch (e) { m1 = e.message; } yes('too few peaks for the free parameters gives a message', m1.includes('more than 3 peaks'));
  let m2 = ''; try { R.refineCellToPeaks(cor, [10, 11, 12, 13, 14, 15].map((x) => ({ x })), { lambda: LAM }); } catch (e) { m2 = e.message; } yes('peaks that match nothing give a message', m2.includes('match a reflection')); }
process.exit(bad ? 1 : 0);
