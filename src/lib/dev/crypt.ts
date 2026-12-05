// Lock and unlock text with a passphrase using the browser's Web Crypto (AES-256-GCM, PBKDF2-SHA-256).
// Output: "fibub1." + iterations + "." + base64url(salt[16] + iv[12] + ciphertext+tag).
export const ITER = 600000;
const enc = new TextEncoder(), dec = new TextDecoder();
const b64 = (u: Uint8Array) => { let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64 = (t: string) => { const s = atob(t.replace(/-/g, '+').replace(/_/g, '/')); const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
async function key(pass: string, salt: Uint8Array, iter: number, usage: KeyUsage[]) {
  const base = await crypto.subtle.importKey('raw', enc.encode(pass.normalize('NFKC')), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, usage);
}
export async function lock(text: string, pass: string, iter = ITER): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const k = await key(pass, salt, iter, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, enc.encode(text)));
  const all = new Uint8Array(28 + ct.length); all.set(salt, 0); all.set(iv, 16); all.set(ct, 28);
  return `fibub1.${iter}.${b64(all)}`;
}
export type Unlock = { ok: true; text: string } | { ok: false; why: 'format' | 'wrong' };
export async function unlock(packed: string, pass: string): Promise<Unlock> {
  const m = /^fibub1\.(\d{4,8})\.([A-Za-z0-9_-]+)$/.exec(packed.replace(/\s+/g, ''));
  if (!m) return { ok: false, why: 'format' };
  let all: Uint8Array; try { all = unb64(m[2]); } catch { return { ok: false, why: 'format' }; }
  const iter = Number(m[1]); if (iter < 1000 || iter > 5000000 || all.length < 28 + 16) return { ok: false, why: 'format' };
  try {
    const k = await key(pass, all.slice(0, 16), iter, ['decrypt']);
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: all.slice(16, 28) }, k, all.slice(28));
    return { ok: true, text: dec.decode(pt) };
  } catch { return { ok: false, why: 'wrong' }; }
}
export function passHint(p: string): { level: 'none' | 'weak' | 'ok' | 'strong'; text: string } {
  if (!p) return { level: 'none', text: '' };
  const words = p.trim().split(/\s+/).length; const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(p)).length;
  if (p.length < 8) return { level: 'weak', text: 'Too short. Use at least 12 characters, or four or more random words.' };
  if (p.length < 12 && kinds < 3) return { level: 'weak', text: 'Fairly easy to guess. Make it longer.' };
  if (p.length >= 16 || words >= 4) return { level: 'strong', text: 'Long enough to be a strong passphrase, as long as it is not a famous phrase.' };
  return { level: 'ok', text: 'Acceptable. Longer is safer.' };
}
