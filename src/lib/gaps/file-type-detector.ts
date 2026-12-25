// Pure logic for the file type detector: magic numbers, ZIP inner names, hex dump, entropy. No DOM.
export type Kind = { id: string; name: string; exts: string[]; mime: string };
const K = (id: string, name: string, exts: string[], mime: string): Kind => ({ id, name, exts, mime });

const asc = (b: Uint8Array, from: number, to: number): string => { let s = ''; for (let i = from; i < Math.min(to, b.length); i++) s += String.fromCharCode(b[i]); return s; };
const at = (b: Uint8Array, off: number, sig: number[]): boolean => sig.every((v, i) => b[off + i] === v);
const startsAscii = (b: Uint8Array, s: string, off = 0): boolean => asc(b, off, off + s.length) === s;

export function isMostlyText(b: Uint8Array): boolean {
  const n = Math.min(b.length, 4096);
  if (!n) return false;
  let bad = 0;
  for (let i = 0; i < n; i++) { const c = b[i]; if (c === 0 || (c < 9) || (c > 13 && c < 32 && c !== 27)) bad++; }
  if (bad / n > 0.02) return false;
  try { new TextDecoder('utf-8', { fatal: true }).decode(b.subarray(0, n)); return true; } catch { return false; }
}

const ZIP_KINDS: [string, Kind][] = [
  ['word/', K('docx', 'Word document (DOCX)', ['docx', 'docm', 'dotx'], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')],
  ['xl/', K('xlsx', 'Excel workbook (XLSX)', ['xlsx', 'xlsm', 'xltx'], 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')],
  ['ppt/', K('pptx', 'PowerPoint presentation (PPTX)', ['pptx', 'pptm', 'potx'], 'application/vnd.openxmlformats-officedocument.presentationml.presentation')],
  ['META-INF/container.xml', K('epub', 'EPUB book', ['epub'], 'application/epub+zip')],
  ['AndroidManifest.xml', K('apk', 'Android app (APK)', ['apk'], 'application/vnd.android.package-archive')],
  ['META-INF/MANIFEST.MF', K('jar', 'Java archive (JAR)', ['jar', 'war'], 'application/java-archive')],
];

// names: file names inside a ZIP (from its central directory). mimetype: text of a stored "mimetype" entry, if any.
export function zipKind(names: string[], mimetype = ''): Kind {
  if (/application\/epub\+zip/.test(mimetype)) return K('epub', 'EPUB book', ['epub'], 'application/epub+zip');
  if (/opendocument\.text/.test(mimetype)) return K('odt', 'OpenDocument text (ODT)', ['odt', 'ott'], 'application/vnd.oasis.opendocument.text');
  if (/opendocument\.spreadsheet/.test(mimetype)) return K('ods', 'OpenDocument spreadsheet (ODS)', ['ods'], 'application/vnd.oasis.opendocument.spreadsheet');
  if (/opendocument\.presentation/.test(mimetype)) return K('odp', 'OpenDocument presentation (ODP)', ['odp'], 'application/vnd.oasis.opendocument.presentation');
  if (names.includes('[Content_Types].xml')) {
    for (const [p, k] of ZIP_KINDS.slice(0, 3)) if (names.some((n) => n.startsWith(p))) return k;
    return K('ooxml', 'Office Open XML file', ['docx', 'xlsx', 'pptx'], 'application/zip');
  }
  for (const [p, k] of ZIP_KINDS.slice(3)) if (names.some((n) => n === p || n.startsWith(p))) return k;
  return K('zip', 'ZIP archive', ['zip'], 'application/zip');
}

// Reads file names from a ZIP central directory (the bytes from the central directory start to the end of the file).
export function zipNamesFromTail(tail: Uint8Array): { names: string[]; cdOffset: number | null; cdSize: number | null } {
  const dv = new DataView(tail.buffer, tail.byteOffset, tail.byteLength);
  let eocd = -1;
  for (let i = tail.length - 22; i >= 0; i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  const names: string[] = [];
  let cdSize: number | null = null, cdOffset: number | null = null;
  if (eocd >= 0) { cdSize = dv.getUint32(eocd + 12, true); cdOffset = dv.getUint32(eocd + 16, true); }
  const start = eocd >= 0 && cdSize !== null ? eocd - cdSize : 0;
  let p = Math.max(0, start);
  const dec = new TextDecoder();
  while (p + 46 <= tail.length && dv.getUint32(p, true) === 0x02014b50 && names.length < 5000) {
    const nl = dv.getUint16(p + 28, true), el = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true);
    names.push(dec.decode(tail.subarray(p + 46, p + 46 + nl)));
    p += 46 + nl + el + cl;
  }
  return { names, cdOffset, cdSize };
}

export type Detect = { kind: Kind; certain: boolean; detail: string };

export function detect(b: Uint8Array, zipNames: string[] | null = null): Detect {
  const d = (kind: Kind, detail = '', certain = true): Detect => ({ kind, certain, detail });
  if (!b.length) return d(K('empty', 'Empty file', [], 'application/x-empty'), 'The file has no bytes.', true);
  if (startsAscii(b, '%PDF-')) return d(K('pdf', 'PDF document', ['pdf'], 'application/pdf'), 'Version ' + asc(b, 5, 8).trim());
  if (at(b, 0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return d(K('png', 'PNG image', ['png'], 'image/png'));
  if (at(b, 0, [0xff, 0xd8, 0xff])) return d(K('jpeg', 'JPEG image', ['jpg', 'jpeg', 'jpe'], 'image/jpeg'));
  if (startsAscii(b, 'GIF87a') || startsAscii(b, 'GIF89a')) return d(K('gif', 'GIF image', ['gif'], 'image/gif'), asc(b, 0, 6));
  if (startsAscii(b, 'RIFF') && startsAscii(b, 'WEBP', 8)) return d(K('webp', 'WebP image', ['webp'], 'image/webp'));
  if (startsAscii(b, 'RIFF') && startsAscii(b, 'WAVE', 8)) return d(K('wav', 'WAV audio', ['wav'], 'audio/wav'));
  if (startsAscii(b, 'RIFF') && startsAscii(b, 'AVI ', 8)) return d(K('avi', 'AVI video', ['avi'], 'video/x-msvideo'));
  if (at(b, 0, [0x50, 0x4b, 0x03, 0x04]) || at(b, 0, [0x50, 0x4b, 0x05, 0x06]) || at(b, 0, [0x50, 0x4b, 0x07, 0x08])) {
    const mt = startsAscii(b, 'mimetype', 30) ? asc(b, 38, 38 + 90) : '';
    const k = zipKind(zipNames || [], mt);
    return d(k, zipNames ? `${zipNames.length} entr${zipNames.length === 1 ? 'y' : 'ies'} inside.` : 'Inner file names were not read, so Office, EPUB and other ZIP-based types may show as plain ZIP.', k.id !== 'zip' || !!zipNames);
  }
  if (at(b, 0, [0x1f, 0x8b])) return d(K('gzip', 'GZIP compressed file', ['gz', 'tgz'], 'application/gzip'));
  if (at(b, 0, [0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c])) return d(K('7z', '7-Zip archive', ['7z'], 'application/x-7z-compressed'));
  if (startsAscii(b, 'Rar!\x1a\x07')) return d(K('rar', 'RAR archive', ['rar'], 'application/vnd.rar'), b[6] === 1 ? 'RAR 5' : 'RAR 4 or older');
  if (at(b, 0, [0x42, 0x5a, 0x68])) return d(K('bzip2', 'BZIP2 compressed file', ['bz2'], 'application/x-bzip2'));
  if (at(b, 0, [0xfd, 0x37, 0x7a, 0x58, 0x5a, 0x00])) return d(K('xz', 'XZ compressed file', ['xz'], 'application/x-xz'));
  if (startsAscii(b, 'ID3')) return d(K('mp3', 'MP3 audio (ID3 tag)', ['mp3'], 'audio/mpeg'), 'ID3v2.' + b[3]);
  if (b[0] === 0xff && (b[1] & 0xe0) === 0xe0 && ((b[1] >> 1) & 3) !== 0) return d(K('mp3', 'MP3 audio (frame sync)', ['mp3'], 'audio/mpeg'), '', false);
  if (startsAscii(b, 'OggS')) return d(K('ogg', 'Ogg media', ['ogg', 'oga', 'ogv', 'opus'], 'audio/ogg'));
  if (startsAscii(b, 'fLaC')) return d(K('flac', 'FLAC audio', ['flac'], 'audio/flac'));
  if (startsAscii(b, 'ftyp', 4)) {
    const brand = asc(b, 8, 12);
    if (/^(heic|heix|hevc|hevx|heim|heis|mif1|msf1)$/.test(brand)) return d(K('heic', 'HEIC/HEIF image', ['heic', 'heif'], 'image/heic'), 'Brand ' + brand);
    if (brand === 'avif' || brand === 'avis') return d(K('avif', 'AVIF image', ['avif'], 'image/avif'), 'Brand ' + brand);
    if (brand === 'qt  ') return d(K('mov', 'QuickTime video (MOV)', ['mov', 'qt'], 'video/quicktime'), 'Brand qt');
    if (/^(M4A |M4B |M4P )/.test(brand + ' ')) return d(K('m4a', 'MP4 audio (M4A)', ['m4a', 'm4b'], 'audio/mp4'), 'Brand ' + brand.trim());
    if (brand === '3gp4' || brand === '3gp5' || brand === '3g2a') return d(K('3gp', '3GP video', ['3gp', '3g2'], 'video/3gpp'), 'Brand ' + brand);
    return d(K('mp4', 'MP4 video', ['mp4', 'm4v'], 'video/mp4'), 'Brand ' + brand.trim());
  }
  if (at(b, 0, [0x1a, 0x45, 0xdf, 0xa3])) return d(K('mkv', 'Matroska or WebM video', ['mkv', 'webm'], 'video/x-matroska'));
  if (at(b, 0, [0x4d, 0x5a])) return d(K('exe', 'Windows program (EXE or DLL)', ['exe', 'dll', 'sys', 'scr'], 'application/vnd.microsoft.portable-executable'), 'Starts with MZ');
  if (at(b, 0, [0x7f, 0x45, 0x4c, 0x46])) return d(K('elf', 'Linux program (ELF)', ['', 'so', 'o', 'elf'], 'application/x-elf'), b[4] === 2 ? '64-bit' : '32-bit');
  if (at(b, 0, [0xcf, 0xfa, 0xed, 0xfe]) || at(b, 0, [0xce, 0xfa, 0xed, 0xfe]) || at(b, 0, [0xca, 0xfe, 0xba, 0xbe])) return d(K('macho', 'macOS program (Mach-O) or Java class', ['', 'dylib', 'class'], 'application/x-mach-binary'), '', false);
  if (startsAscii(b, 'SQLite format 3\0')) return d(K('sqlite', 'SQLite database', ['db', 'sqlite', 'sqlite3'], 'application/vnd.sqlite3'));
  if (at(b, 0, [0x00, 0x61, 0x73, 0x6d])) return d(K('wasm', 'WebAssembly module', ['wasm'], 'application/wasm'));
  if (at(b, 0, [0x49, 0x49, 0x2a, 0x00]) || at(b, 0, [0x4d, 0x4d, 0x00, 0x2a])) return d(K('tiff', 'TIFF image', ['tif', 'tiff'], 'image/tiff'));
  if (startsAscii(b, 'BM') && b.length > 14 && b[6] === 0 && b[7] === 0 && b[8] === 0 && b[9] === 0) return d(K('bmp', 'BMP image', ['bmp'], 'image/bmp'));
  if (at(b, 0, [0x00, 0x00, 0x01, 0x00])) return d(K('ico', 'ICO icon', ['ico'], 'image/x-icon'));
  if (at(b, 0, [0x00, 0x00, 0x02, 0x00])) return d(K('cur', 'CUR cursor', ['cur'], 'image/x-icon'));
  if (at(b, 0, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])) return d(K('ole', 'Old Office file (DOC, XLS, PPT, MSI)', ['doc', 'xls', 'ppt', 'msi'], 'application/x-ole-storage'));
  if (startsAscii(b, '{\\rtf')) return d(K('rtf', 'Rich Text Format', ['rtf'], 'application/rtf'));
  if (startsAscii(b, 'wOFF')) return d(K('woff', 'WOFF font', ['woff'], 'font/woff'));
  if (startsAscii(b, 'wOF2')) return d(K('woff2', 'WOFF2 font', ['woff2'], 'font/woff2'));
  if (startsAscii(b, '#!')) return d(K('script', 'Script (starts with #!)', ['sh', 'py', 'pl', 'rb', ''], 'text/x-script'), asc(b, 0, 40).split('\n')[0]);
  if (at(b, 0, [0xef, 0xbb, 0xbf])) return d(K('text-bom', 'Text (UTF-8 with BOM)', ['txt', 'csv', 'md', 'json', 'xml', 'html'], 'text/plain; charset=utf-8'), 'Starts with the UTF-8 byte order mark.');
  if (at(b, 0, [0xff, 0xfe]) || at(b, 0, [0xfe, 0xff])) return d(K('text-utf16', 'Text (UTF-16)', ['txt', 'csv'], 'text/plain; charset=utf-16'), 'Starts with a UTF-16 byte order mark.', false);
  const head = asc(b, 0, 512).trimStart().toLowerCase();
  if (head.startsWith('<?xml')) return d(K('xml', 'XML text', ['xml', 'svg', 'xhtml', 'rss'], 'application/xml'), '', false);
  if (head.startsWith('<svg')) return d(K('svg', 'SVG image (text)', ['svg'], 'image/svg+xml'), '', false);
  if (head.startsWith('<!doctype html') || head.startsWith('<html')) return d(K('html', 'HTML page', ['html', 'htm'], 'text/html'), '', false);
  if (isMostlyText(b)) return d(K('text', 'Plain text (UTF-8)', ['txt', 'csv', 'md', 'json', 'log', 'js', 'css', 'html', 'xml', 'ts', 'py'], 'text/plain'), 'No magic number: looks like readable text, so the exact kind cannot be told from the bytes.', false);
  return d(K('unknown', 'Unknown binary data', [], 'application/octet-stream'), 'No known signature matched.', false);
}

export const extOf = (name: string): string => { const i = name.lastIndexOf('.'); return i > 0 && i < name.length - 1 ? name.slice(i + 1).toLowerCase() : ''; };

export function extensionCheck(name: string, k: Kind): { status: 'match' | 'mismatch' | 'none' | 'unknown'; message: string } {
  const e = extOf(name);
  if (['unknown', 'text', 'empty'].includes(k.id)) return { status: 'unknown', message: e ? `The name ends in .${e}. The content has no signature to compare with.` : 'The name has no extension.' };
  if (!e) return { status: 'none', message: `The name has no extension. The content looks like ${k.name}.` };
  if (k.exts.includes(e)) return { status: 'match', message: `The extension .${e} fits the content.` };
  if (k.id === 'ooxml' && ['docx', 'xlsx', 'pptx', 'docm', 'xlsm', 'pptm', 'dotx', 'xltx', 'potx'].includes(e)) return { status: 'match', message: `The extension .${e} fits an Office Open XML file.` };
  if (k.id === 'mp4' && ['m4a', 'mov', '3gp', 'm4v', 'heic'].includes(e)) return { status: 'match', message: `.${e} files use the same container family as MP4.` };
  if (k.id === 'zip' && ['docx', 'xlsx', 'pptx', 'jar', 'apk', 'epub', 'odt', 'ods', 'odp'].includes(e)) return { status: 'mismatch', message: `The name says .${e}, but the inner file names do not look like one. It may be a plain ZIP or a damaged file.` };
  return { status: 'mismatch', message: `The name says .${e}, but the content is ${k.name} (usually .${k.exts.filter(Boolean)[0] || 'none'}). The extension may have been changed by mistake, or on purpose to hide the real type. Be careful opening it.` };
}

export function hexDump(b: Uint8Array, max = 64): string {
  const lines: string[] = [];
  for (let i = 0; i < Math.min(b.length, max); i += 16) {
    const row = b.subarray(i, Math.min(i + 16, b.length, max));
    const hex = Array.from(row, (v) => v.toString(16).padStart(2, '0')).join(' ').padEnd(47, ' ');
    const txt = Array.from(row, (v) => (v >= 32 && v < 127 ? String.fromCharCode(v) : '.')).join('');
    lines.push(`${i.toString(16).padStart(8, '0')}  ${hex}  ${txt}`);
  }
  return lines.join('\n');
}

// Shannon entropy in bits per byte, 0 to 8.
export function entropy(b: Uint8Array): number {
  if (!b.length) return 0;
  const c = new Array<number>(256).fill(0);
  for (let i = 0; i < b.length; i++) c[b[i]]++;
  let h = 0;
  for (const v of c) if (v) { const p = v / b.length; h -= p * Math.log2(p); }
  return h;
}
export function entropyNote(h: number): string {
  if (h < 1) return 'Very low: mostly repeated bytes or empty space.';
  if (h < 5.5) return 'Low to medium: typical of text, documents or uncompressed data.';
  if (h < 7.5) return 'High: typical of programs and some media.';
  return 'Very high: looks compressed or encrypted (zip, jpg, mp4 and encrypted files all look like this).';
}
