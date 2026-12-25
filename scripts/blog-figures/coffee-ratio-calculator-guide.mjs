// Figure for src/blog/guides/coffee-ratio-calculator.md, made with the Coffee ratio calculator's own maths
// (src/lib/everyday/coffee-ratio-calculator.ts: METHODS, calc, SCA_G_PER_L).
// Run: node --experimental-transform-types scripts/blog-figures/coffee-ratio-calculator-guide.mjs
import fs from 'node:fs';
import { METHODS, calc, SCA_G_PER_L } from '../../src/lib/everyday/coffee-ratio-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/coffee-ratio-calculator.md', import.meta.url);
const say = (o) => `${o.coffee.toFixed(1)} g + ${o.water.toFixed(0)} ml, ${o.cups.toFixed(2)} cups, ${o.tbsp.toFixed(1)} tbsp, ${o.perL.toFixed(1)} g/L, ${o.strength}`;
console.log('french 1 L at 1:15:', say(calc({ method: 'french', ratio: 15, mode: 'water', value: 1000, cupMl: 240 })));
console.log('mug 350 ml at 1:17:', say(calc({ method: 'pour', ratio: 17, mode: 'cups', value: 1, cupMl: 350 })));
console.log('22 g at 1:17:', say(calc({ method: 'pour', ratio: 17, mode: 'coffee', value: 22, cupMl: 350 })));
console.log('cold 100 g at 1:8:', say(calc({ method: 'cold', ratio: 8, mode: 'coffee', value: 100, cupMl: 240 })));
console.log('SCA ratio 18.18:', say(calc({ method: 'pour', ratio: 18.18, mode: 'water', value: 500, cupMl: 240 })));

// Figure: grams of coffee per litre against the ratio, with the SCA Golden Cup band (55 g/L, plus or minus 10 %) and each method's starting ratio.
const R = Array.from({ length: 73 }, (_, i) => 6 + i * 0.25);
const perL = (r) => calc({ method: 'pour', ratio: r, mode: 'water', value: 1000, cupMl: 240 }).perL;
const brewed = METHODS.filter((m) => m.id !== 'espresso');
console.log(brewed.map((m) => `${m.name} 1:${m.ratio} -> ${perL(m.ratio).toFixed(1)} g/L`).join(' | '));
const fig = chart({
  title: 'Coffee per litre of water at each ratio', xLabel: 'Ratio, 1 : (ml of water per g of coffee)', yLabel: 'Coffee (g per litre)',
  series: [
    { name: 'g per litre', kind: 'line', x: R, y: R.map((r) => +perL(r).toFixed(2)), noLegend: true },
    { name: 'Method starting ratios', kind: 'dots', x: brewed.map((m) => m.ratio), y: brewed.map((m) => +perL(m.ratio).toFixed(1)), size: 4.5, colour: 'var(--c-tools)', noLegend: true },
  ],
  xDomain: [6, 24], yDomain: [0, 170], hlines: [{ y: SCA_G_PER_L, text: 'SCA Golden Cup, 55 g/L' }],
  bands: [{ x0: 1000 / (SCA_G_PER_L * 1.1), x1: 1000 / (SCA_G_PER_L * 0.9), text: '±10 %' }], height: 270,
  desc: `Grams of coffee per litre fall as the ratio number rises. Starting points: ${brewed.map((m) => `${m.name.split(' (')[0]} 1:${m.ratio} = ${perL(m.ratio).toFixed(0)} g/L`).join(', ')}.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'per-litre', figure(fig, 'Coffee per litre of water for ratios from 1:6 to 1:24, worked out with calc() from the Coffee ratio calculator. Dots are its starting ratios for cold brew (1:8), moka pot (1:10), AeroPress (1:14), French press (1:15) and pour-over (1:16); the shaded band is the SCA Golden Cup range. Espresso is left out because its ratio counts liquid out, not water in.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
