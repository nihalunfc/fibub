// After `astro build`: pack the share cards in dist/og (one picture per tool and per article, 3,400 files on
// 2026-12-25) into a fixed number of files, because Cloudflare takes at most 20,000 files per deploy.
// Only link previews and search engines load these cards; worker/index.ts serves each at its usual address.
// The source pictures in public/og stay as they are. Format and rules: src/lib/cardpack.mjs.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { packOf, readPack, staysFile, writePack } from '../src/lib/cardpack.mjs';

const DIST = 'dist';
if (!existsSync(join(DIST, 'og'))) { console.log('card-packs: no dist/og'); process.exit(0); }
const packs = new Map();
const cards = readdirSync(join(DIST, 'og'), { recursive: true }).map((n) => `/og/${n.split('\\').join('/')}`)
  .filter((p) => p.endsWith('.png') && !staysFile(p)).sort();
for (const p of cards) packs.set(packOf(p), [...(packs.get(packOf(p)) ?? []), p]);
mkdirSync(join(DIST, 'og/packs'), { recursive: true });
let biggest = 0;
for (const [file, paths] of packs) {
  const pics = paths.map((p) => [p, new Uint8Array(readFileSync(join(DIST, p)))]);
  const pack = writePack(pics);
  for (const [p, b] of pics) if (!Buffer.from(readPack(pack.buffer, p)).equals(Buffer.from(b))) throw new Error(`card-packs: ${p} does not read back`);
  writeFileSync(join(DIST, file), pack);
  biggest = Math.max(biggest, pack.length);
}
for (const p of cards) rmSync(join(DIST, p));
console.log(`card-packs: ${cards.length} share cards packed into ${packs.size} files (largest ${(biggest / 1e6).toFixed(1)} MB)`);
