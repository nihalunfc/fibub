// Figure for src/blog/guides/dyslexia-friendly-reader.md, made with the Dyslexia-friendly reader's own settings and helpers
// (src/lib/docs/dyslexia-friendly-reader.ts: DEFAULTS, TINTS, syllables, breakWords). Letter widths are the standard Helvetica
// metrics in pdf-lib, which match Arial (the reader's default font). Contrast uses the WCAG 2 formula.
// Run: node scripts/blog-figures/dyslexia-friendly-reader-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { DEFAULTS, TINTS, syllables, breakWords } from '../../src/lib/docs/dyslexia-friendly-reader.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/dyslexia-friendly-reader.md', import.meta.url);
const font = await (await PDFDocument.create()).embedFont(StandardFonts.Helvetica);
const w = (t) => font.widthOfTextAtSize(t, 1); // in em
// The reader's own sample text (Tool.astro SAMPLE), as one paragraph.
const SAMPLE = 'Reading can feel like hard work when letters crowd together. Wider spacing between letters, words and lines gives each shape room to be seen. A soft cream background is often kinder than bright white. Short lines, plain fonts and left aligned text help the eyes find the start of the next line.';
const zero = w('0'), avg = w(SAMPLE) / SAMPLE.length, spaceShare = SAMPLE.split(' ').length - 1;
// The page sets max-width in ch (the width of "0"); CSS letter-spacing is added after every character and word-spacing after every space.
const perLine = (width, letter, word) => (width * zero) / (avg + letter + (word * spaceShare) / SAMPLE.length);
const D = DEFAULTS;
const px = { letterGap: +(D.size * D.letter).toFixed(2), lineHeight: +(D.size * D.line).toFixed(1), lineWidth: Math.round(D.width * zero * D.size), wordGap: +((w(' ') + D.word + D.letter) * D.size).toFixed(1), ratio: +((w(' ') + D.word + D.letter) / D.letter).toFixed(1), charsAtDefault: +perLine(D.width, D.letter, D.word).toFixed(0), charsPlain: +perLine(D.width, 0, 0).toFixed(0) };
const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const contrast = Object.fromEntries(Object.entries(TINTS).map(([k, t]) => { const [a, b] = [lum(t.bg), lum(t.ink)].sort((x, y) => y - x); return [k, +((a + 0.05) / (b + 0.05)).toFixed(1)]; }));
console.log(JSON.stringify({ px, contrast, words: ['remember', 'important', 'understanding', 'yesterday', 'background'].map((x) => syllables(x).join('·')), line: breakWords('Remember the important information.', 'dots') }));

const ls = Array.from({ length: 41 }, (_, i) => i / 100);
const svg = chart({
  title: 'Characters that fit a "65 character" line as spacing grows', xLabel: 'Letter spacing (em)', yLabel: 'Characters per line',
  series: [
    { name: 'Word spacing 0.35 em (default)', kind: 'line', x: ls, y: ls.map((l) => +perLine(65, l, 0.35).toFixed(1)) },
    { name: 'Word spacing 0', kind: 'line', x: ls, y: ls.map((l) => +perLine(65, l, 0).toFixed(1)), dash: '5 4' },
  ],
  xDomain: [0, 0.4], yDomain: [30, 90], vlines: [{ x: D.letter, text: 'default 0.12' }], hlines: [{ y: 65, text: '65' }],
  desc: `With the default spacing about ${px.charsAtDefault} characters of ordinary text fit a line set to 65; with no extra spacing about ${px.charsPlain}.`, height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'line', figure(svg, 'Characters of the reader\'s sample text that fit on one line when Line length is 65 (the page measures it in "ch", the width of a zero in Arial), as letter spacing rises. Worked out from the reader\'s defaults and standard Arial-compatible letter widths.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
