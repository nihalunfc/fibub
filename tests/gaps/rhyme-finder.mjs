import { near, eq, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/rhyme-finder.ts';
const text = `;;; comment
cat K AE1 T
hat HH AE1 T
bat B AE1 T
bad B AE1 D
bag B AE1 G
cap K AE1 P
mat M AE1 T
tree T R IY1
sea S IY1
me M IY1
poem P OW1 AH0 M
poet P OW1 AH0 T
hello HH AH0 L OW1
below B IH0 L OW1
flow F L OW1
a AH0
a(2) EY1
banana B AH0 N AE1 N AH0
today T AH0 D EY1
`;
const d = L.parseDict(text);
const idx = L.buildIndex(d);
eq(d.get('a').length, 2, 'variants are merged under one word');
eq(d.has('comment'), false, 'comment lines skipped');
eq(L.syllablesOf(d.get('banana')[0]), 3, 'banana has 3 syllables');
eq(L.rhymePart(d.get('banana')[0]), ['AE', 'N', 'AH'], 'rhyme part starts at the last stressed vowel');
const r = L.findRhymes(idx, 'Cat');
eq(r.perfect, ['bat', 'hat', 'mat'], 'perfect rhymes of cat');
ok(r.near.includes('bad') && r.near.includes('cap') && !r.near.includes('cat'), 'near rhymes of cat include bad and cap');
eq(L.findRhymes(idx, 'tree').perfect, ['me', 'sea'], 'tree rhymes with sea and me');
eq(L.findRhymes(idx, 'hello').perfect, ['below', 'flow'], 'hello rhymes with below and flow');
eq(L.findRhymes(idx, 'zzz').found, false, 'unknown word not found');
eq([...L.groupBySyllables(d, ['cat', 'banana', 'poem', 'bat']).entries()], [[1, ['cat', 'bat']], [2, ['poem']], [3, ['banana']]], 'grouped by syllables');
eq(L.estimateSyllables('table'), 2, 'estimate table');
eq(L.estimateSyllables('make'), 1, 'estimate make');
eq(L.estimateSyllables('zorblax'), 2, 'estimate zorblax');
const c = L.countLines(d, 'Cat banana\nzorblax hat');
eq(c.lines.map((l) => l.syllables), [4, 3], 'line syllables');
eq(c.estimated, 1, 'one estimated word');
eq(c.lines[1].words[0].estimated, true, 'estimated word is marked');
