// #T1457 Email header viewer: pure parsing. Nothing is looked up online; this only reads the text it is given.
export interface Header { name: string; value: string }
export interface Hop { index: number; from: string; by: string; withProto: string; date: number | null; dateText: string; gapSec: number | null; raw: string }
export interface AuthItem { method: string; result: string; meaning: string; good: boolean | null }
export interface Flag { level: 'warn' | 'info'; text: string }
export interface Report {
  headers: Header[]; subject: string; from: string; to: string; cc: string; date: string; messageId: string; returnPath: string; replyTo: string;
  hops: Hop[]; totalDelaySec: number | null; auth: AuthItem[]; flags: Flag[];
}

/** Split raw headers into name/value pairs, joining folded (indented) lines. Stops at the first blank line. */
export function unfold(raw: string): Header[] {
  const lines = raw.replace(/\r\n?/g, '\n').split('\n');
  const out: Header[] = [];
  for (const line of lines) {
    if (line.trim() === '' ) { if (out.length) break; else continue; }
    if (/^[ \t]/.test(line) && out.length) { out[out.length - 1].value += ' ' + line.trim(); continue; }
    const m = line.match(/^([!-9;-~]+):[ \t]*(.*)$/);
    if (m) out.push({ name: m[1], value: m[2].trim() });
  }
  return out;
}

const bytesToText = (bytes: number[], charset: string): string => {
  try { return new TextDecoder(charset.toLowerCase()).decode(new Uint8Array(bytes)); }
  catch { return new TextDecoder('utf-8').decode(new Uint8Array(bytes)); }
};

/** Decode RFC 2047 encoded words such as =?UTF-8?B?...?= and =?utf-8?Q?...?=. */
export function decodeWords(s: string): string {
  const joined = s.replace(/(=\?[^?\s]+\?[bBqQ]\?[^?\s]*\?=)\s+(?==\?[^?\s]+\?[bBqQ]\?)/g, '$1');
  return joined.replace(/=\?([^?\s*]+)(?:\*[^?\s]*)?\?([bBqQ])\?([^?\s]*)\?=/g, (_m, cs: string, enc: string, text: string) => {
    let bytes: number[] = [];
    if (enc.toLowerCase() === 'b') {
      try { bytes = [...atob(text)].map((c) => c.charCodeAt(0)); } catch { return _m; }
    } else {
      const t = text.replace(/_/g, ' ');
      for (let i = 0; i < t.length; i++) {
        if (t[i] === '=' && /^[0-9a-fA-F]{2}$/.test(t.slice(i + 1, i + 3))) { bytes.push(parseInt(t.slice(i + 1, i + 3), 16)); i += 2; }
        else bytes.push(t.charCodeAt(i));
      }
    }
    return bytesToText(bytes, cs);
  });
}

export interface Addr { name: string; address: string }
/** The first address in a header value: "Name <a@b.c>", "a@b.c" or '"Name" <a@b.c>'. */
export function parseAddress(v: string): Addr {
  const s = decodeWords(v).trim();
  const m = s.match(/^(.*?)<([^<>]*)>/);
  if (m) return { name: m[1].trim().replace(/^"|"$/g, '').trim(), address: m[2].trim().toLowerCase() };
  const e = s.match(/[^\s<>(),;"]+@[^\s<>(),;"]+/);
  return { name: '', address: e ? e[0].toLowerCase() : '' };
}
export const domainOf = (addr: string): string => (addr.split('@')[1] || '').replace(/[>\s]/g, '').toLowerCase();
/** The registrable-ish part: last two labels (last three for common two-part endings like co.uk). */
export function baseDomain(d: string): string {
  const p = d.split('.').filter(Boolean);
  if (p.length <= 2) return p.join('.');
  const two = ['co', 'com', 'org', 'net', 'gov', 'ac'];
  return p.slice(two.includes(p[p.length - 2]) && p[p.length - 1].length === 2 ? -3 : -2).join('.');
}

export function parseDate(s: string): number | null {
  const t = Date.parse(s.replace(/\([^)]*\)/g, '').trim());
  return Number.isFinite(t) ? t : null;
}

const get = (h: Header[], n: string) => h.find((x) => x.name.toLowerCase() === n)?.value ?? '';

/** Received headers, oldest hop first, with seconds since the previous hop. */
export function parseHops(headers: Header[]): Hop[] {
  const rec = headers.filter((h) => h.name.toLowerCase() === 'received').map((h) => h.value).reverse();
  const hops: Hop[] = rec.map((raw, i) => {
    const semi = raw.lastIndexOf(';');
    const dateText = semi >= 0 ? raw.slice(semi + 1).trim() : '';
    const body = semi >= 0 ? raw.slice(0, semi) : raw;
    const from = body.match(/\bfrom\s+(.+?)(?=\s+(?:by|via|with|id|for)\s|$)/i)?.[1] ?? '';
    const by = body.match(/\bby\s+(.+?)(?=\s+(?:with|via|id|for|from)\s|$)/i)?.[1] ?? '';
    const withProto = body.match(/\bwith\s+([A-Za-z0-9-]+)/i)?.[1] ?? '';
    return { index: i + 1, from, by, withProto, date: parseDate(dateText), dateText, gapSec: null, raw };
  });
  for (let i = 1; i < hops.length; i++) {
    const a = hops[i - 1].date, b = hops[i].date;
    if (a !== null && b !== null) hops[i].gapSec = Math.round((b - a) / 1000);
  }
  return hops;
}

export function totalDelay(hops: Hop[]): number | null {
  const d = hops.map((h) => h.date).filter((x): x is number => x !== null);
  return d.length >= 2 ? Math.round((Math.max(...d) - Math.min(...d)) / 1000) : null;
}

export function fmtDuration(sec: number): string {
  const neg = sec < 0, s = Math.abs(sec);
  if (s === 0) return '0 seconds';
  const parts: string[] = [];
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  if (d) parts.push(`${d} day${d > 1 ? 's' : ''}`);
  if (h) parts.push(`${h} hour${h > 1 ? 's' : ''}`);
  if (m) parts.push(`${m} minute${m > 1 ? 's' : ''}`);
  if (x && !d && !h) parts.push(`${x} second${x > 1 ? 's' : ''}`);
  return (neg ? '-' : '') + parts.join(' ');
}

const MEANING: Record<string, Record<string, [string, boolean | null]>> = {
  spf: {
    pass: ['The sending server is allowed to send for this domain.', true],
    fail: ['The sending server is NOT allowed to send for this domain.', false],
    softfail: ['The server is probably not allowed (the domain asks receivers to be suspicious).', false],
    neutral: ['The domain makes no claim either way.', null],
    none: ['The domain publishes no SPF rule.', null],
    temperror: ['A temporary error stopped the check.', null],
    permerror: ['The domain\'s SPF rule is broken.', false],
  },
  dkim: {
    pass: ['The message carries a valid signature from the signing domain and was not changed on the way.', true],
    fail: ['The signature did not match: the message may have been changed or forged.', false],
    none: ['The message is not signed.', null],
    neutral: ['The signature could not be confirmed.', null],
    temperror: ['A temporary error stopped the check.', null],
    permerror: ['The signature or its key is broken.', false],
  },
  dmarc: {
    pass: ['The From domain passed its own rules (SPF or DKIM lined up with it).', true],
    fail: ['The From domain failed its own rules: the sender may not be who it says.', false],
    none: ['The From domain has no DMARC policy.', null],
    bestguesspass: ['No policy was found, but the check would have passed.', null],
    temperror: ['A temporary error stopped the check.', null],
    permerror: ['The DMARC record is broken.', false],
  },
  arc: {
    pass: ['The chain of forwarding checks is intact.', true],
    fail: ['The forwarding chain check failed.', false],
    none: ['No forwarding chain.', null],
  },
};

/** SPF, DKIM, DMARC and ARC results from Authentication-Results (and Received-SPF) headers. */
export function parseAuth(headers: Header[]): AuthItem[] {
  const out: AuthItem[] = [];
  const seen = new Set<string>();
  for (const h of headers.filter((x) => x.name.toLowerCase() === 'authentication-results' || x.name.toLowerCase() === 'arc-authentication-results')) {
    const re = /\b(spf|dkim|dmarc|arc)=([a-z]+)/gi;
    let m: RegExpExecArray | null;
    while ((m = re.exec(h.value))) {
      const method = m[1].toLowerCase(), result = m[2].toLowerCase(), key = method + '=' + result;
      if (seen.has(key)) continue; seen.add(key);
      const info = MEANING[method]?.[result];
      out.push({ method: method.toUpperCase(), result, meaning: info ? info[0] : 'Result reported by the receiving server.', good: info ? info[1] : null });
    }
  }
  if (!out.some((a) => a.method === 'SPF')) {
    const rs = get(headers, 'received-spf').match(/^\s*([a-z]+)/i)?.[1]?.toLowerCase();
    if (rs) { const info = MEANING.spf[rs]; out.push({ method: 'SPF', result: rs, meaning: info ? info[0] : 'Result reported by the receiving server.', good: info ? info[1] : null }); }
  }
  return out;
}

/** Everything the page shows, from the pasted text. */
export function analyse(raw: string): Report {
  const headers = unfold(raw);
  const dec = (n: string) => decodeWords(get(headers, n));
  const hops = parseHops(headers);
  const auth = parseAuth(headers);
  const from = dec('from'), replyTo = dec('reply-to'), returnPath = get(headers, 'return-path');
  const flags: Flag[] = [];
  const f = parseAddress(from), r = parseAddress(replyTo), rp = parseAddress(returnPath);
  const fd = baseDomain(domainOf(f.address));
  if (r.address && fd && baseDomain(domainOf(r.address)) !== fd) flags.push({ level: 'warn', text: `Replies would go to ${r.address}, which is on a different domain from the sender (${f.address}). Scammers do this to catch your reply.` });
  const inName = f.name.match(/[^\s<>(),;"]+@[^\s<>(),;"]+/);
  if (inName && f.address && inName[0].toLowerCase() !== f.address) flags.push({ level: 'warn', text: `The display name shows an address (${inName[0]}) that is not the real sender address (${f.address}).` });
  for (const a of auth) if (a.good === false) flags.push({ level: 'warn', text: `${a.method} ${a.result}: ${a.meaning}` });
  if (!auth.length) flags.push({ level: 'info', text: 'No Authentication-Results header was found, so SPF, DKIM and DMARC could not be read. Copy the full original message source to include it.' });
  if (rp.address && fd && baseDomain(domainOf(rp.address)) !== fd) flags.push({ level: 'info', text: `The bounce address (Return-Path ${rp.address}) is on a different domain from the sender. Mailing services do this legitimately, but check it fits.` });
  if (!headers.length) flags.length = 0;
  return {
    headers, subject: dec('subject'), from, to: dec('to'), cc: dec('cc'), date: get(headers, 'date'), messageId: get(headers, 'message-id'), returnPath, replyTo,
    hops, totalDelaySec: totalDelay(hops), auth, flags,
  };
}
