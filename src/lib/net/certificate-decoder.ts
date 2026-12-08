// Certificate decoder: reads PEM X.509 certificates and PKCS#10 requests (CSRs) with a small DER reader. No DOM, nothing is sent anywhere.
export interface Tlv { cls: number; tag: number; cons: boolean; start: number; hdr: number; len: number; end: number }
export function tlv(b: Uint8Array, off: number): Tlv {
  if (off + 2 > b.length) throw new Error('The data ends too early. Is the certificate cut off?');
  const t = b[off]; let p = off + 1, len = b[p++];
  if (len & 0x80) {
    const n = len & 0x7f;
    if (n === 0 || n > 4 || p + n > b.length) throw new Error('This is not valid certificate data (bad length).');
    len = 0; for (let i = 0; i < n; i++) len = len * 256 + b[p++];
  }
  if ((t & 0x1f) === 0x1f) throw new Error('Unsupported long tag in the data.');
  if (p + len > b.length) throw new Error('The data ends too early. Is the certificate cut off?');
  return { cls: t >> 6, tag: t & 0x1f, cons: !!(t & 0x20), start: off, hdr: p - off, len, end: p + len };
}
export const kids = (b: Uint8Array, n: Tlv): Tlv[] => { const o: Tlv[] = []; let p = n.start + n.hdr; while (p < n.end) { const k = tlv(b, p); o.push(k); p = k.end; } return o; };
const body = (b: Uint8Array, n: Tlv) => b.subarray(n.start + n.hdr, n.end);
const hex = (u: Uint8Array, sep = '') => [...u].map((x) => x.toString(16).padStart(2, '0')).join(sep).toUpperCase();
const hexPairs = (u: Uint8Array) => [...u].map((x) => x.toString(16).padStart(2, '0').toUpperCase()).join(':');

export function oidOf(b: Uint8Array, n: Tlv): string {
  const u = body(b, n); if (!u.length) return '';
  const out: number[] = []; let v = 0;
  for (let i = 0; i < u.length; i++) { v = v * 128 + (u[i] & 0x7f); if (!(u[i] & 0x80)) { out.push(v); v = 0; } }
  const first = out[0] < 40 ? 0 : out[0] < 80 ? 1 : 2;
  return [first, out[0] - first * 40, ...out.slice(1)].join('.');
}
export function str(b: Uint8Array, n: Tlv): string {
  const u = body(b, n);
  if (n.tag === 30) { let s = ''; for (let i = 0; i + 1 < u.length; i += 2) s += String.fromCharCode(u[i] * 256 + u[i + 1]); return s; }
  if (n.tag === 12) return new TextDecoder('utf-8').decode(u);
  return new TextDecoder('latin1').decode(u);
}
export function timeOf(b: Uint8Array, n: Tlv): Date {
  const s = str(b, n);
  const m = (n.tag === 23 ? /^(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})?Z$/ : /^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})?(?:\.\d+)?Z$/).exec(s);
  if (!m) throw new Error('A date in the certificate is in a format this tool does not read.');
  const y = n.tag === 23 ? (+m[1] >= 50 ? 1900 : 2000) + +m[1] : +m[1];
  return new Date(Date.UTC(y, +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0)));
}
const NAME_OIDS: Record<string, string> = { '2.5.4.3': 'CN', '2.5.4.6': 'C', '2.5.4.7': 'L', '2.5.4.8': 'ST', '2.5.4.10': 'O', '2.5.4.11': 'OU', '2.5.4.5': 'serialNumber', '2.5.4.9': 'street', '2.5.4.17': 'postalCode', '2.5.4.12': 'title', '2.5.4.42': 'givenName', '2.5.4.4': 'SN', '1.2.840.113549.1.9.1': 'emailAddress', '0.9.2342.19200300.100.1.25': 'DC', '2.5.4.97': 'organizationIdentifier', '1.3.6.1.4.1.311.60.2.1.3': 'jurisdictionC', '2.5.4.15': 'businessCategory' };
export interface NameItem { key: string; value: string }
export function nameOf(b: Uint8Array, n: Tlv): { items: NameItem[]; text: string } {
  const items: NameItem[] = [];
  for (const rdn of kids(b, n)) for (const atv of kids(b, rdn)) { const [o, v] = kids(b, atv); const oid = oidOf(b, o); items.push({ key: NAME_OIDS[oid] || oid, value: str(b, v) }); }
  return { items, text: items.map((i) => `${i.key}=${i.value}`).join(', ') };
}
const SIG_ALGS: Record<string, string> = { '1.2.840.113549.1.1.5': 'sha1WithRSAEncryption', '1.2.840.113549.1.1.11': 'sha256WithRSAEncryption', '1.2.840.113549.1.1.12': 'sha384WithRSAEncryption', '1.2.840.113549.1.1.13': 'sha512WithRSAEncryption', '1.2.840.113549.1.1.4': 'md5WithRSAEncryption', '1.2.840.113549.1.1.10': 'RSASSA-PSS', '1.2.840.10045.4.1': 'ecdsa-with-SHA1', '1.2.840.10045.4.3.2': 'ecdsa-with-SHA256', '1.2.840.10045.4.3.3': 'ecdsa-with-SHA384', '1.2.840.10045.4.3.4': 'ecdsa-with-SHA512', '1.3.101.112': 'Ed25519', '1.3.101.113': 'Ed448' };
const CURVES: Record<string, [string, number]> = { '1.2.840.10045.3.1.7': ['P-256 (prime256v1)', 256], '1.3.132.0.34': ['P-384 (secp384r1)', 384], '1.3.132.0.35': ['P-521 (secp521r1)', 521], '1.3.132.0.10': ['secp256k1', 256] };
const EKUS: Record<string, string> = { '1.3.6.1.5.5.7.3.1': 'Server authentication', '1.3.6.1.5.5.7.3.2': 'Client authentication', '1.3.6.1.5.5.7.3.3': 'Code signing', '1.3.6.1.5.5.7.3.4': 'Email protection', '1.3.6.1.5.5.7.3.8': 'Time stamping', '1.3.6.1.5.5.7.3.9': 'OCSP signing' };
const EXT_NAMES: Record<string, string> = { '2.5.29.14': 'Subject key identifier', '2.5.29.15': 'Key usage', '2.5.29.17': 'Subject alternative names', '2.5.29.19': 'Basic constraints', '2.5.29.31': 'CRL distribution points', '2.5.29.32': 'Certificate policies', '2.5.29.35': 'Authority key identifier', '2.5.29.37': 'Extended key usage', '1.3.6.1.5.5.7.1.1': 'Authority information access', '1.3.6.1.4.1.11129.2.4.2': 'Signed certificate timestamps' };
const KU = ['digitalSignature', 'nonRepudiation', 'keyEncipherment', 'dataEncipherment', 'keyAgreement', 'keyCertSign', 'cRLSign', 'encipherOnly', 'decipherOnly'];

export interface KeyInfo { type: string; size: string; detail: string }
function keyOf(b: Uint8Array, spki: Tlv): KeyInfo {
  const [alg, bits] = kids(b, spki); const [o, param] = kids(b, alg); const oid = oidOf(b, o);
  if (oid === '1.2.840.113549.1.1.1') {
    const bs = body(b, bits).subarray(1); const rsa = tlv(bs, 0); const [m, e] = kids(bs, rsa);
    let mod = bs.subarray(m.start + m.hdr, m.end); while (mod.length > 1 && mod[0] === 0) mod = mod.subarray(1);
    let exp = 0; for (const x of bs.subarray(e.start + e.hdr, e.end)) exp = exp * 256 + x;
    const top = mod[0]; const size = (mod.length - 1) * 8 + (32 - Math.clz32(top));
    return { type: 'RSA', size: `${size} bits`, detail: `Public exponent ${exp}` };
  }
  if (oid === '1.2.840.10045.2.1') { const c = param ? CURVES[oidOf(b, param)] : undefined; return { type: 'Elliptic curve (EC)', size: c ? `${c[1]} bits` : 'unknown size', detail: c ? `Curve ${c[0]}` : 'Unknown curve ' + (param ? oidOf(b, param) : '') }; }
  if (oid === '1.3.101.112') return { type: 'Ed25519', size: '256 bits', detail: 'EdDSA curve 25519' };
  if (oid === '1.3.101.113') return { type: 'Ed448', size: '456 bits', detail: 'EdDSA curve 448' };
  return { type: `Other key (${oid})`, size: 'unknown', detail: '' };
}
export interface Ext { name: string; oid: string; critical: boolean; lines: string[] }
function generalNames(b: Uint8Array, n: Tlv): { type: string; value: string }[] {
  const out: { type: string; value: string }[] = [];
  for (const g of kids(b, n)) {
    const u = body(b, g);
    if (g.cls !== 2) continue;
    if (g.tag === 2) out.push({ type: 'DNS', value: new TextDecoder('latin1').decode(u) });
    else if (g.tag === 1) out.push({ type: 'Email', value: new TextDecoder('latin1').decode(u) });
    else if (g.tag === 6) out.push({ type: 'URI', value: new TextDecoder('latin1').decode(u) });
    else if (g.tag === 7) {
      if (u.length === 4) out.push({ type: 'IP', value: [...u].join('.') });
      else if (u.length === 16) { const w: string[] = []; for (let i = 0; i < 16; i += 2) w.push((u[i] * 256 + u[i + 1]).toString(16)); out.push({ type: 'IP', value: w.join(':').replace(/(^|:)0(:0)+(:|$)/, '::') }); }
      else out.push({ type: 'IP', value: hex(u) });
    } else if (g.tag === 4) { const inner = tlv(u, 0); out.push({ type: 'Directory', value: nameOf(u, inner).text }); }
    else out.push({ type: 'Other', value: hex(u) });
  }
  return out;
}
function extOf(b: Uint8Array, oid: string, critical: boolean, val: Uint8Array): Ext {
  const e: Ext = { name: EXT_NAMES[oid] || oid, oid, critical, lines: [] };
  try {
    const n = tlv(val, 0);
    if (oid === '2.5.29.17') e.lines = generalNames(val, n).map((g) => `${g.type}: ${g.value}`);
    else if (oid === '2.5.29.19') { const k = kids(val, n); let ca = false, path = ''; for (const x of k) { if (x.tag === 1) ca = val[x.start + x.hdr] !== 0; else if (x.tag === 2) path = String(val[x.start + x.hdr]); } e.lines = [ca ? 'This is a CA certificate (it can sign other certificates)' : 'Not a CA (an end certificate)']; if (path) e.lines.push('Path length limit ' + path); }
    else if (oid === '2.5.29.15') { const u = body(val, n); const unused = u[0]; const bits: string[] = []; for (let i = 0; i < KU.length; i++) { const byte = u[1 + (i >> 3)]; if (byte !== undefined && byte & (0x80 >> (i & 7)) && (i >> 3 < u.length - 2 || (i & 7) < 8 - unused)) bits.push(KU[i]); } e.lines = bits; }
    else if (oid === '2.5.29.37') e.lines = kids(val, n).map((k) => { const o = oidOf(val, k); return EKUS[o] || o; });
    else if (oid === '2.5.29.14') e.lines = [hexPairs(body(val, n))];
    else if (oid === '2.5.29.35') { for (const k of kids(val, n)) if (k.cls === 2 && k.tag === 0) e.lines.push(hexPairs(body(val, k))); }
    else if (oid === '1.3.6.1.5.5.7.1.1') { for (const d of kids(val, n)) { const [m, l] = kids(val, d); const mo = oidOf(val, m); const lab = mo === '1.3.6.1.5.5.7.48.1' ? 'OCSP' : mo === '1.3.6.1.5.5.7.48.2' ? 'CA issuer' : mo; e.lines.push(`${lab}: ${new TextDecoder('latin1').decode(body(val, l))}`); } }
    else if (oid === '2.5.29.31') { const find = (x: Tlv) => { if (x.cls === 2 && x.tag === 6) e.lines.push(new TextDecoder('latin1').decode(body(val, x))); else if (x.cons) kids(val, x).forEach(find); }; find(n); }
  } catch { e.lines = ['Could not read the details of this extension.']; }
  return e;
}
function extList(b: Uint8Array, seq: Tlv): Ext[] {
  return kids(b, seq).map((x) => { const k = kids(b, x); const oid = oidOf(b, k[0]); const crit = k.length === 3 && b[k[1].start + k[1].hdr] !== 0; const v = k[k.length - 1]; return extOf(b, oid, crit, body(b, v)); });
}
export interface Decoded {
  kind: 'certificate' | 'request'; version: number; serial: string; subject: NameItem[]; subjectText: string; issuer: NameItem[]; issuerText: string; selfSigned: boolean;
  notBefore: Date | null; notAfter: Date | null; key: KeyInfo; sigAlg: string; extensions: Ext[]; names: { type: string; value: string }[];
  isCa: boolean | null; sha1: string; sha256: string; bytes: number;
}
export async function digest(algo: 'SHA-1' | 'SHA-256', der: Uint8Array): Promise<string> {
  const h = new Uint8Array(await crypto.subtle.digest(algo, der as BufferSource)); return hexPairs(h);
}
export function sigName(b: Uint8Array, alg: Tlv): string { const o = oidOf(b, kids(b, alg)[0]); return SIG_ALGS[o] || o; }

/** Decode one DER certificate or CSR. */
export async function decodeDer(der: Uint8Array): Promise<Decoded> {
  const top = tlv(der, 0); if (top.tag !== 16 || !top.cons) throw new Error('This is not a certificate or request (it must start with an ASN.1 sequence).');
  const [tbs, sigAlg] = kids(der, top); const t = kids(der, tbs); if (!t.length || !sigAlg) throw new Error('This does not look like a certificate or a certificate request.');
  const sha1 = await digest('SHA-1', der), sha256 = await digest('SHA-256', der);
  const base = { sha1, sha256, bytes: der.length, sigAlg: sigName(der, sigAlg) };
  if (t[0].cls === 2 && t[0].tag === 0) { // certificate
    let i = 1; const version = der[t[0].start + t[0].hdr + 2] + 1;
    const serial = hex(body(der, t[i++])).replace(/^(00)+(?=.)/, '');
    i++; const issuer = nameOf(der, t[i++]); const [nb, na] = kids(der, t[i++]); const subject = nameOf(der, t[i++]); const key = keyOf(der, t[i++]);
    let extensions: Ext[] = [];
    for (; i < t.length; i++) if (t[i].cls === 2 && t[i].tag === 3) extensions = extList(der, kids(der, t[i])[0]);
    const san = extensions.find((e) => e.oid === '2.5.29.17');
    const names = (san?.lines || []).map((l) => { const k = l.indexOf(': '); return { type: l.slice(0, k), value: l.slice(k + 2) }; });
    const bc = extensions.find((e) => e.oid === '2.5.29.19');
    return { kind: 'certificate', version, serial, subject: subject.items, subjectText: subject.text, issuer: issuer.items, issuerText: issuer.text, selfSigned: subject.text === issuer.text, notBefore: timeOf(der, nb), notAfter: timeOf(der, na), key, extensions, names, isCa: bc ? bc.lines[0].startsWith('This is a CA') : null, ...base };
  }
  // CSR: version, subject, spki, [0] attributes
  if (t.length >= 3 && t[0].tag === 2) {
    const subject = nameOf(der, t[1]); const key = keyOf(der, t[2]); let extensions: Ext[] = [];
    const attrs = t[3];
    if (attrs && attrs.cls === 2 && attrs.tag === 0) for (const a of kids(der, attrs)) { const [o, set] = kids(der, a); if (oidOf(der, o) === '1.2.840.113549.1.9.14') extensions = extList(der, kids(der, set)[0]); }
    const san = extensions.find((e) => e.oid === '2.5.29.17');
    const names = (san?.lines || []).map((l) => { const k = l.indexOf(': '); return { type: l.slice(0, k), value: l.slice(k + 2) }; });
    return { kind: 'request', version: der[t[0].start + t[0].hdr] + 1, serial: '', subject: subject.items, subjectText: subject.text, issuer: [], issuerText: '', selfSigned: false, notBefore: null, notAfter: null, key, extensions, names, isCa: null, ...base };
  }
  throw new Error('This does not look like a certificate or a certificate request.');
}
export interface PemBlock { label: string; der: Uint8Array }
/** Find every PEM block in the text. If the text is bare base64, treat it as one block. */
export function pemBlocks(text: string): PemBlock[] {
  const out: PemBlock[] = []; const re = /-----BEGIN ([A-Z0-9 ]+)-----([\s\S]*?)-----END \1-----/g; let m: RegExpExecArray | null;
  const dec = (s: string) => { const clean = s.replace(/[^A-Za-z0-9+/=_-]/g, '').replace(/-/g, '+').replace(/_/g, '/'); const bin = atob(clean); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; };
  while ((m = re.exec(text))) { try { out.push({ label: m[1], der: dec(m[2].replace(/^[A-Za-z-]+:.*$/gm, '')) }); } catch { throw new Error('The base64 text between BEGIN and END is damaged. Copy the whole block again.'); } }
  if (!out.length && /^[\sA-Za-z0-9+/=]+$/.test(text.trim()) && text.trim().length > 40) { try { out.push({ label: 'CERTIFICATE', der: dec(text) }); } catch { /* fall through */ } }
  return out;
}
export const PRIVATE_KEY_RE = /-----BEGIN [A-Z ]*PRIVATE KEY-----/;
export function daysLeft(end: Date, now = new Date()): number { return Math.floor((end.getTime() - now.getTime()) / 86400000); }
export function validityText(d: Decoded, now = new Date()): { state: 'ok' | 'soon' | 'expired' | 'notyet' | 'none'; text: string } {
  if (!d.notBefore || !d.notAfter) return { state: 'none', text: 'A request has no dates. The CA sets them when it issues the certificate.' };
  if (now < d.notBefore) { const n = Math.ceil((d.notBefore.getTime() - now.getTime()) / 86400000); return { state: 'notyet', text: `Not valid yet. It starts in ${n} day${n === 1 ? '' : 's'}.` }; }
  const left = daysLeft(d.notAfter, now);
  if (left < 0) return { state: 'expired', text: `Expired ${-left} day${left === -1 ? '' : 's'} ago.` };
  if (left <= 30) return { state: 'soon', text: `Expires soon: ${left} day${left === 1 ? '' : 's'} left.` };
  return { state: 'ok', text: `Valid. ${left} days left.` };
}
