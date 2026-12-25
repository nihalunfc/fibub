// #T1930 GPA calculator
export const path = '/everyday/gpa-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/gpa-calculator/`); await page.waitForTimeout(300);
  const t = async (c) => (await page.textContent(`.gc .${c}`)).trim();
  check((await t('gc-big')) === 'Term GPA 3.28' && (await t('gc-work')).includes('39.3 grade points ÷ 12 credits'), 'gpa: A4 B+3 C3 A-2 -> 3.28 (39.3 / 12)');
  await page.fill('.gc [data-k="pg"]', '3.2'); await page.fill('.gc [data-k="pc"]', '60');
  check((await t('gc-cum')).includes('3.21 over 72 credits'), 'gpa: cumulative 3.21 over 72 credits');
  await page.fill('.gc [data-k="tg"]', '3.3'); await page.fill('.gc [data-k="nc"]', '15');
  check((await t('gc-need')).includes('3.70'), 'gpa: needs 3.70 next term for 3.30');
  await page.fill('.gc [data-k="tg"]', '3.9');
  check((await t('gc-need')).includes('above the top of the scale'), 'gpa: unreachable target says so');
  await page.evaluate(() => document.querySelectorAll('.tool-ui details').forEach((d) => (d.open = true)));
  await page.uncheck('.gc [data-k="pm"]');
  check((await t('gc-big')) === 'Term GPA 3.25', 'gpa: letter only (B+ as B, A- as A) -> 3.25');
  await page.check('.gc [data-k="pm"]');
  await page.check('.gc [data-k="wt"]'); await page.selectOption('.gc .gc-r:first-child .gc-lvl', '1');
  check((await t('gc-big')) === 'Term GPA 3.61', 'gpa: first course as AP +1.0 -> 3.61');
  await page.click('.gc .gc-add');
  await page.selectOption('.gc .gc-r:last-child .gc-gr', 'W');
  check((await t('gc-say')).includes('1 course with P, W or I'), 'gpa: W course left out');
  const rows = await page.locator('.gc .gc-r').count();
  for (let i = 0; i < rows; i++) await page.fill(`.gc .gc-r:nth-child(${i + 1}) .gc-cr`, '0');
  check((await t('gc-say')).includes('Add at least one course') && !(await page.textContent('.gc')).includes('NaN'), 'gpa: zero credits gives a message, no NaN');
};
