// #T1533 Bowling score
export const path = '/everyday/bowling-score/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/bowling-score/`); await page.waitForTimeout(400);
  const tot = async (i) => (await page.locator('.bs .bs-total').nth(i).textContent()).trim();
  check((await tot(0)) === '167', 'bowling-score: X 7/ 9- X -8 8/ -6 X X X 8 1 = 167');
  await page.click('.bs .bs-demo');
  check((await tot(0)) === '300', 'bowling-score: twelve strikes = 300');
  await page.locator('.bs .bs-roll').nth(0).fill('85');
  check((await page.textContent('.bs .bs-err')).includes('only 2 pins'), 'bowling-score: 8 then 5 flagged as impossible');
  await page.locator('.bs .bs-roll').nth(0).fill('5/ 5/ 5/ 5/ 5/ 5/ 5/ 5/ 5/ 5/ 5');
  check((await tot(0)) === '150', 'bowling-score: all spares with a 5 = 150');
  await page.locator('.bs .bs-roll').nth(0).fill('9- 9- 9- 9- 9- 9- 9- 9- 9- 9-');
  check((await tot(0)) === '90', 'bowling-score: nine and a miss ten times = 90');
  await page.click('.bs .bs-new');
  await page.click('.bs .bs-pad button[data-k="X"]');
  check((await page.textContent('.bs .bs-turn')).includes('Player 2'), 'bowling-score: a strike moves to the next player');
  await page.click('.bs .bs-pad button[data-k="5"]');
  check((await page.locator('.bs .bs-pad button[data-k="X"]').isDisabled()) && (await page.locator('.bs .bs-pad button[data-k="6"]').isDisabled()) && !(await page.textContent('.bs')).includes('NaN'), 'bowling-score: after a 5, X and 6 are off');
};
