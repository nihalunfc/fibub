// Checks for src/lib/sci/microscopy-lif.ts (Leica LIF reader). The fixtures in tests/fixtures/microscopy/ were written by hand
// from the documented layout (make-lif.py); lif-truth.json holds what the `readlif` Python package reads from them (pixels, step
// sizes, bit depth, channel count), lif-own-truth.json the arrays the generator wrote (for cases readlif does not cover).
// Run: node tests/research2/microscopy-lif.mjs
import { readFileSync } from 'node:fs';
import { readLif } from '../../src/lib/sci/microscopy-lif.ts';
import { bufSource } from '../../src/lib/sci/microscopy-common.ts';
import { loadFile, listSeries } from '../../src/lib/sci/microscopy-load.ts';
const D = new URL('../fixtures/microscopy/', import.meta.url);
const bytes = (n) => readFileSync(new URL(n + '.lif', D));
const RL = JSON.parse(readFileSync(new URL('lif-truth.json', D), 'utf8')), OWN = JSON.parse(readFileSync(new URL('lif-own-truth.json', D), 'utf8'));
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS' : 'FAIL') + '  ' + m); if (!c) fails++; };
const read = (n, max, opts) => readLif(bufSource(bytes(n)), max ?? 150e6, n, opts);
const refuse = async (buf, re, what) => { try { await readLif(bufSource(buf), 150e6, 'x'); ok(false, what + ' (no error)'); } catch (e) { ok(re.test(e.message), `${what}: "${e.message.slice(0, 120)}..."`); } };
const same = (planes, truth) => planes.length === truth.length && planes.every((p, i) => p.data.length === truth[i].length && p.data.every((v, j) => v === truth[i][j]));

{ // 1. channels x z x time, 16-bit
  const r = await read('lif-czt-u16'), t = RL['lif-czt-u16'][0];
  ok(r.planes.length === 12 && r.w === 12 && r.h === 8 && r.bits === 16 && same(r.planes, t.planes), '2 channels x 3 slices x 2 time points, 16-bit: all 12 planes equal what readlif reads, pixel for pixel');
  ok(JSON.stringify(r.layout) === JSON.stringify({ channels: t.channels, slices: t.dims[2], frames: t.dims[3] }), 'layout channels x slices x time equals the readlif dimensions (2 x 3 x 2)');
  ok(Math.abs(r.cal.pixelSize - 1 / t.scale[0]) < 1e-9 && r.cal.unit === 'µm' && Math.abs(r.cal.zSpacing - 1 / t.scale[2]) < 1e-9, `pixel size ${r.cal.pixelSize} µm and z step ${r.cal.zSpacing} µm equal readlif's scales (1/${t.scale[0].toFixed(4)}, 1/${t.scale[2]})`);
  ok(r.cal.frameInterval === 2 && Math.abs(r.cal.frameInterval - 1 / t.scale[3]) < 1e-9, 'frame interval 2 s from the time dimension (length 2 s over 1 step)');
  ok(r.planes[0].name.includes('DAPI') && r.planes[1].name.includes('Alexa 488'), 'channel names come from the dye names of the setting when it has them'); }
{ // 2. several images in one file
  const rl = RL['lif-multi'], a = await read('lif-multi'), b = await read('lif-multi', undefined, { series: 1 }), c = await read('lif-multi', undefined, { series: 2 });
  ok(a.planes[0].name === "lif-multi [Folder A/Series002]" && a.picked === 0 && same(a.planes, rl[0].planes) && a.bits === 8 && a.images.length === 3, 'a file with 3 images (one inside a folder): the first loads by default, equal to readlif');
  ok(same(b.planes, rl[1].planes) && same(c.planes, rl[2].planes) && c.picked === 2, 'series: 1 and series: 2 load the second and third image, each equal to readlif');
  ok(a.images.join() === 'Folder A/Series002,Folder A/Series001,Folder A/Series003' && /holds 3 images; "Folder A\/Series002" is loaded/.test(a.note), `every image is named, with its folder, in the note ("${a.note.slice(0, 80)}...")`);
  ok(c.planes[0].name.endsWith('Red z1') && c.cal.pixelSize === 0.2, 'the colour name is used when there is no dye name (Red, Green); the third image has its own pixel size 0.2 µm'); }
{ // 3. channel after z in memory (readlif assumes the other order; byte strides decide here)
  const r = await read('lif-zct-order'), o = OWN['lif-zct-order'][0];
  ok(same(r.planes, o.planes), 'a file whose channels are stored after the slices (different byte strides) still returns every plane in the right place'); }
{ // 4. 8-byte block lengths (newer LAS X)
  const r = await read('lif-bigblock'), t = RL['lif-bigblock'][0];
  ok(same(r.planes, t.planes), 'memory blocks with 8-byte lengths are read (equal to readlif)'); }
{ // 5. float
  const r = await read('lif-f32'), o = OWN['lif-f32'][0];
  ok(r.bits === 32 && same(r.planes, o.planes), '32-bit float image: values equal the generator'); }
{ // 6. cut-off file
  const r = await read('lif-truncated'), o = OWN['lif-czt-u16'][0];
  ok(r.planes.length === 12 && same(r.planes.slice(0, 5), o.planes.slice(0, 5)) && r.planes[11].data.every((v) => v === 0) && /interrupted save/.test(r.note) && /6 of 12 planes are missing/.test(r.note), 'a file cut short keeps the planes that are complete, shows the others as empty and says so'); }
// 7. refusals
await refuse(bytes('lif-mosaic'), /4 steps in the mosaic tile dimension.*does not support/, 'a tile scan (mosaic) is refused by name');
await refuse(new Uint8Array(300).fill(3), /does not look like a Leica LIF/, 'a non-LIF file is refused');
{ const b = Uint8Array.from(bytes('lif-czt-u16')); await refuse(b.subarray(0, 600), /ends inside its XML header|cut off|incomplete/, 'a file cut inside the XML header is explained'); }
{ // 8. the size cap names a size to aim for
  try { await read('lif-czt-u16', 1000); ok(false, 'cap (no error)'); } catch (e) { ok(/12 planes of 12 x 8/.test(e.message) && /About 10 planes of this size fit/.test(e.message), `a file over the cap says how many planes fit: "${e.message.slice(0, 150)}..."`); } }
{ // 9. an unsupported bit depth is named: Resolution="8" patched to "3" in the XML (same length, UTF-16)
  const b = Buffer.from(bytes('lif-bigblock')), at = b.indexOf(Buffer.from('Resolution="8"', 'utf16le'));
  if (at >= 0) Buffer.from('Resolution="3"', 'utf16le').copy(b, at);
  await refuse(b, /stores 3-bit integer values; only 8 to 16-bit integer and 32-bit float/, 'an unsupported bit depth is named'); }
{ // 10. lazy reading and the tools' own entry points
  const src = bufSource(bytes('lif-multi')); let got = 0; const counting = { size: src.size, read: async (o, n) => { const r = await src.read(o, n); got += r.length; return r; } };
  await readLif(counting, 150e6, 'x');
  ok(got < src.size * 0.75, `only the chosen image's bytes plus the headers are read (${got} of ${src.size} bytes for the 1-plane first image)`);
  const l = await loadFile(new File([bytes('lif-czt-u16')], 'My Data.LIF'));
  ok(l.name === 'My Data' && l.planes.length === 12 && l.layout.channels === 2 && l.cal.zSpacing === 0.5, 'loadFile opens a .LIF file and returns name, planes, layout and calibration');
  const names = await listSeries(new File([bytes('lif-multi')], 'a.lif'));
  ok(names.length === 3 && names[1] === 'Folder A/Series001', 'listSeries names the images in the file for a picker'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
process.exit(fails ? 1 : 0);
