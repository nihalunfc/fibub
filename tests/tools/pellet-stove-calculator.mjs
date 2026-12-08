// #T1992 Pellet stove calculator
export const path = '/everyday/pellet-stove-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/pellet-stove-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.ps .${s}`)).trim();
  check((await t('ps-bags')) === 'About 188 bags of pellets a winter', 'pellet-stove-calculator: 1,500 sq ft, 25 BTU, 5,000 degree days, 60% -> 188 bags');
  check((await t('ps-conv')).includes('3.8 tons') && (await t('ps-conv')).includes('45 million BTU') && (await t('ps-cost')).includes('1,219'), 'pellet-stove-calculator: 3.8 tons, 45 million BTU, 1,219 a winter');
  const rows = await page.locator('.ps .ps-tbl tbody tr').allTextContents();
  check(rows[1].includes('734') && rows[2].includes('1,488') && rows[4].includes('2,242') && rows[5].includes('747'), 'pellet-stove-calculator: gas 734, oil 1,488, electric 2,242, heat pump 747');
  check((await page.locator('.ps .ps-tbl tr.best').textContent()).includes('Natural gas'), 'pellet-stove-calculator: cheapest row is natural gas');
  await page.fill('.ps [data-k="share"]', '100');
  check((await t('ps-bags')) === 'About 313 bags of pellets a winter', 'pellet-stove-calculator: 100% share -> 313 bags');
  await page.fill('.ps [data-k="eff"]', '0');
  check((await t('ps-say')).includes('efficiency must be more than 0') || (await t('ps-say')).includes('Stove efficiency'), 'pellet-stove-calculator: 0% efficiency gives a message');
  await page.fill('.ps [data-k="eff"]', '75'); await page.fill('.ps [data-k="share"]', '50');
  await page.selectOption('.ps [data-k="mode"]', 'fuel');
  check((await t('ps-bags')) === 'About 154 bags of pellets a winter', 'pellet-stove-calculator: 800 therms at 92%, half -> 154 bags');
  await page.fill('.ps [data-k="amt"]', '-3');
  check(!(await page.textContent('.ps')).includes('NaN') && (await t('ps-say')).includes('Type how much fuel'), 'pellet-stove-calculator: negative fuel gives a message, no NaN');
};
