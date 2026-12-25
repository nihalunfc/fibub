// Helpers shared by the photo batch tools (HEIC to JPG, bulk photo resizer). No DOM except toBlob helpers.
export const baseName = (n: string) => n.replace(/\.[^.]+$/, '') || 'photo';
export const extFor = (mime: string) => (mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg');

/** Make names unique inside one ZIP: photo.jpg, photo-2.jpg ... */
export function uniqueNames(names: string[]): string[] {
  const seen = new Map<string, number>();
  return names.map((n) => {
    const k = n.toLowerCase(); const c = (seen.get(k) || 0) + 1; seen.set(k, c);
    if (c === 1) return n;
    const dot = n.lastIndexOf('.');
    return dot > 0 ? `${n.slice(0, dot)}-${c}${n.slice(dot)}` : `${n}-${c}`;
  });
}

/** Rename pattern with {n} (number, padded to the batch size), {name} (original name, no extension) and {date} (today, YYYY-MM-DD). */
export function applyPattern(pattern: string, name: string, index: number, total: number, date = new Date()): string {
  const pad = String(Math.max(1, total)).length;
  const d = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const out = (pattern || '{name}').replace(/\{n\}/g, String(index + 1).padStart(pad, '0')).replace(/\{name\}/g, name).replace(/\{date\}/g, d);
  return out.replace(/[\\/:*?"<>|\u0000-\u001f]/g, '-').trim() || 'photo';
}

export async function zipBlobs(files: { name: string; blob: Blob }[]): Promise<Blob> {
  const { zipSync } = await import('fflate');
  const entries: Record<string, Uint8Array> = {};
  for (const f of files) entries[f.name] = new Uint8Array(await f.blob.arrayBuffer());
  return new Blob([zipSync(entries, { level: 0 })], { type: 'application/zip' });
}

export const canvasBlob = (c: HTMLCanvasElement, mime: string, q: number) => new Promise<Blob | null>((r) => c.toBlob(r, mime, q));
export const fmtSize = (n: number) => (n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(0)} KB` : `${(n / 1048576).toFixed(1)} MB`);

/** True when the first bytes say HEIC/HEIF (an "ftyp" box with a HEIF brand). */
export function looksHeic(head: Uint8Array): boolean {
  if (head.length < 12) return false;
  const s = String.fromCharCode(...head.slice(4, 12));
  if (!s.startsWith('ftyp')) return false;
  const brands = String.fromCharCode(...head.slice(8, Math.min(head.length, 32)));
  return /(heic|heix|hevc|hevx|heim|heis|mif1|msf1)/.test(brands);
}
