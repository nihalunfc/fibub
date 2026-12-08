// Competing-risks checks against R cmprsk::cuminc (estimates, variances, Gray's test), survival::coxph (cause-specific
// Cox) and survival::survfit (composite Kaplan-Meier, naive 1 - KM). Reference values: competing-risks.ref.json.
import { readFileSync } from 'node:fs';
import * as C from '../../src/lib/sci/competing-risks.ts';
const R = JSON.parse(readFileSync(new URL('./competing-risks.ref.json', import.meta.url), 'utf8'));
const rows = readFileSync(new URL('./competing-risks.csv', import.meta.url), 'utf8').trim().split('\n').slice(1).map((l) => l.split(','));
let fails = 0;
const check = (ok, msg) => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const near = (a, b, t) => Math.abs(a - b) <= t * (1 + Math.abs(b));
const d = C.readData(rows, { time: 0, status: 1, group: 2, covs: [3], names: ['age'] });
check(d.groups.join() === 'New,Standard' && d.causes.join() === '1,2' && d.time.length === 240, 'reads time, status, group and a covariate');
const gs = d.groups.map((g) => { const i = d.group.map((x, k) => (x === g ? k : -1)).filter((k) => k >= 0); return C.steps(i.map((k) => d.time[k]), i.map((k) => d.status[k]), d.causes); });
const cmp = (cf, r) => { let me = 0, mv = 0; r.time.forEach((t, k) => { if (t === 0 || r.time.lastIndexOf(t) !== k) return; const i = cf.t.lastIndexOf(t); me = Math.max(me, Math.abs(cf.est[i] - r.est[k])); mv = Math.max(mv, Math.abs(cf.var[i] - r.var[k]) / (r.var[k] || 1)); }); return { me, mv }; };
for (const [gi, g] of d.groups.entries()) for (const [ci, c] of d.causes.entries()) { const x = cmp(C.cuminc(gs[gi], ci), R[`${g} ${c}`]); check(x.me < 1e-12 && x.mv < 1e-9, `${g}, cause ${c}: Aalen-Johansen estimate and variance equal cmprsk::cuminc at every time (ties included)`); }
{ const all = C.steps(d.time, d.status, d.causes), x = cmp(C.cuminc(all, 0), R['all 1 1']); check(x.me < 1e-12 && x.mv < 1e-9, 'all groups pooled, cause 1: equals cuminc'); }
{ const cf = C.cuminc(gs[0], 0), k = Math.floor(cf.t.length / 2), f = cf.est[k], se = cf.se[k], z = 1.959963984540054, e = (z * se) / (f * Math.abs(Math.log(f)));
  check(Math.abs(cf.lo[k] - Math.exp(-Math.exp(Math.log(-Math.log(f)) + e))) < 1e-12 && cf.lo[k] < f && f < cf.hi[k], 'log-log confidence band is the delta-method band for log(-log F)'); }
{ // composite KM
  const km = R.km, ids = km.strata.map((s, i) => (s === 'group=New' ? i : -1)).filter((i) => i >= 0), mine = C.kmAll(gs[0]); let ok = true;
  ids.forEach((i) => { const t = km.time[i]; const k = mine.t.lastIndexOf(t); ok = ok && Math.abs(mine.S[k] - km.surv[i]) < 1e-12; }); check(ok, 'composite (any event) Kaplan-Meier equals survfit'); }
{ const nk = R.naive, ids = nk.strata.map((s, i) => (s === 'group=Standard' ? i : -1)).filter((i) => i >= 0), mine = C.naiveKm(gs[1], 0); let ok = true;
  ids.forEach((i) => { const k = mine.t.lastIndexOf(nk.time[i]); ok = ok && Math.abs(1 - mine.est[k] - nk.surv[i]) < 1e-12; }); check(ok, 'naive 1 - KM (competing events as censored) equals survfit');
  const cf = C.cuminc(gs[1], 0), last = cf.est[cf.est.length - 1], nv = mine.est[mine.est.length - 1]; check(nv > last, `naive 1 - KM (${nv.toFixed(3)}) overestimates the cumulative incidence (${last.toFixed(3)})`); }
{ const g0 = C.grayTest(gs, 0), g1 = C.grayTest(gs, 1);
  check(Math.abs(g0.stat / R.tests[0][0] - 1) < 0.03 && Math.abs(g1.stat / R.tests[1][0] - 1) < 0.03 && g0.df === 1, `Gray's test: chi-square ${g0.stat.toFixed(2)} (cmprsk ${R.tests[0][0].toFixed(2)}) and ${g1.stat.toFixed(2)} (cmprsk ${R.tests[1][0].toFixed(2)}), within 3 %`);
  check(g0.p < 0.001 && g1.p < 0.02 && g1.p > 0.001, "Gray's test p values lead to the same conclusions as cmprsk"); }
{ const a = C.causeCox(d, 1, true, true), b = C.causeCox(d, 2, true, true);
  check(a.res.terms.every((t, i) => near(t.beta, (i === 0 ? -1 : 1) * R.cox1.coef[i], 1e-6) && near(t.se, R.cox1.se[i], 1e-5)) && b.res.terms.every((t, i) => near(t.beta, (i === 0 ? -1 : 1) * R.cox2.coef[i], 1e-6) && near(t.se, R.cox2.se[i], 1e-5)), 'cause-specific Cox hazard ratios (cause 1 and 2) equal survival::coxph with Efron ties (the group term has the opposite sign because R coded New = 1 and the tool takes New as the reference)'); }
{ const f = C.cuminc(gs[0], 0), g = C.atTimes(f, [10, 30]), a = f.est[f.t.lastIndexOf(10)] ?? 0; check(g[0].est >= 0 && g[1].est >= g[0].est && g[0].lo <= g[0].est, `cumulative incidence at fixed times is non-decreasing (${g[0].est.toFixed(3)} at 10, ${g[1].est.toFixed(3)} at 30)`); void a; }
{ let msg = ''; try { C.readData([['1', '0', 'a'], ['2', '0', 'a'], ['3', '0', 'a'], ['4', '0', 'a'], ['5', '0', 'a']], { time: 0, status: 1, group: 2, covs: [], names: [] }); } catch (e) { msg = e.message; } check(/No row has an event/.test(msg), 'edge case: no events at all gives a friendly message'); }
{ let msg = ''; try { C.readData([['1', '-1', 'a'], ['2', '1', 'a'], ['3', '1', 'a'], ['4', '1', 'a'], ['5', '1', 'a']], { time: 0, status: 1, group: 2, covs: [], names: [] }); } catch (e) { msg = e.message; } check(/Status must be/.test(msg), 'edge case: a negative status gives a friendly message'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
