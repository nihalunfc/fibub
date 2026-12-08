// #T1365 Constant finder: headline numbers from recent papers (checked 2026-12-07). The digits are computed with mpmath from each paper's closed form (no digits are printed in the papers).
// Mathematics of continued-fraction constants: arXiv 2502.17533 (From Euler to AI: Unifying Formulas for Mathematical Constants): 5/4 - zeta(3) = sum 1/(n^3 (n^2 - 1)); pi - 3 = sum (-1)^(n+1)/(n(n+1)(2n+1));
// (3 pi + 4)/2; 1/(2 - 2G); 6e/(2e - 3) and 4e/(2e - 1) (G = Catalan). arXiv 2308.11829 (intrinsic order among constants): 6/zeta(3), 1/(2G). arXiv 2412.12361 (Ramanujan Library): sqrt(pi e / 2).
// Pinned: the ratio-of-linear-forms search added after these tests (x = (a + b c)/(d + e c)).
import * as C from '../../src/lib/sci/constant-finder.ts';
const CASES = [
  ['5/4 - zeta(3)', '0.0479430968404057146002618384885500092350137076595011182077284', /5 − 4·ζ\(3\)/],
  ['pi - 3', '0.141592653589793238462643383279502884197169399375105820974945', /−3 \+ π/],
  ['(3 pi + 4)/2', '6.71238898038468985769396507491925432629575409906265873146242', /4 \+ 3·π/],
  ['1/(2G)', '0.545872031851953050727079736666946162493025060704123672502957', /^x = 1 \/ \(2·G\)$/],
  ['6/zeta(3)', '4.99144423548424481209875767292918440650233838640236847567802', /^x = 6 \/ ζ\(3\)$/],
  ['1/(2 - 2G)', '5.94994389624701097932488905598634877971586888724409644569302', /^x = 1 \/ \(2 − 2·G\)$/],
  ['sqrt(pi e / 2)', '2.06636567706124646923469594214992632472276095849565422577833', /π\^\(1\/2\)·e\^\(1\/2\) \/ 2\^\(1\/2\)/],
  ['6e/(2e - 3)', '6.69372660322108358827775481645106774520919875037580927654564', /\/ \(/],
  ['4e/(2e - 1)', '2.45079934712112815793238233857772467712173805670798679992297', /\/ \(/],
];
export default async (check) => {
  for (const [name, digits, re] of CASES) {
    const r = C.identify(digits), c = r.candidates[0];
    check(`constant-finder: ${name} (arXiv 2502.17533 / 2308.11829 / 2412.12361) is identified, got ${c ? c.formula : 'nothing'}`, !!c && c.verdict === 'strong' && re.test(c.formula));
  }
  // limit, pinned so a change is noticed: 1/(zeta(3) - zeta(2) + 1) (arXiv 2308.11829, Eq. 7) needs two constants in the denominator
  check('constant-finder: 1/(zeta(3) - zeta(2) + 1) is not found (needs a ratio with two constants; a known limit)', !C.identify('1.79493629559480944823282490777320750447248050731424996997819').candidates.some((c) => c.verdict === 'strong'));
};
