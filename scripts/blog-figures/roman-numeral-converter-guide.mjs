// Figure for src/blog/guides/roman-numeral-converter.md, made with the converter's own code
// (src/lib/roman/roman-numeral-converter.ts: toRoman, fromRoman).
// Run: node --experimental-transform-types scripts/blog-figures/roman-numeral-converter-guide.mjs
import fs from 'node:fs';
import { toRoman, fromRoman } from '../../src/lib/roman/roman-numeral-converter.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/roman-numeral-converter.md', import.meta.url);
const P = (n) => toRoman(n).plain;
console.log({ 1888: P(1888), len: P(1888).length, 1999: P(1999), 49: P(49), 444: P(444), 3888: P(3888), len3888: P(3888).length, 2026: P(2026), 25000: toRoman(25000).steps.map((s) => s.sym + (s.over ? '*' : '')).join(' '), 5: P(5), 12: P(12) });
console.log(['IL', 'IM', 'VX', 'IIX'].map((s) => 'error' in fromRoman(s)), fromRoman('MDCCCLXXXVIII').n, fromRoman('(XXV)').n);
// Longest numeral in each block of 100 (1-100, 101-200 ...) and which number it is.
const blocks = Array.from({ length: 40 }, (_, b) => { let best = 0, at = 0; for (let n = b * 100 + 1; n <= Math.min(3999, b * 100 + 100); n++) { const l = P(n).length; if (l > best) { best = l; at = n; } } return { b, best, at }; });
const ones = Array.from({ length: 100 }, (_, i) => i + 1);
const len1 = ones.map((n) => P(n).length);
let max = 0, maxAt = 0; for (let n = 1; n <= 3999; n++) if (P(n).length > max) { max = P(n).length; maxAt = n; }
console.log({ max, maxAt, blocks: blocks.map((x) => x.best).join(','), long88: len1[87] });
const svg = chart({
  title: 'Letters in each Roman numeral', xLabel: 'Number', yLabel: 'Letters',
  series: [{ name: '1 to 3,999: longest in each block of 100', kind: 'line', x: blocks.map((x) => x.b * 100 + 100), y: blocks.map((x) => x.best) },
    { name: 'Year 1888', noLegend: true, kind: 'dots', x: [1888, 3888], y: [P(1888).length, P(3888).length], size: 4, colour: 'var(--ink)' }],
  xDomain: [100, 4000], yDomain: [0, 16], yTicks: [0, 4, 8, 12, 16], height: 240,
  desc: `The longest numeral in each hundred goes from ${blocks[0].best} letters (88, LXXXVIII) up to ${max} letters (${maxAt}, ${P(maxAt)}); 1888 has ${P(1888).length}.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'length', figure(svg, 'The longest numeral in each block of 100 numbers from 1 to 3,999, counted letter by letter from toRoman(). The two dots are 1888 (13 letters) and 3888 (15 letters, the longest). Every hundred has a number ending in 88, which is why the line climbs in steps with the thousands and hundreds.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
