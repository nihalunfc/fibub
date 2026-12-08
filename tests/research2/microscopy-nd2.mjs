// Checks for src/lib/sci/microscopy-nd2.ts (Nikon ND2 reader). The fixtures in tests/fixtures/microscopy/ were written by hand
// from the documented chunk layout (make-nd2.py) and read back with the `nd2` Python package, whose pixel values, pixel size,
// z step, channel names and axis sizes are stored in nd2-truth.json and compared here.
// Run: node tests/research2/microscopy-nd2.mjs
import { readFileSync } from 'node:fs';
import { readNd2 } from '../../src/lib/sci/microscopy-nd2.ts';
import { bufSource } from '../../src/lib/sci/microscopy-common.ts';
import { loadFile, listSeries } from '../../src/lib/sci/microscopy-load.ts';
const D = new URL('../fixtures/microscopy/', import.meta.url);
const bytes = (n) => readFileSync(new URL(n + '.nd2', D));
const T = JSON.parse(readFileSync(new URL('nd2-truth.json', D), 'utf8'));
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS' : 'FAIL') + '  ' + m); if (!c) fails++; };
const read = (n, max, opts) => readNd2(bufSource(bytes(n)), max ?? 150e6, n, opts);
const refuse = async (n, re, what, buf) => { try { await readNd2(bufSource(buf ?? bytes(n)), 150e6, n); ok(false, what + ' (no error)'); } catch (e) { ok(re.test(e.message), `${what}: "${e.message.slice(0, 110)}..."`); } };
const same = (planes, truth, off = 0) => planes.every((p, i) => p.data.every((v, j) => v === truth[off + i * p.data.length + j]));

{ // 1. channels x z x time, 16-bit, zlib
  const r = await read('nd2-c2z3t2-u16'), t = T['nd2-c2z3t2-u16'];
  ok(r.planes.length === 12 && r.w === 12 && r.h === 8 && r.bits === 16, '2 channels x 3 slices x 2 time points: 12 planes of 12 x 8, 16-bit');
  ok(same(r.planes, t.data), 'every pixel of all 12 planes equals what the nd2 Python package reads (planes ordered channel, then slice, then time)');
  ok(JSON.stringify(r.layout) === JSON.stringify({ channels: t.sizes.C, slices: t.sizes.Z, frames: t.sizes.T }), 'layout channels x slices x time equals the nd2 package axis sizes (2 x 3 x 2)');
  ok(Math.abs(r.cal.pixelSize - t.voxel[0]) < 1e-9 && r.cal.unit === 'µm' && Math.abs(r.cal.zSpacing - t.voxel[2]) < 1e-9, `pixel size ${r.cal.pixelSize} µm and z step ${r.cal.zSpacing} µm equal the nd2 package (${t.voxel[0]}, ${t.voxel[2]})`);
  ok(r.cal.frameInterval === 2, 'frame interval 2 s from the acquisition-times table (the file says 2000 ms)');
  ok(r.planes[0].name.includes('DAPI') && r.planes[1].name.includes('GFP') && t.channels.join() === 'DAPI,GFP', 'channel names DAPI and GFP are in the plane names and equal the nd2 package names');
  ok(/z3 t2$/.test(r.planes[11].name), `the last plane is named by its slice and time ("${r.planes[11].name}")`); }
{ // 2. 8-bit lossless (zlib)
  const r = await read('nd2-t3-u8-zlib'), t = T['nd2-t3-u8-zlib'];
  ok(r.planes.length === 3 && r.bits === 8 && same(r.planes, t.data) && r.layout.frames === 3, '8-bit zlib-compressed time series: 3 frames equal the nd2 package pixel for pixel');
  ok(r.cal.pixelSize === 0.5 && r.cal.frameInterval === 1.5, 'pixel size 0.5 µm and a 1.5 s interval (period 1500 ms) are read'); }
{ // 3. float
  const r = await read('nd2-f32'), t = T['nd2-f32'];
  ok(r.bits === 32 && r.planes.length === 1 && same(r.planes, t.data) && r.cal.pixelSize === undefined && r.layout === undefined, '32-bit float picture equals the nd2 package; a file that says it is not calibrated gives no pixel size'); }
{ // 4. positions, uncompressed with padded rows
  const t = T['nd2-p2'], a = await read('nd2-p2'), b = await read('nd2-p2', undefined, { series: 1 });
  ok(a.planes[0].name === 'nd2-p2 [Pos1]' && b.planes[0].name === 'nd2-p2 [Pos2]' && same(a.planes, t.data, 0) && same(b.planes, t.data, 96), 'two stage positions (uncompressed, rows padded by 6 bytes): position 1 by default and position 2 with series: 1 both equal the nd2 package');
  ok(a.images.join() === 'Pos1,Pos2' && a.picked === 0 && b.picked === 1 && /Pos2/.test(a.note) && /2 stage positions/.test(a.note), `the other positions are named in the note ("${a.note}")`); }
{ // 5. positions x time
  const t = T['nd2-p2t2-u16-zlib'], b = await read('nd2-p2t2-u16-zlib', undefined, { series: 1 });
  ok(b.planes.length === 2 && same(b.planes, t.data, 2 * 96) && b.layout.frames === 2 && b.cal.frameInterval === 2, 'positions x time (position loop outside time): position 2 gives its 2 time points, equal to the nd2 package'); }
{ // 6. RGB
  const r = await read('nd2-rgb'), t = T['nd2-rgb'];
  const interleaved = r.planes.every((p, k) => p.data.every((v, i) => v === t.data[i * 3 + k]));
  ok(r.rgb && r.planes.length === 3 && interleaved && /red$/.test(r.planes[0].name), '8-bit RGB picture gives red, green and blue planes (interleaved pixels), flagged rgb'); }
{ // 7. interrupted acquisition
  const r = await read('nd2-short'), t = T['nd2-short'];
  ok(r.planes.length === 2 && same([r.planes[0]], t.data, 0) && r.planes[1].data.every((v) => v === 0) && /1 of 2 pictures are missing/.test(r.note), 'an acquisition stopped early: the missing frame is empty and the note says so'); }
// 8. refusals
await refuse('nd2-lossy', /lossy compression.*JPEG 2000/, 'lossy compression is refused by name');
await refuse('nd2-nomap', /table of contents at the end.*missing/, 'a file without its chunk table is explained');
await refuse('nd2-old-jp2', /older ND2 file.*JPEG 2000/, 'the old JPEG 2000 ND2 variant is refused by name');
await refuse('x', /does not look like a Nikon ND2/, 'a non-ND2 file is refused', new Uint8Array(500).fill(7));
{ // 9. the size cap names a size to aim for
  try { await read('nd2-c2z3t2-u16', 1000); ok(false, 'cap (no error)'); } catch (e) { ok(/12 planes of 12 x 8/.test(e.message) && /About 10 planes of this size fit/.test(e.message), `a file over the cap says how many planes fit: "${e.message.slice(0, 150)}..."`); } }
{ // 10. lazy reading
  const src = bufSource(bytes('nd2-p2')); let got = 0; const counting = { size: src.size, read: async (o, n) => { const r = await src.read(o, n); got += r.length; return r; } };
  await readNd2(counting, 1, 'x', { headerOnly: true });
  ok(got < src.size * 0.6, `listing positions reads only headers (${got} of ${src.size} bytes)`); }
{ // 11. through loadFile and listSeries, the way the tools call it
  const f = new File([bytes('nd2-c2z3t2-u16')], 'Sample 1.ND2'), l = await loadFile(f);
  ok(l.name === 'Sample 1' && l.planes.length === 12 && l.layout.slices === 3 && l.cal.pixelSize === 0.325 && !l.rgb, 'loadFile opens a .ND2 file (any capitals) and returns name, planes, layout and calibration');
  const names = await listSeries(new File([bytes('nd2-p2')], 'a.nd2')), none = await listSeries(new File([bytes('nd2-f32')], 'a.nd2'));
  ok(names.join() === 'Pos1,Pos2' && none.length === 0, 'listSeries names the stage positions (and returns none for a single-position file)'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
process.exit(fails ? 1 : 0);
