// Aligned rank ANOVA: checks against statsmodels (Type III ANOVA on aligned ranks with sum contrasts), classical marginal-mean alignment for a balanced 2x2x2 design, a manual mixed-design ANOVA, and exact rank identities.
import { readFileSync } from 'node:fs';
import * as A from '../../src/lib/sci/aligned-rank-anova.ts';
const REF = JSON.parse(readFileSync(new URL('./aligned-rank-anova.ref.json', import.meta.url), 'utf8'));
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const near = (a, b, t) => Math.abs(a - b) <= t * (1 + Math.abs(b));
const cols = (rows, k) => Array.from({ length: k }, (_, j) => rows.map((r) => String(r[j])));
// 1. unbalanced 2 x 3
{ const rows = REF.unb.rows, res = A.artAnova({ y: rows.map((r) => r[2]), factors: cols(rows, 2), names: ['A', 'B'] });
  for (const term of ['A', 'B', 'A × B']) { const g = res.rows.find((r) => r.term === term), w = REF.unb.res[term];
    check(near(g.F, w.F, 1e-8) && near(g.p, w.p, 1e-6) && g.df1 === w.df1 && g.df2 === w.df2 && near(g.etaP, w.etap, 1e-8), `unbalanced 2x3, ${term}: F ${g.F.toFixed(4)} p ${g.p.toExponential(3)} (statsmodels Type III on aligned ranks)`); }
  check(!res.balanced && near(res.rows[0].sumAligned, REF.unb.res.A.sumal, 1e-8), 'unbalanced design is flagged; aligned values need not sum to 0');
  const c = res.contrasts.B.find((x) => x.level1 === 'b1' && x.level2 === 'b2'), w = REF.unb.con[0];
  check(near(c.diff, w.diff, 1e-8) && near(c.se, w.se, 1e-8) && near(c.p, w.p, 1e-7), `ART-C contrast b1 - b2: diff ${c.diff.toFixed(3)}, SE ${c.se.toFixed(3)}, p ${c.p.toFixed(4)}`);
  const hs = res.contrasts.B.map((x) => x.pHolm); check(REF.unb.con.every((w, i) => near(res.contrasts.B[i].pHolm, w.pholm, 1e-7)) && hs.every((v) => v <= 1), 'Holm adjusted p values for the 3 pairs of B'); }
// 2. balanced 2x2x2 against classical alignment (inclusion-exclusion of marginal means)
{ const rows = REF.bal.rows, res = A.artAnova({ y: rows.map((r) => r[3]), factors: cols(rows, 3), names: ['A', 'B', 'Cc'] });
  const ok = Object.entries(REF.bal.res).every(([t, w]) => { const g = res.rows.find((r) => r.term === t); return near(g.F, w.F, 1e-8) && near(g.p, w.p, 1e-6) && g.df2 === w.df2; });
  check(ok && res.rows.length === 7, 'balanced 2x2x2: all 7 effects equal the classical alignment and statsmodels');
  check(res.balanced && res.rows.every((r) => Math.abs(r.sumAligned) < 1e-8 && r.maxOtherF < 1e-8), 'balanced: aligned values sum to 0 and the other effects are fully removed (F about 0)'); }
// 3. mixed design (2 groups x 3 repeated measures)
{ const rows = REF.mix.rows, res = A.artAnova({ y: rows.map((r) => r[3]), factors: [rows.map((r) => r[0]), rows.map((r) => r[2])], names: ['G', 'W'], within: 1, subject: rows.map((r) => r[1]) });
  check(Object.entries(REF.mix.res).every(([t, w]) => { const g = res.rows.find((r) => r.term === t); return near(g.F, w.F, 1e-8) && near(g.p, w.p, 1e-6); }), `mixed design: G, W and G x W equal the classical split-plot ANOVA on aligned ranks (G F ${res.rows[0].F.toFixed(3)})`);
  check(res.rows.find((r) => r.term === 'G').df2 === 10 && res.rows.find((r) => r.term === 'W').df2 === 20, 'mixed design: error df 10 for the group effect, 20 for within effects'); }
// 4. ranks and edge cases
check(JSON.stringify(A.midranks([3, 1, 3, 2])) === '[3.5,1,3.5,2]', 'tied values get average ranks');
{ let m = ''; try { A.artAnova({ y: [1, 2, 3, 4, 5, 6], factors: [['a', 'a', 'a', 'b', 'b', 'b'], ['x', 'x', 'x', 'x', 'x', 'y']], names: ['A', 'B'] }); } catch (e) { m = e.message; } check(/no rows/.test(m), 'an empty cell gives a friendly message'); }
{ // two groups, one factor: the ART F equals the Kruskal-Wallis style rank ANOVA exactly
  const y = [1.1, 2.3, 0.7, 5.2, 4.8, 6.1, 3.3, 7.7], g = ['a', 'a', 'a', 'a', 'b', 'b', 'b', 'b'], r = A.artAnova({ y, factors: [g], names: ['G'] }).rows[0];
  const z = A.midranks(y), ma = z.slice(0, 4).reduce((s, v) => s + v, 0) / 4, mb = z.slice(4).reduce((s, v) => s + v, 0) / 4, gm = 4.5, ssb = 4 * ((ma - gm) ** 2 + (mb - gm) ** 2), sst = z.reduce((s, v) => s + (v - gm) ** 2, 0), F = ssb / ((sst - ssb) / 6);
  check(near(r.F, F, 1e-10), 'one factor: aligned ranks are the plain ranks, so F is the one-way ANOVA on ranks'); }
console.log(fails ? `${fails} of ${n} FAILED` : `all ${n} passed`); process.exit(fails ? 1 : 0);
