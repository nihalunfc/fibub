// Figure for src/blog/guides/scientific-calculator.md, made with the Scientific calculator's own parser
// (src/lib/everyday/sciparse.ts: evaluate, show).
// Run: node --experimental-transform-types scripts/blog-figures/scientific-calculator-guide.mjs
import fs from 'node:fs';
import { evaluate, show } from '../../src/lib/everyday/sciparse.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/scientific-calculator.md', import.meta.url);
const deg = { deg: true }, rad = { deg: false };
const ex = [['2+3*4^2', deg], ['-3^2', deg], ['(-3)^2', deg], ['2^3^2', deg], ['6/2(1+2)', deg], ['sin(45)', deg], ['asin(0.5)', deg], ['asin(0.5)', rad], ['nCr(10,3)', deg], ['nPr(10,3)', deg], ['c/(500e-9)', deg], ['0.1+0.2', deg]];
console.log(ex.map(([e, o]) => `${e} ${o.deg ? 'deg' : 'rad'} = ${show(evaluate(e, o))}`));
for (const [e, o] of [['tan(90)', deg], ['1/0', deg], ['171!', deg]]) { try { console.log(e, show(evaluate(e, o))); } catch (err) { console.log(e, 'refused:', err.message); } }

// Typing sin(x) for x = 0 to 360: what each angle mode returns for the same typed number.
const X = Array.from({ length: 181 }, (_, i) => i * 2);
const sin = (x, o) => +evaluate(`sin(${x})`, o).toFixed(6);
const fig = chart({
  title: 'The same keys, sin(x), in two angle modes', xLabel: 'Number typed inside sin( )', yLabel: 'Answer',
  series: [
    { name: 'Degrees mode', kind: 'line', x: X, y: X.map((x) => sin(x, deg)) },
    { name: 'Radians mode', kind: 'line', x: X, y: X.map((x) => sin(x, rad)), dash: '6 4' },
  ],
  xDomain: [0, 360], yDomain: [-1.1, 1.1], xTicks: [0, 45, 90, 180, 270, 360], yTicks: [-1, -0.5, 0, 0.5, 1], height: 250,
  desc: `sin(45) is ${show(evaluate('sin(45)', deg))} in degrees mode and ${show(evaluate('sin(45)', rad))} in radians mode; sin(90) is ${show(evaluate('sin(90)', deg))} and ${show(evaluate('sin(90)', rad))}.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'modes', figure(fig, 'sin(x) for every even number from 0 to 360, evaluated by the calculator\'s own parser in degrees mode and in radians mode. In radians the answer swings through a full cycle every 6.28, so a wrong mode gives a confident but wrong number.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
