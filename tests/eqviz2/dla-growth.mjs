// Checks for src/lib/sci/dla-growth.ts: fractal-dimension estimators against shapes with known dimension, and the growth models against published behaviour
// (Witten and Sander 1981: DLA dimension about 1.71; Eden clusters are compact, dimension 2; Niemeyer et al. 1984: DBM with eta = 1 is DLA).
import assert from 'node:assert/strict';
import * as D from '../../src/lib/sci/dla-growth.ts';
let n = 0; const ok = (m) => { n++; console.log('ok', m); };
const pts = (f, N) => { const xs = [], ys = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (f(x, y)) { xs.push(x); ys.push(y); } return { xs, ys, c: xs.length }; };
// 1 box counting: Sierpinski carpet (level 5, 243 x 243) has dimension log 8 / log 3 = 1.8928 exactly when boxes are powers of 3; a line has 1; a filled square has 2
const carpet = (x, y) => { while (x > 0 || y > 0) { if (x % 3 === 1 && y % 3 === 1) return false; x = Math.floor(x / 3); y = Math.floor(y / 3); } return true; };
const cp = pts(carpet, 243); assert.equal(cp.c, 8 ** 5);
const cnt = (s) => { const set = new Set(); for (let i = 0; i < cp.c; i++) set.add(Math.floor(cp.ys[i] / s) * 1000 + Math.floor(cp.xs[i] / s)); return set.size; };
assert.deepEqual([1, 3, 9, 27, 81].map(cnt), [32768, 4096, 512, 64, 8]); assert.ok(Math.abs(Math.log(cnt(1) / cnt(81)) / Math.log(81) - Math.log(8) / Math.log(3)) < 1e-12);
const line = pts((x, y) => y === 100 && x < 200, 200), sq = pts(() => true, 128);
const bl = D.boxCount(line.xs, line.ys, line.c, 4), bs = D.boxCount(sq.xs, sq.ys, sq.c, 4); assert.ok(Math.abs(bl.dim - 1) < 0.05 && Math.abs(bs.dim - 2) < 1e-9, `${bl.dim} ${bs.dim}`);
const bc = D.boxCount(cp.xs, cp.ys, cp.c, 3); assert.ok(Math.abs(bc.dim - 1.8928) < 0.06, String(bc.dim));
ok(`box counting: line ${bl.dim.toFixed(3)}, square ${bs.dim.toFixed(3)}, Sierpinski carpet ${bc.dim.toFixed(3)} (exact log8/log3 = 1.8928; counts 32768, 4096, 512, 64, 8 for boxes 1, 3, 9, 27, 81)`);
// 2 mass-radius: line 1, filled disc 2
const disc = pts((x, y) => (x - 150) ** 2 + (y - 150) ** 2 <= 140 ** 2, 301); const dx = disc.xs.map((v) => v - 150), dy = disc.ys.map((v) => v - 150);
const mr = D.massRadius(dx, dy, disc.c, 0, 0, 3, 0.9); assert.ok(Math.abs(mr.dim - 2) < 0.03, String(mr.dim));
const ln = []; for (let x = -100; x <= 100; x++) ln.push(x); const ml = D.massRadius(ln, ln.map(() => 0), ln.length, 0, 0, 3, 0.9); assert.ok(Math.abs(ml.dim - 1) < 0.03, String(ml.dim));
ok(`mass-radius dimension: filled disc ${mr.dim.toFixed(3)} (2), line ${ml.dim.toFixed(3)} (1)`);
// 3 DLA: dimension near 1.7 (Witten-Sander 1981; best estimates 1.71) for a few thousand particles; tree-like (sparser than a disc of the same radius)
const r = D.rng(1); const cl = new D.Cluster(150); for (let i = 0; i < 4000; i++) assert.ok(D.dlaStep(cl, r)); const m = D.massRadius(cl.xs, cl.ys, cl.count);
assert.ok(m.dim > 1.5 && m.dim < 1.85, String(m.dim)); assert.ok(cl.count < 0.5 * Math.PI * cl.rmax ** 2);
ok(`DLA with 4000 particles: mass-radius dimension ${m.dim.toFixed(2)} (about 1.71), fills ${(100 * cl.count / (Math.PI * cl.rmax ** 2)).toFixed(0)}% of its disc`);
// 4 Eden growth is compact: dimension about 2, and much denser than DLA
const e = new D.Eden(80), r2 = D.rng(2); for (let i = 0; i < 4000; i++) assert.ok(e.step(r2)); const me = D.massRadius(e.cl.xs, e.cl.ys, e.cl.count);
assert.ok(me.dim > 1.9 && me.dim < 2.1, String(me.dim)); assert.ok(e.cl.count > 0.6 * Math.PI * e.cl.rmax ** 2);
ok(`Eden growth with 4000 sites: dimension ${me.dim.toFixed(2)} (2), ${(100 * e.cl.count / (Math.PI * e.cl.rmax ** 2)).toFixed(0)}% of its disc filled`);
// 5 dielectric breakdown: Laplace solution is a valid potential (0 <= phi <= 1, discrete Laplacian ~ 0 outside the cluster), growth weights sum to 1
const d1 = new D.Dbm(40, 1), r3 = D.rng(3); for (let i = 0; i < 60; i++) assert.ok(d1.step(r3)); d1.relax(400, 1.9);
let worst = 0, lo = 1, hi = 0; const c = d1.cl, s = c.side; for (let y = -30; y <= 30; y++) for (let x = -30; x <= 30; x++) { const i = c.idx(x, y); if (c.grid[i] || x * x + y * y > 36 ** 2 * 0.5) continue; worst = Math.max(worst, Math.abs((d1.phi[i - 1] + d1.phi[i + 1] + d1.phi[i - s] + d1.phi[i + s]) / 4 - d1.phi[i])); lo = Math.min(lo, d1.phi[i]); hi = Math.max(hi, d1.phi[i]); }
assert.ok(worst < 1e-6 && lo >= -1e-9 && hi <= 1 + 1e-9, `${worst} ${lo} ${hi}`); const wsum = d1.perimeterWeights().reduce((a, b) => a + b.w, 0); assert.ok(Math.abs(wsum - 1) < 1e-9);
ok(`Laplace field: residual ${worst.toExponential(1)}, stays between ${lo.toFixed(3)} and ${hi.toFixed(3)}; growth weights add to 1`);
// 6 eta controls the shape: eta = 0 is as compact as Eden, eta = 1 about 1.7, eta = 2 thinner still (Niemeyer et al. 1984)
const dim = (eta, k) => { const d = new D.Dbm(60, eta), q = D.rng(7); let nn = 0; for (let i = 0; i < k; i++) { if (!d.step(q)) break; nn++; } return D.massRadius(d.cl.xs, d.cl.ys, d.cl.count).dim; };
const g0 = dim(0, 700), g1 = dim(1, 700), g2 = dim(2, 500); assert.ok(g0 > 1.9 && g1 > 1.5 && g1 < 1.9 && g2 < g1 - 0.05, `${g0} ${g1} ${g2}`);
ok(`dielectric breakdown dimension falls as eta rises: eta 0 gives ${g0.toFixed(2)}, eta 1 gives ${g1.toFixed(2)}, eta 2 gives ${g2.toFixed(2)}`);
// 7 four-fold anisotropy measure: 0 for a round disc, about 1 for a plus-shaped cross of arms along the axes... and DLA with noise reduction is more anisotropic than plain DLA on a big cluster
const an0 = D.anisotropy(dx, dy, disc.c); const cx = [], cy = []; for (let t = -50; t <= 50; t++) { cx.push(t, 0); cy.push(0, t); } const an1 = D.anisotropy(cx, cy, cx.length);
assert.ok(an0 < 0.01 && an1 > 0.99, `${an0} ${an1}`);
const grow = (hits, seed) => { const q = D.rng(seed), k = new D.Cluster(120); for (let i = 0; i < 3000; i++) if (!D.dlaStep(k, q, { hitsNeeded: hits })) break; return D.anisotropy(k.xs, k.ys, k.count); };
const aPlain = [11, 12, 13].map((sd) => grow(1, sd)).reduce((a, b) => a + b) / 3, aNoise = [11, 12, 13].map((sd) => grow(8, sd)).reduce((a, b) => a + b) / 3; assert.ok(aNoise > aPlain, `${aPlain} ${aNoise}`);
ok(`anisotropy: disc ${an0.toFixed(3)}, cross ${an1.toFixed(3)}; DLA ${aPlain.toFixed(3)} vs noise-reduced DLA (8 hits) ${aNoise.toFixed(3)} (lattice shows through)`);
// 8 sticking probability below 1 makes a denser cluster (more compact for the same particle count)
const dens = (st) => { const q = D.rng(21), k = new D.Cluster(150); for (let i = 0; i < 2500; i++) D.dlaStep(k, q, { stick: st }); return k.count / (Math.PI * k.rmax ** 2); };
const dh = dens(1), dl = dens(0.05); assert.ok(dl > dh, `${dh} ${dl}`);
ok(`sticking chance 1 fills ${(100 * dh).toFixed(0)}% of the disc, 0.05 fills ${(100 * dl).toFixed(0)}%`);
console.log(`dla-growth: ${n} checks passed`);
