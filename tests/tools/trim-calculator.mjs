// #T1729 Trim calculator
import { baseRuns, crownRuns, casingRuns, plan, sum } from '../../src/lib/everyday/trim-calculator.ts';
export const path = '/everyday/trim-calculator/';
export default async ({ page, check, BASE }) => {
  const rooms = [{ name: 'a', l: 15, w: 12, doors: 1 }, { name: 'b', l: 12, w: 10, doors: 1 }];
  const runs = rooms.flatMap((r) => baseRuns(r, 2.67));
  check(Math.abs(sum(runs) - 92.66) < 1e-9 && plan(runs, 8, 10).buy === 13, 'trim-calculator lib: baseboard 92.66 ft, 13 pieces of 8 ft');
  check(Math.abs(sum(casingRuns({ w: 2.67, h: 6.67, n: 3 }, 2, 0.27)) - 99.8) < 0.01 && sum(rooms.flatMap(crownRuns)) === 98, 'trim-calculator lib: casing 99.8 ft, crown 98 ft');
  await page.goto(`${BASE}/everyday/trim-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.tr .${s}`)).trim();
  check((await t('tr-need')).startsWith(`92' 7 7/8"`) && (await t('tr-buy')).startsWith('Buy 13 pieces'), 'trim-calculator: baseboard 92 ft 7 7/8 in, buy 13');
  await page.selectOption('.tr [data-k="type"]', 'crown');
  check((await t('tr-need')).startsWith(`98' 0"`) && (await t('tr-buy')).startsWith('Buy 14 pieces'), 'trim-calculator: crown 98 ft, buy 14');
  await page.fill('.tr [data-k="price"]', '12');
  check((await t('tr-cost')) === 'Cost: 14 × 12 = 168.', 'trim-calculator: cost 14 x 12 = 168');
  await page.selectOption('.tr [data-k="type"]', 'casing');
  await page.fill('.tr [data-k="wn"]', '0');
  check((await t('tr-need')).startsWith(`99' 9 5/8"`), 'trim-calculator: 3 doors both sides, no windows = 99 ft 9 5/8 in of casing');
  await page.fill('.tr [data-k="dw"]', '0');
  check((await t('tr-msg')).includes('door width') && !(await page.textContent('.tr')).includes('NaN'), 'trim-calculator: zero door width gives a message, no NaN');
  await page.fill('.tr [data-k="dw"]', '2.67'); await page.fill('.tr [data-k="stock"]', '-1');
  check((await t('tr-msg')).includes('more than 0'), 'trim-calculator: negative stock length gives a message');
};
