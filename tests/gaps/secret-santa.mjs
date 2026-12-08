import { eq, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/secret-santa.ts';
let seed = 7; const rand = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
let allOk = true;
for (let t = 0; t < 300; t++) {
  const n = 2 + (t % 9);
  const ex = n >= 5 ? [[0, 1], [2, 3]] : [];
  const r = L.draw(n, ex, rand);
  if (!r) { allOk = false; break; }
  const set = new Set(r);
  if (set.size !== n) allOk = false;
  r.forEach((v, i) => { if (v === i) allOk = false; for (const [a, b] of ex) if ((i === a && v === b) || (i === b && v === a)) allOk = false; });
}
ok(allOk, '300 draws are valid derangements and respect couples');
eq(L.draw(1, [], rand), null, 'one person cannot draw');
eq(L.draw(2, [[0, 1]], rand), null, 'two people who exclude each other have no draw');
eq(L.draw(3, [[0, 1], [0, 2]], rand), null, 'a person excluded from everyone has no draw');
const two = L.draw(2, [], rand); eq(two, [1, 0], 'two people swap');
const seen = new Set(); for (let t = 0; t < 200; t++) seen.add(L.draw(3, [], rand).join('')); eq(seen.size, 2, 'both 3-person derangements occur');
eq(L.parseNames('Asha, Ben\nCleo;  asha\n\n Dan  '), ['Asha', 'Ben', 'Cleo', 'Dan'], 'names parsed, duplicates dropped');
eq(L.duplicateNames('Asha\nasha'), ['asha'], 'duplicate reported');
const names = ['Asha', 'Ben', 'Cleo'];
eq(L.parseExclusions('Asha + Ben\nCleo - Zed', names), { pairs: [[0, 1]], unknown: ['Zed'] }, 'exclusions parsed');
const key = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8]);
const enc = L.encodeNote({ giver: 'Zoë', receiver: 'Asha', budget: '$20', note: 'Dec 20' }, key);
eq(L.decodeNote('#' + enc), { giver: 'Zoë', receiver: 'Asha', budget: '$20', note: 'Dec 20' }, 'link round-trips with unicode');
ok(!enc.includes('Asha'), 'name not visible in link');
eq(L.decodeNote('#k=zz&d=@@'), null, 'bad link gives null');
const r2 = L.encodeNote({ giver: 'A', receiver: 'B' }); ok(L.decodeNote(r2).receiver === 'B', 'random key link works');
