// Checks for src/lib/sci/automatic-differentiation.ts (node tests/eqviz2/automatic-differentiation.mjs)
import assert from 'node:assert/strict';
import * as A from '../../src/lib/sci/automatic-differentiation.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${m}: got ${a}, want ${b}`);
const grad = (src, pt, names) => { const b = A.fromExpr(src, pt, names); return { f: b.tape.val(b.out), fwd: A.gradForward(b.tape), rev: b.tape.varIds.map((v) => A.reverseMode(b.tape, b.out).adj[v]), b }; };
// 1. textbook: f(x, y) = x y + sin x  ->  (y + cos x, x)
{ const g = grad('x*y + sin(x)', { x: 2, y: 3 }); near(g.f, 6 + Math.sin(2), 1e-15, 'value'); near(g.fwd[0], 3 + Math.cos(2), 1e-15, 'forward df/dx'); near(g.fwd[1], 2, 1e-15, 'forward df/dy'); near(g.rev[0], g.fwd[0], 1e-15, 'reverse = forward x'); near(g.rev[1], 2, 1e-15, 'reverse df/dy'); }
// 2. Rosenbrock at (-1.2, 1): gradient (-215.6, -88), exactly what calculus gives
{ const g = grad('(1-x)^2 + 100*(y-x^2)^2', { x: -1.2, y: 1 }); near(g.f, 24.2, 1e-12, 'Rosenbrock value 24.2'); near(g.rev[0], -215.6, 1e-12, 'Rosenbrock dx'); near(g.rev[1], -88, 1e-12, 'Rosenbrock dy'); near(g.fwd[0], -215.6, 1e-12, 'Rosenbrock forward dx'); }
// 3. chain rule and pow with variable exponent: d/dx x^x = x^x (ln x + 1); d/dx exp(sin(x^2)) = exp(sin x^2) cos(x^2) 2x
{ const g = grad('x^x', { x: 2 }); near(g.rev[0], 4 * (Math.log(2) + 1), 1e-14, 'x^x'); const h = grad('exp(sin(x^2))', { x: 1.3 }); near(h.rev[0], Math.exp(Math.sin(1.69)) * Math.cos(1.69) * 2.6, 1e-14, 'composition'); }
// 4. every supported function against a central difference
{ const cases = [['sin(x)', 0.7], ['cos(x)', 0.7], ['tan(x)', 0.7], ['asin(x)', 0.4], ['acos(x)', 0.4], ['atan(x)', 0.4], ['sinh(x)', 0.7], ['cosh(x)', 0.7], ['tanh(x)', 0.7], ['exp(x)', 0.7], ['ln(x)', 0.7], ['log(x)', 0.7], ['log2(x)', 0.7], ['sqrt(x)', 0.7], ['cbrt(x)', 0.7], ['abs(x)', -0.7], ['atan2(x, 2)', 0.7], ['hypot(x, 2)', 0.7], ['min(x, 2)', 0.7], ['max(x, 2)', 0.7], ['mod(x, 2)', 0.7], ['x/(1+x^2)', 0.7], ['pow(x, 3)', 0.7], ['2^x', 0.7]];
  for (const [src, x] of cases) { const g = grad(src, { x }); const f = (v) => A.valueOf(src, { x: v[0] }, ['x']); near(g.rev[0], A.fdCentral(f, [x], 0, 1e-5), 1e-8, `AD of ${src}`); near(g.fwd[0], g.rev[0], 1e-14, `forward = reverse for ${src}`); } }
// 5. symbolic derivative agrees, and the symbolic result has a readable form
{ const s = A.symbolic('x*y + sin(x)', 'x', { x: 2, y: 3 }); ok(s.text === 'y + cos(x)', `symbolic text ${s.text}`); near(s.value, 3 + Math.cos(2), 1e-15, 'symbolic value'); const t = A.symbolic('x^3', 'x', { x: 2 }); ok(t.text === '3 * x^2' && t.value === 12, `x^3 -> ${t.text}`); }
// 6. expression swell: a product of 6 factors has a symbolic derivative several times bigger than the tape
{ const src = 'x*sin(x)*exp(x)*cos(x)*ln(x)*x', b = A.fromExpr(src, { x: 1.4 }), s = A.symbolic(src, 'x', { x: 1.4 }); ok(s.size > 3 * s.originalSize, `swell: derivative ${s.size} nodes vs formula ${s.originalSize}`); near(s.value, A.reverseMode(b.tape, b.out).adj[0], 1e-12, 'swollen derivative has the right value'); ok(A.opCount(b.tape) <= 14, 'tape stays small'); }
// 7. cost: forward needs n sweeps for n inputs, reverse one sweep for all
{ const b = A.fromProgram(A.PROGRAMS[3], A.PROGRAMS[3].defaults); ok(b.tape.varIds.length === 9, 'net has 9 weights'); const gf = A.gradForward(b.tape), adj = A.reverseMode(b.tape, b.out).adj; b.tape.varIds.forEach((v, i) => near(gf[i], adj[v], 1e-14, `net weight ${i} forward = reverse`)); }
// 8. network gradient against finite differences, and training reduces the loss to nearly 0
{ const P = A.PROGRAMS[3], b = A.fromProgram(P, P.defaults), adj = A.reverseMode(b.tape, b.out).adj; P.defaults.forEach((_, i) => near(adj[b.tape.varIds[i]], A.fdCentral(A.netFn, P.defaults, i, 1e-6), 1e-8, `backprop weight ${i}`)); const r = A.trainNet(P.defaults, 0.2, 100); ok(r.loss[0] > 0.15 && r.loss[100] < 1e-6 && r.loss.every((v, i) => i === 0 || v <= r.loss[i - 1] + 1e-12), `training loss ${r.loss[0]} -> ${r.loss[100]}`); }
// 9. finite differences: best h is about 1e-8 (forward) and 1e-5 (central); h = 1e-15 is garbage
{ const f = (v) => Math.sin(v[0]), x = [1], ex = Math.cos(1), c = A.errorCurve(f, x, 0, ex, -16, 0, 161); const minOf = (e) => c.hs[e.indexOf(Math.min(...e))];
  const hf = minOf(c.ef), hc = minOf(c.ec); ok(hf > 1e-9 && hf < 1e-7, `forward best h ${hf}`); ok(hc > 1e-6 && hc < 1e-4, `central best h ${hc}`); ok(Math.min(...c.ef) < 1e-7 && Math.min(...c.ec) < 1e-10, 'best errors');
  const bad = Math.abs(A.fdForward(f, [10], 0, 1e-15) - Math.cos(10)); ok(bad > 0.5, `h = 1e-15 at x = 10 gives error ${bad}`); ok(Math.abs(A.fdForward(f, x, 0, 1e-16) - ex) > 0.5, 'h = 1e-16 at x = 1 loses the step entirely'); ok(Math.abs(A.fdForward(f, x, 0, 1e-1) - ex) > 0.04, 'big h has truncation error'); ok(A.bestH.forward > 1e-8 && A.bestH.forward < 2e-8 && A.bestH.central > 5e-6 && A.bestH.central < 7e-6, 'bestH formulas'); }
// 10. broken: abs at 0, sqrt at 0, sqrt(x^2) at 0, ln at 0, branches
{ const g = grad('abs(x)', { x: 0 }); ok(g.rev[0] === 0 && g.b.tape.notes.some((m) => m.msg.includes('corner')), 'abs at 0 is a flagged choice');
  const s = grad('sqrt(x)', { x: 0 }); ok(s.rev[0] === Infinity && s.b.tape.notes.some((m) => m.msg.includes('infinite')), 'sqrt at 0 gives infinity');
  const q = grad('sqrt(x^2)', { x: 0 }); ok(Number.isNaN(q.rev[0]) && Number.isNaN(q.fwd[0]), 'sqrt(x^2) at 0 gives NaN in both modes'); const q2 = grad('sqrt(x^2)', { x: 2 }); near(q2.rev[0], 1, 1e-15, 'sqrt(x^2) at 2');
  const l = grad('ln(x)', { x: 0 }); ok(!Number.isFinite(l.rev[0]), 'ln at 0 has no finite slope');
  const br = A.PROGRAMS[1]; const at0 = A.fromProgram(br, [0]), at1 = A.fromProgram(br, [1.5]), atm = A.fromProgram(br, [-1]); near(A.reverseMode(at0.tape, at0.out).adj[0], -1, 1e-15, 'branch at 0 follows else (slope -1)'); near(A.reverseMode(at1.tape, at1.out).adj[0], 3, 1e-15, 'branch at 1.5: 2x = 3'); near(A.reverseMode(atm.tape, atm.out).adj[0], -1, 1e-15, 'branch at -1: -1');
  ok(at0.tape.branches[0].close, 'a branch tested exactly at the switch is flagged'); const rl = A.fromProgram(A.PROGRAMS[2], [0]); ok(A.reverseMode(rl.tape, rl.out).adj[0] === 0, 'ReLU at 0 gets slope 0 (a choice)'); }
// 11. Newton sqrt: the loop's derivative converges to 1/(2 sqrt 2); and a missing rule gives a friendly error
{ const nw = A.fromProgram(A.PROGRAMS[0], [2]); near(nw.tape.val(nw.out), Math.SQRT2, 1e-12, 'Newton sqrt 2'); near(A.reverseMode(nw.tape, nw.out).adj[0], 1 / (2 * Math.SQRT2), 1e-12, 'Newton derivative'); assert.throws(() => A.fromExpr('kepE(x, 0.5)', { x: 1 }), /no rule/); n++; assert.throws(() => A.fromExpr('3 + 4', {}), /at least one variable/); n++; }
// 12. cost counters
{ const b = A.fromExpr('x*y + sin(x)', { x: 2, y: 3 }); ok(A.opCount(b.tape) === 3 && A.sweepCost(b.tape) === 5, `op count ${A.opCount(b.tape)}, multiply-adds ${A.sweepCost(b.tape)}`); }
console.log(`automatic-differentiation: ${n} checks passed`);
