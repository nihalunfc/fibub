// #847 fatigue S-N calculator: checked against SciPy (linregress on log-log data; brentq for where the load line
// meets each Goodman, Gerber, Soderberg and Morrow line; Miner's sum) on the page's made-up data set.
import { exampleSN, fitBasquin, stressAt, lifeAt, steelEndurance, equivalent, safety, yieldSafety, haighLine, miner } from '../../src/lib/sci/fatigue.ts';

export default async (check, h) => {
  const near = (a, b, rel) => Math.abs(a / b - 1) <= rel;
  const e = exampleSN();
  check('fatigue: example has 14 failures and 2 run-outs', e.S.length === 16 && e.runout.filter(Boolean).length === 2 && e.N[0] === 263);
  const f = fitBasquin(e.S, e.N, e.runout);
  check('fatigue: Basquin (log N on log S) matches scipy linregress', near(f.A, 832.92870914, 1e-9) && near(f.b, -0.083664716925, 1e-9) && near(f.r2, 0.97660252754, 1e-9) && near(f.sLog, 0.198406386676, 1e-9));
  check('fatigue: σf\' = A·2^−b', near(f.sf, 882.65994915824, 1e-9));
  const g = fitBasquin(e.S, e.N, e.runout, 'logS');
  check('fatigue: Basquin (log S on log N) matches scipy', near(g.A, 815.54896764738, 1e-9) && near(g.b, -0.081707174014424, 1e-9));
  const Se = stressAt(f, 1e7), p = { Su: 600, Sy: 450, sf: f.sf };
  check('fatigue: strength at 10⁷ cycles', near(Se, 216.249351127514, 1e-9) && near(lifeAt(f, Se), 1e7, 1e-9));
  const want = { goodman: [180, 1.16237120805893], gerber: [154.285714285714, 1.36684541589175], soderberg: [192.857142857143, 1.09186287635747], morrow: [169.165411512538, 1.23925317570194] };
  for (const [m, [sar, n]] of Object.entries(want)) check(`fatigue: ${m} equivalent stress and load-line safety factor match scipy brentq`, near(equivalent(m, 150, 100, p), sar, 1e-9) && near(safety(m, 150, 100, Se, p), n, 1e-9));
  check('fatigue: zero mean stress gives σa back', ['goodman', 'gerber', 'soderberg', 'morrow'].every((m) => equivalent(m, 150, 0, p) === 150 && near(safety(m, 150, 0, Se, p), Se / 150, 1e-12)));
  check('fatigue: mean stress at the limit is infinite', equivalent('goodman', 100, 600, p) === Infinity && equivalent('soderberg', 100, 500, p) === Infinity);
  check('fatigue: Shigley steel endurance rule', steelEndurance(600) === 300 && steelEndurance(2000) === 700);
  check('fatigue: Langer yield line', near(yieldSafety(150, 100, 450), 1.8, 1e-12));
  { const h = haighLine('gerber', 200, p, 4); check('fatigue: Gerber parabola on the Haigh diagram', h.x[2] === 300 && near(h.y[2], 150, 1e-12) && h.y[4] === 0); }
  const M = miner([{ sa: 300, sm: 0, n: 1e5 }, { sa: 250, sm: 50, n: 2e5 }, { sa: 200, sm: 100, n: 3e5 }, { sa: 120, sm: 0, n: 1e7 }], f, { method: 'goodman', ...p, Se });
  check('fatigue: Miner damage matches scipy', near(M.D, 0.924830808511279, 1e-9) && near(M.rows[1].N, 624460.138414258, 1e-9) && M.rows[3].N === Infinity && near(M.repeats, 1.08127885749148, 1e-9));
  const M2 = miner([{ sa: 120, sm: 0, n: 1e7 }], f, { method: 'none', ...p });
  check('fatigue: without an endurance limit the line is extended', near(M2.rows[0].N, (120 / f.A) ** (1 / f.b), 1e-12) && M2.D > 0);
  let threw = false; try { fitBasquin([1, 2], [3, 4]); } catch { threw = true; }
  check('fatigue: too few points is an error', threw);

  // New with the article on estimating aluminium S-N curves from tensile strength (MATEC Web Conf 338, 01026,
  // doi:10.1051/matecconf/202133801026). Table 2 writes each line as log N = mw log Sa + b. Su from its Table 1.
  {
    const SU = { awe: 243, a2017: 545, a2024: 473 };
    const T2 = {
      exp: { awe: [-7.1, 20.7], a2017: [-6.2, 19.8], a2024: [-8.1, 24.4] },
      fitnet: { awe: [-5, 15.3], a2017: [-5, 17.1], a2024: [-5, 16.8] },
      schijve: { awe: [-13.2, 33.4], a2017: [-13.2, 38.0], a2024: [-13.2, 37.2] },
      lee: { awe: [-16.2, 40.9], a2017: [-16.2, 46.5], a2024: [-16.2, 46.5] },
      proposed: { awe: [-17.0, 44.1], a2017: [-6.4, 22.6], a2024: [-8.2, 24.6] },
    };
    const onLine = (mw, b, N) => 10 ** ((b - Math.log10(N)) / Math.abs(mw));
    // The convention bridge the article rests on: three points on log N = mw log Sa + b, fitted as Basquin, must
    // return 1/b = mw exactly. Pinned for every one of the fifteen rows, not one.
    const keys = Object.keys(T2).flatMap((m) => Object.keys(SU).map((a) => [m, a]));
    check('fatigue: fitBasquin recovers mw and r2 = 1 for all fifteen published lines', keys.every(([m, a]) => {
      const [mw, b] = T2[m][a], Ns = [1e4, 1e5, 1e6], f = fitBasquin(Ns.map((N) => onLine(mw, b, N)), Ns);
      return Math.abs(1 / f.b - mw) < 1e-9 && Math.abs(f.r2 - 1) < 1e-12 && Math.abs(stressAt(f, 1e5) / onLine(mw, b, 1e5) - 1) < 1e-12;
    }));
    // Each fixed-slope method's intercept is log(reference life) - mw log(factor x Su). The FITNET rows come
    // from 0.30 Su at exactly a million cycles, and not at the paper's own 2 x 10^6 knee.
    const bAt = (mw, factor, Su, N) => Math.log10(N) - mw * Math.log10(factor * Su);
    check('fatigue: the FITNET rows reproduce from 0.30 Su at 1e6 cycles, inside the printed rounding',
      Object.keys(SU).every((a) => Math.abs(T2.fitnet[a][1] - bAt(-5, 0.30, SU[a], 1e6)) <= 0.05));
    check('fatigue: the same rows do not reproduce at the 2e6 knee', Object.keys(SU).every((a) => Math.abs(T2.fitnet[a][1] - bAt(-5, 0.30, SU[a], 2e6)) > 0.05));
    // Lee and Taylor: 0.40 Su at 5e8 hits the first row exactly; the third row equals the second instead of its own value.
    h.near('fatigue: Lee and Taylor for AW-6063 T6 is 0.40 Su at 5e8 cycles', T2.lee.awe[1], bAt(-16.2, 0.40, SU.awe, 5e8), 0.005);
    check('fatigue: the Lee and Taylor row for 2024 T351 holds the 2017-T4 value, 0.9 from its own',
      T2.lee.a2024[1] === T2.lee.a2017[1] && T2.lee.a2024[1] - bAt(-16.2, 0.40, SU.a2024, 5e8) > 0.9);
    // Schijve: all three sit the same distance below the 0.35 Su value, and imply 0.305 Su instead.
    const gap = Object.keys(SU).map((a) => bAt(-13.2, 0.35, SU[a], 5e8) - T2.schijve[a][1]);
    check('fatigue: the three Schijve rows sit one common offset below the 0.35 Su value', Math.max(...gap) - Math.min(...gap) < 0.04 && Math.min(...gap) > 0.7);
    check('fatigue: and imply a fatigue limit of 0.30 to 0.31 Su at 5e8 cycles', Object.keys(SU).every((a) => {
      const [mw, b] = T2.schijve[a], Ns = [1e4, 1e5, 1e6], f = fitBasquin(Ns.map((N) => onLine(mw, b, N)), Ns);
      const frac = stressAt(f, 5e8) / SU[a];
      return frac > 0.30 && frac < 0.31;
    }));
  }
};
