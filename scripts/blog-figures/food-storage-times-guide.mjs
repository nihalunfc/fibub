// Figure for src/blog/guides/food-storage-times.md, made with the Food storage times tool's own table and date maths
// (src/lib/everyday/food-storage-times.ts: FOODS, addDays, addMonths, fridgeText, freezerText).
// Run: node scripts/blog-figures/food-storage-times-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { FOODS, addDays, addMonths, fridgeText, freezerText } from '../../src/lib/everyday/food-storage-times.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/food-storage-times.md', import.meta.url);
const F = (id) => FOODS.find((f) => f.id === id);
// Worked example (our own dates).
const sal = F('fish-fatty'), soup = F('soup');
console.log(sal.name, fridgeText(sal), addDays('2026-12-10', sal.fr[0]), addDays('2026-12-10', sal.fr[1]), freezerText(sal), addMonths('2026-12-10', sal.fz[0]), addMonths('2026-12-10', sal.fz[1]));
console.log(soup.name, fridgeText(soup), addDays('2026-12-31', soup.fr[0]), addMonths('2026-12-31', soup.fz[0]), addMonths('2026-12-31', soup.fz[1]));

// Figure: fridge days, shortest and longest, for a spread of foods from the tool's table.
const ids = ['mince-red', 'chicken-parts', 'fish-lean', 'sausage', 'steak', 'cooked-meat', 'rice', 'lunchmeat', 'milk', 'bacon', 'yogurt', 'eggs'];
const list = ids.map(F);
const short = (n) => n.replace(/, raw$/, '').replace(' (cod, haddock)', '').replace('Chicken or turkey pieces', 'Chicken pieces').replace('Ground beef, pork or lamb', 'Raw mince').replace('Beef, veal or lamb steaks', 'Steaks').replace('Cooked meat and poultry', 'Cooked meat').replace('Cooked rice or pasta', 'Cooked rice').replace('Lunch meat, opened', 'Lunch meat').replace('Eggs, fresh in the shell', 'Eggs in shell').replace('Lean fresh fish', 'Fresh fish').replace('Fresh sausage', 'Sausage');
const x = list.map((_, i) => i + 1);
const fig = chart({
  title: 'Days in the fridge at 4 °C (40 °F) or colder', xLabel: '', yLabel: 'Days (log scale)',
  series: [
    { name: 'Shortest', kind: 'dots', size: 4, x, y: list.map((f) => Math.log10(f.fr[0])) },
    { name: 'Longest', kind: 'dots', size: 4, x, y: list.map((f) => Math.log10(f.fr[1])) },
  ],
  xDomain: [0.5, list.length + 0.5], xTicks: x, xFmt: (t) => '', yTicks: [0, Math.log10(3), Math.log10(7), Math.log10(14), Math.log10(35)], yFmt: (t) => String(Math.round(10 ** t)),
  yDomain: [-0.05, Math.log10(40)], height: 260,
  desc: 'Fridge times from the tool table: raw mince, poultry, fish and sausage 1 to 2 days; steaks 3 to 5; cooked meat, rice and opened lunch meat 3 to 4 or 3 to 5; milk and bacon 7; yogurt 7 to 14; eggs 21 to 35 days.',
});
// Put each food's name under its column (the chart's own tick labels are left blank): grow the picture by 56 units
// at the bottom for the slanted names and move the fibub.com mark to the new bottom corner.
const H0 = +fig.match(/viewBox="0 0 560 (\d+)/)[1], H1 = H0 + 56;
const names = list.map((f, i) => `<text transform="translate(${(58 + ((i + 1 - 0.5) / list.length) * (560 - 58 - 14)).toFixed(1)} ${H0 - 46 + 14}) rotate(-35)" text-anchor="end" style="fill:var(--muted);font-size:11px">${short(f.name)}</text>`).join('');
const labelled = fig.replace(`viewBox="0 0 560 ${H0}"`, `viewBox="0 0 560 ${H1}"`).replace(/(class="fibub-mark" x="[\d.]+" y=")[\d.]+/, `$1${H1 - 6}`).replace('</svg>', names + '</svg>');
console.log(list.map((f) => short(f.name)).join(' | '));
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'fridge', figure(labelled, 'Figure 1. Fridge times from the tool\'s own table (fibub\'s wording of the USDA and FDA charts), shortest and longest, on a log scale. Raw ground and fresh foods sit at 1 to 2 days; cooked leftovers at 3 to 4; cured, sealed or acidic foods keep longer. A guide, not a promise.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (labelled.length / 1024).toFixed(1) + ' KB');
