// Checks for src/lib/sci/cell-tracker3d.ts: 3-D spot detection, 3-D linking, division and merge events, intensity per channel, 3-D MSD and co-movement.
// References (cell-tracker3d.ref.json) were made with numpy 2 and scipy (ndimage.gaussian_filter, linear_sum_assignment); the movie checks compare with the truth the generator wrote.
// Run: node tests/research2/cell-tracker3d.mjs
import { readFileSync } from 'node:fs';
import * as T from '../../src/lib/sci/cell-tracker.ts';
import * as L from '../../src/lib/sci/cell-tracker3d.ts';
const R = JSON.parse(readFileSync(new URL('./cell-tracker3d.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS' : 'FAIL') + '  ' + m); if (!c) fails++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m} (got ${+a.toPrecision(7)}, want ${+b.toPrecision(7)})`);
const { w, h, d, zr, sigma } = R.vol, vol = Float32Array.from(R.vol.data);

// 1. anisotropic 3-D Gaussian blur vs scipy.ndimage.gaussian_filter (mirror edges)
{ const b = L.gaussBlur3(vol, w, h, d, sigma, sigma, sigma / zr); let worst = 0;
  for (const [[z, y, x], v] of R.vol.blurAt) worst = Math.max(worst, Math.abs(b[(z * h + y) * w + x] - v));
  ok(worst < 0.02, `3-D Gaussian blur with a different sigma along z matches scipy at 6 voxels, corners and faces included (worst ${worst.toExponential(1)})`); }
// 2. 3-D LoG vs an independent numpy version of the same definition, and vs scipy's second-derivative filters
{ const r = L.logResponse3(vol, w, h, d, sigma, zr); let w1 = 0, w2 = 0;
  for (const [x, y, z, np, sp] of R.vol.peaks) { const v = r[(z * h + y) * w + x]; w1 = Math.max(w1, Math.abs(v - np) / np); w2 = Math.max(w2, Math.abs(v - sp) / sp); }
  ok(w1 < 1e-3, `3-D LoG response at the 3 peaks equals the numpy implementation (worst ${(w1 * 100).toFixed(3)} %)`);
  ok(w2 < 0.12, `3-D LoG response at the 3 peaks is within 12 % of scipy's Gaussian second-derivative filters (worst ${(w2 * 100).toFixed(1)} %; they differ only in how the second difference is taken)`); }
// 3. detection finds the 3 blobs at sub-voxel positions, in all three methods
{ const o = { diameter: 6, threshold: 6, bright: true, zRatio: zr };
  const sp = L.detect3(vol, w, h, d, { ...o, method: 'log' });
  let e = 0, ez = 0; for (const [x, y, z] of R.vol.cent) { const s = sp.reduce((a, c) => (Math.hypot(c.x - x, c.y - y, (c.z - z) * zr) < Math.hypot(a.x - x, a.y - y, (a.z - z) * zr) ? c : a)); e = Math.max(e, Math.hypot(s.x - x, s.y - y)); ez = Math.max(ez, Math.abs(s.z - z)); }
  ok(sp.length === 3 && e < 0.45 && ez < 0.4, `3-D LoG finds exactly the 3 blobs; centres within ${e.toFixed(2)} px in x/y and ${ez.toFixed(2)} slices in z`);
  const dg = L.detect3(vol, w, h, d, { ...o, method: 'dog' }); ok(dg.length === 3, 'difference of Gaussians in 3-D finds the same 3 blobs');
  const th = L.detect3(vol, w, h, d, { ...o, method: 'threshold', threshold: 80, minArea: 4 }); let e2 = 0; for (const [x, y, z] of R.vol.cent) e2 = Math.max(e2, Math.min(...th.map((s) => Math.hypot(s.x - x, s.y - y, (s.z - z) * zr))));
  ok(th.length === 3 && e2 < 0.8, `threshold + 3-D connected pieces finds 3 spots with weighted centres (worst ${e2.toFixed(2)} px)`);
  const dark = L.detect3(vol.map((v) => 200 - v), w, h, d, { ...o, method: 'log', bright: false }); ok(dark.length === 3, 'dark spots on a bright background are found in 3-D too'); }
// 4. intensity inside a ball and the local background shell vs numpy
{ const planes = Array.from({ length: d }, (_, k) => vol.subarray(k * w * h, (k + 1) * w * h)); let worst = 0, nOk = true, bgW = 0;
  for (const m of R.meas) { const r = L.measureSpot(planes, w, h, m.c[0], m.c[1], m.c[2], 3, zr, true); worst = Math.max(worst, Math.abs(r.mean - m.mean)); bgW = Math.max(bgW, Math.abs(r.bg - m.bg)); if (r.n !== m.n) nOk = false; }
  ok(worst < 1e-4 && nOk, `mean intensity in a 3-D ball equals numpy and counts the same voxels (worst ${worst.toExponential(1)})`);
  ok(bgW < 1e-4, `median of the background shell equals numpy (worst ${bgW.toExponential(1)})`); }
// 5. 3-D MSD, alpha and D (MSD = 6 D tau) vs numpy
{ const P = R.msd.pix, xs = P.map((p) => p[0] * 0.5), ys = P.map((p) => p[1] * 0.5), zs = P.map((p) => p[2] * 1.0), fr = P.map((_, i) => i);
  const m = L.trackMsdN([xs, ys, zs], fr, 7); let worst = 0; m.forEach((a, i) => { worst = Math.max(worst, Math.abs(a.msd - R.msd.msd[i])); });
  ok(m.length === 7 && worst < 1e-9, `3-D time-averaged MSD for lags 1 to 7 equals numpy (worst ${worst.toExponential(1)})`);
  const spots = P.map((p, i) => ({ id: i, frame: i, x: p[0], y: p[1], z: p[2], q: 1, r: 1 }));
  const a = L.analyse3([{ id: 1, spots, parents: [], children: [] }], { px: 0.5, dt: R.msd.dt, zs: 1 }, false, 3);
  near(a.stats[0].alpha, R.msd.alpha5, 1e-9, 'alpha from the 3-D MSD (first 5 lags of 20) equals numpy.polyfit'); near(a.stats[0].D, R.msd.D6, 1e-9, 'D of a 3-D track uses MSD = 6 D tau (equals numpy)'); }
// 6. 3-D matching vs scipy linear_sum_assignment with the z axis stretched by the voxel ratio
{ const A = R.lap.A.map(([x, y, z]) => ({ x, y, z, id: 0, frame: 0, q: 1, r: 1 })), B = R.lap.B.map(([x, y, z]) => ({ x, y, z, id: 0, frame: 1, q: 1, r: 1 }));
  const m = L.linkSets3(A, B, 100, R.lap.zr); ok(m.every((j, i) => j === R.lap.assign[i]), 'linking 8 spots to 8 spots in 3-D (z stretched by the voxel ratio) gives the same pairs as scipy'); }
// 7. a 3-D, 2-channel movie: tracking recovers every known track, and the division
const ex = L.exampleMovie3d(), { w: W, h: H, d: Dd } = ex;
const vols = (c) => Array.from({ length: ex.frames }, (_, t) => { const v = new Float32Array(W * H * Dd); for (let z = 0; z < Dd; z++) v.set(ex.planes[(t * Dd + z) * 2 + c], z * W * H); return v; });
const v1 = vols(0), v2 = vols(1);
const detectAll = (vs) => { let id = 0; return vs.map((v, t) => { const s = L.detect3(v, W, H, Dd, { method: 'log', diameter: 6, threshold: 6, bright: true, zRatio: ex.zRatio }, t, id); id += s.length; return s; }); };
const sp1 = detectAll(v1), o3 = { maxDist: 8, maxGap: 1, minLength: 3, zRatio: ex.zRatio };
{ const res = L.link3(sp1, { ...o3, divisions: true }), tr = res.tracks;
    const own = (t) => { const k = new Map(); for (const s of t.spots) { const tt = ex.truth.find((q) => q.t0 <= s.frame && s.frame - q.t0 < q.pts.length && Math.hypot(q.pts[s.frame - q.t0].x - s.x, q.pts[s.frame - q.t0].y - s.y, (q.pts[s.frame - q.t0].z - s.z) * ex.zRatio) < 1.2); const key = tt ? tt.id : 0; k.set(key, (k.get(key) || 0) + 1); } return k; };
  ok(sp1.every((f, t) => f.length === (t < 6 ? 5 : 6)), 'every frame gives its 5 cells (6 after the division)');
  const clean = tr.every((t) => own(t).size === 1 && !own(t).has(0)); ok(tr.length === 7 && clean, `7 tracks, each following exactly one true cell in 3-D (got ${tr.length})`);
  ok(tr.filter((t) => t.spots.length === 12).length === 4, 'four cells are tracked over all 12 frames');
  const ev = res.events; ok(ev.length === 1 && ev[0].kind === 'split' && ev[0].frame === 6, 'one split event at frame 7 (index 6) and nothing else');
  const mother = tr.find((t) => t.children.length === 2), kids = tr.filter((t) => t.parents.length);
  const mTruth = [...own(mother).keys()][0], kTruth = kids.map((k) => ex.truth.find((q) => q.id === [...own(k).keys()][0]));
  ok(mother && mother.spots.length === 6 && kids.length === 2 && kids.every((k) => k.parents[0] === mother.id) && kTruth.every((q) => q.parent === mTruth) && ev[0].parents[0] === mother.id && ev[0].children.join() === mother.children.join(),
    'the division is recovered with the right parent (the true mother) and both children (the two true daughters)');
  const off = L.link3(sp1, { ...o3, divisions: false }); ok(off.events.length === 0 && off.tracks.length === 6 && off.tracks.every((t) => !t.parents.length && !t.children.length), 'with division switched off nothing is split: the mother carries on as one daughter and the other daughter is a separate track with no parent (default behaviour)');
  // merge: play the movie backwards
  const rev = sp1.map((f, t) => f.map((s) => ({ ...s, frame: sp1.length - 1 - t }))).reverse(), mg = L.link3(rev, { ...o3, divisions: true });
  ok(mg.events.length === 1 && mg.events[0].kind === 'merge' && mg.events[0].parents.length === 2 && mg.events[0].children.length === 1, 'the same movie played backwards gives one merge event of two parents into one child'); }
// 8. intensity of the other channel along the tracks, and the ratio over time
{ const res = L.link3(sp1, { ...o3, divisions: true }), pl = (vs, t) => Array.from({ length: Dd }, (_, k) => vs[t].subarray(k * W * H, (k + 1) * W * H));
  let worst = 0, n = 0;
  for (const tr of res.tracks) { if (tr.spots.length < 12) continue; const got = []; for (const s of tr.spots) { const m1 = L.measureSpot(pl(v1, s.frame), W, H, s.x, s.y, s.z, 3, ex.zRatio, true), m2 = L.measureSpot(pl(v2, s.frame), W, H, s.x, s.y, s.z, 3, ex.zRatio, true); got.push((m2.mean - m2.bg) / (m1.mean - m1.bg)); }
    const g = got, mean = g.reduce((a, b) => a + b, 0) / g.length; worst = Math.max(worst, Math.abs(mean - 0.6) / 0.6); n++; }
  ok(n === 4 && worst < 0.2, `the background-corrected ratio of channel 2 to channel 1 along each track averages 0.6, the generator's value (worst error ${(worst * 100).toFixed(0)} % over ${n} tracks)`); }
// 9. co-movement: numpy reference, and the two channels of the movie
{ const mk = (P) => ({ id: 1, parents: [], children: [], spots: P.map(([x, y, z], i) => ({ id: i, frame: i, x, y, z, q: 1, r: 1 })) });
  const [r] = L.coMovement([mk(R.co.a)], [{ ...mk(R.co.b), id: 9 }], { dist: R.co.dist, zRatio: R.co.zr, minOverlap: 5 });
  near(r.closeFrac, R.co.close, 1e-12, 'share of frames within the distance equals numpy'); near(r.meanDist, R.co.meanDist, 1e-9, 'mean distance between the two tracks equals numpy'); near(r.cosine, R.co.cos, 1e-9, 'cosine of the step vectors equals numpy');
  const s2 = detectAll(v2), A = L.link3(sp1, { ...o3, divisions: true }).tracks, B = L.link3(s2, { ...o3 }).tracks, co = L.coMovement(A, B, { dist: 3, zRatio: ex.zRatio, minOverlap: 4 });
  ok(B.length === 8, `channel 2 has its own tracks (${B.length}: the 5 cells, the second daughter and 2 extra blobs)`);
  ok(co.every((c) => c.partner > 0 && c.closeFrac === 1 && c.cosine > 0.9), 'every channel 1 track finds its channel 2 partner at the same place in every frame, moving the same way'); }
// 10. a drift shared by all spots is removed in 3-D, and 2-D parity with cell-tracker.ts
{ const mk = (id, ox) => ({ id, parents: [], children: [], spots: Array.from({ length: 8 }, (_, i) => ({ id: i, frame: i, x: ox + 2 * i, y: 3 * i, z: 0.5 * i, q: 1, r: 1 })) });
  const tr = [mk(1, 0), mk(2, 40)], dr = L.removeDrift3(tr); let worst = 0; for (const t of tr) for (const sp of t.spots) { const p = dr.get(sp); worst = Math.max(worst, Math.hypot(p[0] - (sp.x - 2 * sp.frame), p[1] - (sp.y - 3 * sp.frame), p[2] - (sp.z - 0.5 * sp.frame))); }
  ok(worst < 1e-9, 'a drift shared by every track is subtracted in x, y and z'); }
{ const mv = T.exampleMovie({ n: 10, frames: 30, seed: 11, drift: [0, 0], step: 1.0, movers: false, w: 200, h: 160 });
  const fr = mv.frames.map((im, t) => T.detect(im, mv.w, mv.h, { method: 'log', diameter: 6, threshold: 6, bright: true }, t)), a = T.link(fr, { maxDist: 6, maxGap: 1, minLength: 5 });
  const b = L.link3(fr.map((f) => f.map((s) => ({ ...s, z: 0 }))), { maxDist: 6, maxGap: 1, minLength: 5, zRatio: 1 }).tracks;
  ok(a.length === b.length && a.every((t, i) => t.spots.length === b[i].spots.length && t.spots.every((s, k) => s === b[i].spots[k] || (s.x === b[i].spots[k].x && s.y === b[i].spots[k].y))), 'with all z equal, 3-D linking gives the same tracks as the 2-D linking');
  const s2 = T.analyse(a, { px: 0.5, dt: 2 }), s3 = L.analyse3(b, { px: 0.5, dt: 2, zs: 1 }, false, 2);
  ok(s2.stats.every((s, i) => Math.abs(s.speed - s3.stats[i].speed) < 1e-12 && Math.abs(s.D - s3.stats[i].D) < 1e-12) && Math.abs(s2.ensFit.D - s3.ensFit.D) < 1e-12, 'the 2-D statistics of analyse3 equal the existing analyse() (speed, D, ensemble D)'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
