// Prais-Winsten / Cochrane-Orcutt checks. References (prais-winsten.ref.json, computed with numpy/statsmodels):
//  - an independent numpy implementation of Stata's iteration for every rho method, both estimators, 3 simulated series;
//  - statsmodels GLSAR (Cochrane-Orcutt with Yule-Walker rho) iterated to convergence;
//  - statsmodels GLS with the exact AR(1) covariance at the converged rho (gives the Prais-Winsten estimate and SE);
//  - statsmodels durbin_watson and acf of the OLS residuals.
import { readFileSync } from 'node:fs';
import * as P from '../../src/lib/sci/prais-winsten.ts';
const R = JSON.parse(readFileSync(new URL('./prais-winsten.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const check = (ok, msg) => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const mx = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i]) / (1 + Math.abs(b[i]))));
const names = ['c', 'x1', 'x2'];
R.forEach((c, ci) => {
  const tag = `series ${ci + 1} (n = ${c.y.length})`;
  const ols = P.fitAr1(c.X, c.y, names, { method: 'pw', rhoMethod: 'regress', fixedRho: 0 });
  check(Math.abs(ols.dwOriginal - c.dw_ols) < 1e-9 && mx(P.acf(ols.residOls, 6), c.acf_ols) < 1e-9, `${tag}: Durbin-Watson and residual ACF equal statsmodels`);
  let worst = 0, worstSe = 0, worstRho = 0;
  for (const [key, r] of Object.entries(c.stata)) {
    const [m, rm] = key.split('-'), f = P.fitAr1(c.X, c.y, names, { method: m, rhoMethod: rm });
    worst = Math.max(worst, mx(f.beta, r.beta)); worstSe = Math.max(worstSe, mx(f.coefs.map((q) => q.se), r.se)); worstRho = Math.max(worstRho, Math.abs(f.rho - r.rho));
    if (f.df !== r.df || Math.abs(f.sigma - r.sigma) > 1e-6 * (1 + r.sigma) || Math.abs(f.dwTransformed - r.dw_t) > 1e-4) { check(false, `${tag} ${key}: df, root MSE or transformed DW differ`); }
  }
  check(worst < 1e-5 && worstSe < 1e-5 && worstRho < 1e-5, `${tag}: all 10 combinations (PW and CO x 5 rho methods) equal the independent iteration (coef ${worst.toExponential(1)}, SE ${worstSe.toExponential(1)}, rho ${worstRho.toExponential(1)})`);
  const gl = c.glsar, f = P.fitAr1(c.X, c.y, names, { method: 'co', rhoMethod: 'yw' });
  check(Math.abs(f.rho - gl.rho) < 1e-5 && mx(f.beta, gl.params) < 1e-5 && mx(f.coefs.map((q) => q.se), gl.bse) < 1e-5 && f.df === gl.df, `${tag}: Cochrane-Orcutt with Yule-Walker rho equals statsmodels GLSAR (rho ${f.rho.toFixed(4)})`);
  const g = c.gls_at_rho, fp = P.fitAr1(c.X, c.y, names, { method: 'pw', rhoMethod: 'regress', fixedRho: g.rho });
  check(mx(fp.beta, g.params) < 1e-9 && mx(fp.coefs.map((q) => q.se), g.bse) < 1e-9, `${tag}: Prais-Winsten at fixed rho equals statsmodels GLS with the AR(1) covariance matrix`);
});
{ // ITS design and edge cases
  const t = Array.from({ length: 20 }, (_, i) => i + 1), d = P.itsDesign(t, 11);
  check(d.X[10].join() === '1,11,1,0' && d.X[12].join() === '1,13,1,2' && d.X[0].join() === '1,1,0,0', 'interrupted time series design: level 0/1 and time since the change');
  let m = ''; try { P.itsDesign(t, 3); } catch (e) { m = e.message; } check(/at least 3/.test(m), 'edge: an intervention too early gives a friendly message');
  m = ''; try { P.fitAr1([[1, 1], [1, 2], [1, 3]], [1, 2, 3], ['c', 'x'], { method: 'pw', rhoMethod: 'regress' }); } catch (e) { m = e.message; } check(/rows/.test(m), 'edge: too few rows gives a friendly message');
  m = ''; try { const X = t.map((v) => [1, v, v]); P.fitAr1(X, t.map((v) => v * v), ['c', 'a', 'b'], { method: 'pw', rhoMethod: 'regress' }); } catch (e) { m = e.message; } check(/copy or combination/.test(m), 'edge: two identical columns give a friendly message');
}
{ // panel data: common and per-panel rho with Beck-Katz panel-corrected SEs, against an independent numpy implementation (full Omega = S kron I)
  const PR = JSON.parse(readFileSync(new URL('./prais-winsten-panel.ref.json', import.meta.url), 'utf8'));
  PR.forEach((c, ci) => {
    const panels = c.X.map((X, i) => ({ id: 'P' + (i + 1), X, y: c.y[i] })); let wb = 0, ws = 0, wr = 0, ww = 0, wc = 0, cnt = 0;
    for (const [key, r] of Object.entries(c.fits)) {
      const [m, mode, rm] = key.split('-'), f = P.fitPanelAr1(panels, names, { method: m, rhoMode: mode, rhoMethod: rm });
      wb = Math.max(wb, mx(f.beta, r.beta)); ws = Math.max(ws, mx(f.coefs.map((q) => q.se), r.pcse)); wc = Math.max(wc, mx(f.coefs.map((q) => q.seClassic), r.classic));
      wr = Math.max(wr, ...f.panels.map((p, i) => Math.abs(p.rho - r.rhos[i]))); ww = Math.max(ww, Math.abs(f.waldChi2 - r.wald) / (1 + r.wald)); cnt++;
      if (mx(f.coefs.map((q) => q.ols), r.olsbeta) > 1e-9) check(false, `panel ${ci + 1} ${key}: pooled OLS differs`);
    }
    check(wb < 1e-8 && wr < 1e-8, `panel set ${ci + 1} (${c.N} panels x ${c.T}): ${cnt} combinations (PW and CO x common and per-panel rho x 5 rho methods) equal numpy: coef ${wb.toExponential(1)}, rho ${wr.toExponential(1)}`);
    check(ws < 1e-8 && wc < 1e-8, `panel set ${ci + 1}: Beck-Katz panel-corrected SEs and the classic transformed-OLS SEs equal the full-matrix numpy sandwich (${ws.toExponential(1)})`);
    check(ww < 1e-8, `panel set ${ci + 1}: Wald chi-square of the slopes equals numpy (${ww.toExponential(1)})`);
  });
  const c = PR[0], panels = c.X.map((X, i) => ({ id: 'P' + (i + 1), X, y: c.y[i] })), a = P.fitPanelAr1(panels, names, { method: 'pw', rhoMode: 'common', rhoMethod: 'regress' }), b = P.fitPanelAr1(panels, names, { method: 'pw', rhoMode: 'panel', rhoMethod: 'regress' });
  check(a.panels.every((p) => p.rho === a.rho) && new Set(b.panels.map((p) => p.rho.toFixed(6))).size === b.nPanels, 'panel: common rho is the same in every panel; per-panel rho differs between panels');
  let m = ''; try { P.fitPanelAr1([panels[0]], names, { method: 'pw', rhoMode: 'common', rhoMethod: 'regress' }); } catch (e) { m = e.message; } check(/at least 2 panels/.test(m), 'edge: one panel gives a friendly message');
  m = ''; try { P.fitPanelAr1([panels[0], { ...panels[1], y: panels[1].y.slice(1), X: panels[1].X.slice(1) }], names, { method: 'pw', rhoMode: 'common', rhoMethod: 'regress' }); } catch (e) { m = e.message; } check(/same periods/.test(m), 'edge: an unbalanced panel gives a friendly message');
}
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
