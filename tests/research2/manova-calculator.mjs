// MANOVA checks against R manova() (balanced data) and statsmodels MANOVA with sum coding (unbalanced data); refs in manova-calculator.ref.json.
import { readFileSync } from 'node:fs';
import * as M from '../../src/lib/sci/manova-calculator.ts';
const REF = JSON.parse(readFileSync(new URL('./manova-calculator.ref.json', import.meta.url), 'utf8'));
const lines = readFileSync(new URL('./manova-calculator.csv', import.meta.url), 'utf8').trim().split('\n').slice(1).map((l) => l.split(','));
let fails = 0;
const check = (ok, msg) => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const near = (a, b, t = 1e-6) => Math.abs(a - b) <= t * (1 + Math.abs(b));
const mk = (rows, two) => ({ y: rows.map((r) => [+r[2], +r[3], +r[4]]), dvNames: ['maths', 'reading', 'science'], a: rows.map((r) => r[0]), b: two ? rows.map((r) => r[1]) : undefined, nameA: 'method', nameB: 'school' });
const one = M.manova(mk(lines, false)), two = M.manova(mk(lines, true));
const Rn = { Pillai: 0, Wilks: 1, 'Hotelling-Lawley': 2, Roy: 3 };
{ let ok = true; for (const [k, i] of Object.entries(Rn)) { const r = REF.R['one_' + k], s = one.terms[0].stats[i]; ok = ok && near(s.value, r[1], 1e-6) && near(s.F, r[2], 1e-6) && s.df1 === r[3] && near(s.df2, r[4], 1e-9) && near(s.p, r[5], 1e-4); }
  check(ok, 'one-way: Pillai, Wilks, Hotelling-Lawley and Roy with F, df and p equal R manova()'); }
{ // R's two-way tables are rows [Df, stat, F, numDf, denDf, p] per term
  let ok = true; const names = ['Pillai', 'Wilks', 'Hotelling-Lawley', 'Roy'];
  names.forEach((k, i) => { const r = REF.R['two_' + k]; for (let ti = 0; ti < 3; ti++) { const s = two.terms[ti].stats[i]; ok = ok && near(s.value, r[ti][1], 1e-6) && near(s.F, r[ti][2], 1e-6) && near(s.df2, r[ti][4], 1e-9) && near(s.p, r[ti][5], 1e-4); } });
  check(ok, 'balanced two-way (method, school, interaction): all four statistics, F and p equal R'); }
{ const drop = new Set(REF.dropped), ub = lines.filter((_, i) => !drop.has(i)), f = M.manova(mk(ub, true));
  const nm = ['C(method, Sum)', 'C(school, Sum)', 'C(method, Sum):C(school, Sum)'], st = ["Pillai's trace", "Wilks' lambda", 'Hotelling-Lawley trace', "Roy's greatest root"];
  let ok = true; nm.forEach((n, ti) => st.forEach((s, i) => { const r = REF.sm_unbal_two[n][s], m = f.terms[ti].stats[i]; ok = ok && near(m.value, r[0], 1e-6) && (i === 2 || (near(m.F, r[1], 1e-6) && near(m.p, r[4], 1e-4))); }));
  check(ok && !f.balanced, 'unbalanced two-way (Type III, sum coding) equals statsmodels MANOVA'); }
{ const u = one.terms[0].uni; check(u.every((r, i) => near(r.F, REF.uni[r.dv][0], 1e-9) && near(r.p, REF.uni[r.dv][1], 1e-6)), 'follow-up univariate F tests equal scipy f_oneway');
  check(u.every((r, i) => r.pAdj >= r.p - 1e-15 && r.pAdj <= 1) && near(Math.min(...u.map((r) => r.pAdj)), Math.min(1, 3 * Math.min(...u.map((r) => r.p))), 1e-12), 'Holm adjustment: smallest p is multiplied by the number of outcomes'); }
check(near(two.boxM.M, REF.box[0], 1e-8) && near(two.boxM.chi2, REF.box[1], 1e-8) && two.boxM.df === REF.box[2] && near(two.boxM.p, REF.box[3], 1e-6), `Box's M = ${two.boxM.M.toFixed(3)}, chi-square ${two.boxM.chi2.toFixed(2)} on ${two.boxM.df} df (numpy)`);
check(two.levene.every((l) => { const r = REF.levene_mean[l.dv]; return near(l.F, r[0], 1e-9) && near(l.p, r[1], 1e-6); }), 'Levene (mean-centred) per outcome equals scipy');
check(near(one.terms[0].canon[0].eigen, REF.eig[0], 1e-9) && near(one.terms[0].canon[1].eigen, REF.eig[1], 1e-8), 'discriminant eigenvalues of E^-1 H equal numpy');
{ const t = one.terms[0], v = t.rawCoef[0], s = one.scores[0].map((r) => r[0]), mean = s.reduce((a, b) => a + b, 0) / s.length;
  const E = one.E; const q = v.reduce((a, x, i) => a + x * v.reduce((b, y, j) => b + E[i][j] * y, 0), 0) / one.dfE;
  check(near(q, 1, 1e-9) && Math.abs(mean) < 1e-9, 'canonical function has pooled within-group variance 1 and mean-zero scores'); }
{ let msg = ''; try { M.manova({ y: [[1, 2], [2, 3], [3, 5], [4, 4]], dvNames: ['a', 'b'], a: ['x', 'x', 'x', 'x'] }); } catch (e) { msg = e.message; }
  check(/only one level/.test(msg), 'edge case: one group gives a friendly message'); }
{ let msg = ''; try { M.manova({ y: [[1, 2], [2, 4], [3, 6], [4, 8], [5, 10]], dvNames: ['a', 'b'], a: ['x', 'x', 'y', 'y', 'y'] }); } catch (e) { msg = e.message; }
  check(/singular|Not enough/.test(msg), 'edge case: perfectly related outcomes give a friendly message'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
