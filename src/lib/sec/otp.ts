// HOTP (RFC 4226) and TOTP (RFC 6238) with Web Crypto. Plain TypeScript, no DOM.
export type Algo = 'SHA-1' | 'SHA-256' | 'SHA-512';
const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

/** Decode Base32 (RFC 4648). Spaces, dashes, lower case and "=" padding are ignored. Returns null if a character is not Base32. */
export function base32Decode(s: string): Uint8Array | null {
  const clean = s.toUpperCase().replace(/[\s=-]/g, '');
  if (!clean) return new Uint8Array(0);
  let bits = 0, value = 0; const out: number[] = [];
  for (const ch of clean) {
    const i = ALPHA.indexOf(ch);
    if (i < 0) return null;
    value = (value << 5) | i; bits += 5;
    if (bits >= 8) { out.push((value >>> (bits - 8)) & 255); bits -= 8; }
  }
  return new Uint8Array(out);
}

export function base32Encode(bytes: Uint8Array): string {
  let bits = 0, value = 0, out = '';
  for (const b of bytes) {
    value = (value << 8) | b; bits += 8;
    while (bits >= 5) { out += ALPHA[(value >>> (bits - 5)) & 31]; bits -= 5; }
  }
  if (bits > 0) out += ALPHA[(value << (5 - bits)) & 31];
  return out;
}

export async function hotp(key: Uint8Array, counter: number, algo: Algo = 'SHA-1', digits = 6): Promise<string> {
  const msg = new Uint8Array(8);
  let c = Math.floor(counter);
  for (let i = 7; i >= 0; i--) { msg[i] = c % 256; c = Math.floor(c / 256); }
  const k = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: algo }, false, ['sign']);
  const h = new Uint8Array(await crypto.subtle.sign('HMAC', k, msg));
  const off = h[h.length - 1] & 15;
  const bin = ((h[off] & 0x7f) << 24) | (h[off + 1] << 16) | (h[off + 2] << 8) | h[off + 3];
  return String(bin % 10 ** digits).padStart(digits, '0');
}

export const totpCounter = (unixSeconds: number, period = 30) => Math.floor(unixSeconds / period);
export const totp = (key: Uint8Array, unixSeconds: number, algo: Algo = 'SHA-1', digits = 6, period = 30) =>
  hotp(key, totpCounter(unixSeconds, period), algo, digits);

export interface OtpAuth { type: 'totp' | 'hotp'; secret: string; algo: Algo; digits: number; period: number; counter: number; label: string; issuer: string }

/** Read an otpauth://totp/Label?secret=...&algorithm=SHA1&digits=6&period=30 link. Returns null when it is not one. */
export function parseOtpAuth(uri: string): OtpAuth | null {
  const m = uri.trim().match(/^otpauth:\/\/(totp|hotp)\/([^?]*)\?(.*)$/i);
  if (!m) return null;
  const q = new URLSearchParams(m[3]);
  const secret = q.get('secret'); if (!secret) return null;
  const a = (q.get('algorithm') || 'SHA1').toUpperCase().replace('-', '');
  const algo: Algo = a === 'SHA256' ? 'SHA-256' : a === 'SHA512' ? 'SHA-512' : 'SHA-1';
  const digits = q.get('digits') === '8' ? 8 : 6;
  const period = Math.max(1, parseInt(q.get('period') || '30', 10) || 30);
  const counter = Math.max(0, parseInt(q.get('counter') || '0', 10) || 0);
  let label = m[2]; try { label = decodeURIComponent(label); } catch { /* keep as is */ }
  return { type: m[1].toLowerCase() as 'totp' | 'hotp', secret, algo, digits, period, counter, label, issuer: q.get('issuer') || '' };
}
