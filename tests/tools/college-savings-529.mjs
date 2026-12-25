// #T2018 college-savings-529 college-savings-529
export const path = '/money/college-savings-529/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/college-savings-529/`); await page.waitForTimeout(500);
  const all = async () => (await page.textContent('.mc-out')).trim();
  const set = async (k, v) => { await page.fill(`.mc [data-k="${k}"]`, v); await page.waitForTimeout(100); };
  let a = await all();
  check(a.includes('$690.42') && a.includes('$210,073.38') && a.includes('$229,429.25'), 'college-savings-529: worked example 690.42 a month, 210,073.38 needed, 229,429.25 total');
  check(a.includes('about 47%'), 'college-savings-529: 300 a month covers about 47%');
  await set('bal', '1000000');
  check((await all()).includes('You need nothing more'), 'college-savings-529: big balance needs nothing more');
  await set('bal', '5000'); await set('covers', '50');
  check((await all()).includes('$114,714.63'), 'college-savings-529: covering half halves the total');
  await set('start', '2');
  check((await all()).includes('later') && !(await all()).includes('NaN'), 'college-savings-529: start before child age gives a message');
};
