import { near, eq, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/image-markup.ts';
const it = (o) => ({ t: 'rect', x1: 0, y1: 0, x2: 0, y2: 0, color: '#f00', w: 4, ...o });
// Arrow pointing right along the x axis: head corners sit behind the tip, mirrored above and below.
const [p, q] = L.arrowHead(0, 0, 100, 0, 4);
near(p[0], q[0], 1e-9, 'head corners share x'); near(p[1], -q[1], 1e-9, 'head corners mirrored');
near(p[0], 100 - 18 * Math.cos(28 * Math.PI / 180), 1e-9, 'head length 18 for width 4');
near(Math.hypot(100 - p[0], p[1]), 18, 1e-9, 'distance from tip is the head length');
near(L.distToSegment(5, 3, 0, 0, 10, 0), 3, 1e-9, 'distance to segment middle');
near(L.distToSegment(-3, 4, 0, 0, 10, 0), 5, 1e-9, 'distance past the end');
eq(L.normRect(10, 20, 4, 5), { x: 4, y: 5, w: 6, h: 15 }, 'normRect');
const rect = it({ x2: 100, y2: 50 });
ok(L.hitTest(rect, 0, 25, 4), 'rect edge hit');
ok(!L.hitTest(rect, 50, 25, 4), 'rect middle is not a hit');
ok(L.hitTest(it({ t: 'line', x2: 100, y2: 0 }), 50, 5, 4), 'line near hit');
ok(!L.hitTest(it({ t: 'line', x2: 100, y2: 0 }), 50, 30, 4), 'line far miss');
ok(L.hitTest(it({ t: 'ellipse', x2: 100, y2: 60 }), 50, 0, 4), 'ellipse top hit');
ok(L.hitTest(it({ t: 'blur', x2: 40, y2: 40 }), 20, 20, 2), 'blur box inside hit');
ok(L.hitTest(it({ t: 'pen', pts: [0, 0, 10, 0, 10, 10] }), 10, 5, 3), 'pen hit');
eq(L.topHit([it({ t: 'blur', x2: 50, y2: 50 }), it({ t: 'blur', x2: 50, y2: 50, color: 'b' })], 10, 10), 1, 'top item wins');
eq(L.topHit([], 1, 1), -1, 'no items');
eq(L.nextBadge([it({ t: 'badge', n: 1 }), it({ t: 'badge', n: 3 })]), 4, 'next badge');
// Pixelate: 4x2 image, left half black, right half white, block 4 -> everything the mean (128).
const d = new Uint8ClampedArray(4 * 2 * 4);
for (let i = 0; i < 8; i++) { const v = i % 4 < 2 ? 0 : 255; d.set([v, v, v, 255], i * 4); }
L.pixelate(d, 4, 2, { x: 0, y: 0, w: 4, h: 2 }, 4);
eq([d[0], d[4 * 7]], [128, 128], 'pixelate averages the block');
const e = new Uint8ClampedArray(4 * 2 * 4);
for (let i = 0; i < 8; i++) { const v = i % 4 < 2 ? 0 : 255; e.set([v, v, v, 255], i * 4); }
L.pixelate(e, 4, 2, { x: 0, y: 0, w: 2, h: 2 }, 2);
eq([e[0], e[8]], [0, 255], 'pixelate keeps pixels outside the box and uniform blocks');
eq(L.clampRect({ x: -5, y: 90, w: 500, h: 50 }, 100, 100), { x: 0, y: 90, w: 100, h: 10 }, 'clampRect');
