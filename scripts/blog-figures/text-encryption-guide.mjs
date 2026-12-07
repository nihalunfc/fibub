// Figure for src/blog/guides/text-encryption.md, made with the Text encryption tool's own code
// (src/lib/dev/crypt.ts: lock, unlock, passHint), run in Node's Web Crypto (the same API browsers have).
// Run: node --experimental-transform-types scripts/blog-figures/text-encryption-guide.mjs
import fs from 'node:fs';
import { lock, unlock, passHint } from '../../src/lib/dev/crypt.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/text-encryption.md', import.meta.url);
const NOTE = 'Meet at 6 pm, gate B', PASS = 'orbit lantern cobalt meadow';
const a = await lock(NOTE, PASS), b = await lock(NOTE, PASS);
const tampered = a.slice(0, -3) + (a.at(-3) === 'A' ? 'B' : 'A') + a.slice(-2);
console.log({ len: a.length, prefix: a.slice(0, 14), differs: a !== b, ok: await unlock(a, PASS), wrong: await unlock(a, 'orbit lantern cobalt meadows'), tampered: await unlock(tampered, PASS), hint: passHint(PASS) });

const N = Array.from({ length: 21 }, (_, i) => i * 10);
const plain = [], rupee = [];
for (const n of N) { plain.push((await lock('a'.repeat(n), PASS)).length); rupee.push((await lock('₹'.repeat(n), PASS)).length); }
const fig = chart({
  title: 'How long the locked text is', xLabel: 'Characters in the note', yLabel: 'Characters to copy',
  series: [
    { name: 'Plain English (1 byte each)', kind: 'line', x: N, y: plain },
    { name: '₹ signs (3 bytes each)', kind: 'line', x: N, y: rupee, dash: '6 4' },
  ],
  xDomain: [0, 200], height: 260,
  desc: `An empty note locks to ${plain[0]} characters, a 100-character English note to ${plain[10]} and 200 characters to ${plain[20]}; 100 rupee signs need ${rupee[10]}.`,
});
console.log(N.map((n, i) => [n, plain[i], rupee[i]]));
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'length', figure(fig, 'Length of the string the tool\'s lock() returns for notes of 0 to 200 characters, in plain English letters and in ₹ signs. The fixed part is the prefix, salt, IV and tag; after that every 3 bytes of message add 4 characters.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
