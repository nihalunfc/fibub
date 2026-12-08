// Series lab maths (no DOM): evaluate a typed term a_n, run the usual convergence tests numerically with the
// reasoning in words, estimate the sum with an error size, and the summation methods for divergent series.
import { parse, variables, ExprError, type Node } from './expr.ts';
import { gamma, lgamma, zeta } from './special-functions.ts';

export { ExprError };
export type Status = 'converges' | 'diverges' | 'inconclusive' | 'na';
export type TestResult = { id: string; name: string; status: Status; why: string };
export type Analysis = {
  tests: TestResult[]; verdict: 'converges' | 'diverges' | 'unclear'; absolute: boolean | null;
  sum: number; bound: number; terms: number; note: string; recognised: string; problem: string;
};

const CODES: Record<string, number> = { fact: 9101, gamma: 9102, floor: 9103, sign: 9104, binom: 9105 };
function matchBack(s: string, close: number): number {
  let d = 0;
  for (let i = close; i >= 0; i--) { if (s[i] === ')') d++; else if (s[i] === '(') { d--; if (d === 0) return i; } }
  return -1;
}
/** Rewrite n! and fact(), gamma(), floor(), sign() into forms expr.ts can parse. */
export function rewriteReal(src: string): string {
  let s = src.replace(/(fact|gamma|floor|sign)\s*\(/g, (_m, n) => `hypot(${CODES[n]},`);
  for (let guard = 0; guard < 20; guard++) {
    const i = s.search(/!(?!=)/);
    if (i < 0) break;
    let j = i - 1;
    while (j >= 0 && s[j] === ' ') j--;
    let start: number;
    if (s[j] === ')') { start = matchBack(s, j); if (start < 0) throw new ExprError('A bracket before ! is not closed', i); }
    else { start = j; while (start >= 0 && /[A-Za-z0-9_.]/.test(s[start])) start--; start++; }
    if (start > j) throw new ExprError('Put a number, n or a bracket before !', i);
    s = s.slice(0, start) + `hypot(${CODES.fact},${s.slice(start, j + 1)})` + s.slice(i + 1);
  }
  return s;
}

const FN1: Record<string, (x: number) => number> = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
  exp: Math.exp, ln: Math.log, log: Math.log, log10: Math.log10, log2: Math.log2, sqrt: Math.sqrt, abs: Math.abs, cbrt: Math.cbrt,
};
const fact = (x: number) => (Number.isInteger(x) && x >= 0 && x <= 170 ? gamma(x + 1) : x >= 0 && x < 171 ? gamma(x + 1) : x > 170 ? Infinity : NaN);

/** Compile a term formula in one variable (usually n). Throws ExprError with a friendly message. */
export function compileTerm(src: string): (n: number) => number {
  let text = src.trim().replace(/^\s*(a_?n|a\(n\)|a)\s*=(?!=)/i, '');
  text = rewriteReal(text);
  const tree = parse(text);
  const vars = variables(tree).filter((v) => v !== 'e');
  if (vars.length > 1) throw new ExprError(`Use one variable, n. I also see ${vars.filter((v) => v !== 'n').join(', ')}.`, 0);
  const v = vars[0];
  const build = (nd: Node): ((n: number) => number) => {
    switch (nd.t) {
      case 'num': { const k = nd.v; return () => k; }
      case 'var': return nd.name === 'e' ? () => Math.E : (n) => n;
      case 'neg': { const a = build(nd.a); return (n) => -a(n); }
      case 'bin': {
        const a = build(nd.a), b = build(nd.b);
        switch (nd.op) {
          case '+': return (n) => a(n) + b(n);
          case '-': return (n) => a(n) - b(n);
          case '*': return (n) => a(n) * b(n);
          case '/': return (n) => a(n) / b(n);
          case '^': return (n) => Math.pow(a(n), b(n));
        }
        throw new ExprError('Unknown operator', 0);
      }
      case 'fn': {
        if (nd.name === 'hypot' && nd.args[0].t === 'num') {
          const c = nd.args[0].v, a = build(nd.args[1]);
          if (c === 9101) return (n) => fact(a(n));
          if (c === 9102) return (n) => gamma(a(n));
          if (c === 9103) return (n) => Math.floor(a(n));
          if (c === 9104) return (n) => Math.sign(a(n));
        }
        if (nd.name in FN1) { const f = FN1[nd.name], a = build(nd.args[0]); return (n) => f(a(n)); }
        throw new ExprError(`${nd.name}() is not available here`, 0);
      }
    }
  };
  void v;
  return build(tree);
}

export function partialSums(a: (n: number) => number, n0: number, count: number): number[] {
  const out: number[] = []; let s = 0, c = 0;
  for (let k = 0; k < count; k++) { const y = a(n0 + k) - c, t = s + y; c = (t - s) - y; s = t; out.push(s); }
  return out;
}
/** Cesàro means of the partial sums of the given terms. */
export function cesaro(terms: number[]): number[] {
  const out: number[] = []; let s = 0, tot = 0;
  terms.forEach((t, i) => { s += t; tot += s; out.push(tot / (i + 1)); });
  return out;
}
/** Abel sum Σ a_n x^n for 0 < x < 1 (n from n0). */
export function abelSum(src: string, x: number, n0 = 1): number {
  const a = compileTerm(src); let s = 0, p = Math.pow(x, n0);
  for (let n = n0; n < n0 + 200000; n++) { const t = a(n) * p; s += t; p *= x; if (p < 1e-18 && n > n0 + 10) break; }
  return s;
}
/** Σ n^p e^(−nε) − Γ(p+1)/ε^(p+1): tends to ζ(−p) as ε → 0, the "regularised" value. */
export function smoothed(p: number, eps: number): number {
  let s = 0;
  for (let n = 1; n < 40 / eps + 50; n++) s += Math.pow(n, p) * Math.exp(-n * eps);
  return s - gamma(p + 1) / Math.pow(eps, p + 1);
}
export { zeta as zetaValue };

const PROBES = [20, 50, 100, 200, 500, 1e3, 1e4, 1e5, 1e6];
const sgn = (x: number) => (x > 0 ? 1 : x < 0 ? -1 : 0);
const fin = (x: number) => Number.isFinite(x);
const fmt = (x: number) => (x === 0 ? '0' : Math.abs(x) >= 1e4 || Math.abs(x) < 1e-3 ? x.toExponential(3) : String(+x.toPrecision(5)));

const KNOWN: [string, number][] = [
  ['1', 1], ['2', 2], ['3', 3], ['1/2', 0.5], ['3/2', 1.5], ['e', Math.E], ['e − 1', Math.E - 1], ['1/e', 1 / Math.E], ['e − 2', Math.E - 2], ['ln 2', Math.LN2], ['ln 3', Math.log(3)], ['π', Math.PI], ['π/2', Math.PI / 2], ['π/4', Math.PI / 4], ['π/3', Math.PI / 3],
  ['π/6', Math.PI / 6], ['π²/6', Math.PI ** 2 / 6], ['π²/12', Math.PI ** 2 / 12], ['π²/8', Math.PI ** 2 / 8], ['π⁴/90', Math.PI ** 4 / 90], ['π⁴/96', Math.PI ** 4 / 96], ['ζ(3)', 1.2020569031595942], ['√2', Math.SQRT2], ['(e − 1/e)/2 = sinh 1', Math.sinh(1)], ['(e + 1/e)/2 = cosh 1', Math.cosh(1)],
  ['sin 1', Math.sin(1)], ['cos 1', Math.cos(1)], ['ln 2 / 2', Math.LN2 / 2], ['1/4', 0.25], ['1/3', 1 / 3], ['2/3', 2 / 3], ['3/4', 0.75], ['4/3', 4 / 3], ['π²/6 − 1', Math.PI ** 2 / 6 - 1],
];
export function recognise(sum: number, tol: number): string {
  if (!fin(sum)) return '';
  for (const [name, v] of KNOWN) if (Math.abs(sum - v) <= Math.max(tol, 1e-9 * Math.abs(v))) return name;
  return '';
}

function probeSeq(a: (n: number) => number, n0: number) {
  return PROBES.filter((n) => n > n0).map((n) => ({ n, v: a(n) }));
}

/** Run the tests on the series Σ a_n from n0. Never throws on maths problems: returns `problem`. */
export function analyse(src: string, n0 = 1): Analysis {
  const empty: Analysis = { tests: [], verdict: 'unclear', absolute: null, sum: NaN, bound: NaN, terms: 0, note: '', recognised: '', problem: '' };
  const a = compileTerm(src);
  for (let n = n0; n < n0 + 12; n++) {
    const v = a(n);
    if (!fin(v)) return { ...empty, problem: `The term is not a number at n = ${n} (${Number.isNaN(v) ? 'undefined' : 'infinite'}). Start the sum after that point.` };
  }
  const tests: TestResult[] = [];
  const pr = probeSeq(a, n0).filter((p) => fin(p.v));
  const big = [1e6, 1e9, 1e12].map((n) => ({ n, v: a(n) })).filter((p) => fin(p.v));
  // --- nth-term test ---
  {
    const last = big.length ? big[big.length - 1] : pr[pr.length - 1];
    const first = big[0];
    const mag = Math.abs(last?.v ?? 0);
    if (last && big.length >= 2 && mag > 1e-6 && Math.abs(last.v) > 0.9 * Math.abs(first.v)) {
      tests.push({ id: 'nth', name: 'nth-term test', status: 'diverges', why: `The terms do not shrink to 0: |a_n| is about ${fmt(mag)} even at n = ${last.n.toExponential(0)}. If a series converges its terms must go to 0, so this one diverges.` });
    } else if (last && mag < 1e-6 || (last && big.length >= 2 && mag < 0.6 * Math.abs(first.v))) {
      tests.push({ id: 'nth', name: 'nth-term test', status: 'inconclusive', why: `The terms go to 0 (a_n is ${fmt(last!.v)} at n = ${last!.n.toExponential(0)}). That is necessary for convergence but not enough: 1/n goes to 0 and still diverges.` });
    } else tests.push({ id: 'nth', name: 'nth-term test', status: 'inconclusive', why: 'The terms could not be followed far enough to say whether they go to 0.' });
  }
  // --- eventual sign ---
  const tailAt = [2000, 500, 200, 100, 50, 20].find((st) => { const x = a(st), y = a(st + 19); return fin(x) && fin(y) && x !== 0 && y !== 0; }) ?? 2000;
  const tail = Array.from({ length: 20 }, (_, k) => a(tailAt + k));
  const allPos = tail.every((v) => v > 0), allNeg = tail.every((v) => v < 0);
  const alternating = tail.every((v, k) => k === 0 || (sgn(v) !== 0 && sgn(v) === -sgn(tail[k - 1])));
  const regular = allPos || allNeg || alternating;
  // --- ratio test ---
  const ratios = pr.map((p) => ({ n: p.n, r: Math.abs(a(p.n + 1) / p.v) })).filter((q) => fin(q.r) && q.v !== 0);
  void ratios;
  let ratioL = NaN;
  {
    const rs = pr.map((p) => ({ n: p.n, r: Math.abs(a(p.n + 1) / p.v), z: p.v === 0 })).filter((q) => fin(q.r) && !q.z);
    if (!regular) tests.push({ id: 'ratio', name: 'Ratio test', status: 'na', why: 'The signs change irregularly, so single ratios |a(n+1)/a(n)| jump around (a term near zero spoils them) and the test is not reliable here.' });
    else if (rs.length < 2) tests.push({ id: 'ratio', name: 'Ratio test', status: 'na', why: 'Some terms are zero or too large to compare, so |a(n+1)/a(n)| is not defined.' });
    else {
      const l = rs[rs.length - 1]; ratioL = l.r;
      const prev = rs[rs.length - 2];
      if (l.r < 0.95 && !(l.r > prev.r * 1.1)) tests.push({ id: 'ratio', name: 'Ratio test', status: 'converges', why: `|a(n+1)/a(n)| is ${fmt(l.r)} at n = ${l.n}, below 1 (and settling near ${fmt(l.r)}), so the terms shrink like a geometric series and the series converges absolutely.` });
      else if (l.r > 1.05 || (l.r > 1.0 && l.r > prev.r * 1.05)) tests.push({ id: 'ratio', name: 'Ratio test', status: 'diverges', why: `|a(n+1)/a(n)| is ${fmt(l.r)} at n = ${l.n}, above 1 and not coming back down, so the terms grow and the series diverges.` });
      else tests.push({ id: 'ratio', name: 'Ratio test', status: 'inconclusive', why: `|a(n+1)/a(n)| is ${fmt(l.r)} at n = ${l.n}, heading to 1. When the ratio tends to 1 this test cannot decide (both 1/n and 1/n² do that).` });
    }
  }
  // --- root test ---
  {
    const rt = pr.map((p) => ({ n: p.n, r: Math.exp(Math.log(Math.abs(p.v)) / p.n) })).filter((q) => fin(q.r) && q.r > 0);
    if (rt.length < 2) tests.push({ id: 'root', name: 'Root test', status: 'na', why: 'The nth root of |a_n| could not be formed (terms are zero or out of range).' });
    else {
      const l = rt[rt.length - 1];
      const pv = rt[rt.length - 2];
      if (l.r < 0.95 && l.r > pv.r * 1.1) tests.push({ id: 'root', name: 'Root test', status: 'inconclusive', why: `|a_n|^(1/n) is still rising (${fmt(pv.r)} at n = ${pv.n}, ${fmt(l.r)} at n = ${l.n}), so it is not clear where it settles.` });
      else if (l.r < 0.95) tests.push({ id: 'root', name: 'Root test', status: 'converges', why: `|a_n|^(1/n) is ${fmt(l.r)} at n = ${l.n}, below 1, so the series converges absolutely.` });
      else if (l.r > 1.05 && l.r < pv.r * 0.8) tests.push({ id: 'root', name: 'Root test', status: 'inconclusive', why: `|a_n|^(1/n) is ${fmt(l.r)} at n = ${l.n}, above 1, but it is still falling fast (${fmt(pv.r)} at n = ${pv.n}), so it has not settled and this test cannot decide yet. A root that keeps falling can still end below 1, as it does for tⁿ/n!.` });
      else if (l.r > 1.05) tests.push({ id: 'root', name: 'Root test', status: 'diverges', why: `|a_n|^(1/n) is ${fmt(l.r)} at n = ${l.n}, above 1, so the terms eventually grow and the series diverges.` });
      else tests.push({ id: 'root', name: 'Root test', status: 'inconclusive', why: `|a_n|^(1/n) is ${fmt(l.r)}, heading to 1, which this test cannot decide.` });
    }
  }
  // --- comparison / p-series ---
  let p = NaN, C = NaN, powerLike = false, faster = false;
  {
    const n1 = 1e4, n2 = 1e5, n3 = 1e3;
    const env = (N: number) => { let m = 0; for (let k = 0; k < 40; k++) m = Math.max(m, Math.abs(a(N + k))); return m; };
    const irregular = !regular;
    const v1 = irregular ? env(n1) : Math.abs(a(n1)), v2 = irregular ? env(n2) : Math.abs(a(n2)), v3 = irregular ? env(n3) : Math.abs(a(n3));
    if (irregular && v1 > 0 && v2 > 0 && -Math.log(v2 / v1) / Math.log(10) > 1.15) {
      const pe = -Math.log(v2 / v1) / Math.log(10);
      tests.push({ id: 'p', name: 'Comparison with a p-series', status: 'converges', why: `The signs vary, but the biggest |a_n| near n = 10⁴ and 10⁵ shrink like 1/n^${fmt(pe)}. Comparing |a_n| with that p-series (p > 1) shows the series converges absolutely.` });
      p = pe; C = v2 * Math.pow(n2, pe); powerLike = true;
    } else if (irregular) tests.push({ id: 'p', name: 'Comparison with a p-series', status: 'na', why: 'The signs change irregularly and the envelope of |a_n| does not shrink fast enough to compare with a convergent p-series.' });
    else if (!(allPos || allNeg)) tests.push({ id: 'p', name: 'Comparison with a p-series', status: 'na', why: alternating ? 'The terms alternate in sign, so comparison with a positive series does not apply directly. Compare the sizes |a_n| instead (see absolute convergence below).' : 'The terms change sign without a clear pattern, so comparison tests do not apply directly.' });
    else if (!(v1 > 0 && v2 > 0 && fin(v1) && fin(v2))) tests.push({ id: 'p', name: 'Comparison with a p-series', status: 'na', why: 'The terms are too small or too large to compare at n = 10⁴ and 10⁵.' });
    else {
      const pA = -Math.log(v2 / v1) / Math.log(10), pB = v3 > 0 ? -Math.log(v1 / v3) / Math.log(10) : pA;
      p = pA; C = v2 * Math.pow(n2, p);
      faster = pA > pB * 1.6 + 0.5 && pA > 3;
      powerLike = Math.abs(pA - pB) < 0.1 * Math.max(1, Math.abs(pA));
      if (faster) tests.push({ id: 'p', name: 'Comparison with a p-series', status: 'converges', why: `The terms shrink faster than any fixed power of 1/n (the local exponent keeps growing: ${fmt(pB)} then ${fmt(pA)}), so they are below 1/n² from some point on, and Σ1/n² converges.` });
      else if (!powerLike) tests.push({ id: 'p', name: 'Comparison with a p-series', status: 'inconclusive', why: `The terms are not close to a clean power of 1/n (local exponent ${fmt(pB)} near n = 10³ and ${fmt(pA)} near n = 10⁴). A log factor or a changing pattern is likely.` });
      else if (pA > 1.15) tests.push({ id: 'p', name: 'Comparison with a p-series', status: 'converges', why: `The terms behave like ${fmt(C)}/n^${fmt(pA)} (limit comparison), and a p-series with p = ${fmt(pA)} > 1 converges, so this one does too.` });
      else if (pA < 0.95 || (pA < 1.0 + 1e-3 && pA > 0.999 && powerLike)) tests.push({ id: 'p', name: 'Comparison with a p-series', status: 'diverges', why: `The terms behave like ${fmt(C)}/n^${fmt(Math.max(pA, 0))} (limit comparison), and a p-series with p ≤ 1 diverges, so this one does too.` });
      else tests.push({ id: 'p', name: 'Comparison with a p-series', status: 'inconclusive', why: `The exponent is about ${fmt(pA)}, too close to 1 to call: a log factor can tip it either way (1/(n ln n) diverges, 1/(n ln² n) converges). Try the integral test.` });
    }
  }
  // --- integral test ---
  let integralOK = false;
  {
    const f = (x: number) => Math.abs(a(x));
    const decr = allPos || allNeg ? [1e2, 1e3, 1e4, 1e5, 1e6].every((x, i, arr) => i === 0 || (fin(f(x)) && f(x) <= f(arr[i - 1]) * (1 + 1e-9))) : false;
    if (!(allPos || allNeg) || !decr || !fin(f(100))) tests.push({ id: 'integral', name: 'Integral test', status: 'na', why: 'This test needs terms that are positive (or all negative) and decreasing, which these are not.' });
    else {
      integralOK = true;
      const blocks: number[] = [];
      const gx = [-0.9602898564975363, -0.7966664774136267, -0.5255324099163290, -0.1834346424956498, 0.1834346424956498, 0.5255324099163290, 0.7966664774136267, 0.9602898564975363];
      const gw = [0.1012285362903763, 0.2223810344533745, 0.3137066458778873, 0.3626837833783620, 0.3626837833783620, 0.3137066458778873, 0.2223810344533745, 0.1012285362903763];
      for (let k = 2; k <= 6; k++) {
        // ∫ from 10^k to 10^(k+1) in u = ln x
        const u0 = k * Math.LN10, u1 = (k + 1) * Math.LN10; let s = 0;
        for (let i = 0; i < 8; i++) { const u = (u0 + u1) / 2 + (u1 - u0) / 2 * gx[i]; s += gw[i] * (u1 - u0) / 2 * f(Math.exp(u)) * Math.exp(u); }
        blocks.push(s);
      }
      const last = blocks[blocks.length - 1], prevB = blocks[blocks.length - 2], ratio = last / prevB;
      if (!fin(ratio)) tests.push({ id: 'integral', name: 'Integral test', status: 'na', why: 'The integral could not be evaluated.' });
      else if (ratio < 0.5) tests.push({ id: 'integral', name: 'Integral test', status: 'converges', why: `The area under a(x) from 10⁵ to 10⁶ (${fmt(last)}) is only ${fmt(ratio)} of the area from 10⁴ to 10⁵ (${fmt(prevB)}): the pieces shrink fast, so the integral is finite and the series converges.` });
      else if (ratio > 0.93) tests.push({ id: 'integral', name: 'Integral test', status: 'diverges', why: `Each decade of n adds about the same area (${fmt(prevB)} then ${fmt(last)}), so the integral keeps growing without limit and the series diverges.` });
      else tests.push({ id: 'integral', name: 'Integral test', status: 'inconclusive', why: `The area added per decade shrinks only slowly (${fmt(prevB)} then ${fmt(last)}), so the numbers cannot tell a finite integral from a very slowly growing one.` });
    }
  }
  // --- alternating series test ---
  let altOK = false;
  {
    const mags = tail.map(Math.abs);
    const dec = mags.every((v, k) => k === 0 || v <= mags[k - 1] * (1 + 1e-12));
    if (!alternating) tests.push({ id: 'alt', name: 'Alternating series test', status: 'na', why: 'The signs do not strictly alternate, so this test does not apply.' });
    else if (dec && Math.abs(a(1e12)) < 1e-5) { altOK = true; tests.push({ id: 'alt', name: 'Alternating series test', status: 'converges', why: `The signs alternate, |a_n| decreases and tends to 0 (it is ${fmt(Math.abs(a(1e12)))} at n = 10¹²), so the series converges. The error after N terms is at most the first omitted term.` }); }
    else tests.push({ id: 'alt', name: 'Alternating series test', status: 'inconclusive', why: 'The signs alternate but |a_n| does not decrease to 0 (or not clearly), so the test does not give an answer.' });
  }
  // --- verdict ---
  const rank = (id: string) => tests.find((t) => t.id === id)?.status;
  const anyDiv = tests.some((t) => t.status === 'diverges'), anyConv = tests.some((t) => t.status === 'converges');
  let verdict: Analysis['verdict'] = anyDiv && !anyConv ? 'diverges' : anyConv && !anyDiv ? 'converges' : 'unclear';
  if (rank('nth') === 'diverges') verdict = 'diverges';
  // absolute convergence: via ratio/root/p/integral on |a_n|
  let absolute: boolean | null = null;
  if (verdict === 'converges') absolute = ['ratio', 'root', 'p', 'integral'].some((id) => rank(id) === 'converges') || (altOK ? false : null);
  if (verdict === 'converges' && altOK && absolute !== true) {
    // alternating and no absolute test succeeded: compare |a_n| with a p-series
    const v1 = Math.abs(a(1e4)), v2 = Math.abs(a(1e5)), pp = v1 > 0 && v2 > 0 ? -Math.log(v2 / v1) / Math.log(10) : NaN;
    absolute = fin(pp) ? pp > 1.15 : null;
    if (absolute === false) tests.push({ id: 'abs', name: 'Absolute convergence', status: 'diverges', why: `The sizes |a_n| behave like 1/n^${fmt(Math.max(pp, 0))}, which does not converge, so the series converges only conditionally: its value depends on the order of the terms (Riemann rearrangement).` });
  }
  const out: Analysis = { ...empty, tests, verdict, absolute };
  // --- sum estimate ---
  if (verdict === 'converges') {
    let N = 0, s = 0, c = 0, quiet = 0, tmax = 0;
    const limit = (rank('ratio') === 'converges' || rank('root') === 'converges' || faster) ? 4000 : 40000;
    for (let k = 0; k < limit; k++) {
      const t = a(n0 + k);
      if (!fin(t)) break;
      if (Math.abs(t) > tmax) tmax = Math.abs(t);
      const y = t - c, tt = s + y; c = (tt - s) - y; s = tt; N = k + 1;
      if (Math.abs(t) < 1e-19 * Math.max(1, Math.abs(s))) { if (++quiet > 3) break; } else quiet = 0;
    }
    const nLast = n0 + N - 1, aNext = a(nLast + 1);
    let est = s, bound = Math.abs(aNext);
    if (altOK && rank('ratio') !== 'converges') { est = s + aNext / 2; bound = Math.abs(aNext) / 2 + 1e-300; out.note = `Estimate: S_N plus half the next term. The error is at most about ${fmt(Math.abs(aNext))} (the first omitted term).`; }
    else if (rank('ratio') === 'converges' || rank('root') === 'converges') {
      const r = fin(ratioL) && ratioL < 1 ? ratioL : 0.9;
      const tailE = aNext / (1 - r);
      est = s + (Math.abs(tailE) < 1e-15 * Math.max(1, Math.abs(s)) ? 0 : tailE); bound = Math.abs(tailE);
      out.note = bound < 1e-13 ? 'The terms are below 1e-19 well before the end, so the sum is as accurate as the arithmetic allows.' : `Estimate: S_N plus a geometric tail. The tail is about ${fmt(bound)}.`;
    } else if (fin(p) && p > 1.05 && powerLike) {
      const NN = nLast + 0.5, tailE = (C * Math.pow(NN, 1 - p)) / (p - 1) * sgn(aNext);
      est = s + tailE; bound = Math.abs(tailE);
      out.note = `Estimate: S_N plus the integral tail C/((p−1)N^(p−1)) with p ≈ ${fmt(p)}. The error is smaller than that tail, about ${fmt(bound)}, if the power-law trend continues.`;
    } else { out.note = `Estimate: S_N after ${N} terms. The error is not bounded by this method; it is at least as small as the last few terms (${fmt(Math.abs(aNext))}).`; bound = Math.abs(aNext) * 10; }
    // Cancellation: a compensated sum of terms as big as tmax still carries a rounding error of about
    // eps × tmax. When that is larger than the mathematical tail, the arithmetic, not the series, sets the error.
    const noise = Number.EPSILON * tmax;
    if (noise > bound) {
      out.note = `The terms grow to about ${fmt(tmax)} on the way, and they cancel down to ${fmt(est)}. Adding numbers that large in this arithmetic leaves a rounding error of about ${fmt(noise)}, which is bigger than the ${fmt(bound)} tail left by the maths. Treat the sum as accurate to ${fmt(noise)} only, and use fewer terms or a different form of the series.`;
      bound = noise;
    }
    out.sum = est; out.bound = bound; out.terms = N;
    out.recognised = recognise(est, Math.min(bound * 3, 1e-6));
  } else if (verdict === 'unclear' && !integralOK) out.note = 'The tests here cannot settle this one.';
  void lgamma;
  return out;
}
