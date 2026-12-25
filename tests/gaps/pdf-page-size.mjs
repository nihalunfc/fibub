import { near, eq, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/pdf-page-size.ts';
const M0 = { t: 0, r: 0, b: 0, l: 0 };
near(L.SIZES.a4.w, 595.28, 0.01, 'A4 width pts'); near(L.SIZES.letter.h, 792, 0, 'Letter height');
near(L.toPoints(25.4, 'mm'), 72, 1e-9, '25.4 mm = 72 pt'); near(L.fromPoints(72, 'in'), 1, 1e-9, '72 pt = 1 in');
// Letter page onto A4: width limited
let p = L.placePage(612, 792, 0, 595.28, 841.89, M0, 'fit');
near(p.scale, 595.28 / 612, 1e-9, 'letter->A4 fit scale'); near(p.x, 0, 1e-9, 'x'); near(p.y, (841.89 - 792 * 595.28 / 612) / 2, 1e-6, 'centred vertically');
// fill: height limited, crops width
p = L.placePage(612, 792, 0, 595.28, 841.89, M0, 'fill');
near(p.scale, 841.89 / 792, 1e-9, 'fill scale'); ok(p.x < 0, 'fill overflows sideways'); eq(p.clip.w, 595.28, 'fill clip width');
// margins 10 mm
const mm = 10 * L.MM; p = L.placePage(595.28, 841.89, 0, 595.28, 841.89, { t: mm, r: mm, b: mm, l: mm }, 'fit');
near(p.x, mm, 1e-6, 'margin left'); near(p.shownW, 595.28 - 2 * mm, 1e-6, 'fits inside margins');
// rotation: corners of the source map inside the destination box and upright
for (const rot of [90, 180, 270]) {
  const q = L.placePage(200, 100, rot, 300, 300, M0, 'fit');
  const pts = [[0, 0], [200, 0], [0, 100], [200, 100]].map(([u, v]) => L.mapPoint(q, u, v));
  const xs = pts.map((a) => a[0]), ys = pts.map((a) => a[1]);
  near(Math.min(...xs), q.clip.x, 1e-6, `rot ${rot} min x`); near(Math.max(...xs), q.clip.x + q.clip.w, 1e-6, `rot ${rot} max x`);
  near(Math.min(...ys), q.clip.y, 1e-6, `rot ${rot} min y`); near(Math.max(...ys), q.clip.y + q.clip.h, 1e-6, `rot ${rot} max y`);
}
// rot 90 clockwise: source bottom-left (0,0) appears at top-left of the shown page
let q = L.placePage(200, 100, 90, 100, 200, M0, 'fit'); let c = L.mapPoint(q, 0, 0); near(c[0], 0, 1e-6, 'rot90 x'); near(c[1], 200, 1e-6, 'rot90 BL goes to top-left');
eq(L.displaySize(200, 100, 90), { w: 100, h: 200 }, 'display size swaps on 90');
eq(L.displaySize(200, 100, -90), { w: 100, h: 200 }, 'display size swaps on -90');
eq(L.targetSize(L.SIZES.a4, 800, 600, 'auto').w > L.SIZES.a4.h - 1, true, 'auto keeps landscape');
eq(L.targetSize(L.SIZES.a4, 600, 800, 'landscape').w > 800, true, 'forced landscape');
ok(L.describe(595.28, 841.89).includes('A4'), 'describe names A4'); ok(L.describe(612, 792).includes('US Letter'), 'describe Letter');
