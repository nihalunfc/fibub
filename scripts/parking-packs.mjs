// After `astro build`: pack the Parking Finder squares in dist/parking (648 files, half of them under 500 bytes)
// into fewer files, because Cloudflare takes at most 20,000 files per deploy. Neighbouring squares share a file of
// up to 32 KB, so a search near a border often needs one request instead of several; bigger squares stay alone.
// index.json gets `packs`: { square: file }. The page (src/tools/parking-finder) reads single squares when there
// is none, as in the dev server. The source files in public/parking stay as they are.
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const DIR = 'dist/parking/v1', MAX = 32 * 1024, BLOCK = 4;
if (!existsSync(join(DIR, 't'))) { console.log('parking-packs: no parking squares'); process.exit(0); }
const squares = readdirSync(join(DIR, 't')).filter((f) => /^-?\d+_-?\d+\.json$/.test(f)).map((f) => {
  const [a, b] = f.slice(0, -5).split('_').map(Number);
  return { key: f.slice(0, -5), a, b, block: [Math.floor(a / BLOCK), Math.floor(b / BLOCK)], text: readFileSync(join(DIR, 't', f), 'utf8') };
}).sort((x, y) => x.block[0] - y.block[0] || x.block[1] - y.block[1] || x.a - y.a || x.b - y.b);

const groups = [];
let cur = [], size = 0;
for (const s of squares) {
  const n = Buffer.byteLength(s.text);
  if (n > MAX) { groups.push([s]); continue; }
  if (cur.length && size + n > MAX) { groups.push(cur); cur = []; size = 0; }
  cur.push(s); size += n;
}
if (cur.length) groups.push(cur);

const packs = {};
for (const g of groups) {
  const text = `{${g.map((s) => `${JSON.stringify(s.key)}:${s.text}`).join(',')}}`;
  const file = `p-${createHash('sha1').update(text).digest('hex').slice(0, 8)}.json`;
  writeFileSync(join(DIR, 't', file), text);
  for (const s of g) packs[s.key] = file;
}
const index = JSON.parse(readFileSync(join(DIR, 'index.json'), 'utf8'));
for (const k of Object.keys(index.tiles)) if (!packs[k]) throw new Error(`parking-packs: square ${k} is in index.json but has no file`);
writeFileSync(join(DIR, 'index.json'), JSON.stringify({ ...index, packs }));
for (const s of squares) rmSync(join(DIR, 't', `${s.key}.json`));
console.log(`parking-packs: ${squares.length} squares packed into ${groups.length} files`);
