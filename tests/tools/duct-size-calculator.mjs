// #T2151 Duct size
export const path = '/everyday/duct-size-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/duct-size-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.dsc .${s}`)).trim();
  check((await t('dsc-round')) === 'Round duct: 9.83 in diameter', 'duct-size-calculator: 400 CFM at 0.1 -> 9.83 in');
  check((await t('dsc-std')).includes('10.00 in') || (await t('dsc-std')).includes('10 in'), 'duct-size-calculator: next standard 10 in');
  check((await t('dsc-std')).includes('733 fpm') && (await t('dsc-std')).includes('0.092 in. w.g.'), 'duct-size-calculator: 733 fpm and 0.092 loss in 10 in');
  check((await page.textContent('.dsc .dsc-t tr.now')).includes('8 in') && (await page.textContent('.dsc .dsc-t tr.now')).includes('11 in') && (await page.textContent('.dsc .dsc-t tr.now')).includes('655 fpm'), 'duct-size-calculator: 8 in high -> 11 in wide, 655 fpm');
  check((await t('dsc-eq')).includes('10.66 in'), 'duct-size-calculator: 12 x 8 in equals 10.66 in round (Huebscher)');
  await page.selectOption('.dsc [data-k="by"]', 'v'); await page.fill('.dsc [data-k="rule"]', '700');
  check((await t('dsc-round')) === 'Round duct: 10.24 in diameter', 'duct-size-calculator: 400 CFM at 700 fpm -> 10.24 in');
  await page.fill('.dsc [data-k="flow"]', '0');
  check((await t('dsc-say')).includes('airflow') && !(await page.textContent('.dsc')).includes('NaN'), 'duct-size-calculator: zero airflow gives a message');
  await page.fill('.dsc [data-k="flow"]', '189'); await page.selectOption('.dsc [data-k="units"]', 'si');
  check((await page.textContent('.dsc')).includes('mm'), 'duct-size-calculator: metric shows mm');
};
