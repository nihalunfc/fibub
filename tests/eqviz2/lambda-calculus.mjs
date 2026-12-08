// Checks for src/lib/sci/lambda-calculus.ts (node tests/eqviz2/lambda-calculus.mjs)
import assert from 'node:assert/strict';
import * as C from '../../src/lib/sci/lambda-calculus.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const nf = (s, st = 'normal', lim = 5000, naive = false) => { const r = C.run(C.parse(s), st, lim, naive); return { r, t: r.steps[r.steps.length - 1].term, ok: r.normal, n: r.count }; };
// 1. Church arithmetic
for (const [s, v] of [['PLUS 2 3', 5], ['TIMES 3 4', 12], ['POW 2 3', 8], ['POW 3 2', 9], ['SUCC 4', 5], ['PRED 5', 4], ['PRED 0', 0], ['SUB 7 3', 4], ['SUB 2 5', 0], ['TIMES 0 9', 0]]) { const x = nf(s); ok(x.ok && C.decodeChurch(x.t) === v, `${s} = ${v}`); }
ok(C.show(nf('POW 5 0').t) === 'λx.x', 'POW 5 0 gives λx.x, which is 1 only up to eta');
// 2. booleans and pairs
ok(C.alphaEq(nf('AND TRUE FALSE').t, C.lib('FALSE')) && C.alphaEq(nf('OR FALSE TRUE').t, C.lib('TRUE')) && C.alphaEq(nf('NOT FALSE').t, C.lib('TRUE')), 'booleans');
ok(C.show(nf('IF TRUE a b').t) === 'a' && C.show(nf('IF (ISZERO 0) a b').t) === 'a' && C.show(nf('IF (ISZERO 3) a b').t) === 'b', 'IF and ISZERO');
ok(C.show(nf('FST (PAIR a b)').t) === 'a' && C.show(nf('SND (PAIR a b)').t) === 'b', 'pairs');
// 3. factorial through Y under normal order: 0, 1, 2, 3, 4 -> 1, 1, 2, 6, 24
for (const [k, v] of [[0, 1], [1, 1], [2, 2], [3, 6], [4, 24]]) { const x = nf(`FACT ${k}`, 'normal', 20000); ok(x.ok && C.decodeChurch(x.t) === v, `${k}! = ${v}`); }
// 4. Omega never ends: one step gives itself
{ const o = C.parse('OMEGA'), r = C.run(o, 'normal', 30); ok(!r.normal && r.count === 30 && C.alphaEq(r.steps[1].term, o) && C.alphaEq(r.steps[30].term, o), 'Omega reduces to itself'); }
// 5. normal order finishes where applicative loops
{ const a = nf('(λx.y) OMEGA', 'normal'), b = nf('(λx.y) OMEGA', 'applicative', 100); ok(a.ok && C.show(a.t) === 'y' && a.n === 1 && !b.ok, 'normal order drops Omega, applicative does not'); }
ok(!nf('FACT 3', 'applicative', 300).ok, 'FACT 3 loops under applicative order');
// 6. when both finish they agree (Church-Rosser), possibly in different step counts
{ const a = nf('TIMES (PLUS 1 1) 3', 'normal'), b = nf('TIMES (PLUS 1 1) 3', 'applicative'); ok(a.ok && b.ok && C.alphaEq(a.t, b.t) && C.decodeChurch(a.t) === 6, 'both orders give 6'); }
// 7. capture-avoiding substitution
ok(C.show(nf('(λx.λy.x) y').t) === 'λy1.y', 'safe substitution renames'); ok(C.show(nf('(λx.λy.x) y', 'normal', 10, true).t) === 'λy.y', 'naive substitution captures y');
ok(C.show(nf('(λx.λy.x y) y').t) === 'λy1.y y1', 'renaming keeps the bound occurrence apart');
{ const notes = []; C.subst(C.parse('λy.x y'), 'x', C.V('y'), notes); ok(notes.length === 1 && notes[0].includes('Renamed'), 'a rename is reported'); }
// 8. parsing and printing round trip
for (const s of ['λx.x', 'λx y.x (y x)', '(λx.x x) (λx.x x)', 'a b c', 'a (b c)', 'λf.(λx.f (x x)) (λx.f (x x))']) ok(C.show(C.parse(s)) === s, `round trip ${s}`);
ok(C.show(C.parse('\\x.xx')) === 'λx.x x', 'backslash and glued letters'); ok(C.show(C.parse('λxy.x')) === 'λx y.x', 'λxy binds two variables');
for (const bad of ['', '(λx.x', 'λ.x', 'x )', 'λx x', '$', 'NOPE']) { let e = false; try { C.parse(bad); } catch { e = true; } ok(e, `rejects "${bad}"`); }
// 9. de Bruijn
ok(C.deBruijn(C.parse('λx.λy.x (y x)')) === 'λ λ 2 (1 2)', 'de Bruijn of λx y.x (y x)'); ok(C.alphaEq(C.parse('λa.a'), C.parse('λz.z')) && !C.alphaEq(C.parse('λa.λb.a'), C.parse('λa.λb.b')), 'alpha equivalence');
// 10. step counts: PLUS 2 3 takes 6 normal-order steps
ok(nf('PLUS 2 3').n === 6 && nf('PRED 3').n === 11, 'step counts');
// 11. SKI: S K K = I, K = [x][y]x, Y-free numerals evaluate the same as lambda
ok(C.showSki(C.toSki(C.parse('λx.x'))) === 'I' && C.showSki(C.toSki(C.parse('λx y.x'))) === 'K', 'I and K translate to themselves');
{ const s = C.skiRun(C.toSki(C.parse('(λx.x) a'))); ok(C.showSki(s.term) === 'a', 'I a = a'); const s2 = C.skiRun({ t: 'a', f: { t: 'a', f: { t: 'a', f: { t: 'S' }, a: { t: 'K' } }, a: { t: 'K' } }, a: { t: 'v', n: 'q' } }); ok(C.showSki(s2.term) === 'q', 'S K K q = q'); }
{ const t = C.parse('PLUS 2 3'), nfl = nf('PLUS 2 3').t, probe = (term) => C.skiRun({ t: 'a', f: { t: 'a', f: C.toSki(term), a: { t: 'v', n: 'a' } }, a: { t: 'v', n: 'b' } }), p = probe(t); ok(p.done && C.showSki(p.term) === 'a (a (a (a (a b))))', `SKI of PLUS 2 3 applied to a b: ${C.showSki(p.term)}`); ok(C.showSki(probe(nfl).term) === C.showSki(p.term), 'same from the normal form'); }
// 12. layout of a tree
{ const L = C.layout(C.parse('(λx.x) y'), []); ok(L && L.root.kind === 'a' && L.root.kids.length === 2 && L.root.redex === true, 'tree root is the redex'); ok(C.layout(C.parse('FACT 3'), null) === null, 'big terms are not drawn'); }
console.log(`lambda-calculus: ${n} checks passed`);
