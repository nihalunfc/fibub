// Checks for src/lib/sci/search-trees.ts (node tests/eqviz2/search-trees.mjs)
import assert from 'node:assert/strict';
import * as S from '../../src/lib/sci/search-trees.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const build = (k, ks, o) => { const t = S.makeTree(k, o); ks.forEach((x) => t.insert(x)); return t; };
// 1. sorted keys into a plain BST: height n (a path); the middle-first order of 15 keys gives a full tree of 4 levels
ok(build('bst', range(1, 100)).levels() === 100, 'sorted BST is a path');
ok(build('bst', [8, 4, 12, 2, 6, 10, 14, 1, 3, 5, 7, 9, 11, 13, 15]).levels() === 4, 'balanced order gives a full tree');
// 2. AVL and red-black stay logarithmic on sorted input; AVL height stays within the exact Fibonacci bound
for (const m of [15, 100, 1000]) { const a = build('avl', range(1, m)); ok(a.levels() <= S.avlMaxLevels(m) && a.levels() <= S.avlBoundFormula(m), `AVL levels ${a.levels()} for ${m}`); const r = build('rb', range(1, m)); ok(r.levels() <= 2 * Math.log2(m + 1), `red-black levels ${r.levels()} for ${m}`); }
ok(build('avl', range(1, 15)).levels() === 4 && build('avl', range(1, 1023)).levels() === 10, 'AVL on 1..2^k - 1 is a full tree');
// 3. the smallest AVL trees: Fibonacci counts (levels 1..6 need 1, 2, 4, 7, 12, 20 nodes)
ok([1, 2, 4, 7, 12, 20].every((m, i) => S.avlMaxLevels(m) === i + 1 && S.avlMaxLevels(m - 1) <= Math.max(1, i)), 'AVL smallest trees by height');
// 4. random sequences of inserts and deletes keep every invariant and the key set (all trees, B-trees of order 3 to 6)
for (const [kind, m] of [['bst', 4], ['avl', 4], ['rb', 4], ['treap', 4], ['splay', 4], ['btree', 3], ['btree', 4], ['btree', 5], ['btree', 6]]) { let good = true; for (let seed = 1; seed <= 12 && good; seed++) { const r = S.mulberry32(seed), t = S.makeTree(kind, { m, seed }), set = new Set(); for (let i = 0; i < 300; i++) { const k = Math.floor(r() * 60); if (r() < 0.6) { t.insert(k); set.add(k); } else { t.remove(k); set.delete(k); } if (t.check().length || t.size !== set.size) good = false; } if (t.keys().join() !== [...set].sort((a, b) => a - b).join()) good = false; } ok(good, `${kind} (m ${m}) keeps its rules`); }
// 5. red-black: deleting 1 from 1..15 without the fix-up breaks the black-height rule; with it the tree is valid
{ const bad = build('rb', range(1, 15), { fixDelete: false }); bad.remove(1); ok(bad.check().some((s) => s.includes('black height')), 'no fix-up breaks black height'); const good = build('rb', range(1, 15)); good.remove(1); ok(good.check().length === 0, 'fix-up keeps the rules'); ok(S.blackHeight(build('rb', range(1, 15))) === 3, 'black height of 1..15 is 3'); }
// 6. AVL double rotation: 30, 10, 20 becomes 20 on top
{ const t = S.makeTree('avl'); [30, 10].forEach((k) => t.insert(k)); const o = t.insert(20); ok(o.log.join().includes('double rotation') && t.view().keys[0] === 20, 'left-right double rotation'); }
// 7. splay: finding a key brings it to the root; sorted inserts make a path
{ const t = build('splay', range(1, 8)); ok(t.view().keys[0] === 8 && t.levels() === 8, 'sorted splay inserts form a path'); t.search(3); ok(t.view().keys[0] === 3, 'found key at the root'); t.search(99); ok(t.view().keys[0] === 8, 'last node touched is splayed on a miss'); }
// 8. treap: heap by priority, random-looking height on sorted keys; a B-tree of order 4 with 1..20 has 3 levels; leaves all at one depth
ok(build('treap', range(1, 1000)).levels() < 40, 'treap on sorted keys is shallow');
ok(build('btree', range(1, 20), { m: 4 }).levels() === 3 && build('btree', range(1, 1000), { m: 5 }).levels() <= 6, 'B-tree levels');
// 9. random insertion into a plain BST: average comparisons for a hit = 2(1 + 1/n) H_n - 3 (Knuth, vol. 3)
{ const a = S.avgCostStudy('bst', 1000, 20, 2), H = range(1, 1000).reduce((t, i) => t + 1 / i, 0), want = 2 * (1 + 1 / 1000) * H - 3; ok(Math.abs(a - want) < 1.2, `plain BST average hit ${a.toFixed(2)} vs ${want.toFixed(2)}`); }
// 10. duplicates and missing keys do nothing
{ const t = build('avl', [1, 2, 3]); t.insert(2); t.remove(9); ok(t.size === 3, 'duplicate and missing keys ignored'); }
console.log(`search-trees: ${n} checks passed`);
