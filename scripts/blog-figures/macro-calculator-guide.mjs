// Figure for src/blog/guides/macro-calculator.md, made with the Macro calculator's own maths (src/lib/health/macros.ts: macros).
// Run: node --experimental-transform-types scripts/blog-figures/macro-calculator-guide.mjs
import fs from 'node:fs';
import { macros } from '../../src/lib/health/macros.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/macro-calculator.md', import.meta.url);
const ravi = { kcal: 2400, weightKg: 82, proteinPerKg: 1.8, fatPct: 25, meals: 4, snacks: 2, snackPct: 10 };
const r = macros(ravi);
console.log(JSON.stringify({ total: r.total, rows: r.rows, pct: [r.proteinPct, r.fatPct, r.carbPct], err: r.error }));
console.log(macros({ ...ravi, kcal: 1300, weightKg: 100, proteinPerKg: 2.2, fatPct: 35 }).error, macros({ ...ravi, weightKg: 180 * 0.45359237 }).total.p);

const G = Array.from({ length: 15 }, (_, i) => +(0.8 + i * 0.1).toFixed(1));
const at = (g) => macros({ ...ravi, proteinPerKg: g }).total;
const fig = chart({
  title: 'Ravi\'s day at 2,400 calories: what the protein setting moves', xLabel: 'Protein setting (g per kg)', yLabel: 'Grams a day',
  series: [
    { name: 'Carbs', kind: 'line', x: G, y: G.map((g) => +at(g).c.toFixed(1)) },
    { name: 'Protein', kind: 'line', x: G, y: G.map((g) => +at(g).p.toFixed(1)), dash: '6 4' },
    { name: 'Fat', kind: 'line', x: G, y: G.map((g) => +at(g).f.toFixed(1)), dash: '2 3' },
  ],
  xDomain: [0.8, 2.2], yDomain: [0, 450], vlines: [{ x: 1.8, text: '1.8' }], height: 260,
  desc: `For 82 kg at 2,400 calories and 25% fat, protein goes from ${at(0.8).p.toFixed(1)} g to ${at(2.2).p.toFixed(1)} g and carbs fall from ${at(0.8).c.toFixed(1)} g to ${at(2.2).c.toFixed(1)} g; fat stays at ${at(1.8).f.toFixed(1)} g.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'protein', figure(fig, 'Daily grams from the tool\'s macros() for Ravi (82 kg, 2,400 calories, 25% fat) at every protein setting from 0.8 to 2.2 g/kg. Each extra gram of protein takes the place of exactly one gram of carbs, because both are 4 calories. An estimate, not medical advice.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
