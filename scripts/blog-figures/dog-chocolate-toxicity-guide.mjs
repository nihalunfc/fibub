// Figure for src/blog/guides/dog-chocolate-toxicity.md, from src/lib/everyday/dog-chocolate-toxicity.ts.
// Run: node --experimental-transform-types scripts/blog-figures/dog-chocolate-toxicity-guide.mjs
import fs from 'node:fs';
import { dose, type, band } from '../../src/lib/everyday/dog-chocolate-toxicity.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/dog-chocolate-toxicity.md', import.meta.url);
console.log(dose(40, 5, 160), dose(40, 20, 160), dose(40, 5, 64), band(dose(40, 5, 160)).id);
const KG = Array.from({ length: 36 }, (_, i) => 2 + i);
const line = (id, name, dash) => ({ name, kind: 'line', dash, x: KG, y: KG.map((k) => +Math.min(dose(50, k, type(id).mgPerOz), 150).toFixed(1)) });
const fig = chart({
  title: 'Dose from 50 g of chocolate by dog weight', xLabel: 'Dog weight (kg)', yLabel: 'Methylxanthines (mg/kg)',
  series: [line('milk', 'Milk', '5 4'), line('dark', 'Dark'), line('baking', 'Baking')],
  hlines: [{ y: 20, text: '20: mild signs reported' }, { y: 60, text: '60: seizures reported' }],
  xDomain: [2, 37], yDomain: [0, 150], height: 300,
  desc: 'The same 50 g gives a far bigger dose for a small dog, and baking chocolate is several times stronger than milk.',
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'choc', figure(fig, 'Dose in mg per kg from dose() in src/lib/everyday/dog-chocolate-toxicity.ts for 50 g of milk (64 mg/oz), dark (160) and baking chocolate (440), cut off at 150. Levels from the Merck Veterinary Manual. Not a safe-amount chart: no amount is safe to assume, so call your vet or a pet poison line.'));
fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
