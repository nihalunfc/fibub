// Checks for src/lib/sci/microscopy-czi.ts (Zeiss CZI reader). The fixtures in tests/fixtures/czi/ were written by pylibCZIrw
// (the libCZI writer) with tests/fixtures/czi/make-czi.py, which also reads them back with czifile and pylibCZIrw and compares
// every pixel of cztm.czi with the formula used below. Unsupported-feature files are made here by patching one field of a
// fixture. Run: node tests/research2/microscopy-czi.mjs
import { readFileSync } from 'node:fs';
import { readCzi, parseCziXml } from '../../src/lib/sci/microscopy-czi.ts';
const fx = (n) => new Uint8Array(readFileSync(new URL('../fixtures/czi/' + n, import.meta.url)));
const src = (b) => ({ size: b.length, read: async (o, l) => b.buffer.slice(b.byteOffset + o, b.byteOffset + Math.min(b.length, o + l)) });
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS' : 'FAIL') + '  ' + m); if (!c) fails++; };
const load = (b, max) => readCzi(src(b), 'img', max);
const refuse = async (b, re, m, max) => { try { await load(b, max); ok(false, m + ' (it loaded)'); } catch (e) { ok(re.test(e.message), `${m}: "${e.message.slice(0, 110)}"`); } };
const f = (c, z, t, x, y) => c * 4000 + z * 500 + t * 60 + x * 3 + y * 7;
// directory entry patching: every DV entry of the directory segment
function patch(b, fn) {
  const o = new Uint8Array(b), dv = new DataView(o.buffer), dir = Number(dv.getBigInt64(84, true)), n = dv.getInt32(dir + 32, true); let p = dir + 32 + 128;
  const ents = []; for (let i = 0; i < n; i++) { const nd = dv.getInt32(p + 28, true); ents.push({ p, nd }); p += 32 + 20 * nd; }
  ents.forEach((e, i) => fn(dv, e.p, i, e.nd)); return o;
}

// 1. the multi-channel, multi-slice, multi-time file: every pixel against the generator's formula
{ const r = await load(fx('cztm.czi'));
  ok(r.w === 12 && r.h === 10 && r.planes.length === 12, '2 channels x 3 slices x 2 frames of 12 x 10 give 12 planes');
  let bad = 0; for (let t = 0; t < 2; t++) for (let z = 0; z < 3; z++) for (let c = 0; c < 2; c++) { const p = r.planes[c + 2 * (z + 3 * t)].data; for (let y = 0; y < 10; y++) for (let x = 0; x < 12; x++) if (p[y * 12 + x] !== f(c, z, t, x, y)) bad++; }
  ok(bad === 0, 'all 1440 pixel values equal the generator formula (channel fastest, then slice, then time)');
  ok(r.channels === 2 && r.slices === 3 && r.frames === 2, 'layout is 2 channels, 3 slices, 2 time points');
  ok(Math.abs(r.cal.pixelSize - 0.25) < 1e-9 && r.cal.unit === 'µm' && Math.abs(r.cal.zSpacing - 0.5) < 1e-9, 'pixel size 0.25 µm and z spacing 0.5 µm come from the metres in the XML');
  ok(r.bits === 16 && !r.rgb, '16-bit grey, not colour');
  ok(r.planes[0].name === 'img DAPI z1 t1' && r.planes[3].name === 'img GFP z2 t1' && r.planes[11].name === 'img GFP z3 t2', 'plane names carry the channel name, slice and time point');
  ok(r.channelNames.join() === 'DAPI,GFP', 'channel names DAPI and GFP are reported'); }

// 2. 8-bit, float and colour
{ const r = await load(fx('gray8.czi')); let bad = 0; for (let y = 0; y < 7; y++) for (let x = 0; x < 9; x++) if (r.planes[0].data[y * 9 + x] !== (x * 11 + y * 5) % 256) bad++;
  ok(r.w === 9 && r.h === 7 && r.bits === 8 && bad === 0 && Math.abs(r.cal.pixelSize - 0.1) < 1e-9, 'Gray8: 9 x 7, 8 bits, values and 0.1 µm pixel size right'); }
{ const r = await load(fx('float32.czi')); let bad = 0; for (let y = 0; y < 6; y++) for (let x = 0; x < 8; x++) if (Math.abs(r.planes[0].data[y * 8 + x] - (x * 0.5 + y * 1.25 - 3)) > 1e-6) bad++;
  ok(bad === 0 && r.bits === 32 && r.cal.pixelSize === undefined, 'Gray32Float: negative and fractional values kept, no pixel size invented when the file has none'); }
for (const [n, k, bits] of [['bgr24.czi', 1, 8], ['bgr48.czi', 200, 16]]) { const r = await load(fx(n)); let bad = 0;
  for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) { const i = y * 6 + x; if (r.planes[0].data[i] !== (x + 1) * k || r.planes[1].data[i] !== (y + 2) * k || r.planes[2].data[i] !== (x + y + 3) * k) bad++; }
  ok(r.planes.length === 3 && r.rgb && r.bits === bits && bad === 0 && r.planes[0].name === `img red` && r.planes[2].name === 'img blue', `${n.slice(0, -4)}: stored B,G,R becomes red, green, blue planes with the right values`); }

// 3. mosaic and scenes
{ const r = await load(fx('mosaic.czi')); let bad = 0; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const tile = (y >= 8 ? 2 : 0) + (x >= 8 ? 1 : 0); if (r.planes[0].data[y * 16 + x] !== 100 * (tile + 1) + (x % 8)) bad++; }
  ok(r.w === 16 && r.h === 16 && bad === 0 && /4 tiles/.test(r.note), 'mosaic: 4 tiles of 8 x 8 are stitched by their X/Y positions into one 16 x 16 plane, with a note'); }
{ const r = await load(fx('scenes.czi'));
  ok(r.w === 6 && r.h === 6 && r.planes[0].data.every((v) => v === 11) && /2 scenes/.test(r.note), 'two scenes: the first is loaded at its own size (not a 106-wide canvas) and the note says there are 2'); }

// 4. refusals, each naming the feature
await refuse(fx('zstd0.czi'), /Zstd0.*cannot decode/, 'Zstd0 is named and refused');
await refuse(fx('zstd1.czi'), /Zstd1.*cannot decode/, 'Zstd1 is named and refused');
await refuse(patch(fx('gray8.czi'), (dv, p) => dv.setInt32(p + 18, 4, true)), /JPEG XR.*cannot decode/, 'JPEG XR is named and refused');
await refuse(patch(fx('gray8.czi'), (dv, p) => dv.setInt32(p + 18, 101, true)), /camera-specific packing \(code 101\)/, 'camera-specific packing is named and refused');
await refuse(patch(fx('gray8.czi'), (dv, p) => dv.setInt32(p + 18, 1, true)), /JPEG.*cannot decode/, 'JPEG compression is named and refused');
await refuse(patch(fx('gray8.czi'), (dv, p) => dv.setInt32(p + 2, 9, true)), /Bgra32/, 'an unsupported pixel type (Bgra32) is named and refused');
await refuse(patch(fx('gray8.czi'), (dv, p) => dv.setInt32(p + 2, 13, true)), /Gray64 \(double\)/, 'Gray64 is named and refused');
await refuse(patch(fx('gray8.czi'), (dv, p) => dv.setInt32(p + 14, 1, true)), /several \.czi files/, 'a file part that lives in another file is refused with advice');
await refuse(patch(fx('gray8.czi'), (dv, p, i, nd) => { for (let k = 0; k < nd; k++) { const q = p + 32 + 20 * k, c = String.fromCharCode(dv.getUint8(q)); if (c === 'X' || c === 'Y') dv.setInt32(q + 16, 4, true); } }), /only reduced-size/, 'a pyramid with no full-resolution level is refused, not shown as a thumbnail');
await refuse(fx('cztm.czi'), /12 planes.*Aim for about \d+ × \d+ pixels per plane/, 'a file over the size cap gives the plane count and a size to aim for', 1000);
await refuse(fx('cztm.czi').slice(0, 300), /too short/, 'a cut-off file is refused');
await refuse(new Uint8Array(1000), /does not look like a Zeiss CZI/, 'a file that is not a CZI is refused');
await refuse(fx('cztm.czi').slice(0, 11000), /ends before|damaged|no readable/, 'a CZI cut in the middle is refused rather than half read');
{ const o = new Uint8Array(fx('cztm.czi')); new DataView(o.buffer).setInt32(100, 1, true); await refuse(o, /not closed properly/, 'a CZI marked "update pending" is refused'); }

// 5. pyramid file with a full-resolution level: the lower levels are ignored with a note
{ const r = await load(patch(fx('mosaic.czi'), (dv, p, i, nd) => { if (i < 3) return; for (let k = 0; k < nd; k++) { const q = p + 32 + 20 * k, c = String.fromCharCode(dv.getUint8(q)); if (c === 'X' || c === 'Y') dv.setInt32(q + 16, 4, true); } dv.setUint8(p + 22, 1); }));
  ok(/Pyramid file: loaded the full-resolution level \(1 lower/.test(r.note) && /no tile/.test(r.note), 'a pyramid file loads its full-resolution subblocks and says how many lower-resolution ones it ignored'); }

// 6. metadata XML reader on a ZEN-style document (names with entities, dyes, objective, time increment)
{ const x = '<ImageDocument><Metadata><Information><Image><Dimensions><Channels><Channel Id="Channel:0" Name="A &amp; B"><DyeName>DAPI</DyeName></Channel><Channel Id="Channel:1"><Fluor>Alexa 488</Fluor></Channel></Channels><T><Positions><Interval><Start>0</Start><Increment>2.5</Increment></Interval></Positions></T></Dimensions></Image><Instrument><Objectives><Objective Id="Objective:1" Name="Plan 63x/1.4"><ObjectiveName>Plan-Apochromat 63x/1.40 Oil</ObjectiveName></Objective></Objectives></Instrument></Information><Scaling><Items><Distance Id="X"><Value>1.0E-07</Value></Distance><Distance Id="Y"><Value>1.0E-07</Value></Distance><Distance Id="Z"><Value>0</Value></Distance></Items></Scaling></Metadata></ImageDocument>';
  const i = parseCziXml(x);
  ok(Math.abs(i.px - 1e-7) < 1e-20 && i.pz === 0 && i.names[0] === 'A & B' && i.names[1] === 'Alexa 488' && i.dyes[0] === 'DAPI' && i.dt === 2.5 && i.objective === 'Plan-Apochromat 63x/1.40 Oil', 'XML: scaling in metres, a zero Z ignored, entity-decoded names, dye as fallback name, time increment, objective name');
  ok(parseCziXml('').px === 0 && parseCziXml('<a/>').names.length === 0, 'missing or empty XML gives no calibration, not an error'); }

console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
