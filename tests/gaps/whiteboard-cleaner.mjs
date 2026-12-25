import { near, eq, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/whiteboard-cleaner.ts';
const sq = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }];
// pure scale by 2
const H1 = L.homography(sq, [{ x: 0, y: 0 }, { x: 2, y: 0 }, { x: 2, y: 2 }, { x: 0, y: 2 }]);
const p1 = L.applyH(H1, 0.5, 0.5); near(p1.x, 1, 1e-9, 'scale x'); near(p1.y, 1, 1e-9, 'scale y');
// trapezoid: the centre goes to where the diagonals cross, (0.5, 0.625)
const trap = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0.8, y: 1 }, { x: 0.2, y: 1 }];
const H2 = L.homography(sq, trap);
const c = L.applyH(H2, 0.5, 0.5); near(c.x, 0.5, 1e-9, 'trapezoid centre x'); near(c.y, 0.625, 1e-9, 'trapezoid centre y');
trap.forEach((t, i) => { const q = L.applyH(H2, sq[i].x, sq[i].y); near(q.x, t.x, 1e-9, 'corner x ' + i); near(q.y, t.y, 1e-9, 'corner y ' + i); });
// inverse undoes it
const back = L.applyH(L.invert3(H2), c.x, c.y); near(back.x, 0.5, 1e-9, 'inverse x'); near(back.y, 0.5, 1e-9, 'inverse y');
eq(L.homography(sq, [{ x: 0, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 2 }, { x: 3, y: 3 }]), null, 'collinear points are rejected');
ok(L.isConvex([{ x: 0, y: 0 }, { x: 10, y: 1 }, { x: 9, y: 8 }, { x: 1, y: 9 }]) && !L.isConvex([{ x: 0, y: 0 }, { x: 10, y: 10 }, { x: 10, y: 0 }, { x: 0, y: 10 }]), 'convex check');
const sz = L.outputSize([{ x: 0, y: 0 }, { x: 300, y: 0 }, { x: 300, y: 200 }, { x: 0, y: 200 }]); eq([sz.w, sz.h], [300, 200], 'output size of a rectangle');
// warp with the whole picture as the quad gives the same picture
const W = 8, Hh = 6, img = new Uint8ClampedArray(W * Hh * 4);
for (let i = 0; i < W * Hh; i++) { img[i * 4] = (i * 7) % 256; img[i * 4 + 1] = (i * 13) % 256; img[i * 4 + 2] = i; img[i * 4 + 3] = 255; }
const w2 = L.warp(img, W, Hh, [{ x: 0, y: 0 }, { x: W, y: 0 }, { x: W, y: Hh }, { x: 0, y: Hh }], W, Hh);
ok(img.every((v, i) => Math.abs(v - w2[i]) <= 1), 'identity warp keeps pixels');
// clean: shaded white board with a dark marker line
const N = 80, board = new Uint8ClampedArray(N * N * 4);
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const o = (y * N + x) * 4, shade = 230 - x * 0.6; const line = y === 40 && x > 10 && x < 70; board[o] = line ? shade * 0.1 : shade; board[o + 1] = line ? shade * 0.1 : shade; board[o + 2] = line ? shade * 0.9 : shade; board[o + 3] = 255; }
const cl = L.clean(board, N, N, { block: 8 });
ok(cl[(10 * N + 20) * 4] >= 250 && cl[(70 * N + 60) * 4] >= 250, 'background becomes white, light and shaded side alike');
ok(cl[(40 * N + 40) * 4] < 60 && cl[(40 * N + 40) * 4 + 2] > cl[(40 * N + 40) * 4], 'blue marker stays dark and bluish');
// blackboard: dark board, light chalk
const bb = new Uint8ClampedArray(N * N * 4); for (let i = 0; i < N * N; i++) { const chalk = (i % N === 40); bb[i * 4] = bb[i * 4 + 1] = bb[i * 4 + 2] = chalk ? 235 : 30; bb[i * 4 + 3] = 255; }
const cb = L.clean(bb, N, N, { blackboard: true, block: 8 });
ok(cb[(10 * N + 10) * 4] >= 250 && cb[(10 * N + 40) * 4] < 60, 'blackboard mode: white board, dark chalk');
