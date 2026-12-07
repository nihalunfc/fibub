// Pure logic for email records and security headers: SPF, DMARC, Content-Security-Policy, SRI. No DOM, no lookups.
export type Spf = { includes: string[]; ip4: string[]; ip6: string[]; a: boolean; mx: boolean; all: '~all' | '-all' | '?all' | '+all' };

const list = (s: string): string[] => s.split(/[\s,;]+/).map((x) => x.trim()).filter(Boolean);
export const splitList = list;

export const validIp4 = (s: string): boolean => {
  const [ip, cidr] = s.split('/');
  const p = ip.split('.');
  if (p.length !== 4 || !p.every((x) => /^\d{1,3}$/.test(x) && +x <= 255)) return false;
  return cidr === undefined || (/^\d{1,2}$/.test(cidr) && +cidr <= 32);
};
export const validIp6 = (s: string): boolean => {
  const [ip, cidr] = s.split('/');
  if (cidr !== undefined && !(/^\d{1,3}$/.test(cidr) && +cidr <= 128)) return false;
  if (!/^[0-9a-f:]+$/i.test(ip) || !ip.includes(':') || ip.split('::').length > 2) return false;
  const nonEmpty = ip.split(':').filter(Boolean);
  if (nonEmpty.some((g) => g.length > 4)) return false;
  return ip.includes('::') ? nonEmpty.length <= 7 : ip.split(':').length === 8 && nonEmpty.length === 8;
};
export const validDomain = (s: string): boolean => /^(?=.{1,253}$)([a-z0-9_]([a-z0-9_-]{0,61}[a-z0-9_])?\.)+[a-z]{2,63}$/i.test(s);

export function buildSpf(s: Spf): { record: string; lookups: number; warnings: string[] } {
  const parts = ['v=spf1'];
  const warnings: string[] = [];
  if (s.mx) parts.push('mx');
  if (s.a) parts.push('a');
  for (const x of s.ip4) { if (validIp4(x)) parts.push('ip4:' + x); else warnings.push(`"${x}" is not a valid IPv4 address.`); }
  for (const x of s.ip6) { if (validIp6(x)) parts.push('ip6:' + x); else warnings.push(`"${x}" is not a valid IPv6 address.`); }
  for (const x of s.includes) { const d = x.replace(/^include:/i, ''); if (validDomain(d)) parts.push('include:' + d.toLowerCase()); else warnings.push(`"${x}" is not a valid domain for include.`); }
  parts.push(s.all);
  const record = parts.join(' ');
  const lookups = countSpfLookups(record);
  if (lookups > 10) warnings.push(`This record needs ${lookups} DNS lookups. The limit is 10, and over it receivers may reject your mail (permerror). Remove includes or use fixed IP ranges.`);
  else if (lookups >= 8) warnings.push(`${lookups} of 10 lookups used. Each include can add more lookups inside it that this page cannot see.`);
  if (s.includes.length && lookups > 0) warnings.push('Included services have their own lookups, which are not counted here. Check the full chain with your provider.');
  if (s.all === '+all') warnings.push('+all lets anyone send as your domain. Do not use it.');
  if (s.all === '?all') warnings.push('?all says nothing about unlisted senders, so it gives little protection.');
  if (record.length > 255) warnings.push('This record is over 255 characters. DNS text values must be split into quoted chunks of up to 255 characters; most DNS panels do this for you.');
  return { record, lookups, warnings };
}

// Counts mechanisms that cost a DNS lookup (include, a, mx, ptr, exists, redirect). Does not follow includes.
export function countSpfLookups(record: string): number {
  return record.split(/\s+/).filter((t) => /^[+\-~?]?(include:|a(:|\/|$)|mx(:|\/|$)|ptr(:|$)|exists:)/i.test(t) || /^redirect=/i.test(t)).length;
}

export type Dmarc = { p: 'none' | 'quarantine' | 'reject'; sp: '' | 'none' | 'quarantine' | 'reject'; pct: number; rua: string[]; ruf: string[]; adkim: 'r' | 's'; aspf: 'r' | 's'; fo: '' | '0' | '1' | 'd' | 's' };
const mailto = (x: string) => (/^mailto:/i.test(x) ? x : 'mailto:' + x);
const validEmail = (x: string) => /^[^\s@;,]+@[^\s@;,]+\.[^\s@;,]{2,}$/.test(x.replace(/^mailto:/i, ''));

export function buildDmarc(d: Dmarc): { record: string; warnings: string[] } {
  const w: string[] = [];
  const parts = ['v=DMARC1', 'p=' + d.p];
  if (d.sp) parts.push('sp=' + d.sp);
  const pct = Math.max(0, Math.min(100, Math.round(d.pct)));
  if (pct !== 100) parts.push('pct=' + pct);
  const ok = (arr: string[], name: string) => arr.filter((x) => { if (validEmail(x)) return true; w.push(`"${x}" is not a valid email address for ${name}.`); return false; }).map(mailto);
  const rua = ok(d.rua, 'rua'), ruf = ok(d.ruf, 'ruf');
  if (rua.length) parts.push('rua=' + rua.join(','));
  if (ruf.length) parts.push('ruf=' + ruf.join(','));
  if (d.adkim === 's') parts.push('adkim=s');
  if (d.aspf === 's') parts.push('aspf=s');
  if (ruf.length && d.fo) parts.push('fo=' + d.fo);
  if (d.p === 'none') w.push('p=none only watches. It is a good first step; move to quarantine and then reject once reports look clean.');
  if (!rua.length) w.push('Without rua you get no reports, so you cannot see who sends as your domain.');
  if (pct < 100 && d.p !== 'none') w.push(`Only ${pct}% of failing mail gets the policy; the rest is treated one step softer.`);
  if (ruf.length) w.push('Many providers do not send ruf (failure) reports. They can contain parts of messages, so use a mailbox you trust.');
  return { record: parts.join('; '), warnings: w };
}

export type CspRow = { directive: string; values: string[] };
export const CSP_DIRECTIVES = ['default-src', 'script-src', 'style-src', 'img-src', 'font-src', 'connect-src', 'media-src', 'object-src', 'frame-src', 'worker-src', 'base-uri', 'form-action', 'frame-ancestors'] as const;
const KEYWORDS = new Set(['self', 'none', 'unsafe-inline', 'unsafe-eval', 'strict-dynamic', 'wasm-unsafe-eval', 'unsafe-hashes', 'report-sample']);

export const cspToken = (t: string): string => (KEYWORDS.has(t) ? `'${t}'` : t);

export function buildCsp(rows: CspRow[], upgrade = false): { header: string; meta: string; warnings: string[] } {
  const parts: string[] = [];
  const w: string[] = [];
  for (const r of rows) {
    const vals = r.values.map((v) => cspToken(v.replace(/^'|'$/g, ''))).filter(Boolean);
    if (!vals.length) continue;
    if (vals.includes("'none'") && vals.length > 1) w.push(`${r.directive}: 'none' cannot be mixed with other values.`);
    if (vals.includes("'unsafe-inline'") && r.directive === 'script-src') w.push("script-src 'unsafe-inline' allows any inline script, which removes most of the protection.");
    if (vals.includes("'unsafe-eval'")) w.push(`${r.directive}: 'unsafe-eval' allows eval(), which attackers can abuse.`);
    if (vals.includes('*') && r.directive === 'script-src') w.push('script-src * allows scripts from anywhere.');
    if (r.directive === 'frame-ancestors' && !vals.length) continue;
    parts.push(`${r.directive} ${vals.join(' ')}`);
  }
  if (upgrade) parts.push('upgrade-insecure-requests');
  if (!parts.some((p) => p.startsWith('default-src'))) w.push('No default-src. Anything you do not list has no limit.');
  const header = parts.join('; ');
  return { header, meta: header.split('; ').filter((p) => !p.startsWith('frame-ancestors')).join('; '), warnings: w };
}

export async function sriHash(text: string, algo: 'SHA-256' | 'SHA-384' | 'SHA-512' = 'SHA-384'): Promise<string> {
  const buf = await crypto.subtle.digest(algo, new TextEncoder().encode(text));
  let bin = '';
  for (const b of new Uint8Array(buf)) bin += String.fromCharCode(b);
  return 'sha' + algo.slice(4) + '-' + btoa(bin);
}
