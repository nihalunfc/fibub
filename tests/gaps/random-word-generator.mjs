import { eq, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/random-word-generator.ts';
const W = ['cat', 'cot', 'cut', 'coat', 'taco', 'shit', 'slate', 'react', 'zebra', 'sex'];
eq(L.candidates(W, { minLen: 4, maxLen: 4 }), ['coat', 'taco'], 'length 4 only, blocked word removed');
eq(L.candidates(W, { minLen: 4, maxLen: 4, filter: false }), ['coat', 'taco', 'shit'], 'filter off keeps it');
eq(L.candidates(W, { starts: 'c' }), ['cat', 'cot', 'cut', 'coat'], 'starts with c');
eq(L.candidates(W, { ends: 'at' }), ['cat', 'coat'], 'ends with at');
eq(L.candidates(W, { contains: 'ra' }), ['zebra'], 'contains ra');
const r = L.pickWords(W, { count: 5, noRepeat: true }, (n) => 0);
eq(new Set(r.words).size, 5, 'no repeats gives 5 different words');
ok(!r.words.includes('shit') && !r.words.includes('sex'), 'blocked words never come back');
eq(L.pickWords(W, { count: 50, noRepeat: true, starts: 'c' }).words.length, 4, 'small pool returns fewer');
eq(L.pickWords(W, { count: 6, starts: 'z' }).words, Array(6).fill('zebra'), 'repeats allowed');
eq(L.pickWords(W, { starts: 'q' }).pool, 0, 'empty pool');
let bad = 0; for (let i = 0; i < 500; i++) { const v = L.secureInt(7); if (v < 0 || v > 6) bad++; }
eq(bad, 0, 'secureInt in range');
