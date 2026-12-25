import { eq, ok, near } from './_h.mjs';
import * as L from '../../src/lib/gaps/images-to-gif.ts';

// A small GIF reader: header, size, loop extension, frame count, delays and LZW-decoded indices.
function readGif(b) {
  const s = String.fromCharCode(...b.slice(0, 6)); let p = 6;
  const w = b[p] | (b[p + 1] << 8), h = b[p + 2] | (b[p + 3] << 8), flags = b[p + 4]; p += 7;
  if (flags & 0x80) p += 3 * (1 << ((flags & 7) + 1));
  const frames = [], delays = []; let loop = null;
  while (b[p] !== 0x3b) {
    if (b[p] === 0x21) {
      const lab = b[p + 1]; p += 2;
      if (lab === 0xf9) delays.push(b[p + 2] | (b[p + 3] << 8));
      if (lab === 0xff && String.fromCharCode(...b.slice(p + 1, p + 12)) === 'NETSCAPE2.0') loop = b[p + 14] | (b[p + 15] << 8);
      while (b[p] !== 0) p += b[p] + 1; p++;
    } else if (b[p] === 0x2c) {
      const fw = b[p + 5] | (b[p + 6] << 8), fh = b[p + 7] | (b[p + 8] << 8), fl = b[p + 9]; p += 10;
      if (fl & 0x80) p += 3 * (1 << ((fl & 7) + 1));
      const min = b[p++], data = [];
      while (b[p] !== 0) { for (let i = 0; i < b[p]; i++) data.push(b[p + 1 + i]); p += b[p] + 1; } p++;
      frames.push({ w: fw, h: fh, idx: lzwDecode(min, data, fw * fh) });
    } else throw new Error('bad block ' + b[p]);
  }
  return { s, w, h, frames, delays, loop };
}
function lzwDecode(min, data, n) {
  const clear = 1 << min, eoi = clear + 1; let size = min + 1, dict = [], out = [], prev = null, cur = 0, bits = 0, di = 0;
  const reset = () => { dict = []; for (let i = 0; i < clear; i++) dict[i] = [i]; dict[clear] = null; dict[eoi] = null; size = min + 1; prev = null; };
  reset();
  while (out.length < n) {
    while (bits < size) { cur |= data[di++] << bits; bits += 8; }
    const code = cur & ((1 << size) - 1); cur >>>= size; bits -= size;
    if (code === clear) { reset(); continue; } if (code === eoi) break;
    let e; if (code < dict.length && dict[code]) e = dict[code]; else e = prev.concat(prev[0]);
    out.push(...e); if (prev) dict.push(prev.concat(e[0])); prev = e;
    if (dict.length === 1 << size && size < 12) size++;
  }
  return Uint8Array.from(out.slice(0, n));
}

// Build a 3-frame 20x10 GIF with a gradient so LZW has real work to do.
const W = 20, H = 10, mk = (shift) => { const px = new Uint8ClampedArray(W * H * 4); for (let i = 0; i < W * H; i++) { px[i * 4] = (i * 7 + shift) & 255; px[i * 4 + 1] = (i * 3) & 255; px[i * 4 + 2] = shift; px[i * 4 + 3] = 255; } return px; };
const g = new L.GifWriter(W, H, true), pal = L.fixedPalette(), want = [];
for (const s of [0, 80, 160]) { const px = mk(s), idx = L.mapPixels(px, pal); want.push(idx); g.frame(idx, pal, L.delayCs(500)); }
const r = readGif(g.finish());
eq(r.s, 'GIF89a', 'header'); eq([r.w, r.h], [W, H], 'size'); eq(r.frames.length, 3, '3 frames'); eq(r.delays, [50, 50, 50], 'delays 500 ms = 50 cs'); eq(r.loop, 0, 'loops forever');
ok(r.frames.every((f, i) => f.idx.length === W * H && f.idx.every((v, k) => v === want[i][k])), 'LZW round trip equals the indices');
// Big noisy frame forces a table reset (more than 4096 codes).
let seed = 1; const big = new Uint8Array(200 * 200); for (let i = 0; i < big.length; i++) { seed = (seed * 1103515245 + 12345) & 0x7fffffff; big[i] = (seed >> 16) & 255; }
const g2 = new L.GifWriter(200, 200, false); g2.frame(big, pal, 10); const r2 = readGif(g2.finish());
ok(r2.loop === null && r2.frames[0].idx.every((v, k) => v === big[k]), 'LZW round trip with table resets');

eq(L.placeImage(200, 100, 100, 100, 'fit'), { dx: 0, dy: 25, dw: 100, dh: 50 }, 'fit adds bars');
eq(L.placeImage(200, 100, 100, 100, 'fill'), { dx: -50, dy: 0, dw: 200, dh: 100 }, 'fill crops');
eq(L.frameSize(400, 4000, 3000), { W: 400, H: 300 }, 'frame size 4:3');
eq(L.delayCs(5), 2, 'min delay 2 cs'); eq(L.delayCs(1000), 100, '1 s = 100 cs');
eq(L.loopRepeats(0), 0, 'forever'); eq(L.loopRepeats(3), 2, '3 plays = 2 repeats');
eq(L.move(['a', 'b', 'c', 'd'], 0, 2), ['b', 'c', 'a', 'd'], 'move forward'); eq(L.move(['a', 'b', 'c'], 2, 0), ['c', 'a', 'b'], 'move back');
// Dithering: a mid grey on a black/white palette should give about half white pixels, plain mapping gives all one colour.
const two = { rgb: new Uint8Array([0, 0, 0, 255, 255, 255]), n: 2 }, grey = new Uint8ClampedArray(16 * 16 * 4).fill(128);
const d = L.ditherMap(grey, 16, 16, two); near(d.reduce((a, v) => a + v, 0) / 256, 0.5, 0.06, 'dither mixes black and white for grey');
const plain = L.mapPixels(grey, two); ok(plain.every((v) => v === plain[0]), 'plain mapping is one colour');
const g3 = new L.GifWriter(4, 4, true, L.loopRepeats(3)); g3.frame(new Uint8Array(16), pal, 10); eq(readGif(g3.finish()).loop, 2, 'loop count 3 plays stored as 2 repeats');
