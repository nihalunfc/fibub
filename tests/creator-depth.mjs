// Checks for src/lib/creator/depth-motion.ts (#T2349 3D photo motion). Run with `node tests/creator-depth.mjs`.
import { MOVES, smoothDepth, warp } from '../src/lib/creator/depth-motion.ts';
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) { fails++; console.log('FAIL  ' + msg); } };
const w = 40, h = 20;
// Photo: a vertical white bar at x=10 (near, depth 1) and one at x=30 (far, depth 0) on black.
const src = new Uint8ClampedArray(w * h * 4), depth = new Float32Array(w * h);
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; const near = x >= 9 && x <= 11, far = x >= 29 && x <= 31; src[i * 4] = src[i * 4 + 1] = src[i * 4 + 2] = near || far ? 255 : 0; src[i * 4 + 3] = 255; depth[i] = x < 20 ? 1 : 0; }
const dst = new Uint8ClampedArray(w * h * 4);
const centre = (lo, hi) => { let s = 0, m = 0; for (let x = lo; x < hi; x++) { const v = dst[(10 * w + x) * 4]; s += v * x; m += v; } return s / m; };
warp(src, depth, w, h, dst, w, h, { dx: 0, dy: 0, zoom: 1 }, 0.05, 0.5);
check(Math.abs(centre(0, 20) - 10) < 0.01 && Math.abs(centre(20, 40) - 30) < 0.01, 'no move gives the photo back');
warp(src, depth, w, h, dst, w, h, { dx: 1, dy: 0, zoom: 1 }, 0.05, 0.5);
const near = centre(0, 20) - 10, far = centre(20, 40) - 30;
check(near > 0.5 && far < -0.5, `near moves right, far moves left (near ${near.toFixed(2)}, far ${far.toFixed(2)})`);
warp(src, depth, w, h, dst, w, h, { dx: 1, dy: 0, zoom: 1 }, 0.05, 1);
check(Math.abs(centre(0, 20) - 10) < 0.3, 'focus on the near layer keeps it still');
for (const [k, m] of Object.entries(MOVES)) { const a = m.at(0), b = m.at(1); check([a.dx, a.dy, a.zoom, b.dx, b.dy, b.zoom].every(Number.isFinite), 'move ' + k + ' finite'); }
check(MOVES.circle.at(0).dx === MOVES.circle.at(1).dx, 'circle loops back to its start');
const sm = smoothDepth(depth, w, h, 2);
check(sm[10 * w + 19] < 1 && sm[10 * w + 19] > 0 && sm[10 * w + 5] === 1, 'smoothing softens only the edge');
console.log(fails ? `${fails} of ${n} depth checks FAILED` : `All ${n} depth checks passed`);
process.exit(fails ? 1 : 0);
