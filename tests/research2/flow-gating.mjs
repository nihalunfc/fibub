// Checks src/lib/sci/flow-gating.ts: FCS files written by an independent Python writer (float, double, 16-bit integer;
// both byte orders; header or TEXT data offsets; log amplifier and gain), compensation, arcsinh and logicle against
// flowutils, gates against matplotlib's Path and numpy.
import { readFileSync } from 'node:fs';
import * as F from '../../src/lib/sci/flow-gating.ts';
const R = JSON.parse(readFileSync(new URL('./flow-gating.ref.json', import.meta.url)));
const file = (n) => new Uint8Array(readFileSync(new URL(`./flow-gating.${n}.fcs`, import.meta.url)));
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
const maxDiff = (a, b) => Math.max(...Array.from(a).map((x, i) => Math.abs(x - b[i])));
const maxRel = (a, b) => Math.max(...Array.from(a).map((x, i) => Math.abs(x - b[i]) / (Math.abs(b[i]) + 1e-9)));
const A = F.parseFcs(file('a')), B = F.parseFcs(file('b')), C = F.parseFcs(file('c'));
ok(A.version === 'FCS3.1' && A.n === 200 && A.chans.length === 3 && R.A.cols.every((c, i) => maxDiff(A.data[i], c) < 1e-3 * 2e5 * 1e-4), 'FCS 3.1 float little-endian: 200 events x 3 channels read exactly');
ok(B.version === 'FCS3.0' && B.n === 200 && B.chans[1].label === 'PE-A' && R.B.cols.every((c, i) => maxRel(B.data[i], c) < 1e-6), 'FCS 3.0 double big-endian with data offsets only in TEXT ($BEGINDATA): read exactly');
ok(C.version === 'FCS2.0' && R.C.cols.every((c, i) => maxRel(C.data[i], c) < 1e-5), 'FCS 2.0 16-bit integers: gain divided, log amplifier 10^(4x/R)*0.1 decoded, extra bits masked by $PnR');
ok(C.chans[3].time && !C.chans[0].fluor && C.chans[2].fluor, 'scatter, fluorescence and Time channels told apart');
// compensation
const cmp = F.compensate(A, A.spill);
ok(A.spill && A.spill.names.join() === 'FITC-A,PE-A' && cmp && maxDiff(cmp.data[1], R.A.comp[0]) < 0.05 && maxDiff(cmp.data[2], R.A.comp[1]) < 0.05, 'spillover matrix read from $SPILLOVER; compensation = observed x inverse(S) equals numpy');
const inv = F.invertMatrix(R.M); ok(inv && maxDiff(inv.flat(), R.Minv.flat()) < 1e-10, 'Gauss-Jordan inverse of a 5x5 equals numpy.linalg.inv');
// scales
const asy = F.scaleFn({ ...F.defaultScale(true), type: 'asinh', cofactor: 150 });
ok(maxDiff(R.xs.map(asy), R.asinh150) < 1e-12, 'arcsinh(x/150) equals numpy');
const lg = F.scaleFn(F.defaultScale(true)), lg2 = F.scaleFn({ ...F.defaultScale(true), m: 4.0, w: 1.0, a: 0.5 });
ok(maxDiff(R.xs.map(lg), R.logicle) < 1e-6, `logicle (T=262144, M=4.5, W=0.5, A=0) equals flowutils (max diff ${maxDiff(R.xs.map(lg), R.logicle).toExponential(1)})`);
ok(maxDiff(R.xs.map(lg2), R.logicle2) < 1e-6, 'logicle with M=4, W=1, A=0.5 (extra negative decades) equals flowutils');
ok(Math.abs(lg(262144) - 1) < 1e-9 && lg(0) > 0.05 && lg(0) < 0.2, 'logicle puts the top of the scale at 1 and zero near the lower end');
// gates
const dx = Array.from(cmp.data[1], asy_), dy = Array.from(cmp.data[2], asy_); function asy_(v) { return Math.asinh(v / 150); }
const sc = { ...F.defaultScale(true), type: 'asinh', cofactor: 150 };
const mk = (type, geo) => ({ id: 'g', name: 'g', parent: null, type, x: 'FITC-A', y: 'PE-A', xs: sc, ys: sc, ...geo });
const run = (g) => { const m = F.evaluateGates(A, cmp.data, [g]).get('g'); return { m, n: F.countMask(m) }; };
const pr = run(mk('poly', { pts: R.poly.poly }));
ok(pr.n === R.poly.count, `polygon gate count ${pr.n} equals matplotlib Path (${R.poly.count})`);
const st = F.channelStats(A.data[0], pr.m);
ok(st.count === R.poly.count && Math.abs(st.median - R.poly.median) < 1e-3 * R.poly.median && Math.abs(st.mean - R.poly.mean) < 1e-4 * R.poly.mean && Math.abs(st.cv - R.poly.cv) < 1e-4 * R.poly.cv, 'median, mean and CV of the gated events equal numpy');
ok(run(mk('rect', { box: { x0: -1, x1: 4, y0: 2, y1: 5.5 } })).n === R.rect.count, `rectangle gate count equals numpy (${R.rect.count})`);
ok(run(mk('ellipse', { box: { x0: -3, x1: 5, y0: 1, y1: 6 } })).n === R.ell.count, `ellipse gate count equals numpy (${R.ell.count})`);
// tree: child inside parent only
{ const gs = [mk('rect', { id: 'p', box: { x0: -1, x1: 4, y0: 2, y1: 5.5 } }), mk('rect', { id: 'c', parent: 'p', box: { x0: 0, x1: 4, y0: 0, y1: 6 } })]; const m = F.evaluateGates(A, cmp.data, gs); ok(F.countMask(m.get('c')) <= F.countMask(m.get('p')) && F.countMask(m.get('c')) > 0, 'a gate inside a gate counts only events that are also in its parent'); }
// the sample file round trips and has populations
const S = F.parseFcs(F.makeSampleFcs()); const comps = F.compensate(S, S.spill);
const gm = F.evaluateGates(S, comps.data, F.sampleGates()), tot = S.n;
const c = (id) => F.countMask(gm.get(id));
ok(S.n === 30000 && S.spill.names.length === 3 && c('g1') > 0.8 * tot && c('g2') > 0.4 * tot && c('g3') / c('g2') > 0.5 && c('g4') > 0 && c('g5') > 0, `synthetic sample parses back and the starting gates find populations (singlets ${c('g1')}, lymphocytes ${c('g2')}, CD3+ ${c('g3')})`);
// edge cases
let m1 = ''; try { F.parseFcs(new Uint8Array(100)); } catch (e) { m1 = e.message; } ok(m1.includes('FCS'), 'a file that is not FCS gives a friendly message');
let m2 = ''; try { const b = file('a').slice(0, 300); F.parseFcs(b); } catch (e) { m2 = e.message; } ok(m2.length > 10, 'a truncated file gives a friendly message');
ok(F.channelStats(new Float32Array([1, 2, 3]), new Uint8Array([0, 0, 0])).count === 0, 'an empty gate gives count 0 and no crash');
process.exit(fail ? 1 : 0);
