// #975 Significant figures checker. Rounding compared with Python's decimal module (quantize with ROUND_HALF_UP and
// ROUND_HALF_EVEN) on 2,970 random numbers × 4 roundings with no mismatch; a sample is repeated here. Counting rules
// are the standard textbook ones.
import * as S from '../../src/lib/sci/phsigfig.ts';
export default async (check, h) => {
  const P = S.parse, cnt = (x) => { const p = P(x); return [p.min, p.max]; }, eq = (a, b) => a[0] === b[0] && a[1] === b[1];
  check('sigfig: counting rules', eq(cnt('0.00520'), [3, 3]) && eq(cnt('1200'), [2, 4]) && eq(cnt('1200.'), [4, 4]) && eq(cnt('1.200e3'), [4, 4]) && eq(cnt('100.0'), [4, 4]) && eq(cnt('40.07'), [4, 4]) && eq(cnt('7'), [1, 1]) && eq(cnt('−0.0300'), [3, 3]) && eq(cnt('6.02 × 10^23'), [3, 3]) && eq(cnt('1,234.50'), [6, 6]));
  check('sigfig: ambiguous flag and mask', P('1200').ambiguous && !P('1200.').ambiguous && P('0.0520').mask.map((m) => m.sig).join() === 'false,,false,true,true,true');
  check('sigfig: not numbers', P('abc') === null && P('') === null && P('1.2.3') === null && P('.') === null);
  const rs = (x, n, m) => S.toPlain(S.roundSig(P(x), n, m)), rp = (x, k, m) => S.toPlain(S.roundPlace(P(x), k, m));
  check('sigfig: 2.675 rounds to 2.68 exactly (no binary float error)', rs('2.675', 3, 'half-up') === '2.68' && rs('2.665', 3, 'half-even') === '2.66' && rs('2.675', 3, 'half-even') === '2.68' && rs('1.005', 3) === '1.01');
  check('sigfig: carrying into a new place', rs('9.96', 2) === '10' && S.toPlain(S.roundSig(P('9.96'), 3)) === '9.96' && rs('9.996', 3) === '10.0' && rs('0.09996', 2) === '0.10');
  const ref = [['-8193035', 1, '−8000000', '−8000000'], ['-0.6405', 3, '−0.641', '−0.640'], ['-145.421245', 4, '−145.4', '−145.4'], ['-32926.5', 4, '−32930', '−32930'], ['85545', 2, '86000', '86000'], ['32.021525', 3, '32.0', '32.0'], ['22003.325', 2, '22000', '22000']];
  check('sigfig: random cases match Python decimal', ref.every(([x, n, u, e]) => rs(x, n, 'half-up') === u && rs(x, n, 'half-even') === e));
  check('sigfig: decimal places', rp('3.14159', -2) === '3.14' && rp('-2.5', 0, 'half-even') === '−2' && rp('-2.5', 0, 'half-up') === '−3' && rp('1234', 2) === '1200');
  check('sigfig: scientific and nice forms', S.toSci(S.roundSig(P('1234'), 2)) === '1.2 × 10³' && S.nice(S.roundSig(P('1234'), 2)) === '1.2 × 10³' && S.nice(S.roundSig(P('0.0001234'), 2)) === '0.00012' && S.nice(S.roundSig(P('0.00001234'), 2)) === '1.2 × 10⁻⁵');
  const rpair = (v, u, rule, up) => { const r = S.reportPair(P(v), P(u), rule, 'half-up', up); return `${S.toPlain(r.v)} ± ${S.toPlain(r.u)}`; };
  check('sigfig: value ± uncertainty', rpair('9.81234', '0.0312', '1') === '9.81 ± 0.03' && rpair('9.81234', '0.0152', 'lead1') === '9.812 ± 0.015' && rpair('9.81234', '0.0252', 'lead12') === '9.812 ± 0.025' && rpair('9.81234', '0.0252', 'lead1') === '9.81 ± 0.03' && rpair('1234.5', '23', '1') === '1230 ± 20' && rpair('9.81234', '0.0312', '1', true) === '9.81 ± 0.04' && rpair('9.81234', '0.0300', '1', true) === '9.81 ± 0.03');
  const cb = (xs, op) => S.toPlain(S.combine(xs.map(P), op).rounded);
  check('sigfig: sum rule (decimal places)', cb(['12.11', '18.0', '1.013'], 'add') === '31.1' && cb(['1200', '34.5'], 'add') === '1200' && cb(['5.67', '1.2'], 'sub') === '4.5');
  check('sigfig: product rule (significant figures)', cb(['4.56', '1.4'], 'mul') === '6.4' && cb(['1200', '3.0'], 'div') === '400' && S.combine(['1200', '3.0'].map(P), 'div').figures === 2 && cb(['2.000', '3.00'], 'div') === '0.667');

  // --- The published uncertainty budget of a grade III standard metallic scale, MATEC Web of Conferences 363: 01016
  // (doi:10.1051/matecconf/202236301016, CC BY 4.0), rebuilt cell by cell with this module's exact decimal rounding.
  // See src/blog/discoveries/length-scale-calibration-uncertainty-budget-temperature-divisor.md.
  {
    const Lmm = [0, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000];
    const cellsPrinted = [
      [0.15, 0.26, 0.36, 0.47, 0.57, 0.68, 0.78, 0.89, 0.99, 1.1, 1.2],
      [-1.35, -1.35, -1.35, -1.35, -1.35, -1.35, -1.35, -1.35, -1.35, -1.35, -1.35],
      [0, 0.06, 0.12, 0.17, 0.23, 0.29, 0.35, 0.4, 0.46, 0.52, 0.58],
      [0, 0.26, 0.53, 0.79, 1.06, 1.32, 1.59, 1.85, 2.12, 2.38, 2.65],
      [0, 0.06, 0.12, 0.17, 0.23, 0.29, 0.35, 0.4, 0.46, 0.52, 0.58],
      [0, 0.25, 0.5, 0.75, 0.99, 1.24, 1.49, 1.74, 1.99, 2.24, 2.48],
      [1.3, 1.3, 1.3, 1.3, 1.3, 1.3, 1.3, 1.3, 1.3, 1.3, 1.3],
      [0.29, 0.29, 0.29, 0.29, 0.29, 0.29, 0.29, 0.29, 0.29, 0.29, 0.29],
    ];
    const ucPrinted = [1.9, 1.95, 2.07, 2.25, 2.48, 2.74, 3.03, 3.34, 3.66, 4, 4.34];
    const place2 = (v) => +S.toPlain(S.roundPlace(P(v.toFixed(12)), -2)).replace('−', '-');
    const uAlpha = 1 / Math.sqrt(3), sRep = 1.91, uTprinted = 0.23, aS = 11.5, aX = 10.8;
    const term = (a, L, u) => a * L * 1e-3 * u;
    const cells = (L, uT = uTprinted, div = Math.SQRT2) => [0.15 + 1.05e-3 * L, -sRep / div, term(uAlpha, L, 1), term(aS, L, uT), term(uAlpha, L, 1), term(aX, L, uT), 1.3, 0.29];
    let cellHits = 0;
    Lmm.forEach((L, i) => cells(L).forEach((v, j) => { if (place2(v) === cellsPrinted[j][i]) cellHits++; }));
    check('sigfig budget: all 88 printed contributions reproduce when rounded to two decimals', cellHits === 88);
    const ucOf = (L, uT, div) => Math.hypot(...cells(L, uT, div));
    check('sigfig budget: all 11 printed combined uncertainties reproduce', Lmm.every((L, i) => place2(ucOf(L)) === ucPrinted[i]));
    // The printed, already-rounded cells do NOT reproduce the printed total at 800 and 1000 mm: the authors kept full precision.
    const fromRounded = (i) => place2(Math.hypot(...cellsPrinted.map((r) => r[i])));
    check('sigfig budget: rounding the cells first breaks exactly two of the eleven totals', Lmm.map((_, i) => fromRounded(i) === ucPrinted[i]).filter((b) => !b).length === 2 && fromRounded(10) === 4.35 && fromRounded(8) === 3.67);
    // A rectangular tolerance of +-0.2 degC has standard uncertainty 1/(5 sqrt 3); the printed 0.23 is twice that, 2/(5 sqrt 3).
    h.rel('sigfig budget: 0.2 degC rectangular gives 1/(5 sqrt 3)', 0.2 / Math.sqrt(3), 1 / (5 * Math.sqrt(3)), 1e-12);
    h.near('sigfig budget: the printed 0.23 degC is 2/(5 sqrt 3) to two decimals', place2(2 / (5 * Math.sqrt(3))), 0.23, 0);
    h.rel('sigfig budget: the printed temperature term is twice what the stated tolerance allows', (2 / (5 * Math.sqrt(3))) / (0.2 / Math.sqrt(3)), 2, 1e-12);
    // Repeatability: 1.91 / sqrt 2 (a mean of two) is the printed 1.35; a mean of four would give 0.955.
    h.near('sigfig budget: repeatability term is s/sqrt(2) rounded', place2(sRep / Math.SQRT2), 1.35, 0);
    h.near('sigfig budget: a mean of four readings would give 0.955', sRep / 2, 0.955, 1e-12);
    // Repairing the temperature divisor drops the 1000 mm budget by about 31 %.
    h.rel('sigfig budget: 1000 mm combined uncertainty as published', ucOf(1000), 4.344087667930594, 1e-12);
    h.rel('sigfig budget: 1000 mm combined uncertainty with the temperature divisor repaired', ucOf(1000, 0.2 / Math.sqrt(3)), 3.003889145757546, 1e-12);
    // The published linear envelope is conservative, worst near the middle of the range.
    check('sigfig budget: the linear envelope understates the budget only below 1.16 mm', Lmm.filter((L) => 1.9 + 2.5e-3 * L < ucOf(L) - 1e-12).join() === '0');
    h.rel('sigfig budget: at zero length the envelope is 0.0028 um low', 1.9 - ucOf(0), -0.0028005675845275135, 1e-9);
    h.rel('sigfig budget: worst over-statement of the linear envelope, at 407 mm', (1.9 + 2.5e-3 * 407) / ucOf(407) - 1, 0.1695385982653692, 1e-9);
    // GUM reporting: one or two figures in the uncertainty.
    check('sigfig budget: GUM rounding of 4.34409 um', S.toPlain(S.roundSig(P('4.34409'), 1)) === '4' && S.toPlain(S.roundSig(P('4.34409'), 2)) === '4.3');
  }
};
