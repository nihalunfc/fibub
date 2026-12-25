// #T2192 Storage unit size
import { totalCuFt, pickUnit, usable, UNITS } from '../../src/lib/everyday/storage-unit-size.ts';
export const path = '/everyday/storage-unit-size/';
export default async ({ page, check, BASE }) => {
  const q = { 'box-m': 20, 'mattress-queen': 1, dresser: 1, sofa: 1 };
  const v = totalCuFt(q);
  check(Math.abs(v - 168.53) < 0.01 && pickUnit(v).unit.name === '5 x 10 ft', 'storage-unit-size: lib: 20 medium boxes + queen + dresser + sofa = 168.53 cu ft -> 5 x 10 ft');
  check(usable(UNITS[1]) === 280 && pickUnit(5000).more === true && pickUnit(139).unit.name === '5 x 5 ft', 'storage-unit-size: lib: 5 x 10 fits 280 at 70%; huge loads need more than one unit');
  await page.goto(`${BASE}/everyday/storage-unit-size/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.sus ${s}`)).trim();
  check((await t('.sus-big')) === 'Take a 5 x 10 ft unit' && (await t('.sus-conv')).startsWith('168.5 cu ft'), 'storage-unit-size: default load -> 5 x 10 ft, 168.5 cu ft');
  await page.fill('.sus [data-q="fridge"]', '1'); await page.fill('.sus [data-q="table"]', '2'); await page.fill('.sus [data-q="box-m"]', '60');
  check((await t('.sus-big')) === 'Take a 10 x 10 ft unit', 'storage-unit-size: adding fridge, 2 tables, 60 boxes -> 10 x 10 ft');
  await page.click('.sus [data-kit="bedroom"]');
  check((await page.inputValue('.sus [data-q="nightstand"]')) === '2' && (await page.inputValue('.sus [data-q="box-m"]')) === '66', 'storage-unit-size: bedroom quick start adds items');
  await page.evaluate(() => document.querySelectorAll('.tool-ui details').forEach((d) => (d.open = true)));
  await page.fill('.sus [data-k="price"]', '1.5');
  check((await t('.sus-say')).includes('About 150 a month'), 'storage-unit-size: 10 x 10 = 100 sq ft x 1.5 = 150 a month');
  await page.fill('.sus [data-k="pack"]', '5');
  check((await t('.sus-say')).includes('between 30% and 100%') && !(await page.textContent('.sus')).includes('NaN'), 'storage-unit-size: 5% fill gives a message');
  await page.fill('.sus [data-k="pack"]', '70');
  await page.fill('.sus [data-k="extra"]', '-3');
  check((await t('.sus-say')).includes('0 or more'), 'storage-unit-size: negative extra gives a message');
};
