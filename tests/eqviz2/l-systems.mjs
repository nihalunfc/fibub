// Checks for src/lib/sci/l-systems.ts (node tests/eqviz2/l-systems.mjs)
import assert from 'node:assert/strict';
import * as L from '../../src/lib/sci/l-systems.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
const R = (t) => { const p = L.parseRules(t); ok(!p.error, p.error); return p.rules; };

// 1. Lindenmayer's algae A -> AB, B -> A: lengths are Fibonacci numbers 1,2,3,5,8,13,21 (his 1968 example)
{ const r = R('A -> AB\nB -> A'); const lens = [0, 1, 2, 3, 4, 5, 6].map((k) => L.expand('A', r, k).s.length); ok(lens.join() === '1,2,3,5,8,13,21', 'algae ' + lens);
  ok(L.expand('A', r, 4).s === 'ABAABABA', 'algae string after 4 steps is ABAABABA'); ok(L.predictLengths('A', r, 6).join() === lens.join(), 'predicted lengths equal real lengths'); }
// 2. Koch curve F -> F+F--F+F: 4^n segments, and its end-to-end distance stays 3^n (so the curve is 4^n / 3^n times longer)
{ const r = R('F -> F+F--F+F'); const s = L.expand('F', r, 4).s; const d = L.interpret(s, 60); ok(d.n === 256, 'Koch has 4^4 segments'); const e = [d.x[2 * 255 + 1] - d.x[0], d.y[2 * 255 + 1] - d.y[0]]; near(Math.hypot(...e), 81, 1e-2, 'Koch end-to-end 3^4'); near(e[1], 0, 1e-2, 'Koch ends on the same level'); }
// 3. Koch snowflake perimeter: 3 * 4^n unit segments, enclosed area tends to (8/5) times the first triangle, so bounding width tends to 3^n
{ const r = R('F -> F+F--F+F'); const d = L.interpret(L.expand('F--F--F', r, 3).s, 60); ok(d.n === 3 * 64, 'snowflake 3*4^3 segments'); const b = L.bounds(d); near(b.x1 - b.x0, 27, 0.1, 'snowflake width 3^3'); }
// 4. Dragon curve F -> F+G, G -> F-G (90 degrees): 2^n segments and end-to-end distance 2^(n/2)
{ const r = R('F -> F+G\nG -> F-G'); const d = L.interpret(L.expand('F', r, 8).s, 90, 0, 'FG'); ok(d.n === 256, 'dragon 2^8'); const e = Math.hypot(d.x[2 * 255 + 1] - d.x[0], d.y[2 * 255 + 1] - d.y[0]); near(e, 16, 1e-3, 'dragon end-to-end 2^4'); }
// 5. Hilbert curve (A -> -BF+AFA+FB-, B -> +AF-BFB-FA+): 4^n - 1 segments visiting all 4^n grid points once
{ const r = R('A -> -BF+AFA+FB-\nB -> +AF-BFB-FA+'); const k = 4, d = L.interpret(L.expand('A', r, k).s, 90, 0, 'F'); ok(d.n === 255, 'Hilbert 4^4 - 1 segments'); const pts = new Set(); for (let i = 0; i < d.n; i++) { pts.add(Math.round(d.x[2 * i]) + ',' + Math.round(d.y[2 * i])); pts.add(Math.round(d.x[2 * i + 1]) + ',' + Math.round(d.y[2 * i + 1])); } ok(pts.size === 256, 'Hilbert visits 256 distinct points ' + pts.size); const b = L.bounds(d); ok(Math.round(b.x1 - b.x0) === 15 && Math.round(b.y1 - b.y0) === 15, 'Hilbert fills a 16 x 16 grid of points'); }
// 6. Similarity dimensions from the estimate: Koch ln4/ln3 = 1.2619, Sierpinski arrowhead ln3/ln2 = 1.585, Gosper and Hilbert 2
{ const t = (ax, rules, ang, dr, k, want, tol, name) => { const e = L.dimensionEstimate(ax, R(rules), k, ang, 0, dr, 'f'); ok(e, name + ' has an estimate'); near(e.D, want, tol, name + ' dimension'); };
  t('F', 'F -> F+F--F+F', 60, 'F', 6, Math.log(4) / Math.log(3), 0.03, 'Koch');
  t('A', 'A -> B-A-B\nB -> A+B+A', 60, 'AB', 8, Math.log(3) / Math.log(2), 0.05, 'Sierpinski arrowhead');
  t('A', 'A -> A-B--B+A++AA+B-\nB -> +A-BB--B-A++A+B', 60, 'AB', 4, 2, 0.1, 'Gosper');
  t('A', 'A -> -BF+AFA+FB-\nB -> +AF-BFB-FA+', 90, 'F', 6, 2, 0.05, 'Hilbert'); }
// 7. Growth cap: F -> FFFF reaches 4^12 = 16.7 million symbols, so the tool stops before 4^10 = 1,048,576 and the cap allows 4^9 = 262,144
{ const r = R('F -> FFFF'); ok(L.allowedSteps('F', r, 12) === 9, 'cap stops at 9 steps'); const e = L.expand('F', r, 12); ok(e.capped && e.steps === 9 && e.s.length === 262144, 'expand reports the cap'); }
// 8. Random rules: same seed same string, different seed different string, branch weights respected, and expected lengths computed from the weights
{ const r = R('F -> 0.5 : F[+F]F\nF -> 0.5 : F'); const a = L.expand('F', r, 5, 7).s, b = L.expand('F', r, 5, 7).s, c = L.expand('F', r, 5, 8).s; ok(a === b && a !== c, 'seeded randomness'); ok(L.isStochastic(r), 'recognised as random');
  const e = L.expand('F'.repeat(4000), r, 1, 3).s; const frac = (e.match(/\[/g) || []).length / 4000; near(frac, 0.5, 0.04, 'half of the F symbols branch'); near(L.predictLengths('F', r, 1)[1], 0.5 * 6 + 0.5 * 1, 1e-12, 'expected length 3.5'); }
// 9. Turtle: brackets restore position; a square from F+F+F+F at 90 degrees closes; ignored symbols (X) do not draw
{ const d = L.interpret('F[+F]F', 90); ok(d.n === 3 && Math.abs(d.x[2 * 2] - 1) < 1e-6 && Math.abs(d.y[2 * 2]) < 1e-6, 'bracket restores the turtle'); const q = L.interpret('F+F+F+FX', 90); near(q.x[2 * 3 + 1], 0, 1e-5, 'square closes in x'); near(q.y[2 * 3 + 1], 0, 1e-5, 'square closes in y'); ok(q.n === 4, 'X does not draw'); }
// 10. Bad rules give a message
ok(L.parseRules('F F+F').error.length > 0 && L.parseRules('F -> A -> B').error.length > 0, 'bad rules are reported');
console.log(`l-systems: ${n} checks passed`);
