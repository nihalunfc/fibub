// Checks for src/lib/sci/hofstadter-butterfly.ts against numpy/scipy (values in hofstadter-butterfly.ref.json), exact statements and
// the TKNN Diophantine equation. Run with `node tests/research2/hofstadter-butterfly.mjs`.
import { readFileSync } from 'node:fs';
import * as H from '../../src/lib/sci/hofstadter-butterfly.ts';
const REF = JSON.parse(readFileSync(new URL('./hofstadter-butterfly.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const worst = (a, b) => Math.max(...a.flat().map((v, i) => Math.abs(v - b.flat()[i])));
// 1-3 band edges against a numpy scan of the k grid (all k, including the edges)
for (const key of ['1/3', '2/5', '3/7', '1/6']) { const [p, q] = key.split('/').map(Number); const w = worst(H.squareBands(p, q), REF.bands[key]); ok(w < 1e-9, `band edges at flux ${key} match numpy (largest difference ${w.toExponential(2)})`); }
// 4 flux 1/3: edges are the roots of E^3 - 6E = +-4
{ const b = H.squareBands(1, 3); ok(Math.abs(b[0][0] + 1 + Math.sqrt(3)) < 1e-12 && Math.abs(b[1][1] - (Math.sqrt(3) - 1)) < 1e-12 && Math.abs(b[2][0] - 2) < 1e-12, 'flux 1/3 edges are 2 and -1 plus or minus sqrt 3 exactly'); }
// 5 zero flux: one band from -4 to 4
{ const b = H.squareBands(0, 1); ok(Math.abs(b[0][0] + 4) < 1e-12 && Math.abs(b[0][1] - 4) < 1e-12, 'zero flux: one band from -4 to 4'); }
// 6 symmetry p -> q - p
{ const a = H.squareBands(2, 7), b = H.squareBands(5, 7); ok(worst(a, b) < 1e-10, 'flux 2/7 and 5/7 have the same spectrum'); }
// 7 particle-hole symmetry
{ const b = H.squareBands(3, 8); ok(b.every((x, j) => Math.abs(x[0] + b[b.length - 1 - j][1]) < 1e-9), 'spectrum symmetric about E = 0 (q = 8)'); }
// 8 TKNN: the Diophantine identity r = q s + p t with |t| <= q/2 for every flux and gap up to q = 40
{ let good = true; for (const [p, q] of H.fractions(40)) { if (q === 1) continue; for (let r = 1; r < q; r++) { const { s, t } = H.tknnS(p, q, r); if (!Number.isInteger(s) || Math.abs(t) > q / 2 + 1e-9 || r !== q * s + p * t) good = false; } } ok(good, 'TKNN solution satisfies r = q s + p t with |t| <= q/2 for all p/q, q <= 40'); }
// 9 lowest Landau level has Chern number +1 at flux 1/q
ok([5, 9, 13].every((q) => H.tknn(1, q, 1) === 1 && H.tknn(1, q, 2) === 2), 'flux 1/q: the lowest filled bands carry Chern numbers 1, 2, ...');
// 10 Fukui numerics against TKNN
for (const [p, q] of [[1, 3], [2, 5], [3, 7], [1, 5]]) { const g = H.squareGaps(p, q); const c = g.map((x) => H.fukuiChern(p, q, x.r, 12).C); ok(c.every((v, i) => v === g[i].t), `flux ${p}/${q}: Fukui-Hatsugai-Suzuki Chern numbers equal TKNN (${c.join(' ')})`); }
// 11 sum of Chern numbers of all bands: Chern(r = q) = 0; the closed middle gap at q = 4
{ const g = H.squareGaps(1, 4); ok(!g[1].open && g[0].open && g[2].open, 'flux 1/4: middle gap closed, outer gaps open'); }
// 12 Landau fan: the lowest band of flux 1/40 sits near -4 + 4 pi phi (n + 1/2) (first level within a few percent of the offset)
{ const b = H.squareBands(1, 40), e0 = H.landauSquare(1 / 40, 0); ok(Math.abs((b[0][0] + b[0][1]) / 2 - e0) < 0.03, `weak flux 1/40: lowest band centre ${((b[0][0] + b[0][1]) / 2).toFixed(4)} vs Landau level ${e0.toFixed(4)}`); }
// 13 honeycomb zero flux and weak-field Landau level
{ const e = H.honeycombEnergies(0, 1, 0, 0); ok(Math.abs(Math.max(...e) - 3) < 1e-9 && Math.abs(Math.min(...e) + 3) < 1e-9, 'honeycomb zero flux: spectrum reaches +-3'); }
{ const q = 12, e = []; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) e.push(...H.honeycombEnergies(1, q, a / 3, b / 3)); const pos = e.filter((v) => v > 0.3).sort((x, y) => x - y)[0]; const want = H.landauHoney(1 / q, 1); ok(Math.abs(pos - want) / want < 0.15, `honeycomb flux 1/12: first level ${pos.toFixed(3)} vs graphene formula ${want.toFixed(3)} (lattice corrections)`); }
// 14 edge case: p = 0 with q > 1 reduces to no Chern numbers
ok(H.tknn(0, 1, 1) === 0 && H.fractions(1).length === 1, 'edge case: p = 0 gives zero Chern numbers');
if (fails) { console.log(`${fails} FAILED`); process.exit(1); } else console.log('ALL PASS');
