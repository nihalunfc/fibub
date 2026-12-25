// #T1493 Maths worksheets
export const path = '/everyday/math-worksheet-generator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/math-worksheet-generator/`); await page.waitForTimeout(300);
  const n = () => page.locator('.mw .mw-qs .mw-q').count();
  check((await n()) === 20, 'worksheets: 20 questions by default');
  await page.fill('.mw [data-k="count"]', '30');
  check((await n()) === 30, 'worksheets: count 30 gives 30 questions');
  const before = await page.innerText('.mw .mw-qs');
  await page.fill('.mw [data-k="seed"]', '1');
  check((await page.innerText('.mw .mw-qs')) === before, 'worksheets: same seed reprints the same sheet');
  await page.fill('.mw [data-k="seed"]', '2');
  check((await page.innerText('.mw .mw-qs')) !== before, 'worksheets: a new seed changes the questions');
  await page.selectOption('.mw [data-k="kind"]', 'div'); await page.selectOption('.mw [data-k="layout"]', 'h');
  const t = await page.innerText('.mw .mw-qs'), key = await page.innerText('.mw .mw-ks');
  check(/÷/.test(t) && !/ r /.test(key), 'worksheets: division sheet has whole answers by default');
  await page.check('.mw [data-k="rem"]');
  check(/ r /.test(await page.innerText('.mw .mw-ks')), 'worksheets: remainders option adds "r" answers');
  await page.fill('.mw [data-k="count"]', '5');
  check((await page.textContent('.mw .mw-err')).includes('10 to 100'), 'worksheets: count below 10 gives a message');
};
