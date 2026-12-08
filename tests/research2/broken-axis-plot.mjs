// Checks src/lib/sci/broken-axis-plot.ts against numpy/scipy (Kaplan-Meier, log-rank, t intervals) and exact layout arithmetic.
import { readFileSync } from 'node:fs';
import * as L from '../../src/lib/sci/broken-axis-plot.ts';
const R = JSON.parse(readFileSync(new URL('./broken-axis-plot.ref.json', import.meta.url)));
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
const close = (a, b, rel = 1e-9, abs = 1e-12) => Math.abs(a - b) <= abs + rel * Math.abs(b);
const grp = (k) => ({ name: k, time: R[k][0], event: R[k][1].map((e) => e === 1) });
const A = grp('A'), B = grp('B'), C = grp('C');
// 1 KM curve and log-log Greenwood limits
const fA = L.kmFit(A.time, A.event);
ok(R.kmA.every(([t, s, lo, hi], i) => close(fA.t[i + 1], t) && close(fA.s[i + 1], s) && close(fA.lo[i + 1], lo, 1e-8) && close(fA.hi[i + 1], hi, 1e-8)) && fA.t.length === R.kmA.length + 1, `Kaplan-Meier estimate and log-log 95% limits equal numpy (${R.kmA.length} event times)`);
const fB = L.kmFit(B.time, B.event);
ok(R.kmB.every(([t, s], i) => close(fB.t[i + 1], t) && close(fB.s[i + 1], s)), 'second group Kaplan-Meier equals numpy');
ok(close(fA.median, R.medA), `median survival time ${fA.median} equals numpy`);
// 2-3 log-rank
const l2 = L.logRank([A, B]), l3 = L.logRank([A, B, C]);
ok(close(l2.chi2, R.lr2[0], 1e-9) && close(l2.p, R.lr2[2], 1e-7) && l2.df === 1, `log-rank, 2 groups: chi2 ${l2.chi2.toFixed(4)}, p ${l2.p.toExponential(3)} equal scipy`);
ok(close(l3.chi2, R.lr3[0], 1e-9) && close(l3.p, R.lr3[2], 1e-7) && l3.df === 2, 'log-rank, 3 groups equals numpy + scipy chi2');
// 4 summaries
const s = R.summ, sd = L.summary(s.v, 'mean', 'sd'), se = L.summary(s.v, 'mean', 'sem'), ci = L.summary(s.v, 'mean', 'ci95'), md = L.summary(s.v, 'median', 'none');
ok(close(sd.err, s.sd) && close(se.err, s.sem) && close(ci.err, s.ci, 1e-8) && close(md.center, s.med) && md.err === 0, 'SD, SEM, 95% CI (t) and median equal numpy/scipy');
// 5 axis layout
const ax = L.layoutAxis([{ lo: 0, hi: 25, share: 60 }, { lo: 250, hi: 330, share: 40 }], 300, 20, 12, () => 5);
ok(R.lay.every(([a, b, lo, hi], i) => close(ax[i].a, a) && close(ax[i].b, b) && close(ax[i].pos(hi), b) && close(ax[i].pos(lo), a)), 'two-segment layout: pixel positions and gap match the arithmetic');
const lg = L.layoutAxis([{ lo: 1, hi: 1000, share: 1, log: true }], 100, 0, 0, () => 5)[0];
ok(close(lg.pos(10), 100 - 100 / 3) && close(lg.pos(100), 100 - 200 / 3), 'log segment places 10 and 100 at 1/3 and 2/3');
ok(L.layoutAxis([{ lo: 0, hi: 10, share: 1, tick: 2.5 }], 100, 0, 0, () => 5)[0].ticks.join() === '0,2.5,5,7.5,10', 'own tick spacing 2.5 gives 0, 2.5, 5, 7.5, 10');
// 6 break suggestion
const sg = L.suggestBreaks([12.4, 14.1, 16.9, 301], 0);
ok(sg && sg.length === 2 && sg[0].hi >= 16.9 && sg[0].hi < 40 && sg[1].lo <= 301 && sg[1].lo > 100, 'suggested break sits in the empty stretch between 17 and 301');
ok(L.suggestBreaks([10, 11, 12, 13], 0) === null, 'no break suggested when values are close together');
// edge cases and drawing
ok(L.checkSegs([{ lo: 5, hi: 3, share: 1 }]).includes('"to" must be larger') && L.checkSegs([{ lo: 0, hi: 5, share: 1 }, { lo: 4, hi: 8, share: 1 }]).includes('overlap') && L.checkSegs([{ lo: 0, hi: 5, share: 1, log: true }]).includes('above 0'), 'bad segments give plain messages');
const rec = () => { const c = { clips: 0, rects: 0, texts: [] }; return { c, P: { line() {}, poly() { c.rects++; }, circle() {}, text(x, y, t) { c.texts.push(t); }, measure: (t, z) => t.length * z * 0.55, clip() { c.clips++; }, unclip() {} } }; };
{ const { c, P } = rec(); const r = L.drawBroken(P, { w: 400, h: 300, font: 12, kind: 'bar', axis: 'y', segs: [{ lo: 0, hi: 25, share: 60 }, { lo: 250, hi: 330, share: 40 }], breakStyle: 'slash', gap: 12, groups: [{ name: 'A', values: [10, 12, 14] }, { name: 'B', values: [300, 310, 290, 100] }], err: 'sd', points: true, center: 'mean', xy: [], km: [], kmCI: false, kmCensor: true, kmRisk: false, kmRiskEvery: 0, kmLogRank: false, xLabel: '', yLabel: 'y', title: '', grey: false, ink: '#000', muted: '#555', bg: '#fff' });
  ok(!r.error && c.clips === 2 && r.hidden === 1, 'bar chart with one break draws two clipped panels and counts the 1 value hidden inside the break'); }
{ const { P } = rec(); const r = L.drawBroken(P, { w: 400, h: 300, font: 12, kind: 'bar', axis: 'y', segs: [{ lo: 5, hi: 3, share: 1 }], breakStyle: 'slash', gap: 12, groups: [{ name: 'A', values: [1] }], err: 'none', points: false, center: 'mean', xy: [], km: [], kmCI: false, kmCensor: true, kmRisk: false, kmRiskEvery: 0, kmLogRank: false, xLabel: '', yLabel: '', title: '', grey: false, ink: '#000', muted: '#555', bg: '#fff' }); ok(r.error && r.error.includes('Segment 1'), 'drawing with bad segment returns a message, not a crash'); }
const pk = L.parseKM('time,status,arm\n5,1,A\n8,0,A\n3,1,B\n9,1,B'); ok(pk.groups.length === 2 && pk.groups[0].event[1] === false, 'survival paste: columns found by name');
process.exit(fail ? 1 : 0);
