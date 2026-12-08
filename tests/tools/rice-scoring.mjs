// #T1426 RICE scoring
export const path = '/money/rice-scoring/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/rice-scoring/`); await page.waitForTimeout(300);
  check((await page.textContent('.rs .rs-say')).includes('Better search') && (await page.textContent('.rs .rs-say')).includes('800'), 'rice-scoring: top idea scores 800');
  await page.fill('.rs .rs-body tr:nth-child(2) [data-f=reach]', '5000'); await page.waitForTimeout(100);
  check((await page.textContent('.rs .rs-say')).includes('Dark mode'), 'rice-scoring: raising reach changes the top idea');
  await page.click('.rs .rs-sort[data-k=name]'); await page.waitForTimeout(100);
  check((await page.inputValue('.rs .rs-body tr:first-child [data-f=name]')) === 'Better search', 'rice-scoring: sort by name');
  await page.selectOption('.rs .rs-mode', 'ice'); await page.waitForTimeout(100);
  check((await page.textContent('.rs .rs-body tr:first-child .rs-sc')).includes('9.6'), 'rice-scoring: ICE score 9.6');
  await page.click('.rs .rs-add'); await page.waitForTimeout(100);
  check((await page.locator('.rs .rs-body tr').count()) === 4, 'rice-scoring: add a row');
};
