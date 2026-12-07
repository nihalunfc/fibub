// Figures for src/blog/discoveries/menstrual-products-cost-table-cups-28-a-year-is-one-cup-not-a-yearly-cost.md, made with
// the Cost per use calculator's own arithmetic (the read() function in src/tools/cost-per-use-calculator/Tool.astro,
// copied below line for line minus the DOM reads, because the tool keeps its maths inside the page).
// Run: node scripts/blog-figures/menstrual-products-cost-table-cups-28-a-year-is-one-cup-not-a-yearly-cost.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/discoveries/menstrual-products-cost-table-cups-28-a-year-is-one-cup-not-a-yearly-cost.md', import.meta.url);

// From src/tools/cost-per-use-calculator/Tool.astro, read(): p = price, u = times used, w = per (52 week, 12 month,
// 1 year), y = years kept, r = resale value, up = upkeep a year.
const cpu = ({ p, u, w, y, r = 0, up = 0 }) => {
  const uses = u * w * y, total = p + up * y - r;
  return { total, uses, per: total / uses, perYear: total / y, perMonth: total / y / 12 };
};

// Paper: Potter K, Beal-Stahl J (2024), Front. Reprod. Health 6: 1364698, Table 1 (CC BY).
// Footnote a: 5 days a period, 12 periods a year. Footnote b: 456 periods a lifetime (= 38 years x 12).
const YEARS = 456 / 12;
const T = [
  { k: 'Pads', year: 64, life: 2420, reuse: false },
  { k: 'Tampons', year: 71, life: 2684, reuse: false },
  { k: 'Discs, disposable', year: 158, life: 5990, reuse: false },
  { k: 'Underwear, disposable', year: 178, life: 6772, reuse: false },
  { k: 'Underwear, reusable', year: 21, life: 802, reuse: true },
  { k: 'Discs, reusable', year: 29, life: 232, reuse: true },
  { k: 'Cups', year: 28, life: 228, reuse: true },
];
console.log('years in 456 periods at 12 a year:', YEARS, '; periods in 38 years of 28-day cycles:', (38 * 365.25 / 28).toFixed(1), '(', (365.25 / 28).toFixed(2), 'a year )');
for (const t of T) {
  const a = cpu({ p: t.life, u: 12, w: 1, y: YEARS }); // the printed lifetime cost as one price, used 12 times a year
  const b = cpu({ p: 0, up: t.year, u: 12, w: 1, y: YEARS }); // the printed yearly cost as upkeep, kept 38 years
  const lo = (t.year - 0.5) * YEARS, hi = (t.year + 0.5) * YEARS;
  console.log(t.k.padEnd(22), 'lifetime/38 =', a.perYear.toFixed(2), '| year x 38 =', b.total.toFixed(0), `(budget ${lo.toFixed(0)}-${hi.toFixed(0)})`, '| diff', (b.total - t.life).toFixed(0), '| life/year', (t.life / t.year).toFixed(2), '| per period from lifetime', a.per.toFixed(3), 'from year', b.per.toFixed(3), '| per month', a.perMonth.toFixed(2));
}
// Reusables: how many items does the lifetime figure buy at the yearly price, and what price range fits 8 items?
for (const t of T.filter((x) => x.reuse)) {
  const n = t.life / t.year, nLo = (t.life - 0.5) / (t.year + 0.5), nHi = (t.life + 0.5) / (t.year - 0.5);
  console.log(t.k, 'items =', n.toFixed(2), `(rounding range ${nLo.toFixed(2)}-${nHi.toFixed(2)})`, '; 8 items -> one every', (456 / 8), 'periods =', (YEARS / 8).toFixed(2), 'years, price', (t.life / 8).toFixed(2));
}
// The comparison a reader makes in the tool: pads against cups, both over a lifetime, 12 periods a year.
const pads = cpu({ p: 2420, u: 12, w: 1, y: YEARS }), cup = cpu({ p: 228, u: 12, w: 1, y: YEARS }), cupAsYear = cpu({ p: 0, up: 28, u: 12, w: 1, y: YEARS });
const tamp = cpu({ p: 2684, u: 12, w: 1, y: YEARS });
console.log('tool: pads', pads.per.toFixed(3), 'a period, cup', cup.per.toFixed(3), '; cheaper by', (pads.per - cup.per).toFixed(3), `(${((pads.per - cup.per) / pads.per * 100).toFixed(0)}% less)`, '; pads more in total', (pads.total - cup.total).toFixed(2));
console.log('tool: cup read as 28 a year ->', cupAsYear.total.toFixed(0), 'lifetime,', cupAsYear.per.toFixed(3), 'a period; tampons', tamp.per.toFixed(3));
console.log('ratios: pads/cup per year as printed', (64 / 28).toFixed(2), '; pads/cup over a lifetime', (2420 / 228).toFixed(2), '; tampons/cup lifetime', (2684 / 228).toFixed(2));
// One cup on its own, as a shopper would type it: 28.50, 12 uses a year, kept 4.75 years.
const one = cpu({ p: 28.5, u: 12, w: 1, y: 4.75 });
console.log('one cup 28.50 kept 4.75 years:', one.uses, 'uses,', one.per.toFixed(3), 'a period,', one.perYear.toFixed(2), 'a year');
for (const yrs of [1, 2, 4.75, 10]) console.log(`one cup 28.50 kept ${yrs} y ->`, cpu({ p: 28.5, u: 12, w: 1, y: yrs }).per.toFixed(3), 'a period');
// break-even month for a cup against pads: cumulative pads 2420/456 per period vs one cup up front
const padPer = 2420 / 456;
console.log('a 28.50 cup is paid back after', (28.5 / padPer).toFixed(2), 'periods of pads');

// Figure 1: printed lifetime cost against the yearly cost x 38, with the line where the two agree.
const xs = [0, 7000];
const fig1 = chart({
  title: 'Table 1: lifetime cost against yearly cost x 38',
  xLabel: 'Yearly cost x 38 years (US$)', yLabel: 'Printed lifetime cost (US$)',
  xDomain: [0, 7000], yDomain: [0, 7000],
  series: [
    { name: 'Where the two agree', kind: 'line', x: xs, y: xs, dash: '6 4', colour: 'var(--muted)' },
    { name: 'Disposables, reusable underwear', kind: 'dots', size: 4.5, x: T.filter((t) => !t.reuse || t.k.startsWith('Under')).map((t) => t.year * YEARS), y: T.filter((t) => !t.reuse || t.k.startsWith('Under')).map((t) => t.life) },
    { name: 'Cups, reusable discs', kind: 'dots', size: 4.5, colour: 'var(--c-tools)', x: T.filter((t) => t.reuse && !t.k.startsWith('Under')).map((t) => t.year * YEARS), y: T.filter((t) => t.reuse && !t.k.startsWith('Under')).map((t) => t.life) },
  ],
  desc: 'Five of the seven product columns sit on the line where lifetime cost equals the yearly cost times 38 years. Cups (28 a year, 228 a lifetime) and reusable discs (29 and 232) sit far below it, at about one eighth.',
});
// Figure 2: money spent over the years with the tool's own total (price + upkeep x years) for pads, and a cup bought
// again every 4.75 years (our reading of the 228 lifetime figure); per period both come from cpu().
const yrs = [0, 38]; // straight lines need only their ends
const steps = [0, ...Array.from({ length: 8 }, (_, i) => [4.75 * (i + 1) - 1e-6, 4.75 * (i + 1)]).flat()].filter((y) => y <= 38);
const cupSpend = (y) => 28.5 * Math.min(8, Math.floor(y / 4.75 + 1e-9) + 1);
const fig2 = chart({
  title: 'What 38 years of periods cost: pads against cups',
  xLabel: 'Years of periods (12 a year)', yLabel: 'Money spent so far (US$)',
  xDomain: [0, 38], yDomain: [0, 2500],
  series: [
    { name: 'Pads, 63.68 a year', kind: 'line', x: yrs, y: yrs.map((y) => cpu({ p: 0, up: 2420 / YEARS, u: 12, w: 1, y: Math.max(y, 1e-9) }).total * (y > 0 ? 1 : 0)) },
    { name: 'Cup at 28.50, new every 4.75 years', kind: 'line', x: steps, y: steps.map(cupSpend), dash: '6 4' },
    { name: 'Cup if 28 were a yearly cost', kind: 'line', x: yrs, y: yrs.map((y) => 28 * y), colour: 'var(--muted)', dash: '2 3' },
  ],
  desc: 'Pads climb steadily to 2,420 dollars over 38 years. A cup bought every 4.75 years steps up to 228 dollars. Read as 28 dollars a year, the cup line would reach 1,064 dollars.',
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'agree', figure(fig1, 'Figure 1. Each product column of the paper\'s Table 1: its yearly cost times 38 years (456 periods at 12 a year) against its printed lifetime cost. On the dashed line the two agree. Our arithmetic with the Cost per use calculator\'s formula.'));
md = inject(md, 'spend', figure(fig2, 'Figure 2. Money spent over a menstruating lifetime. Pads at the paper\'s lifetime average; a cup at 28.50 bought again every 4.75 years (8 cups, our reading of the 228 lifetime figure); and the cup line the yearly row would imply if read literally.'));
fs.writeFileSync(ART, md);
console.log('figure sizes', fig1.length, fig2.length);
