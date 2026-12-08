import { near, eq, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/profile-picture-maker.ts';
// 4000 x 3000 photo, frame 400: scale 400/3000, so the photo is 533.3 x 400 and centred sideways.
let l = L.layout(4000, 3000, 1, 0, 0, 400);
near(l.dw, 533.333, 0.01, 'width at zoom 1'); near(l.dh, 400, 0.01, 'height at zoom 1');
near(l.dx, -66.667, 0.01, 'centred horizontally'); near(l.dy, 0, 0.001, 'no vertical slack at zoom 1');
l = L.layout(4000, 3000, 2, -1, 1, 400);
near(l.dx, 0, 0.001, 'pan left edge: photo touches the frame left'); near(l.dy, -400, 0.001, 'pan bottom: photo bottom touches the frame');
ok(l.dx <= 0 && l.dx + l.dw >= 400 && l.dy <= 0 && l.dy + l.dh >= 400, 'photo always covers the frame');
l = L.layout(1000, 1000, 0.3, 5, -5, 400); near(l.dw, 400, 0.001, 'zoom below 1 is held at 1');
eq(L.borderPx(10, 1080), 27, 'border scales with export size'); eq(L.borderPx(10, 400), 10, 'border at 400');
eq(L.cornerRadius('circle', 400), 200, 'circle radius'); eq(L.cornerRadius('square', 400), 0, 'square radius');
ok(!L.insideShape('circle', 2, 2, 400), 'circle cuts the corner'); ok(L.insideShape('circle', 200, 200, 400), 'circle keeps the middle');
ok(L.insideShape('square', 2, 2, 400), 'square keeps the corner'); ok(!L.insideShape('rounded', 1, 1, 400), 'rounded cuts the very corner');
const lay = L.layout(4000, 3000, 1, 0, 0, 400); const [px] = L.panAfterDrag(lay, 400, 0, 0, 66.667, 0); near(px, 1, 0.001, 'dragging by the slack reaches the edge');
