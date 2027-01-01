// Shared, DOM-free helpers for the microscopy tools (stack projection, kymograph, colocalisation, wound healing):
// a multi-page TIFF reader (one plane per page and band, ImageJ hyperstack info, pixel size) and a grey TIFF writer.
import { firstIfdOffset, readTags, readTiff } from './tiff.ts';

export type Plane = { name: string; data: Float32Array };
export type Calibration = { pixelSize?: number; unit?: string; frameInterval?: number; zSpacing?: number };
export type Stack = { w: number; h: number; planes: Plane[]; bits: number; channels: number; slices: number; frames: number; cal: Calibration; note: string; /** plain-English remarks, e.g. a pyramid's smaller levels were left out */ notes?: string[] };

/** Pulls the ImageJ "key=value" lines out of an ImageDescription. */
export function imagejDescription(desc: string): Record<string, string> {
  const o: Record<string, string> = {};
  if (!/^ImageJ=/.test(desc)) return o;
  for (const line of desc.split(/\r?\n/)) { const k = line.indexOf('='); if (k > 0) o[line.slice(0, k).trim()] = line.slice(k + 1).trim(); }
  return o;
}
// The tools show the unit inside their tables, so characters that could start HTML are dropped: the text comes from the file.
export const niceUnit = (u: string) => (/^(micron|microns|um|µm|µm|μm)$/i.test(u) ? 'µm' : u.replace(/[<>&"'`]/g, '').trim().slice(0, 20));

/**
 * Reads every page of a classic TIFF. Each band of each page becomes one plane (so an RGB page gives three).
 * ImageJ stacks that store only the first page's tags with the other planes following it are handled too.
 */
export function readStack(buf: ArrayBuffer, maxSamples = 150e6): Stack {
  const first = readTags(buf);
  const dv = new DataView(buf), t = first.tags;
  if (((first.tags.get(254)?.values as number[] | undefined)?.[0] ?? 0) & 1) throw new Error('The first image in this TIFF is marked as a reduced-resolution preview (a pyramid listed smallest level first), so it is not loaded in case it is a thumbnail. Export the full-resolution image as a plain or OME-TIFF.');
  const offsets: number[] = [], notes: string[] = []; let at = firstIfdOffset(buf), guard = 0, cur = first, reduced = 0;
  for (;;) {
    // A page marked "reduced-resolution" (NewSubfileType bit 0) is a pyramid level: the full-size pages are the ones we read.
    if ((((cur.tags.get(254)?.values as number[] | undefined)?.[0] ?? 0) & 1) && offsets.length) reduced++; else offsets.push(at);
    const nx = cur.next; if (!nx || ++guard > 50000 || nx + 2 > buf.byteLength) break; at = nx; cur = readTags(buf, at);
  }
  if (reduced) notes.push(`This is a pyramid file: ${reduced} smaller preview level${reduced > 1 ? 's were' : ' was'} left out and the full-resolution pages are loaded.`);
  if (t.has(330) && !(t.get(330)!.values as number[]).every((v) => !v)) notes.push('Smaller resolution levels stored as sub-images (SubIFDs) were left out; the full-resolution image is loaded.');
  const desc = typeof t.get(270)?.values === 'string' ? (t.get(270)!.values as string) : '';
  const ij = imagejDescription(desc);
  const W = (t.get(256)!.values as number[])[0], H = (t.get(257)!.values as number[])[0];
  const spp = (t.get(277)?.values as number[] | undefined)?.[0] ?? 1;
  const planes: Plane[] = []; let bits = 8, total = 0;
  const imagesN = Number(ij.images) || 0;
  const comp = (t.get(259)?.values as number[] | undefined)?.[0] ?? 1;
  if (offsets.length === 1 && imagesN > 1 && comp === 1 && !t.has(322)) {
    // ImageJ writes one IFD and the planes follow one another.
    bits = (t.get(258)!.values as number[])[0];
    const fmt = (t.get(339)?.values as number[] | undefined)?.[0] ?? 1, bps = bits / 8, size = W * H * spp * bps, start = (t.get(273)!.values as number[])[0];
    if (W * H * spp * imagesN > maxSamples) throw new Error('This stack is too large for the browser here.');
    if (start + size * imagesN > buf.byteLength) throw new Error('The file ends before the last plane.');
    const le = first.le;
    for (let i = 0; i < imagesN; i++) for (let s = 0; s < spp; s++) {
      const d = new Float32Array(W * H);
      for (let p = 0; p < W * H; p++) { const q = start + i * size + (p * spp + s) * bps; d[p] = fmt === 3 ? (bps === 4 ? dv.getFloat32(q, le) : dv.getFloat64(q, le)) : bps === 1 ? dv.getUint8(q) : bps === 2 ? (fmt === 2 ? dv.getInt16(q, le) : dv.getUint16(q, le)) : dv.getUint32(q, le); }
      planes.push({ name: '', data: d });
    }
  } else {
    offsets.forEach((o, i) => {
      total += W * H * spp; if (total > maxSamples) throw new Error('This stack is too large for the browser here.');
      const r = readTiff(buf, maxSamples, o); bits = r.bits;
      if (r.width !== W || r.height !== H) throw new Error(`Page ${i + 1} is ${r.width} × ${r.height}, not ${W} × ${H}; all pages must be the same size.`);
      r.bands.forEach((b) => planes.push({ name: '', data: b }));
    });
  }
  let channels = Number(ij.channels) || 1, slices = Number(ij.slices) || 1, frames = Number(ij.frames) || 1;
  if (channels * slices * frames !== planes.length) { channels = spp; slices = planes.length / spp; frames = 1; }
  planes.forEach((p, i) => { p.name = planes.length === 1 ? 'Image' : `Plane ${i + 1}`; });
  const cal: Calibration = {};
  const xr = (t.get(282)?.values as number[] | undefined)?.[0], ru = (t.get(296)?.values as number[] | undefined)?.[0] ?? 2;
  if (xr && xr > 0 && isFinite(xr)) {
    if (ij.unit) { cal.pixelSize = 1 / xr; cal.unit = niceUnit(ij.unit); }
    else if (ru === 3) { cal.pixelSize = 1e4 / xr; cal.unit = 'µm'; }
    else if (ru === 2 && xr !== 1 && xr !== 72 && xr !== 96) { cal.pixelSize = 25400 / xr; cal.unit = 'µm'; }
  }
  if (cal.pixelSize && Math.abs(cal.pixelSize - 1) < 1e-9 && !ij.unit) delete cal.pixelSize;
  if (ij.spacing && Number(ij.spacing) > 0) cal.zSpacing = Number(ij.spacing);
  if (ij.finterval && Number(ij.finterval) > 0) cal.frameInterval = Number(ij.finterval);
  return { w: W, h: H, planes, bits, channels, slices, frames, cal, note: ij.images ? 'ImageJ stack' : '', notes };
}

/** Writes grey planes as an uncompressed little-endian TIFF: 16-bit unsigned when every value is a whole number from 0 to 65535, else 32-bit float. Optional pixel size in micrometres (ImageJ style). */
export function writeGreyTiff(w: number, h: number, v: ArrayLike<number>, pixelUm?: number): Uint8Array {
  let int = true;
  for (let i = 0; i < v.length; i++) { const x = v[i]; if (!(x >= 0 && x <= 65535 && Number.isInteger(x))) { int = false; break; } }
  const bits = int ? 16 : 32, bps = bits / 8, nData = w * h * bps;
  const desc = new TextEncoder().encode(`ImageJ=1.53t\nunit=${pixelUm ? 'micron' : 'pixel'}\n\0`);
  const nEnt = 12 + (pixelUm ? 2 : 0);
  const ifdLen = 2 + nEnt * 12 + 4, descOff = 8 + ifdLen, resOff = descOff + desc.length + (desc.length & 1), dataOff = resOff + 16;
  const out = new Uint8Array(dataOff + nData), dv = new DataView(out.buffer);
  out[0] = out[1] = 0x49; dv.setUint16(2, 42, true); dv.setUint32(4, 8, true); dv.setUint16(8, nEnt, true);
  let k = 0;
  const put = (id: number, type: number, count: number, val: number) => { const a = 10 + k++ * 12; dv.setUint16(a, id, true); dv.setUint16(a + 2, type, true); dv.setUint32(a + 4, count, true); if (type === 3) dv.setUint16(a + 8, val, true); else dv.setUint32(a + 8, val, true); };
  put(254, 4, 1, 0); put(256, 4, 1, w); put(257, 4, 1, h); put(258, 3, 1, bits); put(262, 3, 1, 1); put(270, 2, desc.length, descOff); put(273, 4, 1, dataOff); put(277, 3, 1, 1); put(278, 4, 1, h); put(279, 4, 1, nData);
  if (pixelUm) { put(282, 5, 1, resOff); put(283, 5, 1, resOff + 8); }
  put(296, 3, 1, 1); put(339, 3, 1, int ? 1 : 3);
  // IFD entries must be sorted by tag; the order above is already sorted except 296 and 339 which follow 283.
  dv.setUint32(10 + nEnt * 12, 0, true);
  out.set(desc, descOff);
  if (pixelUm) { const den = 1e6; dv.setUint32(resOff, Math.round(den / pixelUm), true); dv.setUint32(resOff + 4, den, true); dv.setUint32(resOff + 8, Math.round(den / pixelUm), true); dv.setUint32(resOff + 12, den, true); }
  for (let i = 0; i < w * h; i++) { if (int) dv.setUint16(dataOff + i * 2, v[i], true); else dv.setFloat32(dataOff + i * 4, v[i], true); }
  return out;
}

/** Percentile range (low, high as fractions 0 to 1) of the finite values: a sensible display range. */
export function autoRange(v: ArrayLike<number>, lo = 0.001, hi = 0.999): [number, number] {
  const n = v.length; if (!n) return [0, 1];
  const step = Math.max(1, Math.floor(n / 200000)), s: number[] = [];
  for (let i = 0; i < n; i += step) if (isFinite(v[i])) s.push(v[i]);
  if (!s.length) return [0, 1];
  s.sort((a, b) => a - b);
  const a = s[Math.floor(lo * (s.length - 1))], b = s[Math.ceil(hi * (s.length - 1))];
  return b > a ? [a, b] : [a, a + 1];
}
