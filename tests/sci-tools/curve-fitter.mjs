// #976 Curve fitter. Reference values from scipy.optimize.curve_fit (absolute_sigma=True for the weighted fits) and
// scipy.special.gammaincc / scipy.stats.chi2.sf on the tool's made-up example data, written for these tests.
import * as C from '../../src/lib/sci/phcurvefit.ts';
export default async (check, h) => {
  const rel = (a, b, t) => Math.abs(a / b - 1) <= t;
  const d = '0 111 10.5;1 116 10.8;2 72 8.5;3 71 8.4;4 65 8.1;5 47 6.9;6 40 6.3;7 31 5.6;8 34 5.8;9 23 4.8;10 30 5.5;11 20 4.5;12 17 4.1;13 13 3.6;14 13 3.6;15 17 4.1;16 17 4.1;17 12 3.5;18 17 4.1;19 16 4.0;20 11 3.3'.split(';').map((r) => r.split(' ').map(Number));
  const x = d.map((r) => r[0]), y = d.map((r) => r[1]), s = d.map((r) => r[2]), M = (id) => C.MODELS.find((m) => m.id === id);
  const fit = (id, sig, sc) => C.fitCurve(M(id).formula, x, y, M(id).guess(x, y), sig, sc);
  const dw = fit('decay', s);
  check('curvefit: weighted decay matches scipy', rel(dw.p[0], 109.48827, 1e-6) && rel(dw.p[1], 4.5554733, 1e-6) && rel(dw.p[2], 10.914007, 1e-6) && rel(dw.se[1], 0.51596884, 1e-6) && rel(dw.se[2], 2.0681161, 1e-6));
  check('curvefit: chi-square and p-value match scipy', rel(dw.chi2, 13.756227, 1e-7) && dw.dof === 18 && rel(dw.pValue, 0.74483858, 1e-7));
  const du = fit('decay');
  check('curvefit: unweighted decay matches scipy', rel(du.p[1], 4.8292451, 1e-6) && rel(du.se[0], 4.9224346, 1e-6) && du.chi2 === null);
  const ds = fit('decay', s, true);
  check('curvefit: scaled uncertainties are absolute × √(χ²/dof)', rel(ds.se[1], dw.se[1] * Math.sqrt(dw.redChi2), 1e-9));
  const ln = fit('line', s), q = fit('quad', s), cu = fit('cubic', s), g = fit('gauss', s);
  check('curvefit: line, quadratic, cubic, Gaussian chi-square match scipy', rel(ln.chi2, 112.05026, 1e-7) && rel(ln.pValue, 3.3353421e-15, 1e-6) && rel(q.pValue, 0.19860555, 1e-7) && rel(cu.chi2, 12.374027, 1e-7) && rel(g.chi2, 12.726607, 1e-7));
  check('curvefit: upper incomplete gamma matches scipy', [[1.5, 2.3, 0.20354208167936], [10, 3, 0.99889751186988], [10, 25, 0.00022147663824878], [0.5, 0.01, 0.887537083981715], [50, 70, 0.0051405024585059]].every(([a, xx, v]) => rel(C.gammaQ(a, xx), v, 1e-11)));
  check('curvefit: polyfit is exact on a polynomial', (() => { const xs = [0, 1, 2, 3, 4], c = C.polyfit(xs, xs.map((v) => 1 - 2 * v + 0.5 * v * v), 2); return Math.abs(c[0] - 1) < 1e-10 && Math.abs(c[1] + 2) < 1e-10 && Math.abs(c[2] - 0.5) < 1e-10; })());
  check('curvefit: formula parameters', C.formulaParams('A*exp(-x/tau) + c + pi').join() === 'A,tau,c' && C.formulaParams('a + b*x').join() === 'a,b');
  check('curvefit: sine guess and fit recover a made-up wave', (() => { const xs = [], ys = []; for (let i = 0; i < 40; i++) { xs.push(i * 0.25); ys.push(2 * Math.sin(2 * Math.PI * xs[i] / 3.3 + 0.4) + 1 + 0.1 * Math.sin(i * 7.1)); } const m = M('sine'), r = C.fitCurve(m.formula, xs, ys, m.guess(xs, ys)); return Math.abs(r.p[1] - 3.3) < 0.03 && Math.abs(r.p[0] - 2) < 0.05; })());
  check('curvefit: too few points refused', (() => { try { C.fitCurve('a+b*x+c*x^2', [1, 2, 3], [1, 2, 3], [0, 0, 0]); return false; } catch (e) { return /more than 3 points/.test(e.message); } })());
  // ---- Published polynomials read back, and the precision they need (added with the article on
  // MATEC 81, 01001, 2026-12-07). A least-squares fit of degree d through points that lie exactly
  // on a polynomial of degree d has an exact answer, so these are identities, not tolerances.
  const ev = (c, v) => c.reduce((s, a, i) => s + a * v ** i, 0);
  const quintic = [1, -2, 3, -4, 5, -6];
  const qx = []; for (let v = 0; v <= 1.0001; v += 0.05) qx.push(Math.min(1, v));
  const back = C.polyfit(qx, qx.map((v) => ev(quintic, v)), 5);
  check('curvefit: polyfit at degree 5 is exact on a quintic', back.every((v, i) => Math.abs(v - quintic[i]) < 1e-8));
  const f5 = C.fitCurve('a + b*x + c*x^2 + d*x^3 + e*x^4 + g*x^5', qx, qx.map((v) => ev(quintic, v)), back);
  h.near('curvefit: a custom quintic through exact points reaches R2 = 1', f5.r2, 1, 1e-12);
  check('curvefit: and returns the quintic itself', f5.p.every((v, i) => Math.abs(v - quintic[i]) < 1e-7));
  // The paper's own quintic, printed to five figures, must satisfy its definition at v/c = 1
  // (congestion at capacity = 100 %), and its quartic companion must not.
  const pub5 = [-5.8154, 64.623, -277.49, 600.07, -696.94, 415.54];
  const pub4 = [-3659.7, 24182, -46704, 31093, -4884.2];
  h.near('curvefit: MATEC 81 quintic gives 100 % at capacity', ev(pub5, 1), 100, 0.02);
  check('curvefit: MATEC 81 quartic gives 27.1 % where 100 % is defined', Math.abs(ev(pub4, 1) - 27.1) < 1e-9 && ev(pub5, 1) / ev(pub4, 1) > 3.6);
  // Cancellation: the amplification of a relative coefficient error is sum|terms| / |sum terms|.
  const amp = (c, v) => c.reduce((s, a, i) => s + Math.abs(a * v ** i), 0) / Math.abs(ev(c, v));
  check('curvefit: the quartic is 200 times worse conditioned at x = 1 than the quintic', amp(pub5, 1) > 20 && amp(pub5, 1) < 21 && amp(pub4, 1) > 4000);
  // A rounding window on a polynomial with non-negative x is exactly sum(u_i / 2 . x^i).
  const win = (c, u, v) => { let lo = 0, hi = 0; c.forEach((a, i) => { const q = u[i] / 2, pw = v ** i, t1 = (a - q) * pw, t2 = (a + q) * pw; lo += Math.min(t1, t2); hi += Math.max(t1, t2); }); return hi - lo; };
  const e1 = [-0.2396, 0.0404, -2e-5, 5e-9, -3e-13], u1 = [1e-4, 1e-4, 1e-5, 1e-9, 1e-13];
  h.near('curvefit: the printed-precision window is the sum of the term windows', win(e1, u1, 2200), u1.reduce((s, q, i) => s + q * 2200 ** i, 0), 1e-9);
  // The two printed speed-flow quartics meet once below 3000 veh/h, and there the difference is 0.
  const e2 = [6.162, 0.039, -4e-5, 1e-8, -2e-12];
  const diff = (v) => ev(e1, v) - ev(e2, v);
  let a0 = 0, b0 = 3000; for (let i = 0; i < 200; i++) { const m = (a0 + b0) / 2; if (diff(a0) * diff(m) <= 0) b0 = m; else a0 = m; }
  h.near('curvefit: the printed speed-flow curves meet where their difference is zero', diff((a0 + b0) / 2), 0, 1e-9);
  h.near('curvefit: and that crossing is far below the stated 2200 veh/h capacity', (a0 + b0) / 2, 562.78, 0.01);
};
