// Leica LIF reader (LAS AF / LAS X "Leica Image File"): a test byte 0x70, an XML header in UTF-16 describing every image
// (channels, dimensions with their step sizes and byte strides), then one memory block per image. Several images per file:
// the one named by `opts.series` is read (default: the first with pixels) and every image is listed in `images`.
// Refused by name: mosaic (tile scan) images and the unnamed extra dimensions 6 to 8, pixel types other than 8/12/16-bit integer and 32-bit float.
import { type Source, type MicroImage, type ReadOpts, FormatError, parseXml, kid, kids, findAll, type XEl, tooBig } from './microscopy-common.ts';
import type { Plane, Calibration } from './microscopy-stack.ts';

const u32 = (b: Uint8Array, o: number) => new DataView(b.buffer, b.byteOffset, b.byteLength).getUint32(o, true);
const u64 = (b: Uint8Array, o: number) => Number(new DataView(b.buffer, b.byteOffset, b.byteLength).getBigUint64(o, true));
const utf16 = (b: Uint8Array) => new TextDecoder('utf-16le').decode(b);

type Dim = { id: number; n: number; origin: number; length: number; unit: string; inc: number };
type Chan = { bytesInc: number; res: number; float: boolean; lut: string };
export type LifImage = { name: string; mem: string; memSize: number; dims: Map<number, Dim>; chans: Chan[]; el: XEl };

const DIM_NAME: Record<number, string> = { 1: 'x', 2: 'y', 3: 'z', 4: 'time', 5: 'detection wavelength', 6: 'dimension 6', 7: 'dimension 7', 8: 'dimension 8', 9: 'illumination wavelength', 10: 'mosaic tile' };

function collect(el: XEl, path: string[], out: LifImage[]) {
  const holder = kid(el, 'Children');
  for (const e of [...kids(el, 'Element'), ...(holder ? kids(holder, 'Element') : [])]) {
    const name = e.attrs.Name ?? 'image', p = [...path, name], img = kid(kid(e, 'Data'), 'Image');
    if (img) {
      const d = kid(img, 'ImageDescription'), mem = kid(e, 'Memory'), dims = new Map<number, Dim>();
      for (const x of kids(kid(d, 'Dimensions') ?? e, 'DimensionDescription')) dims.set(+x.attrs.DimID, { id: +x.attrs.DimID, n: +x.attrs.NumberOfElements || 1, origin: +x.attrs.Origin || 0, length: +x.attrs.Length || 0, unit: x.attrs.Unit ?? '', inc: +x.attrs.BytesInc || 0 });
      const chans = kids(kid(d, 'Channels') ?? e, 'ChannelDescription').map((c) => ({ bytesInc: +c.attrs.BytesInc || 0, res: +c.attrs.Resolution || 8, float: +c.attrs.DataType === 1, lut: c.attrs.LUTName ?? '' }));
      out.push({ name: p.slice(1).join('/') || name, mem: mem?.attrs.MemoryBlockID ?? '', memSize: +(mem?.attrs.Size ?? 0), dims, chans, el: img });
    }
    collect(e, p, out);
  }
}

const UNIT_UM: Record<string, number> = { m: 1e6, cm: 1e4, mm: 1e3, um: 1, 'µm': 1, 'μm': 1, nm: 1e-3 };
const UNIT_S: Record<string, number> = { s: 1, ms: 1e-3, min: 60, h: 3600 };

/** Names of the images in a LIF file (the XML header only is read). */
export async function listLifImages(src: Source): Promise<string[]> { return (await readHeader(src)).images.map((i) => i.name); }

async function readHeader(src: Source) {
  const head = await src.read(0, 13);
  if (head.length < 13 || head[0] !== 0x70 || head[8] !== 0x2a) throw new FormatError('This does not look like a Leica LIF file (the first bytes are not a LIF header).');
  const xmlChars = u32(head, 9), xmlBytes = await src.read(13, xmlChars * 2);
  if (xmlBytes.length < xmlChars * 2) throw new FormatError('This LIF file ends inside its XML header, so it is incomplete. Re-copy it.');
  const root = parseXml(utf16(xmlBytes).replace(/\0+$/, ''));
  const images: LifImage[] = []; collect(root, [], images);
  // memory blocks, found by walking their small headers
  const blocks = new Map<string, { offset: number; len: number }>(); let pos = 13 + xmlChars * 2, truncated = false;
  while (pos + 14 <= src.size) {
    const h = await src.read(pos, 32);
    if (h[0] !== 0x70 || h[1] || h[2] || h[3]) { truncated = true; break; }
    let len: number, p = pos + 9; // 0x70 0 0 0, int32 size, 0x2a, length (4 bytes; 8 in newer LAS X), 0x2a, name length, name
    if (h[8] !== 0x2a) { truncated = true; break; }
    if (h[13] === 0x2a) { len = u32(h, 9); p = pos + 14; } else if (h[17] === 0x2a) { len = u64(h, 9); p = pos + 18; } else { truncated = true; break; }
    const nl = u32(await src.read(p, 4), 0) * 2, name = utf16(await src.read(p + 4, nl));
    blocks.set(name, { offset: p + 4 + nl, len }); pos = p + 4 + nl + len;
  }
  return { images, blocks, truncated, root };
}

export async function readLif(src: Source, maxSamples = 150e6, base = 'image', opts: ReadOpts = {}): Promise<MicroImage> {
  const { images, blocks, truncated } = await readHeader(src);
  if (!images.length) throw new FormatError('No images were found in this LIF file (it holds only folders or settings).');
  const withData = images.map((im, i) => (im.memSize > 0 ? i : -1)).filter((i) => i >= 0);
  if (!withData.length) throw new FormatError('The images in this LIF file hold no pixel data (their memory size is zero).');
  const notes: string[] = [];
  const sel = opts.series !== undefined ? Math.min(Math.max(0, opts.series), images.length - 1) : withData[0];
  const im = images[sel];
  if (!(im.memSize > 0)) throw new FormatError(`The image "${im.name}" in this LIF file holds no pixel data.`);
  const X = im.dims.get(1), Y = im.dims.get(2);
  if (!X || !Y) throw new FormatError(`The image "${im.name}" has no x and y dimensions, so it is not a picture this reader can show (it may be a line scan or a sensor trace).`);
  for (const id of [6, 7, 8, 10]) { const d = im.dims.get(id); if (d && d.n > 1) throw new FormatError(`The image "${im.name}" has ${d.n} steps in the ${DIM_NAME[id]} dimension${id === 10 ? ' (a tile scan or mosaic)' : ''}, which this reader does not support yet. Merge or export it in LAS X (or save as TIFF) first.`); }
  if (!im.chans.length) throw new FormatError(`The image "${im.name}" lists no channels.`);
  const { w, h } = { w: X.n, h: Y.n };
  const Z = im.dims.get(3)?.n ?? 1, T = im.dims.get(4)?.n ?? 1, L1 = im.dims.get(5)?.n ?? 1, L2 = im.dims.get(9)?.n ?? 1, C = im.chans.length;
  const res = im.chans[0].res, float = im.chans[0].float;
  if (im.chans.some((c) => c.res !== res || c.float !== float)) throw new FormatError(`The channels of "${im.name}" have different bit depths; that is not supported.`);
  if (float ? res !== 32 : ![8, 10, 12, 14, 16].includes(res)) throw new FormatError(`The image "${im.name}" stores ${res}-bit ${float ? 'floating point' : 'integer'} values; only 8 to 16-bit integer and 32-bit float are read here.`);
  const bps = float || res > 16 ? 4 : res > 8 ? 2 : 1, nCh = C * L1 * L2, nPl = nCh * Z * T;
  if (nPl * w * h > maxSamples) throw tooBig(nPl, w, h, maxSamples);
  const block = blocks.get(im.mem);
  if (!block) throw new FormatError(truncated ? 'This LIF file is cut off before the picture data of the image you asked for (an interrupted copy or save). Re-copy it, or open an earlier image.' : `The picture data of "${im.name}" (${im.mem}) is not in the file.`);
  if (block.len < im.memSize) notes.push('The file is shorter than its header says (an interrupted save), so the last planes show as empty.');

  // channel names: dye names from the setting's MultiBand entries when there are any, else the colour name
  const dyes = new Map<number, string>();
  for (const mbd of findAll(im.el, 'MultiBand')) { const c = +mbd.attrs.Channel, d = (mbd.attrs.DyeName ?? '').trim(); if (c > 0 && d && !dyes.has(c)) dyes.set(c, d); }
  const chName = (c: number) => dyes.get(c + 1) || im.chans[c].lut.trim() || `channel ${c + 1}`;
  const rgb = C === 3 && res === 8 && im.chans.every((c, i) => c.lut.toLowerCase() === ['red', 'green', 'blue'][i]);

  const bname = images.length > 1 ? `${base} [${im.name}]` : base; // several images: the plane names say which one this is
  const planes: Plane[] = []; let empty = 0;
  const d5 = im.dims.get(5), d9 = im.dims.get(9), dz = im.dims.get(3), dt = im.dims.get(4);
  for (let t = 0; t < T; t++) for (let z = 0; z < Z; z++) for (let b = 0; b < L2; b++) for (let a = 0; a < L1; a++) for (let c = 0; c < C; c++) {
    const off = im.chans[c].bytesInc + (dz?.inc ?? 0) * z + (dt?.inc ?? 0) * t + (d5?.inc ?? 0) * a + (d9?.inc ?? 0) * b;
    const span = (h - 1) * Y.inc + (w - 1) * X.inc + bps, o = new Float32Array(w * h);
    if (X.inc < bps || Y.inc < 0 || span > w * h * bps * 64) throw new FormatError(`The pixel layout of "${im.name}" (bytes between pixels ${X.inc}, between rows ${Y.inc}) is not one this reader handles.`);
    if (off + span > block.len) empty++;
    else {
      const buf = await src.read(block.offset + off, span);
      if (buf.length < span) empty++;
      else {
        const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = y * Y.inc + x * X.inc; o[y * w + x] = bps === 1 ? buf[q] : bps === 2 ? dv.getUint16(q, true) : float ? dv.getFloat32(q, true) : dv.getUint32(q, true); }
      }
    }
    const parts = [nCh > 1 ? (L1 * L2 > 1 ? `${chName(c)} ${[L1 > 1 ? `${DIM_NAME[5]} ${a + 1}` : '', L2 > 1 ? `${DIM_NAME[9]} ${b + 1}` : ''].filter(Boolean).join(' ')}` : chName(c)) : '', Z > 1 ? `z${z + 1}` : '', T > 1 ? `t${t + 1}` : ''].filter(Boolean);
    planes.push({ name: nPl === 1 ? bname : `${bname} ${parts.join(' ')}`, data: o });
  }
  if (empty) notes.push(`${empty} of ${nPl} planes are missing from the file and show as empty.`);
  if (L1 * L2 > 1) notes.push(`The ${L1 > 1 ? DIM_NAME[5] : DIM_NAME[9]} steps are listed as extra channels.`);
  if (images.length > 1) notes.push(`This file holds ${images.length} images; "${im.name}" is loaded. All: ${images.map((i) => i.name).join(', ')}.`);

  const cal: Calibration = {};
  const step = (d: Dim | undefined) => (d && d.n > 1 && d.length ? Math.abs(d.length) / (d.n - 1) : 0);
  const um = UNIT_UM[(X.unit || '').trim()], sx = step(X);
  if (um && sx > 0) { cal.pixelSize = +(sx * um).toPrecision(9); cal.unit = 'µm'; }
  const uz = dz ? UNIT_UM[dz.unit.trim()] : 0, sz = step(dz);
  if (uz && sz > 0) cal.zSpacing = +(sz * uz).toPrecision(9);
  const ut = dt ? UNIT_S[dt.unit.trim()] : 0, st = step(dt);
  if (ut && st > 0) cal.frameInterval = +(st * ut).toPrecision(9);
  const layout = nPl > 1 ? { channels: nCh, slices: Z, frames: T } : undefined;
  return { w, h, planes, bits: bps * 8, cal, rgb, layout, note: notes.join(' ') || undefined, images: images.length > 1 ? images.map((i) => i.name) : undefined, picked: images.length > 1 ? sel : undefined };
}
