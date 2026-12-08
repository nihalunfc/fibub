// #766 Rubric grade calculator: weighted totals, bands and class summary checked against numpy (b2/rb_check.py).
import { parseLevels, parseBands, weightedPercent, gradeFor, summary } from '../../src/lib/sci/rubric.ts';

export default async (check, hh) => {
  const near = (a, b, t = 1e-12) => Math.abs(a - b) < t;
  const L = parseLevels('Excellent = 4\nGood = 3\nDeveloping: 2\nBeginning 1');
  check('rubric: levels parsed, highest first', L.length === 4 && L[0].name === 'Excellent' && L[3].points === 1);
  const B = parseBands('F: 0\nA: 85\nB: 70 %\nC 55\nD = 40');
  check('rubric: bands sorted', B.map((b) => b.grade).join('') === 'ABCDF');
  const C = [{ name: 'Content', weight: 40 }, { name: 'Organisation', weight: 20 }, { name: 'Evidence', weight: 25 }, { name: 'Language', weight: 15 }];
  const S = [[4, 3, 4, 3], [3, 3, 2, 4], [2, 2, 3, 2], [4, 4, 4, 4], [1, 2, 2, 3], [3, 4, 3, 2]];
  const pct = S.map((s) => weightedPercent(s, C, 4)), want = [91.25, 72.5, 56.25, 100, 43.75, 76.25];
  check('rubric: weighted percentages (numpy)', pct.every((p, i) => near(p, want[i])));
  check('rubric: grades', pct.map((p) => gradeFor(p, B)).join('') === 'ABCADB' && gradeFor(85, B) === 'A' && gradeFor(84.99, B) === 'B');
  const s = summary(pct);
  check('rubric: class summary (numpy)', s.n === 6 && near(s.mean, 73.33333333333333) && near(s.median, 74.375) && near(s.sd, 21.01586702153082, 1e-10) && s.min === 43.75 && s.max === 100);
  check('rubric: unmarked criterion gives no total', Number.isNaN(weightedPercent([4, NaN, 3, 2], C, 4)));
  check('rubric: equal weights are a plain average', near(weightedPercent([4, 2], [{ name: 'a', weight: 1 }, { name: 'b', weight: 1 }], 4), 75));
  check('rubric: bad lines refused', (() => { try { parseLevels('Good'); return false; } catch { return true; } })() && (() => { try { parseBands('A: 120'); return false; } catch { return true; } })() && (() => { try { parseLevels('A=1\nB=1'); return false; } catch { return true; } })());
  check('rubric: zero weights refused', (() => { try { weightedPercent([1], [{ name: 'a', weight: 0 }], 4); return false; } catch { return true; } })());

  // --- Qilian County rural tourism AHP-FCE audit (SHS Web Conf 151:01034, doi 10.1051/shsconf/202215101034)
  // The paper's three-level AHP hierarchy: criterion x factor x local weight must give the printed global weight.
  {
    const CRIT = { a: 0.551, b: 0.449 };
    const FAC = { a11: 0.229, a12: 0.401, a13: 0.370, b11: 0.352, b12: 0.327, b13: 0.321 };
    const IND = [
      [0.286, 0.036, 'a11'], [0.714, 0.090, 'a11'], [0.434, 0.096, 'a12'], [0.566, 0.125, 'a12'],
      [0.196, 0.040, 'a13'], [0.157, 0.032, 'a13'], [0.201, 0.041, 'a13'], [0.162, 0.033, 'a13'],
      [0.152, 0.031, 'a13'], [0.132, 0.027, 'a13'], [0.139, 0.022, 'b11'], [0.158, 0.025, 'b11'],
      [0.145, 0.023, 'b11'], [0.152, 0.024, 'b11'], [0.203, 0.032, 'b11'], [0.203, 0.032, 'b11'],
      [0.156, 0.023, 'b12'], [0.136, 0.020, 'b12'], [0.286, 0.042, 'b12'], [0.136, 0.020, 'b12'],
      [0.177, 0.026, 'b12'], [0.109, 0.016, 'b12'], [0.299, 0.043, 'b13'], [0.389, 0.056, 'b13'],
      [0.312, 0.045, 'b13'],
    ];
    const worst = Math.max(...IND.map(([loc, glob, f]) => Math.abs(loc * FAC[f] * CRIT[f[0]] - glob)));
    check('rubric: Qilian AHP hierarchy reproduces all 25 printed global weights', worst < 0.00011);
    hh.near('rubric: Qilian global indicator weights sum to 1', IND.reduce((s2, [, g]) => s2 + g, 0), 1, 5e-13);
    hh.near('rubric: Qilian factor weights sum to 1 inside each criterion', FAC.a11 + FAC.a12 + FAC.a13 + FAC.b11 + FAC.b12 + FAC.b13, 2, 5e-13);
    // Six factors, the paper's own global factor weights (criterion x factor), summing to 1.
    const W = [CRIT.a * FAC.a11, CRIT.a * FAC.a13, CRIT.a * FAC.a12, CRIT.b * FAC.b11, CRIT.b * FAC.b12, CRIT.b * FAC.b13];
    hh.near('rubric: Qilian global factor weights sum to 1', W.reduce((s2, w) => s2 + w, 0), 1, 1e-12);
    const NAMES = ['Location', 'Social', 'Tourism', 'Behaviour', 'Willingness', 'Capacity'];
    const CW = NAMES.map((name, i) => ({ name, weight: W[i] }));
    const CE = NAMES.map((name) => ({ name, weight: 1 }));
    // Printed cells x 6 are the factor scores on the paper's own 1 to 5 scale.
    const CELL = {
      Ladongtai: [0.646, 0.795, 0.771, 0.409, 0.782, 0.725],
      Chengdong: [0.600, 0.769, 0.742, 0.441, 0.722, 0.772],
      Dalang: [0.519, 0.604, 0.678, 0.168, 0.551, 0.472],
      Tuole: [0.565, 0.551, 0.549, 0.169, 0.435, 0.409],
    };
    const S = Object.fromEntries(Object.entries(CELL).map(([k, v]) => [k, v.map((x) => x * 6)]));
    // Equal weights reproduce the paper's printed totals exactly (the finding).
    hh.near('rubric: Qilian equal weights reproduce Ladongtai 4.128', weightedPercent(S.Ladongtai, CE, 5) * 5 / 100, 4.128, 5e-13);
    hh.near('rubric: Qilian equal weights reproduce Dalang 2.992', weightedPercent(S.Dalang, CE, 5) * 5 / 100, 2.992, 5e-13);
    hh.near('rubric: Qilian equal weights reproduce Tuole 2.678', weightedPercent(S.Tuole, CE, 5) * 5 / 100, 2.678, 5e-13);
    // The paper's own weights move Dalang over its own Fair/Better boundary at 3 of 5, i.e. 60 %.
    const BANDS = parseBands('Excellent: 80\nBetter: 60\nFair: 40\nPoor: 20\nVery poor: 0');
    hh.near('rubric: Qilian weighted Ladongtai percentage', weightedPercent(S.Ladongtai, CW, 5), 83.74706976, 1e-7);
    hh.near('rubric: Qilian weighted Chengdong percentage', weightedPercent(S.Chengdong, CW, 5), 82.008244, 1e-5);
    hh.near('rubric: Qilian weighted Dalang percentage', weightedPercent(S.Dalang, CW, 5), 61.669150, 1e-5);
    check('rubric: Qilian Dalang is Fair unweighted and Better weighted',
      gradeFor(weightedPercent(S.Dalang, CE, 5), BANDS) === 'Fair' && gradeFor(weightedPercent(S.Dalang, CW, 5), BANDS) === 'Better');
    check('rubric: Qilian Tuole stays Fair either way',
      gradeFor(weightedPercent(S.Tuole, CE, 5), BANDS) === 'Fair' && gradeFor(weightedPercent(S.Tuole, CW, 5), BANDS) === 'Fair');
  }
};
