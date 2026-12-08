// Nikon ND2 reader (the chunked "version 3" format that NIS-Elements writes): chunk map at the end of the file,
// ImageAttributesLV / ImageMetadataLV / ImageMetadataSeqLV metadata in Nikon's "lite variant" binary encoding,
// one ImageDataSeq|N chunk per frame (raw or zlib-"lossless"). DOM-free; the file is read in pieces through a Source.
// Refused by name: the older JPEG 2000 ND2 files, lossy-compressed frames, pixel types other than 8/16-bit integer and 32-bit float.
import { type Source, type MicroImage, type ReadOpts, FormatError, inflate, tooBig } from './microscopy-common.ts';
import type { Plane, Calibration } from './microscopy-stack.ts';

const dec = new TextDecoder('ascii');
const CHUNK_MAGIC = 0x0abeceda, MAP_SIG = 'ND2 CHUNK MAP SIGNATURE 0000001!', FILEMAP = 'ND2 FILEMAP SIGNATURE NAME 0001!';
type LV = any;

/** Decodes Nikon's lite-variant binary tree. Levels with only unnamed children become arrays, others objects. */
export function parseLV(u8: Uint8Array): LV {
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  const u16s = (p: number, n: number) => { let s = ''; for (let i = 0; i < n; i++) s += String.fromCharCode(dv.getUint16(p + 2 * i, true)); return s; };
  const big = (p: number, signed: boolean) => Number(signed ? dv.getBigInt64(p, true) : dv.getBigUint64(p, true));
  function level(pos: number, end: number, count: number): { items: [string, LV][]; pos: number } {
    const items: [string, LV][] = [];
    for (let i = 0; i < count && pos + 2 <= end; i++) {
      const cur = pos, type = u8[pos], nl = u8[pos + 1]; pos += 2;
      if (type === 76) throw new FormatError('A metadata block in this ND2 file is itself compressed (type "L"); that is not supported.');
      if (type === 0 || type === 10 || type > 11) throw new FormatError(`The ND2 metadata has an unknown entry type (${type}).`);
      const name = u16s(pos, Math.max(0, nl - 1)); pos += nl * 2;
      let v: LV;
      switch (type) {
        case 1: v = u8[pos] !== 0; pos += 1; break;
        case 2: v = dv.getInt32(pos, true); pos += 4; break;
        case 3: v = dv.getUint32(pos, true); pos += 4; break;
        case 4: v = big(pos, true); pos += 8; break;
        case 5: case 7: v = big(pos, false); pos += 8; break;
        case 6: v = dv.getFloat64(pos, true); pos += 8; break;
        case 8: { let e = pos; while (e + 1 < end && (u8[e] !== 0 || u8[e + 1] !== 0)) e += 2; v = u16s(pos, (e - pos) / 2); pos = e + 2; break; }
        case 9: { const n = big(pos, false); pos += 8; v = u8.subarray(pos, pos + n); pos += n; break; }
        default: { // 11: a level: item count, total length from the start of this entry, children, then one offset per child
          const n = dv.getUint32(pos, true), len = big(pos + 4, false), stop = Math.min(end, cur + len);
          const sub = level(pos + 12, stop, n).items;
          v = sub.length && sub.every(([k]) => k === '') ? sub.map(([, x]) => x) : Object.fromEntries(sub);
          pos = cur + len + n * 8;
        }
      }
      items.push([name, v]);
    }
    return { items, pos };
  }
  const top = level(0, u8.length, Infinity).items;
  return top.length === 1 ? Object.fromEntries(top) : Object.fromEntries(top);
}
const vals = (x: LV): LV[] => (Array.isArray(x) ? x : x && typeof x === 'object' && !(x instanceof Uint8Array) ? Object.values(x) : []);
const firstKey = (o: LV, k: string): LV => { if (!o || typeof o !== 'object' || o instanceof Uint8Array) return undefined; if (k in o) return o[k]; for (const v of Object.values(o)) { const r = firstKey(v, k); if (r !== undefined) return r; } return undefined; };

type Loop = { type: number; axis: 'T' | 'Z' | 'P' | 'U'; count: number; pars: LV; names?: string[] };
function loopsOf(exp: LV): Loop[] {
  const out: Loop[] = []; let node = exp, guard = 0;
  while (node && typeof node === 'object' && guard++ < 16) {
    const t = node.eType as number, p = node.uLoopPars;
    if (p && typeof p === 'object') {
      if (t === 1 && p.uiCount > 0) out.push({ type: t, axis: 'T', count: p.uiCount, pars: p });
      else if (t === 4 && p.uiCount > 0) out.push({ type: t, axis: 'Z', count: p.uiCount, pars: p });
      else if (t === 2) {
        let pts = vals(p.Points); const ok = node.pItemValid as Uint8Array | LV[] | undefined;
        if (ok && ok.length) pts = pts.filter((_, i) => ok[i]);
        if (pts.length) out.push({ type: t, axis: 'P', count: pts.length, pars: p, names: pts.map((q: LV, i: number) => String(q.dPosName || q.pPosName || `position ${i + 1}`)) });
      } else if (t === 8) {
        const ok = p.pPeriodValid as Uint8Array | LV[] | undefined; let n = 0;
        vals(p.pPeriod).forEach((q: LV, i: number) => { if (!ok || ok[i]) n += q.uiCount || 0; });
        if (n > 0) out.push({ type: t, axis: 'T', count: n, pars: vals(p.pPeriod)[0] ?? p });
      } else if (t === 6) { /* wavelength scan: not an axis here; channels come from the pixel components */ }
      else if (t !== 0) out.push({ type: t, axis: 'U', count: p.uiCount || p.pPlanes?.uiCount || 1, pars: p });
    }
    const nx = vals(node.ppNextLevelEx)[0]; node = nx && nx.SLxExperiment ? nx.SLxExperiment : nx;
  }
  return out;
}

export type Nd2Info = { w: number; h: number; comps: number; seq: number; bpc: number; float: boolean; lossless: boolean; widthBytes: number };

export async function readNd2(src: Source, maxSamples = 150e6, base = 'image', opts: ReadOpts = {}): Promise<MicroImage> {
  const head = await src.read(0, 16);
  const hv = new DataView(head.buffer, head.byteOffset, head.byteLength);
  if (head.length >= 8 && hv.getUint32(0, false) === 0x0c) throw new FormatError('This is an older ND2 file (NIS-Elements before version 4, JPEG 2000 inside). Only the newer chunked ND2 files are read here: in NIS-Elements use File > Save As ND2 (or export as TIFF), then open that.');
  if (head.length < 16 || hv.getUint32(0, true) !== CHUNK_MAGIC) throw new FormatError('This does not look like a Nikon ND2 file (the first bytes are not an ND2 chunk).');
  if (src.size < 100) throw new FormatError('This ND2 file is too short to hold any images.');
  const tail = await src.read(src.size - 40, 40);
  if (dec.decode(tail.subarray(0, 32)) !== MAP_SIG) throw new FormatError('The table of contents at the end of this ND2 file is missing, which usually means the acquisition was interrupted or the copy is incomplete. Re-copy the file, or export it from NIS-Elements.');
  const mapPos = Number(new DataView(tail.buffer, tail.byteOffset, 40).getBigUint64(32, true));

  const chunk = async (pos: number): Promise<{ name: string; data: Uint8Array; timeBytes: number }> => {
    const h = await src.read(pos, 16);
    if (h.length < 16) throw new FormatError('The ND2 file ends in the middle of a chunk.');
    const v = new DataView(h.buffer, h.byteOffset, 16);
    if (v.getUint32(0, true) !== CHUNK_MAGIC) throw new FormatError(`The ND2 chunk table points to a place that is not a chunk (offset ${pos}); the file may be damaged.`);
    const nl = v.getUint32(4, true), dl = Number(v.getBigUint64(8, true));
    const name = dec.decode((await src.read(pos + 16, nl)).subarray(0, nl)).replace(/\0.*$/s, '');
    return { name, data: await src.read(pos + 16 + nl, dl), timeBytes: 0 };
  };
  const mapChunk = await chunk(mapPos);
  if (!mapChunk.name.startsWith(FILEMAP)) throw new FormatError('The chunk table of this ND2 file is not where the file says it is; the file may be damaged.');
  const map = new Map<string, number>(); { const d = mapChunk.data, dv = new DataView(d.buffer, d.byteOffset, d.byteLength); let p = 0;
    for (;;) { const e = d.indexOf(0x21, p); if (e < 0) break; const name = dec.decode(d.subarray(p, e + 1)); if (name === MAP_SIG) break; if (e + 17 > d.length) break; map.set(name, Number(dv.getBigUint64(e + 1, true))); p = e + 17; } }
  const get = async (name: string) => { const o = map.get(name); return o === undefined ? undefined : (await chunk(o)).data; };

  // --- attributes ---
  const attrRaw = await get('ImageAttributesLV!');
  if (!attrRaw) throw new FormatError(map.has('ImageAttributes!') ? 'This is an older ND2 file (version 2, its attributes are in the older XML form); only the version 3 files that current NIS-Elements writes are read here. Re-save it as ND2 or TIFF from NIS-Elements.' : 'This ND2 file has no image attributes block, so the size of its pictures is unknown.');
  const A0 = parseLV(attrRaw), A = A0.SLxImageAttributes ?? A0;
  const w = A.uiWidth as number, h = A.uiHeight as number, comps = (A.uiComp as number) || 1, bpc = A.uiBpcInMemory as number, widthBytes = (A.uiWidthBytes as number) || w * comps * (bpc / 8), comp = A.eCompression === undefined ? 2 : (A.eCompression as number);
  if (!(w > 0 && h > 0)) throw new FormatError('The ND2 attributes give no picture size.');
  if (comp === 1) throw new FormatError('The pictures in this ND2 file use lossy compression (JPEG 2000 inside NIS-Elements). Only uncompressed and lossless (zlib) ND2 files are read here: re-save the file from NIS-Elements without lossy compression, or export TIFF.');
  if (comp !== 0 && comp !== 2) throw new FormatError(`This ND2 file uses a compression this reader does not know (code ${comp}).`);
  if (bpc !== 8 && bpc !== 16 && bpc !== 32) throw new FormatError(`This ND2 file stores ${bpc} bits per value; only 8-bit and 16-bit integer and 32-bit float are read here.`);
  const bps = bpc / 8, float = bpc === 32;
  const seqKeys = [...map.keys()].filter((k) => k.startsWith('ImageDataSeq|'));
  const seqCount = Math.max((A.uiSequenceCount as number) || 0, 0) || seqKeys.length;
  if (!seqKeys.length) throw new FormatError('This ND2 file has no picture data in it (no ImageDataSeq chunks).');

  // --- experiment loops, picture planes, calibration ---
  let loops: Loop[] = [], pic: LV = {}, expOk = true;
  try { const e = await get('ImageMetadataLV!'); if (e) { const r = parseLV(e); loops = loopsOf(r.SLxExperiment ?? r); } } catch (e) { expOk = false; }
  try { const m = await get('ImageMetadataSeqLV|0!'); if (m) { const r = parseLV(m); pic = r.SLxPictureMetadata ?? r; } } catch { /* names and pixel size just stay unknown */ }

  const notes: string[] = [];
  const total = loops.reduce((a, l) => a * l.count, 1);
  const known = expOk && loops.every((l) => l.axis !== 'U') && loops.filter((l) => l.axis === 'T').length <= 1 && loops.filter((l) => l.axis === 'Z').length <= 1 && loops.filter((l) => l.axis === 'P').length <= 1 && total === seqCount;
  let T = 1, Z = 1, P = 1; if (known) for (const l of loops) { if (l.axis === 'T') T = l.count; else if (l.axis === 'Z') Z = l.count; else P = l.count; }
  const idx = (t: number, z: number, p: number) => { // sequence index: the outermost loop varies slowest
    let k = 0; for (const l of loops) k = k * l.count + (l.axis === 'T' ? t : l.axis === 'Z' ? z : p); return k; };
  const posLoop = loops.find((l) => l.axis === 'P');
  const picked = known ? Math.min(Math.max(0, opts.series ?? 0), P - 1) : 0;
  if (!known) notes.push(seqCount > 1 ? `The file's acquisition loops could not be matched to its ${seqCount} frames, so they are listed in file order as plain planes without time or depth.` : '');
  const frames: number[] = [];
  if (known) { for (let t = 0; t < T; t++) for (let z = 0; z < Z; z++) frames.push(idx(t, z, picked)); } else for (let i = 0; i < seqCount; i++) frames.push(i);
  const nPl = frames.length * comps;
  if (opts.headerOnly) return { w, h, planes: [], bits: bpc, cal: {}, rgb: false, images: known && P > 1 ? posLoop!.names : undefined };
  if (nPl * w * h > maxSamples) throw tooBig(nPl, w, h, maxSamples);
  if (known && P > 1) notes.push(`This file has ${P} stage positions; position ${picked + 1} (${posLoop?.names?.[picked]}) is loaded. The others: ${posLoop!.names!.filter((_, i) => i !== picked).join(', ')}.`);

  // --- names ---
  const planesMeta = vals(pic?.sPicturePlanes?.sPlaneNew ?? pic?.sPicturePlanes?.sPlane);
  let chNames: string[] = [];
  if (planesMeta.length === comps) chNames = planesMeta.map((q: LV, i: number) => String(q.sDescription || '').trim() || (comps === 1 ? '' : `channel ${i + 1}`));
  const rgb = comps === 3 && bps === 1 && planesMeta.length <= 1;
  if (!chNames.length) chNames = rgb ? ['red', 'green', 'blue'] : comps === 1 ? [''] : Array.from({ length: comps }, (_, i) => `channel ${i + 1}`);

  // --- pixels ---
  const bname = known && P > 1 ? `${base} [${posLoop!.names![picked]}]` : base; // several positions: the plane names say which one this is
  const planes: Plane[] = []; let missing = 0;
  const rowStride = widthBytes;
  for (let fi = 0; fi < frames.length; fi++) {
    const off = map.get(`ImageDataSeq|${frames[fi]}!`);
    const outs = Array.from({ length: comps }, () => new Float32Array(w * h));
    if (off === undefined) missing++;
    else {
      const c = await chunk(off); let px = c.data.subarray(8);
      if (comp === 0) px = await inflate(px);
      if (px.length < (h - 1) * rowStride + w * comps * bps) { missing++; }
      else {
        const dv = new DataView(px.buffer, px.byteOffset, px.byteLength);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let k = 0; k < comps; k++) {
          const q = y * rowStride + (x * comps + k) * bps;
          outs[k][y * w + x] = bps === 1 ? px[q] : bps === 2 ? dv.getUint16(q, true) : dv.getFloat32(q, true);
        }
      }
    }
    for (let k = 0; k < comps; k++) {
      const t = known ? Math.floor(fi / Z) : 0, z = known ? fi % Z : fi;
      const parts = [chNames[k], known && Z > 1 ? `z${z + 1}` : '', known && T > 1 ? `t${t + 1}` : '', !known && frames.length > 1 ? `#${z + 1}` : ''].filter(Boolean);
      planes.push({ name: nPl === 1 ? bname : `${bname} ${parts.join(' ')}`.trim(), data: outs[k] });
    }
  }
  if (missing) notes.push(`${missing} of ${frames.length} pictures are missing or cut short in the file (an acquisition that stopped early); they show as empty.`);

  // --- calibration ---
  const cal: Calibration = {};
  const px = pic?.bCalibrated === false ? 0 : (pic?.dCalibration as number);
  let pxUm = px > 0 ? px : 0;
  if (!pxUm) { try { const cc = await get('ImageCalibrationLV|0!'); if (cc) { const v = firstKey(parseLV(cc), 'dCalibration'); if (v > 0) pxUm = v; } } catch { /* unknown */ } }
  if (pxUm > 0) { cal.pixelSize = pxUm; cal.unit = 'µm'; }
  const zl = loops.find((l) => l.axis === 'Z');
  if (known && Z > 1 && zl) { let s = Math.abs(zl.pars.dZStep || 0); if (!s && zl.count > 1) s = Math.abs((zl.pars.dZHigh || 0) - (zl.pars.dZLow || 0)) / (zl.count - 1); if (s > 0) cal.zSpacing = s; }
  if (known && T > 1) {
    let dt = 0;
    const times = await get('CustomData|AcqTimesCache!');
    if (times && times.length >= 8 * seqCount) { const tv = new DataView(times.buffer, times.byteOffset, times.byteLength); const a = idx(0, 0, picked), b = idx(T - 1, 0, picked); dt = (tv.getFloat64(8 * b, true) - tv.getFloat64(8 * a, true)) / 1000 / (T - 1); }
    if (!(dt > 0)) { const tl = loops.find((l) => l.axis === 'T'); if (tl && tl.pars.dPeriod > 0) dt = tl.pars.dPeriod / 1000; }
    if (dt > 0) cal.frameInterval = +dt.toPrecision(9);
  }
  const layout = known && (T > 1 || Z > 1 || comps > 1) ? { channels: comps, slices: Z, frames: T } : undefined;
  return { w, h, planes, bits: bpc, cal, rgb, layout, note: notes.filter(Boolean).join(' ') || undefined, images: known && P > 1 ? posLoop!.names : undefined, picked: known && P > 1 ? picked : undefined };
}
