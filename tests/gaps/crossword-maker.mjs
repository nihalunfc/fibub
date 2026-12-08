import { eq, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/crossword-maker.ts';
const e = L.parseEntries('planet: world that orbits a star\nmoon, natural satellite\nstar - burning ball of gas\nRocket\ncomet: icy visitor with a tail\nsolar: of the sun\norbit: path around a body\nplanet: duplicate');
eq(e.length, 7, 'duplicates dropped'); eq(e[0], { word: 'PLANET', clue: 'world that orbits a star' }, 'colon clue'); eq(e[1].clue, 'natural satellite', 'comma clue'); eq(e[3], { word: 'ROCKET', clue: '' }, 'word without a clue');
const l = L.build(e, 1);
eq(L.validate(l), [], 'layout is valid: every run is one word, words read back, numbering in order');
ok(l.slots.length + l.unplaced.length === 7, 'every word is placed or listed as unplaced');
ok(l.slots.length >= 6, 'at least six of seven words cross into one grid');
// every word after the first crosses another word
const cross = (s) => { let n = 0; for (let i = 0; i < s.word.length; i++) { const r = s.r + (s.across ? 0 : i), c = s.c + (s.across ? i : 0); const other = l.slots.some((o) => o !== s && o.across !== s.across && (o.across ? o.r === r && c >= o.c && c < o.c + o.word.length : o.c === c && r >= o.r && r < o.r + o.word.length)); if (other) n++; } return n; };
ok(l.slots.every((s) => cross(s) >= 1), 'all placed words cross at least one other word');
const small = L.build(L.parseEntries('cat: pet\nact: do\ntea: drink'), 3); eq(L.validate(small), [], 'small puzzle valid');
const ng = L.numberGrid(small); eq(ng.flat().filter((n) => n > 0).length >= 1, true, 'numbers appear');
const a = L.build(e, 5), b = L.build(e, 5); eq(JSON.stringify(a.cells), JSON.stringify(b.cells), 'same seed same layout');
// hand check: CAT across with ACT down from the A
const two = L.build(L.parseEntries('cat: x\nact: y'), 1); eq(two.slots.length, 2, 'two words that share letters cross'); eq(two.slots[0].num, 1, 'first number is 1');
const lone = L.build(L.parseEntries('abc: x\nxyz: y'), 1); eq(lone.unplaced.length, 1, 'a word with no shared letter is listed as not fitting');
let all = true; for (let s = 1; s <= 25; s++) { const q = L.build(e, s, 10); if (L.validate(q).length) all = false; } ok(all, 'valid for 25 seeds');
