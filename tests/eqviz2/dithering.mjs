// Checks for src/lib/sci/dithering.ts (node tests/eqviz2/dithering.mjs)
import assert from 'node:assert/strict';
import * as D from '../../src/lib/sci/dithering.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
const one = D.makePalette('1-bit', D.PALETTES.one.colours);
const mean = (r, P) => { let s = 0; for (const i of r.idx) s += D.toLinear(P.colours[i][0]); return s / r.idx.length; };
const flat = (v, w = 64) => D.preset('flat', w, w, v);

// 1. kernel weights: Floyd-Steinberg 16/16, JJN 48/48, Stucki 42/42, Atkinson only 6/8 (a quarter of the error is thrown away)
near(D.kernelSum(D.KERNELS.fs) / D.KERNELS.fs.div, 1, 0, 'FS sums to 1'); near(D.kernelSum(D.KERNELS.jjn) / D.KERNELS.jjn.div, 1, 0, 'JJN sums to 1');
near(D.kernelSum(D.KERNELS.stucki) / D.KERNELS.stucki.div, 1, 0, 'Stucki sums to 1'); near(D.kernelSum(D.KERNELS.atkinson) / D.KERNELS.atkinson.div, 0.75, 0, 'Atkinson keeps 3/4');
ok(JSON.stringify(D.KERNELS.fs.taps.map((t) => t[2])) === '[7,3,5,1]', 'FS weights 7 3 5 1');
// 2. Bayer matrices are permutations with the known first rows
ok(JSON.stringify(D.bayer(2)) === '[[0,2],[3,1]]', 'Bayer 2');
ok(JSON.stringify(D.bayer(4)[0]) === '[0,8,2,10]' && JSON.stringify(D.bayer(8)[0]) === '[0,32,8,40,2,34,10,42]', 'Bayer 4 and 8 first rows');
ok(new Set(D.bayer(8).flat()).size === 64, 'Bayer 8 is a permutation of 0..63');
// 3. ordered dithering of flat 50% grey with Bayer 4: exactly half the pixels are white, and 25% grey gives exactly 4 of 16
{ const r = D.dither(flat(0.5), 64, 64, { method: 'bayer4', palette: one, linear: false }); near(mean(r, one) , 0.5, 0, 'Bayer 4 on 0.5 is exactly half white');
  const q = D.dither(flat(0.25), 64, 64, { method: 'bayer4', palette: one, linear: false }); near(mean(q, one), 0.25, 0, 'Bayer 4 on 0.25 is exactly a quarter white'); }
// 4. error diffusion keeps the average: Floyd-Steinberg on flat 0.25 (sRGB values) is within 1% of 0.25, threshold gives 0
{ const f = D.dither(flat(0.25), 64, 64, { method: 'fs', palette: one, linear: false }); near(mean(f, one), 0.25, 0.01, 'FS keeps the mean');
  const t = D.dither(flat(0.25), 64, 64, { method: 'threshold', palette: one, linear: false }); near(mean(t, one), 0, 0, 'threshold throws the grey away'); }
// 5. Atkinson loses error: flat 0.9 goes pure white (mean 1), Floyd-Steinberg stays near 0.9
{ const a = D.dither(flat(0.9), 64, 64, { method: 'atkinson', palette: one, linear: false }); near(mean(a, one), 1, 0, 'Atkinson clips 0.9 to white');
  const f = D.dither(flat(0.9), 64, 64, { method: 'fs', palette: one, linear: false }); near(mean(f, one), 0.9, 0.012, 'FS keeps 0.9'); }
// 6. blue-noise mask: a permutation, and more even than white noise (variance of 8x8 block counts at 25% density)
{ const m = D.blueNoise(64, 3); ok(new Set(m).size === 4096 && Math.max(...m) === 4095, 'blue noise ranks are a permutation');
  const blockVar = (mask) => { const c = []; for (let by = 0; by < 8; by++) for (let bx = 0; bx < 8; bx++) { let s = 0; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if (mask[(by * 8 + y) * 64 + bx * 8 + x] < 1024) s++; c.push(s); } const mu = c.reduce((a, b) => a + b) / 64; return c.reduce((a, b) => a + (b - mu) ** 2, 0) / 64; };
  const R = D.rng(5), white = new Int32Array(4096).map(() => Math.floor(R() * 4096));
  ok(blockVar(m) < blockVar(white) / 4, `blue noise block variance ${blockVar(m)} is far below white noise ${blockVar(white)}`); }
// 7. serpentine scan changes the pixels but keeps the average
{ const g = D.preset('photo', 64, 64), a = D.dither(g, 64, 64, { method: 'fs', palette: one, linear: true }), b = D.dither(g, 64, 64, { method: 'fs', palette: one, linear: true, serpentine: true });
  ok(a.idx.some((v, i) => v !== b.idx[i]), 'serpentine differs'); near(D.report(g, a, one, 2).meanErr, D.report(g, b, one, 2).meanErr, 0.01, 'same mean error'); }
// 8. blur keeps a constant image constant; sRGB round trip; linear-light dithering matches brightness
{ const c = D.blur(new Float32Array(100).fill(0.37), 10, 10, 2); near(c[55], 0.37, 1e-6, 'blur of a constant'); near(D.toSrgb(D.toLinear(0.5)), 0.5, 1e-12, 'sRGB round trip'); near(D.toLinear(0.5), 0.21404114, 1e-8, 'linear value of sRGB 0.5');
  const g = flat(0.5), r = D.dither(g, 64, 64, { method: 'fs', palette: one, linear: true }); near(D.report(g, r, one, 2).meanErr, 0, 0.01, 'FS in linear light matches brightness'); 
  const s = D.dither(g, 64, 64, { method: 'fs', palette: one, linear: false }); ok(D.report(g, s, one, 2).meanErr > 0.25, 'FS in sRGB values is far too bright'); }
// 9. a palette without the right colours cannot match: black and red on grey has a colour error, black and white does not
{ const red = D.makePalette('red', ['#000000', '#ff0000']), g = flat(0.5), r = D.dither(g, 64, 64, { method: 'fs', palette: red, linear: true }), q = D.dither(g, 64, 64, { method: 'fs', palette: one, linear: true });
  ok(D.report(g, r, red, 2).colourErr > 0.05 && D.report(g, q, one, 2).colourErr < 0.01, 'colour error shows the missing colours'); 
  const dull = D.makePalette('dull', ['#555555', '#aaaaaa']), w = D.dither(flat(1, 32), 32, 32, { method: 'fs', palette: dull, linear: false }); ok(D.report(flat(1, 32), w, dull, 2).meanErr < -0.3, 'a palette that tops out at grey cannot reach white'); }
// 10. hex palette parser
ok(D.parseHex('#000 #FFF #ff0000').colours.join() === '#000000,#ffffff,#ff0000', 'hex parse'); ok(D.parseHex('red blue').error && D.parseHex('#000').error, 'bad palettes give messages');
// 11. blurred error is lower for diffusion than for plain threshold on a gradient
{ const g = D.preset('gradient', 96, 32), t = D.report(g, D.dither(g, 96, 32, { method: 'threshold', palette: one, linear: true }), one, 2), f = D.report(g, D.dither(g, 96, 32, { method: 'fs', palette: one, linear: true }), one, 2);
  ok(f.blurRmse < t.blurRmse / 3, `FS blurred error ${f.blurRmse} well below threshold ${t.blurRmse}`); }
console.log(`dithering: ${n} checks passed`);
