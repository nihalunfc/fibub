// Checks for the AI mask maths (src/lib/ai/mask.ts): resize, blur, guided filter, steady, largest area, path smoothing.
import assert from 'node:assert/strict';
const M = await import('../src/lib/ai/mask.ts');
let n = 0; const ok = (c, msg) => { assert.ok(c, msg); n++; };
const m = { data: new Float32Array([0, 1, 1, 0]), width: 2, height: 2 };
const r = M.resizeMask(m, 4, 4); ok(r.data.length === 16 && Math.abs(r.data[0]) < 1e-6 && Math.abs(r.data[3] - 1) < 1e-6, 'resize keeps corners');
const flat = M.boxBlur(new Float32Array(100).fill(0.7), 10, 10, 3); ok(flat.every((v) => Math.abs(v - 0.7) < 1e-6), 'blur keeps a flat field');
const step = new Float32Array(100); for (let i = 0; i < 100; i++) step[i] = i % 10 >= 5 ? 1 : 0;
const b = M.boxBlur(step, 10, 10, 1); ok(Math.abs(b[4] - 1 / 3) < 1e-6 && Math.abs(b[5] - 2 / 3) < 1e-6, 'blur softens an edge by r');
// Guided filter: a blurry mask snaps to the picture's sharp edge.
const soft = M.boxBlur(step, 10, 10, 2), g = M.guidedFilter({ data: soft, width: 10, height: 10 }, step, 2, 1e-4);
ok(g.data[4] < 0.3 && g.data[5] > 0.7 && g.data[5] - g.data[4] > 2 * (soft[5] - soft[4]), 'guided filter snaps to the guide edge');
const s = M.steady({ data: new Float32Array([1]), width: 1, height: 1 }, { data: new Float32Array([0]), width: 1, height: 1 }, 0.75); ok(Math.abs(s.data[0] - 0.75) < 1e-6, 'steady blends');
const two = new Float32Array(25); [0, 1, 5].forEach((i) => two[i] = 1); [18, 19, 23, 24, 13].forEach((i) => two[i] = 1);
const la = M.largestArea({ data: two, width: 5, height: 5 }); ok(la.data[0] === 0 && la.data[24] === 1, 'largest area drops the small speck');
ok(JSON.stringify(M.maskBox({ data: two, width: 5, height: 5 })) === JSON.stringify({ x: 0, y: 0, width: 5, height: 5 }), 'mask box');
ok(M.maskBox(M.newMask(3, 3)) === null, 'empty mask has no box');
const path = M.smoothPath([0.2, null, null, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8], 0.1);
ok(path[1] === 0.2 && path[4] > 0.2 && path[4] < 0.8 && Math.abs(path.at(-1) - 0.8) < 0.01 && Math.max(...path) < 0.85, 'path glides without big overshoot');
ok(M.clampWindow(0.95, 0.3) === 0.7 && M.clampWindow(0.5, 0.3) === 0.35, 'crop window stays inside');
const px = new Uint8ClampedArray([255, 0, 0, 255, 0, 0, 255, 255]), back = new Uint8ClampedArray([0, 255, 0, 255, 0, 255, 0, 255]), out = new Uint8ClampedArray(8);
M.mixByMask(px, back, { data: new Float32Array([1, 0]), width: 2, height: 1 }, out); ok(out[0] === 255 && out[5] === 255 && out[6] === 0, 'mix by mask');
console.log(`ai-mask: all ${n} checks pass`);
