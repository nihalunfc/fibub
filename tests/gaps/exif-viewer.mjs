import { near, eq, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/exif-viewer.ts';
// Hand-built little-endian TIFF: IFD0 with Make "Cam", Orientation 6, Exif and GPS sub-IFDs.
const bytes = [];
const w16 = (a, v) => a.push(v & 255, v >> 8); const w32 = (a, v) => a.push(v & 255, (v >> 8) & 255, (v >> 16) & 255, (v >>> 24) & 255);
const t = [0x49, 0x49, 42, 0]; w32(t, 8);
// IFD0 at 8: 4 entries (Make, Orientation, ExifIFD ptr, GPS ptr) = 2+48+4 = 54 -> ends 62
w16(t, 4);
const ent = (tag, type, cnt, val) => { w16(t, tag); w16(t, type); w32(t, cnt); w32(t, val); };
ent(0x010f, 2, 4, 0x006d6143); // "Cam\0" inline
ent(0x0112, 3, 1, 6);
ent(0x8769, 4, 1, 62);
ent(0x8825, 4, 1, 62 + 2 + 24 + 4); // Exif IFD has 2 entries
w32(t, 0);
// Exif IFD at 62: ISO 200 (short), FNumber 28/10 at data offset
const dataOff = 62 + 2 + 24 + 4 + 2 + 48 + 4; // after GPS IFD (4 entries)
w16(t, 2); ent(0x8827, 3, 1, 200); ent(0x829d, 5, 1, dataOff); w32(t, 0);
// GPS IFD: LatRef N, Lat (3 rationals), LonRef W, Lon
w16(t, 4); ent(1, 2, 2, 0x4e); ent(2, 5, 3, dataOff + 8); ent(3, 2, 2, 0x57); ent(4, 5, 3, dataOff + 32); w32(t, 0);
w32(t, 28); w32(t, 10);
[[40, 1], [26, 1], [4608, 100]].forEach(([n, d]) => { w32(t, n); w32(t, d); });
[[79, 1], [58, 1], [3000, 100]].forEach(([n, d]) => { w32(t, n); w32(t, d); });
const app1 = [...Buffer.from('Exif\0\0', 'latin1'), ...t];
const len = app1.length + 2;
const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe1, len >> 8, len & 255, ...app1, 0xff, 0xd9]);
const r = L.readExif(jpeg);
ok(r.found && r.format === 'JPEG', 'JPEG with EXIF is found');
eq(r.tags.Make, 'Cam', 'Make');
eq(r.tags.Orientation, 6, 'Orientation');
eq(r.tags.ISO, 200, 'ISO');
near(r.tags.FNumber, 2.8, 1e-9, 'F-number 28/10');
near(r.gps.lat, 40 + 26 / 60 + 46.08 / 3600, 1e-9, 'latitude decimal');
near(r.gps.lon, -(79 + 58 / 60 + 30 / 3600), 1e-9, 'longitude west is negative');
eq(L.toDms(r.gps.lat, 'lat'), "40° 26' 46.08\" N", 'DMS text');
eq(L.formatShutter(1 / 250), '1/250 s', 'shutter text');
eq(L.readExif(new Uint8Array([0xff, 0xd8, 0xff, 0xd9])).found, false, 'JPEG without EXIF');
// The same TIFF block read as a bare TIFF file
eq(L.readExif(new Uint8Array(t)).format, 'TIFF', 'TIFF format');
