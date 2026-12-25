// #T1927 Slope calculator
export const path = '/everyday/slope-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/slope-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.sc .${s}`)).trim();
  check((await t('sc-big')) === 'Slope m = 2' && (await t('sc-grade')) === '200%' && (await t('sc-ang')) === '63.43°', 'slope-calculator: (1,2) to (5,10) gives m 2, 200%, 63.43 degrees');
  check((await t('sc-eq')) === 'y = 2x' && (await t('sc-dist')) === '8.9443' && (await t('sc-mid')) === '(3, 6)', 'slope-calculator: equation y = 2x, distance 8.9443, midpoint (3, 6)');
  check((await page.locator('.sc-steps li').count()) === 8, 'slope-calculator: 8 working steps shown');
  await page.fill('.sc [data-k="x2"]', '1');
  check((await t('sc-big')) === 'Slope is undefined' && (await t('sc-eq')) === 'x = 1', 'slope-calculator: vertical line has undefined slope, x = 1');
  await page.fill('.sc [data-k="y2"]', '2');
  check((await t('sc-say')).includes('same') && !(await page.textContent('.sc')).includes('NaN'), 'slope-calculator: same point gives a message');
  await page.fill('.sc [data-k="x1"]', '0'); await page.fill('.sc [data-k="y1"]', '4'); await page.fill('.sc [data-k="x2"]', '6'); await page.fill('.sc [data-k="y2"]', '1');
  check((await t('sc-eq')) === 'y = -0.5x + 4' && (await t('sc-frac')).includes('-1/2'), 'slope-calculator: falling line y = -0.5x + 4, -1/2');
  await page.fill('.sc [data-k="x1"]', 'abc');
  check((await t('sc-say')).includes('number') , 'slope-calculator: text gives a message');
  await page.click('.sc summary:has-text("Convert")');
  await page.fill('.sc [data-c="n"]', '12');
  check((await page.inputValue('.sc [data-c="g"]')) === '8.333' && (await page.inputValue('.sc [data-c="a"]')) === '4.764', 'slope-calculator: 1 in 12 = 8.333% = 4.764 degrees');
};
