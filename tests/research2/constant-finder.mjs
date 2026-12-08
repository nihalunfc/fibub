// Constant finder: constants against mpmath (100 digits), PSLQ/LLL relations, algebraic numbers, continued fractions, no false positives.
// mpmath values were written by a scratch script (tests/research2/constant-finder.ref.json).
import { readFileSync } from 'node:fs';
import * as C from '../../src/lib/sci/constant-finder.ts';
const REF = JSON.parse(readFileSync(new URL('./constant-finder.ref.json', import.meta.url), 'utf8'));
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const agree = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return i - 2; };
// 1. constants to 100 digits
for (const id of C.ATOMS.map((a) => a.id).concat(['phi'])) {
  const s = C.constantDigits(id, 100), r = REF[id];
  const k = agree(s, r.slice(0, s.length)); // last digit may round differently
  check(k >= 99, `${id}: ${k} of 100 digits agree with mpmath`);
}
const find = (t, o) => C.identify(t, o);
// 2. zeta(2) digits -> pi^2/6
{ const r = find(REF._zeta2); const c = r.candidates.find((c) => c.kind === 'linear' && c.formula === 'x = π²/6');
  check(!!c && c.verdict === 'strong', 'ζ(2) digits are recognised as π²/6 (strong)'); }
// 3. minimal polynomial of 2^(1/3)+1: x^3 - 3x^2 + 3x - 3
{ const r = find(REF._cbrt2p1); check(r.algebraic.found && r.algebraic.degree === 3 && r.algebraic.coefs.join() === '3,-3,3,-1', `2^(1/3)+1 has minimal polynomial ${r.algebraic.poly}`); }
// 4. golden ratio
{ const r = find(REF.phi.slice(0, 80)); check(r.algebraic.found && r.algebraic.coefs.join() === '1,1,-1', `golden ratio: ${r.algebraic.poly}`);
  check(r.candidates.some((c) => c.formula === 'x = (1 + √5)/2'), 'golden ratio is written (1 + √5)/2'); }
// 5. Machin-like relation for pi
{ const W = 80, S = 10n ** 80n; const rel = C.findRelation([{ label: 'π', v: C.atomValue('pi', W), u: 0n }, { label: 'a5', v: C.atanOverN(5, W), u: 0n }, { label: 'a239', v: C.atanOverN(239, W), u: 0n }], W, 70, { method: 'both' });
  check(rel && rel.coef.join() === '1,-16,4', 'Machin: π = 16 atan(1/5) − 4 atan(1/239) found by PSLQ'); 
  const relL = C.findRelation([{ label: 'π', v: C.atomValue('pi', W), u: 0n }, { label: 'a5', v: C.atanOverN(5, W), u: 0n }, { label: 'a239', v: C.atanOverN(239, W), u: 0n }], W, 70, { method: 'lll' });
  check(relL && relL.coef.join() === '1,-16,4', 'Machin found by LLL too'); }
// 6. BBP formula: pi = 4 S1 - 2 S4 - S5 - S6
{ const W = 100; const B = (v) => ({ label: '', v, u: 0n }); const rel = C.findRelation([B(C.atomValue('pi', W)), B(C.bbpSum(1, W)), B(C.bbpSum(4, W)), B(C.bbpSum(5, W)), B(C.bbpSum(6, W))], W, 85, { method: 'pslq' });
  check(rel && rel.coef.join() === '1,-4,2,1,1', `BBP relation for π found: ${rel && rel.coef.join(',')}`); }
// 7. continued fraction of e and sqrt(2)
{ const cf = C.continuedFraction(C.parseDecimal(REF._e)); check(cf.terms.slice(0, 10).join() === '2,1,2,1,1,4,1,1,6,1' && cf.note.includes('e.'), 'continued fraction of e: 2;1,2,1,1,4,1,1,6,1,... recognised');
  const c2 = C.continuedFraction(C.parseDecimal(REF.sqrt2.slice(0, 60))); check(c2.terms.slice(0, 6).join() === '1,2,2,2,2,2' && c2.period && c2.period.join() === '2', '√2 = [1; 2, 2, 2, ...] with period 1'); }
// 8. no false positives on random digits (several lengths)
{ let seed = 12345; const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed; }; let bad = 0, tested = 0;
  for (const len of [20, 30, 50, 80]) for (let t = 0; t < 3; t++) { let s = '0.'; for (let i = 0; i < len; i++) s += String(Math.floor(rnd() / 65536) % 10); s = s.slice(0, -1) + '7'; tested++;
    const r = find(s); if (r.candidates.some((c) => c.verdict !== 'weak')) { bad++; console.log('   false positive:', s, r.candidates[0].formula, r.candidates[0].surprise.toFixed(1)); } }
  check(bad === 0, `random digits: no non-weak candidates in ${tested} trials`); }
// 9. user basis: 3G - 2 ln2 + gamma/5, found with PSLQ and LLL
{ const x = '1.4770455543920729984506487198972796823798797213124906143192877868554753607449078114137323';
  const r = C.searchUserBasis(x, 'catalan, ln2, gamma', true, 'both'); check(r.found && r.formula.includes('G') && r.agree.startsWith('PSLQ and LLL found the same'), `user basis: ${r.formula}`);
  const r2 = C.searchUserBasis(x, 'pi, e', true, 'pslq'); check(!r2.found, 'user basis that does not contain x: honest "not found"'); }
// 10. a rational and a product of powers
{ const r = find('0.14285714285714285714285714285714'); check(r.candidates[0].formula === 'x = 1/7' , 'repeating decimal is 1/7');
  const p = find('4.442882938158366247015880990060693698614621689375690223085395606956434793'); check(p.candidates.some((c) => c.kind === 'power' && c.formula === 'x = 2^(1/2)·π'), 'π√2 found as a product of powers'); }
// 11. edge cases
const bad = (fn, part) => { try { fn(); return false; } catch (e) { return e instanceof C.CfError && e.message.includes(part); } };
check(bad(() => find('1.2345'), 'at least 8 digits'), 'too few digits gives a friendly message');
check(bad(() => find('hello'), 'decimal'), 'text that is not a number gives a friendly message');
check(bad(() => find('0.000'), 'zero'), 'zero gives a friendly message');
check(bad(() => C.searchUserBasis('1.41421356237309504880', 'foo', true, 'pslq'), 'do not know'), 'unknown basis name gives a friendly message');
console.log(fails ? `${fails} of ${n} FAILED` : `${n}/${n} checks pass`);
process.exit(fails ? 1 : 0);
