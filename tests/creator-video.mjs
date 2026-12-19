// Checks for the creator video kit: src/lib/video/fx.ts (grade, LUTs, chroma key, effects), textfx.ts (wrapping,
// animation timing, karaoke word), frames.ts (fitting, time maps, limiter) and src/lib/audio/duck.ts (auto-ducking).
// Run with `node tests/creator-video.mjs`.
import { applyGrade, gradeTables, parseCube, lutLookup, bakeLut, applyLut, keyAlpha, chromaKey, guessKey, rgbSplit, blackWhite, grain, vignette, vhs, glitch, rng, EFFECTS } from '../src/lib/video/fx.ts';
import { wrapLines, animState, activeWord, cuesAt } from '../src/lib/video/textfx.ts';
import { fitRect, sourceTime, limit, frameTimes } from '../src/lib/video/frames.ts';
import { loopPlan, loopPcm } from '../src/lib/video/loop.ts';
import { watermarkBox, progressAt, countdown, wipeAt, splitBoxes, pipBox } from '../src/lib/video/overlay.ts';
import { levels, speechMask, duckGain, duckMix } from '../src/lib/audio/duck.ts';

let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) { fails++; console.log('FAIL  ' + msg); } };
const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol;
const px = (w, h, rgba) => { const d = new Uint8ClampedArray(w * h * 4); for (let i = 0; i < w * h; i++) d.set(rgba, i * 4); return { data: d, width: w, height: h }; };

// --- Grade: an empty grade leaves every value as it is; exposure +1 stop doubles mid values; saturation -1 is grey.
{
  const t = gradeTables({});
  check(t.every((tab) => tab.every((v, i) => v === i)), 'grade: identity tables');
  const p = px(2, 1, [100, 50, 20, 255]); applyGrade(p, { exposure: 1 });
  check(p.data[0] === 200 && p.data[1] === 100 && p.data[2] === 40, `grade: +1 stop doubles (${p.data.slice(0, 3)})`);
  const q = px(1, 1, [200, 100, 50, 255]); applyGrade(q, { saturation: -1 });
  const L = 0.2126 * 200 + 0.7152 * 100 + 0.0722 * 50;
  check([0, 1, 2].every((c) => Math.abs(q.data[c] - L) <= 1), `grade: saturation -1 is grey ${L.toFixed(1)} (${q.data.slice(0, 3)})`);
  const w = px(1, 1, [128, 128, 128, 255]); applyGrade(w, { temperature: 1 });
  check(w.data[0] > 128 && w.data[2] < 128, 'grade: warm adds red, takes blue');
  const c = px(1, 1, [200, 200, 200, 255]); applyGrade(c, { contrast: 0.5 });
  check(c.data[0] > 200, 'grade: more contrast makes light lighter');
}

// --- LUTs: an identity 2x2x2 cube changes nothing; an inverting cube inverts; a size mismatch is reported.
{
  const ident = 'TITLE "id"\nLUT_3D_SIZE 2\n0 0 0\n1 0 0\n0 1 0\n1 1 0\n0 0 1\n1 0 1\n0 1 1\n1 1 1\n';
  const l = parseCube(ident);
  check(l.size === 2 && l.title === 'id', 'lut: header read');
  const o = lutLookup(l, 0.3, 0.6, 0.9);
  check(near(o[0], 0.3) && near(o[1], 0.6) && near(o[2], 0.9), `lut: identity trilinear (${o})`);
  const inv = 'LUT_3D_SIZE 2\n' + [[1, 1, 1], [0, 1, 1], [1, 0, 1], [0, 0, 1], [1, 1, 0], [0, 1, 0], [1, 0, 0], [0, 0, 0]].map((r) => r.join(' ')).join('\n');
  const li = parseCube(inv), p = px(1, 1, [255, 0, 51, 255]);
  applyLut(p, bakeLut(li), 1);
  check(Math.abs(p.data[0] - 0) <= 1 && Math.abs(p.data[1] - 255) <= 1 && Math.abs(p.data[2] - 204) <= 2, `lut: invert (${p.data.slice(0, 3)})`);
  const half = px(1, 1, [255, 0, 51, 255]); applyLut(half, bakeLut(li), 0.5);
  check(Math.abs(half.data[0] - 128) <= 2, `lut: 50% strength blends (${half.data[0]})`);
  let msg = ''; try { parseCube('LUT_3D_SIZE 3\n0 0 0\n'); } catch (e) { msg = e.message; }
  check(/27 colour rows but has 1/.test(msg), `lut: short file reported (${msg})`);
  let msg2 = ''; try { parseCube('hello'); } catch (e) { msg2 = e.message; }
  check(/does not look like a 3D/.test(msg2), 'lut: not a cube reported');
  const big = parseCube('LUT_3D_SIZE 3\nDOMAIN_MIN 0 0 0\nDOMAIN_MAX 1 1 1\n' + Array.from({ length: 27 }, (_, i) => [(i % 3) / 2, (Math.floor(i / 3) % 3) / 2, Math.floor(i / 9) / 2].join(' ')).join('\n'));
  const o3 = lutLookup(big, 0.25, 0.75, 0.1);
  check(near(o3[0], 0.25) && near(o3[1], 0.75) && near(o3[2], 0.1), 'lut: 3-point identity with domain lines');
}

// --- Chroma key: pure screen green is removed, skin tone kept, near-green edge partly see-through; spill pulls green down.
{
  const K = { r: 0, g: 177, b: 64, similarity: 0.4, smoothness: 0.2, spill: 0.6 };
  check(keyAlpha(0, 177, 64, K) === 1, 'key: screen colour removed');
  check(keyAlpha(30, 160, 60, K) === 1, 'key: darker green (shadow on screen) removed');
  check(keyAlpha(224, 172, 140, K) === 0, 'key: skin tone kept');
  check(keyAlpha(255, 255, 255, K) === 0, 'key: white shirt kept');
  const mids = [[60, 150, 90], [80, 140, 100], [100, 140, 110]].map(([r, g, b]) => keyAlpha(r, g, b, K));
  check(mids.some((a) => a > 0 && a < 1) || mids.every((a, i, s) => i === 0 || a <= s[i - 1]), `key: soft edge (${mids.map((a) => a.toFixed(2))})`);
  const p = px(2, 1, [0, 177, 64, 255]); p.data.set([200, 220, 150, 255], 4);
  chromaKey(p, K);
  check(p.data[3] === 0 && p.data[7] === 255, 'key: alpha set per pixel');
  check(p.data[5] < 220, `key: green spill reduced on kept pixel (${p.data[5]})`);
  const img = px(20, 20, [10, 180, 70, 255]);
  const g = guessKey(img);
  check(g.g > 150 && g.r < 40, `key: guess finds the green (${JSON.stringify(g)})`);
  const blue = px(20, 20, [20, 60, 200, 255]);
  check(guessKey(blue).b > 150, 'key: guess finds a blue screen');
}

// --- Effects run on a small picture without throwing, keep its size, and are repeatable with the same time.
{
  for (const [k, e] of Object.entries(EFFECTS)) {
    const a = px(32, 18, [120, 90, 60, 255]), b = px(32, 18, [120, 90, 60, 255]);
    for (let i = 0; i < a.data.length; i += 4) { a.data[i] = b.data[i] = i % 255; }
    e.run(a, 1.23, 0.8, 1); e.run(b, 1.23, 0.8, 1);
    check(a.data.length === 32 * 18 * 4 && a.data.every((v, i) => v === b.data[i]), `effect ${k}: repeatable`);
  }
  const p = px(10, 1, [0, 0, 0, 255]); p.data[5 * 4] = 255; p.data[5 * 4 + 2] = 255;
  rgbSplit(p, 2);
  check(p.data[7 * 4] === 255 && p.data[3 * 4 + 2] === 255, 'rgb split: red moves right, blue left');
  const bw = px(1, 1, [255, 0, 0, 255]); blackWhite(bw, 1);
  check(bw.data[0] === bw.data[1] && bw.data[1] === bw.data[2], 'black and white: equal channels');
  const v = px(21, 21, [200, 200, 200, 255]); vignette(v, 1);
  check(v.data[(10 * 21 + 10) * 4] === 200 && v.data[0] < 60, `vignette: centre kept, corner dark (${v.data[0]})`);
  const r1 = rng(5), r2 = rng(5);
  check(r1() === r2() && r1() < 1, 'rng: repeatable');
  const gr = px(50, 50, [128, 128, 128, 255]); grain(gr, 0.2, 3);
  let mean = 0; for (let i = 0; i < gr.data.length; i += 4) mean += gr.data[i]; mean /= 2500;
  check(Math.abs(mean - 128) < 3, `grain: average brightness unchanged (${mean.toFixed(1)})`);
}

// --- Text layout.
{
  const m = (s) => s.length * 10;
  check(JSON.stringify(wrapLines('one two three four', 100, m)) === '["one two","three four"]', `wrap: two lines (${JSON.stringify(wrapLines('one two three four', 100, m))})`);
  check(JSON.stringify(wrapLines('a\nb', 100, m)) === '["a","b"]', 'wrap: keeps line breaks');
  const long = wrapLines('abcdefghijklmnop', 50, m);
  check(long.every((l) => m(l) <= 50) && long.join('') === 'abcdefghijklmnop', `wrap: cuts a long word (${long})`);
  check(wrapLines('', 50, m).length === 1, 'wrap: empty text is one empty line');
  check(animState('pop', 0, 2).alpha === 0 && animState('pop', 1, 2).scale === 1, 'anim: pop starts invisible, ends full size');
  check(near(animState('fade', 1.95, 2).alpha, 1 - Math.pow(1 - 0.05 / 0.3, 3), 1e-9), 'anim: fade out at the end');
  check(animState('typewriter', 0.6, 2).shown === 0.5, 'anim: typewriter half-way at 30% of the time');
  check(activeWord(4, 0.99, 2) === 1 && activeWord(4, 1.99, 2) === 3, 'karaoke: even spread');
  check(activeWord(3, 0.5, 3, [0, 0.4, 2]) === 1 && activeWord(3, 0.1, 3, [0.2, 0.4, 2]) === -1, 'karaoke: timed words');
  check(cuesAt([{ start: 0, end: 1, text: 'a' }, { start: 1, end: 2, text: 'b' }], 1).map((c) => c.text).join() === 'b', 'cues: end is exclusive');
}

// --- Frames: fitting and time maps.
{
  const c = fitRect(1920, 1080, 1080, 1920, 'contain');
  check(near(c.w, 1080) && near(c.h, 607.5) && near(c.y, (1920 - 607.5) / 2), `fit: contain wide in tall (${JSON.stringify(c)})`);
  const v = fitRect(1920, 1080, 1080, 1920, 'cover', 0, 0.5);
  check(near(v.h, 1920) && near(v.w, 3413.333333, 1e-3) && v.x === 0, 'fit: cover with focus left');
  const o = { start: 2, end: 6, spec: {} };
  check(sourceTime(o, 0) === 2 && sourceTime(o, 3.9) === 5.9 && sourceTime(o, 4) === null, 'time: forward map and end');
  const r = { start: 2, end: 6, spec: { reverse: true } };
  check(near(sourceTime(r, 0), 6 - 1e-4) && near(sourceTime(r, 3), 3 - 1e-4), 'time: reverse map');
  check(sourceTime({ start: 0, end: 1, spec: { time: (t) => t * 2 } }, 3) === 6, 'time: custom map');
  const pcm = [Float32Array.from([0.5, -2]), Float32Array.from([1, 0])];
  check(near(limit(pcm), 20 * Math.log10(2), 1e-6) && pcm[0][1] === -1, 'limit: turns down a clipping mix');
  check(frameTimes(3, 30)[2] === 2 / 30, 'frames: times');
}

// --- Ducking: music drops 14 dB while a voice speaks and comes back afterwards.
{
  const rate = 8000, len = rate * 4, voice = [new Float32Array(len)];
  for (let i = rate; i < rate * 2; i++) voice[0][i] = 0.3 * Math.sin(2 * Math.PI * 200 * i / rate);
  const lv = levels(voice, rate, 0.05);
  check(lv[30] > -20 && lv[2] < -100, 'duck: levels see speech and silence');
  const mask = speechMask(lv, 0.05, 26, 0.3);
  check(mask[30] === 1 && mask[5] === 0 && mask[44] === 1 && mask[60] === 0, `duck: speech mask with hold (${mask[44]}, ${mask[60]})`);
  const g = duckGain(voice, rate, len, { duckDb: -14, attack: 0.1, release: 0.4 });
  const db = (x) => 20 * Math.log10(x);
  check(near(db(g[Math.round(rate * 0.5)]), 0, 1e-6), 'duck: full level before speech');
  check(near(db(g[Math.round(rate * 1.5)]), -14, 1e-3), `duck: -14 dB under speech (${db(g[rate * 1.5]).toFixed(2)})`);
  check(near(db(g[Math.round(rate * 3.5)]), 0, 1e-6), 'duck: back up after speech');
  const mid = db(g[Math.round(rate * 1.05)]);
  check(mid < 0 && mid > -14, `duck: smooth ramp down (${mid.toFixed(2)} dB at 50 ms)`);
  const music = [new Float32Array(rate).fill(0.1)];
  const { mix } = duckMix(voice, music, rate, { loop: true, fadeOut: 0 });
  check(near(mix[0][Math.round(rate * 3.5)], 0.1, 1e-6), 'duck: music loops to fill the video');
  check(mix[1].length === len, 'duck: stereo out, same length');
}


// --- Loops: 4 s clip, 1 s blend -> 3 s loop; the frame after the end is the frame at the start.
{
  const p = loopPlan(4, 1, 2);
  check(p.len === 3 && p.total === 6, 'loop: length and repeats');
  check(p.main(0) === 1 && p.head(0) === null && p.mix(0) === 0, 'loop: starts at the blend point');
  check(near(p.main(2.999), 3.999, 1e-9) && near(p.head(2.999), 0.999, 1e-9) && near(p.mix(2.999), 0.999, 1e-9), 'loop: end shows the start fully faded in');
  check(p.main(3) === 1 && near(p.main(4.5), 2.5), 'loop: repeats');
  check(loopPlan(1, 2).fade === 1 / 3, 'loop: blend capped at a third of the clip');
  const rate = 10, ch = Float32Array.from({ length: 40 }, (_, i) => i);
  const out = loopPcm([ch], rate, p)[0];
  check(out.length === 60 && out[0] === 10 && out[30] === 10, 'loop: sound repeats from the blend point');
  check(near(out[29], 39 * Math.cos(0.9 * Math.PI / 2) + 9 * Math.sin(0.9 * Math.PI / 2), 1e-4), 'loop: equal-power blend at the join');
}

// --- Overlay placement.
{
  const b = watermarkBox('br', 0, 1080, 1920, 200, 100, 40);
  check(b.x === 840 && b.y === 1780, `overlay: bottom-right box (${b.x}, ${b.y})`);
  check(watermarkBox('move', 7, 100, 100, 10, 10, 0).corner === 'tl' && watermarkBox('move', 25, 100, 100, 10, 10, 0).corner === 'br', 'overlay: moving watermark hops corners every 6 s');
  check(watermarkBox('c', 0, 100, 50, 20, 10, 5).x === 40, 'overlay: centred');
  check(progressAt(5, 10) === 0.5 && progressAt(12, 10) === 1 && progressAt(1, 0) === 0, 'progress: share played');
  check(countdown(0, 75) === '1:15' && countdown(74.2, 75) === '0:01' && countdown(75, 75) === '0:00', 'progress: countdown');
  check(wipeAt(0, 10) === 0 && wipeAt(5, 10) === 1 && wipeAt(9.5, 10) === 0.5 && near(wipeAt(2.5, 10), 0.5, 1e-9), 'before/after: wipe path');
  const lr = splitBoxes('lr', 1080, 1920, 8);
  check(lr[0].w === 536 && lr[1].x === 544, 'split: side by side with a gap');
  const tb = splitBoxes('tb', 1080, 1920, 0);
  check(tb[1].y === 960 && tb[1].h === 960, 'split: top and bottom halves');
  const pp = pipBox('br', 1920, 1080, 0.3, 16 / 9, 30, false);
  check(near(pp.w, 576) && near(pp.h, 324) && near(pp.x, 1314) && near(pp.y, 726), 'pip: bottom-right 30% box');
  check(pipBox('tl', 1000, 1000, 0.2, 2, 10, true).h === 200, 'pip: round bubble is square');
}

console.log(fails ? `creator-video: ${fails} of ${n} checks FAILED` : `creator-video: all ${n} checks pass`);
process.exit(fails ? 1 : 0);
