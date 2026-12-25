// #T1494 Bingo cards
export const path = '/everyday/bingo-card-generator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/bingo-card-generator/`); await page.waitForTimeout(300);
  check((await page.locator('.bcg .bcg-card').count()) === 8, 'bingo: 8 cards made by default');
  const first = await page.locator('.bcg .bcg-card').first().innerText();
  check(first.includes('FREE') && first.includes('B') && first.includes('O'), 'bingo: 75-ball card has B-I-N-G-O and a free centre');
  await page.click('.bcg .bcg-draw'); const now = (await page.textContent('.bcg .bcg-now')).trim();
  check(/^[BINGO]\d{1,2}$/.test(now), 'bingo: caller draws a lettered ball, got ' + now);
  await page.selectOption('.bcg .bcg-kind', '90'); await page.waitForTimeout(100);
  const nums = await page.locator('.bcg .bcg-card').first().locator('td').evaluateAll((t) => t.filter((x) => x.textContent.trim()).length);
  check(nums === 15, 'bingo: UK 90-ball ticket has 15 numbers, got ' + nums);
  await page.fill('.bcg .bcg-count', '3'); await page.click('.bcg .bcg-make');
  check((await page.locator('.bcg .bcg-card').count()) === 3, 'bingo: card count follows the box');
};
