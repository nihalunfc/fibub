// #T1579 Spreadsheet compare
export const path = '/documents/spreadsheet-compare/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/spreadsheet-compare/`); await page.waitForTimeout(300);
  const txt = async (s) => (await page.innerText(`.scm ${s}`)).replace(/\s+/g, ' ');
  await page.click('.scm .scm-ex'); await page.waitForTimeout(200);
  const f = await txt('.scm-facts');
  check(f.includes('Added rows 1') && f.includes('Removed rows 1') && f.includes('Changed cells 1'), 'spreadsheet-compare: example shows 1 added, 1 removed, 1 changed cell');
  check((await txt('.scm-table')).includes('qty 5 7'), 'spreadsheet-compare: the qty change 5 to 7 is listed');
  check((await txt('.scm-cols')).includes('Only in A: price') && (await txt('.scm-cols')).includes('Only in B: colour'), 'spreadsheet-compare: column differences listed');
  await page.selectOption('.scm .scm-show', 'added'); await page.waitForTimeout(100);
  const t = await txt('.scm-table');
  check(t.includes('Added') && !t.includes('Changed') && !t.includes('Removed'), 'spreadsheet-compare: filter shows only added rows');
  await page.selectOption('.scm .scm-show', 'all'); await page.selectOption('.scm .scm-mode', 'pos'); await page.waitForTimeout(100);
  check((await txt('.scm-facts')).includes('Changed cells 4'), 'spreadsheet-compare: by position, 4 cells differ');
};
