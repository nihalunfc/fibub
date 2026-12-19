// Checks for the creator batch 8 libraries (src/lib/creator/): caption-styler, silence-cutter, speed-ramp, zoom-video,
// video-transitions, podcast-clip-maker. Run with `node tests/creator-b8.mjs`.
import { makePieces, piecesAt, plainText, styleOf, LOOKS } from '../src/lib/creator/caption-styler.ts';
import { levelsDb, speechLevel, findCuts, keptSegs, segsLength, sourceAt, joinSegs, peaks } from '../src/lib/creator/silence-cutter.ts';
import { speedAt, buildTable, srcAt, outAt, freezeShowing, presetKeys, rampAudio } from '../src/lib/creator/speed-ramp.ts';
import { camAt, shakeAt, cropAt, presetCams } from '../src/lib/creator/zoom-video.ts';
import { layout, stateAt, clipTime, gainAt, mixClips } from '../src/lib/creator/video-transitions.ts';
import { fft, barLevels, pulseAt, layoutFor } from '../src/lib/creator/podcast-clip-maker.ts';

let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) { fails++; console.log('FAIL  ' + msg); } };
const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol;

// --- Caption styler
{
  const srt = '1\n00:00:01,000 --> 00:00:03,000\nOne two three four five\n\n2\n00:00:03,500 --> 00:00:04,500\n<i>Hello</i> {\\an8}there\n';
  const p = makePieces(srt, 4);
  check(p.length === 3, `caption: 5 words with max 4 -> 2 pieces + 1 cue (${p.length})`);
  check(p[0].text === 'One two three' && p[1].text === 'four five', `caption: even pieces 3 + 2 (${p[0].text} | ${p[1].text})`);
  check(near(p[0].start, 1) && near(p[0].end, 2.2) && near(p[1].start, 2.2) && near(p[1].end, 3), `caption: pieces share the cue time (${p[0].end}, ${p[1].end})`);
  check(p[0].words.length === 3 && near(p[0].words[1], 0.4) && near(p[0].words[2], 0.8), `caption: words start 0.4 s apart (${p[0].words})`);
  check(p[2].text === 'Hello there', `caption: markup removed (${p[2].text})`);
  check(makePieces(srt, 1).length === 7 && makePieces(srt, 0).length === 7, 'caption: max words 1 (or 0 -> 1) gives a piece per word');
  check(piecesAt(p, 2.5).length === 1 && piecesAt(p, 3.2).length === 0, 'caption: only the piece on screen is found');
  check(makePieces('WEBVTT\n\n00:01.000 --> 00:02.000\nHi there\n', 4).length === 1 && makePieces('', 4).length === 0 && makePieces('junk', 4).length === 0, 'caption: WebVTT works, empty and junk give nothing');
  check(plainText('a\nb &amp; c') === 'a b & c', 'caption: line breaks and entities');
  check(styleOf('karaoke', { size: 50, highlight: '#ff0000' }).highlight === '#ff0000' && styleOf('boxed', { size: 40 }).box && !styleOf('pop', { size: 40 }).box && Object.keys(LOOKS).length === 6, 'caption: styles take the chosen colours');
}

// --- Silence cutter: 1 s tone, 1 s silence, 0.5 s tone, 0.5 s silence at 8 kHz
{
  const rate = 8000, x = new Float32Array(rate * 3);
  const tone = (a, b) => { for (let i = a * rate; i < b * rate; i++) x[i] = 0.5 * Math.sin(i * 0.3); };
  tone(0, 1); tone(2, 2.5);
  const db = levelsDb(x, rate, 0.02), sp = speechLevel(db);
  check(near(sp, 20 * Math.log10(0.5 / Math.SQRT2), 0.5), `silence: speech level about -9 dB (${sp.toFixed(1)})`);
  check(db[10] > -12 && db[75] < -90, 'silence: tone loud, gap very quiet');
  const cuts = findCuts(db, 0.02, sp, 30, 0.4, 0.1, 3);
  check(cuts.length === 2 && near(cuts[0].start, 1.1, 0.03) && near(cuts[0].end, 1.9, 0.03), `silence: first pause 1.0-2.0 s keeps 0.1 s each side (${JSON.stringify(cuts)})`);
  check(near(cuts[1].start, 2.6, 0.03) && near(cuts[1].end, 3, 0.001), 'silence: pause at the end is cut to the end');
  check(findCuts(db, 0.02, sp, 30, 1.5, 0.1, 3).length === 0, 'silence: min pause 1.5 s ignores 1 s and 0.5 s pauses');
  check(findCuts(db, 0.02, sp, 30, 0.4, 0.6, 3).length === 0, 'silence: keeping 0.6 s each side leaves nothing to cut');
  const on = [true, false], segs = keptSegs(cuts, on, 3);
  check(segs.length === 2 && near(segs[0].end, 1.1, 0.03) && near(segs[1].start, 1.9, 0.03) && near(segs[1].end, 3, 1e-9), 'silence: unticked cut stays in the video');
  check(near(segsLength(keptSegs(cuts, [true, true], 3)) + 0.8 + 0.4, 3, 0.07), 'silence: kept + cut = whole');
  check(near(sourceAt(segs, 1.2), 2.0, 0.04) && sourceAt(segs, segsLength(segs) + 0.1) === null, 'silence: output time maps past the cut');
  const joined = joinSegs([x], rate, keptSegs(cuts, [true, true], 3), 0.01);
  check(joined[0].length === Math.round(segsLength(keptSegs(cuts, [true, true], 3)) * rate) || Math.abs(joined[0].length - segsLength(keptSegs(cuts, [true, true], 3)) * rate) < 4, 'silence: joined sound has exactly the kept length');
  let maxJump = 0; for (let i = 1; i < joined[0].length; i++) maxJump = Math.max(maxJump, Math.abs(joined[0][i] - joined[0][i - 1]));
  let srcJump = 0; for (let i = 1; i < x.length; i++) srcJump = Math.max(srcJump, Math.abs(x[i] - x[i - 1]));
  check(maxJump <= srcJump + 1e-6, `silence: no click at the joins (largest step ${maxJump.toFixed(2)} vs ${srcJump.toFixed(2)} in the source)`);
  check(peaks(x, 3)[0] > 0.45 && peaks(x, 3)[1] < 0.6 && peaks(x, 6)[3] === 0, 'silence: waveform peaks');
  check(speechLevel(new Float32Array(10).fill(-100)) === -70 && findCuts([], 0.02, -20, 30, 0.4, 0.1, 0).length === 0, 'silence: all quiet and empty edge cases');
}

// --- Speed ramp
{
  const keys = [{ t: 0, s: 1 }, { t: 2, s: 1 }, { t: 3, s: 0.5 }];
  check(near(speedAt(keys, 1, 0.5), 1) && near(speedAt(keys, 5, 0.5), 0.5) && near(speedAt(keys, 2.5, 1), 0.7071, 1e-3), `speed: holds, ends, mid-ramp is 0.71 (${speedAt(keys, 2.5, 1).toFixed(3)})`);
  check(speedAt([{ t: 0, s: 9 }], 1, 0.5) === 4 && speedAt([{ t: 0, s: 0.01 }], 1, 0.5) === 0.25 && speedAt([], 1, 1) === 1, 'speed: limited to 0.25x-4x');
  const t2 = buildTable([{ t: 0, s: 2 }], [], 10, 0.5);
  check(near(t2.duration, 5, 0.01) && near(srcAt(t2, 2.5), 5, 0.01), `speed: 2x of 10 s is 5 s (${t2.duration.toFixed(3)})`);
  const t4 = buildTable([{ t: 0, s: 0.5 }], [], 4, 0.5);
  check(near(t4.duration, 8, 0.01), `speed: 0.5x of 4 s is 8 s (${t4.duration.toFixed(3)})`);
  const tf = buildTable([{ t: 0, s: 1 }], [{ t: 2, hold: 1.5, text: 'Wow' }], 5, 0.5);
  check(near(tf.duration, 6.5, 0.01) && near(srcAt(tf, 2.5), 2, 1e-6) && near(srcAt(tf, 3.5), 2, 1e-6) && near(srcAt(tf, 4.0), 2.5, 0.01), `speed: freeze 1.5 s at 2 s holds the picture (${srcAt(tf, 3).toFixed(3)}, ${srcAt(tf, 4).toFixed(3)})`);
  check(freezeShowing(tf, 3)?.text === 'Wow' && freezeShowing(tf, 1) === null && freezeShowing(tf, 3.6) === null, 'speed: freeze text shows only while frozen');
  check(near(outAt(tf, 2, false), 2, 0.01) && near(outAt(tf, 2, true), 3.5, 0.01) && near(outAt(tf, 4), 4 + 1.5 - 0, 0.02), `speed: output time of source 2 s (${outAt(tf, 2, false).toFixed(2)}, ${outAt(tf, 2, true).toFixed(2)}, ${outAt(tf, 4).toFixed(2)})`);
  const slow = presetKeys('slowmid', 9);
  const tm = buildTable(slow, [], 9, 0.5);
  check(tm.duration > 9 && Math.min(...slow.map((k) => k.s)) === 0.3, `speed: slow-mo preset makes the clip longer (${tm.duration.toFixed(2)} s)`);
  const fast = buildTable(presetKeys('fastintro', 6), [], 6, 0.5);
  check(fast.duration < 6, `speed: fast intro preset makes it shorter (${fast.duration.toFixed(2)} s)`);
  const beat = presetKeys('beat', 8, 120, 0.5);
  check(beat.length > 6 && beat.every((k, i) => i === 0 || k.t > beat[i - 1].t) && beat.some((k) => k.s === 0.4), `speed: beat preset has ordered keys (${beat.length})`);
  // Sound: 2 s of 440 Hz at 8 kHz, 2x for the whole clip -> 1 s, same pitch; tape mode -> octave up
  const rate = 8000, snd = [Float32Array.from({ length: rate * 2 }, (_, i) => 0.5 * Math.sin((2 * Math.PI * 440 * i) / rate))];
  const tb = buildTable([{ t: 0, s: 2 }], [], 2, 0.5);
  const out = rampAudio(snd, rate, tb, 'keep-pitch');
  const zc = (x) => { let c = 0; for (let i = 1; i < x.length; i++) if (x[i - 1] < 0 && x[i] >= 0) c++; return c; };
  check(out[0].length === Math.round(1 * rate), `speed: sound is 1 s long (${out[0].length})`);
  const hz = (zc(out[0].subarray(2000, 6000)) / 4000) * rate;
  check(Math.abs(hz - 440) < 25, `speed: pitch kept at 440 Hz (${hz.toFixed(0)})`);
  const tape = rampAudio(snd, rate, tb, 'tape'), hz2 = (zc(tape[0].subarray(2000, 6000)) / 4000) * rate;
  check(Math.abs(hz2 - 880) < 40, `speed: tape mode doubles the pitch (${hz2.toFixed(0)})`);
  let peak = 0; for (const v of out[0].subarray(2000, 6000)) peak = Math.max(peak, Math.abs(v));
  check(peak > 0.4 && peak < 0.6, `speed: level stays about 0.5 across piece joins (${peak.toFixed(2)})`);
  const tfz = buildTable([{ t: 0, s: 1 }], [{ t: 1, hold: 0.5, text: '' }], 2, 0.5), of = rampAudio(snd, rate, tfz, 'keep-pitch');
  let hold = 0; for (let i = Math.round(1.05 * rate); i < Math.round(1.45 * rate); i++) hold = Math.max(hold, Math.abs(of[0][i]));
  check(of[0].length === Math.round(2.5 * rate) && hold < 1e-6, `speed: freeze is silent and the length is right (${of[0].length}, ${hold})`);
}

// --- Zoom
{
  const keys = [{ t: 0, zoom: 1, x: 0.5, y: 0.5, ease: 'linear' }, { t: 2, zoom: 4, x: 0.5, y: 0.5, ease: 'linear' }];
  check(near(camAt(keys, 1).zoom, 2, 1e-9) && camAt(keys, -1).zoom === 1 && camAt(keys, 9).zoom === 4 && camAt([], 1).zoom === 1, 'zoom: 1x to 4x is 2x halfway (log scale); holds outside');
  const snap = [{ t: 0, zoom: 1, x: 0.5, y: 0.5, ease: 'linear' }, { t: 1, zoom: 2, x: 0.5, y: 0.5, ease: 'snap' }];
  check(camAt(snap, 0.5).zoom > Math.pow(2, 0.5), 'zoom: snap ease gets there faster than an even one');
  const c = cropAt([{ t: 0, zoom: 2, x: 0, y: 0, ease: 'linear' }], [], 0, 1000, 500);
  check(c.x === 0 && c.y === 0 && c.w === 500 && c.h === 250, `zoom: focus at a corner is clamped inside (${JSON.stringify(c)})`);
  const d = cropAt([{ t: 0, zoom: 2, x: 0.5, y: 0.5, ease: 'linear' }], [], 0, 1000, 500);
  check(d.x === 250 && d.y === 125, 'zoom: centred crop');
  check(shakeAt([{ t: 1, dur: 0.5, power: 1 }], 0.9).extra === 0 && shakeAt([{ t: 1, dur: 0.5, power: 1 }], 1.01).extra > 0 && shakeAt([{ t: 1, dur: 0.5, power: 1 }], 1.6).dx === 0, 'zoom: shake only inside its time');
  const e = cropAt([{ t: 0, zoom: 1, x: 0.5, y: 0.5, ease: 'linear' }], [{ t: 0, dur: 1, power: 3 }], 0.05, 1000, 500);
  check(e.x >= 0 && e.y >= 0 && e.x + e.w <= 1000 + 1e-9 && e.y + e.h <= 500 + 1e-9 && e.zoom > 1, 'zoom: a shake never shows outside the picture');
  const pc = presetCams('punch', 10, 3);
  check(pc.cams.length >= 7 && pc.cams.every((k, i) => i === 0 || k.t >= pc.cams[i - 1].t) && pc.shakes.length === 0 && presetCams('impact', 10, 3).shakes.length >= 2, `zoom: punch preset (${pc.cams.length} keyframes)`);
  const kb = presetCams('kenburns', 8);
  check(kb.cams[0].x < kb.cams[1].x && presetCams('push', 8).cams[1].zoom === 1.25, 'zoom: Ken Burns drifts right; push-in goes to 1.25x');
}

// --- Transitions
{
  const L = layout([5, 4, 6], [{ kind: 'fade', dur: 1 }, { kind: 'slide', dur: 0.5 }]);
  check(near(L.total, 5 + 4 + 6 - 1 - 0.5) && near(L.start[1], 4) && near(L.start[2], 7.5), `transitions: timeline (${L.total}, ${L.start})`);
  check(layout([2, 2], [{ kind: 'fade', dur: 5 }]).trans[0] === 1 && layout([3, 3], [{ kind: 'cut', dur: 1 }]).trans[0] === 0 && layout([3], []).total === 3 && layout([], []).total === 0, 'transitions: long joins limited to half a clip; cut = 0; one clip; none');
  const s = stateAt(L, 4.5), s2 = stateAt(L, 2), s3 = stateAt(L, 8);
  check(s.join === 0 && near(s.p, 0.5) && s2.clip === 0 && s3.clip === 2, 'transitions: state in a join and in clips');
  check(clipTime(L, 1, 4.5) === 0.5 && clipTime(L, 1, 3) === null && clipTime(L, 1, 8.1) === null, 'transitions: clip times');
  check(near(gainAt(L, 0, 4.5), Math.cos(Math.PI / 4)) && near(gainAt(L, 1, 4.5), Math.sin(Math.PI / 4)) && gainAt(L, 1, 6) === 1, 'transitions: equal-power crossfade');
  const rate = 100, one = (v, sec) => [new Float32Array(sec * rate).fill(v), new Float32Array(sec * rate).fill(v)];
  const mix = mixClips([one(1, 5), one(1, 4), one(1, 6)], L, rate);
  let worst = 0; for (let i = 0; i < mix[0].length; i += 10) worst = Math.max(worst, Math.abs(mix[0][i]) - 1);
  check(mix[0].length === Math.ceil(L.total * rate) && worst < 0.42 && mix[0][0] === 1, `transitions: mixed sound has the timeline's length, no big bump (${worst.toFixed(2)})`);
}

// --- Podcast clips
{
  const N = 8, re = new Float64Array(N).map((_, i) => Math.cos((2 * Math.PI * 2 * i) / N)), im = new Float64Array(N);
  fft(re, im);
  check(near(re[2], 4, 1e-9) && near(re[6], 4, 1e-9) && near(re[1], 0, 1e-9), 'podcast: FFT finds a 2-cycle cosine');
  const rate = 48000, tone = Float32Array.from({ length: rate }, (_, i) => 0.8 * Math.sin((2 * Math.PI * 1000 * i) / rate));
  const b = barLevels(tone, rate, 0.5, 16, 30);
  let top = 0; for (let i = 0; i < 16; i++) if (b[i] > b[top]) top = i;
  const hz = 60 * Math.pow(8000 / 60, (top + 0.5) / 16);
  check(Math.abs(hz - 1000) < 450 && b[top] > 0.7 && b[0] < b[top] / 2 && b[15] < b[top] / 2, `podcast: the 1 kHz tone lights bar ${top} (about ${hz.toFixed(0)} Hz, height ${b[top].toFixed(2)})`);
  check(barLevels(new Float32Array(rate), rate, 0.5, 16).every((v) => v === 0) && barLevels(tone, rate, 5, 16).every((v) => v === 0), 'podcast: silence or past the end gives flat bars');
  check(pulseAt(tone, rate, 0.5) > 0.8 && pulseAt(new Float32Array(rate), rate, 0.5) === 0, 'podcast: pulse follows loudness');
  const t = layoutFor('9:16', 1080, 1920), w = layoutFor('16:9', 1920, 1080), q = layoutFor('1:1', 1080, 1080);
  check(near(t.cover.w, 1080 * 0.66) && t.cover.x === (1080 - t.cover.w) / 2 && w.align === 'left' && q.cover.w < 1080 && t.cover.y + t.cover.h < t.bars.y && t.bars.y + t.bars.h < t.title.y && q.cover.y + q.cover.h < q.bars.y, 'podcast: layouts for 9:16, 1:1 and 16:9');
}

console.log(fails ? `${fails} of ${n} checks failed` : `all ${n} creator batch 8 checks passed`);
process.exit(fails ? 1 : 0);
