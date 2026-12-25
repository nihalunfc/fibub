// Download and upload time maths. Plain TypeScript, no DOM.
export const SPEED_UNITS: Record<string, number> = {
  kbps: 1e3, Mbps: 1e6, Gbps: 1e9, 'KB/s': 8e3, 'MB/s': 8e6, 'GB/s': 8e9,
};
export const SIZE_UNITS: Record<string, number> = {
  B: 1, KB: 1e3, MB: 1e6, GB: 1e9, TB: 1e12, KiB: 1024, MiB: 1024 ** 2, GiB: 1024 ** 3, TiB: 1024 ** 4,
};
export const toBitsPerSecond = (v: number, unit: string): number => v * (SPEED_UNITS[unit] ?? NaN);
export const toBytes = (v: number, unit: string): number => v * (SIZE_UNITS[unit] ?? NaN);

/** Seconds to move `bytes` over a link of `bps` when `overheadPct` percent of the speed is lost. */
export function transferSeconds(bytes: number, bps: number, overheadPct = 10): number {
  const eff = bps * (1 - overheadPct / 100);
  if (!(bytes >= 0) || !(eff > 0)) return NaN;
  return (bytes * 8) / eff;
}
/** Link speed (bits per second) needed to move `bytes` in `seconds`, allowing for overhead. */
export function speedNeededBps(bytes: number, seconds: number, overheadPct = 10): number {
  const keep = 1 - overheadPct / 100;
  if (!(bytes >= 0) || !(seconds > 0) || !(keep > 0)) return NaN;
  return (bytes * 8) / seconds / keep;
}
export function formatDuration(s: number): string {
  if (!Number.isFinite(s)) return 'n/a';
  if (s < 1) return s < 0.001 ? 'under 1 ms' : Math.round(s * 1000) + ' ms';
  let t = Math.round(s);
  const d = Math.floor(t / 86400); t -= d * 86400;
  const h = Math.floor(t / 3600); t -= h * 3600;
  const m = Math.floor(t / 60); t -= m * 60;
  const parts: string[] = [];
  if (d) parts.push(d + (d === 1 ? ' day' : ' days'));
  if (h) parts.push(h + (h === 1 ? ' hour' : ' hours'));
  if (m && !d) parts.push(m + (m === 1 ? ' minute' : ' minutes'));
  if (t && !d && !h) parts.push(t + (t === 1 ? ' second' : ' seconds'));
  return parts.join(' ') || '0 seconds';
}
export function formatSpeed(bps: number): string {
  if (!Number.isFinite(bps)) return 'n/a';
  const f = (x: number) => { const t = x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x.toFixed(2); return t.includes('.') ? t.replace(/\.?0+$/, '') : t; };
  if (bps >= 1e9) return f(bps / 1e9) + ' Gbps';
  if (bps >= 1e6) return f(bps / 1e6) + ' Mbps';
  return f(bps / 1e3) + ' kbps';
}
