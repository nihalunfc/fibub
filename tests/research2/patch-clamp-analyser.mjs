// Patch clamp analysis checks against numpy / scipy on the three made-up example recordings: baseline, leak line (polyfit),
// leak-subtracted peak current, reversal potential, G/Gmax Boltzmann fits for activation and inactivation (curve_fit),
// mono-exponential decay time constants (curve_fit), spike detection and its measures, input resistance and F-I gain
// (linregress) and the membrane time constant. All reference values: patch-clamp-analyser.ref.json (made by an independent numpy script).
import { readFileSync } from 'node:fs';
import * as P from '../../src/lib/sci/patch-clamp-analyser.ts';
const R = JSON.parse(readFileSync(new URL('./patch-clamp-analyser.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const check = (ok, msg) => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const rel = (a, b, t) => Math.abs(a - b) <= t * (1 + Math.abs(b));
const ex = Object.fromEntries(P.examples().map((e) => [e.id, e]));
const load = (id) => { const e = ex[id], rec = P.parseRecording(e.text); return { e, rec, cmd: P.commands(rec.sweeps.length, e.first, e.step) }; };
{ const { e, rec, cmd } = load('vc'), ref = R.vc;
  check(rec.sweeps.length === 15 && rec.t.length === 1000 && Math.abs(rec.dt - 0.05) < 1e-9 && rec.tHint === 's' && rec.unitHint === 'pA', 'parser: 15 sweeps, 1000 points, 0.05 ms steps, seconds read as ms, unit pA');
  const m = P.vcMeasure(rec, cmd, e.w, { leakBelow: -70 });
  check(m.rows.every((r, i) => rel(r.base, ref.base[i], 1e-9) && rel(r.ss, ref.ss[i], 1e-9)), 'baseline and steady-state current of every sweep equal numpy means');
  check(rel(m.leak.slope, ref.leak_slope, 1e-9) && rel(m.leak.intercept, ref.leak_intercept, 1e-9), `leak line from the sweeps at or below -70 mV equals numpy polyfit (slope ${m.leak.slope.toFixed(3)} pA/mV)`);
  check(m.rows.every((r, i) => rel(r.peakSub, ref.peak[i], 1e-9)), 'leak-subtracted peak current of every sweep equals the numpy running-mean extreme');
  const v = m.rows.map((r) => r.v), i = m.rows.map((r) => r.peakSub), rev = P.reversal(v, i);
  check(rel(rev, ref.rev, 1e-9), `reversal potential ${rev.toFixed(2)} mV equals the numpy zero crossing`);
  const c = P.conductance(v, i, rev), b = P.boltzmann(c.v, c.gn, 'activation');
  check(rel(c.gmax, ref.gmax, 1e-9) && rel(b.v50, ref.v50, 1e-4) && rel(b.k, ref.k, 1e-4), `activation Boltzmann V50 ${b.v50.toFixed(2)} mV, k ${b.k.toFixed(2)} mV equals scipy curve_fit`);
  check(rel(b.se.v50, ref.v50_se, 1e-3) && rel(b.se.k, ref.k_se, 1e-3) && rel(b.r2, ref.r2, 1e-6), 'Boltzmann standard errors and R squared equal curve_fit');
  const k = P.vcKinetics(rec, cmd, e.w, { from: 'peak', order: 1 });
  for (const [vv, tr] of Object.entries(ref.tau)) { const row = k.find((q) => q.v === Number(vv)); check(row.fit && rel(row.fit.tau[0], tr.tau, 1e-3) && rel(row.fit.c, tr.c, 2e-3) && rel(row.fit.a[0], tr.a, 2e-3), `decay at ${vv} mV: tau ${row.fit?.tau[0].toFixed(3)} ms equals curve_fit`); }
  const rs = P.vcMeasure(rec, cmd, e.w, { leakBelow: -70, rsMOhm: 10, compPct: 50 }).rows[7]; check(rel(rs.vErr, Math.abs(m.rows[7].peakSub) * 10 * 0.5 / 1000, 1e-12), 'series-resistance voltage error = current x Rs x (1 - compensation)');
}
{ const { e, rec, cmd } = load('inact'), ref = R.inact, m = P.vcMeasure(rec, cmd, e.w, { rel: 'steady' }), a = P.availability(m.rows.map((r) => r.v), m.rows.map((r) => r.peakSub)), b = P.boltzmann(a.v, a.gn, 'inactivation');
  check(a.gn.every((g, i) => rel(g, ref.gn[i], 1e-9)), 'normalised availability of every prepulse equals numpy');
  check(rel(b.v50, ref.v50, 1e-4) && rel(b.k, ref.k, 1e-4) && rel(b.se.v50, ref.v50_se, 1e-3) && rel(b.r2, ref.r2, 1e-6), `inactivation Boltzmann V50 ${b.v50.toFixed(2)} mV, k ${b.k.toFixed(2)} mV equals scipy curve_fit`);
}
{ const { e, rec, cmd } = load('cc'), ref = R.cc, o = { dvdt: 20, minAmp: 30, refractory: 1, ahpWin: 20 }, rows = P.ccAnalyse(rec, cmd, e.w, o);
  check(rows.every((r, i) => r.n === ref.rows[i].n && rel(r.dV, ref.rows[i].dv, 1e-9)), `spike counts per step (${rows.map((r) => r.n).join(', ')}) and steady voltage change equal the independent numpy detector`);
  let ok = true, nsp = 0; rows.forEach((r, i) => r.spikes.forEach((s, j) => { const q = ref.rows[i].spikes[j]; nsp++; ok = ok && rel(s.tThr, q.tthr, 1e-9) && rel(s.vThr, q.vthr, 1e-9) && rel(s.vPeak, q.vpeak, 1e-9) && rel(s.halfWidth, q.hw, 1e-9) && rel(s.maxUp, q.maxup, 1e-9) && rel(s.ahp, q.ahp, 1e-9); }));
  check(ok && nsp > 10, `threshold, peak, half-width, maximum rise rate and AHP of all ${nsp} spikes equal numpy`);
  const p = P.passive(rows);
  check(rel(p.rin, ref.rin, 1e-9) && rel(p.rinSe, ref.rin_se, 1e-6) && rel(p.r2, ref.rin_r2, 1e-9) && p.n === ref.rin_n, `input resistance ${p.rin.toFixed(1)} MOhm (SE ${p.rinSe.toFixed(1)}) equals scipy linregress`);
  check(rel(p.gain, ref.gain, 1e-9) && rel(p.gainR2, ref.gain_r2, 1e-9) && p.rheobase === ref.rheo, `F-I gain ${p.gain} Hz/pA and rheobase ${p.rheobase} pA equal linregress`);
  const mt = P.membraneTau(rec, 3, e.w); check(rel(mt.tau[0], ref.mtau.tau, 1e-3) && rel(mt.se.tau[0], ref.mtau.se, 5e-3), `membrane time constant ${mt.tau[0].toFixed(2)} ms equals curve_fit`);
}
{ // input formats
  const csv = 'time,s1,s2\n0,1,2\n1,1,2\n2,1,2\n3,1,2\n4,1,2\n5,1,2'; const r = P.parseRecording(csv); check(r.sweeps.length === 2 && r.t.length === 6 && r.names[0] === 's1', 'comma-separated recording with a header is read');
  const long = 'sweep,time (ms),current (pA)\n1,0,1\n1,1,2\n1,2,3\n1,3,4\n1,4,5\n1,5,6\n2,0,2\n2,1,3\n2,2,4\n2,3,5\n2,4,6\n2,5,7'; const l = P.parseRecording(long); check(l.sweeps.length === 2 && l.sweeps[1][5] === 7 && l.tHint === 'ms', 'long table (sweep, time, value) is read as two sweeps');
  const one = P.parseRecording('1\n2\n3\n4\n5\n6\n7', { dtMs: 0.1 }); check(one.sweeps.length === 1 && Math.abs(one.t[6] - 0.6) < 1e-12, 'a single column uses the sampling interval you give');
}
for (const [fn, re, what] of [
  [() => P.parseRecording(''), /Paste a recording/, 'empty text'],
  [() => P.parseRecording('a b c\nd e f'), /No numbers found/, 'text without numbers'],
  [() => P.parseRecording('1\n2\n3\n4\n5\n6'), /single column has no time axis/, 'one column and no sampling interval'],
  [() => { const { e, rec, cmd } = load('vc'); return P.vcMeasure(rec, cmd, e.w, { leakBelow: -85 }); }, /at least 2 sweeps/, 'leak subtraction with too few sweeps'],
  [() => { const { e, rec, cmd } = load('vc'); return P.vcMeasure(rec, cmd, { ...e.w, ts: 500 }, {}); }, /window is empty/, 'step window beyond the recording'],
  [() => P.boltzmann([1, 2, 3], [0, 0.5, 1], 'activation'), /at least 4 voltages/, 'Boltzmann with 3 points'],
  [() => P.commands(5, 0, 10, [1, 2]), /command list has 2 values/, 'a command list that is too short'],
  [() => P.expFit([0, 1, 2], [3, 2, 1], 1), /Need more than/, 'exponential with too few points'],
]) { let m = ''; try { fn(); } catch (e) { m = e.message; } check(re.test(m), `edge case: ${what} gives a friendly message`); }
check(Number.isNaN(P.reversal([1, 2, 3], [1, 2, 3])), 'edge case: an I-V curve that never crosses zero gives NaN, not a made-up number');
check(P.detectSpikes([0, 1, 2, 3, 4, 5], [0, 0, 0, 0, 0, 0], { dvdt: 20, minAmp: 30, refractory: 1, ahpWin: 5 }).length === 0, 'edge case: a flat trace has no spikes');
// ---------- opening real recording files (ABF 1, ABF 2, ATF, HEKA ASCII); references: pyabf 2.3.8 (and pyabf.ATF) reading the same bytes
// Fixtures in tests/fixtures/patch-clamp/ were written by make-fixtures.py from the documented header layouts, with made-up numbers.
import * as F from '../../src/lib/sci/instrument-files.ts';
{
  const D = new URL('../fixtures/patch-clamp/', import.meta.url), RF = JSON.parse(readFileSync(new URL('ref.json', D), 'utf8'));
  const raw = (n) => { const b = readFileSync(new URL(n, D)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); };
  const open = (n, buf) => F.readInstrumentFile(buf ?? raw(n), n);
  const worst = (f, r) => { let w = 0; for (let c = 0; c < r.channels; c++) for (let s = 0; s < r.sweeps; s++) f.sweep(c, s).forEach((v, i) => { w = Math.max(w, Math.abs(v - r.data[c][s][i]) / (1 + Math.abs(r.data[c][s][i]))); }); return w; };
  const msg = (fn) => { try { fn(); } catch (e) { return e.message; } return ''; };
  const same = (f, r) => f.sweeps === r.sweeps && f.points === r.points && f.channels.length === r.channels && Math.abs(f.rateHz - r.rate) <= 1 && f.channels.every((c, i) => c.name === r.names[i] && c.units === r.units[i]);

  { const f = open('ep2.abf'), r = RF.ep2, w = worst(f, r);
    check(f.kind === 'abf2' && same(f, r) && w < 1e-6, `ABF 2, 2 channels x 6 sweeps (scale factor, programmable gain, telegraph gain and offsets): every sample equals pyabf (worst relative gap ${w.toExponential(1)})`); }
  { const f = open('ep2f.abf'), r = RF.ep2f, w = worst(f, r); check(same(f, r) && w < 1e-6 && f.notes.some((n) => /32-bit floats/.test(n)), `ABF 2 with 32-bit float samples equals pyabf (${w.toExponential(1)}) and says the data is unscaled`); }
  { const f = open('ep1.abf'), r = RF.ep1, w = worst(f, r);
    check(f.kind === 'abf1' && same(f, r) && w < 1e-6 && Math.abs(f.dtMs - 0.05) < 1e-9, `ABF 1, 2 channels x 5 sweeps with a sampling sequence 0,3: names, units, 20 kHz and every sample equal pyabf (${w.toExponential(1)})`); }
  { const a = open('gf2.abf'), b = open('gf1.abf'), wa = worst(a, RF.gf2), wb = worst(b, RF.gf1);
    check(a.gapFree && b.gapFree && a.sweeps === 1 && b.sweeps === 1 && same(a, RF.gf2) && same(b, RF.gf1) && wa < 1e-6 && wb < 1e-6, `gap-free ABF 2 (nA) and ABF 1 (40 kHz) are one sweep each and equal pyabf (${wa.toExponential(1)}, ${wb.toExponential(1)})`); }
  { let bad = 0, n = 0;
    for (const [name, key, skip] of [['ep2.abf', 'ep2', 0], ['ep2f.abf', 'ep2f', 0], ['ep1.abf', 'ep1', 4]]) { const f = open(name), t = f.dacs[0]; for (let s = 0; s < f.sweeps; s++) { const w = F.epochWaveform(t, s, f.points); let k = 0; for (const [v, len] of RF[key].cmd[s]) for (let j = 0; j < len; j++, k++) if (k >= skip && !(skip && k >= 4 + 280) && ++n && Math.abs(w[k] - v) > 1e-5) bad++; } }
    check(bad === 0 && n > 3000, `epoch (protocol) table: the command waveform of all sweeps equals pyabf's sweepC (${n} samples compared; ABF 1 holding level is not read, so only the epochs are compared)`); }
  { const f = open('ep2.abf'), st = F.stepProtocol(f, [0, 1, 2, 3, 4, 5]);
    check(st && st.epoch === 'B' && Math.abs(st.tsMs - 2.2) < 1e-9 && Math.abs(st.teMs - 11.2) < 1e-9 && st.levels.join() === '-80,-70,-60,-50,-40,-30' && st.unit === 'mV' && st.varies, 'the step that changes from sweep to sweep is found: epoch B, 2.2 to 11.2 ms, -80 to -30 mV'); }
  { const f = open('ep.atf'), r = RF.atf; let w = 0; for (let c = 0; c < r.sweeps; c++) f.sweep(0, c).forEach((v, i) => { w = Math.max(w, Math.abs(v - r.data[c][i]) / (1 + Math.abs(v))); });
    check(f.kind === 'atf' && f.sweeps === r.sweeps && f.points === r.points && Math.abs(f.rateHz - r.rate) < 1e-6 && f.channels[0].units === 'pA' && Math.abs(f.dtMs - 0.05) < 1e-9 && w < 1e-6, `ATF text: 3 sweeps, 400 points, seconds read as 0.05 ms steps, pA, equals pyabf.ATF (${w.toExponential(1)})`); }
  { const a = open('ep.atf'), h = open('ep.asc'), r = F.toRecording(h, 0, [0, 1, 2]); let w = 0; for (let s = 0; s < 3; s++) r.rec.sweeps[s].forEach((v, i) => { w = Math.max(w, Math.abs(v - a.sweep(0, s)[i])); });
    check(h.kind === 'heka' && h.sweeps === 3 && r.unit === 'pA' && r.factor === 1e12 && Math.abs(r.rec.dt - 0.05) < 1e-9 && w < 1e-6, `HEKA ASCII (Time[s], Imon-1[A]): amperes become pA and seconds ms, equal to the same data as ATF (${w.toExponential(1)})`); }
  { const f = open('gf2.abf'), r = F.toRecording(f, 0, [0]), y = f.sweep(0, 0);
    check(r.factor === 1000 && r.unit === 'pA' && r.fromUnit === 'nA' && Math.abs(r.rec.sweeps[0][10] - y[10] * 1000) < 1e-9 && F.analysisUnit('V').factor === 1000 && F.analysisUnit('µA').factor === 1e6 && F.analysisUnit('furlong').dim === 'other', 'units are converted for the analysis: nA to pA (x 1000), V to mV, microamps; an unknown unit is left alone');
    const p = F.toRecording(open('gf2.abf'), 0, [0], { fromMs: 10, toMs: 20 }); check(p.rec.t[0] === 10 && p.rec.t.length === 200 && Math.abs(p.rec.sweeps[0][0] - y[200] * 1000) < 1e-9, 'a part of a gap-free recording (10 to 20 ms) is cut out with its own time axis'); }
  { const f = open('ep2.abf'), l = (t) => F.parseSweepList(t, 6);
    check(l('').join() === '0,1,2,3,4,5' && l('1-3, 5').join() === '0,1,2,4' && /outside the file/.test(msg(() => l('4-9'))) && /not a sweep number/.test(msg(() => l('x'))) && F.toRecording(f, 1, [0, 2]).rec.sweeps.length === 2 && F.toRecording(f, 1, [0, 2]).unit === 'mV', 'choosing sweeps ("1-3, 5") and a channel works; out-of-range and non-numeric lists give clear messages'); }
  { const f = open('cut2.abf');
    check(f.sweeps < 6 && f.sweeps >= 1 && f.notes.some((n) => /ends early/.test(n)), `a file that was cut short shows the ${f.sweeps} complete sweeps it holds and says it ends early`); }
  { const bytes = new Uint8Array(raw('ep2.abf')), mut = (fn) => { const c = bytes.slice(); fn(new DataView(c.buffer), c); return c.buffer; };
    const cases = [
      [open.bind(null, 'comp2.abf'), /data compression/, 'compressed ABF'],
      [() => open('x.abf', mut((dv) => dv.setUint16(30, 7, true))), /data format code 7/, 'unknown data format'],
      [() => open('x.abf', mut((dv, c) => { const A = dv.getUint32(92, true) * 512; dv.setFloat32(A + 40, 0, true); })), /scale factor of zero/, 'a channel scale factor of zero'],
      [() => open('x.abf', bytes.slice(0, 300).buffer), /shorter than an ABF header/, 'a file cut inside the header'],
      [() => open('x.abf', mut((dv) => { const S = dv.getUint32(316, true) * 512; dv.setInt32(S + 12, 150, true); })), /different lengths/, 'sweeps of different lengths'],
      [() => open('x.abf', new TextEncoder().encode('ABF2').buffer.slice(0).constructor === ArrayBuffer ? new Uint8Array([65, 66, 70, 50, 0, 0, 0, 0, 0, 0]).buffer : null), /shorter than an ABF header/, 'a bare signature'],
      [() => open('x.dat', new Uint8Array(200).buffer), /not an ABF file/, 'another binary format'],
      [() => open('x.abf', new ArrayBuffer(3)), /empty or far too short/, 'an empty file'],
      [() => open('x.txt', new TextEncoder().encode('ATF\t1.0\n2\t3\n"a=b"\n').buffer), /second line|column-name|header/, 'a text file with a damaged ATF header'],
      [() => open('x.asc', new TextEncoder().encode('Index;Time[s];Imon-1[A]\n0;0;1e-12\n1;0.001;2e-12\n2;0.0021;3e-12\n3;0.003;1e-12\n4;0.004;1e-12\n').buffer), /not evenly spaced/, 'a time column that is not evenly spaced'],
    ];
    for (const [fn, re, what] of cases) check(re.test(msg(fn)), `bad or unsupported file: ${what} gives a plain message (${msg(fn).slice(0, 60)}...)`); }
  // the whole analysis from a file equals the analysis of the pasted example
  { const ex2 = Object.fromEntries(P.examples().map((e) => [e.id, e])), e = ex2.vc, pasted = P.parseRecording(e.text);
    const f = open('vc-example.abf'), sw = f.sweeps === 15 ? [...Array(15).keys()] : [], st = F.stepProtocol(f, sw), r = F.toRecording(f, 0, sw).rec;
    const w = F.windowsFromStep(st, P.defaultWindows(r.t)), es = F.evenSteps(st.levels), cmd = P.commands(15, es.first, es.step);
    const wf = { ...w, avg: 0.2 }, we = { ...e.w, avg: 0.2 };  // wf: windows worked out from the file's protocol; we: the example's own windows
    const run = (rec, ww) => { const m = P.vcMeasure(rec, cmd, ww, { leakBelow: -70 }), v = m.rows.map((x) => x.v), ip = m.rows.map((x) => x.peakSub), rev = P.reversal(v, ip), c = P.conductance(v, ip, rev); return { m, rev, b: P.boltzmann(c.v, c.gn, 'activation') }; };
    const a = run(r, we), a0 = run(pasted, we), fw = run(r, wf);
    check(es.even && es.first === -80 && es.step === 10 && st.tsMs === 10 && st.teMs === 40 && st.preStartMs === 0.75 && Math.abs(fw.b.v50 - R.vc.v50) < 0.5 && Math.abs(fw.b.k - R.vc.k) < 0.5 && Math.abs(fw.rev - R.vc.rev) < 1, `the sodium example saved as ABF 2: commands -80 step 10 and step 10 to 40 ms come from the protocol, and with the windows worked out from it V1/2 is ${fw.b.v50.toFixed(2)} (pasted ${R.vc.v50.toFixed(2)}), k ${fw.b.k.toFixed(2)}, reversal ${fw.rev.toFixed(1)} mV`);
    check(a.m.rows.every((x, i) => Math.abs(x.peakSub - a0.m.rows[i].peakSub) < 0.1) && Math.abs(a.b.v50 - a0.b.v50) < 0.02 && Math.abs(a.rev - a0.rev) < 0.05, `with the same windows the file and the pasted text agree: peak currents of 15 sweeps within 0.1 pA (int16 step 0.03 pA), V1/2 ${a.b.v50.toFixed(3)} vs ${a0.b.v50.toFixed(3)}`);
    const k = P.vcKinetics(r, cmd, { ...w, skip: e.w.skip, peakLen: e.w.peakLen, ssLen: e.w.ssLen, avg: 0.2 }, { from: 'peak', order: 1 }); const row = k.find((q) => q.v === 0), k0 = P.vcKinetics(pasted, P.commands(15, e.first, e.step), e.w, { from: 'peak', order: 1 }).find((q) => q.v === 0);
    check(row.fit && Math.abs(row.fit.tau[0] - k0.fit.tau[0]) < 0.01, `the decay time constant at 0 mV from the file (${row.fit.tau[0].toFixed(3)} ms) equals the pasted one (${k0.fit.tau[0].toFixed(3)} ms)`);
    const g = open('cc-example.abf'), sc = [...Array(9).keys()], sp = F.stepProtocol(g, sc), rc = F.toRecording(g, 0, sc).rec, ec = ex2.cc, wc = F.windowsFromStep(sp, P.defaultWindows(rc.t)), ecs = F.evenSteps(sp.levels);
    const so = { dvdt: 20, minAmp: 30, refractory: 1, ahpWin: 20 }, rows = P.ccAnalyse(rc, P.commands(9, ecs.first, ecs.step), { ...wc, ssLen: ec.w.ssLen, skip: 0, peakLen: 0 }, so), rows0 = P.ccAnalyse(P.parseRecording(ec.text), P.commands(9, ec.first, ec.step), ec.w, so), pp = P.passive(rows), pp0 = P.passive(rows0);
    check(g.kind === 'abf1' && g.channels[0].units === 'mV' && sp.unit === 'pA' && ecs.first === -40 && ecs.step === 20 && rows.every((x, i) => x.n === rows0[i].n) && pp.rheobase === 40 && Math.abs(pp.rin - pp0.rin) < 0.5, `an ABF 1 current-clamp file gives the same spike counts per sweep (${rows.map((x) => x.n).join(',')}), rheobase 40 pA and input resistance ${pp.rin.toFixed(1)} MOhm (pasted ${pp0.rin.toFixed(1)})`); }
}

console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
