// Confirmatory factor analysis checks against R lavaan 0.6-17 (cfa; estimates, SE, standardised solution, fit measures,
// modification indices, logl/AIC/BIC). Reference values: cfa-model.ref.json, made by running lavaan on the same made-up
// example data (C.exampleData(), seeded).
import { readFileSync } from 'node:fs';
import * as C from '../../src/lib/sci/cfa-model.ts';
const R = JSON.parse(readFileSync(new URL('./cfa-model.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const check = (ok, msg) => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const rel = (a, b, t) => Math.abs(a - b) <= t * (1 + Math.abs(b));
const d = C.exampleData(), cols = d.names.map((_, j) => d.rows.map((r) => r[j])), data = { names: d.names, cols, n: d.rows.length, dropped: 0 };
const run = (m, sc, correlated = true) => C.analyse(C.EXAMPLE_MODELS[m].model, { data }, { scaling: sc, correlated });
const key = (r) => (r.group === 'loading' ? `${r.lhs}=~${r.rhs}` : r.group === 'factorvar' || r.group === 'resvar' ? `${r.lhs}~~${r.lhs}` : `${r.lhs}~~${r.rhs}`);
const rkey = (x) => `${x.lhs}${x.op}${x.rhs}`;
for (const m of ['three', 'one', 'cross']) for (const sc of ['marker', 'std']) {
  const f = run(m, sc), ref = R[`${m}_${sc}`], fm = ref.fit;
  let me = 0, ms = 0, mz = 0, n = 0;
  for (const r of f.rows) {
    const e = ref.est.find((x) => rkey(x) === key(r) || (x.op === '~~' && `${x.rhs}~~${x.lhs}` === key(r) && x.lhs !== x.rhs));
    const s = ref.std.find((x) => x.lhs + x.op + x.rhs === (e ? rkey(e) : ''));
    if (!e || !s) continue; n++;
    me = Math.max(me, Math.abs(r.est - e.est)); if (r.free) ms = Math.max(ms, Math.abs(r.se - e.se) / e.se);
    mz = Math.max(mz, Math.abs(r.std - s['est.std']), r.group === 'factorvar' ? 0 : Math.abs(r.stdSe - s.se) / (s.se || 1));
  }
  check(n === f.rows.length && me < 1e-4 && ms < 1e-3, `${m}, ${sc} scaling: ${n} estimates (max diff ${me.toExponential(1)}) and SEs (max rel ${ms.toExponential(1)}) equal lavaan`);
  check(mz < 2e-3, `${m}, ${sc}: standardised solution and its SE equal lavaan standardizedSolution (max ${mz.toExponential(1)})`);
  check(rel(f.chi2, fm.chisq, 1e-5) && f.df === fm.df && rel(f.p, fm.pvalue, 1e-4) && rel(f.chi2Base, fm['baseline.chisq'], 1e-5) && f.dfBase === fm['baseline.df'], `${m}, ${sc}: chi-square ${f.chi2.toFixed(3)} on ${f.df} df and the baseline model equal lavaan`);
  check(rel(f.cfi, fm.cfi, 1e-5) && rel(f.tli, fm.tli, 1e-5) && rel(f.rmsea, fm.rmsea, 1e-4) && rel(f.rmseaLo, fm['rmsea.ci.lower'], 1e-3) && rel(f.rmseaHi, fm['rmsea.ci.upper'], 1e-3) && rel(f.pClose, fm['rmsea.pvalue'], 1e-3) && rel(f.srmr, fm.srmr, 1e-4), `${m}, ${sc}: CFI, TLI, RMSEA (90% CI, p close) and SRMR equal lavaan`);
  check(rel(f.logl, fm.logl, 1e-7) && rel(f.aic, fm.aic, 1e-7) && rel(f.bic, fm.bic, 1e-7) && f.npar === fm.npar, `${m}, ${sc}: log-likelihood, AIC and BIC equal lavaan`);
  if (sc === 'marker') { let ok = true; for (const x of ref.mi) { const lab = x.op === '=~' ? `${x.lhs} =~ ${x.rhs}` : `${x.lhs} ~~ ${x.rhs}`, mine = f.mis.find((y) => y.label === lab || y.label === `${x.rhs} ~~ ${x.lhs}`); ok = ok && !!mine && rel(mine.mi, x.mi, 1e-3) && rel(mine.epc, x.epc, 2e-3) && rel(mine.sepc, x['sepc.all'], 2e-3); } check(ok, `${m}: top 6 modification indices, expected changes and standardised changes equal lavaan modindices`); }
}
{ const a = run('three', 'marker'), b = run('three', 'std'); check(rel(a.chi2, b.chi2, 1e-9) && rel(a.logl, b.logl, 1e-9), 'marker and standardised-latent scaling give the same fit (only the units of the loadings differ)');
  check(a.rel.every((r) => r.omega > 0 && r.omega < 1 && r.ave > 0 && r.ave < 1), 'composite reliability and average variance extracted lie between 0 and 1');
  // omega by hand from lavaan's unstandardised loadings, factor variance and residual variances
  const E = R.three_marker.est, ld = E.filter((x) => x.op === '=~' && x.lhs === 'textual').map((x) => x.est), ph = E.find((x) => x.lhs === 'textual' && x.op === '~~' && x.rhs === 'textual').est, th = ['x4', 'x5', 'x6'].reduce((t, v) => t + E.find((x) => x.lhs === v && x.rhs === v && x.op === '~~').est, 0), sl = ld.reduce((u, v) => u + v, 0), om = sl * sl * ph / (sl * sl * ph + th);
  check(rel(a.rel[1].omega, om, 1e-6), `omega of the second factor ${a.rel[1].omega.toFixed(4)} equals the hand formula from lavaan's estimates`); }
{ const f = C.analyse('f =~ x1 + x2 + x3\ng =~ x4 + x5 + x6', { data }, { scaling: 'marker', correlated: false }); check(f.rows.filter((r) => r.group === 'factorcov').every((r) => !r.free && r.est === 0) && f.df === 9, `orthogonal factors option drops the factor covariance (df ${f.df})`); }
{ let m = ''; try { C.analyse('f =~ x1', { data }, { scaling: 'marker', correlated: true }); } catch (e) { m = e.message; } check(/only one indicator/.test(m), 'edge case: a factor with one indicator gives a friendly message'); }
{ let m = ''; try { C.analyse('f =~ x1 + x2 + nope', { data }, { scaling: 'marker', correlated: true }); } catch (e) { m = e.message; } check(/not a column name/.test(m), 'edge case: an unknown column gives a friendly message'); }
{ let m = ''; try { C.analyse('f =~ x1 + x2 + x3\ng =~ x4 + x5\nh =~ x7 + x8', { data }, { scaling: 'marker', correlated: false }); } catch (e) { m = e.message; } check(/not identified/.test(m), 'edge case: two-indicator factors with no correlation is reported as not identified'); }
{ // robust ML: Satorra-Bentler (lavaan MLM) and Yuan-Bentler with observed information (lavaan MLR), on the example and on skewed data
  const RR = JSON.parse(readFileSync(new URL('./cfa-model-robust.ref.json', import.meta.url), 'utf8'));
  const sk = C.readData(readFileSync(new URL('./cfa-skew.csv', import.meta.url), 'utf8').replace(/,/g, '\t'));
  for (const [dn, dat] of [['ex', data], ['sk', sk]]) for (const mn of ['three', 'cross']) for (const [est, le] of [['sb', 'MLM'], ['yb', 'MLR']]) {
    const f = C.analyse(C.EXAMPLE_MODELS[mn].model, { data: dat }, { scaling: 'marker', correlated: true, estimator: est }), ref = RR[`${dn}_${mn}_${le}`], fm = ref.fit, tag = `${dn === 'ex' ? 'example' : 'skewed'} data, ${mn}, ${le}`;
    check(rel(f.robust.c, fm['chisq.scaling.factor'], 1e-5) && rel(f.robust.chi2, fm['chisq.scaled'], 1e-5) && rel(f.robust.p, fm['pvalue.scaled'], 1e-4) && rel(f.robust.cBase, fm['baseline.chisq.scaling.factor'], 1e-5) && rel(f.robust.chi2Base, fm['baseline.chisq.scaled'], 1e-5), `${tag}: scaling factor ${f.robust.c.toFixed(4)}, scaled chi-square and the scaled baseline equal lavaan`);
    check(rel(f.robust.cfi, fm['cfi.scaled'], 1e-5) && rel(f.robust.tli, fm['tli.scaled'], 1e-5) && rel(f.robust.rmsea, fm['rmsea.scaled'], 1e-5) && rel(f.robust.rmseaLo, fm['rmsea.ci.lower.scaled'], 1e-3) && rel(f.robust.rmseaHi, fm['rmsea.ci.upper.scaled'], 1e-3) && rel(f.robust.pClose, fm['rmsea.pvalue.scaled'], 1e-3), `${tag}: scaled CFI, TLI and RMSEA (with its interval and close-fit p) equal lavaan`);
    let ms = 0, mz = 0, n = 0;
    for (const r of f.rows) { if (!r.free) continue; const e = ref.est.find((x) => (r.group === 'loading' ? `${r.lhs}=~${r.rhs}` : r.group === 'factorvar' || r.group === 'resvar' ? `${r.lhs}~~${r.lhs}` : `${r.lhs}~~${r.rhs}`) === x.lhs + x.op + x.rhs || (x.op === '~~' && x.rhs + '~~' + x.lhs === `${r.lhs}~~${r.rhs}`)); if (!e) continue; n++; ms = Math.max(ms, Math.abs(r.se - e.se) / e.se); }
    for (const r of f.rows) { const e = ref.std.find((x) => (r.group === 'loading' ? `${r.lhs}=~${r.rhs}` : r.group === 'factorvar' || r.group === 'resvar' ? `${r.lhs}~~${r.lhs}` : `${r.lhs}~~${r.rhs}`) === x.lhs + x.op + x.rhs || (x.op === '~~' && x.rhs + '~~' + x.lhs === `${r.lhs}~~${r.rhs}`)); if (!e || !(e.se > 0) || !Number.isFinite(r.stdSe)) continue; mz = Math.max(mz, Math.abs(r.stdSe - e.se) / e.se); }
    check(n === f.rows.filter((r) => r.free).length && ms < 2e-3 && mz < 5e-3, `${tag}: robust standard errors of ${n} free estimates (max rel ${ms.toExponential(1)}) and of the standardised solution (${mz.toExponential(1)}) equal lavaan`);
  }
  { const a = C.analyse(C.EXAMPLE_MODELS.three.model, { data }, { scaling: 'marker', correlated: true }), b = C.analyse(C.EXAMPLE_MODELS.three.model, { data }, { scaling: 'marker', correlated: true, estimator: 'sb' });
    check(a.robust === null && rel(a.chi2, b.chi2, 1e-12) && b.rows.every((r, i) => Math.abs(r.est - a.rows[i].est) < 1e-12), 'robust option leaves the estimates and the plain chi-square unchanged (only the standard errors and scaled values differ)');
    let m = ''; try { C.analyse(C.EXAMPLE_MODELS.three.model, { cov: { names: data.names, S: C.covOf(data.cols, 'n-1'), N: 300 } }, { scaling: 'marker', correlated: true, estimator: 'sb' }); } catch (e) { m = e.message; } check(/raw data/.test(m), 'edge: robust statistics from a covariance matrix give a friendly message'); }
}
{ // ordinal indicators: polychoric correlations + DWLS (WLSMV), against lavaan with ordered = all items (x3 has 2 categories, the others 3 to 5)
  const OR = JSON.parse(readFileSync(new URL('./cfa-model-ordinal.ref.json', import.meta.url), 'utf8'));
  const od = C.readData(readFileSync(new URL('./cfa-ordinal.csv', import.meta.url), 'utf8').replace(/,/g, '\t'));
  const kk = (r) => (r.group === 'loading' ? `${r.lhs}=~${r.rhs}` : r.group === 'factorvar' || r.group === 'resvar' ? `${r.lhs}~~${r.lhs}` : `${r.lhs}~~${r.rhs}`);
  for (const mn of ['three', 'cross', 'one']) {
    const f = C.analyse(C.EXAMPLE_MODELS[mn].model, { data: od }, { scaling: 'marker', correlated: true, estimator: 'wlsmv' }), ref = OR[mn], fm = ref.fit;
    let me = 0, ms = 0, mz = 0, n = 0;
    for (const r of f.rows) { const e = ref.est.find((x) => kk(r) === x.lhs + x.op + x.rhs || (x.op === '~~' && x.rhs + '~~' + x.lhs === `${r.lhs}~~${r.rhs}`)), sd = ref.std.find((x) => e && x.lhs + x.op + x.rhs === e.lhs + e.op + e.rhs); if (!e || !sd) continue; n++; me = Math.max(me, Math.abs(r.est - e.est)); if (r.free) ms = Math.max(ms, Math.abs(r.se - e.se) / e.se); mz = Math.max(mz, Math.abs(r.std - sd['est.std'])); }
    check(n === f.rows.length && me < 2e-5 && ms < 5e-4, `ordinal, ${mn}: ${n} estimates (max diff ${me.toExponential(1)}) and robust SEs (max rel ${ms.toExponential(1)}) equal lavaan WLSMV`);
    check(mz < 2e-5, `ordinal, ${mn}: standardised solution equals lavaan (max ${mz.toExponential(1)})`);
    check(rel(f.chi2, fm.chisq, 1e-5) && f.df === fm.df && rel(f.chi2Base, fm['baseline.chisq'], 1e-5) && rel(f.robust.chi2, fm['chisq.scaled'], 1e-5) && rel(f.robust.c, fm['chisq.scaling.factor'], 1e-5) && rel(f.robust.chi2Base, fm['baseline.chisq.scaled'], 1e-5), `ordinal, ${mn}: chi-square ${f.chi2.toFixed(3)} (${f.df} df), mean-and-variance adjusted ${f.robust.chi2.toFixed(3)} and the baseline equal lavaan`);
    check(rel(f.cfi, fm.cfi, 1e-5) && rel(f.robust.cfi, fm['cfi.scaled'], 1e-5) && rel(f.robust.tli, fm['tli.scaled'], 1e-5) && rel(f.robust.rmsea, fm['rmsea.scaled'], 1e-5) && rel(f.srmr, fm.srmr, 1e-5) && rel(f.robust.rmseaLo, fm['rmsea.ci.lower.scaled'], 1e-3) && rel(f.robust.rmseaHi, fm['rmsea.ci.upper.scaled'], 1e-3), `ordinal, ${mn}: CFI, scaled CFI, scaled TLI, scaled RMSEA (and interval) and SRMR equal lavaan`);
    if (mn === 'three') { let mc = 0; for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) mc = Math.max(mc, Math.abs(f.ordinal.polychoric[i][j] - ref.cor[i][j])); check(mc < 1e-6, `ordinal: all 36 polychoric correlations (one tetrachoric) equal lavaan (max ${mc.toExponential(1)})`);
      const th = f.ordinal.thresholds.flat(), rt = Object.values(ref.th), dth = Math.max(...th.map((v, i) => Math.abs(v - rt[i]))); check(th.length === rt.length && dth < 1e-9, `ordinal: ${th.length} thresholds equal lavaan (max ${dth.toExponential(1)})`); }
  }
  let m = ''; try { C.analyse(C.EXAMPLE_MODELS.three.model, { data }, { scaling: 'marker', correlated: true, estimator: 'wlsmv' }); } catch (e) { m = e.message; } check(/different values/.test(m), 'edge: a measured (many-valued) item with the ordinal estimator gives a friendly message');
  m = ''; try { C.analyse('f =~ x1 + x2 + x3', { data: { ...od, cols: od.cols.map((c, j) => (j === 0 ? c.map(() => 1) : c)) } }, { scaling: 'marker', correlated: true, estimator: 'wlsmv' }); } catch (e) { m = e.message; } check(/only one value/.test(m), 'edge: an item with a single value gives a friendly message');
  m = ''; try { C.analyse(C.EXAMPLE_MODELS.three.model, { cov: { names: od.names, S: C.covOf(od.cols, 'n-1'), N: 300 } }, { scaling: 'marker', correlated: true, estimator: 'wlsmv' }); } catch (e) { m = e.message; } check(/raw item responses/.test(m), 'edge: the ordinal estimator on a covariance matrix gives a friendly message');
  { const f = C.analyse(C.EXAMPLE_MODELS.three.model, { data: od }, { scaling: 'std', correlated: true, estimator: 'wlsmv' }); check(rel(f.chi2, OR.three.fit.chisq, 1e-6) && f.rows.filter((r) => r.group === 'loading').every((r) => r.free), 'ordinal: standardised-latent scaling gives the same chi-square'); }
}
{ // builder B (items 146-149): second-order factor, omega-total, covariance and RMSEA conventions, against lavaan (cfa-model-b.ref.json)
  const B = JSON.parse(readFileSync(new URL('./cfa-model-b.ref.json', import.meta.url), 'utf8'));
  const kq = (r) => (r.group === 'loading' ? [r.lhs, '=~', r.rhs] : [r.lhs, '~~', r.rhs]);
  const cmp = (f, ref, tol = 1e-4) => { let me = 0, ms = 0, mz = 0, n = 0; for (const r of f.rows) { const k = kq(r), e = ref.est.find((x) => x.lhs === k[0] && x.op === k[1] && x.rhs === k[2]), s = ref.std.find((x) => x.lhs === k[0] && x.op === k[1] && x.rhs === k[2]); if (!e || !s) continue; n++; me = Math.max(me, Math.abs(r.est - e.est)); if (r.free) ms = Math.max(ms, Math.abs(r.se - e.se) / e.se); mz = Math.max(mz, Math.abs(r.std - s['est.std'])); } return { n, me, ms, mz, all: n === f.rows.length }; };
  const SO = C.EXAMPLE_MODELS.second.model;
  for (const sc of ['marker', 'std']) {
    const f = C.analyse(SO, { data }, { scaling: sc, correlated: true }), ref = B['so_' + sc], c = cmp(f, ref), fm = ref.fit;
    check(f.model.higher === 'g' && c.all && c.me < 1e-4 && c.ms < 1e-3, `second-order factor, ${sc} scaling: ${c.n} estimates (max diff ${c.me.toExponential(1)}) and SEs (max rel ${c.ms.toExponential(1)}) equal lavaan`);
    check(c.mz < 1e-4, `second-order factor, ${sc}: standardised solution (including g on each factor and the disturbances) equals lavaan (max ${c.mz.toExponential(1)})`);
    check(rel(f.chi2, fm.chisq, 1e-5) && f.df === fm.df && f.npar === fm.npar && rel(f.cfi, fm.cfi, 1e-5) && rel(f.tli, fm.tli, 1e-5) && rel(f.rmsea, fm.rmsea, 1e-4) && rel(f.srmr, fm.srmr, 1e-4) && rel(f.logl, fm.logl, 1e-7) && rel(f.bic, fm.bic, 1e-7), `second-order factor, ${sc}: chi-square ${f.chi2.toFixed(3)} on ${f.df} df, CFI, TLI, RMSEA, SRMR, log-likelihood and BIC equal lavaan`);
  }
  { const f = C.analyse(SO, { data }, { scaling: 'marker', correlated: true }), g = C.analyse(C.EXAMPLE_MODELS.three.model, { data }, { scaling: 'marker', correlated: true });
    check(rel(f.chi2, g.chi2, 1e-6) && f.df === g.df, 'second-order factor over three first-order factors is just identified: the same chi-square and df as free factor correlations');
    check(f.higher.r2.every((v) => v > 0 && v < 1) && f.rows.filter((r) => r.group === 'loading' && r.lhs === 'g').length === 3, 'second-order factor: three loadings of g and an R-squared for each first-order factor'); }
  { const r = B.so_marker_mlr, f = C.analyse(SO, { data }, { scaling: 'marker', correlated: true, estimator: 'yb' }), c = cmp(f, r);
    check(rel(f.robust.c, r.extra['chisq.scaling.factor'], 1e-5) && rel(f.robust.chi2, r.extra['chisq.scaled'], 1e-5) && rel(f.robust.cfi, r.extra['cfi.scaled'], 1e-5) && c.ms < 2e-3, 'second-order factor with Yuan-Bentler: scaling factor, scaled chi-square, scaled CFI and robust SEs equal lavaan MLR'); }
  { const od = C.readData(readFileSync(new URL('./cfa-ordinal.csv', import.meta.url), 'utf8').replace(/,/g, '\t')), f = C.analyse(SO, { data: od }, { scaling: 'marker', correlated: true, estimator: 'wlsmv' }), r = B.so_ordinal, fm = r.fit, c = cmp(f, r);
    check(c.all && c.me < 2e-5 && c.ms < 5e-4 && c.mz < 5e-5, `second-order factor with WLSMV: ${c.n} estimates (max diff ${c.me.toExponential(1)}), robust SEs and the standardised solution equal lavaan`);
    check(rel(f.chi2, fm.chisq, 1e-5) && rel(f.robust.chi2, fm['chisq.scaled'], 1e-5) && rel(f.robust.cfi, fm['cfi.scaled'], 1e-5) && rel(f.robust.rmsea, fm['rmsea.scaled'], 1e-5) && rel(f.srmr, fm.srmr, 1e-5), 'second-order factor with WLSMV: chi-square, scaled chi-square, scaled CFI and RMSEA equal lavaan'); }
  for (const [txt, re, what] of [['g =~ visual + textual', /every first-order/, 'two first-order factors'], ['g =~ visual + textual + speed + x1', /mixes factors and columns/, 'a mix of factors and items'], ['g =~ visual + textual\nh =~ visual + speed + textual', /Only one second-order|every first-order/, 'a second general factor']]) {
    let m = ''; try { C.analyse('visual =~ x1 + x2 + x3\ntextual =~ x4 + x5 + x6\nspeed =~ x7 + x8 + x9\n' + txt, { data }, { scaling: 'marker', correlated: true }); } catch (e) { m = e.message; } check(re.test(m), `edge: ${what} under a general factor gives a friendly message`); }
  { let m = ''; try { C.analyse(SO + '\nvisual ~~ textual', { data }, { scaling: 'marker', correlated: true }); } catch (e) { m = e.message; } check(/general factor/.test(m), 'edge: a factor correlation line next to a second-order factor gives a friendly message'); }
  // omega-total (item 147): 1 - sum of the error variances and covariances / variance of the sum, from lavaan's implied matrix and residuals
  { const f = C.analyse(C.EXAMPLE_MODELS.three.model, { data }, { scaling: 'marker', correlated: true }), s = C.analyse(SO, { data }, { scaling: 'marker', correlated: true });
    check(rel(f.scale.omega, B.omega_three.total, 1e-6) && rel(f.scale.alpha, B.omega_three.alpha_all, 1e-9), `omega-total of the nine-item scale ${f.scale.omega.toFixed(4)} and its alpha ${f.scale.alpha.toFixed(4)} equal the hand formula on lavaan's matrices`);
    check(rel(s.scale.omega, B.omega_so.total, 1e-6) && rel(s.scale.omegaH, B.omega_so.h, 1e-6) && f.scale.omegaH === null, `omega-hierarchical of the second-order model ${s.scale.omegaH.toFixed(4)} equals the hand formula (omega-total ${s.scale.omega.toFixed(4)})`);
    const x = C.analyse('visual =~ x1 + x2 + x3 + x9\ntextual =~ x4 + x5 + x6\nspeed =~ x7 + x8 + x9\nx4 ~~ x5', { data }, { scaling: 'marker', correlated: true });
    check(rel(x.scale.omega, B.omega_cross, 1e-6), 'omega-total with a cross-loading and a shared error counts the shared error as error (equals the hand formula)');
    const one = C.analyse('f =~ x4 + x5 + x6', { data }, { scaling: 'marker', correlated: true }); check(Math.abs(one.scale.omega - one.rel[0].omega) < 1e-9, 'omega-total of a one-factor scale equals that factor\'s composite reliability'); }
  // covariance convention (item 148) and RMSEA convention (item 149)
  { const S = C.covOf(data.cols, 'n-1'), M3 = C.EXAMPLE_MODELS.three.model, W = B.wishart, a = C.analyse(M3, { cov: { names: data.names, S, N: 300 } }, { scaling: 'marker', correlated: true, chi2: 'wishart' });
    check(rel(a.chi2, W.fit.chisq, 1e-6) && rel(a.cfi, W.fit.cfi, 1e-6) && rel(a.rmsea, W.fit.rmsea, 1e-5) && rel(a.rmseaLo, W.fit['rmsea.ci.lower'], 1e-4) && rel(a.rmseaHi, W.fit['rmsea.ci.upper'], 1e-4) && rel(a.pClose, W.fit['rmsea.pvalue'], 1e-4) && rel(a.srmr, W.fit.srmr, 1e-4), `(N-1) convention: chi-square ${a.chi2.toFixed(4)}, CFI, RMSEA with its interval and SRMR equal lavaan likelihood = "wishart"`);
    let me = 0, ms = 0; for (const r of a.rows) { const k = kq(r), e = W.est.find((x) => x.lhs === k[0] && x.op === k[1] && x.rhs === k[2]); if (!e) continue; me = Math.max(me, Math.abs(r.est - e.est)); if (r.free) ms = Math.max(ms, Math.abs(r.se - e.se) / e.se); }
    check(me < 1e-4 && ms < 1e-3, `(N-1) convention: estimates (max diff ${me.toExponential(1)}) and standard errors (max rel ${ms.toExponential(1)}) equal lavaan wishart`);
    const m = C.analyse(M3, { cov: { names: data.names, S, N: 300 } }, { scaling: 'marker', correlated: true });
    check(m.conv.chi2 === 'ml' && m.conv.rmseaLabel === 'N' && m.conv.covDivisor === 'n-1' && rel(m.chi2, B.cov_ml.fit.chisq, 1e-6) && rel(m.alt.chi2Value, W.fit.chisq, 1e-6) && rel(a.alt.chi2Value, B.cov_ml.fit.chisq, 1e-6), 'default convention is N x F on the matrix rescaled by (N-1)/N (as before), and the page can show what the other convention would give (both directions equal lavaan)');
    check(rel(m.chi2 * 299 / 300, a.chi2, 1e-9), 'the two chi-square conventions differ by exactly the factor (N-1)/N');
    const Sn = S.map((r) => r.map((v) => (v * 299) / 300)), d = C.analyse(M3, { cov: { names: data.names, S: Sn, N: 300 } }, { scaling: 'marker', correlated: true, covDivisor: 'n' });
    check(rel(d.chi2, m.chi2, 1e-9) && d.conv.covDivisor === 'n' && Math.abs(d.rows[0].est - m.rows[0].est) < 1e-9, 'a pasted matrix declared to have divisor N is used as it is and gives the same fit as the N-1 matrix');
    const e1 = C.analyse(M3, { cov: { names: data.names, S, N: 300 } }, { scaling: 'marker', correlated: true, rmseaN: 'n1' });
    check(rel(e1.rmsea, Math.sqrt((m.chi2 - 24) / (24 * 299)), 1e-12) && e1.conv.rmseaN === 299 && e1.conv.rmseaLabel === 'N-1' && rel(e1.chi2, m.chi2, 1e-12) && e1.rmsea > m.rmsea, 'RMSEA divided by N-1 equals sqrt((chi2 - df) / (df (N-1))) and leaves chi-square alone');
    const e2 = C.analyse(M3, { cov: { names: data.names, S, N: 300 } }, { scaling: 'marker', correlated: true, chi2: 'wishart', rmseaN: 'n' }); check(e2.conv.rmseaN === 300 && rel(e2.rmsea, Math.sqrt((e2.chi2 - 24) / (24 * 300)), 1e-12), 'RMSEA divided by N can be chosen under the (N-1) chi-square too');
    let w = ''; try { C.analyse(M3, { data }, { scaling: 'marker', correlated: true, estimator: 'sb', chi2: 'wishart' }); } catch (e) { w = e.message; } check(/plain maximum likelihood/.test(w), 'edge: the (N-1) chi-square with a robust estimator gives a friendly message'); }
}
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
