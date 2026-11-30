// #162 LCA compare: how many times each input counts, the totals, the break-even number of uses, the
// "what would flip it" fractions and the seeded uncertainty run. Reference values worked by hand, plus the
// straw case of /blog/discoveries/plastic-straw-lca-greece-reusable-break-even-uses-recheck/
// (Eleni and Boukouvalas 2025, Polymers 17(9): 1235, CC BY 4.0).
import { count, totals, breakEven, flips, monteCarlo } from '../../src/lib/sci/lca.ts';

export default async (check) => {
  const abs = (a, b, tol = 1e-12) => Math.abs(a - b) <= tol;
  const row = (p, stage, item, amount, factor, perUse, unc = 0) => ({ p, stage, item, amount, factor, perUse, unc });

  // How many times a once-only input counts: one product made per `life` uses, rounded up.
  {
    const life = { A: 7, B: 1 };
    const once = row('A', 'Make', 'Body', 1, 1, false), per = row('A', 'Use', 'Wash', 1, 1, true);
    const got = [1, 6, 7, 8, 13, 14, 15, 21].map((n) => count(once, life, n));
    check('lca: a product lasting 7 uses is made 1, 1, 1, 2, 2, 2, 3, 3 times over 1 to 21 uses', JSON.stringify(got) === JSON.stringify([1, 1, 1, 2, 2, 2, 3, 3]));
    check('lca: exact multiples do not slip through floating point (7, 14, 21 uses give 1, 2, 3)', count(once, life, 7) === 1 && count(once, life, 14) === 2 && count(once, life, 21) === 3);
    check('lca: a per-use input counts once per use', count(per, life, 1) === 1 && count(per, life, 250) === 250);
  }

  // Totals, stage breakdown and contributions.
  {
    const life = { A: 100, B: 1 };
    const rows = [row('A', 'Make', 'Steel', 2, 3, false), row('A', 'Use', 'Wash', 1, 0.1, true), row('B', 'Make', 'Cup', 1, 0.5, true)];
    const t = totals(rows, life, 20);
    check('lca: totals by hand (A = 2x3 + 20x0.1 = 8, B = 20x0.5 = 10)', abs(t.A, 8) && abs(t.B, 10));
    check('lca: stage breakdown (A Make 6, A Use 2, B Make 10)', abs(t.byA.get('Make'), 6) && abs(t.byA.get('Use'), 2) && abs(t.byB.get('Make'), 10));
    check('lca: per-row contributions sum to the two totals', abs(t.contrib.reduce((s, v) => s + v, 0), 18));
    // A replacement at 101 uses doubles the once-only input.
    const t2 = totals(rows, life, 101);
    check('lca: a second product is made past the lifetime (2 x 6 = 12 for Make)', abs(t2.byA.get('Make'), 12));
  }

  // Break-even.
  {
    const life = { A: 1000000, B: 1 };
    const A10 = [row('A', 'Make', 'Body', 1, 10, false), row('B', 'Use', 'Disposable', 1, 1, true)];
    // breakEven returns the first number of uses at which the sign of A - B changes, and a dead heat counts,
    // so 10 units against 1 a use is reported at 10 (the tie), not 11 (the first strict win).
    check('lca: a 10-unit one-off against 1 unit a use breaks even at 10 uses (the dead heat)', breakEven(A10, life, 1000) === 10);
    const A105 = [row('A', 'Make', 'Body', 1, 10.5, false), row('B', 'Use', 'Disposable', 1, 1, true)];
    check('lca: with no dead heat it is the first strict win (10.5 against 1 a use gives 11)', breakEven(A105, life, 1000) === 11);
    const never = [row('A', 'Make', 'Body', 1, 10, false), row('A', 'Use', 'Wash', 1, 1, true), row('B', 'Use', 'Disposable', 1, 1, true)];
    check('lca: equal per-use costs plus a one-off never break even (not a number, not a big integer)', Number.isNaN(breakEven(never, life, 50000)));
    const worse = [row('A', 'Make', 'Body', 1, 10, false), row('A', 'Use', 'Wash', 1, 2, true), row('B', 'Use', 'Disposable', 1, 1, true)];
    check('lca: a reusable product whose wash costs more than the disposable never breaks even', Number.isNaN(breakEven(worse, life, 50000)));
  }

  // New with the article: the drinking-straw case, from the paper's own stage values.
  {
    const N = 50, life = { A: 100000, B: 1 };
    const PL = { raw: 5.07e-2, prod: 1.03e-2, eol: 2.30e-2 }, ME = { raw: 5.90e-2, prod: 2.50e-2, use: 1.69e-1 };
    const wash = ME.use / N, perStraw = (PL.raw + PL.prod + PL.eol) / N;
    const rows = (w) => [
      row('A', 'Materials', 'Steel straw', 1, ME.raw, false), row('A', 'Production', 'Making', 1, ME.prod, false), row('A', 'Use', 'Dishwashing', 1, w, true),
      row('B', 'Materials', 'PP', 1, PL.raw / N, true), row('B', 'Production', 'Extrusion', 1, PL.prod / N, true), row('B', 'End of life', 'Disposal', 1, PL.eol / N, true),
    ];
    check('lca: straws, the paper\'s stages add to 0.0840 (plastic) and 0.2530 (metal) a year', abs(perStraw * N, 0.084, 1e-12) && abs(ME.raw + ME.prod + ME.use, 0.253, 1e-12));
    check('lca: one wash (0.00338) costs twice a whole plastic straw (0.00168)', abs(wash, 0.00338, 1e-12) && abs(perStraw, 0.00168, 1e-12) && abs(wash / perStraw, 2.0119047619047623, 1e-9));
    const t50 = totals(rows(wash), life, 50), t1000 = totals(rows(wash), life, 1000);
    check('lca: straws at 50 uses give 0.2530 and 0.0840; at 1000 uses 3.464 and 1.680', abs(t50.A, 0.253, 1e-12) && abs(t50.B, 0.084, 1e-12) && abs(t1000.A, 3.464, 1e-12) && abs(t1000.B, 1.68, 1e-12));
    check('lca: the steel straw has no break-even number of uses on the paper\'s numbers', Number.isNaN(breakEven(rows(wash), life, 200000)));
    check('lca: a 70 % cleaner wash breaks even at 127 uses, a 60 % cut at 257, a 50 % cut never', breakEven(rows(wash * 0.3), life, 200000) === 127 && breakEven(rows(wash * 0.4), life, 200000) === 257 && Number.isNaN(breakEven(rows(wash * 0.5), life, 200000)));
    // The washing row must shrink by the whole of the gap to equalise the totals at 50 uses.
    const f = flips(rows(wash), life, 50);
    check('lca: flips says removing the washing row entirely (-1) equalises the totals at 50 uses', abs(f[2], -1, 1e-12) && f[0] < -1 && f[3] > 0);
  }

  // Monte Carlo is seeded, so it does not drift between runs.
  {
    const life = { A: 1000, B: 1 };
    const rows = [row('A', 'Make', 'Body', 1, 10, false, 0.2), row('B', 'Use', 'Disposable', 1, 1, true, 0.2)];
    const a = monteCarlo(rows, life, 20, 4000, 7), b = monteCarlo(rows, life, 20, 4000, 7), c = monteCarlo(rows, life, 20, 4000, 8);
    check('lca: the same seed gives the same uncertainty run, another seed does not', a.pA === b.pA && a.p50 === b.p50 && a.p5 === b.p5 && a.p50 !== c.p50 && a.p5 !== c.p5);
    check('lca: at 20 uses A (10 +/- 20 %) beats B (20 +/- 20 %) every draw', a.pA === 1 && a.p5 > 0 && a.p5 <= a.p50 && a.p50 <= a.p95);
    const even = monteCarlo([row('A', 'Make', 'Body', 1, 10, false, 0.5), row('B', 'Use', 'Disposable', 1, 1, true, 0.5)], life, 10, 20000, 3);
    check('lca: a genuinely close call comes out near a coin toss', even.pA > 0.3 && even.pA < 0.7);
  }
};
