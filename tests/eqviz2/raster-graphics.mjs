// Checks for src/lib/sci/raster-graphics.ts (node tests/eqviz2/raster-graphics.mjs)
import assert from 'node:assert/strict';
import * as R from '../../src/lib/sci/raster-graphics.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
// 1. Bresenham: the textbook line (0,0)-(10,4), with decision variables 2dy - dx = -2, then +-2dy or 2(dy - dx)
{ const b = R.bresenham(0, 0, 10, 4); ok(b.map((p) => `${p.x},${p.y}`).join(' ') === '0,0 1,0 2,1 3,1 4,2 5,2 6,2 7,3 8,3 9,4 10,4', 'Bresenham pixels for (0,0)-(10,4)'); ok(b.map((p) => p.d).join() === '-2,6,-6,2,-10,-2,6,-6,2,-10,-2', 'decision variables'); }
// 2. every octant: one pixel per column (or row), within half a pixel of the ideal line, includes both ends, and the reverse line differs only on exact ties
{ let bad = 0; for (let x1 = -9; x1 <= 9; x1 += 3) for (let y1 = -9; y1 <= 9; y1 += 2) { const b = R.bresenham(0, 0, x1, y1), steep = Math.abs(y1) > Math.abs(x1), len = Math.max(Math.abs(x1), Math.abs(y1)) + 1;
    if (b.length !== len || b[0].x !== 0 || b[0].y !== 0 || b[len - 1].x !== x1 || b[len - 1].y !== y1) bad++;
    for (const p of b) { const e = steep ? Math.abs(p.x - (x1 * p.y) / y1) : Math.abs(p.y - (y1 * p.x) / x1); if (e > 0.5 + 1e-9) bad++; }
    const r = R.bresenham(x1, y1, 0, 0); if (R.lineDifference(b, r) > len / 2) bad++; }
  ok(bad === 0, `Bresenham in all octants (${bad} problems)`); }
// 3. DDA covers the same length; it can differ from Bresenham only on ties
{ const a = R.ddaLine(0, 0, 10, 4), b = R.bresenham(0, 0, 10, 4); ok(a.length === 11 && R.lineDifference(a, b) <= 2, `DDA and Bresenham agree except on ties (${R.lineDifference(a, b)} differ)`);
  ok(R.lineDifference(R.ddaLine(0, 0, 7, 0), R.bresenham(0, 0, 7, 0)) === 0 && R.ddaLine(3, 3, 3, 3).length === 1, 'horizontal line and a single point'); }
// 4. Wu: intensities of a column sum to 1; a horizontal line is not blurred
{ const w = R.wuLine(0, 0, 10, 4), by = {}; for (const p of w) by[p.x] = (by[p.x] || 0) + p.a; ok(Object.values(by).every((v) => Math.abs(v - 1) < 1e-9), 'each column of the Wu line adds up to 1'); ok(R.wuLine(0, 2, 6, 2).every((p) => p.a === 1 && p.y === 2), 'horizontal Wu line is crisp'); const s = R.wuLine(0, 0, 3, 9), bx = {}; for (const p of s) bx[p.y] = (bx[p.y] || 0) + p.a; ok(Object.values(bx).every((v) => Math.abs(v - 1) < 1e-9), 'steep Wu line adds up to 1 per row'); }
// 5. midpoint circle: radius 5 gives the known 28 pixels; every pixel within 0.5 of the true radius; d starts at 1 - r
{ ok(R.midpointCircle(0, 0, 5).length === 28, 'circle r = 5 has 28 pixels'); ok(R.midpointCircleSteps(5)[0].d === -4, 'initial decision variable 1 - r'); let worst = 0; for (const r of [3, 7, 12, 20]) for (const [x, y] of R.midpointCircle(0, 0, r)) worst = Math.max(worst, Math.abs(Math.hypot(x, y) - r)); ok(worst < 0.6, `pixels stay within 0.6 of the circle (${worst.toFixed(3)})`);
  ok(R.midpointCircleSteps(5).map((s) => `${s.x},${s.y}`).join(' ') === '0,5 1,5 2,5 3,4', 'first octant of r = 5'); }
// 6. midpoint ellipse: symmetric, within a pixel of the curve; reduces to the circle when rx = ry
{ const e = R.midpointEllipse(0, 0, 8, 4); let worst = 0; for (const [x, y] of e) worst = Math.max(worst, Math.abs(Math.sqrt((x / 8) ** 2 + (y / 4) ** 2) - 1) * 4); ok(worst < 0.8, `ellipse pixels near the curve (${worst.toFixed(2)})`); ok(e.length > 20 && e.some(([x, y]) => x === 8 && y === 0) && e.some(([x, y]) => x === 0 && y === 4), 'ellipse reaches its axes');
  ok(R.midpointEllipse(0, 0, 6, 6).length === R.midpointCircle(0, 0, 6).length, 'equal radii give about the circle count'); }
// 7. fill rules: a pentagram has winding 2 at its centre; even-odd leaves it empty, nonzero fills it
{ const st = R.regularStar(10, 10, 9), cx = 10, cy = 10; ok(Math.abs(R.winding(st, cx, cy)) === 2, 'winding number 2 at the centre'); const eo = R.scanlineFill([st], 20, 20, 'evenodd'), nz = R.scanlineFill([st], 20, 20, 'nonzero');
  ok(eo[10 * 20 + 10] === 0 && nz[10 * 20 + 10] === 1, 'even-odd leaves the centre empty, nonzero fills it'); const ce = eo.reduce((a, b) => a + b, 0), cn = nz.reduce((a, b) => a + b, 0); ok(cn > ce, `nonzero fills more (${cn} against ${ce})`);
  const sq = [[2, 2], [12, 2], [12, 12], [2, 12]]; ok(R.scanlineFill([sq], 16, 16, 'evenodd').reduce((a, b) => a + b, 0) === 100, 'a 10 by 10 square fills 100 pixels');
  const inner = [[5, 5], [9, 5], [9, 9], [5, 9]]; ok(R.scanlineFill([sq, inner], 16, 16, 'evenodd').reduce((a, b) => a + b, 0) === 84 && R.scanlineFill([sq, inner], 16, 16, 'nonzero').reduce((a, b) => a + b, 0) === 100, 'same-direction inner square: a hole in even-odd, filled in nonzero');
  ok(R.scanlineFill([sq, [...inner].reverse()], 16, 16, 'nonzero').reduce((a, b) => a + b, 0) === 84, 'opposite direction inner square: a hole in nonzero too');
  const tri = [[1, 1], [13.2, 1], [1, 13.2]]; let agree = 0; const t = R.scanlineFill([tri], 16, 16, 'evenodd'); for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) if ((R.winding(tri, i + 0.5, j + 0.5) !== 0 ? 1 : 0) === t[j * 16 + i]) agree++; ok(agree === 256, 'scanline agrees with the winding number test at every pixel centre'); }
// 8. flood fill: an 8-connected fill leaks through a diagonal wall that stops a 4-connected fill
{ const W = 8, H = 8, walls = new Uint8Array(W * H); for (let i = 0; i < 8; i++) walls[i * W + i] = 1; const f4 = R.floodFill(walls, W, H, 6, 1, 4), f8 = R.floodFill(walls, W, H, 6, 1, 8);
  ok(f4.length === 28 && !f4.includes(1 * W + 0 + 0 * 0 + 0) , `4-connected stays on one side (${f4.length} cells)`); ok(f4.every((c) => (c % W) > Math.floor(c / W)), '4-connected: every cell is right of the diagonal'); ok(f8.length === 56, `8-connected leaks through the diagonal wall (${f8.length} cells)`);
  ok(R.floodFill(walls, W, H, 0, 0, 4).length === 0, 'seed on a wall fills nothing'); }
// 9. supersampling: more samples, less error against a 32 by 32 reference
{ const disc = (x, y) => (x - 8) ** 2 + (y - 8) ** 2 < 6.3 ** 2, ref = R.coverage(disc, 16, 16, 32), e1 = R.meanAbsError(R.coverage(disc, 16, 16, 1), ref), e2 = R.meanAbsError(R.coverage(disc, 16, 16, 2), ref), e4 = R.meanAbsError(R.coverage(disc, 16, 16, 4), ref);
  ok(e1 > e2 && e2 > e4 && e4 > 0, `error falls with samples (${e1.toFixed(4)}, ${e2.toFixed(4)}, ${e4.toFixed(4)})`); near(ref.reduce((a, b) => a + b, 0), Math.PI * 6.3 ** 2, 0.4, 'coverage adds up to the disc area'); ok(R.countJaggedEdgePixels(R.coverage(disc, 16, 16, 1)) === 0 && R.countJaggedEdgePixels(R.coverage(disc, 16, 16, 4)) > 20, 'one sample per pixel has no in-between greys'); }
// 10. triangles: edge functions, barycentrics, top-left rule
{ near(R.edgeFn(0, 0, 4, 0, 0, 3), 12, 0, 'edge function is twice the signed area'); ok(R.isTopLeft(0, 0, 4, 0) && !R.isTopLeft(4, 0, 0, 0) && R.isTopLeft(0, 4, 0, 0) && !R.isTopLeft(0, 0, 0, 4), 'top and left edges');
  const T = [[1, 1], [9, 1], [1, 9]], px = R.rasterTriangle(T, 12, 12, 'topleft'); ok(px.every((p) => Math.abs(p.l[0] + p.l[1] + p.l[2] - 1) < 1e-12), 'barycentric weights add up to 1'); const c = px.find((p) => p.i === 1 && p.j === 1); near(c.l[0], (8 - 1 - 1) / 8 + 0 * 0, 0.26, 'weight at pixel (1, 1)');
  // two triangles sharing a diagonal: top-left draws every pixel exactly once, inclusive twice on the diagonal, strict leaves gaps
  const A = [[0, 0], [8, 0], [8, 8]], B = [[0, 0], [8, 8], [0, 8]]; const once = R.drawCounts([A, B], 8, 8, 'topleft'), incl = R.drawCounts([A, B], 8, 8, 'inclusive'), strict = R.drawCounts([A, B], 8, 8, 'strict');
  ok(once.every((v) => v === 1), 'top-left rule: a square made of two triangles covers each pixel once'); ok(incl.filter((v) => v === 2).length === 8, 'inclusive rule draws the 8 diagonal pixels twice'); ok(strict.filter((v) => v === 0).length === 8, 'strict rule leaves the 8 diagonal pixels empty');
  ok(R.rasterTriangle([[0.1, 0.6], [8.9, 0.9], [0.1, 0.9]], 10, 10, 'topleft').length === 0, 'a thin sliver can miss every pixel centre'); ok(R.rasterTriangle([[1, 1], [2, 2], [3, 3]], 5, 5).length === 0, 'a flat triangle draws nothing'); }
console.log(`raster-graphics: ${n} checks passed`);
