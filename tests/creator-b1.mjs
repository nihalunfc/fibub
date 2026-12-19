// Node checks for the pure maths in src/lib/creator/ (photo LUTs, match colours, perspective warp, retro effects, stitcher, thumbnail, AVIF helpers, batch).
import { parseCube, applyLut, sample, bake, toCube, lookLut, LOOKS } from '../src/lib/creator/photo-lut.ts';
import { rgbToLab, labToRgb, labStats, transfer } from '../src/lib/creator/match-colours.ts';
import { solveHomography, applyH, straighten, placeOnto, isConvex, naturalSize } from '../src/lib/creator/perspective-warp.ts';
import { applyEffect, pixelate, rgbSplit, duotone, rng } from '../src/lib/creator/retro-photo-effects.ts';
import { rowSignatures, findOverlap, fixedRows, planStitch } from '../src/lib/creator/screenshot-stitcher.ts';
import { badgeRect, heightFor, fitsLimits, minTextHeight } from '../src/lib/creator/thumbnail-preview.ts';
import { isAvifBytes, savedText, AVIF_DEFAULTS } from '../src/lib/creator/avif-converter.ts';
import { sizeFor, defaultRecipe, recipeIsEmpty, toParams, processPixels } from '../src/lib/creator/batch-photo-editor.ts';
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log('FAIL ' + m); } };
const near = (a, b, t, m) => ok(Math.abs(a - b) <= t, `${m}: got ${a}, want ${b}`);

// ---- photo-lut
const id3 = bake((c) => c, 5);
const t = [0.3, 0.6, 0.9]; const o = [0, 0, 0];
sample(id3, ...t, o); near(o[0], 0.3, 1e-6, 'identity LUT r'); near(o[1], 0.6, 1e-6, 'identity LUT g'); near(o[2], 0.9, 1e-6, 'identity LUT b');
const inv = bake((c) => [1 - c[0], 1 - c[1], 1 - c[2]], 9);
const px = new Uint8ClampedArray([255, 0, 0, 255, 10, 200, 90, 128]); applyLut(px, inv, 1);
ok(px[0] === 0 && px[1] === 255 && px[2] === 255 && px[3] === 255, 'invert LUT turns red to cyan, keeps alpha');
const half = new Uint8ClampedArray([0, 0, 0, 255]); applyLut(half, inv, 0.5); near(half[0], 127.5, 1, 'intensity 50% halfway');
const parsed = parseCube(toCube(id3)); ok(parsed.size === 5 && parsed.dim === 3 && parsed.data.length === 375, 'cube round trip size');
let threw = false; try { parseCube('LUT_3D_SIZE 2\n0 0 0\n'); } catch { threw = true; } ok(threw, 'short cube file rejected');
threw = false; try { parseCube('hello'); } catch { threw = true; } ok(threw, 'non-cube file rejected');
const one = parseCube('LUT_1D_SIZE 2\nDOMAIN_MIN 0 0 0\nDOMAIN_MAX 1 1 1\n0 0 0\n1 0.5 0\n'); sample(one, 0.5, 0.5, 0.5, o); near(o[0], 0.5, 1e-6, '1D LUT mid r'); near(o[1], 0.25, 1e-6, '1D LUT mid g');
// red-fastest ordering: size 2, entry index 1 is (r=1,g=0,b=0)
const ord = parseCube('LUT_3D_SIZE 2\n' + ['0 0 0', '1 0 0', '0 1 0', '1 1 0', '0 0 1', '1 0 1', '0 1 1', '1 1 1'].join('\n')); sample(ord, 1, 0, 0, o); ok(o[0] === 1 && o[1] === 0, 'cube ordering red fastest');
ok(LOOKS.length >= 8, 'at least 8 built-in looks');
const mono = lookLut('mono', 17); sample(mono, 0.8, 0.2, 0.1, o); near(o[0], o[1], 1e-6, 'mono look is grey'); near(o[1], o[2], 1e-6, 'mono look is grey 2');
const warm = new Uint8ClampedArray([128, 128, 128, 255]); applyLut(warm, lookLut('warm', 17), 1); ok(warm[0] > warm[2], 'warm look makes grey warmer');

// ---- match-colours
for (const c of [[0, 0, 0], [255, 255, 255], [200, 30, 90], [12, 140, 250]]) { const l = rgbToLab(...c), b = labToRgb(...l); ok(b.every((v, i) => Math.abs(v - c[i]) < 0.6), 'Lab round trip ' + c); }
const w = rgbToLab(255, 255, 255); near(w[0], 100, 0.05, 'white L=100');
const dark = new Uint8ClampedArray(4 * 100); for (let i = 0; i < 100; i++) { dark[i * 4] = 30 + (i % 10); dark[i * 4 + 1] = 40; dark[i * 4 + 2] = 90 + (i % 7); dark[i * 4 + 3] = 255; }
const bright = new Uint8ClampedArray(4 * 100); for (let i = 0; i < 100; i++) { bright[i * 4] = 220 - (i % 10); bright[i * 4 + 1] = 190; bright[i * 4 + 2] = 120 + (i % 9); bright[i * 4 + 3] = 255; }
const a = labStats(dark), bs = labStats(bright), moved = new Uint8ClampedArray(dark); transfer(moved, a, bs, { strength: 1 });
const ms = labStats(moved); for (let k = 0; k < 3; k++) near(ms.mean[k], bs.mean[k], 1.5, 'transfer mean ' + k);
const same = new Uint8ClampedArray(dark); transfer(same, a, bs, { strength: 0 }); ok(same.every((v, i) => v === dark[i]), 'strength 0 leaves photo alone');
const halfm = new Uint8ClampedArray(dark); transfer(halfm, a, bs, { strength: 0.5 }); const hs = labStats(halfm); near(hs.mean[0], (a.mean[0] + bs.mean[0]) / 2, 2, 'strength 0.5 is halfway in L');

// ---- perspective-warp
const sq = [[0, 0], [10, 0], [10, 10], [0, 10]];
const hh = solveHomography(sq, [[0, 0], [20, 0], [20, 20], [0, 20]]); const p = applyH(hh, 5, 5); near(p[0], 10, 1e-6, 'scale x2'); near(p[1], 10, 1e-6, 'scale x2 y');
const q = [[2, 1], [9, 3], [8, 9], [1, 7]]; const h2 = solveHomography(sq, q); for (let i = 0; i < 4; i++) { const r = applyH(h2, ...sq[i]); near(r[0], q[i][0], 1e-6, 'corner x ' + i); near(r[1], q[i][1], 1e-6, 'corner y ' + i); }
ok(solveHomography([[0, 0], [1, 1], [2, 2], [3, 3]], sq) === null, 'collinear corners give no homography');
ok(isConvex(q) && !isConvex([[0, 0], [10, 10], [10, 0], [0, 10]]), 'convex check (bow-tie rejected)');
// image 40x40: white, with a dark square at (10..30); quad around the dark square, straighten to 20x20 => all dark
const im = { width: 40, height: 40, data: new Uint8ClampedArray(40 * 40 * 4).fill(255) };
for (let y = 10; y < 30; y++) for (let x = 10; x < 30; x++) { const i = (y * 40 + x) * 4; im.data[i] = 10; im.data[i + 1] = 10; im.data[i + 2] = 10; }
const st = straighten(im, [[11, 11], [29, 11], [29, 29], [11, 29]], 18, 18); ok(st && st[0] === 10 && st[(17 * 18 + 17) * 4] === 10, 'straighten crops the dark square');
const rot = straighten(im, [[20, 5], [35, 20], [20, 35], [5, 20]], 10, 10); ok(rot && rot.length === 400, 'rotated quad straightens');
const nz = naturalSize([[0, 0], [100, 0], [100, 50], [0, 50]]); ok(nz.w === 100 && nz.h === 50, 'natural size of a plain rectangle');
const base = { width: 30, height: 30, data: new Uint8ClampedArray(30 * 30 * 4).fill(255) }; const red = { width: 4, height: 4, data: new Uint8ClampedArray(64) }; for (let i = 0; i < 16; i++) { red.data[i * 4] = 255; red.data[i * 4 + 3] = 255; }
ok(placeOnto(base, red, [[5, 5], [25, 8], [24, 24], [6, 20]], 1), 'place onto works'); const c = (15 * 30 + 15) * 4; ok(base.data[c] === 255 && base.data[c + 1] < 5, 'centre now red'); ok(base.data[1] === 255 && base.data[2] === 255, 'outside untouched');
ok(!placeOnto(base, red, [[0, 0], [10, 10], [10, 0], [0, 10]], 1), 'twisted quad refused');

// ---- retro effects
const grad = () => { const d = new Uint8ClampedArray(32 * 32 * 4); for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const i = (y * 32 + x) * 4; d[i] = d[i + 1] = d[i + 2] = x * 8; d[i + 3] = 255; } return { data: d, width: 32, height: 32 }; };
const g1 = grad(); duotone(g1, '#000080', '#ffff00', 100); ok(g1.data[2] > 100 && g1.data[0] < 10 && g1.data[(31) * 4] > 230 && g1.data[31 * 4 + 2] < 40, 'duotone: dark end blue, light end yellow');
const g2 = grad(), g3 = grad(); applyEffect(g2, { id: 'grain', amount: 40 }, 7); applyEffect(g3, { id: 'grain', amount: 40 }, 7); ok(g2.data.every((v, i) => v === g3.data[i]), 'grain repeatable with same seed'); ok(g2.data.some((v, i) => v !== grad().data[i]), 'grain changes pixels');
const g4 = grad(); applyEffect(g4, { id: 'grain', amount: 40 }, 8); ok(g4.data.some((v, i) => v !== g2.data[i]), 'different seed, different grain');
const g5 = grad(); pixelate(g5, 8); ok(g5.data[0] === g5.data[7 * 4] && g5.data[8 * 4] !== g5.data[0], 'pixelate: 8-pixel blocks');
const g6 = grad(); rgbSplit(g6, 4); const o6 = grad(); ok(g6.data[(10 * 32 + 10) * 4] === o6.data[(10 * 32 + 6) * 4] && g6.data[(10 * 32 + 10) * 4 + 2] === o6.data[(10 * 32 + 14) * 4 + 2], 'rgb split shifts red left and blue right');
for (const e of ['halftone', 'riso', 'vhs', 'glitch', 'vignette']) { const g = grad(); applyEffect(g, { id: e, amount: 50 }, 3); ok(g.data.length === 4096 && g.data.every((v) => v >= 0 && v <= 255) && g.data.some((v, i) => v !== grad().data[i]), e + ' runs and changes the picture'); }
const vg = { data: new Uint8ClampedArray(40 * 40 * 4).fill(200), width: 40, height: 40 }; applyEffect(vg, { id: 'vignette', amount: 100 }); ok(vg.data[(20 * 40 + 20) * 4] === 200 && vg.data[0] < 150, 'vignette darkens corners only');
ok(rng(1)() === rng(1)(), 'rng repeatable');

// ---- stitcher: a "page" of 300 rows of random content, shots of 120 rows with 40 row overlap; 10 row header, 8 row footer fixed
const r = rng(5), W = 30, page = []; for (let y = 0; y < 450; y++) { const row = []; for (let x = 0; x < W; x++) row.push(Math.floor(r() * 255)); page.push(row); }
const shot = (y0, H, head, foot) => { const d = new Uint8ClampedArray(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = y < head ? 20 + (x * 7) % 90 + (y * 13) % 40 : y >= H - foot ? 200 - (x * 5) % 70 - (y * 3) % 20 : page[y0 + y - head][x]; const i = (y * W + x) * 4; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; } return { sig: rowSignatures(d, W, H), h: H }; };
const H = 130, head = 10, foot = 8, content = H - head - foot; // 112 content rows; step 72 => 40 overlap
const s1 = shot(0, H, head, foot), s2 = shot(72, H, head, foot), s3 = shot(144, H, head, foot);
ok(fixedRows(s1, s2, true) === head && fixedRows(s1, s2, false) === foot, 'finds header and footer rows');
const m = findOverlap(s1, s2, head, foot); ok(m.overlap === 40 && m.confident, 'finds the 40 row overlap, got ' + m.overlap);
const m2 = findOverlap(s2, s3, head, foot); ok(m2.overlap === 40, 'second seam also 40');
const plan = planStitch([H, H, H], [40, 40], head, foot); ok(plan.total === 130 - 8 + (130 - 8 - 50) + (130 - 50), 'stitch length ' + plan.total);
// 3 shots of 112 content rows, 72 new each after the first => 112+72+72 = 256 content + header 10 + footer 8 = 274
ok(plan.total === 274, 'total height 274, got ' + plan.total);
const flat = { sig: new Float32Array(100 * 48).fill(255), h: 100 }; ok(findOverlap(flat, flat, 0, 0).overlap === 0, 'blank pages give no false overlap');
const unrelated = shot(320, H, head, foot); ok(!findOverlap(s1, unrelated, head, foot).confident, 'unrelated screenshots: not confident');

// ---- thumbnail, avif, batch
ok(heightFor(1280) === 720 && heightFor(360) === 203, 'thumbnail heights');
const b = badgeRect(360, 203); ok(b.x + b.w < 360 && b.y + b.h < 203 && b.x > 180, 'time badge sits bottom right');
const fl = fitsLimits(1.5 * 1024 * 1024, 1280, 720); ok(fl.size && fl.width && fl.ratio, 'valid thumbnail'); ok(!fitsLimits(3e6, 600, 400).size && !fitsLimits(3e6, 600, 400).width && !fitsLimits(3e6, 600, 400).ratio, 'invalid thumbnail flagged');
ok(minTextHeight(168) === 69, 'min text height for 168px: ' + minTextHeight(168));
ok(AVIF_DEFAULTS.quality >= 1 && AVIF_DEFAULTS.bitDepth === 8 && AVIF_DEFAULTS.speed === 6, 'avif defaults');
ok(isAvifBytes(Uint8Array.from([0, 0, 0, 28, 0x66, 0x74, 0x79, 0x70, 0x61, 0x76, 0x69, 0x66, 0, 0, 0, 0])) && !isAvifBytes(new Uint8Array(20)), 'avif signature');
ok(savedText(1000, 400) === '60% smaller' && savedText(1000, 1200) === '20% bigger', 'saved text');
ok(sizeFor(4000, 3000, 1080).w === 1080 && sizeFor(4000, 3000, 1080).h === 810 && sizeFor(800, 600, 1080).w === 800 && sizeFor(1000, 2000, 0).h === 2000, 'batch sizes never enlarge');
ok(recipeIsEmpty(defaultRecipe()), 'default recipe is empty');
{ const r = defaultRecipe(); r.preset = 'warm'; r.adjust.warmth = 90; const p = toParams(r); ok(p.warmth === 100 && p.saturation === 10, 'recipe: preset plus sliders, clamped to range'); }
{ const r = defaultRecipe(); const d = new Uint8ClampedArray([100, 150, 200, 255]); processPixels(d, 1, 1, r); ok(d[0] === 100 && d[1] === 150 && d[2] === 200, 'empty recipe leaves pixels alone');
  r.look = 'mono'; r.lookAmount = 100; processPixels(d, 1, 1, r); ok(d[0] === d[1] && d[1] === d[2] && d[3] === 255, 'recipe with Mono look makes grey'); }
console.log(fails ? `creator-b1: ${fails} of ${n} FAILED` : `creator-b1: all ${n} checks pass`); process.exit(fails ? 1 : 0);
