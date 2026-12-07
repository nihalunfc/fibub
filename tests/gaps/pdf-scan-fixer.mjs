import { near, eq, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/pdf-scan-fixer.ts';
// 3 sheets: fronts 1,3,5 scanned first, then backs flipped over so they come out 6,4,2
eq(L.interleave([1, 3, 5], [6, 4, 2], true).order, [1, 2, 3, 4, 5, 6], 'reversed backs interleave');
eq(L.interleave([1, 3, 5], [2, 4, 6], false).order, [1, 2, 3, 4, 5, 6], 'plain backs interleave');
eq(L.interleave([1, 3], [4], false).note.length > 0, true, 'count mismatch noted');
const s = L.splitOnePdf(6);
eq(s.fronts.map((r) => r.index), [0, 1, 2], 'fronts are first half');
eq(s.backs.map((r) => r.index), [3, 4, 5], 'backs are second half');
ok(L.splitOnePdf(5).note.includes('odd'), 'odd page count noted');
const white = new Uint8Array(100 * 100).fill(255);
near(L.inkCoverage(white, 100, 100), 0, 1e-9, 'white page has no ink');
const text = new Uint8Array(100 * 100).fill(255);
for (let y = 40; y < 50; y++) for (let x = 20; x < 80; x++) text[y * 100 + x] = 0; // 600 dark pixels
near(L.inkCoverage(text, 100, 100, 160, 0), 0.06, 1e-9, '6% ink');
ok(L.isBlank(L.inkCoverage(white, 100, 100), 0.5) && !L.isBlank(0.06, 0.5), 'blank threshold');
const edge = new Uint8Array(100 * 100).fill(255); for (let y = 0; y < 100; y++) edge[y * 100] = 0;
near(L.inkCoverage(edge, 100, 100), 0, 1e-9, 'scanner edge shadow ignored');
eq(L.fnv1a([97]), 'e40c292c', 'FNV-1a of "a"');
const a = L.pageHash(text, 100, 100), b = L.pageHash(text.slice(), 100, 100), c = L.pageHash(white, 100, 100);
ok(a === b && a !== c, 'same picture same hash');
eq(L.findDuplicates([a, c, b, c]), [2, 3], 'later copies flagged');
eq(Array.from(L.lumaOf([255, 0, 0, 255])), [76], 'luma of red');
