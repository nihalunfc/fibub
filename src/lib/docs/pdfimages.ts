// Find the pictures stored inside a PDF and turn them back into files. pdf-lib reads the PDF's own XObject images:
// JPEG pictures (DCTDecode) are saved byte for byte as .jpg, JPEG 2000 as .jp2, and plain pixel data (Flate, with or without
// a PNG-style predictor) is decoded and written as .png, with the soft mask as the alpha channel. Nothing leaves the device.
import { PDFDocument, PDFName, PDFDict, PDFArray, PDFNumber, PDFRef, PDFRawStream, PDFStream, PDFBool, PDFString, PDFHexString, PDFObject, decodePDFRawStream } from 'pdf-lib';
import { unzlibSync, zlibSync } from 'fflate';

export interface PdfImage {
  id: number; pages: number[]; width: number; height: number;
  /** What we can save it as. 'none': listed, but the encoding is not supported in the browser. */
  kind: 'jpg' | 'png' | 'jp2' | 'none'; note: string; ref: string;
}
export interface Found { images: PdfImage[]; pageCount: number }

type Ctx = PDFDocument['context'];
const N = (s: string) => PDFName.of(s);
const get = (c: Ctx, d: PDFDict, k: string): PDFObject | undefined => { const v = d.get(N(k)); return v instanceof PDFRef ? c.lookup(v) : v; };
const num = (c: Ctx, d: PDFDict, k: string, dflt = 0) => { const v = get(c, d, k); return v instanceof PDFNumber ? v.asNumber() : dflt; };
const nameOf = (o: PDFObject | undefined) => (o instanceof PDFName ? o.decodeText() : '');

/** Filter names of a stream, in order, with their DecodeParms dictionaries. */
function filters(c: Ctx, d: PDFDict): { name: string; parms?: PDFDict }[] {
  const f = get(c, d, 'Filter') ?? get(c, d, 'F'), p = get(c, d, 'DecodeParms') ?? get(c, d, 'DP');
  const names = f instanceof PDFArray ? f.asArray().map((x) => nameOf(x instanceof PDFRef ? c.lookup(x) : x)) : f ? [nameOf(f)] : [];
  return names.map((name, i) => {
    let q = p instanceof PDFArray ? p.get(i) : i === 0 ? p : undefined; if (q instanceof PDFRef) q = c.lookup(q);
    return { name, parms: q instanceof PDFDict ? q : undefined };
  });
}

/** Collect every image XObject, page by page, looking inside form XObjects too. */
export async function listImages(bytes: Uint8Array): Promise<Found> {
  let doc: PDFDocument;
  try { doc = await PDFDocument.load(bytes); }
  catch (e) {
    const m = String((e as Error).message || e);
    throw new Error(/encrypt/i.test(m) ? 'This PDF has a password on it. Open it in a PDF app and save a copy without the password first.' : 'That file could not be read as a PDF.');
  }
  const c = doc.context, seen = new Map<string, PdfImage>(), forms = new Set<string>();
  const walk = (res: PDFObject | undefined, page: number) => {
    if (res instanceof PDFRef) res = c.lookup(res);
    if (!(res instanceof PDFDict)) return;
    let xo = res.get(N('XObject')); if (xo instanceof PDFRef) xo = c.lookup(xo);
    if (!(xo instanceof PDFDict)) return;
    for (const [, v] of xo.entries()) {
      const ref = v instanceof PDFRef ? v : null, obj = ref ? c.lookup(ref) : v;
      if (!(obj instanceof PDFStream)) continue;
      const sub = nameOf(obj.dict.get(N('Subtype'))), key = ref ? ref.tag : '';
      if (sub === 'Form') { if (key && forms.has(key + ':' + page)) continue; forms.add(key + ':' + page); walk(obj.dict.get(N('Resources')), page); continue; }
      if (sub !== 'Image') continue;
      const have = key ? seen.get(key) : undefined;
      if (have) { if (!have.pages.includes(page)) have.pages.push(page); continue; }
      const info = describe(c, obj);
      const img: PdfImage = { id: seen.size + 1, pages: [page], ref: key || `inline${seen.size}`, ...info };
      seen.set(img.ref, img);
    }
  };
  doc.getPages().forEach((p, i) => walk(p.node.Resources(), i + 1));
  return { images: [...seen.values()], pageCount: doc.getPageCount() };
}

function describe(c: Ctx, s: PDFStream): Pick<PdfImage, 'width' | 'height' | 'kind' | 'note'> {
  const w = num(c, s.dict, 'Width'), h = num(c, s.dict, 'Height'), fs = filters(c, s.dict), last = fs[fs.length - 1]?.name ?? '';
  if (get(c, s.dict, 'ImageMask') instanceof PDFBool && (get(c, s.dict, 'ImageMask') as PDFBool).asBoolean()) {
    return { width: w, height: h, kind: ['', 'FlateDecode', 'Fl'].includes(last) ? 'png' : 'none', note: 'Black and white mask' };
  }
  if (last === 'DCTDecode' || last === 'DCT') return { width: w, height: h, kind: 'jpg', note: 'JPEG, saved exactly as stored' };
  if (last === 'JPXDecode') return { width: w, height: h, kind: 'jp2', note: 'JPEG 2000, saved exactly as stored' };
  if (fs.every((f) => ['FlateDecode', 'Fl', ''].includes(f.name))) {
    const cs = colourSpace(c, get(c, s.dict, 'ColorSpace'));
    return cs ? { width: w, height: h, kind: 'png', note: 'Pixels rebuilt as PNG' } : { width: w, height: h, kind: 'none', note: 'Colour space not supported here' };
  }
  return { width: w, height: h, kind: 'none', note: `${last || 'Unknown'} encoding is not supported here` };
}

interface CS { n: number; indexed?: Uint8Array; cmyk?: boolean }
function colourSpace(c: Ctx, o: PDFObject | undefined): CS | null {
  if (o instanceof PDFRef) o = c.lookup(o);
  const nm = nameOf(o);
  if (nm) { if (/Gray|^G$/.test(nm)) return { n: 1 }; if (/RGB/.test(nm)) return { n: 3 }; if (/CMYK/.test(nm)) return { n: 4, cmyk: true }; return null; }
  if (!(o instanceof PDFArray)) return null;
  const k = nameOf(o.lookup(0));
  if (k === 'ICCBased') { const st = o.lookup(1); const n = st instanceof PDFStream ? num(c, st.dict, 'N', 3) : 3; return n === 1 || n === 3 ? { n } : n === 4 ? { n, cmyk: true } : null; }
  if (k === 'CalRGB') return { n: 3 }; if (k === 'CalGray') return { n: 1 };
  if (k === 'Indexed' || k === 'I') {
    const base = colourSpace(c, o.lookup(1)); if (!base || base.indexed) return null;
    const hival = (o.lookup(2) as PDFNumber).asNumber(), look = o.lookup(3);
    let tab: Uint8Array | null = null;
    if (look instanceof PDFString || look instanceof PDFHexString) tab = look.asBytes(); else if (look instanceof PDFRawStream) tab = decodePDFRawStream(look).decode();
    if (!tab) return null;
    const pal = new Uint8Array((hival + 1) * 3);
    for (let i = 0; i <= hival; i++) { const q = tab.subarray(i * base.n, i * base.n + base.n); const rgb = base.cmyk ? cmykToRgb(q[0] ?? 0, q[1] ?? 0, q[2] ?? 0, q[3] ?? 0) : base.n === 1 ? [q[0] ?? 0, q[0] ?? 0, q[0] ?? 0] : [q[0] ?? 0, q[1] ?? 0, q[2] ?? 0]; pal.set(rgb, i * 3); }
    return { n: 1, indexed: pal };
  }
  return null;
}
const cmykToRgb = (cy: number, m: number, y: number, k: number) => [255 - Math.min(255, cy + k), 255 - Math.min(255, m + k), 255 - Math.min(255, y + k)];

/** Undo the PNG-style row filters that PDF's Flate predictor 10 to 15 uses. */
export function unpredict(data: Uint8Array, colors: number, bpc: number, columns: number): Uint8Array {
  const bpp = Math.max(1, Math.ceil(colors * bpc / 8)), row = Math.ceil(colors * bpc * columns / 8), rows = Math.floor(data.length / (row + 1));
  const out = new Uint8Array(rows * row);
  for (let r = 0; r < rows; r++) {
    const f = data[r * (row + 1)], src = data.subarray(r * (row + 1) + 1, (r + 1) * (row + 1)), o = r * row;
    for (let i = 0; i < row; i++) {
      const a = i >= bpp ? out[o + i - bpp] : 0, b = r ? out[o - row + i] : 0, cc = r && i >= bpp ? out[o - row + i - bpp] : 0;
      let p = 0;
      if (f === 1) p = a; else if (f === 2) p = b; else if (f === 3) p = (a + b) >> 1;
      else if (f === 4) { const pa = Math.abs(b - cc), pb = Math.abs(a - cc), pc = Math.abs(a + b - 2 * cc); p = pa <= pb && pa <= pc ? a : pb <= pc ? b : cc; }
      out[o + i] = (src[i] + p) & 255;
    }
  }
  return out;
}

/** Flate-decode a stream and undo its predictor. Returns null when another filter is in the chain. */
function rawSamples(c: Ctx, s: PDFStream, colors: number, bpc: number, width: number): Uint8Array | null {
  const fs = filters(c, s.dict).filter((f) => f.name);
  if (!fs.every((f) => f.name === 'FlateDecode' || f.name === 'Fl')) return null;
  let data = (s as PDFRawStream).contents;
  for (const f of fs) {
    data = unzlibSync(data);
    const pred = f.parms ? num(c, f.parms, 'Predictor', 1) : 1;
    if (pred >= 10) data = unpredict(data, f.parms ? num(c, f.parms, 'Colors', colors) : colors, f.parms ? num(c, f.parms, 'BitsPerComponent', bpc) : bpc, f.parms ? num(c, f.parms, 'Columns', width) : width);
    else if (pred === 2) return null;
  }
  return data;
}

/** One component value, 0 to 255, from packed rows. */
function unpack(data: Uint8Array, width: number, height: number, comps: number, bpc: number, scale: boolean): Uint8Array {
  const out = new Uint8Array(width * height * comps), row = Math.ceil(width * comps * bpc / 8), max = (1 << bpc) - 1;
  for (let y = 0; y < height; y++) for (let i = 0; i < width * comps; i++) {
    let v: number;
    if (bpc === 8) v = data[y * row + i] ?? 0; else if (bpc === 16) v = data[y * row + i * 2] ?? 0;
    else { const bit = i * bpc, byte = data[y * row + (bit >> 3)] ?? 0; v = (byte >> (8 - bpc - (bit & 7))) & max; if (scale) v = Math.round(v * 255 / max); }
    out[y * width * comps + i] = v;
  }
  return out;
}

const crcTab = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = (b: Uint8Array) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = crcTab[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };

/** A PNG from 8-bit pixels: kind 0 grey, 2 RGB, 6 RGBA. */
export function encodePng(w: number, h: number, type: 0 | 2 | 6, px: Uint8Array): Uint8Array {
  const ch = type === 0 ? 1 : type === 2 ? 3 : 4, raw = new Uint8Array((w * ch + 1) * h);
  for (let y = 0; y < h; y++) raw.set(px.subarray(y * w * ch, (y + 1) * w * ch), y * (w * ch + 1) + 1);
  const chunk = (t: string, d: Uint8Array) => {
    const o = new Uint8Array(12 + d.length), v = new DataView(o.buffer); v.setUint32(0, d.length);
    for (let i = 0; i < 4; i++) o[4 + i] = t.charCodeAt(i);
    o.set(d, 8); v.setUint32(8 + d.length, crc(o.subarray(4, 8 + d.length))); return o;
  };
  const ihdr = new Uint8Array(13), iv = new DataView(ihdr.buffer); iv.setUint32(0, w); iv.setUint32(4, h); ihdr[8] = 8; ihdr[9] = type;
  const parts = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlibSync(raw)), chunk('IEND', new Uint8Array(0))];
  const out = new Uint8Array(parts.reduce((s, p) => s + p.length, 0)); let p = 0; for (const x of parts) { out.set(x, p); p += x.length; }
  return out;
}

export interface Saved { name: string; bytes: Uint8Array; mime: string }

/** The file for one listed image, or null if its encoding is not supported. */
export async function imageFile(bytes: Uint8Array, img: PdfImage): Promise<Saved | null> {
  const doc = await PDFDocument.load(bytes), c = doc.context;
  const s = c.lookup(PDFRef.of(Number(img.ref.split(' ')[0]), Number(img.ref.split(' ')[1])));
  if (!(s instanceof PDFRawStream)) return null;
  const base = `image-${String(img.id).padStart(2, '0')}-page-${img.pages[0]}`;
  if (img.kind === 'jpg') return { name: base + '.jpg', bytes: dctBytes(c, s), mime: 'image/jpeg' };
  if (img.kind === 'jp2') return { name: base + '.jp2', bytes: dctBytes(c, s), mime: 'image/jp2' };
  if (img.kind !== 'png') return null;
  const w = num(c, s.dict, 'Width'), h = num(c, s.dict, 'Height'), bpc = num(c, s.dict, 'BitsPerComponent', 8);
  const mask = get(c, s.dict, 'ImageMask') instanceof PDFBool && (get(c, s.dict, 'ImageMask') as PDFBool).asBoolean();
  const cs = mask ? { n: 1 } as CS : colourSpace(c, get(c, s.dict, 'ColorSpace'));
  if (!cs || !w || !h) return null;
  const data = rawSamples(c, s, cs.n, mask ? 1 : bpc, w); if (!data) return null;
  const comps = unpack(data, w, h, cs.n, mask ? 1 : bpc, !cs.indexed);
  let rgb: Uint8Array, type: 0 | 2 | 6 = 2;
  if (cs.indexed) { rgb = new Uint8Array(w * h * 3); for (let i = 0; i < w * h; i++) rgb.set(cs.indexed.subarray(comps[i] * 3, comps[i] * 3 + 3), i * 3); }
  else if (cs.n === 1) { rgb = comps; type = 0; }
  else if (cs.cmyk) { rgb = new Uint8Array(w * h * 3); for (let i = 0; i < w * h; i++) rgb.set(cmykToRgb(comps[i * 4], comps[i * 4 + 1], comps[i * 4 + 2], comps[i * 4 + 3]), i * 3); }
  else rgb = comps;
  const sm = get(c, s.dict, 'SMask');
  if (sm instanceof PDFRawStream && num(c, sm.dict, 'Width') === w && num(c, sm.dict, 'Height') === h) {
    const sd = rawSamples(c, sm, 1, num(c, sm.dict, 'BitsPerComponent', 8), w);
    if (sd) {
      const a = unpack(sd, w, h, 1, num(c, sm.dict, 'BitsPerComponent', 8), true), ch = type === 0 ? 1 : 3, out = new Uint8Array(w * h * (ch === 1 ? 4 : 4));
      for (let i = 0; i < w * h; i++) { if (ch === 1) out.set([rgb[i], rgb[i], rgb[i], a[i]], i * 4); else out.set([rgb[i * 3], rgb[i * 3 + 1], rgb[i * 3 + 2], a[i]], i * 4); }
      return { name: base + '.png', bytes: encodePng(w, h, 6, out), mime: 'image/png' };
    }
  }
  if (mask) for (let i = 0; i < rgb.length; i++) rgb[i] = rgb[i] ? 255 : 0;
  return { name: base + '.png', bytes: encodePng(w, h, type, rgb), mime: 'image/png' };
}
/** The stored bytes of a JPEG or JPEG 2000 picture; if a Flate or ASCII filter wraps it, unwrap that first. */
function dctBytes(c: Ctx, s: PDFRawStream): Uint8Array {
  const fs = filters(c, s.dict); let d = s.contents;
  for (const f of fs) { if (f.name === 'FlateDecode' || f.name === 'Fl') d = unzlibSync(d); else break; }
  return d;
}
