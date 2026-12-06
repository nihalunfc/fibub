// Figure for src/blog/guides/dax-measure-builder.md, made with the DAX measure builder's own code
// (src/lib/web/daxbuild.ts: buildDax) run on a small made-up café model in fibub's DAX engine (src/lib/dax/engine.ts).
// Run: node scripts/blog-figures/dax-measure-builder-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { buildDax } from '../../src/lib/web/daxbuild.ts';
import { run } from '../../src/lib/dax/engine.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/dax-measure-builder.md', import.meta.url);
// Our own example: cups sold per month, 2024 and 2025, Drinks and Food (one sale row per month per category).
const months = []; for (const y of [2024, 2025]) for (let m = 1; m <= 12; m++) months.push(`${y}-${String(m).padStart(2, '0')}-15`);
const drinks = [300, 280, 320, 340, 380, 420, 460, 450, 400, 360, 330, 390, 330, 320, 350, 390, 430, 470, 520, 500, 440, 400, 360, 440];
const food = [150, 140, 160, 170, 180, 200, 210, 200, 190, 180, 170, 210, 160, 150, 170, 180, 200, 220, 240, 230, 210, 190, 180, 230];
const rows = []; let id = 1; months.forEach((d, i) => { rows.push([id++, d, 1, drinks[i]]); rows.push([id++, d, 2, food[i]]); });
const model = {
  tables: [{ name: 'Product', cols: ['ProductKey', 'Category'], rows: [[1, 'Drinks'], [2, 'Food']] }, { name: 'Date', cols: ['Date'], rows: months.map((d) => [d]) }, { name: 'Sales', cols: ['Id', 'Date', 'ProductKey', 'Qty'], rows }],
  relationships: [{ many: 'Sales', fk: 'ProductKey', one: 'Product', pk: 'ProductKey' }, { many: 'Sales', fk: 'Date', one: 'Date', pk: 'Date' }],
  dateTable: { table: 'Date', col: 'Date' },
};
const flat = (c) => c.trim().replace(/\n\s*/g, ' ');
const inp = { kind: 'base', fact: 'Sales', col: 'Qty', agg: 'SUM', base: 'Cups', dateTable: 'Date', dateCol: 'Date', catTable: 'Product', catCol: 'Category', n: 3, unit: 'MONTH', desc: true, selected: false, withBase: false, name: 'M' };
const go = (kind, by, tweak = (s) => s) => { const r = run(model, flat(buildDax(inp).code) + '\n' + tweak(flat(buildDax({ ...inp, kind }).code)), { by }); if (r.error) throw new Error(r.error); return r.visual.rows.map((x) => x.values); };
const dt = [{ table: 'Date', name: 'Date' }], ct = [{ table: 'Product', name: 'Category' }];
const base = go('base', dt).map((v) => v[1]), yoy = go('yoy', dt).map((v) => v[1]), runT = go('running', dt).map((v) => v[1]), mov = go('moving', dt).map((v) => v[1]);
const pct = go('pct', ct), rank = go('rank', ct, (s) => s.replace(', , DESC, DENSE', ''));
console.log(JSON.stringify({ jan25: [base[12], base[0], +yoy[12].toFixed(4)], run: [runT[11], runT[23]], mov: [mov[0], mov[1], mov[17]], pct, rank }));

const x = months.map((_, i) => i + 1);
const fig = chart({
  title: 'Monthly cups and the 3-month moving average measure', xLabel: 'Month (Jan 2024 = 1)', yLabel: 'Cups sold',
  series: [{ name: 'Cups (base measure)', kind: 'line', x, y: base }, { name: '3-month moving average', kind: 'line', x, y: mov.map((v) => Math.round(v)) }],
  xDomain: [1, 24], yDomain: [0, 800], xTicks: [1, 6, 12, 13, 18, 24], height: 280,
  desc: 'The moving average follows the monthly cups smoothly from March 2024, but starts at 150 and 290 because the first windows hold one and two months of data divided by three.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'moving', figure(fig, 'The café example: the base measure and the 3-month moving average written by the builder, both worked out by fibub\'s DAX engine. Made-up data.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
