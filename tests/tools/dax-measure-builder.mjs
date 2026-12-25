// #T1098 DAX measure builder (generated measures are also run through the course's DAX engine on a tiny model)
import { buildDax } from '../../src/lib/web/daxbuild.ts';
import { run } from '../../src/lib/dax/engine.ts';
export const path = '/everyday/dax-measure-builder/';
const tiny = {
  tables: [
    { name: 'Product', cols: ['ProductKey', 'Name', 'Category'], rows: [[1, 'Tea', 'Drinks'], [2, 'Coffee', 'Drinks'], [3, 'Mug', 'Home']] },
    { name: 'Date', cols: ['Date', 'Year', 'MonthNo'], rows: ['2024-01-10', '2024-02-10', '2025-01-10', '2025-02-10'].map((d) => [d, +d.slice(0, 4), +d.slice(5, 7)]) },
    { name: 'Sales', cols: ['Id', 'Date', 'ProductKey', 'Qty', 'Price'], rows: [[1, '2024-01-10', 1, 2, 3], [2, '2024-02-10', 2, 1, 5], [3, '2024-02-10', 3, 1, 10], [4, '2025-01-10', 1, 4, 3], [5, '2025-02-10', 2, 2, 5], [6, '2025-02-10', 3, 3, 10]] }],
  relationships: [{ many: 'Sales', fk: 'ProductKey', one: 'Product', pk: 'ProductKey' }, { many: 'Sales', fk: 'Date', one: 'Date', pk: 'Date' }],
  dateTable: { table: 'Date', col: 'Date' },
};
const flat = (c) => c.trim().replace(/\n\s*/g, ' ');
const inp = { kind: 'base', fact: 'Sales', col: 'Qty', agg: 'SUM', base: 'Total', dateTable: 'Date', dateCol: 'Date', catTable: 'Product', catCol: 'Category', n: 2, unit: 'MONTH', desc: true, selected: false, withBase: false, name: 'M' };
const rows = (kind, by, tweak = (s) => s) => { const r = run(tiny, flat(buildDax(inp).code) + '\n' + tweak(flat(buildDax({ ...inp, kind }).code)), { by }); return r.error ? r.error : r.visual.rows.map((x) => x.values[1]); };
export default async ({ page, check, BASE }) => {
  const dt = [{ table: 'Date', name: 'Date' }], ct = [{ table: 'Product', name: 'Category' }];
  check(JSON.stringify(rows('yoy', dt)) === JSON.stringify([null, null, 1, 1.5]), 'dax-measure-builder: YoY % runs on the DAX engine: 2025 is +100% and +150%');
  check(JSON.stringify(rows('running', dt)) === JSON.stringify([2, 4, 8, 13]), 'dax-measure-builder: running total 2, 4, 8, 13');
  check(JSON.stringify(rows('moving', dt)) === JSON.stringify([1, 2, 2, 4.5]), 'dax-measure-builder: 2-month moving average');
  check(Math.abs(rows('pct', ct)[0] - 9 / 13) < 1e-9, 'dax-measure-builder: % of total Drinks = 9/13');
  check(JSON.stringify(rows('rank', ct, (s) => s.replace(', , DESC, DENSE', ''))) === JSON.stringify([1, 2]), 'dax-measure-builder: rank (empty argument removed because the course engine does not parse it)');
  check(buildDax({ ...inp, kind: 'sply', dateTable: 'Order Date', name: '' }).problems.length === 1 && buildDax({ ...inp, kind: 'moving', n: 0, name: 'x' }).problems[0].includes('whole number'), 'dax-measure-builder: blank name and window 0 give messages');

  await page.goto(`${BASE}/everyday/dax-measure-builder/`); await page.waitForTimeout(400);
  const code = () => page.textContent('.dx .dx-code');
  check((await code()).includes("SAMEPERIODLASTYEAR('Date'[Date])") && (await code()).startsWith('Total Sales = SUM(Sales[Amount])'), 'dax-measure-builder: page shows YoY with base measure; Date table is quoted');
  await page.click('.dx-kind[data-id="rank"]');
  check((await code()).includes('RANKX(ALL(Product[Category]), [Total Sales], , DESC, DENSE)'), 'dax-measure-builder: rank measure');
  await page.fill('.dx [data-k="fact"]', 'Sales Data'); await page.click('.dx-kind[data-id="base"]');
  check((await code()) === "Total Sales = SUM('Sales Data'[Amount])\n", 'dax-measure-builder: table with a space is quoted');
  await page.fill('.dx [data-k="col"]', '');
  check((await page.textContent('.dx .dx-problems')).includes('column name') && !(await page.textContent('.dx')).includes('NaN'), 'dax-measure-builder: blank column gives a message');
};
