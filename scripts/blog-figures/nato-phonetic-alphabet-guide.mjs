// Figure for src/blog/guides/nato-phonetic-alphabet.md. The spelling logic lives only inside
// src/tools/nato-phonetic-alphabet/Tool.astro (update()), so the word lists and the loop below are copied from it line for line.
// Run: node scripts/blog-figures/nato-phonetic-alphabet-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/nato-phonetic-alphabet.md', import.meta.url);
// --- copied from Tool.astro ---
const L = 'Alfa Bravo Charlie Delta Echo Foxtrot Golf Hotel India Juliett Kilo Lima Mike November Oscar Papa Quebec Romeo Sierra Tango Uniform Victor Whiskey X-ray Yankee Zulu'.split(' ');
const D = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
const DI = ['Zero', 'Wun', 'Too', 'Tree', 'Fower', 'Fife', 'Six', 'Seven', 'Ait', 'Niner'];
function spell(raw, icao) {
  const t = raw.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss');
  const dg = icao ? DI : D;
  const items = []; let skipped = 0;
  for (const ch of t) {
    const u = ch.toUpperCase();
    if (u >= 'A' && u <= 'Z' && u.length === 1) items.push({ c: u, w: L[u.charCodeAt(0) - 65] });
    else if (ch >= '0' && ch <= '9') items.push({ c: ch, w: dg[+ch] });
    else if (/\s/.test(ch)) { if (items.length && !items[items.length - 1].sp) items.push({ c: '', w: '(space)', sp: true }); }
    else if (ch === '.') items.push({ c: '.', w: 'Stop' });
    else if (ch === '-') items.push({ c: '-', w: 'Dash' });
    else if (ch === ',') items.push({ c: ',', w: 'Comma' });
    else skipped++;
  }
  while (items.length && items[items.length - 1].sp) items.pop();
  return { line: items.filter((i) => !i.sp).map((i) => i.w).join(' '), words: items.filter((i) => !i.sp).length, skipped };
}
// --- end of copy ---
for (const [s, i] of [['QX7-49B', false], ['QX7-49B', true], ['Nguyễn', false], ['ana@mail.ca', false]]) console.log(s, i, spell(s, i));

// Figure: syllables in each letter's code word (our own count of the ICAO words as usually said in English).
const SYL = { Alfa: 2, Bravo: 2, Charlie: 2, Delta: 2, Echo: 2, Foxtrot: 2, Golf: 1, Hotel: 2, India: 3, Juliett: 3, Kilo: 2, Lima: 2, Mike: 1, November: 3, Oscar: 2, Papa: 2, Quebec: 2, Romeo: 3, Sierra: 3, Tango: 2, Uniform: 3, Victor: 2, Whiskey: 2, 'X-ray': 2, Yankee: 2, Zulu: 2 };
const x = L.map((_, i) => i + 1);
const mean = (L.reduce((a, w) => a + SYL[w], 0) / 26);
const fig = chart({
  title: 'Letters and syllables in each code word, A to Z', xLabel: 'Letter', yLabel: 'Count',
  series: [
    { name: 'Letters (from the tool\'s word list)', kind: 'dots', size: 3.5, x, y: L.map((w) => w.replace('-', '').length) },
    { name: 'Syllables (our count)', kind: 'dots', size: 4, x, y: L.map((w) => SYL[w]) },
  ],
  xDomain: [0.5, 26.5], xTicks: x, xFmt: (t) => String.fromCharCode(64 + t), yDomain: [0, 9], yTicks: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], height: 250,
  desc: `Code words have 4 to 8 letters but almost all have 2 syllables; Golf and Mike have 1; India, Juliett, November, Romeo, Sierra and Uniform have 3. The mean is ${mean.toFixed(2)} syllables.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'syllables', figure(fig, `Figure 1. Letters in the 26 code words the tool uses, counted from its word list, and syllables, our own count of the usual English pronunciation. However long the spelling, two syllables is the norm, giving each word a clear rhythm that survives a noisy line. Mean syllables ${mean.toFixed(2)}.`));
fs.writeFileSync(ART, md);
console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB', mean);
