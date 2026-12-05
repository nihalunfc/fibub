// Number base, two's complement and data size maths for the base converter. BigInt, no rounding.
const DIG = '0123456789abcdefghijklmnopqrstuvwxyz';
export type Parsed = { ok: true; value: bigint } | { ok: false; msg: string };
export function parseBase(text: string, base: number): Parsed {
  let s = text.trim().replace(/[\s_,']/g, '').toLowerCase();
  if (!s) return { ok: false, msg: 'empty' };
  let neg = false; if (s[0] === '-') { neg = true; s = s.slice(1); } else if (s[0] === '+') s = s.slice(1);
  if (base === 16 && s.startsWith('0x')) s = s.slice(2); else if (base === 2 && s.startsWith('0b')) s = s.slice(2); else if (base === 8 && s.startsWith('0o')) s = s.slice(2);
  if (!s) return { ok: false, msg: 'empty' };
  let v = 0n; const b = BigInt(base);
  for (let i = 0; i < s.length; i++) {
    const d = DIG.indexOf(s[i]);
    if (d < 0 || d >= base) return { ok: false, msg: `"${s[i]}" is not a base ${base} digit (allowed: ${DIG.slice(0, base).toUpperCase()})` };
    v = v * b + BigInt(d);
  }
  return { ok: true, value: neg ? -v : v };
}
export function toBase(v: bigint, base: number): string {
  if (v === 0n) return '0';
  const neg = v < 0n; if (neg) v = -v; const b = BigInt(base); let s = '';
  while (v > 0n) { s = DIG[Number(v % b)] + s; v /= b; }
  return (neg ? '-' : '') + s.toUpperCase();
}
export const group = (s: string, n: number) => { const neg = s.startsWith('-'); const t = neg ? s.slice(1) : s; const pad = t.length % n ? n - (t.length % n) : 0; const p = '0'.repeat(pad) + t; return (neg ? '-' : '') + (p.match(new RegExp(`.{${n}}`, 'g')) || [t]).join(' '); };
export type TwosRow = { bits: number; min: bigint; max: bigint; umax: bigint; fitsSigned: boolean; fitsUnsigned: boolean; pattern: string; signedRead: bigint; unsignedRead: bigint };
export function twos(v: bigint, bits: number): TwosRow {
  const B = BigInt(bits), mod = 1n << B, min = -(1n << (B - 1n)), max = (1n << (B - 1n)) - 1n, umax = mod - 1n;
  const fitsSigned = v >= min && v <= max, fitsUnsigned = v >= 0n && v <= umax;
  const inRange = fitsSigned || fitsUnsigned;
  const u = ((v % mod) + mod) % mod;
  const signedRead = u > max ? u - mod : u;
  return { bits, min, max, umax, fitsSigned, fitsUnsigned, pattern: inRange ? u.toString(2).padStart(bits, '0') : '', signedRead, unsignedRead: u };
}
// ---- data sizes (value in bits, as BigInt-free float is fine up to 1e21; use number)
export const SIZE_UNITS: { id: string; name: string; bits: number }[] = [
  { id: 'bit', name: 'bits (b)', bits: 1 }, { id: 'B', name: 'bytes (B)', bits: 8 },
  { id: 'kb', name: 'kilobits (kb)', bits: 1e3 }, { id: 'Mb', name: 'megabits (Mb)', bits: 1e6 }, { id: 'Gb', name: 'gigabits (Gb)', bits: 1e9 },
  { id: 'KB', name: 'kilobytes (KB, 1,000 bytes)', bits: 8e3 }, { id: 'MB', name: 'megabytes (MB)', bits: 8e6 }, { id: 'GB', name: 'gigabytes (GB)', bits: 8e9 }, { id: 'TB', name: 'terabytes (TB)', bits: 8e12 },
  { id: 'KiB', name: 'kibibytes (KiB, 1,024 bytes)', bits: 8 * 1024 }, { id: 'MiB', name: 'mebibytes (MiB)', bits: 8 * 1024 ** 2 }, { id: 'GiB', name: 'gibibytes (GiB)', bits: 8 * 1024 ** 3 }, { id: 'TiB', name: 'tebibytes (TiB)', bits: 8 * 1024 ** 4 },
];
export const SPEED_UNITS: { id: string; name: string; bps: number }[] = [
  { id: 'kbps', name: 'kilobits per second (kbps)', bps: 1e3 }, { id: 'Mbps', name: 'megabits per second (Mbps)', bps: 1e6 }, { id: 'Gbps', name: 'gigabits per second (Gbps)', bps: 1e9 },
  { id: 'KB/s', name: 'kilobytes per second (KB/s)', bps: 8e3 }, { id: 'MB/s', name: 'megabytes per second (MB/s)', bps: 8e6 },
];
export function fmtNum(x: number): string {
  if (!isFinite(x)) return '-';
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a >= 1e15 || a < 1e-6) return x.toExponential(4);
  const d = a >= 1000 ? 2 : a >= 1 ? 4 : 6;
  return x.toLocaleString('en-US', { maximumFractionDigits: d });
}
export function fmtDuration(sec: number): string {
  if (!isFinite(sec) || sec < 0) return '-';
  if (sec < 1) return sec < 0.001 ? 'under a millisecond' : `${Math.round(sec * 1000)} ms`;
  if (sec < 60) return `${sec < 10 ? sec.toFixed(1) : Math.round(sec)} seconds`;
  const t = Math.round(sec); const d = Math.floor(t / 86400), h = Math.floor((t % 86400) / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
  const parts = [d && `${d} day${d > 1 ? 's' : ''}`, h && `${h} hour${h > 1 ? 's' : ''}`, m && `${m} minute${m > 1 ? 's' : ''}`, !d && !h && s && `${s} second${s > 1 ? 's' : ''}`].filter(Boolean);
  return parts.join(' ');
}
