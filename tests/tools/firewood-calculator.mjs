// #T1732 Firewood calculator
import { cords, faceCords, stackFt3, pricePerCord, cordsPerWinter } from '../../src/lib/everyday/firewood-calculator.ts';
import { annualHeatBtu } from '../../src/lib/everyday/heat-pump-cost.ts';
export const path = '/everyday/firewood-calculator/';
export default async ({ page, check, BASE }) => {
  const v = stackFt3(8, 4, 16 / 12);
  check(Math.abs(cords(v) - 1 / 3) < 1e-9 && Math.abs(faceCords(v, 16 / 12) - 1) < 1e-9, 'firewood-calculator lib: 8 x 4 x 16 in = 1/3 cord = 1 face cord');
  check(Math.abs(pricePerCord(100, 'face') - 300) < 1e-9 && Math.abs(cordsPerWinter(60, 24.6, 0.65) - 3.752) < 0.001 && annualHeatBtu(50000, 70, 10, 6000) === 120e6, 'firewood-calculator lib: 100 per face cord = 300 a cord; 3.75 cords; 120 million BTU');
  await page.goto(`${BASE}/everyday/firewood-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.fw .${s}`)).trim();
  check((await t('fw-cords')) === '0.33 full cords' && (await t('fw-vol')).includes('1 face cords of 16 in logs') && (await t('fw-vol')).includes('1.21 m³'), 'firewood-calculator: 8 x 4 x 16 in = 0.33 cord, 1 face cord, 1.21 m3');
  check((await t('fw-heat')).includes('16 million BTU reaches') === false && (await t('fw-heat')).includes('15.99 million BTU') === false && (await t('fw-heat')).includes('16 million BTU'), 'firewood-calculator: red oak 24.6 x 65% = 16 million BTU');
  check((await t('fw-winter')) === 'About 3.8 full cords a winter' && (await t('fw-wcost')).includes('1,126'), 'firewood-calculator: 60 million BTU = 3.8 cords, about 1,126');
  await page.selectOption('.fw [data-k="punit"]', 'face'); 
  check((await t('fw-price')).startsWith('That is 900'), 'firewood-calculator: 300 per face cord = 900 per full cord');
  await page.click('.fw .fw-est summary'); await page.click('.fw .fw-use');
  check((await page.inputValue('.fw [data-k="need"]')) === '120', 'firewood-calculator: home estimate 120 million BTU fills the need box');
  await page.fill('.fw [data-k="eff"]', '0');
  check((await t('fw-heat')).includes('efficiency between 1 and 100') && !(await page.textContent('.fw')).includes('NaN'), 'firewood-calculator: zero efficiency gives a message, no NaN');
};
