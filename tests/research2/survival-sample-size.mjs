// Survival sample-size checks against independent python (scipy) implementations of the Schoenfeld and Freedman formulas, the
// closed-form and numerically integrated event probabilities, the one-sample log-rank sample size, and a Monte Carlo log-rank
// simulation of the designed trial. References: survival-sample-size.ref.json (computed with numpy/scipy).
import { readFileSync } from 'node:fs';
import * as S from '../../src/lib/sci/survival-sample-size.ts';
const R = JSON.parse(readFileSync(new URL('./survival-sample-size.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const check = (ok, msg) => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const rel = (a, b) => Math.abs(a - b) / Math.abs(b);
const base = { hazard: S.expHazard(Math.log(2) / 12), hr: 0.7, k: 1, alpha: 0.05, sides: 2, power: 0.8, method: 'schoenfeld', accrual: 12, total: 30, dropout: 0, competing: 0, margin: 1 };
check(R.schoenfeld.every((c) => rel(S.eventsSchoenfeld(c.hr, c.k, { alpha: c.alpha, sides: c.sides, power: c.power }, c.hr0), c.events) < 1e-9), `Schoenfeld events for ${R.schoenfeld.length} designs (incl. non-inferiority margins) equal python`);
check(Math.ceil(S.eventsSchoenfeld(0.7, 1, { alpha: 0.05, sides: 2, power: 0.8 })) === 247, 'HR 0.7, 80 % power, two-sided 5 %: 247 events (the classic number)');
check(R.freedman.every((c) => rel(S.eventsFreedman(c.hr, c.k, { alpha: c.alpha, sides: 2, power: c.power }), c.events) < 1e-9), 'Freedman events for 3 designs equal python');
R.exp.forEach((c, i) => {
  const d = { ...base, hazard: S.expHazard(Math.log(2) / c.median), hr: c.hr, k: c.k, accrual: c.A, total: c.T, dropout: c.eta, competing: c.hc }, r = S.design(d);
  check(rel(r.pControl, c.pc) < 1e-4 && rel(r.pTreat, c.pt) < 1e-4 && rel(r.nTotal, c.n) < 1e-4 && rel(r.inflation, c.infl) < 1e-4, `exponential case ${i + 1} (median ${c.median}, HR ${c.hr}, k ${c.k}, accrual ${c.A}, dropout ${c.eta}, competing ${c.hc}): event chances, patients and competing inflation equal python`);
});
const pieces = S.parseHazard(R.pieces.map((p) => p.join(', ')).join('\n'));
R.pw.forEach((c, i) => { const r = S.design({ ...base, hazard: pieces, hr: c.hr, k: c.k, accrual: c.A, total: c.T, dropout: c.eta }); check(rel(r.pControl, c.pc) < 1e-4 && rel(r.pTreat, c.pt) < 1e-4 && rel(r.nTotal, c.n) < 1e-4, `piecewise-exponential case ${i + 1}: event chances and patients equal scipy double integral`); });
R.one.forEach((c, i) => {
  const o = { hazard: S.expHazard(c.lam0), hr: c.hr, alpha: c.alpha, sides: c.sides, power: c.power, accrual: c.A, total: c.T, dropout: c.eta }, r = S.oneSample(o);
  check(rel(r.expectedEventsH0, c.E0) < 1e-9 && rel(r.n, c.n) < 1e-4 && Math.abs(S.oneSamplePower(o, c.n) - c.power) < 1e-4, `one-sample log-rank case ${i + 1}: expected events, patients and power equal python`);
});
{ const r = S.design(base), p = S.powerForN(base, r.nTotal); check(Math.abs(p.power - 0.8) < 1e-6 && Math.abs(p.events - r.events) < 1e-6, 'power for the designed N returns the target power (round trip)'); }
{ const s = R.sim, r = S.design({ ...base, hazard: S.expHazard(Math.log(2) / s.median), accrual: s.A, total: s.T }), pw = S.powerForN(base, s.n).power;
  check(Math.abs(s.power - pw) < 0.03 && Math.abs(r.nTotalCeil - s.n) <= 2, `Monte Carlo log-rank power at ${s.n} patients is ${s.power} (${s.reps} runs) against the formula ${pw.toFixed(3)}`); }
{ const a = S.design({ ...base, sides: 2 }), b = S.design({ ...base, k: 2 }); check(b.events > a.events && S.design({ ...base, hr: 0.5 }).events < a.events, 'more unequal allocation or a weaker effect needs more events'); }
for (const [bad, re] of [[{ hr: 1 }, /exactly 1/], [{ accrual: 40 }, /accrual/], [{ margin: 1.3, sides: 2, hr: 1 }, /one-sided/], [{ margin: 1.3, sides: 1, hr: 1.4 }, /better side/]]) {
  let msg = ''; try { S.design({ ...base, ...bad }); } catch (e) { msg = e.message; } check(re.test(msg), `edge: ${JSON.stringify(bad)} gives a friendly message`);
}
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
