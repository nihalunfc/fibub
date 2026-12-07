// #T1215 Solar panel calculator
export const path = '/everyday/solar-panel-calculator/';
import { solar } from '../../src/lib/everyday/solar-panel-calculator.ts';
export default async ({ page, check, BASE }) => {
  // Pure maths, no browser: kWh made beyond your own use do not count as savings.
  const big = solar({ useKwh: 9000, sunHours: 4.5, panelW: 400, panelM2: 1.95, roofM2: 0, lossPct: 14, costPerW: 2.8, price: 0.16 });
  check(Math.abs(big.saving - 1440) < 1e-6 && big.yearKwh > 9000, 'solar-panel-calculator: saving is capped at your own use (1,440 at 0.16)');
  await page.goto(`${BASE}/everyday/solar-panel-calculator/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.spc .${s}`)).trim();
  const f = (k, v) => page.fill(`.spc [data-k="${k}"]`, v);
  // 9,000 kWh, 4.5 sun h, 14% losses: 1,412.55 kWh per kW -> 6.37 kW -> 16 x 400 W = 6.4 kW, 9,040 kWh/yr, cost 17,920, payback 12.4 y
  check((await t('spc-main')) === '16 panels = 6.4 kW system', 'solar-panel-calculator: 16 panels, 6.4 kW');
  check((await t('spc-l1')).includes('9,040 kWh a year') && (await t('spc-l1')).includes('100%'), 'solar-panel-calculator: yearly output 9,040 kWh');
  check((await t('spc-l2')).includes('17,920') && (await t('spc-l3')).includes('12.4 years'), 'solar-panel-calculator: cost 17,920, payback 12.4 years');
  await f('roof', '20');
  check((await t('spc-main')).startsWith('10 panels') && (await t('spc-l1')).includes('only fits 10'), 'solar-panel-calculator: 20 m2 roof limits to 10 panels');
  await f('roof', '40'); await f('use', ''); await f('bill', '120');
  check((await t('spc-l1')).includes('of your 9,000 kWh'), 'solar-panel-calculator: 120/month at 0.16 = 9,000 kWh');
  await page.selectOption('.spc [data-k="region"]', '1');
  check((await page.inputValue('.spc [data-k="sun"]')) === '6', 'solar-panel-calculator: region fills sun hours');
  await f('sun', '0');
  check((await t('spc-main')).includes('between 0 and 8') && !(await page.textContent('.spc')).includes('NaN'), 'solar-panel-calculator: 0 sun hours gives a message');
  await f('sun', '4.5'); await f('bill', '-3');
  check((await t('spc-main')).includes('Type your yearly'), 'solar-panel-calculator: negative bill gives a message');
};
