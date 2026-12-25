// Node checks for the pure maths of creator batch B7 (run: node tests/creator-b7.mjs).
import { trackFaces, boxAt, padBox, iou } from '../src/lib/creator/blur-faces-video.ts';
import { pickSubject, autoPath, finalPath, cropWindow, pathAt } from '../src/lib/creator/auto-reframe.ts';
import { smoothSkin, healSpot, whitenTeeth, brightenEyes, polygonMask } from '../src/lib/creator/face-retouch.ts';
import { skyScore, detectSky, applyStrokes, coverage, drawSky, composeSky, topConnected } from '../src/lib/creator/sky-replacement.ts';
import { denoiseChannel, mixDryWet, noiseFloorDb, speechShare, FRAME, SCALE } from '../src/lib/creator/ai-noise-removal.ts';
import { laplacianVariance, grayOf, exposureOf, scoreFrames, topFrames, expressionOf } from '../src/lib/creator/best-frame-picker.ts';
let fails = 0;
const check = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };
// --- blur-faces-video
{
  const bx = (x, y = 50, w = 40, h = 40) => ({ x, y, w, h });
  const samples = [];
  for (let i = 0; i < 10; i++) samples.push({ t: i * 0.1, boxes: [bx(10 + i * 3), bx(200 - i * 3, 80)] });
  const tr = trackFaces(samples);
  check(tr.length === 2 && tr.every((t) => t.points.length === 10), 'faces: two people moving give two tracks of 10 sightings');
  check(Math.abs(iou(bx(0), bx(0)) - 1) < 1e-9 && iou(bx(0), bx(100)) === 0, 'faces: iou 1 for same box, 0 for far boxes');
  const gap = samples.map((s, i) => (i >= 4 && i <= 5 ? { t: s.t, boxes: [s.boxes[1]] } : s));
  const g = trackFaces(gap, 0.6);
  check(g.length === 2, 'faces: a face missed for 2 samples keeps its track (' + g.length + ')');
  const mid = boxAt(g.find((t) => t.points[0].box.x < 100), 0.45);
  check(mid && Math.abs(mid.x - (10 + 4.5 * 3)) < 1, 'faces: box moves smoothly across the missed samples (x ' + (mid && mid.x.toFixed(1)) + ')');
  const short = trackFaces([{ t: 0, boxes: [bx(10)] }, { t: 0.1, boxes: [] }, { t: 0.2, boxes: [] }, { t: 1.5, boxes: [] }]);
  check(short.length === 0, 'faces: a single one-off detection is ignored');
  const one = trackFaces(samples.slice(0, 5).map((s) => ({ t: s.t, boxes: [s.boxes[0]] })));
  check(boxAt(one[0], 0.4 + 0.5) !== null && boxAt(one[0], 0.4 + 0.7) === null, 'faces: box is held 0.6 s after the last sighting, then gone');
  const p = padBox(bx(10, 10, 40, 40), 0.5, 100, 100);
  check(p.x === 0 && p.y === 0 && p.w === 70 && p.h === 70, 'faces: padding grows the box and stays inside the picture');
  check(trackFaces([]).length === 0, 'faces: no samples, no tracks');
}
// --- auto-reframe
{
  const s = pickSubject([{ x: 100, y: 50, w: 20, h: 20 }, { x: 400, y: 60, w: 60, h: 60 }], [], 800, 450);
  check(Math.abs(s.x - 430 / 800) < 1e-9 && Math.abs(s.y - 90 / 450) < 1e-9, 'reframe: follows the biggest face');
  const body = Array.from({ length: 33 }, () => ({ x: 0.2, y: 0.5, v: 0 })); body[0] = { x: 0.2, y: 0.2, v: 0.9 }; body[11] = { x: 0.1, y: 0.4, v: 0.8 }; body[12] = { x: 0.3, y: 0.4, v: 0.8 };
  const b = pickSubject([], [body], 800, 450);
  check(b && Math.abs(b.x - 0.2) < 1e-9, 'reframe: no face, falls back to body points');
  check(pickSubject([], [], 800, 450) === null, 'reframe: nobody found gives null (the page centres)');
  const pts = Array.from({ length: 50 }, (_, i) => (i < 25 ? 0.3 : 0.7));
  const p = autoPath(pts, 0.5);
  let maxStep = 0; for (let i = 1; i < p.length; i++) maxStep = Math.max(maxStep, Math.abs(p[i] - p[i - 1]));
  check(maxStep < 0.1 && p[49] > 0.6 && p[10] < 0.35, 'reframe: a jump from 0.3 to 0.7 becomes a glide (biggest step ' + maxStep.toFixed(3) + ')');
  const gap = autoPath([0.4, null, null, null, 0.4], 0.5);
  check(gap.every((v) => Math.abs(v - 0.4) < 0.01), 'reframe: gaps hold the last position');
  const f = finalPath(p, 0.1, 5, [{ t: 2, c: 0.9 }]);
  check(Math.abs(f(2) - 0.9) < 1e-9 && Math.abs(f(0) - pathAt(p, 0.1, 0)) < 1e-9 && Math.abs(f(5) - pathAt(p, 0.1, 5)) < 1e-9, 'reframe: a keyframe pins the position and the ends follow the auto path');
  const w = cropWindow(1920, 1080, 9 / 16, 0.5);
  check(w.axis === 'x' && Math.abs(w.w - 607.5) < 0.01 && w.h === 1080 && Math.abs(w.x - 656.25) < 0.01, 'reframe: 16:9 to 9:16 window is 607.5 x 1080, centred at x 656.25');
  const e = cropWindow(1920, 1080, 9 / 16, 0.02);
  check(e.x === 0, 'reframe: window stays inside the picture at the edge');
  const t = cropWindow(320, 400, 1, 0.25);
  check(t.axis === 'y' && t.h === 320 && Math.abs(t.y - 0) < 1e-9, 'reframe: portrait to square pans up and down');
}
// --- face-retouch
{
  const W = 80, H = 60, rnd = (() => { let s = 7; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); })();
  const mk = (f) => { const d = new Uint8ClampedArray(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = f(x, y), i = (y * W + x) * 4; d[i] = v[0]; d[i + 1] = v[1]; d[i + 2] = v[2]; d[i + 3] = 255; } return { data: d, width: W, height: H }; };
  const noisy = mk((x, y) => { const n = (rnd() - 0.5) * 24; return x < 40 ? [200 + n, 150 + n, 130 + n] : [60 + n, 60 + n, 60 + n]; });
  const orig = new Uint8ClampedArray(noisy.data);
  const sd = (img, x0, x1) => { let s = 0, s2 = 0, n = 0; for (let y = 5; y < H - 5; y++) for (let x = x0; x < x1; x++) { const v = img.data[(y * W + x) * 4]; s += v; s2 += v * v; n++; } return Math.sqrt(s2 / n - (s / n) ** 2); };
  const before = sd(noisy, 8, 30), mask = new Float32Array(W * H).fill(1);
  smoothSkin(noisy, mask, { amount: 1, texture: 0.2, radius: 4 });
  const after = sd(noisy, 8, 30);
  check(after < before * 0.6, 'retouch: smoothing flattens noisy skin (spread ' + before.toFixed(1) + ' to ' + after.toFixed(1) + ')');
  const edgeL = noisy.data[(30 * W + 36) * 4], edgeR = noisy.data[(30 * W + 44) * 4];
  check(edgeL - edgeR > 100, 'retouch: a strong edge between light and dark stays sharp (' + edgeL + ' vs ' + edgeR + ')');
  const off = mk(() => [100, 100, 100]); off.data.set(orig);
  smoothSkin(off, new Float32Array(W * H), { amount: 1, texture: 0, radius: 4 });
  check(off.data.every((v, i) => v === orig[i]), 'retouch: nothing changes outside the skin mask');
  const keep = mk((x, y) => { const n = (rnd() - 0.5) * 24; return [200 + n, 150 + n, 130 + n]; }); const o2 = sd(keep, 8, 70);
  smoothSkin(keep, mask, { amount: 1, texture: 1, radius: 4 });
  check(sd(keep, 8, 70) > 0.25 * o2, 'retouch: texture 1 keeps some fine detail');
  // heal a dark spot on flat skin
  const skin = mk(() => [200, 150, 130]);
  for (let y = 28; y < 33; y++) for (let x = 38; x < 43; x++) { const i = (y * W + x) * 4; skin.data[i] = 120; skin.data[i + 1] = 70; skin.data[i + 2] = 60; }
  const ok = healSpot(skin, 40, 30, 5);
  const c = (30 * W + 40) * 4;
  check(ok && Math.abs(skin.data[c] - 200) < 8 && Math.abs(skin.data[c + 1] - 150) < 8, 'retouch: a dark spot on flat skin is healed (' + skin.data[c] + ',' + skin.data[c + 1] + ')');
  check(healSpot(skin, -5, 10, 5) === false, 'retouch: a tap outside the picture does nothing');
  // teeth: yellowish tooth gets whiter, lip red stays
  const mouth = mk((x) => (x < 40 ? [225, 205, 150] : [190, 60, 70]));
  const mm = new Float32Array(W * H).fill(1);
  whitenTeeth(mouth, mm, 1);
  const t = mouth.data.slice((30 * W + 20) * 4, (30 * W + 20) * 4 + 3), l = mouth.data.slice((30 * W + 60) * 4, (30 * W + 60) * 4 + 3);
  check(t[2] - 150 > 20 && l[0] === 190 && l[1] === 60, 'retouch: yellow tooth loses its yellow, red lip is untouched (' + [...t] + ' / ' + [...l] + ')');
  const eye = mk(() => [90, 70, 50]); const im = new Float32Array(W * H).fill(1);
  brightenEyes(eye, im, new Float32Array(W * H), 1);
  check(eye.data[0] > 100, 'retouch: iris gets lighter (' + eye.data[0] + ')');
  const poly = polygonMask([{ x: 0.25, y: 0.25 }, { x: 0.75, y: 0.25 }, { x: 0.75, y: 0.75 }, { x: 0.25, y: 0.75 }], 80, 60);
  check(poly.reduce((a, b) => a + b, 0) === 40 * 30 && poly[30 * 80 + 40] === 1 && poly[0] === 0, 'retouch: polygon mask fills a 40 x 30 box');
}
// --- sky-replacement
{
  const W = 120, H = 90;
  const mk = (f) => { const d = new Uint8ClampedArray(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = f(x, y), i = (y * W + x) * 4; d[i] = v[0]; d[i + 1] = v[1]; d[i + 2] = v[2]; d[i + 3] = 255; } return { data: d, width: W, height: H }; };
  let seed = 3; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  // top 45 rows: blue gradient sky; below: noisy green and brown ground; a blue wall at the bottom-left that is NOT connected to the sky
  const photo = mk((x, y) => y < 40 ? [60 + y, 130 + y, 225] : (x < 20 && y > 70 ? [40, 80, 200] : [50 + rnd() * 70, 90 + rnd() * 80, 30 + rnd() * 50]));
  const m = detectSky(photo, 50);
  const cov = coverage(m);
  check(cov > 0.38 && cov < 0.5, 'sky: finds the sky, about 44% of the picture (' + (cov * 100).toFixed(1) + '%)');
  check(m[5 * W + 60] > 0.95 && m[75 * W + 60] < 0.05, 'sky: sky pixel is in, ground pixel is out');
  check(m[80 * W + 10] < 0.05, 'sky: a blue patch not connected to the top is not taken');
  const white = mk((x, y) => (y < 30 ? [235, 238, 240] : [90 + rnd() * 80, 70 + rnd() * 80, 60 + rnd() * 60]));
  const mw = detectSky(white, 50);
  check(coverage(mw) > 0.25, 'sky: a white cloudy sky is found too (' + (coverage(mw) * 100).toFixed(1) + '%)');
  const none = mk(() => [90 + rnd() * 100, 60 + rnd() * 90, 40 + rnd() * 60]);
  check(coverage(detectSky(none, 50)) < 0.05, 'sky: a textured picture with no sky gives almost nothing');
  const st = applyStrokes(m, W, H, [{ x: 0.5, y: 0.8, r: 0.1, add: true }, { x: 0.5, y: 0.1, r: 0.1, add: false }]);
  check(st[72 * W + 60] > 0.95 && st[9 * W + 60] < 0.05 && st[5 * W + 5] > 0.9, 'sky: brush adds sky where painted and removes it where erased');
  for (const k of ['clear', 'sunset', 'golden', 'overcast', 'night']) {
    const s = drawSky(k, 64, 64, 2);
    check(s.data.length === 64 * 64 * 4 && s.data[3] === 255, 'sky: built-in "' + k + '" sky is drawn');
  }
  const night = drawSky('night', 160, 120, 1), day = drawSky('clear', 160, 120, 1);
  const mean = (im) => { let s = 0; for (let i = 0; i < im.data.length; i += 4) s += im.data[i] + im.data[i + 1] + im.data[i + 2]; return s / (im.data.length / 4 * 3); };
  check(mean(night) < 60 && mean(day) > 120, 'sky: night is dark (' + mean(night).toFixed(0) + ') and clear day is bright (' + mean(day).toFixed(0) + ')');
  const full = new Float32Array(W * H).fill(0); for (let i = 0; i < W * 40; i++) full[i] = 1;
  const nightSky = drawSky('night', W, H, 1);
  const r0 = composeSky(photo, nightSky, full, { match: 0 }), r1 = composeSky(photo, nightSky, full, { match: 1 });
  const gi = (80 * W + 60) * 4;
  check(r0.out.data[gi] === photo.data[gi] && r0.out.data[5 * 4] === nightSky.data[5 * 4], 'sky: match 0 changes only the sky');
  check(r1.out.data[gi + 1] < photo.data[gi + 1] * 0.7 && r1.gain < 0.7, 'sky: match 1 darkens the ground under a night sky (gain ' + r1.gain.toFixed(2) + ')');
  check(composeSky(photo, nightSky, new Float32Array(W * H), { match: 1 }).gain === 1, 'sky: no sky found means no relight');
}
// --- ai-noise-removal (framing and mixing; the network itself runs in the browser test)
{
  // A fake RNNoise: answers one frame late and halves the level, like the real one lags by one frame.
  let prev = new Float32Array(FRAME);
  const fake = (frame) => { const keep = frame.slice(); frame.set(prev.map((v) => v * 0.5)); prev = keep; return 0.9; };
  const x = new Float32Array(48000 + 123); for (let i = 0; i < x.length; i++) x[i] = Math.sin(i * 0.05) * 0.4;
  const r = await denoiseChannel(x, fake);
  let err = 0; for (let i = 0; i < x.length; i++) err = Math.max(err, Math.abs(r.out[i] - x[i] * 0.5));
  check(r.out.length === x.length && err < 1e-6, 'noise: output has the input length and lines up with it (max error ' + err.toExponential(1) + ')');
  check(r.speech.length === Math.ceil(x.length / FRAME) && speechShare(r.speech) === 1, 'noise: one speech value per frame');
  let calls = 0; const stopped = await denoiseChannel(new Float32Array(48000 * 3), () => 0, async () => { calls++; return true; });
  check(stopped === null && calls === 1, 'noise: cancel stops the work');
  const e = await denoiseChannel(new Float32Array(0), () => 0);
  check(e.out.length === 0, 'noise: an empty sound gives an empty result');
  const dry = Float32Array.from([1, 1, 1]), wet = Float32Array.from([0, 0, 0]);
  check(mixDryWet(dry, wet, 0.25)[0] === 0.75 && mixDryWet(dry, wet, 1)[1] === 0 && mixDryWet(dry, wet, 0)[2] === 1 && mixDryWet(dry, wet, 9)[0] === 0, 'noise: mix 0 is the original, 1 is cleaned, beyond is clamped');
  const n = new Float32Array(48000 * 2); for (let i = 0; i < n.length; i++) n[i] = (((i * 7919) % 1000) / 1000 - 0.5) * 0.02;
  for (let i = 24000; i < 72000; i++) n[i] += Math.sin(i * 0.1) * 0.5;
  const fl = noiseFloorDb(n, 48000);
  check(fl < -35 && fl > -60, 'noise: background level of hiss under a loud voice reads between -60 and -35 dBFS (' + fl.toFixed(1) + ')');
  check(noiseFloorDb(new Float32Array(10), 48000) === -120 && noiseFloorDb(new Float32Array(48000), 48000) <= -100, 'noise: silence reads very low, too short reads -120');
}
// --- best-frame-picker
{
  const W = 64, H = 64, sharp = new Float32Array(W * H), blur = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { sharp[y * W + x] = x < 32 ? 40 : 220; blur[y * W + x] = 40 + 180 * Math.min(1, Math.max(0, (x - 24) / 16)); }
  const a = laplacianVariance(sharp, W, H), b = laplacianVariance(blur, W, H);
  check(a > b * 3 && b > 0, 'frames: a hard edge scores far sharper than a soft one (' + a.toFixed(0) + ' vs ' + b.toFixed(0) + ')');
  check(laplacianVariance(new Float32Array(W * H).fill(100), W, H) === 0 && laplacianVariance(new Float32Array(4), 2, 2) === 0, 'frames: a flat picture and a tiny one have no sharpness');
  const ex = exposureOf(Float32Array.from([0, 0, 255, 128]));
  check(Math.abs(ex.mean - 95.75) < 1e-6 && ex.clipped === 0.75, 'frames: mean and clipped share are worked out (mean ' + ex.mean + ', clipped ' + ex.clipped + ')');
  check(grayOf(Uint8ClampedArray.from([255, 255, 255, 255]))[0] > 254.9, 'frames: white is 255');
  const ms = [
    { t: 0, sharp: 100, mean: 130, contrast: 60, clipped: 0, face: 0.12, eyesOpen: 0.95, smile: 0.7 },
    { t: 0.25, sharp: 98, mean: 130, contrast: 60, clipped: 0, face: 0.12, eyesOpen: 0.95, smile: 0.7 },
    { t: 2, sharp: 100, mean: 130, contrast: 60, clipped: 0, face: 0.12, eyesOpen: 0.1, smile: 0.7 },
    { t: 3, sharp: 20, mean: 130, contrast: 60, clipped: 0, face: 0.12, eyesOpen: 0.95, smile: 0.7 },
    { t: 4, sharp: 100, mean: 30, contrast: 10, clipped: 0.5, face: 0.12, eyesOpen: 0.95, smile: 0.7 },
    { t: 5, sharp: 100, mean: 130, contrast: 60, clipped: 0, face: 0 },
  ];
  const sc = scoreFrames(ms);
  check(sc[0].score >= 95 && sc[2].score < sc[0].score - 10 && sc[3].score < sc[0].score - 20 && sc[4].score < sc[0].score - 15 && sc[5].score < sc[0].score - 20, 'frames: closed eyes, blur, darkness and no face all lower the score (' + sc.map((s) => s.score) + ')');
  check(sc[0].why.includes('eyes open') && sc[0].why.includes('smiling') && sc[3].why.includes('soft or blurry') && sc[5].why.includes('no face'), 'frames: the reasons are listed (' + sc[0].why.join(', ') + ')');
  const top = topFrames(sc, 3, 1);
  check(top.length === 3 && Math.abs(top[0].t - top[1].t) >= 1, 'frames: the top picks are at least 1 s apart (' + top.map((x) => x.t) + ')');
  const noFace = scoreFrames(ms.map((m) => ({ ...m, face: 0, eyesOpen: undefined, smile: undefined })));
  check(noFace[0].score === noFace[2].score && noFace[0].score > 95, 'frames: with no face anywhere only sharpness and light count (' + noFace[0].score + ')');
  check(scoreFrames([]).length === 0 && topFrames([], 10, 1).length === 0, 'frames: no frames, no result');
  const e = expressionOf({ eyeBlinkLeft: 0.9, eyeBlinkRight: 0.2, mouthSmileLeft: 0.6, mouthSmileRight: 0.4 });
  check(Math.abs(e.eyesOpen - 0.1) < 1e-9 && Math.abs(e.smile - 0.5) < 1e-9, 'frames: expression scores become eyes open 0.1 and smile 0.5');
}
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
process.exit(fails ? 1 : 0);
