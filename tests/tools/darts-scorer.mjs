// #T1534 Darts scorer
export const path = '/everyday/darts-scorer/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/darts-scorer/`); await page.waitForTimeout(400);
  const add = async (v) => { await page.fill('.ds .ds-in', String(v)); await page.click('.ds .ds-add'); };
  const big = async (i) => (await page.locator('.ds .ds-big').nth(i).textContent()).trim();
  await add(100);
  check((await big(0)) === '401' && (await page.textContent('.ds .ds-who')).includes('Player 2'), 'darts-scorer: 501 - 100 = 401, next player');
  await add(179);
  check((await page.textContent('.ds .ds-msg')).includes('cannot be made') && (await big(1)) === '501', 'darts-scorer: 179 is impossible with three darts');
  await add(60); await add(180);
  check((await big(0)) === '221' && (await big(1)) === '441', 'darts-scorer: 401 - 180 = 221, 501 - 60 = 441');
  await page.evaluate(() => document.querySelectorAll('.ds details').forEach((d) => (d.open = true)));
  await page.fill('.ds .ds-find', '170');
  check((await page.textContent('.ds .ds-found')).includes('T20 T20 Bull'), 'darts-scorer: 170 = T20 T20 Bull');
  await page.fill('.ds .ds-find', '159');
  check((await page.textContent('.ds .ds-found')).includes('no checkout'), 'darts-scorer: 159 has no checkout');
  await page.fill('.ds .ds-find', '40');
  check((await page.textContent('.ds .ds-found')).includes('D20'), 'darts-scorer: 40 = D20');
  await page.click('.ds .ds-reset');
  await page.selectOption('.ds .ds-start', '301');
  await add(180); await add(0); await add(120);
  check((await big(0)) === '121' && (await page.textContent('.ds .ds-msg')).includes('Bust'), 'darts-scorer: 121 - 120 leaves 1, a bust with double out; stays 121');
  await add(0); await add(121 > 180 ? 0 : 0);
  check(!(await page.textContent('.ds')).includes('NaN'), 'darts-scorer: no NaN');
};
