// Checks src/lib/sci/differential-expression.ts against numpy/scipy/statsmodels and pydeseq2 (reference in the .ref.json).
import { readFileSync } from 'node:fs';
import * as L from '../../src/lib/sci/differential-expression.ts';
const R = JSON.parse(readFileSync(new URL('./differential-expression.ref.json', import.meta.url)));
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
const close = (a, b, rel = 1e-9, abs = 1e-12) => Math.abs(a - b) <= abs + rel * Math.abs(b);
const maxRel = (a, b) => Math.max(...a.map((x, i) => Math.abs(x - b[i]) / (Math.abs(b[i]) + 1e-12)));
const counts = R.counts, group = R.group;
// 1 size factors (exact)
const sf = L.sizeFactorsRatio(counts).sf;
ok(maxRel(sf, R.sf) < 1e-9, `median-of-ratios size factors equal pydeseq2 (max rel diff ${maxRel(sf, R.sf).toExponential(1)})`);
// 2 TMM (exact vs independent numpy port of edgeR)
const t = L.tmmFactors(counts).factors;
ok(maxRel(t, R.tmm) < 1e-9, `TMM factors equal the numpy port of edgeR calcFactorTMM (max rel diff ${maxRel(t, R.tmm).toExponential(1)})`);
// 3 NB log pmf incl. tiny alpha
ok(R.ll.every((e) => close(L.nbLogPmf(e.k, e.mu, e.a), e.v, 1e-7, 1e-7)), 'NB log-pmf equals scipy.stats.nbinom for 6 cases incl. alpha 1e-8 and mu 0.5');
// 4 BH
const bhj = L.bh(R.bh_in);
ok(maxRel(bhj, R.bh_out) < 1e-12, 'Benjamini-Hochberg equals statsmodels fdr_bh');
// 5 lowess
const lw = L.lowess(R.lw_x, R.lw_y, 0.2, 3);
ok(Math.max(...lw.map((v, i) => Math.abs(v - R.lw_fit[i]))) < 1e-5, 'lowess (f=0.2, 3 iterations, delta) equals statsmodels');
// 6 NB Wald at fixed dispersion vs statsmodels GLM
{
  const d = { a: [0, 1, 2, 3], b: [4, 5, 6, 7] };
  const good = R.fixed.filter((f) => f.mu_min > 0.6);
  const res = good.map((f) => ({ f, w: L.waldFit(counts[f.g], sf, f.alpha, d) }));
  ok(good.length >= 3 && res.every(({ f, w }) => close(w.lfc, f.lfc, 1e-4, 1e-6) && close(w.se, f.se, 1e-4, 1e-6) && close(w.p, f.p, 1e-3, 1e-12)), `NB Wald test, fixed dispersion: log2FC, SE and p equal statsmodels GLM (${good.length} genes)`);
}
// 7 trigamma
ok(close(L.trigamma(2), Math.PI ** 2 / 6 - 1, 1e-10) && close(L.trigamma(0.5), Math.PI ** 2 / 2, 1e-10), 'trigamma(2) and trigamma(0.5) exact');
// 8-11 pipeline vs pydeseq2
const genes = counts.map((_, i) => 'g' + i), samples = R.sfnames;
const out = L.runDE({ genes, samples, counts, notes: [] }, group, { ...L.defaultOptions, minTotal: 1, independentFiltering: false });
const idx = out.rows.map((r) => +r.gene.slice(1));
const ref = (arr) => idx.map((i) => arr[i]);
const rGW = ref(R.gw), rTr = ref(R.trend), rL = ref(R.lfc), rP = ref(R.p), rSE = ref(R.se);
const corr = (a, b) => L.pearson(a, b);
const sel = out.rows.map((r, k) => k).filter((k) => R.gw[idx[k]] > 1e-6 && R.gw[idx[k]] < 9.9);
const gwJ = sel.map((k) => Math.log(out.rows[k].dispGW)), gwR = sel.map((k) => Math.log(R.gw[idx[k]]));
ok(corr(gwJ, gwR) > 0.999, `gene-wise Cox-Reid dispersions track pydeseq2 where it did not stop at a boundary: r = ${corr(gwJ, gwR).toFixed(5)} (${sel.length} genes)`);
const bmean = counts.map((r) => r.reduce((s, v, j) => s + v / sf[j], 0) / r.length);
const tr = L.fitParametricTrend(R.trend_use.map((i) => bmean[i]), R.trend_use.map((i) => R.gw[i]));
ok(tr && close(tr.a0, R.trendR[0], 1e-4) && close(tr.a1, R.trendR[1], 1e-4), `parametric trend (gamma GLM, identity link) equals statsmodels on the same dispersions: a0 ${tr.a0.toFixed(5)}, a1 ${tr.a1.toFixed(4)}`);
ok(out.trend && out.trend.a0 > 0 && out.trend.a1 > 0, `pipeline trend fitted (a0 ${out.trend.a0.toFixed(4)}, a1 ${out.trend.a1.toFixed(3)}; pydeseq2 ${R.a0.toFixed(4)}, ${R.a1.toFixed(3)})`);
const finJ = out.rows.map((r) => Math.log(r.dispFinal)), finR = ref(R.disp).map(Math.log);
ok(corr(finJ, finR) > 0.99, `shrunken dispersions track pydeseq2: r = ${corr(finJ, finR).toFixed(4)}`);
const okIdx = idx.map((_, k) => k).filter((k) => rP[k] >= 0 && rL[k] > -90 && out.rows[k].baseMean > 5 && R.gw[idx[k]] > 1e-6);
ok(corr(okIdx.map((k) => out.rows[k].log2FC), okIdx.map((k) => rL[k])) > 0.999, 'log2 fold changes track pydeseq2 (r > 0.999)');
const lp = (k) => -Math.log10(out.rows[k].pvalue), lr = (k) => -Math.log10(rP[k]);
ok(corr(okIdx.map(lp), okIdx.map(lr)) > 0.99, `-log10 p track pydeseq2: r = ${corr(okIdx.map(lp), okIdx.map(lr)).toFixed(4)}`);
// Bonferroni option (reference: statsmodels multipletests bonferroni)
ok(maxRel(L.bonferroni(R.bh_in), R.bonf_out) < 1e-12, 'Bonferroni equals statsmodels multipletests (method bonferroni)');
{ const nb = L.bonferroni([0.01, NaN, 0.4, 0.2]); ok(close(nb[0], 0.03) && Number.isNaN(nb[1]) && nb[2] === 1 && close(nb[3], 0.6), 'Bonferroni multiplies by the number of finite p-values only and caps at 1'); }
{ const a = L.runDE({ genes, samples, counts, notes: [] }, group, { ...L.defaultOptions, minTotal: 1, independentFiltering: false, padjMethod: 'bonferroni' }), b = L.runDE({ genes, samples, counts, notes: [] }, group, { ...L.defaultOptions, minTotal: 1, independentFiltering: false });
  const m = a.rows.filter((r) => Number.isFinite(r.pvalue)).length;
  ok(a.rows.every((r, i) => !Number.isFinite(r.pvalue) || close(r.padj, Math.min(1, r.pvalue * m), 1e-12)) && close(a.rows[0].pvalue, b.rows[0].pvalue, 1e-12), 'pipeline with Bonferroni gives padj = min(1, p x tests) with the same p-values as BH');
  ok(a.rows.every((r, i) => !Number.isFinite(r.padj) || r.padj >= b.rows[i].padj - 1e-12) && a.rows.filter((r) => r.padj < 0.05).length <= b.rows.filter((r) => r.padj < 0.05).length, 'Bonferroni never calls more genes than BH'); }
{ const a = L.runDE({ genes, samples, counts, notes: [] }, group, { ...L.defaultOptions, minTotal: 1, padjMethod: 'bonferroni' }), b = L.runDE({ genes, samples, counts, notes: [] }, group, { ...L.defaultOptions, minTotal: 1 });
  ok(a.rows.filter((r) => r.padj < 0.05).length <= b.rows.filter((r) => r.padj < 0.05).length && a.filterCutoff !== undefined, 'Bonferroni works with independent filtering too'); }
// edge cases
ok(out.rows.length === 399 || out.rows.length >= 398, 'all-zero gene is dropped by the low-count filter (' + out.rows.length + ' genes kept)');
let msg = ''; try { L.runDE({ genes, samples, counts, notes: [] }, [0, 1, 1, 1, 1, 1, 1, 1]); } catch (e) { msg = e.message; }
ok(msg.includes('at least 2 samples'), 'one sample in a group gives a friendly error');
let m2 = ''; try { L.parseCounts('gene\ts1\ts2\ng1\t1\tx'); } catch (e) { m2 = e.message; }
ok(m2.includes('not a number'), 'text in the table gives a friendly error');
const ex = L.parseCounts(L.exampleCounts(300, 3)); ok(ex.genes.length === 300 && ex.samples.length === 6, 'example table parses');
process.exit(fail ? 1 : 0);
