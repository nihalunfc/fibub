// Zeiss CZI reader for the microscopy tools. DOM-free: it reads through a small "source" (offset, length) so a big file is
// never held whole: first the file header and the subblock directory, then only the subblocks that are used.
// Written from the published CZI container layout (segments of a 32-byte header: 16-byte id, allocated size, used size):
// ZISRAWFILE, ZISRAWDIRECTORY (DirectoryEntryDV records), ZISRAWSUBBLOCK, ZISRAWMETADATA (an XML text).
import type { Plane, Calibration } from './microscopy-stack.ts';

export type CziSource = { size: number; read(offset: number, length: number): Promise<ArrayBuffer> };
export type CziResult = { w: number; h: number; planes: Plane[]; bits: number; channels: number; slices: number; frames: number; cal: Calibration; rgb: boolean; note: string; channelNames: string[] };
export const isCziName = (n: string) => /\.czi$/i.test(n);

const PIXEL: Record<number, { name: string; bytes: number; n: number; float?: boolean; bits: number } | undefined> = {
  0: { name: 'Gray8', bytes: 1, n: 1, bits: 8 }, 1: { name: 'Gray16', bytes: 2, n: 1, bits: 16 }, 2: { name: 'Gray32Float', bytes: 4, n: 1, float: true, bits: 32 },
  3: { name: 'Bgr24', bytes: 1, n: 3, bits: 8 }, 4: { name: 'Bgr48', bytes: 2, n: 3, bits: 16 },
};
const OTHER_PIXEL: Record<number, string> = { 8: 'Bgr96Float', 9: 'Bgra32', 10: 'Gray64ComplexFloat', 11: 'Bgr192ComplexFloat', 12: 'Gray32 (integer)', 13: 'Gray64 (double)' };
const compName = (c: number) => c === 1 ? 'JPEG' : c === 2 ? 'LZW' : c === 4 ? 'JPEG XR (JpgXr)' : c === 5 ? 'Zstd0' : c === 6 ? 'Zstd1 (with byte re-ordering)' : c >= 100 && c < 1000 ? `camera-specific packing (code ${c})` : `compression code ${c}`;
const mb = (n: number) => (n >= 1e6 ? `${+(n / 1e6).toPrecision(3)} million` : `${Math.round(n).toLocaleString('en-US')}`);

type Dim = { start: number; size: number; stored: number };
type Entry = { pt: number; pos: number; comp: number; part: number; pyr: number; dims: Map<string, Dim>; full: boolean };

const asciiId = (dv: DataView, o: number) => { let s = ''; for (let i = 0; i < 16; i++) { const c = dv.getUint8(o + i); if (!c) break; s += String.fromCharCode(c); } return s; };
const i64 = (dv: DataView, o: number) => Number(dv.getBigInt64(o, true));

/** Reads a CZI. `maxSamples` caps the number of values in memory (planes x pixels x colour bands). */
export async function readCzi(src: CziSource, base: string, maxSamples = 150e6): Promise<CziResult> {
  if (src.size < 544) throw new Error('This file is too short to be a Zeiss CZI.');
  const head = new DataView(await src.read(0, 128));
  if (asciiId(head, 0) !== 'ZISRAWFILE') throw new Error('This does not look like a Zeiss CZI file (it does not start with the ZISRAWFILE header).');
  const filePart = head.getInt32(80, true), dirPos = i64(head, 84), metaPos = i64(head, 92), pending = head.getInt32(100, true);
  if (pending) throw new Error('This CZI was not closed properly (the microscope program was still writing it), so its directory cannot be trusted. Re-save it in ZEN and open it again.');
  if (!dirPos || dirPos + 160 > src.size) throw new Error('This CZI has no readable subblock directory (it may be cut short).');

  // directory
  const dh = new DataView(await src.read(dirPos, 160));
  if (asciiId(dh, 0) !== 'ZISRAWDIRECTORY') throw new Error('The CZI directory is not where the header says (the file may be damaged).');
  const dUsed = i64(dh, 24), count = dh.getInt32(32, true);
  if (dUsed < 128 || dirPos + 32 + dUsed > src.size || count < 1 || count > 5e6) throw new Error('The CZI directory looks damaged.');
  const dd = new DataView(await src.read(dirPos + 32 + 128, dUsed - 128));
  const entries: Entry[] = []; let o = 0, otherParts = false;
  for (let i = 0; i < count; i++) {
    if (o + 32 > dd.byteLength || dd.getUint8(o) !== 0x44 || dd.getUint8(o + 1) !== 0x56) throw new Error('The CZI directory has an entry this reader does not understand (not a "DV" entry).');
    const nd = dd.getInt32(o + 28, true); if (nd < 2 || nd > 32 || o + 32 + 20 * nd > dd.byteLength) throw new Error('The CZI directory looks damaged.');
    const dims = new Map<string, Dim>();
    for (let k = 0; k < nd; k++) { const q = o + 32 + 20 * k; dims.set(String.fromCharCode(dd.getUint8(q), dd.getUint8(q + 1), dd.getUint8(q + 2), dd.getUint8(q + 3)).replace(/\0/g, ''), { start: dd.getInt32(q + 4, true), size: dd.getInt32(q + 8, true), stored: dd.getInt32(q + 16, true) }); }
    const X = dims.get('X'), Y = dims.get('Y');
    if (!X || !Y) throw new Error('A CZI subblock has no X or Y dimension.');
    const part = dd.getInt32(o + 14, true); if (part !== 0) otherParts = true;
    entries.push({ pt: dd.getInt32(o + 2, true), pos: i64(dd, o + 6), part, comp: dd.getInt32(o + 18, true), pyr: dd.getUint8(o + 22), dims, full: X.size === X.stored && Y.size === Y.stored });
    o += 32 + 20 * nd;
  }
  if (otherParts || filePart !== 0) throw new Error('This CZI is one part of a file split over several .czi files. fibub reads single-file CZIs: merge the parts in ZEN (export as one CZI) and open that.');

  // what is in the file
  const notes: string[] = [];
  const full = entries.filter((e) => e.full), lower = entries.length - full.length;
  if (!full.length) throw new Error('This CZI stores only reduced-size (pyramid) subblocks and no full-resolution ones, so there is nothing safe to load. fibub never shows a thumbnail as if it were the image.');
  if (lower) notes.push(`Pyramid file: loaded the full-resolution level (${lower} lower-resolution subblocks ignored).`);
  const vals = (key: string, es: Entry[]) => [...new Set(es.map((e) => e.dims.get(key)?.start ?? 0))].sort((a, b) => a - b);
  // one scene, and the first value of any other dimension (H phase, V view, B block, R rotation, I illumination)
  let use = full;
  const scenes = vals('S', use); const scene = scenes[0]; use = use.filter((e) => (e.dims.get('S')?.start ?? 0) === scene);
  if (scenes.length > 1) notes.push(`${scenes.length} scenes in this file: loaded scene 1 (scene ${scene}); the others are not loaded.`);
  for (const [k, label] of [['H', 'phases'], ['V', 'views'], ['B', 'blocks'], ['R', 'rotations'], ['I', 'illuminations']] as const) {
    const v = vals(k, use); if (v.length > 1) { notes.push(`${v.length} ${label} (${k}) in this file: loaded the first only.`); use = use.filter((e) => (e.dims.get(k)?.start ?? 0) === v[0]); }
  }
  // refuse what we cannot decode, naming it
  const bad = use.find((e) => e.comp !== 0);
  if (bad) throw new Error(`This CZI is stored with ${compName(bad.comp)}, which fibub cannot decode yet. Only uncompressed CZI is read. Save it again from ZEN without compression, or export the images as TIFF, and open that.`);
  const pt = PIXEL[use[0].pt];
  if (!pt) throw new Error(`This CZI uses the pixel type ${OTHER_PIXEL[use[0].pt] ?? 'code ' + use[0].pt}, which fibub cannot read yet (it reads Gray8, Gray16, Gray32Float, Bgr24 and Bgr48).`);
  if (use.some((e) => e.pt !== use[0].pt)) throw new Error('This CZI mixes pixel types between subblocks (for example 8-bit and 16-bit channels), which fibub cannot show as one stack.');

  // geometry and planes
  const cs = vals('C', use), zs = vals('Z', use), ts = vals('T', use);
  const nC = cs[cs.length - 1] - cs[0] + 1, nZ = zs[zs.length - 1] - zs[0] + 1, nT = ts[ts.length - 1] - ts[0] + 1;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const e of use) { const X = e.dims.get('X')!, Y = e.dims.get('Y')!; x0 = Math.min(x0, X.start); y0 = Math.min(y0, Y.start); x1 = Math.max(x1, X.start + X.size); y1 = Math.max(y1, Y.start + Y.size); }
  const W = x1 - x0, H = y1 - y0, nPlaneSets = nC * nZ * nT, bands = pt.n;
  if (W < 1 || H < 1) throw new Error('This CZI reports an empty image size.');
  const total = W * H * nPlaneSets * bands;
  if (total > maxSamples) {
    const side = Math.floor(Math.sqrt(maxSamples / (nPlaneSets * bands)));
    throw new Error(`This CZI is ${W} × ${H} pixels with ${nPlaneSets} plane${nPlaneSets > 1 ? 's' : ''} (${nC} channel${nC > 1 ? 's' : ''}, ${nZ} slice${nZ > 1 ? 's' : ''}, ${nT} time point${nT > 1 ? 's' : ''}): ${mb(total)} values, and this page holds up to ${mb(maxSamples)}. Aim for about ${side} × ${side} pixels per plane at this plane count, or crop or split the file in ZEN first.`);
  }
  const nTiles = new Set(use.map((e) => `${e.dims.get('X')!.start},${e.dims.get('Y')!.start}`)).size;
  const idx = (e: Entry) => ((e.dims.get('C')?.start ?? 0) - cs[0]) + nC * (((e.dims.get('Z')?.start ?? 0) - zs[0]) + nZ * ((e.dims.get('T')?.start ?? 0) - ts[0]));
  const data: (Float32Array | null)[][] = Array.from({ length: nPlaneSets }, () => Array(bands).fill(null));
  // coverage of the first plane: overlaps and gaps between mosaic tiles
  if (nTiles > 1) {
    const f0 = idx(use[0]), cover = new Uint8Array(W * H); let over = 0;
    for (const e of use) if (idx(e) === f0) { const X = e.dims.get('X')!, Y = e.dims.get('Y')!; for (let y = Y.start - y0; y < Y.start - y0 + Y.size; y++) for (let x = X.start - x0; x < X.start - x0 + X.size; x++) { if (cover[y * W + x]) over++; cover[y * W + x] = 1; } }
    let gap = 0; for (let i = 0; i < cover.length; i++) if (!cover[i]) gap++;
    notes.push(`Mosaic: ${nTiles} tiles placed by their stored X/Y positions into one ${W} × ${H} plane.` + (over ? ' Where tiles overlap, the one stored last is shown (no blending).' : '') + (gap ? ` ${(100 * gap / (W * H)).toFixed(1)} % of the area has no tile and is 0.` : ''));
  }
  const missingSeen = new Set<number>();
  for (const e of use) {
    const X = e.dims.get('X')!, Y = e.dims.get('Y')!, k = idx(e);
    const hdr = new DataView(await src.read(e.pos, 80));
    if (asciiId(hdr, 0) !== 'ZISRAWSUBBLOCK') throw new Error('A CZI subblock is not where the directory says (the file may be damaged).');
    const metaSize = hdr.getInt32(32, true), dataSize = i64(hdr, 40), expect = X.size * Y.size * pt.bytes * bands;
    if (dataSize !== expect) throw new Error(`A CZI subblock holds ${dataSize} bytes where ${expect} are expected for ${X.size} × ${Y.size} ${pt.name} pixels, so it is packed in a way fibub does not read.`);
    const nd = hdr.getInt32(76, true); // the subblock repeats its own directory entry after 16 bytes of sizes
    const start = e.pos + 32 + Math.max(256, 16 + 32 + 20 * nd) + metaSize;
    if (start + dataSize > src.size) throw new Error('The file ends before the last subblock (it may be cut short or still copying).');
    const raw = await src.read(start, dataSize), dv = new DataView(raw);
    const band = data[k]; missingSeen.add(k);
    for (let b = 0; b < bands; b++) if (!band[b]) band[b] = new Float32Array(W * H);
    const ox = X.start - x0, oy = Y.start - y0;
    for (let b = 0; b < bands; b++) {
      const out = band[b]!, cb = bands === 3 ? 2 - b : 0; // stored as B, G, R: band 0 is red
      for (let y = 0; y < Y.size; y++) {
        let q = (y * X.size) * bands * pt.bytes + cb * pt.bytes, d = (oy + y) * W + ox;
        for (let x = 0; x < X.size; x++, q += bands * pt.bytes, d++) out[d] = pt.bytes === 1 ? dv.getUint8(q) : pt.bytes === 2 ? dv.getUint16(q, true) : dv.getFloat32(q, true);
      }
    }
  }

  // metadata
  const meta: { xml: string } = { xml: '' };
  if (metaPos > 0 && metaPos + 288 <= src.size) {
    const mh = new DataView(await src.read(metaPos, 288));
    if (asciiId(mh, 0) === 'ZISRAWMETADATA') { const xs = mh.getInt32(32, true); if (xs > 0 && xs < 64e6 && metaPos + 288 + xs <= src.size) meta.xml = new TextDecoder('utf-8').decode(await src.read(metaPos + 288, xs)); }
  }
  const info = parseCziXml(meta.xml);
  const cal: Calibration = {};
  if (info.px) { cal.pixelSize = info.px * 1e6; cal.unit = 'µm'; if (info.py && Math.abs(info.py / info.px - 1) > 0.01) notes.push(`Pixels are not square in this file (X ${+(info.px * 1e6).toPrecision(4)} µm, Y ${+(info.py * 1e6).toPrecision(4)} µm); the X size is used.`); }
  if (info.pz) cal.zSpacing = info.pz * 1e6;
  if (info.dt) cal.frameInterval = info.dt;
  if (info.objective) notes.push(`Objective: ${info.objective}.`);
  if (info.dyes.some(Boolean)) notes.push(`Dyes: ${info.dyes.map((d, i) => (d ? `${info.names[i] || 'channel ' + (i + 1)} = ${d}` : '')).filter(Boolean).join('; ')}.`);

  // planes in channel-fastest order (channel, then slice, then time); a colour picture adds its red, green and blue
  const planes: Plane[] = []; const channelNames: string[] = []; let missing = 0;
  const colours = ['red', 'green', 'blue'];
  for (let c = 0; c < nC; c++) { const nm = info.names[cs[0] + c] || ''; channelNames.push(nm); }
  for (let k = 0; k < nPlaneSets; k++) {
    const c = k % nC, z = Math.floor(k / nC) % nZ, t = Math.floor(k / (nC * nZ));
    if (!missingSeen.has(k)) missing++;
    for (let b = 0; b < bands; b++) {
      const parts: string[] = [];
      if (channelNames[c]) parts.push(channelNames[c]); else if (nC > 1) parts.push(`ch${c + 1}`);
      if (bands === 3) parts.push(colours[b]);
      if (nZ > 1) parts.push(`z${z + 1}`); if (nT > 1) parts.push(`t${t + 1}`);
      planes.push({ name: parts.length ? `${base} ${parts.join(' ')}` : base, data: data[k][b] ?? new Float32Array(W * H) });
    }
  }
  if (missing) notes.push(`${missing} of ${nPlaneSets} planes are not in the file (the acquisition was stopped or skipped them); they are blank (0).`);
  const rgb = bands === 3 && nPlaneSets === 1;
  return { w: W, h: H, planes, bits: pt.bits, channels: nC * bands, slices: nZ, frames: nT, cal, rgb, note: notes.join(' '), channelNames };
}

const attr = (s: string, a: string) => { const m = new RegExp(`\\b${a}="([^"]*)"`).exec(s); return m ? m[1] : ''; };
const unesc = (s: string) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
const tag = (xml: string, t: string) => { const m = new RegExp(`<${t}(?:\\s[^>]*)?>([\\s\\S]*?)</${t}>`).exec(xml); return m ? unesc(m[1].trim()) : ''; };

/** The few fields of the ZISRAWMETADATA XML that fibub uses. Distances in the file are in metres. */
export function parseCziXml(xml: string): { px: number; py: number; pz: number; dt: number; names: string[]; dyes: string[]; objective: string } {
  const out = { px: 0, py: 0, pz: 0, dt: 0, names: [] as string[], dyes: [] as string[], objective: '' };
  if (!xml) return out;
  const scal = /<Scaling>([\s\S]*?)<\/Scaling>/.exec(xml)?.[1] ?? '';
  for (const m of scal.matchAll(/<Distance\s+Id="([XYZ])"[^>]*>([\s\S]*?)<\/Distance>/g)) { const v = Number(tag(m[2], 'Value')); if (v > 0 && isFinite(v)) (out as any)['p' + m[1].toLowerCase()] = v; }
  const dim = /<Information>[\s\S]*?<Image>[\s\S]*?<Dimensions>([\s\S]*?)<\/Dimensions>/.exec(xml)?.[1] ?? '';
  const chs = /<Channels>([\s\S]*?)<\/Channels>/.exec(dim)?.[1] ?? '';
  for (const m of chs.matchAll(/<Channel\b([^>]*?)(?:\/>|>([\s\S]*?)<\/Channel>)/g)) {
    const idn = /Channel:(\d+)/.exec(attr(m[1], 'Id')), i = idn ? Number(idn[1]) : out.names.length, body = m[2] ?? '';
    out.names[i] = unesc(attr(m[1], 'Name')) || tag(body, 'DyeName') || tag(body, 'Fluor') || ''; out.dyes[i] = tag(body, 'DyeName') || tag(body, 'Fluor') || '';
  }
  for (let i = 0; i < out.names.length; i++) { out.names[i] ||= ''; out.dyes[i] ||= ''; }
  const T = /<T>([\s\S]*?)<\/T>/.exec(dim)?.[1] ?? '', inc = Number(tag(/<Interval>([\s\S]*?)<\/Interval>/.exec(T)?.[1] ?? '', 'Increment'));
  if (inc > 0 && isFinite(inc)) out.dt = inc; // read as seconds: the file does not state the unit (see the guide)
  const ob = /<Objectives>[\s\S]*?<Objective\b([^>]*)>([\s\S]*?)<\/Objective>/.exec(xml);
  if (ob) out.objective = tag(ob[2], 'ObjectiveName') || unesc(attr(ob[1], 'Name'));
  return out;
}
