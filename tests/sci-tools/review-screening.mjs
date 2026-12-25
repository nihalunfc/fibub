// #T1648 Review screening: Cohen's kappa, pinned to closed forms and to the five confusion matrices of
// Nawrath et al. (2026), Information 17(5): 501, doi:10.3390/info17050501 (CC BY). 500 records, 8 human inclusions.
import { cohenKappa, kappaLabel } from '../../src/lib/sci/review-screening.ts';

// Two decision maps carrying a chosen 2 x 2 table: human decisions in `h`, the screener's in `m`.
function table(tp, fp, tn, fn) {
  const h = {}, m = {}; let i = 0;
  const add = (hd, md, k) => { for (let j = 0; j < k; j++) { const key = 'r' + i++; h[key] = { d: hd }; m[key] = { d: md }; } };
  add('include', 'include', tp); add('exclude', 'include', fp); add('exclude', 'exclude', tn); add('include', 'exclude', fn);
  return cohenKappa(h, m, Object.keys(h));
}
// a = tp, b = fp, c = fn, d = tn in the usual 2 x 2 notation
const closed = (a, b, c, d) => (2 * (a * d - b * c)) / ((a + b) * (b + d) + (a + c) * (c + d));
const kap = (tp, fp) => table(tp, fp, 492 - fp, 8 - tp).kappa;

export default async (check, h) => {
  // perfect agreement and exactly-chance agreement
  h.near('kappa: two identical decision sets give exactly 1', table(8, 0, 492, 0).kappa, 1, 1e-12);
  h.near('kappa: 50/50 marginals agreeing only at chance give exactly 0', table(25, 25, 25, 25).kappa, 0, 1e-12);

  // the 2 x 2 closed form
  for (const [tp, fp, tn, fn] of [[7, 61, 431, 1], [3, 10, 482, 5], [12, 4, 30, 6]]) {
    h.rel(`kappa: matches 2(ad-bc)/((a+b)(b+d)+(a+c)(c+d)) for ${tp}/${fp}/${tn}/${fn}`,
      table(tp, fp, tn, fn).kappa, closed(tp, fp, fn, tn), 1e-12);
  }

  // a worked anchor with no decimals: 8 records, 6 agreements, each reviewer including 2 -> kappa = 1/3
  const A = {}, B = {}, keys = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  keys.forEach((k, i) => { A[k] = { d: i < 2 ? 'include' : 'exclude' }; B[k] = { d: i === 0 || i === 2 ? 'include' : 'exclude' }; });
  const k8 = cohenKappa(A, B, keys);
  h.near('kappa: the 8-record anchor has observed agreement exactly 3/4', k8.po, 3 / 4, 1e-12);
  h.near('kappa: and chance agreement exactly 5/8', k8.pe, 5 / 8, 1e-12);
  h.near('kappa: so kappa is exactly 1/3', k8.kappa, 1 / 3, 1e-12);
  check('kappa: 1/3 is labelled Fair after Landis and Koch', k8.label === 'Fair' && kappaLabel(1 / 3) === 'Fair');

  // the paper's five rows
  h.rel('kappa Information 17:501, GPT-4.1 and Claude 7/61/431/1 -> 0.16016 (printed .160)', table(7, 61, 431, 1).kappa, 0.16016472, 1e-7);
  h.rel('kappa Information 17:501, Gemini 2.0 Flash 8/70/422/0 -> 0.16172 (printed .162)', table(8, 70, 422, 0).kappa, 0.16171680, 1e-7);
  h.rel('kappa Information 17:501, Mistral Large 8/149/343/0 -> 0.06861 (printed .069)', table(8, 149, 343, 0).kappa, 0.06861029, 1e-7);
  h.rel('kappa Information 17:501, DeepSeek V3 3/10/482/5 -> 0.27128 (printed .271)', table(3, 10, 482, 5).kappa, 0.27127866, 1e-7);
  check('kappa Information 17:501: the three high-recall models are Slight and the 3-of-8 model is Fair',
    table(7, 61, 431, 1).label === 'Slight' && table(8, 70, 422, 0).label === 'Slight' && table(8, 149, 343, 0).label === 'Slight' && table(3, 10, 482, 5).label === 'Fair');

  // the low-prevalence inequality: perfect recall loses to 3-of-8 past 38 false positives
  check('kappa: at 8 positives in 500, perfect recall beats the 3-of-8 screener at 38 false positives but not at 39',
    kap(8, 38) > kap(3, 10) && kap(8, 39) < kap(3, 10));
  h.rel('kappa: perfect recall with 70 false positives scores 0.16172, below the 3-of-8 screener', kap(8, 70), 0.16171680, 1e-7);

  // guard: nothing decided by both reviewers
  const none = cohenKappa({ a: { d: 'include' } }, {}, ['a']);
  check('kappa: with no record decided by both, kappa is null and the label explains why', none.kappa === null && none.n === 0 && none.label.includes('both reviewers'));
};
