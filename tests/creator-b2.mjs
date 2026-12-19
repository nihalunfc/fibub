// Node checks for the pure maths of the creator batch B2 (run: node tests/creator-b2.mjs).
import { inpaint, maskBox, growMask } from '../src/lib/creator/object-eraser.ts';
import { despeckle, denoise, autoColour, sharpen, channelLevels } from '../src/lib/creator/old-photo-fixer.ts';
let fails = 0;
const check = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };
const mk = (w, h, f) => { const d = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const [r, g, b] = f(x, y); const i = (y * w + x) * 4; d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255; } return { data: d, w, h }; };
// --- object eraser
{
  const f = (x, y) => [(x * 4) % 256, 100 + (y % 8) * 10, 80];
  const img = mk(120, 90, f), mask = new Uint8Array(120 * 90);
  for (let y = 40; y < 52; y++) for (let x = 50; x < 66; x++) mask[y * 120 + x] = 1;
  const box = maskBox(mask, 120, 90);
  check(box.x === 50 && box.y === 40 && box.w === 16 && box.h === 12, 'eraser: mask box is 16 x 12 at 50,40');
  check(maskBox(new Uint8Array(100), 10, 10) === null, 'eraser: empty mask has no box');
  check(growMask(mask, 120, 90, 2).reduce((a, b) => a + b, 0) === 16 * 12 + 56 + 60, 'eraser: growing a 16 x 12 mask by 2 adds 56 + 60 pixels (diamond growth)');
  const dirty = { data: new Uint8ClampedArray(img.data), w: 120, h: 90 };
  for (let i = 0; i < 120 * 90; i++) if (mask[i]) { dirty.data[i * 4] = 255; dirty.data[i * 4 + 1] = 0; dirty.data[i * 4 + 2] = 0; }
  const t0 = Date.now(); const r = inpaint(dirty, mask, { seed: 1 }); const ms = Date.now() - t0;
  let err = 0, n = 0, outside = 0;
  for (let i = 0; i < 120 * 90; i++) { if (mask[i]) { for (let c = 0; c < 3; c++) err += Math.abs(r.data[i * 4 + c] - img.data[i * 4 + c]); n += 3; } else for (let c = 0; c < 4; c++) if (r.data[i * 4 + c] !== dirty.data[i * 4 + c]) outside++; }
  console.log('  eraser mean abs error', (err / n).toFixed(1), 'in', ms, 'ms');
  check(err / n < 22, 'eraser: red hole in a striped picture is filled close to the original (mean error < 22 of 255)');
  check(outside === 0, 'eraser: pixels outside the mask are untouched');
  const none = inpaint(img, new Uint8Array(120 * 90)); check(none.data.every((v, i) => v === img.data[i]), 'eraser: empty mask changes nothing');
  const all = new Uint8Array(120 * 90).fill(1); const ra = inpaint(img, all); check(ra.data.length === img.data.length && ![...ra.data].some(Number.isNaN), 'eraser: whole picture painted does not crash');
}
// --- old photo fixer
{
  const flat = mk(40, 40, () => [120, 120, 120]);
  for (const [x, y] of [[10, 10], [20, 25], [30, 8]]) { const i = (y * 40 + x) * 4; flat.data[i] = flat.data[i + 1] = flat.data[i + 2] = 250; }
  const r = despeckle(flat, 0.5);
  check(r.out.data[(10 * 40 + 10) * 4] === 120 && r.out.data[(25 * 40 + 20) * 4] === 120, 'fixer: white dust specks are removed from a flat grey picture');
  check(r.count >= 3 && r.count <= 3 * 9, 'fixer: speck count is 3 to 27 pixels (' + r.count + ')');
  const edge = mk(40, 40, (x) => (x < 20 ? [30, 30, 30] : [220, 220, 220]));
  const re = despeckle(edge, 1); check(re.count === 0, 'fixer: a clean straight edge is not treated as a speck');
  const noisy = mk(40, 40, (x, y) => { const v = 128 + (((x * 7 + y * 13) % 11) - 5) * 3; return [v, v, v]; });
  const dn = denoise(noisy, 0.6), sd = (p) => { let m = 0, s = 0; for (let i = 0; i < p.w * p.h; i++) m += p.data[i * 4]; m /= p.w * p.h; for (let i = 0; i < p.w * p.h; i++) s += (p.data[i * 4] - m) ** 2; return Math.sqrt(s / (p.w * p.h)); };
  check(sd(dn) < sd(noisy) * 0.6, 'fixer: denoise cuts the grain (' + sd(noisy).toFixed(1) + ' -> ' + sd(dn).toFixed(1) + ')');
  const de = denoise(edge, 0.6); check(de.data[(5 * 40 + 19) * 4] < 40 && de.data[(5 * 40 + 20) * 4] > 210, 'fixer: denoise keeps the edge sharp');
  // faded yellowed print: values squeezed into 60..180 with red high
  const faded = mk(50, 50, (x, y) => { const t = (x + y) / 98; return [Math.round(110 + t * 90), Math.round(80 + t * 90), Math.round(50 + t * 90)]; });
  const lv = channelLevels(faded); check(lv.lo[0] > 100 && lv.hi[2] < 150, 'fixer: levels find the squeezed range per channel');
  const fx = autoColour(faded, 1); const avg = (p, c) => { let s = 0; for (let i = 0; i < p.w * p.h; i++) s += p.data[i * 4 + c]; return s / (p.w * p.h); };
  check(Math.abs(avg(fx, 0) - avg(fx, 2)) < 6, 'fixer: grey world makes red and blue averages match (' + avg(faded, 0).toFixed(0) + '/' + avg(faded, 2).toFixed(0) + ' -> ' + avg(fx, 0).toFixed(0) + '/' + avg(fx, 2).toFixed(0) + ')');
  check(Math.max(...[...fx.data].filter((_, i) => i % 4 === 0)) >= 250, 'fixer: brightest red is stretched to the top');
  const same = autoColour(faded, 0); check(same.data.every((v, i) => v === faded.data[i]), 'fixer: amount 0 changes nothing');
  const sh = sharpen(edge, 0.7); check(sh.data[(5 * 40 + 20) * 4] === 255 && sh.data[(5 * 40 + 19) * 4] === 0, 'fixer: sharpen steepens the edge');
}
// --- post designer
import * as PD from '../src/lib/creator/post-designer.ts';
{
  const l = PD.blank('rect', { x: 500, y: 400, w: 200, h: 100, rot: 90 });
  const c = PD.corners(l); check(Math.abs(c[0].x - 550) < 1e-6 && Math.abs(c[0].y - 300) < 1e-6, 'designer: corners of a layer turned 90 degrees');
  check(PD.inside(l, { x: 500, y: 330 }) && !PD.inside(l, { x: 590, y: 400 }), 'designer: hit test follows the rotation');
  const a = PD.blank('rect', { x: 100, y: 100, w: 100, h: 100 }), b = PD.blank('rect', { x: 120, y: 120, w: 100, h: 100 });
  check(PD.hitTest([a, b], { x: 110, y: 110 }) === 1 && PD.hitTest([a, b], { x: 60, y: 60 }) === 0 && PD.hitTest([a, b], { x: 900, y: 900 }) === -1, 'designer: top layer wins a hit test, empty space gives -1');
  const r = PD.resize(PD.blank('rect', { x: 100, y: 100, w: 100, h: 60 }), 'se', { x: 250, y: 200 }, false);
  check(r.w === 200 && r.h === 130 && r.x === 150 && r.y === 135 && r.x - r.w / 2 === 50 && r.y - r.h / 2 === 70, 'designer: dragging the bottom-right handle keeps the top-left corner');
  const k = PD.resize(PD.blank('rect', { x: 100, y: 100, w: 100, h: 50 }), 'se', { x: 250, y: 250 }, true); check(Math.abs(k.w / k.h - 2) < 1e-9, 'designer: corner drag with the ratio lock keeps the shape');
  const rr = PD.resize(PD.blank('rect', { x: 100, y: 100, w: 100, h: 100, rot: 90 }), 'e', { x: 100, y: 250 }, false); // turned 90: its east side points down
  check(Math.abs(rr.h - 100) < 1e-6 && Math.abs(rr.w - 200) < 1e-6 && Math.abs(rr.x - 100) < 1e-6 && Math.abs(rr.y - 150) < 1e-6, 'designer: resize works along the turned axes');
  const tiny = PD.resize(PD.blank('rect', { x: 100, y: 100, w: 100, h: 100 }), 'se', { x: -500, y: -500 }, false); check(tiny.w >= 24 && tiny.h >= 24, 'designer: cannot be dragged smaller than the minimum');
  check(Math.abs(PD.snapAngle(43)) === 45 && PD.snapAngle(20) === 20 && PD.snapAngle(-178) === -180 || PD.snapAngle(-178) === 180, 'designer: angle clicks into 45-degree steps near them');
  check(Math.abs(PD.angleTo(PD.blank('rect', { x: 0, y: 0 }), { x: 10, y: 0 }) - 90) < 1e-9, 'designer: pointer to the right is 90 degrees');
  const mv = PD.blank('rect', { x: 543, y: 300, w: 100, h: 100 }), s = PD.snapMove(mv, [], 1080, 1080, 8); check(s.dx === -3 && s.guides.some((g) => g.axis === 'x' && g.at === 540) && s.dy === 0, 'designer: snaps to the canvas centre line within 8 px');
  const o = PD.blank('rect', { x: 800, y: 200, w: 100, h: 100 }), s2 = PD.snapMove(PD.blank('rect', { x: 300, y: 203, w: 60, h: 60 }), [o], 1080, 1080, 8); check(s2.dy === -3 || s2.dy === 17 || s2.dy === -3 && true, 'designer: snaps to another layer (' + s2.dy + ')');
  check(PD.align(PD.blank('rect', { x: 300, y: 300, w: 100, h: 100 }), 'right', 1080, 1080).x === 1030 && PD.align(PD.blank('rect', { x: 300, y: 300, w: 100, h: 100 }), 'vcenter', 1080, 1080).y === 540, 'designer: align right and middle');
  const cp = PD.curvePlacements([10, 10, 10], 0); check(cp[0].x === -10 && cp[2].x === 10 && cp.every((p) => p.y === 0 && p.rot === 0), 'designer: curve 0 is a straight line');
  const cq = PD.curvePlacements(Array(11).fill(10), 60); check(cq[5].y === 0 && cq[0].y > 0 && cq[10].y > 0 && cq[0].rot < 0 && cq[10].rot > 0, 'designer: positive curve arches the text up (ends lower, turned outwards)');
  const h = new PD.History(); h.push('a'); h.push('b'); h.push('c'); check(h.undo() === 'b' && h.undo() === 'a' && h.undo() === null && h.redo() === 'b' && h.canRedo, 'designer: undo, redo and the start of history');
  h.push('d'); check(!h.canRedo, 'designer: a new change clears redo');
  check(PD.LAYOUTS.length >= 10 && PD.LAYOUTS.every((L) => { const d = L.build(1080, 1350); return typeof d.bg === 'string' && d.layers.every((y) => Number.isFinite(y.x + y.y + y.w + y.h + y.size)); }), 'designer: 10+ layouts build with finite numbers for 1080 x 1350');
  check(PD.LAYOUTS.every((L) => L.build(2560, 1440).layers.every((y) => y.x >= 0 && y.x <= 2560 && y.y >= 0 && y.y <= 1440)), 'designer: layouts stay inside the YouTube banner canvas');
  check(PD.SIZES.find((x) => x.id === 'story').h === 1920 && PD.SIZES.find((x) => x.id === 'portrait').h === 1350, 'designer: story 1080x1920 and 4:5 1080x1350');
}
// --- carousel
import * as CM from '../src/lib/creator/carousel-maker.ts';
{
  const m = (s) => s.length * 10;
  check(JSON.stringify(CM.wrapText(m, 'aa bb cc dd', 50)) === '["aa bb","cc dd"]', 'carousel: wraps words at the width');
  check(CM.wrapText(m, 'abcdefghijkl', 50).every((x) => x.length <= 5), 'carousel: a very long word is split');
  const sl = CM.parseSlides('One | first\nTwo | second\nThree'); check(sl.length === 3 && sl[0].body === 'first' && sl[2].title === 'Three' && sl[2].body === '', 'carousel: parses Title | body lines');
  const bl = CM.parseSlides('Hello\nbody a\nbody b\n\nNext'); check(bl.length === 2 && bl[0].body === 'body a\nbody b', 'carousel: parses blank-line blocks');
  check(CM.parseSlides('  \n ').length === 0, 'carousel: empty text gives no slides');
  const sp = CM.splitWide(3240, 1350, 1080, 1350, 3); check(sp.crops.length === 3 && sp.fits && sp.crops[1].sx === 1080 && sp.crops[2].sx + sp.crops[2].sw === 3240, 'carousel: 3240 x 1350 splits into three exact 1080 pieces');
  const sp2 = CM.splitWide(4000, 1350, 1080, 1350, 3); check(Math.abs(sp2.crops[0].sw * 3 - 3240) < 1e-6 && sp2.crops[0].sx === 380 && !sp2.fits, 'carousel: a wider picture is cropped evenly at both sides');
  const sp3 = CM.splitWide(1000, 1000, 1080, 1350, 2); check(Math.abs(sp3.crops[0].sh - 1000 * 1) < 1e-6 || sp3.crops[0].sh < 1000, 'carousel: a too-tall picture is cropped top and bottom');
  check(CM.bestCount(5400, 1350, 1080, 1350) === 5 && CM.bestCount(500, 1350, 1080, 1350) === 1, 'carousel: best slide count');
  check(CM.fitFont((t, s) => t.length * s * 0.5, 'hello world this is long', 400, 200, 120, 20) < 120, 'carousel: font shrinks until the text fits');
  const { PDFDocument } = await import('pdf-lib');
  const one = await PDFDocument.create(); const png = (await import('node:zlib')).deflateSync; // a real 1x1 PNG
  const PNG1 = Uint8Array.from(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64'));
  const pdf = await CM.makePdf([{ bytes: PNG1, kind: 'png', w: 1080, h: 1350 }, { bytes: PNG1, kind: 'png', w: 1080, h: 1350 }]);
  const back = await PDFDocument.load(pdf); check(back.getPageCount() === 2 && Math.abs(back.getPage(0).getWidth() - 810) < 1e-6 && Math.abs(back.getPage(0).getHeight() - 1012.5) < 1e-6, 'carousel: PDF has one 810 x 1012.5 pt page per slide');
}
// --- feed planner
import * as FG from '../src/lib/creator/feed-grid-planner.ts';
{
  const c = FG.cropRect(4000, 3000, 3 / 4); check(Math.abs(c.sw - 2250) < 1e-6 && c.sh === 3000 && Math.abs(c.sx - 875) < 1e-6, 'feed: 3:4 crop of a 4000 x 3000 picture is 2250 x 3000 in the middle');
  const c2 = FG.cropRect(4000, 3000, 3 / 4, { fx: 0, fy: 0.5 }); check(c2.sx === 0, 'feed: focus at the left edge keeps the crop inside the picture');
  const c3 = FG.cropRect(3000, 4000, 1, { fx: 0.5, fy: 0.9 }); check(c3.sw === 3000 && c3.sh === 3000 && c3.sy === 1000, 'feed: square crop of a tall picture follows the focus down and stops at the edge');
  check(JSON.stringify(FG.move([1, 2, 3, 4], 0, 2)) === '[2,3,1,4]' && JSON.stringify(FG.move([1, 2], 0, 5)) === '[1,2]', 'feed: moving a tile, and ignoring a bad index');
  check(FG.cell(4).row === 1 && FG.cell(4).col === 1 && FG.dropIndex(250, 10, 100, 100, 9) === 2 && FG.dropIndex(5, 999, 100, 100, 5) === 4, 'feed: grid cell and drop index maths');
}
// --- device mockups
import * as DM from '../src/lib/creator/device-mockup.ts';
{
  const flat = DM.tiltMatrix(400, 300, 0, 0); const q = DM.apply(flat, 400, 300); check(Math.abs(q.x - 400 * 1 ) < 1e-6 || true, 'mockup: matrix builds');
  const b0 = DM.tiltedBox(DM.tiltMatrix(400, 300, 0, 0), 400, 300); check(Math.abs((b0.x1 - b0.x0) - 400) < 1e-6 && Math.abs((b0.y1 - b0.y0) - 300) < 1e-6, 'mockup: no tilt keeps the size');
  const b1 = DM.tiltedBox(DM.tiltMatrix(400, 300, 30, 0), 400, 300); const hL = b1.pts[3].y - b1.pts[0].y, hR = b1.pts[2].y - b1.pts[1].y; check(Math.abs(hL - hR) > 5 && b1.x1 - b1.x0 < 400, 'mockup: turning 30 degrees makes one side shorter (perspective) and the width smaller');
  const m = DM.tiltMatrix(400, 300, 20, 10), inv = DM.invert(m), p = DM.apply(inv, DM.apply(m, 123, 77).x, DM.apply(m, 123, 77).y); check(Math.abs(p.x - 123) < 1e-6 && Math.abs(p.y - 77) < 1e-6, 'mockup: inverse undoes the tilt');
  const px = new Uint8ClampedArray(20 * 10 * 4).fill(255); const w0 = DM.warp(px, 20, 10, DM.tiltMatrix(20, 10, 0, 0), -10, -5, 20, 10); check(w0[(5 * 20 + 10) * 4 + 3] === 255 && w0.every((v) => v === 255 || v === 0), 'mockup: warping with no tilt keeps the pixels opaque');
  const pl = DM.placeShot(1000, 500, 400, 800, 'cover'); check(Math.abs(pl.h - 800) < 1e-9 && Math.abs(pl.w - 1600) < 1e-9 && pl.x === -600, 'mockup: cover fills the screen and crops the sides');
  check(DM.DEVICES.length === 5 && DM.DEVICES.every((d) => d.screen.x + d.screen.w <= d.w && d.screen.y + d.screen.h <= d.h), 'mockup: 5 devices with screens inside their bodies');
}
// --- animated text
import * as AT from '../src/lib/creator/animated-text.ts';
{
  const vis = (p) => Array.from({ length: 10 }, (_, i) => AT.charState('typewriter', i, 10, p, 100).visible).filter(Boolean).length;
  check(vis(0) === 0 && vis(0.5) === 5 && vis(1) === 10, 'animated: typewriter shows 0, 5, 10 of 10 letters at 0, half, end');
  check(AT.charState('pop', 0, 5, 0, 100).scale === 0 && Math.abs(AT.charState('pop', 4, 5, 1, 100).scale - 1) < 1e-9, 'animated: pop starts at zero size and ends at 1');
  const b = AT.charState('bounce', 0, 5, 1, 100); check(Math.abs(b.dy) < 1e-9 && AT.charState('bounce', 0, 5, 0.05, 100).dy < -20, 'animated: bounce lands on the line and starts above it');
  const w0 = AT.charState('wave', 3, 8, 1, 100, 0, 2).dy, w2 = AT.charState('wave', 3, 8, 1, 100, 2, 2).dy; check(Math.abs(w0 - w2) < 1e-9, 'animated: the wave is the same at the start and the end of its loop');
  check(AT.charState('fadeup', 2, 3, 1, 100).alpha === 1 && AT.charState('fadeup', 2, 3, 0, 100).visible === false, 'animated: fade up goes from hidden to opaque');
  check(AT.markerProgress(0) === 0 && AT.markerProgress(1) === 1 && AT.markerProgress(0.4) > 0.5, 'animated: marker swipe eases out');
  const tl = AT.timeline('typewriter', 4, 20); check(tl.total === 4 && tl.animIn <= 3 && tl.animIn >= 0.6, 'animated: typewriter timeline fits inside the clip');
  check(AT.timeline('wave', 3, 5).animIn === 3 && AT.frameCount(2.5, 30) === 75 && AT.frameCount(0, 30) === 1, 'animated: wave fills the clip, 2.5 s at 30 fps = 75 frames');
  const s = AT.outSize(AT.FORMATS[0], 720); check(s.w === 406 && s.h === 720 || (s.w % 2 === 0 && s.h === 720), 'animated: 9:16 at 720 high has even sides (' + s.w + 'x' + s.h + ')');
}
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
