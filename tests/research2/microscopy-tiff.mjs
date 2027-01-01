// Checks for BigTIFF, TIFF compression (LZW, Deflate, PackBits), tiled TIFF, pyramids and OME-TIFF in the microscopy
// loader (src/lib/sci/microscopy-load.ts via tiff.ts, microscopy-stack.ts, microscopy-ome.ts). Fixtures in
// tests/fixtures/microscopy-tiff/ were written by tifffile (make.py there) and read back with tifffile for their shapes and sums.
// Run: node tests/research2/microscopy-tiff.mjs
import { readFileSync } from 'node:fs';
import { loadFile } from '../../src/lib/sci/microscopy-load.ts';
import { readTiff } from '../../src/lib/sci/tiff.ts';
import { niceUnit } from '../../src/lib/sci/microscopy-stack.ts';
import { parseOme, lengthToUm } from '../../src/lib/sci/microscopy-ome.ts';

let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS' : 'FAIL') + '  ' + m); if (!c) fails++; };
const fx = (n) => { const b = readFileSync(new URL('../fixtures/microscopy-tiff/' + n, import.meta.url)); return new File([b], n); };
const bytes = (n) => new Uint8Array(readFileSync(new URL('../fixtures/microscopy-tiff/' + n, import.meta.url)));
const err = async (p) => { try { await p; return ''; } catch (e) { return e.message; } };
const val = (c, z, t, y, x) => 1000 * c + 300 * z + 90 * t + 12 * y + x;
const W = 12, H = 10;
const same = (plane, f) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (plane.data[y * W + x] !== f(y, x)) return false; return true; };

ok(niceUnit('micron') === 'µm' && niceUnit('nm') === 'nm' && niceUnit('<b title="x">mm') === 'b title=xmm', 'a unit read from a file cannot hold HTML');

// 1. BigTIFF, every compression, against the generator's pixels
for (const [n, label] of [['big-raw.tif', 'uncompressed'], ['big-lzw.tif', 'LZW with predictor'], ['big-deflate.tif', 'Deflate with predictor'], ['big-packbits.tif', 'PackBits']]) {
  const l = await loadFile(fx(n));
  ok(l.planes.length === 3 && l.w === W && l.h === H && [0, 1, 2].every((k) => same(l.planes[k], (y, x) => 500 * k + 12 * y + x)), `BigTIFF ${label}: 3 pages of ${W} x ${H} equal the generator's pixels`);
}
{ const b = bytes('big-raw.tif'); ok(b[2] === 43 && b[4] === 8, 'the BigTIFF fixture really is version 43 with 8-byte offsets (cross-read: tifffile says is_bigtiff True)'); }
// 2. Classic Deflate under both tag values (8 and 32946)
{ const a = await loadFile(fx('classic-deflate-8.tif')); ok(a.planes.length === 3 && same(a.planes[2], (y, x) => 1000 + 12 * y + x), 'classic TIFF, Deflate (compression 8): pixels right');
  const b = bytes('classic-deflate-8.tif'), dv = new DataView(b.buffer, b.byteOffset); let done = false;
  const ifd = dv.getUint32(4, true), n = dv.getUint16(ifd, true);
  for (let k = 0; k < n; k++) { const e = ifd + 2 + k * 12; if (dv.getUint16(e, true) === 259) { dv.setUint16(e + 8, 32946, true); done = true; } }
  const c = await loadFile(new File([b], 'adobe.tif')); ok(done && c.planes.length === 3 && same(c.planes[1], (y, x) => 500 + 12 * y + x), 'Deflate written as compression 32946 (Adobe) reads the same'); }
// 3. Tiled TIFFs, classic and BigTIFF
for (const n of ['big-tiled-lzw.tif', 'tiled-deflate.tif']) {
  const r = readTiff(bytes(n).slice().buffer, 1e8);
  ok(r.width === 32 && r.height === 32 && r.bands[0][0] === 0 && r.bands[0][20 * 32 + 5] === 100 + 20 + 5 && r.bands[0][3 * 32 + 25] === 7 + 3 + 25 && r.bands[0].reduce((s, v) => s + v, 0) === 86528, `${n}: 16 x 16 tiles put back in place (sum ${r.bands[0].reduce((s, v) => s + v, 0)} equals tifffile's 86528)`);
}
// 4. Calibration from a BigTIFF (resolution tag, no unit, so pixel size stays unset rather than guessed)
{ const l = await loadFile(fx('big-raw.tif')); ok(l.cal.pixelSize === undefined, 'a BigTIFF with a unitless resolution gives no made-up pixel size'); }
// 5. OME-TIFF: pixels, layout, calibration, channel names (channel-first file order)
const checkOme = async (n, tag) => {
  const l = await loadFile(fx(n)), P = l.planes;
  let good = P.length === 12;
  if (good) for (let t = 0; t < 2; t++) for (let z = 0; z < 3; z++) for (let c = 0; c < 2; c++) good = good && same(P[t * 6 + z * 2 + c], (y, x) => val(c, z, t, y, x));
  ok(good, `${tag}: all 12 planes come out channel, then slice, then time, with the generator's pixel values`);
  ok(l.layout && l.layout.channels === 2 && l.layout.slices === 3 && l.layout.frames === 2, `${tag}: layout is 2 channels x 3 slices x 2 time points`);
  ok(Math.abs(l.cal.pixelSize - 0.325) < 1e-9 && l.cal.unit === 'µm' && Math.abs(l.cal.zSpacing - 1.5) < 1e-9 && l.cal.frameInterval === 2.5, `${tag}: pixel size 0.325 µm, z spacing 1.5 µm, frame interval 2.5 s (got ${l.cal.pixelSize} ${l.cal.unit}, ${l.cal.zSpacing}, ${l.cal.frameInterval})`);
  ok(l.channelNames?.join() === 'DAPI,GFP' && /DAPI z1 t1$/.test(P[0].name) && /GFP z3 t2$/.test(P[11].name), `${tag}: channel names DAPI and GFP are in the plane names (${P[0].name} ... ${P[11].name})`);
};
await checkOme('ome-czt.ome.tif', 'OME-TIFF XYCZT');
await checkOme('ome-tzc.ome.tif', 'OME-TIFF XYTZC (planes stored in another order)');
await checkOme('ome-big-lzw.ome.tf8', 'BigTIFF OME-TIFF with LZW, nm and ms units converted');
// 6. OME-XML parser on its own
{ const d = parseOme('<?xml version="1.0"?><OME UUID="urn:uuid:a"><Image Name="A &amp; B"><Pixels DimensionOrder="XYZCT" SizeX="3" SizeY="2" SizeC="2" SizeZ="1" SizeT="1" PhysicalSizeX="650" PhysicalSizeXUnit="nm"><Channel Name="x"/><Channel Name="y"/><TiffData/></Pixels></Image></OME>');
  ok(d.uuid === 'urn:uuid:a' && d.images[0].name === 'A & B' && d.images[0].sizeC === 2 && d.images[0].channels.map((c) => c.name).join() === 'x,y' && d.images[0].tiffData[0].bare && lengthToUm('nm') === 1e-3 && lengthToUm('pixel') === undefined, 'parseOme reads sizes, entities, channels, a bare TiffData; units convert, "pixel" is not a length'); }
// 7. Several images (series) in one OME-TIFF: first loads, the rest are named
{ const l = await loadFile(fx('ome-two-series.ome.tif')); ok(l.planes.length === 2 && l.w === 12 && l.notes?.some((m) => /2 images/.test(m) && /second/.test(m)), `two series: the first (2 time points, 12 x 10) loads and the note names "second" (${l.notes?.[0]})`);
  const s2 = await loadFile(fx('ome-two-series.ome.tif'), 150e6, { series: 1 }); ok(s2.w === 9 && s2.h === 7 && s2.planes[0].data[0] === 77, 'asking for series 1 gives the 9 x 7 image of 77s'); }
// 8. Multi-file OME set
{ const a = fx('set-ch0.ome.tif'), b = fx('set-ch1.ome.tif');
  const one = await loadFile(a);
  ok(one.planes.length === 1 && !one.layout && one.notes?.some((m) => /multi-file/.test(m) && /set-ch1\.ome\.tif/.test(m)), `one file of a set loads only its own plane and names the missing file (${one.notes?.[0]?.slice(0, 120)})`);
  const both = await loadFile(a, 150e6, { siblings: [a, b] });
  ok(both.planes.length === 2 && same(both.planes[0], (y, x) => val(0, 0, 0, y, x)) && same(both.planes[1], (y, x) => val(1, 0, 0, y, x)) && !both.notes, 'giving both files of the set loads both channels in order, no note');
  ok(both.channelNames.join() === 'Red & co,Far-red' && both.cal.pixelSize === 0.5, 'set metadata: channel names ("&amp;" decoded) and 0.5 µm pixel size'); }
// 9. Floating point OME-TIFF with a millimetre pixel size
{ const l = await loadFile(fx('ome-float.ome.tif')); ok(l.bits === 32 && Math.abs(l.planes[0].data[3 * W + 4] - (3 + 4 / 8)) < 1e-6 && Math.abs(l.cal.pixelSize - 2000) < 1e-9, 'float32 OME-TIFF: values right, 2 mm converted to 2000 µm'); }
// 10. Pyramids: smaller levels are left out with a note, never loaded in place of the full image
{ const a = await loadFile(fx('pyramid-chain.tif')); ok(a.w === 32 && a.planes.length === 1 && a.notes?.[0].includes('2 smaller'), `chain pyramid: full 32 x 32 level only, note says 2 smaller levels left out`);
  const b = await loadFile(fx('pyramid-subifd.tif')); ok(b.w === 32 && b.h === 32 && b.planes.length === 1 && b.planes[0].data[32 + 1] === 4 && b.notes?.some((m) => /SubIFD/.test(m)), 'SubIFD pyramid (BigTIFF): full level loaded, note names the sub-images'); }
// 11. Refusals name what they cannot do
{ const j = await err(loadFile(fx('refuse-jpeg.tif'))); ok(/JPEG compression/.test(j) && /LZW, Deflate/.test(j), `JPEG refused by name: "${j.slice(0, 90)}"`);
  const k = await err(loadFile(fx('refuse-jp2k.tif'))); ok(/JPEG 2000/.test(k), `JPEG 2000 refused by name: "${k.slice(0, 90)}"`);
  const m = await err(loadFile(fx('refuse-lerc.tif'))); ok(/LERC/.test(m), `LERC refused by name: "${m.slice(0, 90)}"`); }
// 12. Size caps say what to aim for; a damaged file does not hang
{ const m = await err(loadFile(fx('ome-czt.ome.tif'), 1000)); ok(/too large/.test(m) && /planes/.test(m) && /fewer/.test(m), `over the sample cap: "${m.slice(0, 160)}"`);
  const big = new File([new Uint8Array(8)], 'huge.tif'); Object.defineProperty(big, 'size', { value: 3e9 }); const g = await err(loadFile(big)); ok(/3\.0 GB/.test(g) && /2 GB/.test(g), `a 3 GB file gets a message with its size: "${g.slice(0, 100)}"`);
  const cut = bytes('big-lzw.tif').slice(0, 60); ok((await err(loadFile(new File([cut], 'cut.tif')))).length > 0, 'a BigTIFF cut short gives an error, not a hang'); }
// 13. Existing behaviour: the ImageJ stack, classic LZW and the old fixtures still read
{ const b = readFileSync(new URL('../fixtures/stack-projection-ij.tif', import.meta.url)); const l = await loadFile(new File([b], 'ij.tif')); ok(l.planes.length > 1 && l.notes === undefined && l.w > 0, `ImageJ stack fixture still loads (${l.planes.length} planes of ${l.w} x ${l.h}), no new notes`); }

console.log(fails ? `${fails} FAILED` : 'ALL PASS');
process.exit(fails ? 1 : 0);
