// Small byte helpers for the HMAC tool. Plain TypeScript, no DOM.
export const bytesToHex = (b: Uint8Array) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
export const bytesToBase64 = (b: Uint8Array) => { let s = ''; for (const x of b) s += String.fromCharCode(x); return btoa(s); };
/** Hex text (spaces allowed) to bytes, or null when it is not valid hex. */
export function hexToBytes(h: string): Uint8Array | null {
  const c = h.replace(/\s/g, '').replace(/^0x/i, '');
  if (c.length % 2 || /[^0-9a-f]/i.test(c)) return null;
  const o = new Uint8Array(c.length / 2);
  for (let i = 0; i < o.length; i++) o[i] = parseInt(c.slice(i * 2, i * 2 + 2), 16);
  return o;
}
export const hmacHex = async (key: Uint8Array, msg: Uint8Array, algo: string) => {
  const k = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: algo }, false, ['sign']);
  return bytesToHex(new Uint8Array(await crypto.subtle.sign('HMAC', k, msg)));
};
