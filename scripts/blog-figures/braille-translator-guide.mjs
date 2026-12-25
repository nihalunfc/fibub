// Figures for src/blog/guides/braille-translator.md, made with the maths of the Braille translator
// (src/lib/everyday/braille-translator.ts: toBraille, fromBraille).
// Run: node --experimental-transform-types scripts/blog-figures/braille-translator-guide.mjs
import fs from 'node:fs';
import { toBraille, fromBraille } from '../../src/lib/everyday/braille-translator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/braille-translator.md', import.meta.url);
const cells = (s) => [...toBraille(s).braille].length;
const N = Array.from({ length: 11 }, (_, i) => i + 2); // word lengths 2 to 12
const word = (n, f) => f('abcdefghijkl'.slice(0, n));
const series = [
  { name: 'lower case', y: N.map((n) => cells(word(n, (w) => w))) },
  { name: 'Capitalised', y: N.map((n) => cells(word(n, (w) => w[0].toUpperCase() + w.slice(1)))) },
  { name: 'ALL CAPS', y: N.map((n) => cells(word(n, (w) => w.toUpperCase()))) },
  { name: 'digits', y: N.map((n) => cells('1234567890'.repeat(2).slice(0, n))) },
].map((s, i) => ({ ...s, kind: 'line', x: N, dash: i === 3 ? '4 3' : undefined }));
// every example round-trips
const rt = ['Room 12a', 'Tea 4.5, NASA!', 'Hello 42'].map((t) => fromBraille(toBraille(t).braille).braille === t);
console.log(JSON.stringify({ rt, extra: series.map((s) => s.y.map((v, i) => v - N[i])) }));
const fig = chart({
  title: 'Braille cells needed for a word of n characters', xLabel: 'Characters in the word', yLabel: 'Braille cells',
  series, xDomain: [2, 12], yDomain: [0, 15], height: 300,
  desc: 'A lower case word needs one cell per letter, a capitalised word one more, an ALL CAPS word two more, and a number one more than its digits.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'cells', figure(fig, 'Figure 1. Cells counted by toBraille() for made-up words and digit strings of 2 to 12 characters. Capitals and numbers cost extra indicator cells; the digit line sits one above the lower case line.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1), 'KB');
}
