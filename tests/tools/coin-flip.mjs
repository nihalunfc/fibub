// #T1590 Coin flip
export const path = '/everyday/coin-flip/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/coin-flip/`); await page.waitForTimeout(300);
  const num = async (c) => Number((await page.textContent(`.cf .${c}`)).trim());
  await page.click('.cf .cf-go');
  check((await num('cf-total')) === 1 && (await num('cf-heads')) + (await num('cf-tails')) === 1, 'coin-flip: one flip gives total 1');
  await page.fill('.cf .cf-n', '1000'); await page.click('.cf .cf-go');
  check((await num('cf-total')) === 1001 && (await num('cf-heads')) + (await num('cf-tails')) === 1001, 'coin-flip: 1000 coins add 1000 to the tally');
  check((await page.locator('.cf .cf-chip').count()) === 50, 'coin-flip: history shows the last 50');
  await page.fill('.cf .cf-n', '1'); await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Space');
  check((await num('cf-total')) === 1002, 'coin-flip: space bar flips');
  await page.click('.cf .cf-reset');
  check((await num('cf-total')) === 0 && (await page.locator('.cf .cf-chip').count()) === 0, 'coin-flip: clear tally resets');
};
