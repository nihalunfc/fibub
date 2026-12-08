// Checks for src/lib/sci/wallpaper-symmetry.ts (node tests/eqviz2/wallpaper-symmetry.mjs)
import assert from 'node:assert/strict';
import * as W from '../../src/lib/sci/wallpaper-symmetry.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${m}: got ${a}, want ${b}`);
// 1. There are 17 wallpaper and 7 frieze groups; each list of maps is a group (closed, has inverses) and keeps lengths and angles of its cell
ok(W.WALLPAPER.length === 17 && W.FRIEZE.length === 7, 'counts');
for (const g of W.GROUPS) ok(W.isGroup(g), g.id + ' is a group');
// 2. Sizes of the point group (with centring steps for cm and cmm): known from the International Tables
const SIZE = { p1: 1, p2: 2, pm: 2, pg: 2, cm: 4, pmm: 4, pmg: 4, pgg: 4, cmm: 8, p4: 4, p4m: 8, p4g: 8, p3: 3, p3m1: 6, p31m: 6, p6: 6, p6m: 12, f1: 1, f11g: 2, f11m: 2, f1m1: 2, f2: 2, f2mg: 4, f2mm: 4 };
for (const g of W.GROUPS) ok(g.ops.length === SIZE[g.id], g.id + ' has ' + SIZE[g.id] + ' maps per cell');
// 3. Conway names: the orbifold cost of every plane group and every frieze group is exactly 2
for (const g of W.GROUPS) near(W.orbifoldCost(g.conway), 2, 1e-12, 'orbifold cost of ' + g.conway);
ok(Math.abs(W.orbifoldCost('2223') - 2) > 0.1 && Math.abs(W.orbifoldCost('552') - 2) > 0.1, 'names that are not plane groups do not add to 2');
// 4. The symmetry group of a generic pattern is exactly the group asked for (not a bigger one): count the distance-keeping maps that map the orbit of a generic point to itself
for (const g of W.GROUPS) { const p = [0.1234567, 0.2718281], mo = [p, [0.3141593, 0.0577216]]; ok(W.symmetryOrder(g, mo) === SIZE[g.id], `${g.id}: generic pattern has exactly ${SIZE[g.id]} symmetries (got ${W.symmetryOrder(g, mo)})`); ok(W.orbitInCell(g, p).length === SIZE[g.id], g.id + ' orbit size'); }
// 5. Symmetry elements against the known pictures
const F = Object.fromEntries(W.GROUPS.map((g) => [g.id, W.features(g)]));
const MAXROT = { p1: 1, p2: 2, pm: 1, pg: 1, cm: 1, pmm: 2, pmg: 2, pgg: 2, cmm: 2, p4: 4, p4m: 4, p4g: 4, p3: 3, p3m1: 3, p31m: 3, p6: 6, p6m: 6 };
const MIRRORS = new Set(['pm', 'cm', 'pmm', 'pmg', 'cmm', 'p4m', 'p4g', 'p3m1', 'p31m', 'p6m']);
for (const id of Object.keys(MAXROT)) { ok(F[id].maxOrder === MAXROT[id], `${id}: highest turn ${F[id].maxOrder}`); ok(F[id].mirrors === MIRRORS.has(id), `${id}: mirrors ${F[id].mirrors}`); }
for (const id of ['pg', 'pmg', 'pgg', 'cm', 'cmm', 'p4g']) ok(F[id].glides, id + ' has glide lines that are not mirrors');
ok(!F.pm.glides && !F.pmm.glides && !F.p4.glides && !F.p2.glides && !F.p6.glides, 'pm, pmm, p4, p2 and p6 have no glide-only lines');
// p3m1: every 3-fold centre is on a mirror; p31m: some are not (the 1/3,2/3 kind); p4g: 4-fold centres are off the mirrors; p4m: on them
{ const share = (id, order) => { const g = W.groupById(id), e = W.elements(g, -1, 2, -1, 2), m = e.lines.filter((l) => l.mirror); const rs = e.rotations.filter((r) => r.order === order && (() => { const q = W.toCell(g.lattice, r.x, r.y); return q[0] > -0.01 && q[0] < 0.99 && q[1] > -0.01 && q[1] < 0.99; })()); return [rs.filter((r) => m.some((l) => W.onLine(l, r.x, r.y))).length, rs.length]; };
  const a = share('p3m1', 3); ok(a[0] === a[1] && a[1] > 0, 'p3m1: all 3-fold centres on mirrors ' + a); const b = share('p31m', 3); ok(b[0] > 0 && b[0] < b[1], 'p31m: some 3-fold centres off mirrors ' + b); const c = share('p4g', 4); ok(c[0] === 0 && c[1] > 0, 'p4g: no 4-fold centre on a mirror ' + c); const d = share('p4m', 4); ok(d[0] === d[1] && d[1] > 0, 'p4m: 4-fold centres on mirrors ' + d); const e = share('pmg', 2); ok(e[0] === 0 && e[1] > 0, 'pmg: half-turn centres off the mirrors ' + e); const f = share('cmm', 2); ok(f[0] > 0 && f[0] < f[1], 'cmm: some half-turns on, some off the mirrors ' + f); }
// number of kinds of rotation centre per cell (Wyckoff positions with turns): p2 has 4 half-turn centres, p4 has 2 four-fold + 1 two-fold, p3 has 3, p6 has 1 six-fold, 2 three-fold, 3 two-fold
{ const cnt = (id) => { const e = W.elements(W.groupById(id), -1, 2, -1, 2), c = {}; for (const r of e.rotations) { const q = W.toCell(W.groupById(id).lattice, r.x, r.y); if (q[0] >= -1e-6 && q[0] < 1 - 1e-6 && q[1] >= -1e-6 && q[1] < 1 - 1e-6) c[r.order] = (c[r.order] ?? 0) + 1; } return c; };
  const p2 = cnt('p2'); ok(p2[2] === 4, 'p2: 4 half-turn centres per cell ' + JSON.stringify(p2)); const p4 = cnt('p4'); ok(p4[4] === 2 && p4[2] === 2, 'p4 centres ' + JSON.stringify(p4)); const p3 = cnt('p3'); ok(p3[3] === 3, 'p3 centres'); const p6 = cnt('p6'); ok(p6[6] === 1 && p6[3] === 2 && p6[2] === 3, 'p6 centres ' + JSON.stringify(p6)); const pgg = cnt('pgg'); ok(pgg[2] === 4, 'pgg centres'); }
// 6. Frieze groups: elements along the strip
{ const f = (id) => W.features(W.groupById(id)); ok(f('f2mm').maxOrder === 2 && f('f2mm').mirrors, 'f2mm'); ok(f('f11g').glides && !f('f11g').mirrors, 'f11g has only a glide'); ok(f('f11m').mirrors && f('f11m').maxOrder === 1, 'f11m'); ok(!f('f1').mirrors && !f('f1').glides && f('f1').maxOrder === 1, 'f1 only repeats'); ok(f('f2').maxOrder === 2 && !f('f2').mirrors, 'f2'); ok(f('f2mg').glides, 'f2mg has a glide'); }
// 7. Crystallographic restriction: 2cos(360/n) must be a whole number: only n = 1, 2, 3, 4, 6; five-fold gives 0.618 (a shorter lattice vector), seven-fold 1.247
{ const al = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12].filter((k) => W.restriction(k).allowed); ok(JSON.stringify(al) === '[1,2,3,4,6]', 'allowed ' + al); near(W.restriction(5).trace, (Math.sqrt(5) - 1) / 2, 1e-12, 'five-fold: 0.618'); ok(W.restriction(5).shorter < 1, 'five-fold would give a shorter lattice vector'); near(W.restriction(8).trace, Math.SQRT2, 1e-12, '8: 1.414'); near(W.restriction(6).trace, 1, 1e-12, '6'); near(W.restriction(3).trace, -1, 1e-12, '3'); }
// 8. Strokes are mapped by exactly these maps: a point moved by any map and then slid by whole cells is another point of the same pattern
{ const g = W.groupById('p4g'), p = [0.31, 0.12], S = W.orbitInCell(g, p); for (const o of g.ops) for (const q of S) { const r = W.apply(o, q); ok(S.some((s) => Math.abs(((s[0] - r[0]) % 1 + 1) % 1 % 1) < 1e-9 || Math.abs(((s[0] - r[0]) % 1 + 1) % 1 - 1) < 1e-9), 'closed'); } }
// 9. Parser
{ const o = W.parseOp('-x+y,-x'); ok(o.a === -1 && o.b === 1 && o.c === -1 && o.d === 0 && o.tx === 0, 'parse'); const q = W.parseOp('y+1/2,-x+3/4'); ok(q.tx === 0.5 && q.ty === 0.75 && q.b === 1 && q.c === -1, 'parse fractions'); }
console.log(`wallpaper-symmetry: ${n} checks passed`);
