// Lock a PDF with a password: the PDF Standard Security Handler, AES-256 (V5, R6, ISO 32000-2), Web Crypto only.
// pdf-lib cannot encrypt, so after it loads the file this code encrypts every string and stream itself and adds the /Encrypt dictionary.
// Never decrypts anything: there is no password removal here.
import { PDFDocument, PDFDict, PDFArray, PDFName, PDFNumber, PDFHexString, PDFString, PDFRawStream, PDFStream, PDFRef, PDFObject } from 'pdf-lib';

const subtle = () => globalThis.crypto.subtle;
const rand = (n: number) => globalThis.crypto.getRandomValues(new Uint8Array(n));
const cat = (...a: Uint8Array[]) => { const o = new Uint8Array(a.reduce((s, x) => s + x.length, 0)); let p = 0; for (const x of a) { o.set(x, p); p += x.length; } return o; };

/** Permission flags (PDF 32000-2, table 22). Everything is allowed unless turned off. */
export interface Perms { print: boolean; copy: boolean; edit: boolean; annotate: boolean; forms: boolean; assemble: boolean }
export const ALL_PERMS: Perms = { print: true, copy: true, edit: true, annotate: true, forms: true, assemble: true };

/** The /P value: reserved bits set, bits 1-2 clear, then one bit per allowed action. Returned as a signed 32-bit integer. */
export function permBits(p: Perms): number {
  let v = 0xfffff0c0; // bits 7-8 and 13-32 are reserved and set
  if (p.print) v |= 4 | 2048; // print, and high-quality print
  if (p.edit) v |= 8;
  if (p.copy) v |= 16 | 512; // copy, and copy for accessibility
  if (p.annotate) v |= 32;
  if (p.forms) v |= 256;
  if (p.assemble) v |= 1024;
  return v | 0;
}

/** Password as UTF-8, cut to 127 bytes as the standard says (full SASLprep is not applied). */
const pwBytes = (s: string) => new TextEncoder().encode(s.normalize('NFC')).slice(0, 127);

async function cbc(key: Uint8Array, iv: Uint8Array, data: Uint8Array, noPad: boolean): Promise<Uint8Array> {
  const k = await subtle().importKey('raw', key, 'AES-CBC', false, ['encrypt']);
  const out = new Uint8Array(await subtle().encrypt({ name: 'AES-CBC', iv }, k, data));
  return noPad ? out.slice(0, data.length) : out; // Web Crypto always pads; drop the extra block when the data is whole blocks
}
const sha = async (bits: 256 | 384 | 512, d: Uint8Array) => new Uint8Array(await subtle().digest(`SHA-${bits}`, d));

/** Algorithm 2.B of ISO 32000-2: the revision 6 password hash. */
export async function hash2B(password: Uint8Array, salt: Uint8Array, udata: Uint8Array): Promise<Uint8Array> {
  let k = await sha(256, cat(password, salt, udata));
  for (let i = 0; ; i++) {
    const one = cat(password, k, udata), k1 = new Uint8Array(one.length * 64);
    for (let j = 0; j < 64; j++) k1.set(one, j * one.length);
    const e = await cbc(k.slice(0, 16), k.slice(16, 32), k1, true);
    let s = 0; for (let j = 0; j < 16; j++) s += e[j];
    k = await sha(([256, 384, 512] as const)[s % 3], e);
    if (i >= 63 && e[e.length - 1] <= i - 31) break; // after 64 rounds, stop once the last byte is no more than round - 32
  }
  return k.slice(0, 32);
}

export interface Keys { fileKey: Uint8Array; O: Uint8Array; U: Uint8Array; OE: Uint8Array; UE: Uint8Array; Perms: Uint8Array; P: number }

/** Work out the /O /U /OE /UE /Perms values and the random file key (algorithms 8 and 9, and 10 of ISO 32000-2). */
export async function makeKeys(userPw: string, ownerPw: string, perms: Perms, encryptMetadata = true): Promise<Keys> {
  const up = pwBytes(userPw), op = pwBytes(ownerPw), fileKey = rand(32), P = permBits(perms), zero = new Uint8Array(16);
  const uvs = rand(8), uks = rand(8);
  const U = cat(await hash2B(up, uvs, new Uint8Array(0)), uvs, uks);
  const UE = await cbc(await hash2B(up, uks, new Uint8Array(0)), zero, fileKey, true);
  const ovs = rand(8), oks = rand(8);
  const O = cat(await hash2B(op, ovs, U), ovs, oks);
  const OE = await cbc(await hash2B(op, oks, U), zero, fileKey, true);
  const block = new Uint8Array(16);
  new DataView(block.buffer).setInt32(0, P, true); block.set([0xff, 0xff, 0xff, 0xff], 4);
  block[8] = encryptMetadata ? 0x54 : 0x46; block.set([0x61, 0x64, 0x62], 9); block.set(rand(4), 12);
  const Perms = await cbc(fileKey, zero, block, true);
  return { fileKey, O, U, OE, UE, Perms, P };
}

/** Encrypt one string or stream body: a random 16-byte IV, then AES-256-CBC with PKCS#7 padding. */
export async function encryptBytes(fileKey: Uint8Array, data: Uint8Array): Promise<Uint8Array> {
  const iv = rand(16);
  return cat(iv, await cbc(fileKey, iv, data, false));
}

const hex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
const isStrType = (o: PDFObject | undefined) => o instanceof PDFString || o instanceof PDFHexString;

async function encValue(o: PDFObject, key: Uint8Array): Promise<PDFObject | null> {
  if (isStrType(o)) return PDFHexString.of(hex(await encryptBytes(key, (o as PDFString).asBytes())));
  if (o instanceof PDFArray) { for (let i = 0; i < o.size(); i++) { const n = await encValue(o.get(i), key); if (n) o.set(i, n); } }
  else if (o instanceof PDFDict) await encDict(o, key);
  return null;
}
async function encDict(d: PDFDict, key: Uint8Array) {
  for (const [k, v] of d.entries()) { const n = await encValue(v, key); if (n) d.set(k, n); }
}

export interface ProtectOptions { userPassword: string; ownerPassword?: string; perms?: Perms }

/** Returns the PDF bytes, locked. Throws a plain-English message if the file cannot be locked. */
export async function protectPdf(bytes: Uint8Array, opt: ProtectOptions): Promise<Uint8Array> {
  const perms = opt.perms ?? ALL_PERMS, user = opt.userPassword, owner = opt.ownerPassword || user;
  if (!user && !opt.ownerPassword) throw new Error('Type a password to open the file, or an owner password, or both.');
  let doc: PDFDocument;
  try { doc = await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false }); }
  catch { throw new Error('That file could not be read as a PDF.'); }
  const ctx = doc.context;
  if (ctx.trailerInfo.Encrypt) throw new Error('This PDF already has a password. fibub does not remove passwords, so it cannot add a second one.');
  const keys = await makeKeys(user, owner, perms);
  for (const [ref, obj] of ctx.enumerateIndirectObjects()) {
    if (obj instanceof PDFStream) {
      const type = obj.dict.get(PDFName.of('Type'));
      if (type === PDFName.of('XRef')) { ctx.delete(ref); continue; }
      await encDict(obj.dict, keys.fileKey);
      const body = obj instanceof PDFRawStream ? obj.contents : obj.getContents();
      const enc = await encryptBytes(keys.fileKey, body);
      obj.dict.set(PDFName.of('Length'), PDFNumber.of(enc.length));
      ctx.assign(ref as PDFRef, PDFRawStream.of(obj.dict, enc));
    } else if (obj instanceof PDFDict) await encDict(obj, keys.fileKey);
    else if (obj instanceof PDFArray) await encValue(obj, keys.fileKey);
    else if (isStrType(obj)) ctx.assign(ref as PDFRef, (await encValue(obj, keys.fileKey)) as PDFObject);
  }
  const enc = ctx.obj({
    Filter: 'Standard', V: 5, R: 6, Length: 256, P: keys.P,
    O: PDFHexString.of(hex(keys.O)), U: PDFHexString.of(hex(keys.U)), OE: PDFHexString.of(hex(keys.OE)), UE: PDFHexString.of(hex(keys.UE)), Perms: PDFHexString.of(hex(keys.Perms)),
    CF: { StdCF: { AuthEvent: 'DocOpen', CFM: 'AESV3', Length: 32 } }, StmF: 'StdCF', StrF: 'StdCF', EncryptMetadata: true,
  });
  ctx.trailerInfo.Encrypt = ctx.register(enc);
  const id = PDFHexString.of(hex(rand(16)));
  ctx.trailerInfo.ID = ctx.obj([id, id]);
  return doc.save({ useObjectStreams: false, addDefaultPage: false });
}
