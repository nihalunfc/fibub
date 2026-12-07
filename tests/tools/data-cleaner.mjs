// #T1449 Data cleaner
export const path = '/documents/data-cleaner/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/data-cleaner/`); await page.waitForTimeout(300);
  const txt = async (s) => (await page.innerText(`.dcl ${s}`)).replace(/\s+/g, ' ');
  const add = async (type) => { await page.selectOption('.dcl .dcl-type', type); await page.click('.dcl .dcl-add'); await page.waitForTimeout(100); };
  await page.click('.dcl .dcl-ex'); await page.waitForTimeout(150);
  check((await txt('.dcl-facts')).includes('Rows before 5'), 'data cleaner: the example has 5 rows');
  await add('trim');
  check((await txt('.dcl-notes')).includes('Trim spaces: 2 cells changed'), 'data cleaner: trim changes 2 cells');
  await add('blank');
  check((await txt('.dcl-notes')).includes('Remove blank rows: 1 row removed'), 'data cleaner: 1 blank row removed');
  await add('dedupe');
  check((await txt('.dcl-facts')).includes('Rows now 3'), 'data cleaner: duplicates removed leaves 3 rows');
  await page.selectOption('.dcl .dcl-type', 'dates'); await page.click('.dcl .dcl-add'); await page.waitForTimeout(100);
  check((await txt('.dcl-prev')).includes('2026-01-31') && (await txt('.dcl-prev')).includes('2026-03-05'), 'data cleaner: dates become YYYY-MM-DD');
  await page.click('.dcl .dcl-steps li:last-child button:last-child'); await page.waitForTimeout(100);
  check(!(await txt('.dcl-prev')).includes('2026-01-31'), 'data cleaner: removing the date step restores the dates');
};
