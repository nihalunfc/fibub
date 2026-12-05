// IPv4 and IPv6 prefix maths with plain BigInt/number arithmetic.
export class IpError extends Error {}
export const toInt = (a: number[]) => ((a[0] << 24) | (a[1] << 16) | (a[2] << 8) | a[3]) >>> 0;
export const dotted = (n: number) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
export function parseV4(s: string): number {
  const p = s.trim().split('.');
  if (p.length !== 4 || p.some((x) => !/^\d{1,3}$/.test(x) || Number(x) > 255)) throw new IpError(`"${s.trim()}" is not an IPv4 address (four numbers from 0 to 255 separated by dots)`);
  return toInt(p.map(Number));
}
export const maskOf = (p: number) => (p === 0 ? 0 : (0xffffffff << (32 - p)) >>> 0);
export function maskToPrefix(m: number): number {
  let p = 0, i = 31; while (i >= 0 && (m >>> i) & 1) { p++; i--; }
  if (((maskOf(p)) >>> 0) !== m >>> 0) throw new IpError('That is not a valid subnet mask (the 1 bits must come first, then only 0 bits)');
  return p;
}
export type V4 = { ip: number; prefix: number; mask: number; wildcard: number; network: number; broadcast: number; first: number; last: number; hosts: number; total: number };
export function parseCidr(input: string): V4 {
  const s = input.trim();
  if (!s) throw new IpError('Type an IPv4 address with a prefix, like 192.168.1.130/26');
  let ipS = s, prefix: number;
  const slash = s.split(/[\/\s]+/);
  if (slash.length === 2) {
    ipS = slash[0];
    if (/^\d{1,2}$/.test(slash[1])) { prefix = Number(slash[1]); if (prefix > 32) throw new IpError('The prefix after "/" must be between 0 and 32'); }
    else prefix = maskToPrefix(parseV4(slash[1]));
  } else if (slash.length === 1) { prefix = 32; }
  else throw new IpError('Use the form address/prefix, like 10.0.0.0/8');
  const ip = parseV4(ipS), mask = maskOf(prefix), wildcard = (~mask) >>> 0;
  const network = (ip & mask) >>> 0, broadcast = (network | wildcard) >>> 0;
  const total = 2 ** (32 - prefix);
  let first = network, last = broadcast, hosts = Math.max(total - 2, 0);
  if (prefix === 32) { hosts = 1; } else if (prefix === 31) { hosts = 2; } else { first = network + 1; last = broadcast - 1; }
  return { ip, prefix, mask, wildcard, network, broadcast, first, last, hosts, total };
}
export function bin(n: number) { return [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].map((b) => b.toString(2).padStart(8, '0')).join('.'); }
export function kind(ip: number): string {
  const a = ip >>> 24, b = (ip >>> 16) & 255;
  if (a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)) return 'Private (RFC 1918): used inside homes and offices, not routed on the public internet';
  if (a === 127) return 'Loopback: this computer itself';
  if (a === 169 && b === 254) return 'Link-local: self-assigned when no DHCP answers';
  if (a === 100 && b >= 64 && b <= 127) return 'Shared address space for carrier-grade NAT (100.64.0.0/10)';
  if (a >= 224 && a <= 239) return 'Multicast';
  if (a >= 240) return 'Reserved';
  if (a === 0) return 'This network ("0.0.0.0/8")';
  return 'Public: can be routed on the internet';
}
export function split(net: V4, newPrefix: number, limit = 256) {
  if (newPrefix < net.prefix || newPrefix > 32) throw new IpError(`The new prefix must be between ${net.prefix} and 32`);
  const count = 2 ** (newPrefix - net.prefix), size = 2 ** (32 - newPrefix), rows: V4[] = [];
  for (let i = 0; i < Math.min(count, limit); i++) {
    const n = (net.network + i * size) >>> 0;
    rows.push(parseCidr(`${dotted(n)}/${newPrefix}`));
  }
  return { count, size, rows };
}
// ---------- IPv6 ----------
export function parseV6(s: string): bigint {
  let t = s.trim().toLowerCase(); if (!t) throw new IpError('Type an IPv6 address with a prefix, like 2001:db8::/32');
  if (t.includes('%')) t = t.split('%')[0];
  let tail: number[] = [];
  if (t.includes('.')) { const i = t.lastIndexOf(':'); const v = parseV4(t.slice(i + 1)); tail = [v >>> 16, v & 0xffff]; t = t.slice(0, i + 1) + '0:0'; }
  const dbl = t.split('::'); if (dbl.length > 2) throw new IpError('An IPv6 address can use "::" only once');
  const grp = (x: string) => (x ? x.split(':') : []);
  const a = grp(dbl[0]), b = dbl.length === 2 ? grp(dbl[1]) : [];
  if (dbl.length === 1 && a.length !== 8) throw new IpError('An IPv6 address needs 8 groups of hex digits (or use "::" for a run of zeros)');
  if (dbl.length === 2 && a.length + b.length > 7) throw new IpError('Too many groups for an IPv6 address');
  const all = dbl.length === 2 ? [...a, ...Array(8 - a.length - b.length).fill('0'), ...b] : a;
  let v = 0n;
  all.forEach((g, i) => { if (!/^[0-9a-f]{1,4}$/.test(g)) throw new IpError(`"${g}" is not a valid IPv6 group (1 to 4 hex digits)`); let n = BigInt('0x' + g); if (tail.length && i >= 6) n = BigInt(tail[i - 6]); v = (v << 16n) | n; });
  return v;
}
export const full6 = (v: bigint) => Array.from({ length: 8 }, (_, i) => ((v >> BigInt(112 - 16 * i)) & 0xffffn).toString(16).padStart(4, '0')).join(':');
export function short6(v: bigint): string {
  const g = Array.from({ length: 8 }, (_, i) => Number((v >> BigInt(112 - 16 * i)) & 0xffffn).toString(16));
  let best = -1, len = 0;
  for (let i = 0; i < 8;) { if (g[i] === '0') { let j = i; while (j < 8 && g[j] === '0') j++; if (j - i > len && j - i > 1) { best = i; len = j - i; } i = j; } else i++; }
  if (best < 0) return g.join(':');
  return g.slice(0, best).join(':') + '::' + g.slice(best + len).join(':');
}
export function parseV6Cidr(input: string) {
  const [a, p] = input.trim().split('/');
  if (p === undefined || !/^\d{1,3}$/.test(p) || Number(p) > 128) throw new IpError('Use the form address/prefix with a prefix from 0 to 128, like 2001:db8::/32');
  const prefix = Number(p), ip = parseV6(a);
  const host = (1n << BigInt(128 - prefix)) - 1n, all = (1n << 128n) - 1n;
  const first = ip & (all ^ host), last = first | host;
  return { ip, prefix, first, last, addresses: host + 1n, subnets64: prefix <= 64 ? 1n << BigInt(64 - prefix) : 0n };
}
export function v6kind(v: bigint): string {
  const top = Number(v >> 112n);
  if (v === 0n) return 'Unspecified address (::)';
  if (v === 1n) return 'Loopback (::1)';
  if ((v >> 96n) === 0xffffn << 0n && false) return '';
  if ((top & 0xffc0) === 0xfe80) return 'Link-local (fe80::/10): only valid on one network link';
  if ((top & 0xfe00) === 0xfc00) return 'Unique local (fc00::/7): private, like 10.x.x.x in IPv4';
  if ((top & 0xff00) === 0xff00) return 'Multicast (ff00::/8)';
  if (top === 0x2001 && ((v >> 96n) & 0xffffn) === 0x0db8n) return 'Documentation range (2001:db8::/32): used in examples, never on the real internet';
  if ((top & 0xe000) === 0x2000) return 'Global unicast (2000::/3): a public internet address';
  return 'Other or reserved range';
}
