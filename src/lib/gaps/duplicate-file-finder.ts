// Grouping, wasted space, CSV and average-hash helpers for the duplicate file finder.
export interface FileInfo { path: string; size: number; hash?: string }
export interface Group { size: number; hash: string; files: string[]; wasted: number }

/** Files that share a size with at least one other file (only these need hashing). Empty files are left out. */
export function sizeCandidates(files: FileInfo[]): FileInfo[] {
  const m = new Map<number, FileInfo[]>(); files.forEach((f) => { if (f.size > 0) m.set(f.size, [...(m.get(f.size) || []), f]); });
  const out: FileInfo[] = []; m.forEach((v) => { if (v.length > 1) out.push(...v); });
  return out;
}
export function groupByHash(files: FileInfo[]): Group[] {
  const m = new Map<string, FileInfo[]>();
  files.forEach((f) => { if (f.hash) { const k = f.size + ':' + f.hash; m.set(k, [...(m.get(k) || []), f]); } });
  const out: Group[] = [];
  m.forEach((v) => { if (v.length > 1) out.push({ size: v[0].size, hash: v[0].hash as string, files: v.map((f) => f.path).sort(), wasted: v[0].size * (v.length - 1) }); });
  return out.sort((a, b) => b.wasted - a.wasted || a.files[0].localeCompare(b.files[0]));
}
export function totalWasted(g: Group[]): number { return g.reduce((s, x) => s + x.wasted, 0); }
export function toCsv(g: Group[]): string {
  const q = (s: string) => '"' + s.replace(/"/g, '""') + '"';
  const rows = ['group,path,size_bytes,sha256,wasted_bytes_in_group'];
  g.forEach((x, i) => x.files.forEach((p) => rows.push([i + 1, q(p), x.size, x.hash, x.wasted].join(','))));
  return rows.join('\n') + '\n';
}
export function toHex(buf: ArrayBuffer): string { return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join(''); }

/** 64-bit average hash from 64 grey values (8x8): bit is 1 where the pixel is above the mean. Returned as 16 hex digits. */
export function averageHash(grey: ArrayLike<number>): string {
  let sum = 0; for (let i = 0; i < 64; i++) sum += grey[i];
  const mean = sum / 64; let hex = '';
  for (let i = 0; i < 64; i += 4) { let n = 0; for (let j = 0; j < 4; j++) n = n * 2 + (grey[i + j] > mean ? 1 : 0); hex += n.toString(16); }
  return hex;
}
export function hamming(a: string, b: string): number {
  let d = 0; for (let i = 0; i < Math.min(a.length, b.length); i++) { let x = parseInt(a[i], 16) ^ parseInt(b[i], 16); while (x) { d += x & 1; x >>= 1; } }
  return d;
}
/** Group photos whose hashes are within `max` bits of the group's first photo. */
export function similarGroups(items: { path: string; hash: string }[], max: number): string[][] {
  const used = new Set<number>(); const out: string[][] = [];
  for (let i = 0; i < items.length; i++) {
    if (used.has(i)) continue; const g = [items[i].path];
    for (let j = i + 1; j < items.length; j++) if (!used.has(j) && hamming(items[i].hash, items[j].hash) <= max) { g.push(items[j].path); used.add(j); }
    if (g.length > 1) { used.add(i); out.push(g); }
  }
  return out;
}
