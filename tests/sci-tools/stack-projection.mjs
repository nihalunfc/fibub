// #T1352 Stack projection: max, mean, sum, min and SD projections (SD with n - 1, as ImageJ and numpy ddof=1), the colour
// merge, orthogonal slices, the multi-page / ImageJ TIFF reader and the 16-bit TIFF writer checked against NumPy and
// tifffile on a made-up 7 x 9 x 11 stack and two 5-page 16-bit TIFFs (tests/fixtures/stack-projection-*.tif).
import fs from 'node:fs';
import { project, merge, orthogonal, toRgba } from '../../src/lib/sci/stack-projection.ts';
import { readStack, writeGreyTiff, autoRange } from '../../src/lib/sci/microscopy-stack.ts';

export default async (check) => {
  const Z = 7, H = 9, W = 11, planes = [];
  for (let z = 0; z < Z; z++) { const p = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) p[y * W + x] = (z * 131 + y * 37 + x * 17 + z * y * x) % 4096; planes.push(p); }
  const sum = (v) => v.reduce((s, x) => s + x, 0), close = (a, b, t = 1e-6) => Math.abs(a - b) <= t * Math.max(1, Math.abs(b));
  const ref = { all: [0, 6, 112761, 23067, 67914, 475398, 32293.53090016637, 848.9770314914297], mid: [2, 4, 82863, 52965, 67914, 203742, 14949, 393], one: [3, 3, 67914, 67914, 67914, 67914, 0, 0] };
  for (const [k, [a, b, mx, mn, me, su, sd, sd3]] of Object.entries(ref)) {
    check(`stack-projection: slices ${a + 1}-${b + 1} max, min, mean and sum match numpy`, sum(project(planes, a, b, 'max')) === mx && sum(project(planes, a, b, 'min')) === mn && close(sum(project(planes, a, b, 'mean')), me) && sum(project(planes, a, b, 'sum')) === su);
    check(`stack-projection: slices ${a + 1}-${b + 1} SD (n - 1) matches numpy ddof=1`, close(sum(project(planes, a, b, 'sd')), sd) && close(sum(project(planes, a, b, 'sd').subarray(0, 3)), sd3));
  }
  check('stack-projection: a reversed range (6 to 2) gives the same as 2 to 6; out-of-range ends are clamped', sum(project(planes, 4, 2, 'max')) === 82863 && sum(project(planes, -3, 99, 'max')) === 112761);
  // Orthogonal
  const o = orthogonal(planes, W, H, 6.5, 4.2);
  check('stack-projection: orthogonal XZ row 4 and YZ column 6 match numpy', o.nz === 7 && sum(o.xz) === 52822 && o.xz[0] === 148 && o.xz[2] === 182 && sum(o.yz) === 45045 && o.yz[1] === 139);
  // Merge: channel 1 green 100-3000, channel 2 magenta 500-2500 (slice 4), plane 1
  const m = merge([{ data: planes[0], colour: 'green', lo: 100, hi: 3000 }, { data: planes[3], colour: 'magenta', lo: 500, hi: 2500 }], W, H);
  const px = (x, y) => [m[4 * (y * W + x)], m[4 * (y * W + x) + 1], m[4 * (y * W + x) + 2]];
  check('stack-projection: merge of green and magenta matches the hand calculation', Math.abs(px(3, 2)[0] - 4.59) < 0.5 && Math.abs(px(3, 2)[1] - 2.198) < 0.5 && Math.abs(px(5, 5)[0] - 30.345) < 0.5 && px(5, 5)[0] === px(5, 5)[2]);
  const hot = merge([{ data: [10], colour: 'yellow', lo: 0, hi: 10 }, { data: [10], colour: 'cyan', lo: 0, hi: 10 }], 1, 1);
  check('stack-projection: yellow + cyan at full brightness clips to white; a channel switched off drops out', hot[0] === 255 && hot[1] === 255 && hot[2] === 255 && merge([{ data: [10], colour: 'green', lo: 0, hi: 10, on: false }], 1, 1)[1] === 0);
  check('stack-projection: equal display limits give black, not NaN', toRgba([5], 5, 5)[0] === 0);
  // TIFF reading: 5 pages, 12 x 16, 16-bit; numpy max projection sum 9625689, SD sum 3183224.3801561813
  for (const f of ['ij', 'pages']) {
    const b = fs.readFileSync(new URL(`../fixtures/stack-projection-${f}.tif`, import.meta.url)), s = readStack(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
    const pl = s.planes.map((p) => p.data);
    check(`stack-projection: ${f} TIFF reads 5 planes of 16 x 12, 16-bit`, s.planes.length === 5 && s.w === 16 && s.h === 12 && s.bits === 16);
    check(`stack-projection: ${f} TIFF projections match numpy (max sum 9625689, SD sum 3183224.38)`, sum(project(pl, 0, 4, 'max')) === 9625689 && close(sum(project(pl, 0, 4, 'sd')), 3183224.3801561813));
    if (f === 'ij') check('stack-projection: ImageJ description gives 0.25 um pixel, 2.5 z spacing and 0.5 s interval', close(s.cal.pixelSize, 0.25) && s.cal.unit === 'µm' && s.cal.zSpacing === 2.5 && s.cal.frameInterval === 0.5);
  }
  // 16-bit writer round trip
  const wr = writeGreyTiff(W, H, project(planes, 0, 6, 'max'), 0.5), back = readStack(wr.buffer);
  check('stack-projection: a maximum projection is written as 16-bit and reads back identical, with its pixel size', back.bits === 16 && back.planes[0].data.every((v, i) => v === project(planes, 0, 6, 'max')[i]) && close(back.cal.pixelSize, 0.5, 1e-5));
  const wf = readStack(writeGreyTiff(W, H, project(planes, 0, 3, 'mean')).buffer);
  check('stack-projection: an average projection with decimals is written as 32-bit float without rounding', wf.bits === 32 && close(wf.planes[0].data[5], project(planes, 0, 3, 'mean')[5], 1e-6));
  let threw = false; try { readStack(new ArrayBuffer(4)); } catch { threw = true; }
  check('stack-projection: a file that is not a TIFF gives an error, not a crash', threw);
  const [lo, hi] = autoRange([1, 2, 3, 4, 100], 0, 1);
  check('stack-projection: auto display range spans the data; a flat image still gets a width', lo === 1 && hi === 100 && autoRange([7, 7, 7])[1] === 8);
};
