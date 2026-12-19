// Node checks for the pure maths of the AI photo tools (run: node tests/creator-b6.mjs).
import * as L from '../src/lib/creator/ai-background-remover.ts';
let fails = 0;
const check = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };
const field = (w, h, f) => { const d = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d[y * w + x] = f(x, y) ? 1 : 0; return { data: d, width: w, height: h }; };
// photo size limit
{ const s = L.photoSize(8000, 6000); check(s.w * s.h <= 16.71e6 && Math.max(s.w, s.h) <= 5000, `photoSize caps 8000x6000 -> ${s.w}x${s.h}`); const t = L.photoSize(1000, 500); check(t.w === 1000 && t.h === 500 && t.scale === 1, 'photoSize leaves small photos alone'); }
// distance transform: exact distances to a single pixel
{ const m = field(21, 21, (x, y) => x === 10 && y === 10), d = L.distanceTo(m);
  check(d[10 * 21 + 10] === 0 && Math.abs(d[10 * 21 + 15] - 5) < 1e-4 && Math.abs(d[13 * 21 + 14] - 5) < 1e-4, 'distance: 5 px right and a 3-4-5 diagonal');
  const empty = L.distanceTo(field(5, 5, () => false)); check(empty.every((v) => v >= 1e5), 'distance: empty mask gives "far" everywhere, not NaN'); }
// outline: round, thickness r
{ const m = field(41, 41, (x, y) => x === 20 && y === 20), o = L.outlineAlpha(m, 6);
  check(o[20 * 41 + 25] >= 0.99 && Math.abs(o[20 * 41 + 26] - 0.5) < 1e-6 && o[20 * 41 + 27] === 0, 'outline reaches 6 px (half-covered edge pixel at 6)');
  check(o[23 * 41 + 23] === 1 && o[26 * 41 + 26] === 0, 'outline is round (diagonal 3,3 inside; 6,6 outside)');
  check(L.outlineAlpha(m, 0)[20 * 41 + 21] === 0, 'outline 0 leaves the cut-out alone'); }
// blur radii: 0 on subject, rising with distance, capped
{ const m = field(60, 5, (x) => x < 10), r = L.blurRadii(m, 20, 30);
  check(r[5] === 0 && r[10] > 0 && r[10] < r[25] && Math.abs(r[59] - 20) < 1e-3, 'blurRadii: 0 inside, grows, capped at max');
  const flat = L.blurRadii(m, 20, 0); check(flat[10] === 20 && flat[5] === 0, 'falloff 0: whole background gets the full blur'); }
// disc blur: a bright spot in the background spreads; the subject colour never leaks
{
  const w = 40, h = 40, rgba = new Uint8ClampedArray(w * h * 4), subject = new Float32Array(w * h), radii = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) { const x = i % w; rgba[i * 4 + 3] = 255; if (x < 10) { subject[i] = 1; rgba[i * 4] = 255; } else { rgba[i * 4 + 1] = 255; radii[i] = 6; } }
  const bgr = L.discBlurRows; void bgr;
  const out = await L.discBlur({ rgba, width: w, height: h, radii, subject, samples: 48, highlights: 0 });
  let maxRed = 0; for (let i = 0; i < w * h; i++) if (subject[i] === 0) maxRed = Math.max(maxRed, out[i * 4]);
  check(maxRed < 3, `disc blur: red subject does not leak into the background (max red ${maxRed.toFixed(1)})`);
  check(out[(20 * w + 30) * 4 + 1] > 250 && out[(20 * w + 2) * 4] === 255, 'disc blur: flat green stays green, subject untouched');
  // a single bright dot spreads over a disc of the radius
  const r2 = new Uint8ClampedArray(w * h * 4), s2 = new Float32Array(w * h), q2 = new Float32Array(w * h).fill(5);
  for (let i = 0; i < w * h; i++) r2[i * 4 + 3] = 255; const c = (20 * w + 20) * 4; r2[c] = r2[c + 1] = r2[c + 2] = 255;
  const o2 = await L.discBlur({ rgba: r2, width: w, height: h, radii: q2, subject: s2, samples: 64, highlights: 0 });
  const near = o2[(20 * w + 23) * 4], far = o2[(20 * w + 30) * 4]; check(near > 0 && far === 0, `disc blur: dot spreads within its radius (3 px: ${near.toFixed(1)}, 10 px: ${far})`);
  const cancelled = await L.discBlur({ rgba: r2, width: w, height: h, radii: q2, subject: s2 }, () => false); check(cancelled === null, 'disc blur: can be cancelled');
}
// taps
{ const a = field(4, 1, (x) => x < 2), b = field(4, 1, (x) => x === 3), r = field(4, 1, (x) => x === 1), m = L.mergeTaps([a, b], [r]);
  check(m.data[0] === 1 && m.data[1] < 0.01 && m.data[3] === 1, 'taps: adds are joined, removes are cut out'); check(L.mergeTaps([], []) === null, 'taps: nothing tapped gives null'); }
// box and fit
{ const m = field(10, 10, (x, y) => x >= 2 && x <= 4 && y >= 3 && y <= 8), b = L.alphaBox(m); check(b.x === 2 && b.width === 3 && b.y === 3 && b.height === 6, 'alphaBox');
  check(L.alphaBox(field(3, 3, () => false)) === null, 'alphaBox: empty is null');
  const f = L.fitSquare({ width: 200, height: 400 }, 512, 16); check(Math.abs(f.k - 480 / 400) < 1e-9 && Math.abs(f.dx - (512 - 200 * 1.2) / 2) < 1e-9, 'fitSquare: 200x400 into 512 with 16 pad'); }
// fitQuality: monotonic size model, 100 KB limit
{ const size = (q) => Math.round(30000 + 200000 * q * q); const r = await L.fitQuality(async (q) => size(q), 100 * 1024);
  check(r.fits && r.bytes <= 102400 && r.q > 0.5 && r.q < 0.62, `fitQuality: quality ${r.q.toFixed(3)} gives ${r.bytes} bytes`);
  check((await L.fitQuality(async () => 50, 100)).fits === true, 'fitQuality: tiny file keeps the top quality');
  check((await L.fitQuality(async () => 1e9, 100)).fits === false, 'fitQuality: reports when nothing fits'); }
// hit test
check(L.hitBox(110, 100, 100, 100, 40, 20, 0) && !L.hitBox(130, 100, 100, 100, 40, 20, 0) && L.hitBox(100, 115, 100, 100, 40, 20, 90), 'hitBox with rotation');
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
