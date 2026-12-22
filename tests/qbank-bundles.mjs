// The packed question banks in dist/qbank (scripts/qbank-bundles.mjs) hold exactly the questions of public/qbank:
// every topic, loaded the way src/scripts/qbank.ts loads it, gives the same items, answers and generated questions.
// Needs a build. Run: node tests/qbank-bundles.mjs [dist folder]
import { register } from 'node:module';
import { readdirSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { topicGens, instantiate } from '../src/lib/qbank/core.mjs';

const DIST = resolve(process.argv[2] ?? 'dist'), SRC = resolve('public/qbank');
// In the browser "/qbank/x.js" is an address on the site; here it is a file in dist.
register(`data:text/javascript,${encodeURIComponent(`export const resolve = (s, c, next) => next(s.startsWith('/qbank/') ? ${JSON.stringify(pathToFileURL(DIST).href)} + s : s, c);`)}`);
const load = (f) => import(pathToFileURL(f).href);
// A topic as plain text: its data, with each question template replaced by three questions it makes.
const text = (file) => JSON.stringify([{ ...file, gens: 0 }, topicGens(file).map((g) => [1, 2, 3].map((s) => instantiate(g, s * 7919)))]);

let bad = 0, topics = 0, packed = 0;
for (const bank of readdirSync(SRC, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)) {
  if (!existsSync(join(SRC, bank, 'index.js'))) continue;
  const index = await load(join(DIST, 'qbank', bank, 'index.js'));
  for (const { id } of index.default.units.flatMap((u) => u.topics)) {
    if (!existsSync(join(SRC, bank, `${id}.js`))) continue;
    topics++;
    const b = index.bundles?.[id];
    if (b) packed++;
    let same = false;
    try {
      const got = b ? (await load(join(DIST, 'qbank', bank, b))).topics[id] : (await load(join(DIST, 'qbank', bank, `${id}.js`))).default;
      same = !!got && text(got) === text((await load(join(SRC, bank, `${id}.js`))).default);
    } catch (e) { console.log(String(e).slice(0, 300)); }
    if (!same) { bad++; console.log(`FAIL  ${bank}/${id}: the packed topic differs from public/qbank`); }
  }
}
if (!topics || !packed) { bad++; console.log('FAIL  no packed topics found; run npm run build first'); }
console.log(bad ? `${bad} topics differ` : `All ${topics} question bank topics match after packing (${packed} of them share bundles)`);
process.exit(bad ? 1 : 0);
