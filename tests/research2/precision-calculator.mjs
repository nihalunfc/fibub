// Precision calculator: 50 expressions against mpmath at 100 and 500 digits, and sums, integrals, limits and a root at 40 to 120 digits.
// Reference values were written by a scratch mpmath script (tests/research2/precision-calculator.ref.json).
import { readFileSync } from 'node:fs';
import * as P from '../../src/lib/sci/precision-calculator.ts';
const REF = JSON.parse(readFileSync(new URL('./precision-calculator.ref.json', import.meta.url), 'utf8'));
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
// normalise a decimal string to { sign, digits (no leading zeros), exp10 } with value = 0.d1d2... * 10^exp10
function norm(s) {
  let m = /^(-?)(\d*)\.?(\d*)(?:[eE]([-+]?\d+))?$/.exec(s.trim()); if (!m) return null;
  let ip = m[2], fp = m[3], ex = Number(m[4] || 0), all = ip + fp, k = ip.length + ex; const lead = all.match(/^0*/)[0].length;
  all = all.slice(lead); k -= lead; return { sign: m[1], digits: all.replace(/0+$/, ''), k };
}
// number of the first D digits that match, counting a difference of one unit in the last place as agreement (the tool rounds, the reference may be longer)
function agree(a, b, D = 40) {
  const x = norm(a), y = norm(b); if (!x || !y || x.sign !== y.sign) return 0;
  if (x.digits === '' && y.digits === '') return D;
  if (Math.abs(x.k - y.k) > 1) return 0;
  const L = Math.max(x.digits.length, y.digits.length, 3) + 2; const big = (z) => BigInt((z.digits + '0'.repeat(L)).slice(0, L)) * 10n ** BigInt(Math.max(0, z.k - Math.min(x.k, y.k)));
  const A = big(x), B = big(y), d = A > B ? A - B : B - A, mag = A > B ? A : B; // relative difference in digits
  if (d === 0n) return D; const dl = d.toString().length, ml = mag.toString().length; return Math.max(0, ml - dl - 1);
}
for (const D of [100, 500]) {
  let worst = Infinity, bad = [], t0 = Date.now();
  for (const r of REF.values) {
    let a; try { a = P.compute(r.expr, D, { timeMs: 60000 }); } catch (e) { bad.push(`${r.expr}: ${e.message}`); continue; }
    const k = agree(a.text, r.v, D), want = D - 2; worst = Math.min(worst, k - want);
    if (k < want || !a.verified) bad.push(`${r.expr}: ${k} of ${D} digits agree, verified ${a.verified}`);
  }
  check(bad.length === 0, `${REF.values.length} values at ${D} digits agree with mpmath (${((Date.now() - t0) / 1000).toFixed(1)} s)${bad.length ? ': ' + bad.slice(0, 4).join('; ') : ''}`);
}
for (const r of REF.ops) {
  let a; try { a = P.compute(r.expr, r.digits, { timeMs: 60000 }); } catch (e) { check(false, `${r.expr}: ${e.message}`); continue; }
  const k = agree(a.text, r.v, r.digits); check(k >= r.digits - 2 && a.verified, `${r.expr} to ${r.digits} digits: ${k} digits agree with mpmath, verified ${a.verified}`);
}
// wishlist 2026-12-08: besseli, besselk (whole and real order) and beta against mpmath at 50, 100 and 300 digits
for (const D of [50, 100, 300]) {
  const bad = []; let t0 = Date.now();
  for (const r of REF.bessel_beta) {
    let a; try { a = P.compute(r.expr, D, { timeMs: 60000 }); } catch (e) { bad.push(`${r.expr}: ${e.message}`); continue; }
    const k = agree(a.text, r.v, D); if (k < D - 2 || !a.verified) bad.push(`${r.expr}: ${k} of ${D} digits agree, verified ${a.verified}`);
  }
  check(bad.length === 0, `${REF.bessel_beta.length} besseli / besselk / beta values at ${D} digits agree with mpmath (${((Date.now() - t0) / 1000).toFixed(1)} s)${bad.length ? ': ' + bad.slice(0, 5).join('; ') : ''}`);
}
for (const [expr, want] of [['besselk(0, -1)', 'K needs x > 0'], ['besseli(1/2, -2)', 'needs x > 0'], ['beta(0, 2)', 'pole'], ['beta(-2, 2)', 'pole'], ['besselk(1, 5000)', 'up to 1000']]) { let m = ''; try { P.compute(expr, 30); } catch (e) { m = e.message; } check(m.includes(want), `${expr} gives a friendly message: ${m}`); }
{ const a = P.compute('beta(-3/2, 3/2)', 30); check(a.verified && a.text === '0', `beta(-3/2, 3/2) is exactly zero because a + b = 0 is a pole of the denominator: ${a.text}`); }
{ const a = P.compute('besseli(0, 0)', 20); check(a.text === '1', 'I_0(0) = 1'); const b = P.compute('besseli(2, 0)', 20); check(b.text === '0', 'I_2(0) = 0'); }
// identities that should give zero, cancellation handled by guard digits
{ const a = P.compute('exp(pi*sqrt(163)) - 640320^3 - 744', 20); check(a.verified && agree(a.text, '-7.4992740280181431112e-13', 20) >= 18, `e^(pi sqrt 163) - 640320^3 - 744 = ${a.text}`); }
{ const a = P.compute('sin(pi)', 30); check(a.text === '0' && a.verified, 'sin(pi) is zero to 30 digits'); }
// the verifier refuses to claim digits it cannot back: a number that needs more digits than the run has
{ const a = P.compute('(1+10^(-40)) - 1', 20); check(a.verified && agree(a.text, '1e-40', 20) >= 18, `(1 + 1e-40) - 1 = ${a.text}`); }
// edge cases with friendly errors
for (const [src, re] of [['sqrt(-2)', /not real/], ['1/0', /Division by zero/], ['ln(0)', /positive/], ['foo(2)', /do not know/], ['2 +', /ends too soon/], ['gamma(-3)', /pole/], ['zeta(1)', /pole/]]) {
  let m = ''; try { P.compute(src, 20); } catch (e) { m = e.message; } check(re.test(m), `${src}: "${m.slice(0, 50)}"`);
}
console.log(fails ? `${fails} of ${n} FAILED` : `all ${n} passed`);
process.exit(fails ? 1 : 0);
