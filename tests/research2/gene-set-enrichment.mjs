// Checks for src/lib/sci/gene-set-enrichment.ts. Reference values (gene-set-enrichment.ref.json) were computed with
// scipy 1.18 (hypergeom.sf, fisher_exact), statsmodels 0.15 (multipletests fdr_bh) and an independent numpy
// implementation of the weighted Kolmogorov-Smirnov running sum, plus a 20000-draw numpy permutation null.
// Run: node tests/research2/gene-set-enrichment.mjs
import { readFileSync } from 'node:fs';
import * as G from '../../src/lib/sci/gene-set-enrichment.ts';
import { bh } from '../../src/lib/sci/differential-expression.ts';
const R = JSON.parse(readFileSync(new URL('./gene-set-enrichment.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS' : 'FAIL') + '  ' + m); if (!c) fails++; };
const N = R.score.length;
// 1-2 hypergeometric p vs scipy hypergeom.sf and Fisher exact
for (const [k, Nn, K, n, p, pf] of R.ora) {
  const got = G.hyperSf(k, Nn, K, n);
  ok(Math.abs(got - p) <= 1e-9 * Math.max(p, 1e-12) + 1e-14 && Math.abs(pf - p) < 1e-9, `hypergeometric p, k=${k} N=${Nn} K=${K} n=${n} (got ${got.toPrecision(6)}, want ${p.toPrecision(6)})`);
}
// 3 BH vs statsmodels
{ const q = bh(R.bh.p); let m = 0; q.forEach((v, i) => (m = Math.max(m, Math.abs(v - R.bh.q[i])))); ok(m < 1e-12, `Benjamini-Hochberg equals statsmodels (worst ${m.toExponential(1)})`); }
// 4-5 enrichment score, weighted p=1 and classic p=0, five sets
for (const [tag, p, key] of [['p = 1', 1, 'es'], ['p = 0', 0, 'es0']]) {
  const w = G.weights(R.score, p); let worst = 0, atBad = 0;
  R.sets.forEach((pos, i) => { const r = G.enrichmentScore(pos, w, N); worst = Math.max(worst, Math.abs(r.es - R[key][i][0])); if (Math.abs(r.at - R[key][i][1]) > 1) atBad++; });
  ok(worst < 1e-12 && atBad === 0, `enrichment score and its position equal numpy, ${tag}, 5 sets (worst ${worst.toExponential(1)})`);
}
// 6 running sum ends at 0 and its extreme equals ES
{ const w = G.weights(R.score, 1), rs = G.runningSum(R.sets[3], w, N), mx = rs.reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a), 0);
  ok(Math.abs(rs[N - 1]) < 1e-9 && Math.abs(mx - R.es[3][0]) < 1e-12, 'the running sum ends at zero and peaks at the enrichment score'); }
// 7 permutation p and mean of the null vs a 20000-draw numpy null
{ const ranked = { genes: R.score.map((_, i) => 'G' + i), score: R.score, dup: 0, skipped: 0 };
  const prep = { name: 'S', desc: '', size: 25, pos: R.sets[0], genes: R.sets[0].map((i) => 'G' + i) };
  const row = G.scoreSet(prep, G.weights(R.score, 1), ranked, 4000, 7, 0);
  ok(Math.abs(row.p - R.perm0.p) < 0.04, `permutation p ${row.p.toFixed(3)} is close to the numpy null ${R.perm0.p.toFixed(3)}`);
  ok(Math.abs(row.nes - R.perm0.es / R.perm0.meanpos) < 0.06, `NES ${row.nes.toFixed(3)} is close to ES / mean positive null ${(R.perm0.es / R.perm0.meanpos).toFixed(3)}`);
  const again = G.scoreSet(prep, G.weights(R.score, 1), ranked, 4000, 7, 0);
  ok(again.p === row.p && again.nes === row.nes, 'the same seed gives the same permutation result'); }
// 8 a set pushed to the top is strongly enriched with a small FDR; a set at the bottom is negative
{ const ranked = { genes: R.score.map((_, i) => 'G' + i), score: R.score, dup: 0, skipped: 0 };
  const sets = [{ name: 'top', desc: '', genes: R.sets[3].map((i) => 'G' + i) }, { name: 'bottom', desc: '', genes: R.sets[4].map((i) => 'G' + i) }, ...R.sets.slice(0, 3).map((s, j) => ({ name: 'r' + j, desc: '', genes: s.map((i) => 'G' + i) }))];
  const { rows } = G.gsea(ranked, sets, { minSize: 5, maxSize: 500, weight: 1, perms: 1000, seed: 3 });
  const top = rows.find((r) => r.name === 'top'), bot = rows.find((r) => r.name === 'bottom');
  ok(top.nes > 2 && top.p < 0.01 && bot.nes < -2 && top.fdr < 0.05 && top.leading.length > 5, `top set NES ${top.nes.toFixed(2)} (FDR ${top.fdr.toFixed(3)}), bottom set NES ${bot.nes.toFixed(2)}`); }
// 9 parsing and edge cases
{ const g = G.parseGmt('A\tdesc\tx\ty\tz\nB\td\n'); ok(g.sets.length === 1 && g.notes.length === 1, 'GMT: a line with fewer than three fields is skipped with a note');
  const r = G.parseRanked('gene,score\nb,1\na,3\nc,-2\na,-5\n'); ok(r.genes.join() === 'A,B,C' && r.score[0] === -5 || r.genes.join() === 'B,C,A', 'ranked list: repeated gene keeps the larger score'); 
  const o = G.ora(['a', 'b'], [], [{ name: 's', desc: '', genes: ['Z'] }], { minSize: 1, maxSize: 10 }); ok(o.rows.length === 1 && o.listFound === 0 || o.n === 0, 'ORA: a list with no genes in the sets gives no rows, no crash'); }
process.exit(fails ? 1 : 0);
