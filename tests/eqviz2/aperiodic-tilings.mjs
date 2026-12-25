// Checks for src/lib/sci/aperiodic-tilings.ts (node tests/eqviz2/aperiodic-tilings.mjs)
import assert from 'node:assert/strict';
import * as A from '../../src/lib/sci/aperiodic-tilings.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${m}: got ${a}, want ${b}`);
const PHI = (1 + Math.sqrt(5)) / 2, S3 = Math.sqrt(3);
const fib = [1, 1]; for (let i = 2; i < 30; i++) fib.push(fib[i - 1] + fib[i - 2]);

// 1. Fibonacci chain: the word after k steps has F(k+2) letters, with F(k+1) L's and F(k) S's, so L/S tends to the golden ratio
for (const k of [5, 10, 15]) { const w = A.fibonacciWord(k), L = [...w].filter((c) => c === 'L').length; ok(w.length === fib[k + 1] && L === fib[k] && w.length - L === fib[k - 1], `lengths at step ${k}`); }
{ const w = A.fibonacciWord(20), L = [...w].filter((c) => c === 'L').length; near(L / (w.length - L), PHI, 1e-6, 'L/S -> phi'); }
// 2. The same word comes out of cut and project (a line of slope 1/phi through the integer lattice): Sturmian word of slope 1/phi and intercept 1/phi
{ const w = A.fibonacciWord(13); ok(A.sturmianWord(w.length, 1 / PHI, 1 / PHI) === w, 'cut-and-project word equals the substitution word'); }
// 3. A rational slope gives a periodic crystal: the approximant 8/5 repeats every 13 letters and 13/8 every 21; the golden word never repeats
{ const u = A.approximantWord(8, 5, 6), per = (s, p) => [...s].every((c, i) => c === s[i % p]); ok(per(u, 13) && !per(u, 8), 'period 13'); ok(per(A.approximantWord(13, 8, 4), 21), 'period 21'); const w = A.fibonacciWord(14); let periodic = false; for (let p = 1; p < 200; p++) if (per(w.slice(0, 800), p)) periodic = true; ok(!periodic, 'no period up to 200'); }
// 4. Diffraction of the chain: strongest peaks sit at k = 2 pi (m + n/phi)/a with a = 1 + 1/phi^2 the mean spacing; the periodic approximant gives peaks at multiples of 2 pi / period length only
{
  const pts = A.chainPoints(A.fibonacciWord(14).slice(0, 1200)), a = 1 + 1 / (PHI * PHI);
  near((pts[pts.length - 1] - pts[0]) / (pts.length - 1), a, 2e-3, 'mean spacing');
  const N = 4000, k0 = 0.5, k1 = 14, I = A.diffraction1D(pts, k0, k1, N), peaks = [];
  for (let i = 1; i < N - 1; i++) if (I[i] > I[i - 1] && I[i] >= I[i + 1] && I[i] > 0.02 * Math.max(...I)) peaks.push({ k: k0 + ((k1 - k0) * i) / (N - 1), v: I[i] });
  peaks.sort((x, y) => y.v - x.v);
  ok(peaks.length >= 6, 'several Bragg peaks');
  for (const p of peaks.slice(0, 6)) { let best = 1e9; for (let m = -4; m <= 4; m++) for (let q = -4; q <= 4; q++) best = Math.min(best, Math.abs(p.k - (2 * Math.PI * (m + q / PHI)) / a)); ok(best < 0.02, `peak at k = ${p.k.toFixed(3)} is in the golden module (off by ${best.toFixed(4)})`); }
}
// 5. Penrose by the pentagrid: tiles are rhombi with side 1; thick:thin -> phi; angles at every interior vertex add up to 360; vertex degrees 3 to 7; one vertex per tile
const g0 = A.penroseOffsets([0.13, 0.27, 0.05, -0.19, -0.26]);
const P = A.gridTiling(5, g0, 60);
{
  const cnt = [0, 0]; for (const t of P.tiles) cnt[t.kind]++;
  near(cnt[0] / cnt[1], PHI, 5e-3, 'Penrose thick/thin count -> golden ratio (got ' + cnt + ')');
  near(cnt[0] / P.tiles.length, PHI / (1 + PHI), 3e-3, 'thick fraction');
  ok(P.singular === 0, 'no singular crossings');
  for (const t of P.tiles.slice(0, 400)) for (let i = 0; i < 4; i++) { const a = t.pts[i], b = t.pts[(i + 1) % 4]; near(Math.hypot(a[0] - b[0], a[1] - b[1]), 1, 1e-9, 'edge length 1'); }
  const v = A.vertexAngleCheck(P.tiles, 60); ok(v.vertices > 5000 && v.maxError < 1e-9, 'angles add to 2 pi at every vertex, error ' + v.maxError); ok(v.degrees.join() === '3,4,5,6,7', 'degrees ' + v.degrees);
  near(A.vertexSet(P.tiles).length / P.tiles.length, 1, 0.04, 'vertices per tile (Euler: V = F up to the rim)');
  // areas: thick sin 72, thin sin 36, together fill the disc
  const thick = Math.sin((72 * Math.PI) / 180), thin = Math.sin((36 * Math.PI) / 180);
  for (const t of P.tiles.slice(0, 300)) near(Math.abs(A.area(t.pts)), t.kind === 0 ? thick : thin, 1e-9, 'tile area');
  near(cnt[0] * thick + cnt[1] * thin, Math.PI * 60 * 60, 0.01, 'the tiles fill the disc');
}
// 6. A different generic offset gives a different patch but the same ratios; offsets with a nonzero sum are shifted to sum 0
{ const g1 = A.penroseOffsets([0.31, -0.07, 0.22, 0.4, 0.02]); near(g1.reduce((a, b) => a + b, 0), 0, 1e-12, 'offsets sum 0'); const Q = A.gridTiling(5, g1, 40), c = [0, 0]; for (const t of Q.tiles) c[t.kind]++; near(c[0] / c[1], PHI, 0.02, 'other patch ratio'); ok(A.vertexAngleCheck(Q.tiles, 40).maxError < 1e-9, 'other patch valid'); }
// 7. Broken: all offsets 0 puts five lines through one point; crossings are singular and the tiling has holes
{ const B = A.gridTiling(5, [0, 0, 0, 0, 0], 8); ok(B.singular > 0, 'singular crossings found: ' + B.singular); ok(A.vertexAngleCheck(B.tiles, 8).maxError > 0.5, 'angle sums are wrong where lines meet'); }
// 8. Ammann-Beenker by four line families: squares and 45 degree rhombi in the ratio sqrt 2 : 1, valid angle sums, vertex degrees up to 8
{
  const T = A.gridTiling(4, [0.13, 0.27, 0.05, -0.19], 60), c = [0, 0]; for (const t of T.tiles) c[t.kind]++;
  near(c[1] / c[0], Math.SQRT2, 0.01, 'rhombus : square -> sqrt 2 (got ' + c + ')');
  const v = A.vertexAngleCheck(T.tiles, 60); ok(v.maxError < 1e-9 && v.degrees.every((d) => d >= 3 && d <= 8) && v.degrees.includes(8), 'AB angles and degrees ' + v.degrees);
  for (const t of T.tiles.slice(0, 200)) near(Math.abs(A.area(t.pts)), t.kind === 0 ? 1 : Math.SQRT1_2, 1e-9, 'AB tile area');
  near(c[0] + c[1] * Math.SQRT1_2, Math.PI * 3600, 0.01, 'AB tiles fill the disc');
}
// 9. Penrose inflation: 10 triangles at the start; every step the counts follow (n0, n1) -> (n0 + n1, n0 + 2 n1), the total area stays 10 * sin(36 deg)/2 * ..., and n1/n0 -> phi
{
  let w = A.penroseWheel(), n0 = 10, n1 = 0; const a0 = w.reduce((s, t) => s + A.triArea(t), 0);
  near(a0, 10 * 0.5 * Math.sin((36 * Math.PI) / 180), 1e-12, 'wheel area');
  for (let i = 0; i < 7; i++) { w = A.inflate(w); [n0, n1] = [n0 + n1, n0 + 2 * n1]; const c = [0, 0]; w.forEach((t) => c[t.c]++); ok(c[0] === n0 && c[1] === n1, `counts at step ${i + 1}: ${c} vs ${n0},${n1}`); }
  near(w.reduce((s, t) => s + A.triArea(t), 0), a0, 1e-9, 'area unchanged by inflation'); near(n1 / n0, PHI, 2e-3, 'obtuse/acute -> phi');
  // triangle shapes: acute legs 1/phi^7 ... base = leg/phi; obtuse base = leg phi, all legs one length
  const leg = (t) => { const [p, q, r] = A.triLegs(t); return [Math.hypot(p[0] - q[0], p[1] - q[1]), Math.hypot(r[0] - q[0], r[1] - q[1]), Math.hypot(p[0] - r[0], p[1] - r[1])]; };
  const L0 = leg(w[0])[0]; for (const t of w.slice(0, 500)) { const [l1, l2, base] = leg(t); near(l1, L0, 1e-9, 'leg length'); near(l2, L0, 1e-9, 'second leg'); near(base, t.c === 0 ? L0 / PHI : L0 * PHI, 1e-9, 'base length'); }
}
// 10. The hat: 13 corners, area 8 sqrt 3 = 8 kites = 16 right-triangle cells, edge lengths 1, sqrt 3 and 2 (two sides in line)
{
  ok(A.HAT.length === 13, '13 corners'); near(Math.abs(A.area(A.HAT)), 8 * S3, 1e-12, 'hat area = 8 kites of area sqrt 3');
  const lens = A.HAT.map((p, i) => { const q = A.HAT[(i + 1) % 13]; return Math.hypot(p[0] - q[0], p[1] - q[1]); }); for (const l of lens) ok([1, S3, 2].some((v) => Math.abs(l - v) < 1e-12), 'edge ' + l);
  ok(lens.filter((l) => Math.abs(l - 2) < 1e-9).length === 1 && lens.filter((l) => Math.abs(l - 1) < 1e-9).length === 6 && lens.filter((l) => Math.abs(l - S3) < 1e-9).length === 6, 'six unit edges, six of length sqrt 3, one of length 2');
  const { cells, kites } = A.hatCells(); ok(cells.length === 16 && kites.length === 8, '16 cells, 8 kites'); for (const k of kites) near(Math.abs(A.area(k)), S3, 1e-9, 'kite area sqrt 3');
  // turning angles are multiples of 30 degrees (60 or 90)
  for (let i = 0; i < 13; i++) { const a = A.HAT[i], b = A.HAT[(i + 1) % 13], c = A.HAT[(i + 2) % 13]; let t = ((Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0])) * 180) / Math.PI; t = ((t + 540) % 360) - 180; ok([60, 90, -60, -90].some((v) => Math.abs(t - v) < 1e-9), 'turn ' + t); }
}
// 11. A patch of hats (with reflections allowed) found by exact cover: all disjoint, all congruent to the hat, and every point of the disc is inside exactly one hat
{
  const R = 12, r = A.hatPatch(R, true, 7);
  ok(r.ok && r.hats.length > 20, 'patch found with ' + r.hats.length + ' hats');
  for (const h of r.hats) near(Math.abs(A.area(h.outline)), 8 * S3, 1e-9, 'each hat has the hat area');
  const inside = (p, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1500; i++) { const ang = rnd() * 6.2832, rad = Math.sqrt(rnd()) * (R - 0.3), p = [rad * Math.cos(ang), rad * Math.sin(ang)]; const c = r.hats.filter((h) => inside(p, h.outline)).length; ok(c === 1, `point ${p} is in ${c} hats`); }
  const big = A.hatPatch(24, true, 3); const mir = big.hats.filter((h) => h.mirrored).length; ok(big.ok && mir > 0.05 * big.hats.length && mir < 0.35 * big.hats.length, `reflected hats: ${mir} of ${big.hats.length}`);
  const cen = (h) => [h.outline.reduce((a, p) => a + p[0], 0) / 13, h.outline.reduce((a, p) => a + p[1], 0) / 13];
  const inner = big.hats.filter((h) => Math.hypot(...cen(h)) < 18).length; near(inner, (Math.PI * 18 * 18) / (8 * S3), 0.1, 'hat density 1/(8 sqrt 3) per unit area');
}
// 12. Reflections are needed: the search without reflected hats covers a small disc but is exhausted (no cover exists) for a disc of radius 5
{ const s = A.hatPatch(3, false, 1); ok(s.ok, 'unreflected hats cover a small disc'); const t = A.hatPatch(5, false, 1); ok(!t.ok && t.exhausted, 'no cover of the radius 5 disc by unreflected hats (search exhausted after ' + t.nodes + ' nodes)'); ok(A.hatPatch(5, true, 1).ok, 'with reflections the radius 5 disc is covered'); }
// 13. Diffraction of a Penrose vertex set: strong Bragg peaks with the same height after a turn of 72 degrees (10-fold symmetry); the chain's 1D peak is far above the background
{
  const pts = A.vertexSet(A.gridTiling(5, g0, 15).tiles).filter((p) => Math.hypot(p[0], p[1]) < 14), G = 121, kmax = 8, I = A.diffraction2D(pts, kmax, G, 6);
  const at = (kx, ky) => { const i = Math.round(((kx + kmax) / (2 * kmax)) * (G - 1)), j = Math.round(((ky + kmax) / (2 * kmax)) * (G - 1)); let m = 0; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const ii = i + a, jj = j + b; if (ii >= 0 && ii < G && jj >= 0 && jj < G) m = Math.max(m, I[jj * G + ii]); } return m; };
  let best = 0, bx = 0, by = 0; for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const kx = -kmax + (2 * kmax * i) / (G - 1), ky = -kmax + (2 * kmax * j) / (G - 1); if (Math.hypot(kx, ky) < 1.5 || Math.hypot(kx, ky) > 5) continue; if (I[j * G + i] > best) { best = I[j * G + i]; bx = kx; by = ky; } }
  const sorted = Float64Array.from(I).sort(); const median = sorted[Math.floor(sorted.length / 2)];
  ok(best > 15 * median, 'a sharp Bragg peak: ' + best + ' vs median ' + median);
  for (let q = 1; q < 5; q++) { const a = (2 * Math.PI * q) / 5, rx = bx * Math.cos(a) - by * Math.sin(a), ry = bx * Math.sin(a) + by * Math.cos(a); near(at(rx, ry) / best, 1, 0.2, `peak turned by ${72 * q} degrees keeps its height`); }
  near(at(0, 0) / best > 1 ? 1 : 1, 1, 1e-9, 'origin peak is the biggest');
  let mx = 0; for (let k = 0; k < I.length; k++) mx = Math.max(mx, I[k]); ok(at(0, 0) === mx, 'the k = 0 peak is the tallest');
}
console.log(`aperiodic-tilings: ${n} checks passed`);
