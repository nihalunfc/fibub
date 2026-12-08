// Pure helpers for the ZIP maker: safe paths, unique names, size text, compression level.
export function cleanZipPath(p: string): string {
  const parts = p.replace(/\\/g, '/').split('/').filter((s) => s !== '' && s !== '.' && s !== '..');
  return parts.join('/');
}
export function uniquePaths(paths: string[]): string[] {
  const seen = new Set<string>(); const out: string[] = [];
  for (const raw of paths) {
    let p = cleanZipPath(raw) || 'file';
    if (seen.has(p.toLowerCase())) {
      const slash = p.lastIndexOf('/'); const dir = slash >= 0 ? p.slice(0, slash + 1) : ''; const name = p.slice(slash + 1);
      const dot = name.lastIndexOf('.'); const base = dot > 0 ? name.slice(0, dot) : name; const ext = dot > 0 ? name.slice(dot) : '';
      let n = 2; while (seen.has((dir + base + ' (' + n + ')' + ext).toLowerCase())) n++;
      p = dir + base + ' (' + n + ')' + ext;
    }
    seen.add(p.toLowerCase()); out.push(p);
  }
  return out;
}
export function formatSize(n: number): string {
  if (n < 1024) return n + ' B';
  const u = ['KB', 'MB', 'GB', 'TB']; let v = n / 1024, i = 0;
  while (v >= 1024 && i < u.length - 1) { v /= 1024; i++; }
  return (v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2)) + ' ' + u[i];
}
export function levelFor(name: string): number {
  return name === 'store' ? 0 : name === 'fast' ? 1 : name === 'best' ? 9 : 6;
}
/** Percent saved by compressing (0 when it grew). */
export function savedPercent(original: number, zipped: number): number {
  if (original <= 0) return 0;
  return Math.max(0, Math.round((1 - zipped / original) * 1000) / 10);
}
