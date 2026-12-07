// #T1425 PERT estimate
export const path = '/money/pert-estimate/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/pert-estimate/`); await page.waitForTimeout(300);
  check((await page.textContent('.pe .pe-total')).includes('Expected total: 12 days'), 'pert-estimate: worked example total is 12 days');
  check((await page.textContent('.pe .pe-chance')).includes('Chance of finishing within 14 days'), 'pert-estimate: deadline chance shown');
  await page.selectOption('.pe .pe-method', 'triangular'); await page.waitForTimeout(100);
  check((await page.textContent('.pe .pe-total')).includes('Expected total: 13'), 'pert-estimate: triangular total is 13');
  await page.click('.pe .pe-add'); await page.waitForTimeout(100);
  check((await page.locator('.pe .pe-body tr').count()) === 3, 'pert-estimate: add a task row');
};
