// Share cards (the pictures link previews show) packed many to a file, so they don't use up Cloudflare's
// limit of 20,000 files per deploy. Used by scripts/card-packs.mjs (writes the packs after the build)
// and worker/index.ts (hands out one card at its usual address, /og/<name>.png).
//
// A card's pack is worked out from its address, so nothing has to look it up in a list, and the number of
// files stays PACKS however many cards there are. If packs grow past about 2 MB, raise PACKS.
// A pack is: 4 bytes (length of the list), the list as JSON { address: [start, length] }, then the pictures.
export const PACKS = 256;

/** Cards that stay plain files: the home and course cards, and pictures shown on the site's own pages. */
export const staysFile = (path) => path === '/og/home.png' || path.startsWith('/og/course/') || path.startsWith('/og/blog/canada-');

/** The pack that holds a card, from its address (FNV-1a hash). */
export function packOf(path) {
  let h = 0x811c9dc5;
  for (let i = 0; i < path.length; i++) h = Math.imul(h ^ path.charCodeAt(i), 0x01000193) >>> 0;
  return `/og/packs/${h % PACKS}.bin`;
}

/** @param {[string, Uint8Array][]} cards address and picture of each card */
export function writePack(cards) {
  const list = {};
  let at = 0;
  for (const [path, b] of cards) { list[path] = [at, b.length]; at += b.length; }
  const head = new TextEncoder().encode(JSON.stringify(list));
  const out = new Uint8Array(4 + head.length + at);
  new DataView(out.buffer).setUint32(0, head.length);
  out.set(head, 4);
  at = 4 + head.length;
  for (const [, b] of cards) { out.set(b, at); at += b.length; }
  return out;
}

/** One card out of a pack, or null when the pack doesn't have it.
 *  @param {ArrayBuffer} pack @param {string} path */
export function readPack(pack, path) {
  const n = new DataView(pack).getUint32(0);
  const list = JSON.parse(new TextDecoder().decode(new Uint8Array(pack, 4, n)));
  if (!Object.hasOwn(list, path)) return null;
  const [start, length] = list[path];
  return new Uint8Array(pack, 4 + n + start, length);
}
