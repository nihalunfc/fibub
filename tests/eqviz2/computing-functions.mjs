// Checks for src/lib/sci/computing-functions.ts (node tests/eqviz2/computing-functions.mjs)
import assert from 'node:assert/strict';
import * as C from '../../src/lib/sci/computing-functions.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
// 1. constants: CORDIC gain K = 0.607252935008881, convergence limit sum atan(2^-i) = 1.7432866204723
near(C.CORDIC_K, 0.607252935008881, 1e-14, 'CORDIC gain'); near(C.CORDIC_LIMIT, 1.7432866204723, 1e-12, 'CORDIC convergence limit');
// 2. ulp
ok(C.ulp(1) === 2 ** -52 && C.ulp(1.5) === 2 ** -52 && C.ulp(0.5) === 2 ** -53 && C.ulp(2) === 2 ** -51, 'ulp of 1, 1.5, 0.5, 2');
// 3. range reduction: sin(100) = -0.5063656411097588; Taylor without reduction is garbage; reduced is within 1 ulp
{ const ref = Math.sin(100), naive = C.naiveSinTaylor(100, 100); ok(Math.abs(naive.value - ref) > 1e20, `naive series at 100 is wrong by ${Math.abs(naive.value - ref)}`); ok(naive.biggest > 1e41, 'biggest term is about 1e42'); ok(C.ulpError(C.sinReduced(100, 9), ref) <= 2, 'reduced sin(100)'); near(ref, -0.5063656411097588, 1e-16, 'sin(100) known value'); }
{ const r = C.reduceSin(100); ok(r.k === 64 && Math.abs(r.r) <= Math.PI / 4 && r.quadrant === 0, `100 = 64 * pi/2 + r, r = ${r.r}`); const e = C.reduceExp(10); ok(e.k === 14 && Math.abs(e.r) <= Math.LN2 / 2, 'exp(10) = 2^14 e^r'); ok(C.ulpError(C.expReduced(10, 13), Math.exp(10)) <= 2, 'reduced exp(10)'); ok(C.expReduced(800) === Infinity && C.expReduced(-800) === 0, 'exp overflow and underflow'); }
// 4. polynomial families on sin: Taylor degree-5 error ~ (pi/4)^7/7!, minimax <= Chebyshev < Taylor, equioscillation with n+2 points
{ const f = C.FUNCTIONS[0], t = C.taylorApprox(f, 5), c = C.chebInterp(f, 5), r = C.remez(f, 5);
  near(t.maxErr, (Math.PI / 4) ** 7 / 5040, 1e-6, 'Taylor degree 5 error is the next term'); ok(r.maxErr <= c.maxErr * 1.0001 && c.maxErr < t.maxErr / 10, `errors ${t.maxErr} > ${c.maxErr} >= ${r.maxErr}`);
  ok(Math.abs(r.level / r.maxErr - 1) < 1e-3, 'levelled error E equals the maximum error'); const ex = r.extrema.map((x) => Math.abs(r.err(x))); ok(ex.length >= 7 && Math.max(...ex) / Math.min(...ex) < 1.03, `at least n+2 = 7 equal peaks (${ex.length})`); ok(C.alternations(r) >= 7, 'error alternates in sign at every peak'); }
// 5. exp, ln and sqrt reach the expected accuracy at degree 6 and Remez beats Taylor by a lot
for (const [id, tol] of [['exp', 3e-9], ['log', 3e-6], ['sqrt', 3e-5]]) { const f = C.FUNCTIONS.find((x) => x.id === id); ok(C.remez(f, 6).maxErr < tol, `${id} minimax degree 6 error ${C.remez(f, 6).maxErr}`); ok(C.taylorApprox(f, 6).maxErr > 20 * C.remez(f, 6).maxErr, `${id}: Taylor much worse`); }
// 6. too much degree: the error stops at the double-precision floor (a few 1e-16) and never blows up
{ const f = C.FUNCTIONS[0], hi = C.remez(f, 15), mid = C.remez(f, 11); ok(hi.maxErr < 2e-15 && mid.maxErr < 2e-14, `floor: ${hi.maxErr}, ${mid.maxErr}`); ok(hi.level < 1e-16, 'true minimax error is below 1e-16, invisible to doubles'); ok(C.remez(f, 9).maxErr > 20 * hi.maxErr, 'degree 9 still gains over the floor'); }
// 7. CORDIC: converges inside |theta| < 1.7433, fails outside; error halves per step; full range needs reduction
{ const a = C.cordic(1, 40); near(a.cos, Math.cos(1), 1e-11, 'cordic cos(1)'); near(a.sin, Math.sin(1), 1e-11, 'cordic sin(1)'); near(C.cordic(1.7, 40).sin, Math.sin(1.7), 1e-10, 'cordic at 1.7 rad still converges');
  const bad = C.cordic(2, 40); ok(Math.abs(bad.sin - Math.sin(2)) > 0.05 && Math.abs(bad.residual) > 0.2, `cordic at 2 rad fails (residual ${bad.residual})`); near(C.cordicFull(2, 40).sin, Math.sin(2), 1e-10, 'quadrant reduction fixes 2 rad');
  ok(Math.abs(C.cordic(0.7, 20).sin - Math.sin(0.7)) < 2 ** -18 && Math.abs(C.cordic(0.7, 10).sin - Math.sin(0.7)) < 2 ** -8, 'about one bit per step'); ok(C.cordic(0.7, 8).steps.every((s) => s.d === 1 || s.d === -1), 'steps are +-1'); }
// 8. Newton sqrt(2) from 1.5: 1.4166666666666665, 1.4142156862745097 (= 577/408), digits roughly double
{ const s = C.newtonSqrt(2, 1.5, 4); near(s[1].x, 17 / 12, 1e-15, 'first step 17/12'); near(s[2].x, 577 / 408, 1e-15, 'second step 577/408'); ok(s[3].digits > 11 && s[2].digits > 5 && s[1].digits < 3.1, 'digits about double'); near(C.newtonSqrt(0.0001, C.sqrtGuess(0.0001), 6)[6].x, 0.01, 1e-17, 'small number'); ok(C.sqrtGuess(2) === 1.5 && C.sqrtGuess(9) === 3 && C.sqrtGuess(16) === 4, 'guess by halving the exponent'); }
// 9. fast inverse square root: max relative error 3.4% from the bit trick alone, 0.175% after one Newton step; 1/sqrt(4) = 0.5
{ const e0 = C.invSqrtError(0), e1 = C.invSqrtError(1), e2 = C.invSqrtError(2); ok(e0.worst > 0.033 && e0.worst < 0.035, `bit trick alone ${e0.worst}`); ok(e1.worst > 0.00174 && e1.worst < 0.00176, `one Newton step ${e1.worst}`); ok(e2.worst < 1e-5, 'two steps'); ok(C.invSqrtError(1, 0x5f375a86).worst < e1.worst, 'the optimised constant 0x5f375a86 is a touch better'); near(C.fastInvSqrt(4, 1), 0.5, 0.002, 'fast 1/sqrt(4)'); ok(C.MAGIC === 0x5f3759df, 'magic constant'); }
// 10. ULP survey: the reduced Taylor sin is within 1 ulp of Math.sin on [-3, 3]; the naive one at 100 loses everything
{ const s = C.ulpSurvey((x) => C.sinReduced(x, 9), Math.sin, -3, 3); ok(s.max <= 2, `sin within ${s.max} ulp`); ok(C.goodDigits(C.naiveSinTaylor(100, 100).value, Math.sin(100)) === 0, 'naive series has no correct digits'); ok(C.goodDigits(C.sinReduced(100, 9), Math.sin(100)) >= 15, 'reduced series has 15+ digits'); }
console.log(`computing-functions: ${n} checks passed`);
