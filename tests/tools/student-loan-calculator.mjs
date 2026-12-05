// #T1191 Student loan
export const path = '/money/student-loan-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/student-loan-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.sl ${s}`)).trim();
  check((await t('.sl-mon')) === '£79.61', 'student-loan-calculator: Plan 2 on 40,000 -> £79.61 a month');
  check((await t('.sl-yrs')) === '30 years' && (await t('.sl-off')) !== '£0', 'student-loan-calculator: Plan 2 written off after 30 years with a balance left');
  await page.selectOption('.sl [data-k="plan"]', 'plan5');
  await page.fill('.sl [data-k="bal"]', '10000'); await page.fill('.sl [data-k="salary"]', '60000'); await page.fill('.sl [data-k="growth"]', '0');
  check((await t('.sl-mon')) === '£262.50' && (await t('.sl-off')) === '£0', 'student-loan-calculator: Plan 5 on 60,000 -> £262.50 a month, cleared');
  await page.fill('.sl [data-k="salary"]', '20000');
  check((await t('.sl-mon')) === '£0.00' && (await t('.sl-say')).includes('under the threshold'), 'student-loan-calculator: below threshold -> nothing taken');
  await page.fill('.sl [data-k="salary"]', '60000');
  await page.check('.sl [data-k="pg"]');
  check((await page.locator('.sl .sl-body tr').count()) === 2 && (await t('.sl-mon')) === '£457.50', 'student-loan-calculator: postgraduate adds a second row and £195 a month');
  await page.fill('.sl [data-k="bal"]', '-5'); await page.uncheck('.sl [data-k="pg"]');
  check((await t('.sl-say')).includes('more than') && !(await page.textContent('.sl')).includes('NaN'), 'student-loan-calculator: negative balance gives a message, no NaN');
};
