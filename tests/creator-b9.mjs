// Checks for builder 9's creator tools: timeline maths (video editor), beat cuts, lyric timing, stabiliser maths.
// Run with `node tests/creator-b9.mjs`.
import { clipLen, layout, locate, fadeAmount, splitClip, move, trimClip, outSize, musicGain, placePcm, saveProject, loadProject, fixText } from '../src/lib/creator/video-editor.ts';

import { slideLayout, slidesAt, fitDurations, kenBurns, transitionPose } from '../src/lib/creator/slideshow-maker.ts';

import { addBeat, removeBeat, toggleBeat, cutTimes, assign, segAt, sourceAt, pulse, peaks } from '../src/lib/creator/beat-sync-video.ts';
import { onsetEnvelope, tempoCandidates, beats as findBeats, clickTrack } from '../src/lib/sci/tempo.ts';

import { lrcStamp, toLrc, parseLrc, linesFromText, cues, cueAt, wordStarts, tapLine } from '../src/lib/creator/lyric-video-maker.ts';

import { toGrey, pickBlocks, matchBlock, estimateMotion, fitSimilarity, cumulative, smooth, corrections, requiredZoom, zoomPlan, shakeSize, radiusFor } from '../src/lib/creator/video-stabiliser.ts';

let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) { fails++; console.log('FAIL  ' + msg); } };
const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol;
const V = (id, i, o, speed = 1) => ({ id, kind: 'video', file: 0, in: i, out: o, speed, vol: 1, dur: 3 });
const P = (id, d) => ({ id, kind: 'image', file: 1, in: 0, out: d, speed: 1, vol: 1, dur: d });

// --- Video editor
{
  check(near(clipLen(V(1, 2, 6)), 4), 'clipLen: 4 s of video at 1x');
  check(near(clipLen(V(1, 2, 6, 2)), 2), 'clipLen: 2x speed halves it');
  check(near(clipLen(V(1, 2, 6, 0.5)), 8), 'clipLen: 0.5x doubles it');
  check(near(clipLen(P(2, 3)), 3), 'clipLen: picture');
  const cs = [V(1, 0, 4), P(2, 3), V(3, 1, 3, 2)];
  const L = layout(cs);
  check(near(L.total, 8) && near(L.rows[1].start, 4) && near(L.rows[2].start, 7), 'layout: total 8, starts 0/4/7');
  let q = locate(cs, 5);
  check(q.i === 1 && near(q.local, 1), 'locate: t=5 is in the picture');
  q = locate(cs, 7.5);
  check(q.i === 2 && near(q.src, 2), `locate: 0.5 s into a 2x clip starting at 1 s is source 2 (${q.src})`);
  q = locate(cs, 99);
  check(q.i === 2 && q.src < 3, 'locate: past the end stays on the last clip');
  check(locate([], 1).i === -1, 'locate: empty');
  check(near(fadeAmount(0, 4, 0.5), 0) && near(fadeAmount(0.25, 4, 0.5), 0.5) && near(fadeAmount(2, 4, 0.5), 1) && near(fadeAmount(3.75, 4, 0.5), 0.5), 'fadeAmount: ramps at both ends');
  check(near(fadeAmount(0.25, 1, 5), 0.5) && near(fadeAmount(0.5, 1, 5), 1), 'fadeAmount: a long fade is cut to half the clip');
  check(fadeAmount(0, 4, 0.5, false, true) === 1 && near(fadeAmount(4, 4, 0.5, true, false), 1) && near(fadeAmount(4, 4, 0.5, false, true), 0), 'fadeAmount: first clip no fade in, last no fade out');
  const s = splitClip(V(1, 2, 10, 2), 2, 9);
  check(s && near(s[0].out, 6) && near(s[1].in, 6) && s[1].id === 9 && near(clipLen(s[0]) + clipLen(s[1]), 4), 'split: 2 s into a 2x clip cuts source at 6 s, lengths add up');
  check(splitClip(V(1, 0, 4), 0.05, 9) === null && splitClip(V(1, 0, 4), 3.95, 9) === null, 'split: too close to an end is refused');
  const sp = splitClip(P(2, 3), 1, 7);
  check(sp && near(sp[0].dur, 1) && near(sp[1].dur, 2), 'split: picture');
  check(move([1, 2, 3, 4], 0, 2).join() === '2,3,1,4' && move([1, 2, 3], 2, 0).join() === '3,1,2' && move([1, 2], 5, 0).join() === '1,2', 'move');
  const t1 = trimClip(V(1, 1, 5), 'in', 9, 10);
  check(t1.in < t1.out && t1.in >= 4.7, 'trim: start cannot pass the end');
  check(trimClip(V(1, 1, 5), 'out', 99, 10).out === 10 && trimClip(V(1, 1, 5), 'in', -4, 10).in === 0, 'trim: limits');
  const o = outSize('9:16', 1080), o2 = outSize('16:9', 720), o3 = outSize('4:5', 1080);
  check(o.width === 1080 && o.height === 1920 && o2.width === 1280 && o2.height === 720 && o3.width === 1080 && o3.height === 1350, 'outSize');
  check(near(musicGain({ vol: 0.5, fadeIn: 0, fadeOut: 2 }, 9, 10), 0.25) && near(musicGain({ vol: 0.5, fadeIn: 2, fadeOut: 0 }, 1, 10), 0.25) && near(musicGain({ vol: 0.5, fadeIn: 0, fadeOut: 2 }, 1, 10), 0.5), 'musicGain');
  const out = [new Float32Array(2000), new Float32Array(2000)];
  placePcm(out, [new Float32Array(1000).fill(1)], 500, 0.5, 100);
  check(near(out[0][1000], 0.5) && out[0][499] === 0 && out[0][500] === 0 && out[1][1000] === out[0][1000] && out[0][1499] === 0, 'placePcm: mono into stereo, ramped edges, outside untouched');
  const txt = fixText({ id: 1, text: 'a', start: 9.9, end: 10, preset: 'bold', anim: 'pop', pos: 'top', size: 7 }, 10);
  check(txt.start <= 9.7 + 1e-9 && near(txt.end - txt.start, 0.3), 'fixText keeps 0.3 s inside the video');
  const proj = { clips: cs, texts: [{ id: 5, text: 'Hi', start: 1, end: 3, preset: 'yellow', anim: 'pop', pos: 'middle', size: 8 }], music: { file: 2, vol: 0.4, fadeIn: 0, fadeOut: 2 }, set: { shape: '1:1', fit: 'contain', fade: 0.4, res: 720 } };
  const back = loadProject(saveProject(proj, [{ name: 'a.mp4', size: 5 }]));
  check(back.p.clips.length === 3 && back.p.set.shape === '1:1' && back.p.set.res === 720 && back.p.texts[0].text === 'Hi' && back.files[0].name === 'a.mp4' && back.p.music.file === 2, 'project file round trip');
  let bad = false; try { loadProject('{"x":1}'); } catch { bad = true; }
  check(bad, 'project file: wrong file is refused');
}

// --- Slideshow
{
  const L = slideLayout([3, 3, 3], 0.5);
  check(near(L.rows[1].start, 2.5) && near(L.rows[2].start, 5) && near(L.total, 8), 'slideLayout: overlaps of 0.5 s, total 8');
  check(near(slideLayout([3, 3], 0).total, 6) && slideLayout([], 1).total === 0, 'slideLayout: no overlap, empty');
  let s = slidesAt([3, 3, 3], 0.5, 2.75);
  check(s.length === 2 && s[0].i === 0 && s[1].i === 1 && s[1].incoming && near(s[1].p, 0.5), 'slidesAt: two photos during a transition, halfway');
  s = slidesAt([3, 3, 3], 0.5, 1);
  check(s.length === 1 && s[0].i === 0 && !s[0].incoming, 'slidesAt: one photo outside transitions');
  check(slidesAt([3, 3, 3], 0.5, 99).at(-1).i === 2, 'slidesAt: past the end shows the last photo');
  const f = fitDurations(4, 0.5, 20);
  check(near(slideLayout(f, 0.5).total, 20) && near(f[0], 5.375), `fitDurations: 4 photos fill 20 s (${f[0]})`);
  check(fitDurations(0, 1, 10).length === 0 && fitDurations(2, 0.5, 0)[0] === 0.5, 'fitDurations: edge cases (none; too many photos get 0.5 s minimum)');
  const k0 = kenBurns(0, 0), k1 = kenBurns(0, 1), off = kenBurns(0, 0.5, false);
  check(near(k0.zoom, 1) && near(k1.zoom, 1.18) && off.zoom === 1 && off.px === 0, 'kenBurns: zooms 1 → 1.18; off = still');
  check(kenBurns(1, 0).zoom > 1.17 && near(kenBurns(1, 1).zoom, 1), 'kenBurns: odd photos zoom out');
  check(transitionPose('fade', 0).alpha === 0 && transitionPose('fade', 1).alpha === 1 && transitionPose('slide', 0).dx === 1 && transitionPose('slide', 1).dx === 0 && transitionPose('none', 0.3).alpha === 1, 'transitionPose');
}

// --- Beat sync
{
  const b = [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];
  check(addBeat(b, 2.25).join() === '1,1.5,2,2.25,2.5,3,3.5,4,4.5,5' && addBeat(b, 2.02) === b, 'addBeat: sorted, near duplicates ignored');
  check(removeBeat(b, 2.04, 0.1).length === 8 && removeBeat(b, 2.3, 0.1) === b, 'removeBeat: only within tolerance');
  check(toggleBeat(b, 3.01, 0.1).length === 8 && toggleBeat(b, 3.25, 0.1).length === 10, 'toggleBeat: remove near, add far');
  let c = cutTimes(b, 2, 0, 6);
  check(c.join() === '0,1,2,3,4,5,6' || c.join() === '0,1.5,2.5,3.5,4.5,6', `cutTimes: every 2nd beat (${c})`);
  c = cutTimes(b, 1, 0, 6);
  check(c[0] === 0 && c.at(-1) === 6 && c.length === 11, `cutTimes: every beat (${c})`);
  c = cutTimes(b, 4, 0, 6);
  check(c.join() === '0,1,3,5,6', `cutTimes: every 4th beat (${c})`);
  c = cutTimes(b, 1, 2, 2.5);
  check(c[0] === 0 && c.at(-1) === 2.5 && c.every((x, i) => i === 0 || x > c[i - 1]), `cutTimes: window starting at 2 s (${c})`);
  check(cutTimes([], 1, 0, 5).join() === '0,5', 'cutTimes: no beats = one piece');
  const segs = assign([0, 1, 2, 3, 4], [10, Infinity], 'in');
  check(segs.length === 4 && segs[0].src === 0 && segs[1].src === 1 && segs[2].src === 0 && near(segs[2].inPoint, 1), 'assign: alternates and carries on in the clip');
  check(assign([0, 1], [], 'in').length === 0, 'assign: no sources');
  const sh = assign([0, 1, 2, 3, 4, 5, 6], [Infinity, Infinity, Infinity], 'shuffle', 7);
  check(new Set(sh.slice(0, 3).map((x) => x.src)).size === 3 && new Set(sh.slice(3, 6).map((x) => x.src)).size === 3, 'assign: shuffle still uses every source once per round');
  const short = assign([0, 5, 10], [2, 2], 'in');
  check(short.every((x) => x.inPoint === 0), 'assign: a clip shorter than the piece starts at 0 (and holds its last frame)');
  check(segAt(segs, 2.5).start === 2 && segAt(segs, 0).start === 0 && segAt(segs, 99).start === 3 && segAt([], 1) === null, 'segAt');
  check(near(sourceAt(segs[2], 2.5, 10), 1.5) && near(sourceAt({ start: 0, end: 5, src: 0, inPoint: 0 }, 4, 2), 1.95), 'sourceAt: offset and clamp');
  check(near(pulse(0), 1.07) && pulse(0.5) === 1 && pulse(0.14) < 1.07 && pulse(0.14) > 1, 'pulse');
  const p = peaks(Float32Array.from([0, 0.5, -0.25, 1, -1, 0.1]), 0, 6, 2);
  check(near(p.hi[0], 0.5) && near(p.lo[0], -0.25) && near(p.hi[1], 1) && near(p.lo[1], -1), 'peaks');
  // Real detection on a click track at 120 BPM: beats land 0.5 s apart.
  const ct = clickTrack(22050, 12, 120, { seed: 3 }), env = onsetEnvelope(ct.x, 22050), tc = tempoCandidates(env, 60, 200);
  const bt = findBeats(env, tc.cands[0].bpm);
  const gaps = bt.slice(1).map((v, i) => v - bt[i]);
  check(Math.abs(tc.cands[0].bpm - 120) < 3 && gaps.every((g) => Math.abs(g - 0.5) < 0.03), `beat detection on a 120 BPM click track (${tc.cands[0].bpm.toFixed(1)}, ${bt.length} beats)`);
}

// --- Lyric video
{
  check(lrcStamp(83.456) === '[01:23.46]' && lrcStamp(5) === '[00:05.00]', `lrcStamp (${lrcStamp(83.456)})`);
  const lines = [{ text: 'Second', start: 12.5 }, { text: 'First', start: 3 }, { text: 'Untimed', start: null }];
  check(toLrc(lines) === '[00:03.00]First\n[00:12.50]Second\n', 'toLrc: sorted, untimed left out');
  const back = parseLrc('[ti:Song]\n[offset:500]\n[00:03.00]First\n[00:20.5][01:02.25]Chorus <00:21.00>line\n');
  check(back.length === 3 && near(back[0].start, 2.5) && back[0].text === 'First' && back[1].text === 'Chorus line' && near(back[2].start, 61.75), `parseLrc: offset, repeats, word marks (${JSON.stringify(back)})`);
  check(parseLrc('').length === 0 && parseLrc('no stamps here').length === 0, 'parseLrc: empty and junk');
  check(linesFromText('a\n\n  b  \r\nc').map((l) => l.text).join('|') === 'a|b|c', 'linesFromText');
  const cs = cues([{ text: 'a', start: 1 }, { text: 'b', start: 4 }, { text: 'x', start: null }, { text: 'c', start: 30 }], 40, 8);
  check(cs.length === 3 && near(cs[0].end, 4) && near(cs[1].end, 12) && near(cs[2].end, 38), `cues: ends (${cs.map((c) => c.end)})`);
  check(cueAt(cs, 2).text === 'a' && cueAt(cs, 20) === null && cueAt(cs, 0.5) === null && cueAt(cs, 39, true).text === 'c', 'cueAt: in, gap, before, hold');
  const ws = wordStarts('I love you', 3);
  check(ws.length === 3 && ws[0] === 0 && ws[1] < ws[2] && ws[2] < 3 && wordStarts('', 2).length === 0, `wordStarts (${ws.map((x) => x.toFixed(2))})`);
  const tapped = tapLine([{ text: 'a', start: 1 }, { text: 'b', start: 2 }, { text: 'c', start: 9 }], 0, 5);
  check(tapped[0].start === 5 && tapped[1].start === null && tapped[2].start === 9, 'tapLine: later lines that would now be out of order are cleared');
}

// --- Stabiliser
{
  const W = 160, H = 96;
  const tex = (x, y) => 128 + 50 * Math.sin(x * 0.21 + y * 0.13) + 40 * Math.cos(x * 0.07 - y * 0.29) + 25 * Math.sin(x * 0.53 + y * 0.41 + 1) + 15 * Math.cos(x * 0.9 - y * 0.77);
  // A frame of the texture seen by a camera that moved (tx, ty px) and turned (rot) and zoomed (sc): content q = sc R p + t.
  const frame = (tx = 0, ty = 0, rot = 0, sc = 1) => {
    const g = new Uint8Array(W * H), c = Math.cos(rot), s = Math.sin(rot);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const qx = x - W / 2 - tx, qy = y - H / 2 - ty; // inverse of q = sc R p + t, for t applied after
      const px = (c * qx + s * qy) / sc, py = (-s * qx + c * qy) / sc;
      g[y * W + x] = Math.max(0, Math.min(255, tex(px + W / 2, py + H / 2)));
    }
    return { data: g, width: W, height: H };
  };
  const f0 = frame();
  check(pickBlocks(f0).length > 10, 'pickBlocks: textured picture gives many blocks');
  const flat = { data: new Uint8Array(W * H).fill(100), width: W, height: H };
  check(pickBlocks(flat).length === 0 && matchBlock(flat, flat, 80, 48) === null, 'flat picture: no blocks, no match');
  let m = estimateMotion(f0, frame(3.4, -2.1));
  check(Math.abs(m.tx - 3.4) < 0.25 && Math.abs(m.ty + 2.1) < 0.25 && Math.abs(m.rot) < 0.004 && m.used >= 10, `motion: shift 3.4, -2.1 (${m.tx.toFixed(2)}, ${m.ty.toFixed(2)}, rot ${m.rot.toFixed(4)}, ${m.used} blocks)`);
  m = estimateMotion(f0, frame(0, 0, 0.02));
  check(Math.abs(m.rot - 0.02) < 0.004 && Math.abs(m.tx) < 0.4, `motion: rotation 0.02 rad (${m.rot.toFixed(4)}, tx ${m.tx.toFixed(2)})`);
  m = estimateMotion(f0, f0);
  check(Math.abs(m.tx) < 0.01 && Math.abs(m.ty) < 0.01 && Math.abs(m.rot) < 1e-4, 'motion: identical frames = none');
  // Outliers: 3 of 12 points move somewhere else; the fit follows the majority.
  const pts = Array.from({ length: 12 }, (_, i) => ({ x: 20 + (i % 4) * 30, y: 20 + Math.floor(i / 4) * 25, dx: i < 3 ? 9 : 2, dy: i < 3 ? -7 : 1 }));
  const fit = fitSimilarity(pts, W, H);
  check(Math.abs(fit.tx - 2) < 0.05 && Math.abs(fit.ty - 1) < 0.05 && fit.used === 9, `fitSimilarity: outliers dropped (${fit.tx.toFixed(2)}, ${fit.ty.toFixed(2)}, ${fit.used})`);
  const path = cumulative([{ tx: 0, ty: 0, rot: 0, logScale: 0 }, { tx: 1, ty: 2, rot: 0.1, logScale: 0 }, { tx: 1, ty: -1, rot: 0, logScale: 0.1 }]);
  check(path.x.join() === '0,1,2' && path.y.join() === '0,2,1' && near(path.a[2], 0.1) && near(path.s[2], 0.1), 'cumulative');
  check(smooth([0, 0, 10, 0, 0], 0).join() === '0,0,10,0,0' && near(smooth([0, 0, 10, 0, 0], 1)[2], 5) && near(smooth([4, 4, 4], 5)[1], 4), 'smooth: r=0 unchanged, peak lowered, constant stays');
  check(radiusFor(0, 30) === 0 && radiusFor(0.5, 30) === 15 && radiusFor(2, 30) === 30, 'radiusFor');
  // A path with a slow drift (kept) plus alternating jitter (removed).
  const N = 90, jit = Array.from({ length: N }, (_, k) => (k % 2 ? 4 : -4)), drift = Array.from({ length: N }, (_, k) => k * 0.5);
  const sp = { x: jit.map((j, k) => j + drift[k]), y: new Array(N).fill(0), a: new Array(N).fill(0), s: new Array(N).fill(0) };
  const fx = corrections(sp, 0.3, 30, 320, 180);
  const corrected = sp.x.map((v, k) => v + fx[k].tx * 320);
  const mid = corrected.slice(20, 70), spread = Math.max(...mid.map((v, i) => Math.abs(v - drift[20 + i])));
  check(spread < 0.8, `corrections: jitter ±4 px cut to ±${spread.toFixed(2)} px, drift kept`);
  const ss = shakeSize(sp, fx, 320);
  check(ss.after < ss.before * 0.3, `shakeSize: ${(ss.before * 100).toFixed(2)}% → ${(ss.after * 100).toFixed(2)}% of the width per frame`);
  check(corrections(sp, 0, 30, 320, 180).every((f) => f.tx === 0 && f.scale === 1), 'corrections: strength 0 changes nothing');
  check(near(requiredZoom({ tx: 0, ty: 0, rot: 0, scale: 1 }, 16 / 9), 1), 'requiredZoom: no fix = 1');
  const z1 = requiredZoom({ tx: 0.05, ty: 0, rot: 0, scale: 1 }, 16 / 9), z2 = requiredZoom({ tx: -0.05, ty: 0, rot: 0, scale: 1 }, 16 / 9);
  check(near(z1, 1 / 0.9) && near(z2, 1 / 0.9), `requiredZoom: shift of 5% of the width needs 1.111× (${z1})`);
  const z3 = requiredZoom({ tx: 0, ty: 0, rot: 0.05, scale: 1 }, 16 / 9);
  check(z3 > 1.05 && z3 < 1.2, `requiredZoom: rotation 0.05 rad needs a little (${z3.toFixed(3)})`);
  check(requiredZoom({ tx: 0.9, ty: 0, rot: 0, scale: 1 }, 1) === 2.5, 'requiredZoom: capped');
  const zp = zoomPlan([{ tx: 0, ty: 0, rot: 0, scale: 1 }, { tx: 0.05, ty: 0, rot: 0, scale: 1 }, { tx: 0, ty: 0, rot: 0, scale: 1 }, { tx: 0, ty: 0, rot: 0, scale: 1 }], 1, 2);
  check(zp.length === 4 && zp[1] >= 1 / 0.9 - 1e-9 && zp.every((z) => z >= 1), 'zoomPlan: covers the worst frame, never below 1');
  check(toGrey(new Uint8ClampedArray([255, 255, 255, 255, 0, 0, 0, 255]), 2, 1).data.join() === '255,0', 'toGrey');
}

console.log(fails ? `${fails} of ${n} checks FAILED` : `creator-b9: all ${n} checks passed`);
process.exit(fails ? 1 : 0);
