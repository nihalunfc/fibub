// File encryption: PBKDF2-HMAC-SHA-256 (600,000 rounds, OWASP 2023) -> AES-256-GCM through Web Crypto.
// File format "FIBUBENC1" (all numbers big-endian):
//   bytes 0-8    magic "FIBUBENC1"
//   bytes 9-12   PBKDF2 iterations (uint32)
//   bytes 13-28  salt (16 random bytes)
//   bytes 29-40  IV (12 random bytes)
//   bytes 41-    AES-GCM ciphertext + 16-byte tag of: uint16 name length, the original file name (UTF-8), then the file bytes.
// The first 41 bytes (the header) are also authenticated, so changing any of them makes unlocking fail.
export const MAGIC = 'FIBUBENC1';
export const ITER = 600000;
export const HEADER = 9 + 4 + 16 + 12;
export const EXT = '.fibubenc';
const enc = new TextEncoder(), dec = new TextDecoder();
export type Header = { iter: number; salt: Uint8Array; iv: Uint8Array };
export function packHeader(h: Header): Uint8Array {
  const out = new Uint8Array(HEADER); out.set(enc.encode(MAGIC), 0);
  new DataView(out.buffer).setUint32(9, h.iter); out.set(h.salt, 13); out.set(h.iv, 29); return out;
}
export function unpackHeader(b: Uint8Array): Header | null {
  if (b.length < HEADER + 16 || dec.decode(b.subarray(0, 9)) !== MAGIC) return null;
  const iter = new DataView(b.buffer, b.byteOffset, b.byteLength).getUint32(9);
  if (iter < 1000 || iter > 10_000_000) return null;
  return { iter, salt: b.slice(13, 29), iv: b.slice(29, 41) };
}
// Inner plaintext: name length, name, content.
export function packInner(name: string, data: Uint8Array): Uint8Array {
  const n = enc.encode(name).slice(0, 1024), out = new Uint8Array(2 + n.length + data.length);
  new DataView(out.buffer).setUint16(0, n.length); out.set(n, 2); out.set(data, 2 + n.length); return out;
}
export function unpackInner(b: Uint8Array): { name: string; data: Uint8Array } | null {
  if (b.length < 2) return null;
  const n = new DataView(b.buffer, b.byteOffset, b.byteLength).getUint16(0);
  if (2 + n > b.length) return null;
  return { name: dec.decode(b.subarray(2, 2 + n)), data: b.slice(2 + n) };
}
async function keyFrom(password: string, salt: Uint8Array, iter: number, usage: KeyUsage[]) {
  const base = await crypto.subtle.importKey('raw', enc.encode(password.normalize('NFKC')), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, usage);
}
export async function encryptFile(name: string, data: Uint8Array, password: string, iter = ITER): Promise<Uint8Array> {
  const header = packHeader({ iter, salt: crypto.getRandomValues(new Uint8Array(16)), iv: crypto.getRandomValues(new Uint8Array(12)) });
  const h = unpackHeader(new Uint8Array([...header, ...new Uint8Array(16)]))!;
  const key = await keyFrom(password, h.salt, iter, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: h.iv, additionalData: header }, key, packInner(name, data)));
  const out = new Uint8Array(header.length + ct.length); out.set(header, 0); out.set(ct, header.length); return out;
}
export type Opened = { ok: true; name: string; data: Uint8Array } | { ok: false; why: 'format' | 'wrong' };
export async function decryptFile(file: Uint8Array, password: string): Promise<Opened> {
  const h = unpackHeader(file); if (!h) return { ok: false, why: 'format' };
  try {
    const key = await keyFrom(password, h.salt, h.iter, ['decrypt']);
    const pt = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: h.iv, additionalData: file.subarray(0, HEADER) }, key, file.subarray(HEADER)));
    const inner = unpackInner(pt); if (!inner) return { ok: false, why: 'format' };
    return { ok: true, name: inner.name, data: inner.data };
  } catch { return { ok: false, why: 'wrong' }; }
}
// A safe file name from the one stored inside: no folders, no odd characters.
export const safeName = (n: string) => (n.replace(/[\\/\0]/g, '_').replace(/^\.+/, '').trim() || 'unlocked-file').slice(0, 200);
