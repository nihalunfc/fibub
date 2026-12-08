// Precision calculator against recent papers (tested 2026-12-08, paper-tests/precision-calculator.md).
// Zhou (2026), "High-Precision Computation and PSLQ Identification of Stokes Multipliers for Anharmonic Oscillators": instanton actions
// A_M = S0^(M-1), S0 = 2^(-1/(M-1)) B(1/(M-1), 3/2)/(M-1), e.g. A_4 = 0.2977398851423706587732447, A_11 = 0.2797731136891152693101861;
// C_2 = -sqrt(6/pi^3) = -0.43989681358154543367, |C_5| = 8 sqrt(3)/(Gamma(1/4) pi^(5/4)) = 0.91376011702492846899.
// Goulden (2026), arXiv 2602.06244: h(k) = sum_{n>=2} atanh(n^-k): h(2) = 0.650923..., h(3) = 0.202733... = ln(3/2)/2, h(4) = 0.082405..., h(6) = 0.017344...
import * as P from '../../src/lib/sci/precision-calculator.ts';
export default async (check) => {
  const ans = (e, d = 25) => P.compute(e, d, { timeMs: 30000 });
  const A = (M) => `(2^(-1/(${M}-1))*gamma(1/(${M}-1))*gamma(3/2)/gamma(1/(${M}-1)+3/2)/(${M}-1))^(${M}-1)`;
  check('precision: instanton action A_4 = 0.2977398851423706587732447 (Zhou 2026, Table 1)', ans(A(4)).text.startsWith('0.29773988514237065877324'));
  check('precision: instanton action A_11 = 0.2797731136891152693101861', ans(A(11)).text.startsWith('0.27977311368911526931018'));
  check('precision: C_2 = -sqrt(6/pi^3) = -0.43989681358154543367 and |C_5| = 0.91376011702492846899', ans('-sqrt(6/pi^3)', 20).text.startsWith('-0.4398968135815454336') && ans('8*sqrt(3)/(gamma(1/4)*pi^(5/4))', 20).text.startsWith('0.9137601170249284689'));
  const h = (k) => ans(`sum(atanh(1/n^${k}),n,2,inf)`, 20);
  check('precision: h(2), h(3), h(4), h(6) = 0.650923, 0.202733, 0.082405, 0.017344 (Goulden 2026) and h(3) = ln(3/2)/2', [[2, '0.650923'], [3, '0.202733'], [4, '0.082405'], [6, '0.017344']].every(([k, t]) => Number(h(k).text).toFixed(6) === t) && h(3).verified && h(3).text.slice(0, 20) === ans('ln(3/2)/2', 20).text.slice(0, 20));
};
