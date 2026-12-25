// #T2374 repair-or-replace-calculator
export const path = '/money/repair-or-replace-calculator/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}${path}`); await page.waitForFunction(() => document.querySelector('.ror .ft-big')?.textContent);
  const t = async (s) => (await page.textContent(`.ror ${s}`)).trim(), all = () => page.textContent('.ror .ft-report');
  check((await t('.ft-big')) === 'Repair it: $6.11 a year cheaper', 'repair: 133.33 against 139.44');
  check((await all()).includes('$238.33') && (await all()).includes('2.8'), 'repair: flips at 238.33 or 2.8 years');
  await page.fill('.ror [data-k="repair"]', '400'); check((await t('.ft-big')).startsWith('Replace it'), 'repair: 400 means replace');
  await page.selectOption('.ror [data-k="kind"]', 'dryer'); check((await page.inputValue('.ror [data-k="life"]')) === '13' && (await page.inputValue('.ror [data-k="extra"]')) === '7', 'repair: dryer fills 13 years and 7 left');
  await page.fill('.ror [data-k="extra"]', '0'); check((await t('.ft-big')).startsWith('Type how many more years'), 'repair: 0 years gives a message');
  check(!(await page.textContent('.ror .ft-out')).includes('NaN'), 'repair-or-replace-calculator: no NaN');
};
