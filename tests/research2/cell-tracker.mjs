// Checks for src/lib/sci/cell-tracker.ts against scipy 1.18 / numpy (reference numbers in cell-tracker.ref.json, made by
// scipy.optimize.linear_sum_assignment, scipy.ndimage.gaussian_filter / gaussian_laplace and numpy MSD and polyfit).
// Run: node tests/research2/cell-tracker.mjs
import { readFileSync } from 'node:fs';
import * as T from '../../src/lib/sci/cell-tracker.ts';
const R = JSON.parse(readFileSync(new URL('./cell-tracker.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS' : 'FAIL') + '  ' + m); if (!c) fails++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m} (got ${+a.toPrecision(7)}, want ${+b.toPrecision(7)})`);

// 1. Hungarian vs scipy linear_sum_assignment
for (const m of R.lap) near(T.hungarian(m.C).total, m.total, 1e-9, `assignment cost of a ${m.C.length} x ${m.C.length} matrix equals scipy's`);
// 2. Gaussian blur vs scipy.ndimage.gaussian_filter (truncate 3, reflect)
{ const { w, h } = R.log, img = Float32Array.from(R.log.img), b = T.gaussBlur(img, w, h, R.blur.sigma); let worst = 0;
  R.blur.at.forEach(([y, x], i) => { worst = Math.max(worst, Math.abs(b[y * w + x] - R.blur.sample[i])); });
  ok(worst < 0.02, `Gaussian blur matches scipy at 5 pixels, edges and corners included (worst ${worst.toExponential(1)})`); }
// 3. LoG peaks vs scipy gaussian_laplace, and sub-pixel positions vs the truth
{ const { w, h, sigma } = R.log, img = Float32Array.from(R.log.img), resp = T.logResponse(img, w, h, sigma);
  let worst = 0; for (const [x, y, v] of R.log.peaks) worst = Math.max(worst, Math.abs(resp[y * w + x] - v) / v);
  ok(R.log.peaks.length === 3 && worst < 0.06, `LoG response at the 3 scipy peaks agrees within 6 % (worst ${(worst * 100).toFixed(1)} %)`);
  const sp = T.detect(img, w, h, { method: 'log', diameter: 2 * sigma * Math.SQRT2, threshold: 5, bright: true });
  ok(sp.length === 3, 'LoG finds exactly the 3 blobs');
  let e = 0; for (const [x, y] of R.log.pts) e = Math.max(e, Math.min(...sp.map((s) => Math.hypot(s.x - x, s.y - y))));
  ok(e < 0.2, `sub-pixel positions are within 0.2 px of the true centres (worst ${e.toFixed(3)} px)`);
  const dark = T.detect(img.map((v) => 200 - v), w, h, { method: 'dog', diameter: 2 * sigma * Math.SQRT2, threshold: 5, bright: false });
  ok(dark.length === 3, 'dark spots on a bright background are found with the bright/dark switch (DoG)');
  const th = T.detect(img, w, h, { method: 'threshold', diameter: 4, threshold: 60, bright: true, minArea: 4 });
  let e2 = 0; for (const [x, y] of R.log.pts) e2 = Math.max(e2, Math.min(...th.map((s) => Math.hypot(s.x - x, s.y - y))));
  ok(th.length === 3 && e2 < 0.3, `threshold + connected components finds 3 spots with weighted centroids (worst ${e2.toFixed(3)} px)`); }
// 4. MSD and fits vs numpy
{ const xy = R.msd.xy, fr = xy.map((_, i) => i), m = T.trackMsd(xy.map((p) => p[0]), xy.map((p) => p[1]), fr, 6);
  let worst = 0; m.forEach((a, i) => { worst = Math.max(worst, Math.abs(a.msd - R.msd.msd[i])); });
  ok(worst < 1e-9 && m.length === 6, `time-averaged MSD for lags 1 to 6 equals numpy (worst ${worst.toExponential(1)})`);
  const f = T.msdFit([1, 2, 3, 4].map((l) => l * 0.5), m.slice(0, 4).map((a) => a.msd));
  near(f.alpha, R.msd.alpha4, 1e-9, 'anomalous exponent alpha equals numpy.polyfit on the log-log MSD'); near(f.D, R.msd.D4, 1e-9, 'D from MSD = 4 D tau through the origin equals numpy'); }
// 5. linking recovers the truth on the synthetic movie; Brownian alpha near 1; straightness of straight line is 1
{ const mv = T.exampleMovie({ n: 10, frames: 30, seed: 11, drift: [0, 0], step: 1.0, movers: false, w: 200, h: 160 });
  const fr = mv.frames.map((im, t) => T.detect(im, mv.w, mv.h, { method: 'log', diameter: 6, threshold: 6, bright: true }, t));
  ok(fr.every((f) => f.length === 10), 'every frame of the synthetic movie gives its 10 particles');
  const tr = T.link(fr, { maxDist: 6, maxGap: 1, minLength: 5 });
  ok(tr.length === 10 && tr.every((t) => t.spots.length === 30), `10 tracks of 30 spots are linked (got ${tr.length})`);
  let bad = 0; for (const t of tr) { let id = -1; t.spots.forEach((s) => { const k = mv.truth[s.frame].findIndex((p) => Math.hypot(p.x - s.x, p.y - s.y) < 0.6); if (id < 0) id = k; if (k !== id) bad++; }); }
  ok(bad === 0, 'every track follows one true particle from start to end');
  const a = T.analyse(tr, { px: 0.5, dt: 2 });
  near(a.ensFit.D, 0.0625, 0.012, 'ensemble D of a random walk with 1 px steps per axis (0.5 um/px, 2 s) is step^2 px^2 / (2 dt) = 0.0625 um^2/s'); }
{ const line = [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0]].map(([x, y], i) => ({ id: i, frame: i, x, y, q: 1, r: 1 }));
  const a = T.analyse([{ id: 1, spots: line }], { px: 2, dt: 0.5 });
  near(a.stats[0].straight, 1, 1e-12, 'a straight track has straightness 1'); near(a.stats[0].speed, 4, 1e-12, 'speed = 2 um per 0.5 s = 4 um/s'); near(a.stats[0].alpha, 2, 1e-9, 'directed motion has alpha = 2'); }
// 6. gap closing, max distance, and edge cases
{ const mk = (f, x, y) => ({ id: 0, frame: f, x, y, q: 1, r: 1 });
  const fr = [[mk(0, 10, 10)], [mk(1, 11, 10)], [], [mk(3, 13, 10)], [mk(4, 14, 10)]];
  ok(T.link(fr, { maxDist: 3, maxGap: 0, minLength: 1 }).length === 2, 'without gap closing a missed frame splits the track in two');
  ok(T.link(fr, { maxDist: 3, maxGap: 1, minLength: 1 }).length === 1, 'with gap closing 1 the two pieces join across the missing frame');
  ok(T.link([[mk(0, 0, 0)], [mk(1, 20, 0)]], { maxDist: 5, maxGap: 0, minLength: 1 }).length === 2, 'spots farther apart than the linking distance are not joined');
  ok(T.link([], { maxDist: 5, maxGap: 1, minLength: 1 }).length === 0 && T.detect(new Float32Array(100), 10, 10, { method: 'log', diameter: 4, threshold: 5, bright: true }).length === 0, 'no frames and a blank image give nothing, without errors'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
