// #664 mass and energy balance solver. Reference values from an independent NumPy calculation written for these
// tests (the same flowsheet's balance equations written out by hand and solved with numpy.linalg.solve, then the
// enthalpy balance solved the same way), plus degrees-of-freedom and closure checks.
import * as B from '../../src/lib/sci/massbal.ts';
export default async (check) => {
  const near = (a, b, rel) => Math.abs(a - b) <= rel * Math.max(Math.abs(b), 1e-9);
  const comps = 'Component, Molar mass, cp\nN2, 28.014, 29.1\nH2, 2.016, 28.8\nNH3, 17.031, 35.1\nAr, 39.948, 20.8';
  const units = 'mixer M1: S1 + S7 -> S2\nreactor R1: S2 -> S3 | N2 + 3 H2 -> 2 NH3 | N2 0.25 | dH -92000\nseparator SEP: S3 -> S4 + S5 | NH3 0.95 | T 25\nsplitter SPL: S5 -> S6 + S7 | 0.05';
  const feeds = 'S1: N2 100, H2 300, Ar 1 | T 150';
  const r = B.solveSheet(B.parseSheet(comps, units, feeds));
  const py = { S1: [100.0, 300.0, 0.0, 1.0], S7: [247.8260869565217, 743.4782608695659, 8.672828939860779, 18.999999999999982], S2: [347.8260869565217, 1043.478260869566, 8.672828939860779, 19.999999999999982], S3: [260.86956521739125, 782.6086956521746, 182.58587241812162, 19.999999999999982], S4: [0, 0, 173.45657879721554, 0], S5: [260.86956521739125, 782.6086956521746, 9.12929362090609, 19.999999999999982], S6: [13.043478260869563, 39.13043478260873, 0.4564646810453046, 0.9999999999999991] };
  check('massbal: example has 0 degrees of freedom (28 unknowns, 28 independent equations)', r.dof === 0 && r.consistent && r.unknowns === 28 && r.rank === 28);
  check('massbal: every stream flow matches numpy.linalg.solve', Object.entries(py).every(([s, f]) => f.every((v, c) => Math.abs(r.flows[r.streams.indexOf(s)][c] - v) < 1e-9 * Math.max(1, v))));
  check('massbal: extent of reaction 86.957 kmol/h', near(r.extent.R1, 86.95652173913042, 1e-12));
  check('massbal: mass closes at every unit', Object.values(r.massCheck).every((v) => Math.abs(v) < 1e-8));
  check('massbal: argon in equals argon out of the purge (inert balance)', near(r.flows[r.streams.indexOf('S6')][3], 1, 1e-12));
  const pyT = { S1: 150.0, S7: 25.0, S2: 60.36798434816713, S3: 280.61626726499946, S4: 25.0 };
  check('massbal: temperatures match the NumPy energy balance (mixer 60.37 °C, adiabatic reactor 280.62 °C)', Object.entries(pyT).every(([s, t]) => Math.abs(r.T[s] - t) < 1e-9));
  check('massbal: separator duty matches (−9,446,350 kJ/h)', near(r.duty.SEP, -9446350.0, 1e-9) && Math.abs(r.duty.R1) < 1e-6 && Math.abs(r.duty.M1) < 1e-6);
  { const u = B.solveSheet(B.parseSheet(comps, units, ''));
    check('massbal: without the feed, 4 degrees of freedom', u.dof === 4 && u.consistent && u.freeVars.length === 4); }
  { const s = B.solveSheet(B.parseSheet(comps, units, 'S1: N2 100, H2 300, Ar 1 | T 150\nS6 total 999'));
    check('massbal: a conflicting extra specification is caught', !s.consistent); }
  { const s = B.solveSheet(B.parseSheet(comps, units, 'S1: N2 100, H2 ?, Ar 1 | T 150\nS6 H2 39.130434782608695'));
    check('massbal: a spec on the purge instead of a feed flow recovers the H2 feed (300)', s.dof === 0 && s.consistent && near(s.flows[s.streams.indexOf('S1')][1], 300, 1e-9)); }
  { const s = B.solveSheet(B.parseSheet('A\nB', 'separator X: F -> P + W | A 0.9, B 0.2', 'F: A 50, B 50'));
    check('massbal: simple separator with no energy data', near(s.flows[s.streams.indexOf('P')][0], 45, 1e-12) && near(s.flows[s.streams.indexOf('W')][1], 40, 1e-12) && s.energyNote.includes('cp')); }
  check('massbal: reaction parser', JSON.stringify(B.parseReaction('2 A + B -> 3 C', ['A', 'B', 'C'])) === JSON.stringify({ A: -2, B: -1, C: 3 }));
  let msg = ''; try { B.solveSheet(B.parseSheet('A', 'mixer M: F1 + F2 -> P\nmixer N: F2 -> Q', 'F1: A 1')); } catch (e) { msg = e.message; }
  check('massbal: a stream entering two units is refused', msg.includes('enters both'));
  msg = ''; try { B.parseSheet('A', 'pump P1: F -> G', ''); } catch (e) { msg = e.message; }
  check('massbal: unknown unit type is refused', msg.includes('Could not read the unit line'));

  // --- New with the article butanol-water-toluene-flowsheet-material-balance-recycle (2026-11-30).
  // Frolkova et al. (2024), Processes 12(4): 821 (CC BY 4.0), variant I: n-butanol (B) + water (W) + toluene (TOL)
  // in three columns K1-K3 plus a decanter S, with the whole condensate recycled to K1.
  {
    const abs = (a, b, tol) => Math.abs(a - b) <= tol; // absolute, because several printed flows are 0
    const comps = 'B, 74.123\nW, 18.015\nTOL, 92.141';
    const units = ['mixer M1: F + SD -> FS',
      'separator K1: FS -> D1 + W1 | B 0.089639115250291, W 1, TOL 1',
      'separator S: D1 -> R1 + R2 | B 0.996103896103896, W 0.012887388769561, TOL 1',
      'separator K2: R1 -> D2 + W2 | B 1, W 1, TOL 0.709525843656557',
      'separator K3: R2 -> D3 + W3 | B 1, W 0.533727074914517, TOL 0',
      'mixer M2: D2 + D3 -> SD'].join('\n');
    const paper = { F: [78.20, 15.00, 6.80], SD: [7.70, 17.59, 16.61], FS: [85.90, 32.59, 23.41], D1: [7.70, 32.59, 23.41],
      W1: [78.20, 0, 0], R1: [7.67, 0.42, 23.41], R2: [0.03, 32.17, 0], D2: [7.67, 0.42, 16.61], W2: [0, 0, 6.80],
      D3: [0.03, 17.17, 0], W3: [0, 15.00, 0] };
    const sum = (v) => v.reduce((a, b) => a + b, 0);
    const r = B.solveSheet(B.parseSheet(comps, units, 'F: B 78.20, W 15.00, TOL 6.80'));
    const g = (s) => r.flows[r.streams.indexOf(s)];
    check('massbal: butanol flowsheet has 33 unknowns (11 streams x 3 components) and 0 degrees of freedom',
      r.unknowns === 33 && r.equations === 33 && r.rank === 33 && r.dof === 0 && r.consistent && r.streams.length === 11);
    check('massbal: it reproduces all 33 printed component flows of the paper’s variant I table',
      Object.entries(paper).every(([s, v]) => v.every((x, i) => abs(g(s)[i], x, 1e-8))));
    check('massbal: the recycle is 41.9 kmol/h and the column feed F* is 141.9 kmol/h',
      abs(sum(g('SD')), 41.9, 1e-8) && abs(sum(g('FS')), 141.9, 1e-8));
    check('massbal: the three products come out pure (78.2 butanol, 6.8 toluene, 15.0 water)',
      abs(g('W1')[0], 78.2, 1e-9) && abs(g('W1')[1] + g('W1')[2], 0, 1e-9) && abs(g('W2')[2], 6.8, 1e-9) && abs(g('W3')[1], 15, 1e-9));
    check('massbal: total distillate load is 105.6 kmol/h at the paper’s operating point',
      abs(sum(g('D1')) + sum(g('D2')) + sum(g('D3')), 105.6, 1e-8));
    check('massbal: all seven unit balances close on the paper’s printed numbers themselves',
      [[paper.F.map((v, i) => v + paper.SD[i]), paper.FS], [paper.FS, paper.D1.map((v, i) => v + paper.W1[i])],
        [paper.D1, paper.R1.map((v, i) => v + paper.R2[i])], [paper.R1, paper.D2.map((v, i) => v + paper.W2[i])],
        [paper.R2, paper.D3.map((v, i) => v + paper.W3[i])], [paper.SD, paper.D2.map((v, i) => v + paper.D3[i])],
        [paper.F, paper.W1.map((v, i) => v + paper.W2[i] + paper.W3[i])]]
        .every(([l, rr]) => l.every((v, i) => abs(v, rr[i], 1e-9))));
    check('massbal: mass closes at every unit of the butanol flowsheet', Object.values(r.massCheck).every((v) => Math.abs(v) < 1e-8));
    { // Shrinking the K2 toluene split cuts the recycle but leaves the three products untouched.
      const r2 = B.solveSheet(B.parseSheet(comps, units.replace('TOL 0.709525843656557', 'TOL 0.5'), 'F: B 78.20, W 15.00, TOL 6.80'));
      const g2 = (s) => r2.flows[r2.streams.indexOf(s)];
      check('massbal: a smaller K2 toluene split gives recycle 32.09 and F* 132.09 with the same products',
        abs(sum(g2('SD')), 32.09, 1e-6) && abs(sum(g2('FS')), 132.09, 1e-6) && abs(g2('W1')[0], 78.2, 1e-9) && abs(g2('W2')[2], 6.8, 1e-9)); }
  }
};
