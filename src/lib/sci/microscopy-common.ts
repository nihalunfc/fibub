// Shared, DOM-free pieces for the vendor microscopy readers (Nikon ND2, Leica LIF): a lazy byte source (so a multi-gigabyte
// file is read in pieces, never all at once), a small XML reader, zlib inflate and the common result shape.
import type { Plane, Calibration } from './microscopy-stack.ts';

/** What a reader returns; `loadFile` adds the file's name. */
export type MicroImage = {
  w: number; h: number; planes: Plane[]; bits: number; cal: Calibration; rgb: boolean;
  /** channels x slices x time, with planes ordered channel fastest, then slice, then time (the ImageJ order) */
  layout?: { channels: number; slices: number; frames: number };
  /** plain words about what was loaded and what was left out, for the page to show */
  note?: string;
  /** names of every image or position in the file; the one loaded is `picked` */
  images?: string[]; picked?: number;
};
export type ReadOpts = { /** read only the headers (to list images or positions), no pixels */ headerOnly?: boolean; /** which image (LIF) or stage position (ND2) to load; 0 is the first */ series?: number };

/** Bytes of a file, read on demand. */
export type Source = { size: number; read(offset: number, length: number): Promise<Uint8Array> };

export const bufSource = (buf: ArrayBuffer | Uint8Array): Source => {
  const u = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  return { size: u.length, read: async (o, n) => u.subarray(o, Math.min(u.length, o + n)) };
};
export const blobSource = (b: Blob): Source => ({ size: b.size, read: async (o, n) => new Uint8Array(await b.slice(o, o + n).arrayBuffer()) });

export class FormatError extends Error {}

/** zlib (ND2 "lossless") inflate through the browser's own DecompressionStream. */
export async function inflate(bytes: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === 'undefined') throw new FormatError('This file stores its pixels zlib-compressed, and this browser has no built-in decompressor (DecompressionStream). Use a current Chrome, Edge, Firefox or Safari.');
  const s = new Blob([bytes as BlobPart]).stream().pipeThrough(new DecompressionStream('deflate'));
  return new Uint8Array(await new Response(s).arrayBuffer());
}

export const mb = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1)} million` : String(Math.round(n)));
/** The message for a file with more pixels than the page can hold, with a size to aim for. */
export function tooBig(planes: number, w: number, h: number, maxSamples: number): FormatError {
  const fit = Math.max(0, Math.floor(maxSamples / (w * h)));
  return new FormatError(`This file has ${planes} plane${planes === 1 ? '' : 's'} of ${w} x ${h} pixels (${mb(planes * w * h)} values), more than this page can hold (${mb(maxSamples)}). About ${fit} planes of this size fit: crop or split the file in the microscope software, or export fewer channels, slices or time points.`);
}

// ---- a small XML reader (elements, attributes, text); enough for the XML headers inside microscopy files ----
export type XEl = { tag: string; attrs: Record<string, string>; kids: XEl[]; text: string };
const ent = (s: string) => s.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (_m, e: string) => {
  if (e[0] === '#') return String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
  return ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" } as Record<string, string>)[e.toLowerCase()];
});
export function parseXml(src: string): XEl {
  const root: XEl = { tag: '#root', attrs: {}, kids: [], text: '' }, stack: XEl[] = [root];
  const re = /<!--[\s\S]*?-->|<!\[CDATA\[([\s\S]*?)\]\]>|<\?[\s\S]*?\?>|<!DOCTYPE[^>]*>|<\/([^\s>]+)\s*>|<([^\s/>]+)((?:\s+[^\s=/>]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|([^<]+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    const top = stack[stack.length - 1];
    if (m[1] !== undefined) top.text += m[1];
    else if (m[2] !== undefined) { if (stack.length > 1) stack.pop(); }
    else if (m[3] !== undefined) {
      const el: XEl = { tag: m[3], attrs: {}, kids: [], text: '' };
      for (const a of m[4].matchAll(/([^\s=]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) el.attrs[a[1]] = ent(a[2] ?? a[3]);
      top.kids.push(el); if (!m[5]) stack.push(el);
    } else if (m[6] !== undefined) top.text += ent(m[6]);
  }
  const el = root.kids[0];
  if (!el) throw new FormatError('The XML header inside this file is empty or damaged.');
  return el;
}
export const kids = (e: XEl, tag: string) => e.kids.filter((k) => k.tag === tag);
export const kid = (e: XEl | undefined, tag: string) => e?.kids.find((k) => k.tag === tag);
/** First descendant (depth first) with this tag. */
export function find(e: XEl, tag: string): XEl | undefined { for (const k of e.kids) { if (k.tag === tag) return k; const f = find(k, tag); if (f) return f; } return undefined; }
export function findAll(e: XEl, tag: string, out: XEl[] = []): XEl[] { for (const k of e.kids) { if (k.tag === tag) out.push(k); findAll(k, tag, out); } return out; }

/** Reads one plane's samples from raw bytes into floats. `stride` is bytes between pixels (equal to the sample size when packed). */
export function samplesToFloat(b: Uint8Array, count: number, bps: number, float: boolean, le = true): Float32Array {
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength), o = new Float32Array(count);
  if (bps === 1) for (let i = 0; i < count; i++) o[i] = b[i];
  else if (bps === 2) for (let i = 0; i < count; i++) o[i] = dv.getUint16(2 * i, le);
  else if (float) for (let i = 0; i < count; i++) o[i] = dv.getFloat32(4 * i, le);
  else for (let i = 0; i < count; i++) o[i] = dv.getUint32(4 * i, le);
  return o;
}
