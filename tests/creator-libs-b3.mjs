// Node checks for the pure maths of the creator batch 3 tools (src/lib/creator/*). Run: node --experimental-strip-types tests/creator-libs-b3.mjs
import assert from 'node:assert/strict';
const L = (n) => import(`../src/lib/creator/${n}.ts`);
let fails = 0; const ok = (c, m) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${m}`); if (!c) fails++; };
const z = await L('safe-zone-checker');
{
  const reels = z.PLATFORMS.find((p) => p.id === 'reels');
  const iss = z.checkBox({ x: 10, y: 80, w: 60, h: 10 }, reels.insets, 1080, 1920);
  ok(iss.length === 1 && iss[0].side === 'bottom' && iss[0].overPct === 25 && iss[0].overPx === 480, 'safe zones: box 80..90% under Reels bottom 35% -> bottom over 25% = 480 px');
  ok(z.checkBox({ x: 10, y: 20, w: 60, h: 30 }, reels.insets, 1080, 1920).length === 0, 'safe zones: box inside the zone has no issue');
  const f = z.fitInside({ x: 0, y: 90, w: 120, h: 5 }, reels.insets);
  ok(f.x === 6 && f.w === 88 && f.y === 60, 'safe zones: fitInside shrinks and moves the box into the zone');
  ok(z.hitsUi({ x: 80, y: 60, w: 15, h: 5 }, reels).includes('buttons') && !z.hitsUi({ x: 10, y: 20, w: 50, h: 10 }, reels).length, 'safe zones: mock button column detected');
  const s = z.safeBox({ top: 0, bottom: 100, left: 0, right: 0 }); ok(s.h === 0, 'safe zones: insets that cover everything give an empty safe box');
}
const u = await L('upload-checker');
{
  const reels = u.PLATFORMS.find((p) => p.id === 'reels').limits;
  const rows = u.check({ duration: 200, size: 50e6, width: 1080, height: 1920, fps: 30, codec: 'avc1.640028', container: 'MP4' }, reels);
  ok(rows.find((r) => r.key === 'length').status === 'fail' && rows.find((r) => r.key === 'length').fix.tool === 'video-trimmer' && rows.find((r) => r.key === 'length').fix.text.includes('0:20'), 'upload: 200 s on Reels fails, trimmer, 0:20 over');
  ok(rows.filter((r) => r.status === 'fail').length === 1, 'upload: only the length fails for a 1080x1920 H.264 clip');
  const t = u.check({ duration: 20, size: 900e6, width: 1920, height: 1080, fps: 120, codec: 'hvc1', container: 'MKV' }, u.PLATFORMS[0].limits);
  ok(t.find((r) => r.key === 'size').fix.tool === 'video-compressor' && t.find((r) => r.key === 'aspect').status === 'warn' && t.find((r) => r.key === 'aspect').fix.tool === 'crop-video' && t.find((r) => r.key === 'fps').fix.tool === 'video-converter' && t.find((r) => r.key === 'container').status === 'fail', 'upload: size, shape, fps, file type each point to the right tool');
  ok(u.codecName('avc1.64001f') === 'H.264' && u.codecName('hvc1.1') === 'H.265' && u.codecName('vp09.00') === 'VP9' && u.ratioText(1080, 1920) === '9:16' && u.mmss(3725) === '1:02:05', 'upload: codec names, ratio text and time text');
}
const c = await L('youtube-chapters');
{
  const list = c.parseList('0:00 Intro\n1:05 - Setup\n(2:30) Results\nnot a line\n1:02:03 Outro');
  ok(list.length === 4 && list[1].t === 65 && list[1].title === 'Setup' && list[3].t === 3723, 'chapters: parses four lines, 1:05 = 65 s, 1:02:03 = 3723 s');
  ok(c.fmtTime(3723) === '1:02:03' && c.fmtTime(65) === '1:05' && c.fmtTime(0) === '0:00', 'chapters: formats m:ss and h:mm:ss');
  ok(c.validate([{ t: 5, title: 'a' }, { t: 12, title: 'b' }]).map((p) => p.code).sort().join() === 'count,first,short', 'chapters: first not 0:00, only 2, 7 s chapter all reported');
  const fx = c.autoFix([{ t: 5, title: 'A' }, { t: 9, title: 'B' }, { t: 40, title: 'C' }, { t: 90, title: 'D' }]);
  ok(c.validate(fx.list).length === 0 && fx.list[0].t === 0 && fx.list.length === 3, 'chapters: auto-fix moves first to 0:00, drops the too-close one, result passes');
  ok(c.validate([{ t: 0, title: 'a' }, { t: 20, title: 'b' }, { t: 45, title: 'c' }], 50).some((p) => p.code === 'short'), 'chapters: last chapter shorter than 10 s before the end is reported');
  ok(c.parseTime('1:75') === null && c.parseTime('abc') === null, 'chapters: bad times are not times');
}
const s = await L('script-timer');
{
  const text = Array.from({ length: 150 }, (_, i) => 'w' + i).join(' ');
  ok(s.speakTime(text, 150).seconds === 60 && s.speakTime(text, 120).seconds === 75 && s.speakTime(text, 180).seconds === 50, 'script timer: 150 words = 60 s at 150, 75 s at 120, 50 s at 180');
  const m = s.markers(text, 150); ok(m.length === 3 && m[0].wordIndex === 38 && m[1].wordIndex === 75 && m[2].wordIndex === 150 - 0 && false || (m.length === 2 && m[0].wordIndex === 38 && m[1].wordIndex === 75), 'script timer: marks at 15 s (word 38) and 30 s (word 75); 60 s is the end so not listed');
  const h = s.hook('Stop scrolling right now! Here is why.', 150); ok(h.sentence === 'Stop scrolling right now!' && h.words === 4 && Math.abs(h.seconds - 1.6) < 1e-9 && h.ok, 'script timer: hook is the first sentence, 4 words = 1.6 s');
  ok(!s.hook('One two three four five six seven eight nine ten. Next.', 150).ok, 'script timer: a 10-word hook is 4 s, too long');
  ok(s.speakTime('', 150).seconds === 0 && s.words("don't stop-motion 2024").length === 3 && s.speakTime('a b\n\nc d', 60, 0.5).seconds === 4.5, 'script timer: empty is 0 s, apostrophes/hyphens are one word, a paragraph break adds a pause');
}
const v = await L('video-storyboard');
{
  const t = v.frameTimes(60, { mode: 'count', count: 6 }); ok(t.length === 6 && t[0] === 5 && t[5] === 55, 'storyboard: 6 even frames of 60 s are the middle of each 10 s slice');
  const e = v.frameTimes(10, { mode: 'every', seconds: 2 }); ok(e.join() === '0,2,4,6,8', 'storyboard: every 2 s of 10 s = 0,2,4,6,8');
  ok(v.frameTimes(0, { mode: 'count', count: 4 }).length === 0 && v.frameTimes(5000, { mode: 'every', seconds: 1 }).length === v.MAX_FRAMES, 'storyboard: zero length gives none; capped at 120');
  const l = v.layout(10, 4, 16 / 9, 320); ok(l.rows === 3 && l.cellH === 180 && l.width === 40 + 4 * 320 + 3 * 12, 'storyboard: 10 frames in 4 columns = 3 rows, 320x180 cells');
  ok(v.stamp(3725) === '1:02:05' && v.stamp(9) === '0:09', 'storyboard: timestamps');
}
const w = await L('webcam-recorder');
{
  ok(w.pickMime((t) => t.startsWith('video/webm')).ext === 'webm' && w.pickMime(() => true).ext === 'mp4' && w.pickMime(() => false) === null, 'webcam: MP4 preferred, else WebM, else none');
  ok(w.level([0, 0, 0]).frac === 0 && Math.abs(w.level([0.5, -0.5]).db + 6.02) < 0.01 && w.level([1, -1]).frac === 1, 'webcam: meter level 0.5 amplitude = -6 dB');
  ok(w.clock(125000) === '02:05' && w.scrollSpeed(150, 40, 600) > 0, 'webcam: clock and prompter speed');
}
const fxm = await L('sound-effects-pad');
{
  ok(fxm.EFFECTS.length >= 24 && new Set(fxm.EFFECTS.map((e) => e.id)).size === fxm.EFFECTS.length, `effects: ${fxm.EFFECTS.length} effects with unique ids`);
  let bad = [];
  for (const e of fxm.EFFECTS) { const a = e.make(44100, fxm.DEFAULTS); let pk = 0, fin = true; for (const x of a) { if (!isFinite(x)) fin = false; pk = Math.max(pk, Math.abs(x)); } if (!fin || pk < 0.5 || pk > 0.9 || a.length < 1000 || a.length > 44100 * 4.2) bad.push(e.id + ':' + pk.toFixed(2) + ':' + a.length); }
  ok(bad.length === 0, 'effects: all finite, peak 0.5-0.9, 0.02-4 s long ' + bad.join(' '));
  const lo = fxm.byId('ding').make(44100, { len: 0.5, pitch: 1, tone: 1 }), hi = fxm.byId('ding').make(44100, { len: 2, pitch: 1, tone: 1 }); ok(hi.length === 4 * lo.length, 'effects: length slider 0.5x vs 2x gives 4x samples');
  const cross = (a) => { let n = 0; for (let i = 1; i < a.length; i++) if ((a[i - 1] < 0) !== (a[i] < 0)) n++; return n; };
  const p1 = fxm.byId('buzzer').make(44100, { len: 1, pitch: 1, tone: 1 }), p2 = fxm.byId('buzzer').make(44100, { len: 1, pitch: 2, tone: 1 }); ok(cross(p2) > 1.8 * cross(p1), 'effects: pitch 2x roughly doubles zero crossings of the buzzer');
  const bright = fxm.byId('click').make(44100, { len: 1, pitch: 1, tone: 1 }), dark = fxm.byId('click').make(44100, { len: 1, pitch: 1, tone: 0 }); ok(cross(dark) < cross(bright), 'effects: tone 0 is darker than tone 1');
}
const sv = await L('studio-voice');
{
  const rate = 24000, n = rate * 3, x = new Float32Array(n);
  let s0 = 7; const rnd = () => { s0 = (s0 * 1664525 + 1013904223) >>> 0; return s0 / 4294967296 - 0.5; };
  for (let i = 0; i < n; i++) { const t = i / rate; x[i] = (t > 1 ? 0.2 * Math.sin(2 * Math.PI * 220 * t) * (1 + 0.5 * Math.sin(2 * Math.PI * 3 * t)) : 0) + 0.02 * rnd() + 0.01 * Math.sin(2 * Math.PI * 50 * t); }
  const r = sv.cleanVoice([x], rate, { noiseDb: 12, hum: true, eq: true, deEss: 0.5, compress: true, target: -16 });
  ok(Math.abs(r.report.lufsOut + 16) < 0.6 && r.report.truePeakOut <= -0.5, `studio voice: lands at -16 LUFS (${r.report.lufsOut.toFixed(2)}) with true peak <= -0.5 (${r.report.truePeakOut.toFixed(2)})`);
  ok(r.report.humHz === 50, 'studio voice: finds 50 Hz hum');
  const hiss = new Float32Array(rate * 2); for (let i = 0; i < hiss.length; i++) { const t = i / rate; hiss[i] = 0.3 * Math.sin(2 * Math.PI * 7000 * t) * (i > 24000 ? 1 : 0.02); }
  const d = sv.deEss(hiss, rate, 1); let a = 0, b = 0; for (let i = 30000; i < 40000; i++) { a = Math.max(a, Math.abs(hiss[i])); b = Math.max(b, Math.abs(d.out[i])); } ok(b < a * 0.7 && d.maxGrDb > 3, `studio voice: de-esser turns a loud 7 kHz tone down (${(20 * Math.log10(b / a)).toFixed(1)} dB)`);
  const off = sv.deEss(hiss, rate, 0); ok(off.out === hiss, 'studio voice: de-ess strength 0 leaves the sound untouched');
}
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
