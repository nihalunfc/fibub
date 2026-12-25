// #T1637 Mediation analysis
export const path = '/science/mediation-analysis/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/mediation-analysis/`); await page.waitForSelector('.ma .ma-big', { state: 'visible', timeout: 90000 });
  await page.waitForFunction(() => /Indirect/.test(document.querySelector('.ma .ma-big')?.textContent || ''), null, { timeout: 30000 });
  check((await page.textContent('.ma .ma-big')).includes('0.26'), 'mediation-analysis: indirect effect a x b = 0.26 for the built-in data');
  const rows = await page.$$eval('.ma .ma-t1 tbody tr', (r) => r.map((x) => x.textContent));
  check(rows.length === 5 && rows[0].includes('0.656') && rows[1].includes('0.396') && rows[3].includes('0.577'), 'mediation-analysis: paths a 0.656, b 0.396, total c 0.577 (statsmodels)');
  check((await page.textContent('.ma .ma-facts')).includes('z = 1.69'), 'mediation-analysis: Sobel z 1.69');
  check(await page.$eval('.ma .ma-fig', (c) => c.width > 0), 'mediation-analysis: path diagram drawn');
  // moderation
  await page.click('.ma .ma-mode[data-mode="mod"]'); await page.waitForTimeout(800);
  check((await page.textContent('.ma .ma-big')).includes('0.353'), 'mediation-analysis: interaction 0.353 in moderation mode');
  const slopes = await page.$$eval('.ma .ma-slopes tbody tr', (r) => r.map((x) => x.textContent));
  check(slopes.length === 3 && slopes[0].includes('0.894') && slopes[2].includes('1.57'), 'mediation-analysis: simple slopes 0.894 and 1.57 at -1 SD and +1 SD');
  check((await page.textContent('.ma .ma-jn')).includes('Johnson-Neyman'), 'mediation-analysis: Johnson-Neyman sentence shown');
  // edge: tiny data
  await page.fill('.ma .ma-data', 'a\tb\tc\n1\t2\t3\n2\t3\t5\n3\t5\t6');
  await page.waitForTimeout(900);
  check((await page.textContent('.ma .ma-err')).length > 0 && !(await page.textContent('.ma')).includes('NaN'), 'mediation-analysis: too few rows gives a plain message');
};
