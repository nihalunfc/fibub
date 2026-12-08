// Figure for src/blog/guides/rounding-calculator.md, made with the Rounding calculator's own code (src/lib/everyday/rounding-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/rounding-calculator-guide.mjs
import fs from 'node:fs';
import { roundNumber } from '../../src/lib/everyday/rounding-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/rounding-calculator.md', import.meta.url);
const R = (x, dp, m) => Number(roundNumber(x, { kind: 'dp', n: dp }, m).text);
console.log(R('2.675', 2, 'half-up'), R('2.675', 2, 'half-even'), R('2.665', 2, 'half-even'));
console.log(roundNumber('1250', { kind: 'place', e: 2 }, 'half-up').text, roundNumber('1250', { kind: 'place', e: 2 }, 'half-even').text, roundNumber('0.0045678', { kind: 'sf', n: 2 }, 'half-up').text, roundNumber('9.96', { kind: 'sf', n: 2 }, 'half-up').text);
// Round 0.5, 1.5, 2.5 ... to whole numbers and add up the error as more values are rounded.
const N = Array.from({ length: 20 }, (_, i) => i + 1), up = [], even = []; let a = 0, b = 0;
for (const n of N) { const t = `${n - 1}.5`; a += R(t, 0, 'half-up') - (n - 0.5); b += R(t, 0, 'half-even') - (n - 0.5); up.push(a); even.push(b); }
console.log(up.join(' '), '|', even.join(' '));
const fig = chart({
  title: 'Rounding halves: total error grows with half up', xLabel: 'How many halves have been rounded (0.5, 1.5, 2.5, ...)', yLabel: 'Total error after rounding', height: 280,
  series: [{ name: 'Half up', kind: 'line', x: N, y: up }, { name: 'Half to even', kind: 'line', x: N, y: even }],
  desc: `Rounding 0.5, 1.5, ..., 19.5 to whole numbers: half up adds 0.5 each time, reaching +${up.at(-1)}; half to even ends at ${even.at(-1)}.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'bias', figure(fig, 'Each value is exactly half way between two whole numbers. Half up always goes up, so the total error climbs by 0.5 each time; half to even alternates up and down, so the total stays within 0.5 of zero.'));
  fs.writeFileSync(ART, md); console.log('Chart', (fig.length / 1024).toFixed(1), 'KB');
}
