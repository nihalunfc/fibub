// Wigner symbols: checks against sympy.physics.wigner (reference values written by a scratch script; arguments are 2j and 2m).
import { readFileSync } from 'node:fs';
import { threeJ, clebschGordan, sixJ, nineJ, racahW, radSquare, radText, parseTwice, couplingTable, radFloat } from '../../src/lib/sci/wigner-symbols.ts';
const REF = JSON.parse(readFileSync(new URL('./wigner-symbols.ref.json', import.meta.url), 'utf8'));
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const close = (a, b) => Math.abs(a - b) <= 1e-12 * Math.max(1, Math.abs(b));
function cmp(name, got, want, sq, sign) {
  if (sq === undefined) return check(close(got.value, want), `${name}: ${got.value} vs ${want}`);
  const s = radSquare(got.rad);
  if (sq === '0') return check(!!got.zero && got.value === 0, `${name}: zero`);
  const [p, q] = sq.split('/');
  const gotSq = s ? `${s.p}${s.q === 1n ? '' : '/' + s.q}` : 'sum';
  check(close(got.value, want) && gotSq === sq && s.sign === sign, `${name}: ${radText(got.rad)} = ${got.value.toPrecision(10)} (value² ${gotSq}, sympy ${sq})`);
}
for (const [a, v, sq, sg] of REF.w3) cmp(`3j(${a})`, threeJ(...a), v, sq, sg);
for (const [a, v, sq, sg] of REF.cg) cmp(`CG(${a})`, clebschGordan(...a), v, sq, sg);
for (const [a, v, sq, sg] of REF.w6) cmp(`6j(${a})`, sixJ(a), v, sq, sg);
for (const [a, v] of REF.w9) cmp(`9j(${JSON.stringify(a)})`, nineJ(a), v);
for (const [a, v, sq] of REF.racah) cmp(`W(${a})`, racahW(...a), v, sq, v > 0 ? 1 : -1);
// Edge cases and extras
check(threeJ(2, 2, 2, 2, 0, 0).zero && /sum|zero|m1 \+ m2/.test(threeJ(2, 2, 2, 2, 0, 0).why), 'selection rule message for m sum');
check(parseTwice('3/2') === 3 && parseTwice('1.5') === 3 && parseTwice('2') === 4, 'half-integer parsing');
try { parseTwice('0.3'); check(false, 'rejects 0.3'); } catch { check(true, 'rejects 0.3'); }
// A full coupling table is orthogonal: each |J M> has norm 1.
{ const rows = couplingTable(3, 4); const bad = rows.filter((r) => Math.abs(r.terms.reduce((s, t) => s + radFloat(t.cg) ** 2, 0) - 1) > 1e-12); check(rows.length === 20 && bad.length === 0, `table 3/2 ⊗ 2 has ${rows.length} states, all normalised`); }
console.log(fails ? `${fails} of ${n} FAILED` : `${n}/${n} checks pass`);
process.exit(fails ? 1 : 0);
