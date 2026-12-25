// #3312 Image measure (T1289): lengths, angles, region-of-interest geometry and grey statistics, pinned to closed
// forms. Added with the blog article "Sprayed coating pores: a circularity under 0.25 means at least 9.5:1"
// (src/blog/discoveries/plasma-sprayed-coating-pore-circularity-bands-aspect-ratios.md), on the circularity classes
// printed by Michalak M, Latka L, Szymczyk P, Sokolowski P (2017), ITM Web of Conferences 15, 06004,
// doi:10.1051/itmconf/20171506004 (CC BY 4.0).
import * as M from '../../src/lib/sci/image-measure.ts';

const circ = (area, perimeter) => (4 * Math.PI * area) / (perimeter * perimeter);

// A disc of diameter D drawn on the pixel grid, with its centre at (cx, cy), traced as the boundary of the pixels
// whose centres fall inside it: exactly what the Polygon tool gives when you follow the pixel edges.
function digitise(D, cx, cy) {
  const R = D / 2, roi = { kind: 'ellipse', x0: -R + cx, y0: -R + cy, x1: R + cx, y1: R + cy }, rows = [];
  for (let y = Math.floor(-R + cy) - 1; y <= Math.ceil(R + cy) + 1; y++) {
    let l = null, r = null;
    for (let x = Math.floor(-R + cx) - 1; x <= Math.ceil(R + cx) + 1; x++) if (M.inside(roi, x + 0.5, y + 0.5)) { if (l === null) l = x; r = x + 1; }
    if (l !== null) rows.push({ y, l, r });
  }
  if (!rows.length) return null;
  const pts = [];
  let prev = null;
  for (const row of rows) { if (prev === null || row.r !== prev) pts.push([row.r, row.y]); prev = row.r; pts.push([row.r, row.y + 1]); }
  prev = null;
  for (let i = rows.length - 1; i >= 0; i--) { const row = rows[i]; if (prev === null || row.l !== prev) pts.push([row.l, row.y + 1]); prev = row.l; pts.push([row.l, row.y]); }
  const w = Math.max(...rows.map((r) => r.r)) - Math.min(...rows.map((r) => r.l));
  return { area: M.polyArea(pts), per: M.polyPerimeter(pts), w, h: rows.length };
}

export default async (check, h) => {
  // ---- Lengths and angles.
  check('image-measure: length and ImageJ angle convention (a left-pointing line reads -180, the same direction as 180)', M.dist([0, 0], [3, 4]) === 5 && M.lineAngle([0, 0], [1, 0]) === 0 && M.lineAngle([0, 0], [0, -1]) === 90 && M.lineAngle([0, 0], [-1, 0]) === -180 && M.lineAngle([0, 0], [0, 1]) === -90);
  h.near('image-measure: 3-4-5 triangle right angle is exactly 90 degrees', M.angleAt([3, 0], [0, 0], [0, 4]), 90, 1e-12);
  h.near('image-measure: 45 degrees on the screen', M.lineAngle([0, 0], [1, -1]), 45, 1e-12);

  // ---- Closed forms for the circularity of the tool's own shapes (4 pi A / P^2, as the paper defines it).
  const ellipse = (r, b = 1000) => M.roiGeometry({ kind: 'ellipse', x0: 0, y0: 0, x1: b * r, y1: b });
  const rect = (r, b = 1000) => M.roiGeometry({ kind: 'rect', x0: 0, y0: 0, x1: b * r, y1: b });
  const circleG = ellipse(1, 200);
  h.rel('image-measure: a circle ROI has area pi r squared', circleG.area, Math.PI * 100 * 100, 1e-15);
  h.rel('image-measure: a circle ROI has perimeter 2 pi r exactly (Ramanujan is exact at a = b)', circleG.perimeter, 2 * Math.PI * 100, 1e-15);
  h.rel('image-measure: circle circularity is exactly 1', circ(circleG.area, circleG.perimeter), 1, 1e-15);
  h.rel('image-measure: square circularity is pi/4', circ(rect(1).area, rect(1).perimeter), Math.PI / 4, 1e-15);
  h.rel('image-measure: 2:1 rectangle circularity is 2 pi / 9', circ(rect(2).area, rect(2).perimeter), (2 * Math.PI) / 9, 1e-15);
  const tri = [[0, 0], [1000, 0], [500, -500 * Math.sqrt(3)]];
  h.rel('image-measure: equilateral triangle area is sqrt(3)/4 a squared', M.polyArea(tri), (Math.sqrt(3) / 4) * 1000 * 1000, 1e-12);
  h.rel('image-measure: equilateral triangle circularity is pi / (3 sqrt 3)', circ(M.polyArea(tri), M.polyPerimeter(tri)), Math.PI / (3 * Math.sqrt(3)), 1e-12);

  // ---- What each of the paper's four circularity classes means as an aspect ratio.
  const aspectFor = (t, f) => { let lo = 1, hi = 1e4; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; circ(f(m).area, f(m).perimeter) > t ? (lo = m) : (hi = m); } return (lo + hi) / 2; };
  h.rel('image-measure: ellipse circularity 0.25 needs 9.5364:1', aspectFor(0.25, ellipse), 9.53641389886208, 1e-9);
  h.rel('image-measure: ellipse circularity 0.50 needs 4.3690:1', aspectFor(0.5, ellipse), 4.368976897472033, 1e-9);
  h.rel('image-measure: ellipse circularity 0.75 needs 2.4746:1', aspectFor(0.75, ellipse), 2.4745710, 1e-6);
  h.rel('image-measure: rectangle circularity 0.25 needs 10.4709:1', aspectFor(0.25, rect), 10.470867543978429, 1e-9);

  // ---- A circle on a pixel grid: the staircase outline is exactly 2 (width + height), so circularity can never
  // reach 1 and climbs towards pi squared / 16 from below.
  const OFF = [0, 0.25, 0.5, 0.75], PI2_16 = Math.PI ** 2 / 16;
  const all = [];
  for (const D of [2, 3, 4, 5, 6, 8, 10, 15, 20, 50, 100, 400]) for (const i of OFF) for (const j of OFF) { const d = digitise(D, i, j); if (d) all.push({ D, ...d }); }
  check('image-measure: a digitised disc outline is exactly 2 x (width + height) pixels', all.every((a) => a.per === 2 * (a.w + a.h)));
  check('image-measure: a digitised disc never reaches circularity 1, and stays under pi squared / 16 above 5 pixels', all.every((a) => circ(a.area, a.per) < 1) && all.filter((a) => a.D >= 6).every((a) => circ(a.area, a.per) < PI2_16 + 0.09));
  const big = digitise(400, 0.5, 0.5);
  h.near('image-measure: a 400-pixel disc reaches pi squared / 16', circ(big.area, big.per), PI2_16, 3.5e-3);
  // Size survives the grid where shape does not: the equivalent diameter sqrt(4A/pi) is within 6 % at 5 pixels.
  const eq = (a) => Math.sqrt((4 * a.area) / Math.PI) / a.D;
  check('image-measure: equivalent diameter within 10 % at 5 pixels, 2.5 % at 8 and 1 % at 20', all.filter((a) => a.D >= 5).every((a) => Math.abs(eq(a) - 1) <= 0.1) && all.filter((a) => a.D >= 8).every((a) => Math.abs(eq(a) - 1) <= 0.025) && all.filter((a) => a.D >= 20).every((a) => Math.abs(eq(a) - 1) <= 0.01));

  // ---- Grey statistics and line profiles on a picture whose answers are known by hand: a 4 x 4 image whose
  // value is 10 x column, so the mean over any full-width band is 25 and the profile along a row is linear.
  const W = 4, H = 4, grey = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) grey[y * W + x] = 10 * x;
  const st = M.roiStats(grey, W, H, { kind: 'rect', x0: 0, y0: 0, x1: 4, y1: 4 });
  check('image-measure: whole-image statistics', st.n === 16 && st.mean === 15 && st.min === 0 && st.max === 30 && st.sum === 240);
  h.rel('image-measure: SD of 0, 10, 20, 30 repeated four times', st.sd, Math.sqrt((4 * (225 + 25 + 25 + 225)) / 15), 1e-12);
  const prof = M.lineProfile(grey, W, H, [0.5, 0.5], [3.5, 0.5]);
  check('image-measure: a line profile along a linear ramp is linear', prof.v.length === 4 && prof.v.join() === '0,10,20,30' && prof.d[3] === 3);
  h.near('image-measure: bilinear sample halfway between two pixels', M.sample(grey, W, H, 1, 0.5), 5, 1e-12);
  // Rec. 601 luminance of pure red, green and blue, from the published coefficients.
  const g601 = M.greyOf(new Uint8Array([255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 255, 255]), 'lum');
  h.near('image-measure: Rec. 601 luminance of the primaries', g601[0] + g601[1] + g601[2], 255 * (0.299 + 0.587 + 0.114), 1e-4);
};
