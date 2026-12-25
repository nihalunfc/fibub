// Key pair formatting: PEM wrapping, OpenSSH public keys and SHA-256 fingerprints from Web Crypto exports. Plain TypeScript, no DOM.
export type Parts =
  | { alg: 'rsa'; n: Uint8Array; e: Uint8Array }
  | { alg: 'ec'; curve: 'nistp256' | 'nistp384'; point: Uint8Array }
  | { alg: 'ed25519'; key: Uint8Array };

export function toBase64(b: Uint8Array): string { let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); }
export function fromBase64(s: string): Uint8Array { const t = atob(s); const b = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i); return b; }

/** PEM text: 64 characters a line, header and footer. */
export function pemWrap(label: string, der: Uint8Array): string {
  const b64 = toBase64(der), lines: string[] = [];
  for (let i = 0; i < b64.length; i += 64) lines.push(b64.slice(i, i + 64));
  return `-----BEGIN ${label}-----\n${lines.join('\n')}\n-----END ${label}-----\n`;
}

// ---- a very small DER reader (enough for SubjectPublicKeyInfo) ----
type Tlv = { tag: number; value: Uint8Array; next: number };
function tlv(b: Uint8Array, at: number): Tlv {
  const tag = b[at]; let len = b[at + 1], p = at + 2;
  if (len & 0x80) { const n = len & 0x7f; len = 0; for (let i = 0; i < n; i++) len = len * 256 + b[p++]; }
  if (p + len > b.length) throw new Error('Bad key data');
  return { tag, value: b.subarray(p, p + len), next: p + len };
}
const same = (a: Uint8Array, hex: string) => a.length * 2 === hex.length && Array.from(a).map((x) => x.toString(16).padStart(2, '0')).join('') === hex;
const stripZeros = (b: Uint8Array) => { let i = 0; while (i < b.length - 1 && b[i] === 0) i++; return b.subarray(i); };

export function parseSpki(der: Uint8Array): Parts {
  const top = tlv(der, 0); if (top.tag !== 0x30) throw new Error('Not a public key');
  const algSeq = tlv(top.value, 0), bits = tlv(top.value, algSeq.next);
  const oid = tlv(algSeq.value, 0), rest = algSeq.value.subarray(oid.next);
  const key = bits.value.subarray(1); // drop the unused-bits byte
  if (same(oid.value, '2a864886f70d010101')) {
    const seq = tlv(key, 0), n = tlv(seq.value, 0), e = tlv(seq.value, n.next);
    return { alg: 'rsa', n: stripZeros(n.value), e: stripZeros(e.value) };
  }
  if (same(oid.value, '2a8648ce3d0201')) {
    const curve = tlv(rest, 0).value;
    if (same(curve, '2a8648ce3d030107')) return { alg: 'ec', curve: 'nistp256', point: key };
    if (same(curve, '2b81040022')) return { alg: 'ec', curve: 'nistp384', point: key };
    throw new Error('Unsupported curve');
  }
  if (same(oid.value, '2b6570')) return { alg: 'ed25519', key };
  throw new Error('Unsupported key type');
}

const u32 = (n: number) => new Uint8Array([(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]);
const str = (b: Uint8Array) => { const o = new Uint8Array(4 + b.length); o.set(u32(b.length)); o.set(b, 4); return o; };
const txt = (s: string) => str(new TextEncoder().encode(s));
const mpint = (b: Uint8Array) => { const v = stripZeros(b); return str(v[0] & 0x80 ? Uint8Array.from([0, ...v]) : v); };
const cat = (...a: Uint8Array[]) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let p = 0; for (const x of a) { o.set(x, p); p += x.length; } return o; };

/** The binary blob inside an OpenSSH public key line (RFC 4253 section 6.6, RFC 5656, RFC 8709). */
export function opensshBlob(p: Parts): { type: string; blob: Uint8Array } {
  if (p.alg === 'rsa') return { type: 'ssh-rsa', blob: cat(txt('ssh-rsa'), mpint(p.e), mpint(p.n)) };
  if (p.alg === 'ed25519') return { type: 'ssh-ed25519', blob: cat(txt('ssh-ed25519'), str(p.key)) };
  const type = 'ecdsa-sha2-' + p.curve;
  return { type, blob: cat(txt(type), txt(p.curve), str(p.point)) };
}
export function opensshLine(spki: Uint8Array, comment = ''): string {
  const { type, blob } = opensshBlob(parseSpki(spki));
  return `${type} ${toBase64(blob)}${comment.trim() ? ' ' + comment.trim() : ''}`;
}

/** "SHA256:..." as shown by ssh-keygen -l: base64 of the SHA-256 of the blob, no padding. */
export async function fingerprint(spki: Uint8Array): Promise<string> {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', opensshBlob(parseSpki(spki)).blob));
  return 'SHA256:' + toBase64(d).replace(/=+$/, '');
}
export function keyBits(spki: Uint8Array): string {
  const p = parseSpki(spki);
  return p.alg === 'rsa' ? `RSA ${stripZeros(p.n).length * 8} bit` : p.alg === 'ed25519' ? 'Ed25519' : p.curve === 'nistp256' ? 'ECDSA P-256' : 'ECDSA P-384';
}
