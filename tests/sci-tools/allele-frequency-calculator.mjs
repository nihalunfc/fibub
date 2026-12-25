// #312 Allele frequency calculator. Exact-test references from an exact enumeration with Python fractions
// (every heterozygote count's probability given the allele counts); chi-square from scipy.stats.chi2;
// Weir & Cockerham from scikit-allel 1.3.13 weir_cockerham_fst (its a, b, c are summed over both alleles, so
// twice ours); Nei's F-statistics from an independent numpy calculation.
import { hweExact, popStats, weirCockerham, neiF, pooled, hweMulti } from '../../src/lib/sci/hwefst.ts';

export default async (check) => {
  const rel = (name, got, want, tol = 1e-9) => check(`${name}: got ${got}, want ${want}`, Math.abs(got - want) <= tol * Math.max(1e-300, Math.abs(want)));
  const ref = [[[57, 14, 50], 5.562047311095335e-19], [[10, 40, 50], 0.6367558662349988], [[0, 1, 99], 1], [[25, 50, 25], 1], [[5, 10, 0], 0.11244377811094453], [[30, 5, 15], 2.156806415347185e-08], [[1, 0, 0], 1], [[3, 0, 2], 0.047619047619047616]];
  for (const [[a, b, c], p] of ref) rel(`HWE exact ${a}/${b}/${c}`, hweExact(a, b, c).p, p, 1e-7);
  { const d = hweExact(10, 40, 50); rel('HWE exact distribution sums to 1', d.probs.reduce((x, y) => x + y, 0), 1, 1e-12); }
  const s = popStats({ name: 'x', AA: 30, AB: 5, BB: 15 });
  rel('HWE chi-square', s.chi2, 30.437145272310108, 1e-9);
  rel('HWE chi-square p', s.pChi, 3.4486098437604994e-08, 1e-5);
  rel('allele frequency p', s.p, 0.65, 1e-12);
  rel('expected heterozygotes', s.eAB, 22.75, 1e-12);
  rel('FIS one population', s.Fis, 1 - 0.1 / 0.455, 1e-12);
  const pops = [{ name: 'A', AA: 30, AB: 5, BB: 15 }, { name: 'B', AA: 12, AB: 28, BB: 10 }, { name: 'C', AA: 4, AB: 20, BB: 26 }];
  const wc = weirCockerham(pops);
  rel('W&C FST (theta)', wc.Fst, 0.12398921832884097);
  rel('W&C FIT', wc.Fit, 0.32432432432432434);
  rel('W&C FIS', wc.Fis, 0.2286902286902287);
  rel('W&C a', 2 * wc.a, 0.06483809523809524); rel('W&C b', 2 * wc.b, 0.1047619047619048); rel('W&C c', 2 * wc.c, 0.35333333333333333);
  const nei = neiF(pops);
  rel('Nei FIS', nei.Fis, 0.21909532930602615); rel('Nei FST', nei.Fst, 0.09406006674082315); rel('Nei FIT', nei.Fit, 0.29254727474972186);
  check('Nei (1 − FIT) = (1 − FIS)(1 − FST)', Math.abs((1 - nei.Fit) - (1 - nei.Fis) * (1 - nei.Fst)) < 1e-12);
  const P = pooled(pops); check('pooled counts', P.AA === 46 && P.AB === 53 && P.BB === 51);
  // Three alleles at ovine KRTAP36-1 (blog: ovine-krtap36-1-tan-lambs-allele-frequencies-hardy-weinberg).
  {
    const k = hweMulti(['A', 'B', 'C'], new Map([['A/A', 5], ['A/B', 17], ['A/C', 34], ['B/B', 22], ['B/C', 82], ['C/C', 86]]));
    rel('KRTAP36-1 allele A frequency', k.p[0], 61 / 492, 1e-12);
    rel('KRTAP36-1 allele B frequency', k.p[1], 143 / 492, 1e-12);
    rel('KRTAP36-1 allele C frequency', k.p[2], 288 / 492, 1e-12);
    rel('KRTAP36-1 three-allele chi-square', k.chi2, 0.64514317, 1e-6);
    check('KRTAP36-1 degrees of freedom = 3', k.df === 3);
    rel('KRTAP36-1 chi-square p (published 0.886)', k.pChi, 0.886024, 1e-4);
    rel('KRTAP36-1 observed heterozygosity', k.Ho, 133 / 246, 1e-12);
    rel('KRTAP36-1 expected heterozygosity', k.He, 0.55749719, 1e-7);
    rel('KRTAP36-1 smallest expected count', k.minExpected, 3.78150, 1e-4);
    const c = popStats({ name: 'C vs rest', AA: 86, AB: 116, BB: 44 });
    rel('KRTAP36-1 C-vs-rest FIS', c.Fis, 0.02859477, 1e-7);
    rel('KRTAP36-1 C-vs-rest exact p', c.pExact, 0.693578, 1e-5);
  }
  // New with the TLR3 rs3775291 case-control article (Wang et al. 2026, doi:10.3389/fgene.2026.1839603): absolute-difference helper.
  { const ad = (a, b, t) => Math.abs(a - b) <= t;
    const c = popStats({ name: 'controls', AA: 51, AB: 170, BB: 224 }), z = popStats({ name: 'patients', AA: 32, AB: 168, BB: 194 });
    check('TLR3 controls: HWE chi-square 4.44, one-df P 0.035, exact P 0.034', ad(c.chi2, 4.44, 0.005) && ad(c.pChi, 0.035, 0.001) && ad(c.pExact, 0.034, 0.001));
    check('TLR3 patients: HWE chi-square 0.27, one-df P 0.60, exact P 0.72', ad(z.chi2, 0.27, 0.005) && ad(z.pChi, 0.60, 0.005) && ad(z.pExact, 0.716, 0.002));
    check('TLR3 age strata add to the overall genotype counts', [[26, 60, 70], [25, 110, 154]].reduce((a, r) => a.map((v, i) => v + r[i]), [0, 0, 0]).join() === '51,170,224' && [[15, 97, 104], [17, 71, 90]].reduce((a, r) => a.map((v, i) => v + r[i]), [0, 0, 0]).join() === '32,168,194'); }
};
