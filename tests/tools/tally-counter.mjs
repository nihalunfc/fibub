// #T1478 Tally counter
export const path = '/everyday/tally-counter/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/tally-counter/`); await page.waitForTimeout(300);
  const n = async (i) => (await page.textContent(`.tc .tc-c:nth-child(${i}) .tc-num`)).trim();
  await page.click('.tc .tc-c:nth-child(1) .tc-plus'); await page.click('.tc .tc-c:nth-child(1) .tc-plus');
  check((await n(1)) === '2', 'tally: two presses give 2');
  await page.click('.tc .tc-addc');
  check((await page.locator('.tc .tc-c').count()) === 2, 'tally: second counter');
  await page.keyboard.press('2');
  check((await n(2)) === '1', 'tally: key 2 adds to counter 2');
  check((await page.textContent('.tc .tc-tot')).trim() === '3', 'tally: total is 3');
  await page.fill('.tc .tc-c:nth-child(2) .tc-step', '5'); await page.click('.tc .tc-c:nth-child(2) .tc-plus');
  check((await n(2)) === '6', 'tally: step 5');
  await page.click('.tc .tc-c:nth-child(1) [data-a="reset"]');
  check((await n(1)) === '0', 'tally: reset');
};
