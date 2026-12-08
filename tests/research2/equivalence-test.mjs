// Equivalence test: the smallest margin the data support (the tightest margin at which TOST is still significant),
// found by bisection and checked against an independent root-find of statsmodels ttost_ind / ttost_paired (and scipy
// one-sided t tests for non-inferiority). Reference values: tests/research2/equivalence-test.ref.json.
import { readFileSync } from 'node:fs';
import { equivalence, smallestMargin, smallestEquivalentBound } from '../../src/lib/sci/equivalence-test.ts';
const REF = JSON.parse(readFileSync(new URL('./equivalence-test.ref.json', import.meta.url), 'utf8'));
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const near = (a, b, t = 1e-8) => Math.abs(a - b) <= t * (1 + Math.abs(b));
const X = [24.1, 23.8, 25.2, 24.6, 23.9, 24.4, 25.0, 24.2, 24.7, 23.7, 24.5, 24.9], Y = [24.5, 24.0, 25.1, 24.9, 24.3, 24.2, 25.3, 24.0, 24.4, 24.1, 24.8, 25.2];
const Z = [24.3, 24.9, 23.9, 25.1, 24.6, 24.0, 24.8, 25.3, 24.4, 24.2];
const eq = (inp, m) => equivalence({ ...inp, lower: -m, upper: m, boundsIn: 'raw' });
// 1. Welch, two samples: margin and d
{ const inp = { design: 'two', x: X, y: Z, welch: true }, s = smallestMargin(inp), R = REF.welch;
  check(near(s.raw, R.m) && near(s.d, R.m / R.sdref) && near(s.sdRef, R.sdref), `Welch: smallest margin ${s.raw.toFixed(6)} raw, d = ${s.d.toFixed(4)} (statsmodels ttost_ind, unequal)`);
  check(near(s.raw, smallestEquivalentBound(eq(inp, 1)), 1e-10), 'bisection agrees with the closed form (larger absolute limit of the 90 % interval)');
  check(eq(inp, s.raw * (1 + 1e-6)).equivalent && !eq(inp, s.raw * (1 - 1e-6)).equivalent && near(eq(inp, s.raw).p, 0.05, 1e-7), 'TOST is significant just above the margin, not just below, and p = alpha exactly at it'); }
// 2. Student pooled
{ const s = smallestMargin({ design: 'two', x: X, y: Y, welch: false }), R = REF.pooled;
  check(near(s.raw, R.m) && near(s.d, R.m / R.sdref), `Student pooled: smallest margin ${s.raw.toFixed(6)}, d = ${s.d.toFixed(4)} (statsmodels ttost_ind, pooled)`); }
// 3. paired and summary statistics give the same answer
{ const s = smallestMargin({ design: 'paired', x: X, y: Y }), R = REF.paired;
  check(near(s.raw, R.m) && near(s.d, R.m / R.sdref), `paired: smallest margin ${s.raw.toFixed(6)}, d = ${s.d.toFixed(4)} (statsmodels ttost_paired)`);
  const mean = (a) => a.reduce((p, v) => p + v, 0) / a.length, sd = (a) => Math.sqrt(a.reduce((p, v) => p + (v - mean(a)) ** 2, 0) / (a.length - 1));
  const t = smallestMargin({ design: 'two', welch: true, summary: { n1: 12, m1: mean(X), s1: sd(X), n2: 10, m2: mean(Z), s2: sd(Z) } });
  check(near(t.raw, REF.welch.m) && near(t.d, REF.welch.m / REF.welch.sdref), 'summary statistics give the same margin as raw data'); }
// 4. non-inferiority: one side only
{ const lo = smallestMargin({ design: 'two', x: X, y: Z, kind: 'noninf-lower' }), up = smallestMargin({ design: 'two', x: X, y: Z, kind: 'noninf-upper' });
  check(near(lo.raw, REF.noninf_lower.m) && near(up.raw, REF.noninf_upper.m) && !lo.symmetric, `non-inferiority: lower margin -${lo.raw.toFixed(5)}, upper margin ${up.raw.toFixed(5)} (scipy t)`);
  check(/lower margin the data support is −0\.4867/.test(lo.text) && /upper margin the data support is 0\.22/.test(up.text), 'non-inferiority text names the side and the margin'); }
// 5. alpha, one-sample design and edge cases
{ const s10 = smallestMargin({ design: 'one', x: X, mu0: 24, alpha: 0.10 }), s05 = smallestMargin({ design: 'one', x: X, mu0: 24, alpha: 0.05 });
  check(s10.raw < s05.raw && near(eq({ design: 'one', x: X, mu0: 24, alpha: 0.10 }, s10.raw).p, 0.10, 1e-7), 'one sample: a looser alpha gives a tighter margin, and p = alpha at it');
  const big = smallestMargin({ design: 'one', x: [100, 100.2, 99.9, 100.1, 100.05], mu0: 0 });
  check(Number.isFinite(big.raw) && big.raw > 99 && big.d > 100, 'a far-away mean still gives a finite (huge) margin'); }
console.log(`${n - fails}/${n} checks passed`);
process.exit(fails ? 1 : 0);
