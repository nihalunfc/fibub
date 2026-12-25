import { eq, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/word-search-maker.ts';
eq(L.cleanWords('Cat, dog\nCAT\nélan vital\na'), ['CAT', 'DOG', 'ELANVITAL'], 'words cleaned, de-duplicated, single letters dropped');
const all = { across: true, down: true, diagonal: true, backwards: true };
const words = L.cleanWords('planet\nmoon\nstar\ncomet\ngalaxy\norbit\nsolar\nlunar\nvenus\nmars');
const p = L.generate(words, 12, all, 2026);
eq(p.unplaced, [], 'all ten words fit in 12x12'); eq(p.placed.length, 10, 'ten placed');
ok(p.placed.every((x) => L.readBack(p, x) === x.word), 'every word reads back from the grid');
ok(p.grid.every((row) => row.length === 12 && row.every((ch) => /^[A-Z]$/.test(ch))), 'grid is full of capital letters');
eq(JSON.stringify(L.generate(words, 12, all, 2026).grid), JSON.stringify(p.grid), 'same seed gives the same puzzle');
ok(JSON.stringify(L.generate(words, 12, all, 7).grid) !== JSON.stringify(p.grid), 'different seed gives a different puzzle');
const fw = L.generate(['ABCDE', 'FGHIJ'], 6, { across: true, down: false, diagonal: false, backwards: false }, 1);
ok(fw.placed.every((x) => x.dr === 0 && x.dc === 1), 'across only: all words run left to right');
const dw = L.generate(['ABCDE', 'FGHIJ', 'KLMNO'], 8, { across: true, down: true, diagonal: false, backwards: false }, 3);
ok(dw.placed.every((x) => x.dr >= 0 && x.dc >= 0 && (x.dr === 0 || x.dc === 0)), 'no diagonals, no backwards when off');
const small = L.generate(['ABCDEFGHIJ', 'XY'], 5, all, 1); eq(small.unplaced, ['ABCDEFGHIJ'], 'a word longer than the grid is reported');
// crossing words must agree on shared letters; fill a tight grid
const tight = L.generate(L.cleanWords('tree\nteen\nrent\nnet\nten'), 4, all, 5); ok(tight.placed.every((x) => L.readBack(tight, x) === x.word), 'crossing words share letters correctly');
let clean = true; for (let s = 1; s <= 60; s++) { const q = L.generate(['AB', 'CD'], 15, all, s); const lk = Array.from({ length: 15 }, () => Array(15).fill(false)); for (const x of q.placed) for (const [r, c] of L.cellsOf(x)) lk[r][c] = true; if (L.findAvoid(q.grid, 15, lk).length) clean = false; }
ok(clean, 'no avoided words left in the filler across 60 seeds');
