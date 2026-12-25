// #T1725 Compost calculator
import { mix, amountToReach } from '../../src/lib/everyday/compost-calculator.ts';
export const path = '/everyday/compost-calculator/';
export default async ({ page, check, BASE }) => {
  const p = [{ id: 'kitchen', kg: 10 }, { id: 'grass', kg: 5 }, { id: 'leaves', kg: 10 }];
  check(Math.round(mix(p).cn) === 33 && Math.round(mix(p).moist) === 62 && Math.abs(amountToReach(p, 'grass', 27) - 15.175) < 0.01, 'compost-calculator lib: 33 C:N, 62% water, 15.2 kg grass to reach 27');
  await page.goto(`${BASE}/everyday/compost-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.cc .${s}`)).trim();
  check((await t('cc-cn')) === 'C:N about 33 : 1' && (await t('cc-verdict')).includes('Too much carbon'), 'compost-calculator: default mix 33:1, too much carbon');
  check((await t('cc-fix')).includes('15.2 kg of grass clippings (fresh)'), 'compost-calculator: add 15.2 kg grass to reach 27');
  check((await t('cc-moist')).includes('62%') && (await t('cc-moist')).includes('Good'), 'compost-calculator: moisture 62%, good');
  await page.fill('.cc .cc-r:nth-child(3) .cc-a', '0.5');
  check((await t('cc-verdict')).includes('Too much nitrogen') && (await t('cc-fix')).includes('dry leaves'), 'compost-calculator: little brown -> too much nitrogen, add dry leaves');
  await page.selectOption('.cc [data-k="unit"]', 'lb');
  check((await page.inputValue('.cc .cc-r:nth-child(1) .cc-a')) === '22.0' || (await page.inputValue('.cc .cc-r:nth-child(1) .cc-a')) === '22', 'compost-calculator: 10 kg shows as 22 lb');
  await page.fill('.cc .cc-r:nth-child(1) .cc-a', '-1');
  check((await t('cc-work')).includes('more than 0') && !(await page.textContent('.cc')).includes('NaN'), 'compost-calculator: negative amount gives a message, no NaN');
};
