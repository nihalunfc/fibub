// Small EXIF/TIFF/GPS/XMP reader. Handles JPEG (APP1), TIFF, PNG (eXIf), WebP (EXIF chunk) and HEIC (scans for the Exif block).
export interface Rat { n: number; d: number }
export interface ExifInfo {
  found: boolean; format: string;
  tags: Record<string, string | number | number[]>;
  gps: { lat: number; lon: number; alt?: number } | null;
  xmp: Record<string, string>;
}
const IFD0: Record<number, string> = { 0x010f: 'Make', 0x0110: 'Model', 0x0112: 'Orientation', 0x011a: 'XResolution', 0x011b: 'YResolution', 0x0131: 'Software', 0x0132: 'DateTime', 0x013b: 'Artist', 0x8298: 'Copyright', 0x010e: 'ImageDescription' };
const EXIFT: Record<number, string> = { 0x829a: 'ExposureTime', 0x829d: 'FNumber', 0x8822: 'ExposureProgram', 0x8827: 'ISO', 0x9003: 'DateTimeOriginal', 0x9004: 'DateTimeDigitized', 0x9201: 'ShutterSpeedValue', 0x9204: 'ExposureBias', 0x9207: 'MeteringMode', 0x9209: 'Flash', 0x920a: 'FocalLength', 0xa002: 'PixelXDimension', 0xa003: 'PixelYDimension', 0xa405: 'FocalLengthIn35mm', 0xa433: 'LensMake', 0xa434: 'LensModel', 0xa431: 'BodySerialNumber', 0xa402: 'ExposureMode', 0xa403: 'WhiteBalance' };
const GPST: Record<number, string> = { 1: 'GPSLatitudeRef', 2: 'GPSLatitude', 3: 'GPSLongitudeRef', 4: 'GPSLongitude', 5: 'GPSAltitudeRef', 6: 'GPSAltitude', 29: 'GPSDate' };
const SIZES: Record<number, number> = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };

export function parseTiff(b: Uint8Array, start: number, out: ExifInfo): boolean {
  if (start + 8 > b.length) return false;
  const le = b[start] === 0x49 && b[start + 1] === 0x49;
  if (!le && !(b[start] === 0x4d && b[start + 1] === 0x4d)) return false;
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const u16 = (o: number) => v.getUint16(o, le), u32 = (o: number) => v.getUint32(o, le);
  if (u16(start + 2) !== 42) return false;
  const readIfd = (off: number, names: Record<number, string>, sub: (tag: number, val: number) => void) => {
    let p = start + off; if (p + 2 > b.length) return;
    const n = u16(p); p += 2;
    for (let i = 0; i < n && p + 12 <= b.length; i++, p += 12) {
      const tag = u16(p), type = u16(p + 2), cnt = u32(p + 4); const sz = (SIZES[type] || 1) * cnt;
      const vo = sz <= 4 ? p + 8 : start + u32(p + 8);
      if (vo + sz > b.length || cnt > 100000) continue;
      if (type === 4 && (tag === 0x8769 || tag === 0x8825)) { sub(tag, u32(p + 8)); continue; }
      const name = names[tag]; if (!name) continue;
      let val: string | number | number[];
      if (type === 2) { let s = ''; for (let k = 0; k < cnt; k++) { const c = b[vo + k]; if (c === 0) break; s += String.fromCharCode(c); } val = s.trim(); }
      else {
        const arr: number[] = [];
        for (let k = 0; k < cnt; k++) {
          if (type === 3) arr.push(u16(vo + k * 2)); else if (type === 4) arr.push(u32(vo + k * 4)); else if (type === 1 || type === 7) arr.push(b[vo + k]);
          else if (type === 5) { const d = u32(vo + k * 8 + 4); arr.push(d ? u32(vo + k * 8) / d : 0); }
          else if (type === 10) { const d = v.getInt32(vo + k * 8 + 4, le); arr.push(d ? v.getInt32(vo + k * 8, le) / d : 0); }
          else if (type === 9) arr.push(v.getInt32(vo + k * 4, le));
        }
        val = arr.length === 1 ? arr[0] : arr;
      }
      out.tags[name] = val;
    }
  };
  readIfd(u32(start + 4), IFD0, (tag, off) => {
    if (tag === 0x8769) readIfd(off, EXIFT, () => {});
    if (tag === 0x8825) readIfd(off, GPST, () => {});
  });
  return true;
}
const dms = (x: number | number[] | string | undefined): number | null => {
  if (!Array.isArray(x) || x.length < 3) return null; return x[0] + x[1] / 60 + x[2] / 3600;
};
export function gpsFrom(t: ExifInfo['tags']): ExifInfo['gps'] {
  const la = dms(t.GPSLatitude as number[]), lo = dms(t.GPSLongitude as number[]);
  if (la === null || lo === null) return null;
  const lat = String(t.GPSLatitudeRef || 'N').toUpperCase().startsWith('S') ? -la : la;
  const lon = String(t.GPSLongitudeRef || 'E').toUpperCase().startsWith('W') ? -lo : lo;
  let alt: number | undefined; if (typeof t.GPSAltitude === 'number') alt = t.GPSAltitudeRef === 1 ? -t.GPSAltitude : t.GPSAltitude;
  return { lat, lon, alt };
}
export function toDms(deg: number, axis: 'lat' | 'lon'): string {
  const ref = axis === 'lat' ? (deg < 0 ? 'S' : 'N') : (deg < 0 ? 'W' : 'E'); const a = Math.abs(deg);
  const d = Math.floor(a), mf = (a - d) * 60, m = Math.floor(mf), s = (mf - m) * 60;
  return d + '° ' + m + "' " + s.toFixed(2) + '" ' + ref;
}
export function formatShutter(t: number): string { if (!t) return ''; return t >= 1 ? t + ' s' : '1/' + Math.round(1 / t) + ' s'; }

function parseXmp(b: Uint8Array, out: ExifInfo) {
  const s = new TextDecoder('utf-8').decode(b.subarray(0, Math.min(b.length, 200000)));
  if (!s.includes('<x:xmpmeta') && !s.includes('<rdf:RDF')) return;
  for (const k of ['xmp:CreatorTool', 'xmp:CreateDate', 'dc:creator', 'dc:title', 'dc:rights', 'photoshop:DateCreated', 'aux:Lens']) {
    const m = s.match(new RegExp(k + '="([^"]*)"')) || s.match(new RegExp('<' + k + '>(?:[\\s\\S]*?<rdf:li[^>]*>)?([^<]*)'));
    if (m && m[1].trim()) out.xmp[k] = m[1].trim();
  }
}
const ascii = (b: Uint8Array, o: number, n: number) => { let s = ''; for (let i = 0; i < n && o + i < b.length; i++) s += String.fromCharCode(b[o + i]); return s; };

export function readExif(b: Uint8Array): ExifInfo {
  const out: ExifInfo = { found: false, format: 'unknown', tags: {}, gps: null, xmp: {} };
  if (b[0] === 0xff && b[1] === 0xd8) {
    out.format = 'JPEG'; let p = 2;
    while (p + 4 < b.length && b[p] === 0xff) {
      const m = b[p + 1]; if (m === 0xda || m === 0xd9) break;
      const len = (b[p + 2] << 8) | b[p + 3];
      if (m === 0xe1) {
        if (ascii(b, p + 4, 6) === 'Exif\0\0') { if (parseTiff(b, p + 10, out)) out.found = true; }
        else if (ascii(b, p + 4, 28).startsWith('http://ns.adobe.com/xap/1.0/')) parseXmp(b.subarray(p + 33, p + 2 + len), out);
      }
      p += 2 + len;
    }
  } else if ((b[0] === 0x49 && b[1] === 0x49 && b[2] === 42) || (b[0] === 0x4d && b[1] === 0x4d && b[3] === 42)) {
    out.format = 'TIFF'; if (parseTiff(b, 0, out)) out.found = true;
  } else if (ascii(b, 1, 3) === 'PNG') {
    out.format = 'PNG'; const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let p = 8;
    while (p + 12 <= b.length) {
      const len = v.getUint32(p), type = ascii(b, p + 4, 4);
      if (type === 'eXIf') { if (parseTiff(b, p + 8, out)) out.found = true; }
      else if (type === 'iTXt' && ascii(b, p + 8, 17) === 'XML:com.adobe.xmp') parseXmp(b.subarray(p + 8, p + 8 + len), out);
      p += 12 + len;
    }
  } else if (ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 4) === 'WEBP') {
    out.format = 'WebP'; const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let p = 12;
    while (p + 8 <= b.length) {
      const type = ascii(b, p, 4), len = v.getUint32(p + 4, true);
      if (type === 'EXIF') { const o = ascii(b, p + 8, 6) === 'Exif\0\0' ? p + 14 : p + 8; if (parseTiff(b, o, out)) out.found = true; }
      else if (type === 'XMP ') parseXmp(b.subarray(p + 8, p + 8 + len), out);
      p += 8 + len + (len & 1);
    }
  } else if (ascii(b, 4, 4) === 'ftyp') {
    out.format = 'HEIC';
    for (let i = 0; i + 12 < Math.min(b.length, 4000000); i++) {
      if (b[i] === 0x45 && ascii(b, i, 4) === 'Exif' && b[i + 4] === 0 && b[i + 5] === 0 && ((b[i + 6] === 0x49 && b[i + 7] === 0x49) || (b[i + 6] === 0x4d && b[i + 7] === 0x4d))) { if (parseTiff(b, i + 6, out)) { out.found = true; break; } }
    }
    for (let i = 0; i + 14 < b.length; i++) if (b[i] === 0x3c && ascii(b, i, 10) === '<x:xmpmeta') { parseXmp(b.subarray(i), out); break; }
  }
  out.gps = gpsFrom(out.tags);
  return out;
}
export const ORIENT: Record<number, string> = { 1: 'Normal', 2: 'Mirrored', 3: 'Rotated 180°', 4: 'Flipped vertically', 5: 'Mirrored, rotated 90° left', 6: 'Rotated 90° right', 7: 'Mirrored, rotated 90° right', 8: 'Rotated 90° left' };
