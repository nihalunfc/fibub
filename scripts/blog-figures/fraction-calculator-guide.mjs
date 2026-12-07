// Figure for src/blog/guides/fraction-calculator.md, made with the Fraction calculator's own code (src/lib/everyday/fraction-calculator.ts).
// Run: node scripts/blog-figures/fraction-calculator-guide.mjs   (rechecks the worked example and rewrites the chart)
import fs from 'node:fs';
import { parse, calc, mixed, decimal, percent, str } from '../../src/lib/everyday/fraction-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/fraction-calculator.md', import.meta.url);
const P = (s) => parse(s);
const show = (r) => `${str(r.value)} | ${mixed(r.value)} | ${decimal(r.value).text} | ${percent(r.value)} | ${r.steps.join(' / ')}`;
console.log(show(calc(P('2 3/8'), '+', P('1 5/6'))));
console.log(show(calc(P('2 3/8'), '-', P('1 5/6'))));
console.log(show(calc(P('3 1/2'), '÷', P('3/4'))));
console.log(show(calc(P('2/3'), '×', P('9/10'))));
const q = P('0.2(7)'); console.log(str(q), percent(q));

// How long the repeating block of 1/n is, for n = 2 to 40, read from decimal()'s brackets (0 = the decimal ends).
const N = Array.from({ length: 39 }, (_, i) => i + 2);
const len = N.map((n) => { const t = decimal({ n: 1n, d: BigInt(n) }).text; const m = /\((\d+)\)/.exec(t); return m ? m[1].length : 0; });
console.log(N.map((n, i) => `${n}:${len[i]}`).join(' '));
const fig = chart({
  title: 'How many digits repeat in 1/n', xLabel: 'n (the bottom number)', yLabel: 'Digits in the repeating block',
  series: [{ name: 'Repeating block', kind: 'dots', x: N, y: len, size: 3.5 }],
  xDomain: [1, 41], yDomain: [0, 30], height: 260,
  desc: `1/n ends (no repeat) for n = ${N.filter((_, i) => !len[i]).join(', ')}. The longest repeating blocks up to 40 are for n = ${N.filter((_, i) => len[i] === Math.max(...len)).join(', ')} (${Math.max(...len)} digits); 1/7 repeats 6 digits and 1/24 just 1.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'repeat', figure(fig, 'For each fraction 1/n from 1/2 to 1/40, the length of the repeating block that decimal() puts in brackets. Dots on zero are fractions whose decimal ends (the bottom has only 2s and 5s as factors). Some short-looking fractions, like 1/17 and 1/29, repeat for 16 and 28 digits; the calculator shows the whole block instead of rounding.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
