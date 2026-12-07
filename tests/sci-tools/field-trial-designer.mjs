// #385 field trial designer: layouts are valid designs, reproducible from the seed, and match an independent
// Python implementation of the same generator and shuffle (5 layouts, cell for cell).
import { design, validate, toCsv, dfTable, mulberry32, shuffle, readTreatments } from '../../src/lib/sci/fieldtrial.ts';
import { tInv } from '../../src/lib/sci/stats.ts';

export default async (check) => {
  const T = (n) => Array.from({ length: n }, (_, i) => 'T' + (i + 1));
  // Reference sequences from the Python implementation (scratch ft.py, same mulberry32 and Fisher-Yates).
  {
    const L = design({ design: 'rcbd', treatments: T(5), reps: 4, seed: 12345 });
    const got = L.plots.slice().sort((a, b) => a.row - b.row || a.col - b.col).map((p) => p.trt).join(' ');
    check('field trial: RCBD seed 12345 matches the Python layout', got === 'T1 T3 T4 T2 T5 T5 T4 T1 T2 T3 T1 T3 T2 T4 T5 T3 T1 T2 T4 T5');
    const S = design({ design: 'latin', treatments: T(5), reps: 0, seed: 42 });
    const gs = S.plots.slice().sort((a, b) => a.row - b.row || a.col - b.col).map((p) => p.trt).join(' ');
    check('field trial: Latin square seed 42 matches the Python layout', gs === 'T2 T4 T5 T1 T3 T1 T3 T2 T4 T5 T3 T2 T4 T5 T1 T5 T1 T3 T2 T4 T4 T5 T1 T3 T2');
  }
  // mulberry32 first values for seed 1 (the published reference: 0.6270739405881613, 0.002735721180215478).
  { const r = mulberry32(1); check('field trial: mulberry32 reference values', Math.abs(r() - 0.6270739405881613) < 1e-15 && Math.abs(r() - 0.002735721180215478) < 1e-15); }
  // Validity over many seeds and sizes.
  let bad = 0, n = 0;
  for (let s = 1; s <= 60; s++) for (const t of [2, 3, 5, 7, 12]) {
    for (const d of ['crd', 'rcbd', 'latin']) {
      const L = design({ design: d, treatments: T(t), reps: 2 + (s % 4), seed: s * 977, cols: 1 + (s % 9), numbering: s % 2 ? 'block' : 'serial', serpentine: s % 3 === 0 });
      n++; if (validate(L).length || L.plots.length !== (d === 'latin' ? t * t : t * L.reps)) bad++;
    }
  }
  check(`field trial: ${n} random layouts are all valid designs`, bad === 0);
  // validate() catches broken layouts.
  {
    const L = design({ design: 'rcbd', treatments: T(4), reps: 3, seed: 5 });
    const b1 = L.plots.filter((p) => p.block === 1); const tmp = b1[0].trt; b1[0].trt = b1[1].trt;
    check('field trial: a treatment twice in a block is caught', validate(L).some((m) => m.includes('block 1')));
    b1[0].trt = tmp;
    const S = design({ design: 'latin', treatments: T(4), reps: 0, seed: 9 });
    const c = S.plots.find((p) => p.row === 1 && p.col === 1), d = S.plots.find((p) => p.row === 1 && p.col === 2);
    [c.trt, d.trt] = [d.trt, c.trt];
    const v = validate(S);
    check('field trial: swapping two plots in a Latin square row breaks the column property', v.some((m) => m.includes('column')) && !v.some((m) => m.includes('in row')));
  }
  // Same seed, same layout; another seed, another layout.
  {
    const a = toCsv(design({ design: 'crd', treatments: T(6), reps: 4, seed: 777 })), b = toCsv(design({ design: 'crd', treatments: T(6), reps: 4, seed: 777 })), c = toCsv(design({ design: 'crd', treatments: T(6), reps: 4, seed: 778 }));
    check('field trial: same seed gives the same layout, another seed does not', a === b && a !== c && a.split('\n')[0] === 'plot,row,column,replicate,treatment' && a.trim().split('\n').length === 25);
  }
  // Randomisation is fair: each treatment equally likely in each position of a block (chi-square over 6000 blocks).
  {
    const t = 4, N = 6000, cnt = Array.from({ length: t }, () => Array(t).fill(0));
    for (let s = 1; s <= N / 4; s++) for (const p of design({ design: 'rcbd', treatments: T(t), reps: 4, seed: s }).plots) cnt[Number(p.trt.slice(1)) - 1][p.col - 1]++;
    const e = N / t; let chi = 0; for (const r of cnt) for (const x of r) chi += (x - e) ** 2 / e;
    check(`field trial: treatment positions uniform (chi-square ${chi.toFixed(1)} on 9 df, below 21.7 = 1 % point)`, chi < 21.67);
    // Every permutation of 3 equally likely from shuffle (6 cells, chi-square 5 df, 1 % point 15.1).
    const rng = mulberry32(8), m = new Map(); for (let i = 0; i < 12000; i++) { const k = shuffle([0, 1, 2], rng).join(''); m.set(k, (m.get(k) ?? 0) + 1); }
    let c2 = 0; for (const x of m.values()) c2 += (x - 2000) ** 2 / 2000;
    check(`field trial: all 6 orders of 3 equally likely (chi-square ${c2.toFixed(1)})`, m.size === 6 && c2 < 15.09);
  }
  // Numbering.
  {
    const L = design({ design: 'rcbd', treatments: T(3), reps: 2, seed: 1, numbering: 'block', serpentine: true });
    const at = (r, c) => L.plots.find((p) => p.row === r && p.col === c).plot;
    check('field trial: block numbering 101.. and serpentine rows', at(1, 1) === 101 && at(1, 3) === 103 && at(2, 3) === 201 && at(2, 1) === 203);
    const S = design({ design: 'crd', treatments: T(3), reps: 3, seed: 1, cols: 4 });
    check('field trial: CRD on 4 columns has 3 rows, last row part filled', S.rows === 3 && S.plots.length === 9 && Math.max(...S.plots.map((p) => p.plot)) === 9);
  }
  check('field trial: ANOVA degrees of freedom', JSON.stringify(dfTable(design({ design: 'latin', treatments: T(5), reps: 0, seed: 1 }))) === JSON.stringify([['Rows', 4], ['Columns', 4], ['Treatments', 4], ['Error', 12], ['Total', 24]]) && dfTable(design({ design: 'rcbd', treatments: T(5), reps: 4, seed: 1 }))[2][1] === 12);
  // New with /blog/discoveries/finger-millet-intercrop-rcbd-critical-difference-recovered/: the 3 x 4 factorial
  // in a randomised complete block design of Shilpa et al. (2025), Front. Agron. 7: 1644473, and the error term
  // its printed standard errors imply. Reference values worked by hand and checked against SciPy's t.ppf.
  {
    const abs = (a, b, tol) => Math.abs(a - b) <= tol;
    const combos = []; for (const i of ['I1', 'I2', 'I3']) for (const n of ['N1', 'N2', 'N3', 'N4']) combos.push(i + n);
    const F = design({ design: 'rcbd', treatments: combos, reps: 3, seed: 1644473 });
    check('field trial: 3 x 4 factorial in 3 blocks is 36 plots on a 3 x 12 map, valid', F.plots.length === 36 && F.rows === 3 && F.cols === 12 && validate(F).length === 0);
    check('field trial: its ANOVA outline is blocks 2, treatments 11, error 22, total 35', JSON.stringify(dfTable(F)) === JSON.stringify([['Blocks', 2], ['Treatments', 11], ['Error', 22], ['Total', 35]]));
    const t5 = tInv(0.975, dfTable(F).find((r) => r[0] === 'Error')[1]);
    check('field trial: two-sided 5 % t on 22 error df is 2.073873 (SciPy t.ppf)', abs(t5, 2.0738730679039605, 1e-12));
    // S.Em. of an intercrop mean (12 plots), a nutrient mean (9 plots) and a cell mean (3 plots) share one MSE.
    const sem = { a: 56.34, b: 65.06, ab: 112.68 };
    check('field trial: the paper\'s three standard errors stand in the ratios the design fixes (2 and sqrt 3)', abs(sem.ab / sem.a, 2, 1e-9) && abs(sem.ab / sem.b, Math.sqrt(3), 2e-4));
    const mse = [[sem.ab, 3], [sem.b, 9], [sem.a, 12]].map(([s, n]) => n * s * s);
    check('field trial: all three give one error mean square, 38,090 (kg/ha)^2, root 195.17', mse.every((m) => abs(m, 38090.3, 15)) && abs(Math.sqrt(mse[0]), 195.1674, 1e-3));
    const cd = (s) => t5 * Math.SQRT2 * s;
    check('field trial: 5 % critical differences 165.2, 190.8 and 330.5 kg/ha', abs(cd(sem.a), 165.23, 0.01) && abs(cd(sem.b), 190.81, 0.01) && abs(cd(sem.ab), 330.48, 0.01));
    check('field trial: the best treatment beats the runner-up by exactly 2.00 critical differences', abs((3372.49 - 2711.64) / cd(sem.ab), 2.0, 0.005));
    // A CRD with the same 12 treatments and 3 replicates keeps the 2 block df in error, so its CD is smaller.
    const C = design({ design: 'crd', treatments: combos, reps: 3, seed: 7 });
    check('field trial: the same trial as a CRD has 24 error df, not 22', dfTable(C).find((r) => r[0] === 'Error')[1] === 24 && tInv(0.975, 24) < t5);
  }
  {
    let e1 = '', e2 = ''; try { design({ design: 'rcbd', treatments: ['A', 'A'], reps: 3, seed: 1 }); } catch (e) { e1 = e.message; }
    try { design({ design: 'rcbd', treatments: ['A'], reps: 3, seed: 1 }); } catch (e) { e2 = e.message; }
    check('field trial: duplicate and single treatments refused', e1.includes('different') && e2.includes('at least 2') && readTreatments('A, B\nC;;D').length === 4);
  }
};
