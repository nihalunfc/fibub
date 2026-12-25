// Figures for src/blog/discoveries/hybrid-cipher-worked-example-is-plain-vigenere.md, made with the maths of
// the Cipher lab (src/lib/sci/cipher.ts: vigenere, caesar, letterCounts, indexOfCoincidence).
// Run: node scripts/blog-figures/hybrid-cipher-worked-example-is-plain-vigenere.mjs
import fs from 'node:fs';
import { vigenere, caesar, keyShifts, letterCounts, indexOfCoincidence, railPattern } from '../../src/lib/sci/cipher.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/hybrid-cipher-worked-example-is-plain-vigenere.md', import.meta.url);

// ---------------------------------------------------------------------------
// The paper: Subbarayudu Y, Vijendar Reddy G, Shankar M, Ven M, Abhilash PK, Sehgal A (2024),
// "Cipher Craft: Design and Analysis of Advanced Cryptographic Techniques for Secure Communication Systems",
// MATEC Web of Conferences 392: 01112, doi:10.1051/matecconf/202439201112, CC BY 4.0.
// The three stated worked examples, typed in from its text.
const EX = { plain: 'SECURITY', key: 'LIONLION', cipher: 'DMQHCQHL' };
const EX53 = { plain: 'P', keyword: 'KEY', claimed: ['Z', 'D', 'I'] };

const letters = (s) => [...s.toUpperCase()].filter((c) => c >= 'A' && c <= 'Z');
const shiftOf = (p, c) => (c.charCodeAt(0) - p.charCodeAt(0) + 26) % 26;

// Check 1: does plain Vigenere reproduce the published ciphertext?
const ours = vigenere(EX.plain, EX.key);
const impliedShifts = letters(EX.cipher).map((c, i) => shiftOf(letters(EX.plain)[i], c));
const keyStream = keyShifts(EX.key);

// Check 2: the Section 5.3 example. Shifts implied by the three claimed outputs, against the keyword's own.
const claimedShifts = EX53.claimed.map((c) => shiftOf(EX53.plain, c));
const keywordShifts = keyShifts(EX53.keyword);
const vigOut = keywordShifts.map((s) => caesar(EX53.plain, s));

// ---------------------------------------------------------------------------
// Check 3: what the keyword is worth. OUR plaintext (written for this article, not the paper's), enciphered
// with the paper's own key, then measured with the tool's index of coincidence.
const PLAIN = `A timetable is a promise about time, and the people who read one care less about the
average wait than about the worst wait. When a route runs every twelve minutes the longest gap matters more
than the mean, because the longest gap is what a rider remembers after standing in the rain. Planners who
measure only the average headway therefore flatter their own service, and the gap between the two numbers
grows with every missed departure. The honest figure to publish is the spread, not the centre, and the
cheapest way to find the spread is to count arrivals at the stop for a whole week rather than to model them.
Riders already know this, which is why they arrive early for a service they do not trust and late for one
they do. The same arithmetic decides how many buses a route needs, how long a driver waits at the end of the
line and whether a connection can be guaranteed at all.`;
const PL = letters(PLAIN).join('');
const CT = vigenere(PL, EX.key);
const ENGLISH = 0.0667, RANDOM = 1 / 26;

// Average index of coincidence of the m columns, for m = 1 to 14. A peak marks a multiple of the key period.
function columnIoc(text, m) {
  const cols = Array.from({ length: m }, () => []);
  [...text].forEach((c, i) => cols[i % m].push(c));
  const ioc = cols.map((col) => indexOfCoincidence(letterCounts(col.join(''))));
  return ioc.reduce((s, v) => s + v, 0) / m;
}
const MS = Array.from({ length: 14 }, (_, i) => i + 1);
const colIoc = MS.map((m) => columnIoc(CT, m));

// Whole-text index of coincidence for keys of several lengths (our keys, one letter repeated at random),
// against the textbook expectation 1/m x 0.0667 + (m-1)/m x 0.0385.
const rng = (s) => () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
const rnd = rng(7);
const randKey = (m) => Array.from({ length: m }, () => String.fromCharCode(65 + Math.floor(rnd() * 26))).join('');
const EXPECT = (m) => (1 / m) * ENGLISH + ((m - 1) / m) * 0.0385;
const wholeIoc = MS.map((m) => {
  const runs = Array.from({ length: 12 }, () => indexOfCoincidence(letterCounts(vigenere(PL, randKey(m)))));
  return runs.reduce((s, v) => s + v, 0) / runs.length;
});
const iocPlain = indexOfCoincidence(letterCounts(PL));
const iocCaesar = indexOfCoincidence(letterCounts(caesar(PL, 3)));
const iocLion = indexOfCoincidence(letterCounts(CT));

const f = (x, d = 4) => Number(x.toFixed(d));
console.log('published example:', EX.plain, '+', EX.key, '->', ours, '| paper says', EX.cipher, '| match', ours === EX.cipher);
console.log('implied shifts', impliedShifts.join(','), 'vs key stream', keyStream.join(','), '| equal', impliedShifts.join() === keyStream.join());
console.log('Section 5.3: keyword', EX53.keyword, 'shifts', keywordShifts.join(','), '-> Vigenere gives', vigOut.join(','), '| paper claims', EX53.claimed.join(','), '| shifts those imply', claimedShifts.join(','));
console.log('our plaintext:', PL.length, 'letters. IoC plain', f(iocPlain, 5), 'Caesar 3', f(iocCaesar, 5), 'Vigenere LIONLION', f(iocLion, 5), 'random', f(RANDOM, 5));
console.log('column IoC by assumed key length:', MS.map((m, i) => `${m}:${f(colIoc[i], 4)}`).join(' '));
console.log('whole-text IoC, random keys:', MS.map((m, i) => `${m}:${f(wholeIoc[i], 4)}`).join(' '));
console.log('rail pattern of 12 at 3 rails:', railPattern(12, 3).join(''));

// ---------------------------------------------------------------------------
const c1 = chart({
  title: 'The published example applies the keyword and nothing else',
  xLabel: 'Letter position in SECURITY', yLabel: 'Shift applied (letters)',
  desc: 'The shift between each plaintext letter and the published ciphertext letter, against the shifts the keyword LION gives. The two step lines lie on top of each other at all eight positions.',
  yDomain: [0, 20],
  xTicks: MS.slice(0, 8),
  series: [
    { name: 'Implied by the published ciphertext', x: impliedShifts.map((_, i) => i + 1), y: impliedShifts, kind: 'step' },
    { name: 'Keyword LION repeated', x: keyStream.map((_, i) => i + 1), y: keyStream, kind: 'dots', size: 4 },
  ],
});

const c2 = chart({
  title: 'An eight-letter key worth four letters',
  xLabel: 'Assumed key length', yLabel: 'Average index of coincidence',
  desc: 'Average index of coincidence of the columns, against assumed key length, for our own English text enciphered with the paper key LIONLION. The value jumps to English level first at four, and again at eight and twelve.',
  xTicks: MS,
  series: [{ name: 'Columns of the ciphertext', x: MS, y: colIoc, kind: 'line' },
           { name: 'Columns of the ciphertext', x: MS, y: colIoc, kind: 'dots', size: 3, noLegend: true }],
  hlines: [{ y: ENGLISH, text: 'English 0.0667' }, { y: RANDOM, text: 'random 0.0385' }],
});

const c3 = chart({
  title: 'How fast a longer keyword flattens the letters',
  xLabel: 'Key length (letters)', yLabel: 'Index of coincidence of the whole text',
  desc: 'Index of coincidence of the whole ciphertext against key length, averaged over twelve random keys of each length, with the textbook expectation drawn through it. A four-letter key still leaves the text well above random.',
  xTicks: MS,
  series: [
    { name: 'Measured by the tool', x: MS, y: wholeIoc, kind: 'dots', size: 3.2 },
    { name: 'Textbook expectation', x: MS, y: MS.map(EXPECT), kind: 'line', colour: 'var(--muted)', dash: '4 4' },
  ],
  hlines: [{ y: iocPlain, text: 'plain text' }, { y: RANDOM, text: 'random 0.0385' }],
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'shifts', figure(c1, 'Figure 1. The shift between each letter of the published plaintext and the published ciphertext (step line), against the shifts the keyword LION gives (dots). They agree at all eight positions, so whatever the extra stages of the proposed cipher are, this example applies a net extra shift of zero.'));
md = inject(md, 'ioc', figure(c2, 'Figure 2. Average index of coincidence of the columns of our own English text enciphered with the paper’s key, against assumed key length, measured with the Cipher lab’s own function. The first jump is at four, not eight: the eight-letter key repeats LION twice and is worth a four-letter key.'));
md = inject(md, 'flatten', figure(c3, 'Figure 3. Index of coincidence of the whole ciphertext against key length, averaged over twelve random keys at each length, with the textbook expectation. Our plaintext and the random level are marked.'));
fs.writeFileSync(ART, md);
console.log('charts written into', ART.pathname);
