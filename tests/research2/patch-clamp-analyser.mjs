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
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
