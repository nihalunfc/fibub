// #T1495 Word search maker
export const path = '/everyday/word-search-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/word-search-maker/`); await page.waitForTimeout(300);
  check((await page.locator('.wsm .wsm-c').count()) === 144, 'word-search: 12 x 12 grid has 144 squares');
  check((await page.locator('.wsm .wsm-list span').count()) === 10, 'word-search: all ten words are listed');
  check((await page.textContent('.wsm .wsm-miss')).trim() === '', 'word-search: nothing reported as not fitting');
  await page.selectOption('.wsm .wsm-size', '10'); await page.fill('.wsm .wsm-words', 'cat\nextraordinarily');
  check((await page.textContent('.wsm .wsm-miss')).includes('EXTRAORDINARILY'), 'word-search: a word longer than the grid is reported');
  await page.check('.wsm .wsm-show');
  check((await page.locator('.wsm .wsm-c.a').count()) === 3, 'word-search: answers highlight the 3 letters of CAT');
};
