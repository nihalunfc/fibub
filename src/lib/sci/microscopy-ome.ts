// OME-TIFF for the microscopy tools (DOM-free): reads the OME-XML in a TIFF's ImageDescription (sizes, DimensionOrder,
// physical pixel sizes with units, time increment, channel names, TiffData plane mapping) and assembles the planes in
// channel, then slice, then time order. Handles one file or a multi-file set (files that name each other by UUID).
// Written from the OME-TIFF specification (OME Data Model, "OME-TIFF" page); nothing is uploaded.
import { readTags, readTiff } from './tiff.ts';
import type { Calibration, Plane } from './microscopy-stack.ts';

export type OmeTiffData = { ifd: number; firstZ: number; firstT: number; firstC: number; planeCount?: number; uuid?: string; fileName?: string; bare: boolean };
export type OmeImage = {
  name: string; sizeX: number; sizeY: number; sizeZ: number; sizeC: number; sizeT: number; order: string; type: string;
  physX?: number; physY?: number; physZ?: number; unitX: string; unitY: string; unitZ: string;
  timeIncrement?: number; timeUnit: string; channels: { name: string; spp: number }[]; tiffData: OmeTiffData[]; bigEndian?: boolean;
};
export type OmeDoc = { uuid?: string; images: OmeImage[] };
export type OmeResult = { w: number; h: number; planes: Plane[]; bits: number; cal: Calibration; layout?: { channels: number; slices: number; frames: number }; notes: string[]; channelNames: string[]; sizes: { c: number; z: number; t: number }; needs: string[] };

const decodeEntities = (s: string) => s.replace(/&(#x?[0-9a-fA-F]+|amp|lt|gt|quot|apos);/g, (_, e: string) => e[0] === '#' ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" } as Record<string, string>)[e]);
const attrs = (s: string) => { const o: Record<string, string> = {}; for (const m of s.matchAll(/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) o[m[1].replace(/^\w+:/, '')] = decodeEntities(m[2] ?? m[3]); return o; };
const num = (v: string | undefined) => { if (v === undefined || v === '') return undefined; const x = Number(v); return Number.isFinite(x) ? x : undefined; };

/** True when an ImageDescription is OME-XML. */
export const isOmeXml = (desc: string) => /^\s*(<\?xml[^>]*\?>\s*)?<(\w+:)?OME[\s>]/.test(desc);

/** Reads the OME-XML text (no DOM, so it also runs in Node). */
export function parseOme(xml: string): OmeDoc {
  const root = xml.match(/<(?:\w+:)?OME\b([^>]*)>/);
  const doc: OmeDoc = { uuid: root ? attrs(root[1]).UUID : undefined, images: [] };
  for (const m of xml.matchAll(/<(?:\w+:)?Image\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:\w+:)?Image>)/g)) {
    const ia = attrs(m[1]), body = m[2] ?? '', pm = body.match(/<(?:\w+:)?Pixels\b([^>]*?)(\/?)>/);
    if (!pm) continue;
    const a = attrs(pm[1]), pixelsBody = body.slice((pm.index ?? 0) + pm[0].length);
    const img: OmeImage = {
      name: ia.Name ?? ia.ID ?? '', sizeX: num(a.SizeX) ?? 0, sizeY: num(a.SizeY) ?? 0, sizeZ: num(a.SizeZ) ?? 1, sizeC: num(a.SizeC) ?? 1, sizeT: num(a.SizeT) ?? 1,
      order: (a.DimensionOrder ?? 'XYZCT').toUpperCase(), type: (a.Type ?? '').toLowerCase(), physX: num(a.PhysicalSizeX), physY: num(a.PhysicalSizeY), physZ: num(a.PhysicalSizeZ),
      unitX: a.PhysicalSizeXUnit ?? 'µm', unitY: a.PhysicalSizeYUnit ?? 'µm', unitZ: a.PhysicalSizeZUnit ?? 'µm', timeIncrement: num(a.TimeIncrement), timeUnit: a.TimeIncrementUnit ?? 's',
      channels: [], tiffData: [], bigEndian: a.BigEndian === 'true' ? true : undefined,
    };
    for (const c of pixelsBody.matchAll(/<(?:\w+:)?Channel\b([^>]*?)\/?>/g)) { const ca = attrs(c[1]); img.channels.push({ name: ca.Name ?? '', spp: num(ca.SamplesPerPixel) ?? 1 }); }
    for (const td of pixelsBody.matchAll(/<(?:\w+:)?TiffData\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:\w+:)?TiffData>)/g)) {
      const ta = attrs(td[1]), um = (td[2] ?? '').match(/<(?:\w+:)?UUID\b([^>]*)>([^<]*)</), ua = um ? attrs(um[1]) : {};
      img.tiffData.push({ ifd: num(ta.IFD) ?? 0, firstZ: num(ta.FirstZ) ?? 0, firstT: num(ta.FirstT) ?? 0, firstC: num(ta.FirstC) ?? 0, planeCount: num(ta.PlaneCount), uuid: um ? um[2].trim() : undefined, fileName: ua.FileName, bare: !/\S/.test(td[1]) });
    }
    doc.images.push(img);
  }
  return doc;
}

/** Length in micrometres per unit of an OME length unit, or undefined when it is not a real length (pixel, reference frame). */
export function lengthToUm(unit: string): number | undefined {
  const u = unit.trim();
  const t: Record<string, number> = { 'µm': 1, 'μm': 1, um: 1, micron: 1, microns: 1, nm: 1e-3, mm: 1e3, cm: 1e4, m: 1e6, 'Å': 1e-4, angstrom: 1e-4, pm: 1e-6, nanometer: 1e-3, micrometer: 1, millimeter: 1e3 };
  return t[u] ?? t[u.toLowerCase()];
}
/** Seconds per unit of an OME time unit. */
export function timeToSeconds(unit: string): number | undefined {
  const t: Record<string, number> = { s: 1, sec: 1, ms: 1e-3, 'µs': 1e-6, 'μs': 1e-6, us: 1e-6, ns: 1e-9, min: 60, h: 3600, d: 86400 };
  return t[unit.trim()] ?? t[unit.trim().toLowerCase()];
}

/** Offsets of every image directory in a file, in order. */
function chain(buf: ArrayBuffer) {
  const first = readTags(buf); const out: number[] = []; let cur = first, at = -1, guard = 0;
  const dv = new DataView(buf); const le = first.le;
  at = dv.getUint16(2, le) === 43 ? Number(dv.getBigUint64(8, le)) : dv.getUint32(4, le);
  for (;;) { out.push(at); const nx = cur.next; if (!nx || ++guard > 100000 || nx + 2 > buf.byteLength) break; at = nx; cur = readTags(buf, at); }
  return { first, offsets: out };
}

/** A file's own UUID, from its OME-XML. */
export const ownUuid = (xml: string) => parseOme(xml.slice(0, 4000)).uuid;
const descOf = (buf: ArrayBuffer) => { const d = readTags(buf).tags.get(270)?.values; return typeof d === 'string' ? d : ''; };
/** True when the first page of a TIFF carries OME-XML. */
export function bufferIsOme(buf: ArrayBuffer) { return isOmeXml(descOf(buf)); }

const million = (n: number) => (n >= 1e5 ? `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1)} million` : String(Math.round(n)));
const FIT = (n: number, w: number, h: number, max: number) => `${n} planes of ${w} × ${h} is ${million(n * w * h)} values; this page takes up to ${million(max)} (about ${Math.max(1, Math.floor(max / (w * h)))} planes at this size). Crop it, or save fewer slices or time points`;

/**
 * Assembles the planes of one image (series) of an OME-TIFF. files[0] is the file the user chose; the others (optional) are
 * the rest of a multi-file set. Planes come out channel first, then slice, then time, whatever the file's DimensionOrder.
 */
export function readOme(files: { name: string; buf: ArrayBuffer }[], opts: { maxSamples?: number; series?: number } = {}): OmeResult {
  const maxSamples = opts.maxSamples ?? 150e6, notes: string[] = [];
  const main = files[0], xml = descOf(main.buf), doc = parseOme(xml);
  if (!doc.images.length) throw new Error('The OME-XML in this TIFF lists no images.');
  const si = Math.min(Math.max(0, opts.series ?? 0), doc.images.length - 1), img = doc.images[si];
  if (doc.images.length > 1) notes.push(`This file holds ${doc.images.length} images (series): "${img.name || si + 1}" is loaded${si === 0 ? ' (the first)' : ''}. Others: ${doc.images.map((d, i) => i === si ? '' : `${i + 1} "${d.name || 'unnamed'}"`).filter(Boolean).join(', ')}.`);
  const { sizeX: W, sizeY: H, sizeZ: Z, sizeC: C, sizeT: T } = img;
  if (!(W > 0 && H > 0 && Z > 0 && C > 0 && T > 0)) throw new Error('The OME-XML gives this image no size.');
  if (/^(complex|double-complex|bit)$/.test(img.type)) throw new Error(`This OME-TIFF stores ${img.type} pixels, which this page cannot read.`);
  if (!/^XY(?:[ZCT]){3}$/.test(img.order) || new Set(img.order.slice(2)).size !== 3) throw new Error(`The DimensionOrder "${img.order}" in this OME-TIFF is not one of the six the standard allows.`);
  if (W * H * C * Z * T > maxSamples) throw new Error(`This image is too large for the browser here: ${FIT(C * Z * T, W, H, maxSamples)}.`);
  const spp = Math.max(1, img.channels[0]?.spp ?? 1);
  if (C % spp) throw new Error(`The OME-XML says ${C} channels but ${spp} samples per pixel, which do not divide evenly.`);
  const Cp = C / spp, dims: Record<string, number> = { Z, C: Cp, T }, ord = img.order.slice(2).split('');
  // Linear plane number along DimensionOrder (fastest first) <-> (z, c, t).
  const enc = (z: number, c: number, t: number) => { const v: Record<string, number> = { Z: z, C: c, T: t }; return v[ord[0]] + dims[ord[0]] * (v[ord[1]] + dims[ord[1]] * v[ord[2]]); };
  const dec = (n: number) => { const v: Record<string, number> = {}; v[ord[0]] = n % dims[ord[0]]; n = Math.floor(n / dims[ord[0]]); v[ord[1]] = n % dims[ord[1]]; n = Math.floor(n / dims[ord[1]]); v[ord[2]] = n; return v; };
  const nPages = Z * Cp * T;
  // Which file and image directory holds each page.
  const fileInfo = files.map((f) => { const x = descOf(f.buf); return { ...f, uuid: isOmeXml(x) ? parseOme(x).uuid : undefined, ch: chain(f.buf) }; });
  const mainInfo = fileInfo[0];
  const localUuid = mainInfo.uuid ?? doc.uuid;
  const refs: ({ file: number; ifd: number } | { missing: string } | undefined)[] = new Array(nPages);
  const fileFor = (td: OmeTiffData) => {
    if (!td.uuid && !td.fileName) return 0;
    if (td.uuid && localUuid && td.uuid === localUuid) return 0;
    const k = fileInfo.findIndex((f, i) => i > 0 && ((td.uuid && f.uuid === td.uuid) || (td.fileName && f.name.toLowerCase() === td.fileName.toLowerCase())));
    if (k >= 0) return k;
    if (td.fileName && td.fileName.toLowerCase() === main.name.toLowerCase()) return 0;
    return -1;
  };
  let tds = img.tiffData;
  if (!tds.length) { let before = 0; for (let i = 0; i < si; i++) { const d = doc.images[i]; before += d.sizeZ * d.sizeT * (d.sizeC / Math.max(1, d.channels[0]?.spp ?? 1)); } tds = [{ ifd: before, firstZ: 0, firstT: 0, firstC: 0, bare: true }]; }
  for (const td of tds) {
    const start = enc(td.firstZ, td.firstC, td.firstT), count = td.planeCount ?? (td.bare ? nPages - start : 1), f = fileFor(td);
    for (let i = 0; i < count && start + i < nPages; i++) refs[start + i] = f >= 0 ? { file: f, ifd: td.ifd + i } : { missing: td.fileName ?? td.uuid ?? 'another file' };
  }
  const needs = new Set<string>(); let absent = 0;
  const cache = new Map<string, Float32Array[]>(); let bits = 8;
  const page = (file: number, ifd: number) => {
    const key = file + ':' + ifd; let r = cache.get(key);
    if (!r) {
      const f = fileInfo[file], off = f.ch.offsets[ifd];
      if (off === undefined) throw new Error(`The OME-XML points at image directory ${ifd} of ${f.name}, but the file only has ${f.ch.offsets.length}.`);
      const t = readTiff(f.buf, maxSamples, off);
      if (t.width !== W || t.height !== H) throw new Error(`Page ${ifd + 1} of ${f.name} is ${t.width} × ${t.height}, but the OME-XML says ${W} × ${H}.`);
      if (t.bands.length !== spp) throw new Error(`Page ${ifd + 1} of ${f.name} has ${t.bands.length} samples per pixel, but the OME-XML says ${spp}.`);
      bits = t.bits; r = t.bands; cache.set(key, r);
    }
    return r;
  };
  const chName = (c: number) => img.channels[spp > 1 ? 0 : c]?.name || (C > 1 ? `Channel ${c + 1}` : '');
  const channelNames = Array.from({ length: C }, (_, c) => chName(c));
  const planes: Plane[] = [];
  for (let t = 0; t < T; t++) for (let z = 0; z < Z; z++) for (let c = 0; c < C; c++) {
    const r = refs[enc(z, Math.floor(c / spp), t)];
    if (!r) { absent++; continue; }
    if ('missing' in r) { needs.add(r.missing); continue; }
    const label = [channelNames[c], Z > 1 ? `z${z + 1}` : '', T > 1 ? `t${t + 1}` : ''].filter(Boolean).join(' ');
    planes.push({ name: label || 'Image', data: page(r.file, r.ifd)[c % spp] });
  }
  if (!planes.length) {
    if (needs.size) throw new Error(`This OME-TIFF is one part of a multi-file set and holds none of its own pixels. Select all the files of the set together; it needs: ${[...needs].join(', ')}.`);
    throw new Error('The OME-XML in this TIFF does not point at any image data in this file.');
  }
  const complete = !needs.size && !absent;
  if (needs.size) notes.push(`This file is one part of a multi-file OME-TIFF set. Only the planes it holds are loaded (${planes.length} of ${C * Z * T}). The rest are in: ${[...needs].join(', ')}. Choose all the files of the set at once to load the whole image.`);
  if (absent) notes.push(`${absent} of ${C * Z * T} planes are not described in the OME-XML (no TiffData for them); they are left out.`);
  const cal: Calibration = {};
  const fx = lengthToUm(img.unitX), fy = lengthToUm(img.unitY), fz = lengthToUm(img.unitZ);
  if (img.physX && fx) cal.pixelSize = img.physX * fx, cal.unit = 'µm';
  else if (img.physX) notes.push(`The pixel size is given in the unit "${img.unitX}", which this page does not know as a length, so no scale is set.`);
  if (cal.pixelSize && img.physY && fy && Math.abs(img.physY * fy / cal.pixelSize - 1) > 0.01) notes.push(`Pixels are not square in the file (${+(cal.pixelSize).toPrecision(4)} µm across, ${+(img.physY * fy).toPrecision(4)} µm down); the across value is used for both.`);
  if (img.physZ && fz && cal.unit) cal.zSpacing = img.physZ * fz;
  const ts = timeToSeconds(img.timeUnit);
  if (img.timeIncrement && ts) cal.frameInterval = img.timeIncrement * ts;
  const layout = complete && T > 1 ? { channels: C, slices: Z, frames: T } : undefined;
  return { w: W, h: H, planes, bits, cal, layout, notes, channelNames, sizes: { c: C, z: Z, t: T }, needs: [...needs] };
}
