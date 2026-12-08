// Figure for src/blog/guides/bill-of-sale-maker.md, from src/lib/everyday/bill-of-sale-vin.ts (VIN_WEIGHTS, vinCheck).
// Run: node --experimental-transform-types scripts/blog-figures/bill-of-sale-maker-guide.mjs
import fs from 'node:fs';
import { VIN_WEIGHTS, vinCheck } from '../../src/lib/everyday/bill-of-sale-vin.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/bill-of-sale-maker.md', import.meta.url);
const P = VIN_WEIGHTS.map((_, i) => i + 1);
// What a one-character typo does: change each position of a valid VIN to the next digit and count how many are caught.
const VIN = '1M8GDM9AXKP042788';
const caught = P.map((p) => {
  const ch = VIN[p - 1]; const rep = /\d/.test(ch) ? String((+ch + 1) % 10) : ch === 'A' ? 'B' : 'A';
  const t = VIN.slice(0, p - 1) + rep + VIN.slice(p);
  return vinCheck(t).state === 'mismatch' || p === 9 ? 1 : 0;
});
console.log(VIN_WEIGHTS.join(','), vinCheck(VIN).state, caught.join(','), caught.reduce((a, b) => a + b));
const fig = chart({
  title: 'How much each VIN position counts', xLabel: 'Position in the VIN (1 to 17)', yLabel: 'Weight',
  series: [{ name: 'Weight in the check sum', kind: 'dots', x: P, y: VIN_WEIGHTS, size: 4 }],
  xDomain: [1, 17], yDomain: [0, 11], xTicks: [1, 3, 5, 7, 9, 11, 13, 15, 17], yTicks: [0, 2, 4, 6, 8, 10], height: 280,
  desc: 'Weights used by the VIN check: 8 7 6 5 4 3 2 10 0 9 8 7 6 5 4 3 2. Position 9, the check digit itself, has weight 0.',
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'main', figure(fig, `The weights in VIN_WEIGHTS. Position 9 is the check digit and has weight 0, so it never counts toward its own sum. Changing any one other character of the sample VIN (${VIN}) to a nearby digit or letter makes vinCheck() report a mismatch in ${caught.reduce((a, b) => a + b) - 1} of the 16 other positions.`));
fs.writeFileSync(ART, md);
