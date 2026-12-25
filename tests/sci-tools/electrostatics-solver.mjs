// #915 2D electrostatics solver: SOR solution checked against a direct sparse solve of the same grid
// (SciPy spsolve), the charge against the same discrete Gauss sum, and the coax capacitance against 2πε0/ln(b/a).
import * as P from '../../src/lib/sci/ph-laplace.ts';

export default async (check) => {
  const rel = (a, b, t) => Math.abs(a - b) <= t * Math.abs(b);
  const coax = [{ kind: 'circle', x: 0, y: 0, r: 0.01, v: 100 }, { kind: 'ring', x: 0, y: 0, r: 0.04, v: 0 }];
  const g = P.rasterize(coax, 101, 0.1), s = P.solve(g, 'ground', 1e-12);
  check(`laplace: SOR converges (${s.iters} sweeps)`, s.iters < 5000 && s.change < 1e-9);
  check('laplace: coax potential matches SciPy spsolve on the same grid', Math.abs(s.V[70 * 101 + 50] - 48.611838604762745) < 1e-6);
  const q = P.charges(s.V, g, 'ground');
  check('laplace: coax capacitance per metre matches the SciPy discrete Gauss sum', rel(q.byVolt.get(100) / 100, 3.9573084708453585e-11, 1e-6));
  check('laplace: coax capacitance within 3 % of 2πε0/ln(b/a) on a 101 grid', rel(q.byVolt.get(100) / 100, (2 * Math.PI * 8.8541878188e-12) / Math.log(4), 0.03));
  check('laplace: charges add up to zero inside a grounded box', Math.abs([...q.byVolt.values()].reduce((a, b) => a + b, 0) + q.box) < 1e-6 * q.byVolt.get(100));
  check('laplace: energy agrees with the charge, W = ½ C V²', rel(P.energy(s.V, g), 0.5 * q.byVolt.get(100) * 100, 0.01));
  { const g2 = P.rasterize(coax, 201, 0.1), s2 = P.solve(g2, 'ground', 1e-11), c2 = P.charges(s2.V, g2, 'ground').byVolt.get(100) / 100, exact = (2 * Math.PI * 8.8541878188e-12) / Math.log(4);
    check('laplace: a finer grid gets closer to the exact coax value', Math.abs(c2 - exact) < Math.abs(q.byVolt.get(100) / 100 - exact)); }
  // Open boundary, two wires at ±50 V.
  const tw = [{ kind: 'circle', x: -0.02, y: 0, r: 0.005, v: 50 }, { kind: 'circle', x: 0.02, y: 0, r: 0.005, v: -50 }];
  const gt = P.rasterize(tw, 101, 0.1), st = P.solve(gt, 'open', 1e-12);
  check('laplace: open-boundary twin wires match SciPy spsolve', Math.abs(st.V[50 * 101 + 60] + 27.25576786088124) < 1e-5 && Math.abs(st.V[80 * 101 + 50]) < 1e-5);
  check('laplace: open-boundary charge matches SciPy and is balanced', rel(P.charges(st.V, gt, 'open').byVolt.get(50), 1.178273511214248e-09, 1e-5) && rel(-P.charges(st.V, gt, 'open').byVolt.get(-50), 1.178273511214248e-09, 1e-5));
  // Parallel plates far from the edges: uniform field V/d between them.
  { const pl = [{ kind: 'line', x1: -0.04, y1: 0.005, x2: 0.04, y2: 0.005, v: 50 }, { kind: 'line', x1: -0.04, y1: -0.005, x2: 0.04, y2: -0.005, v: -50 }];
    const gp = P.rasterize(pl, 201, 0.1), sp = P.solve(gp, 'ground', 1e-11), p = P.probe(sp.V, gp, 0, 0);
    check(`laplace: field between wide plates is V/d (${p.ey.toFixed(0)} V/m)`, Math.abs(p.v) < 1e-6 && rel(-p.ey, 100 / 0.01, 0.12)); }
  // Symmetry and probe interpolation.
  check('laplace: probe at a node returns the node value', Math.abs(P.probe(s.V, g, 0, 0.02).v - s.V[70 * 101 + 50]) < 1e-9);
  check('laplace: coax field points outward from the + conductor', P.probe(s.V, g, 0.025, 0).ex > 0 && Math.abs(P.probe(s.V, g, 0.025, 0).ey) < 1e-6 * P.probe(s.V, g, 0.025, 0).ex);
  check('laplace: shapes close on the grid', (() => { const gg = P.rasterize([{ kind: 'ring', x: 0, y: 0, r: 0.033, v: 1 }], 61, 0.1); let leak = false; const n = 61;
    // flood fill from the centre must not reach the edge
    const seen = new Uint8Array(n * n), st2 = [30 * n + 30]; while (st2.length) { const k = st2.pop(); if (seen[k] || gg.fixed[k]) continue; seen[k] = 1; const i = k % n, j = (k / n) | 0; if (i === 0 || j === 0 || i === n - 1 || j === n - 1) { leak = true; break; } st2.push(k + 1, k - 1, k + n, k - n); } return !leak; })());

  // --- New with the article on corona onset in a wire-cylinder precipitator
  // (/blog/discoveries/wire-cylinder-esp-corona-onset-peek-law-tables-three-percent-higher/).
  // El-Mohandes, Abdel-Salam and El-deen (2016), MATEC Web of Conf. 55: 05002, doi:10.1051/matecconf/20165505002 (CC BY 4.0).
  {
    const abs = (a, b, tol) => Math.abs(a - b) <= tol;
    const EPS0 = 8.8541878128e-12;
    const coax = (RM, n, L) => {
      const g = P.rasterize([{ kind: 'ring', x: 0, y: 0, r: RM, v: 0 }, { kind: 'circle', x: 0, y: 0, r: 0.005, v: 1000 }], n, L);
      const s = P.solve(g, 'ground', 1e-9, 300000);
      return { g, V: s.V, C: (P.charges(s.V, g, 'ground', 1).byVolt.get(1000) ?? 0) / 1000 };
    };
    // 1. The 5 mm / 75 mm pair on the tool's finest grid, as the article's Figure 2 and its table report it.
    const A = coax(0.075, 161, 0.16), Cex = (2 * Math.PI * EPS0) / Math.log(15);
    check('laplace: coax 5/75 mm on a 161 grid gives 20.245 pF/m against 20.543 exact', abs(A.C * 1e12, 20.2454, 2e-3) && abs(Cex * 1e12, 20.5434, 2e-3));
    { const p = P.probe(A.V, A.g, 0.025, 0);
      check('laplace: coax probe at 2.5 cm gives 398.0 V and 14.56 kV/m', abs(p.v, 398.03, 0.05) && abs(Math.hypot(p.ex, p.ey) / 1000, 14.564, 5e-3)); }
    // 2. At a fixed surface field the near-wire profile does not depend on the outer radius: the normalised
    // profiles for R/r = 10, 15 and 20 agree to better than 0.4 %. This is the geometric claim behind Figure 3.
    const prof = [0.05, 0.075, 0.1].map((RM) => { const c = coax(RM, 221, 0.22);
      const f = (x) => { const q = P.probe(c.V, c.g, x, 0); return Math.hypot(q.ex, q.ey); }, ref = f(0.0075), ys = [];
      for (let k = 7.5; k <= 40; k += 0.5) ys.push(f(k / 1000) / ref); return ys; });
    let spread = 0;
    for (let i = 0; i < prof[0].length; i++) { const v = prof.map((y) => y[i]); spread = Math.max(spread, Math.max(...v) / Math.min(...v) - 1); }
    check('laplace: normalised near-wire profile is the same for R/r = 10, 15, 20 (within 0.4 %)', spread < 4e-3);
    // 3. The closed-form inversion the article uses: each printed onset voltage names one surface field,
    // and the ratio to Peek's law is 1.02, 1.03 and 1.06 as the cylinder grows from 10 to 20 cm.
    const peekE = (rcm) => 31 * (1 + 0.308 / Math.sqrt(rcm));
    const surf = (V, r, R) => V / (r * Math.log(R / r));
    const base = surf(30.659, 0.1, 15); // the paper's own Figure 1 caption value
    check('laplace: the paper figure caption is Peek to 1e-4', abs(30.659 / (peekE(0.1) * 0.1 * Math.log(150)), 1, 2e-4));
    check('laplace: Table 1 surface fields 67.015, 63.024, 60.785 kV/cm',
      abs(surf(28.05942, 0.08, 15), 67.015, 1e-3) && abs(surf(31.57891, 0.1, 15), 63.024, 1e-3) && abs(surf(35.21861, 0.12, 15), 60.785, 1e-3));
    check('laplace: Table 2 is Peek x 1.02, 1.03, 1.06 to 1e-5',
      abs(surf(28.74174, 0.1, 10) / base, 1.02, 2e-5) && abs(surf(31.57891, 0.1, 15) / base, 1.03, 2e-5) && abs(surf(34.36458, 0.1, 20) / base, 1.06, 2e-5));
  }
};
