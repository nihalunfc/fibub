// #T2193 Carpool cost split
import { energyPerUnit, splitCost } from '../../src/lib/everyday/carpool-cost-split.ts';
export const path = '/vehicles/carpool-cost-split/';
export default async ({ page, check, BASE }) => {
  const per = energyPerUnit('l100', 7, 1.8);
  const eq = splitCost({ dist: 30, perUnit: per, tolls: 3, parking: 5, riders: [null, null] });
  const bd = splitCost({ dist: 30, perUnit: per, tolls: 3, parking: 5, riders: [null, 10], byDistance: true });
  check(Math.abs(eq.total - 11.78) < 1e-9 && Math.abs(eq.driver - 3.9267) < 1e-3, 'carpool-cost-split: lib: 30 km, 7 L/100 km, 1.80, tolls 3, parking 5 = 11.78; 3 ways = 3.93');
  check(Math.abs(bd.driver - 4.3467) < 1e-3 && Math.abs(bd.riders[1] - 3.0867) < 1e-3 && Math.abs(bd.driver + bd.riders[0] + bd.riders[1] - 11.78) < 1e-9, 'carpool-cost-split: lib: by distance 4.35, 4.35, 3.09 and the shares add up');
  check(Math.abs(energyPerUnit('mpg', 30, 3.6) - 0.12) < 1e-9 && Number.isNaN(energyPerUnit('l100', 0, 1)), 'carpool-cost-split: lib: 30 mpg at 3.60 = 0.12 a mile; zero efficiency is not a number');
  await page.goto(`${BASE}/vehicles/carpool-cost-split/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.ccs ${s}`)).trim();
  check((await t('.ccs-big')) === 'Trip costs 11.78' && (await page.locator('.ccs-tbl tbody tr').count()) === 3, 'carpool-cost-split: default trip costs 11.78, three people');
  check((await t('.ccs-tbl tbody tr td:nth-child(2)')) === '3.93' && (await t('.ccs-tbl tbody tr td:nth-child(3)')) === '39.27', 'carpool-cost-split: 3.93 a trip, 39.27 a week at 10 trips');
  await page.selectOption('.ccs [data-k="mode"]', 'dist');
  await page.fill('.ccs .ccs-r:nth-child(2) .ccs-rdist', '10');
  check((await t('.ccs-tbl tbody tr:nth-child(3) td:nth-child(2)')) === '3.09' && (await t('.ccs-tbl tbody tr:nth-child(1) td:nth-child(2)')) === '4.35', 'carpool-cost-split: by distance, short rider pays 3.09, driver 4.35');
  await page.selectOption('.ccs [data-k="dp"]', '0');
  check((await page.locator('.ccs-tbl tbody tr').count()) === 2 && (await t('.ccs-tbl tbody tr:nth-child(1) td:nth-child(2)')) === '7.15', 'carpool-cost-split: driver not paying, by distance: 4 fixed + 0.63 + 2.52 = 7.15 for the full-trip rider');
  await page.selectOption('.ccs [data-k="dp"]', '1');
  await page.fill('.ccs [data-k="eff"]', '0');
  check((await t('.ccs-say')).includes('more than 0') && !(await page.textContent('.ccs')).includes('NaN'), 'carpool-cost-split: zero efficiency gives a message');
  await page.fill('.ccs [data-k="eff"]', '7'); await page.fill('.ccs [data-k="dist"]', '-4');
  check((await t('.ccs-say')).includes('more than 0'), 'carpool-cost-split: negative distance gives a message');
};
