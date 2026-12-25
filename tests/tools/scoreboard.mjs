// #T1476 Scoreboard
export const path = '/everyday/scoreboard/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/scoreboard/`); await page.waitForTimeout(300);
  const score = async (i) => (await page.textContent(`.sb .sb-team:nth-child(${i}) .sb-score`)).trim();
  check((await score(1)) === '0', 'scoreboard: starts at 0');
  await page.click('.sb .sb-team:nth-child(1) [data-d="3"]');
  await page.click('.sb .sb-team:nth-child(1) [data-d="2"]');
  check((await score(1)) === '5', 'scoreboard: +3 then +2 is 5');
  await page.click('.sb .sb-undo');
  check((await score(1)) === '3', 'scoreboard: undo takes back the last change');
  await page.selectOption('.sb .sb-n', '4');
  check((await page.locator('.sb .sb-team').count()) === 4, 'scoreboard: 4 teams');
  await page.selectOption('.sb .sb-dir', 'down'); await page.fill('.sb .sb-limit', '2:00');
  check((await page.textContent('.sb .sb-clock')).trim() === '2:00', 'scoreboard: down clock shows start time');
};
