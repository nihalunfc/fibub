// Plate reader analysis checks against scipy / numpy: 4PL and 5PL standard curves (curve_fit, with and without weights),
// back-calculation, Z' factor and edge-effect statistics (Welch t, linregress), growth rate / lag / doubling time (sliding
// window polyfit), initial rates and Michaelis-Menten (curve_fit), robust outlier z-scores. Reference values and the
// inputs they were computed from (made-up example plates): plate-reader-analyser.ref.json.
import { readFileSync } from 'node:fs';
import * as P from '../../src/lib/sci/plate-reader-analyser.ts';
const R = JSON.parse(readFileSync(new URL('./plate-reader-analyser.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const check = (ok, msg) => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const rel = (a, b, t) => Math.abs(a - b) <= t * (1 + Math.abs(b));
const { x, y } = R.inputs.std;
for (const [key, ref] of Object.entries(R.fit)) {
  const [model, w] = key.split('|'); let c; try { c = P.fitCurve(x, y, model, w === 'none' ? 'none' : w === '1/y2' ? '1/y2' : '1/y'); } catch (e) { check(false, `${key}: ${e.message}`); continue; }
  const mine = [c.a, c.d, c.c, c.b, ...(model === '5PL' ? [c.g] : [])], ok = mine.every((v, i) => rel(v, ref.p[i], 2e-3)), sse = rel(c.sse, ref.sse, 1e-3);
  check(ok && sse, `${model} curve, weighting ${w}: parameters and weighted SSE equal scipy curve_fit (a ${c.a.toFixed(4)}, d ${c.d.toFixed(4)}, c ${c.c.toFixed(2)}, b ${c.b.toFixed(4)}${model === '5PL' ? ', g ' + c.g.toFixed(3) : ''})`);
  if (model === '4PL' && w === 'none') check(rel(c.se.a, ref.se[0], 2e-3) && rel(c.se.c, ref.se[2], 2e-3) && rel(c.se.b, ref.se[3], 2e-3), '4PL standard errors equal curve_fit');
}
{ const c = P.fitCurve(x, y, '4PL', 'none'); const bc = R.back.signals.map((s) => c.inv(s)); check(bc.every((v, i) => rel(v, R.back.conc[i], 1e-3)), 'back-calculated concentrations equal the 4PL inverse computed in python'); }
{ const c = P.fitCurve(x, y, '4PL', 'none'); const lo = Math.min(...y), hi = Math.max(...y); check(P.backCalc(c, hi * 1.5, lo, hi).status === 'off' || P.backCalc(c, hi * 1.5, lo, hi).status === 'above', 'a signal above the top of the curve is flagged, never NaN text') ; check(P.backCalc(c, c.d + 1, lo, hi).status === 'off', 'a signal beyond the upper asymptote is "off the curve"'); }
{ const z = P.zFactor(R.inputs.screen.pos, R.inputs.screen.neg), r = R.z; check(rel(z.zp, r.zp, 1e-9) && rel(z.sb, r.sb, 1e-9) && rel(z.mp, r.mp, 1e-9) && rel(z.sp, r.sp, 1e-9), `Z' factor ${z.zp.toFixed(4)}, signal to background and control means equal numpy`); }
{ const rows = 16, cols = 24, hits = new Set(R.inputs.screen.hits), v = new Float64Array(rows * cols).fill(NaN), lay = new Array(rows * cols).fill(undefined);
  for (const o of R.inputs.screen.samples) { if (!hits.has(o.w)) { v[o.w] = o.v; lay[o.w] = { kind: 'sample', name: 'S', dil: 1 }; } }
  const plate = { rows, cols, reads: 1, times: [0], hasTimes: false, v }, e = P.edgeEffect(plate, lay, v, ['sample']), r = R.edge;
  check(e.nEdge === r.n_edge && e.nInner === r.n_inner && rel(e.meanEdge, r.mean_edge, 1e-9) && rel(e.p, r.p, 1e-3) && rel(e.rowSlope, r.row_slope, 1e-6) && rel(e.rowP, r.row_p, 1e-4) && rel(e.colSlope, r.col_slope, 1e-6), `edge effect: Welch p ${e.p.toExponential(2)}, row and column trend equal scipy (ttest_ind, linregress)`); }
R.growth.forEach((ref, i) => { const wl = R.inputs.growth.wells[i], g = P.growth(R.inputs.growth.t, wl.y, { window: 5, minY: 0.005 }); check(g.ok && rel(g.mu, ref.mu, 1e-9) && rel(g.doubling, ref.doubling, 1e-9) && rel(g.lag, ref.lag, 1e-7) && rel(g.t1, ref.t1, 1e-9) && rel(g.ymax, ref.ymax, 1e-9), `growth well ${i + 1}: mu ${g.mu.toFixed(4)} per h, doubling ${g.doubling.toFixed(3)} h, lag ${g.lag.toFixed(3)} h equal the numpy sliding-window polyfit`); });
R.rate.forEach((ref, i) => { const wl = R.inputs.rate.wells[i], t = R.inputs.rate.t, a = P.steepestRate(t, wl.y, { window: 8 }), b = P.steepestRate(t, wl.y, { window: 8, range: [0, 5] }); if (i < 3) check(rel(a.slope, ref.steepest, 1e-9) && rel(a.t1, ref.start, 1e-9) && rel(b.slope, ref.range_slope, 1e-9) && rel(b.r2, ref.range_r2, 1e-9), `rate well ${i + 1}: steepest stretch and fixed 0 to 5 min slope (${b.slope.toExponential(3)}) equal numpy polyfit`); });
{ const m = P.michaelisMenten(R.mm.s, R.mm.v); check(rel(m.vmax, R.mm.vmax, 1e-4) && rel(m.km, R.mm.km, 1e-3) && rel(m.seV, R.mm.se[0], 1e-3), `Michaelis-Menten fit: Vmax ${m.vmax.toFixed(5)}, Km ${m.km.toFixed(4)} equal curve_fit`); }
// pIC50 and many-plate Z' (reference: scipy brentq on the python 5PL, numpy for the three made-up plates)
{ const c5 = P.fitCurve(x, y, '5PL', 'none'), p5 = P.potency(c5, 'uM'); check(rel(p5.ic50, R.potency.ic50_5pl, 2e-3) && rel(p5.pic50, R.potency.pic50_5pl_uM, 2e-3) && p5.halfPoint, `5PL IC50 is the half-response concentration (${p5.ic50.toFixed(2)}), pIC50 ${p5.pic50.toFixed(3)} equals scipy`);
  const c4 = P.fitCurve(x, y, '4PL', 'none'), p4 = P.potency(c4, 'nM'); check(rel(p4.ic50, R.potency.c4, 2e-3) && rel(p4.pic50, R.potency.pic50_4pl_nM, 2e-3) && rel(p4.pic50Se, R.potency.pic50_4pl_se, 2e-3), `4PL pIC50 ${p4.pic50.toFixed(3)} and its SE from the SE of c equal the delta method in python`);
  check(Math.abs(P.potency(c4, 'uM').pic50 - p4.pic50 + 3) < 1e-9 && Math.abs(P.potency(c4, 'M').pic50 - p4.pic50 + 9) < 1e-9, 'pIC50 shifts by 3 per thousand-fold unit change'); }
{ const lay = new Array(96).fill(undefined); for (let r = 0; r < 8; r++) { lay[r * 12] = { kind: 'pos', name: 'P', dil: 1 }; lay[r * 12 + 11] = { kind: 'neg', name: 'N', dil: 1 }; }
  const set = P.parsePlateSet(R.multi.text, 8, 12), zs = P.zPerPlate(set, lay, { subtractBlank: false, exclude: new Set() });
  check(zs.length === 3 && zs.map((z) => z.plate).join() === 'P1,P2,P3', 'three plates are read from a long table');
  check(zs.every((z) => rel(z.z.zp, R.multi.stats[z.plate].z, 1e-9) && rel(z.window, R.multi.stats[z.plate].window, 1e-9) && rel(z.cvPos, R.multi.stats[z.plate].cvp, 1e-9) && rel(z.cvNeg, R.multi.stats[z.plate].cvn, 1e-9)), `Z', window and CV per plate equal numpy (${zs.map((z) => z.z.zp.toFixed(3)).join(', ')})`);
  const grid = (pl) => { const m = set.values.get(pl); let s = `Plate: ${pl}\n\t${Array.from({ length: 12 }, (_, i) => i + 1).join('\t')}\n`; for (let r = 0; r < 8; r++) s += String.fromCharCode(65 + r) + '\t' + Array.from({ length: 12 }, (_, c) => m.get(r * 12 + c)).join('\t') + '\n'; return s; };
  const g = P.zPerPlate(P.parsePlateSet(grid('P1') + '\n' + grid('P2'), 8, 12), lay, { subtractBlank: false, exclude: new Set() }); check(g.length === 2 && rel(g[1].z.zp, R.multi.stats.P2.z, 1e-9), 'the same plates pasted as grids with "Plate:" lines give the same Z\''); 
  let m = ''; try { P.parsePlateSet('hello', 8, 12); } catch (e) { m = e.message; } check(/No plates found/.test(m), 'text that is not plates gives a friendly message'); }
{ // replicate statistics and outlier flagging
  const lay = R.outlier.vals.map(() => ({ kind: 'sample', name: 'A', dil: 1 })), v = Float64Array.from(R.outlier.vals), st = P.replicateStats(lay, v, { cvMax: 20, zMax: 3.5, exclude: new Set() })[0];
  check(st.flagged.length === 1 && st.flagged[0] === 4 && R.outlier.z[4] > 3.5 && st.n === 4, `the outlier (modified z ${R.outlier.z[4].toFixed(1)}) is flagged and left out of the replicate mean`); }
{ const e = P.examples()[0], pl = P.parsePlates(e.text), lay = P.layoutFromCsv(e.layout, pl.rows, pl.cols), a = P.standardCurve(pl, lay, { mode: 'last' }, { model: '4PL', weighting: 'none', subtractBlank: true, cvMax: 20, zMax: 3.5, exclude: new Set() });
  check(rel(a.curve.c, R.fit['4PL|none'].p[2], 1e-4) && a.samples.length === 40 && a.stds.length === 7 && Math.abs(a.samples[0].final - a.samples[0].conc) < 1e-9, 'example plate end to end: 7 standards, 40 samples, curve equal to the python fit, dilution factor applied');
  const s2 = a.samples.find((s) => s.name === 'S21'); check(s2.dil === 10 && Math.abs(s2.final - 10 * s2.conc) < 1e-9, 'dilution factor multiplies the back-calculated concentration'); }
{ const g = 'Time (min): 5\n\t1\t2\t3\nA\t0.1\t0.2\t0.3\nB\t0.4\t0.5\t0.6\n\nTime (min): 10\n\t1\t2\t3\nA\t0.2\t0.3\t0.4\nB\t0.5\t0.6\t0.7\n', pl = P.parsePlates(g); check(pl.rows === 8 && pl.cols === 12 && pl.reads === 2 && pl.hasTimes && pl.times.join() === '5,10' && P.valueAt(pl, 14, 1) === 0.7, 'reads two grid blocks with time headers as a kinetic series'); }
{ const l = 'Well,Time,OD\nA1,0,0.1\nA2,0,0.2\nB1,0,0.3\nA1,10,0.4\nA2,10,0.5\nB1,10,0.6\n', pl = P.parsePlates(l); check(pl.reads === 2 && P.valueAt(pl, 0, 1) === 0.4 && P.valueAt(pl, 12, 0) === 0.3 && pl.times.join() === '0,10', 'reads a long table (Well, Time, OD)'); }
{ const pl = P.parsePlates(P.examples()[1].text); check(pl.rows === 16 && pl.cols === 24, 'a 16 by 24 grid is read as a 384-well plate'); }
{ const e = P.examples()[0], pl = P.parsePlates(e.text), lay = P.layoutFromCsv(e.layout, pl.rows, pl.cols), back = P.layoutFromCsv(P.layoutToCsv(lay, pl.cols), pl.rows, pl.cols); check(JSON.stringify(back) === JSON.stringify(lay), 'layout CSV round trip keeps every well'); }
for (const [fn, re, what] of [
  [() => P.parsePlates('hello world'), /No plate found/, 'text that is not a plate'],
  [() => { const e = P.examples()[0], pl = P.parsePlates(e.text); return P.standardCurve(pl, new Array(96).fill(undefined), { mode: 'last' }, { model: '4PL', weighting: 'none', subtractBlank: true, cvMax: 20, zMax: 3.5, exclude: new Set() }); }, /Label some wells as Standard/, 'no standards labelled'],
  [() => P.fitCurve([1, 2, 3], [1, 2, 3], '4PL'), /needs at least 5 different standard concentrations/, 'too few standards for a 4PL'],
  [() => { const e = P.examples()[1], pl = P.parsePlates(e.text), lay = P.layoutFromCsv(e.layout, pl.rows, pl.cols).map((d) => (d?.kind === 'pos' ? undefined : d)); return P.screen(pl, lay, { mode: 'last' }, { subtractBlank: false, zMin: 3, exclude: new Set() }); }, /positive-control and two negative-control/, 'no positive controls'],
  [() => { const e = P.examples()[0], pl = P.parsePlates(e.text); return P.kinetics(pl, new Array(96).fill(undefined), { mode: 'growth', window: 5, minY: 0.005, subtractBlank: true, exclude: new Set() }); }, /at least 4 reads/, 'one read only for kinetics'],
]) { let m = ''; try { fn(); } catch (e) { m = e.message; } check(re.test(m), `edge case: ${what} gives a friendly message`); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
