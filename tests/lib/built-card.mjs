// A share card from the built site, by its address (/og/...png): a plain file in dist/, or taken out of the
// packs that scripts/card-packs.mjs makes, as worker/index.ts does on the live site. Null when there is none.
import { existsSync, readFileSync } from 'node:fs';
import { packOf, readPack } from '../../src/lib/cardpack.mjs';

const packs = new Map();
export function builtCard(path) {
  if (existsSync(`dist${path}`)) return readFileSync(`dist${path}`);
  const file = `dist${packOf(path)}`;
  if (!packs.has(file)) packs.set(file, existsSync(file) ? new Uint8Array(readFileSync(file)).buffer : null);
  const pic = packs.get(file) && readPack(packs.get(file), path);
  return pic ? Buffer.from(pic) : null;
}
