// #T1639 Friedman test
export const path = '/science/friedman-test/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/friedman-test/`); await page.waitForSelector('.ft .ft-big', { state: 'visible', timeout: 90000 });
  await page.waitForTimeout(300);
  check((await page.textContent('.ft .ft-big')).includes('25.64'), 'friedman-test: the built-in table gives chi-square 25.64');
  check((await page.textContent('.ft .ft-say')).includes('0.855'), 'friedman-test: Kendall W 0.855 in the sentence');
  const rows = await page.$$eval('.ft .ft-cond tbody tr', (r) => r.map((x) => x.textContent));
  check(rows.length === 4 && rows[2].includes('4'), 'friedman-test: four conditions with mean ranks');
  const post = await page.$$eval('.ft .ft-post tbody tr', (r) => r.map((x) => x.textContent));
  check(post.length === 6 && post[1].includes('Week 0 vs Week 8') && post[1].includes('0.000564'), 'friedman-test: six Nemenyi pairs, week 0 vs week 8 p 0.000564');
  check(await page.$eval('.ft .ft-cd', (c) => c.width > 0 && c.height > 0), 'friedman-test: mean-rank plot is drawn');
  await page.selectOption('.ft .ft-adj', 'none');
  await page.waitForTimeout(300);
  check((await page.$$eval('.ft .ft-post tbody tr', (r) => r[0].textContent)).includes('0.0108'), 'friedman-test: unadjusted Wilcoxon p for the first pair is 0.0108');
  // Yes/no data
  await page.fill('.ft .ft-data', 'S,A,B,C\n1,1,1,0\n2,1,0,0\n3,0,1,0\n4,1,1,1\n5,0,0,0\n6,1,1,0\n7,1,0,0\n8,1,1,0\n9,0,1,0\n10,1,1,0');
  await page.selectOption('.ft .ft-kind', 'binary'); await page.waitForTimeout(400);
  check((await page.textContent('.ft .ft-big')).startsWith('Q(2)'), 'friedman-test: Cochran Q shown for yes/no data');
  check(await page.$eval('.ft .ft-cdbox', (e) => e.hidden), 'friedman-test: no rank plot for yes/no data');
  // Edge: two columns gives a friendly message
  await page.selectOption('.ft .ft-kind', 'rank');
  await page.fill('.ft .ft-data', 'a,b\n1,2\n2,1\n3,4');
  await page.waitForTimeout(400);
  check((await page.textContent('.ft .ft-err')).includes('at least 3'), 'friedman-test: two conditions gives a plain message, no NaN');
  await page.fill('.ft .ft-data', 'a,b,c\n1,1,1\n2,2,2\n');
  await page.waitForTimeout(400);
  check(!(await page.textContent('.ft')).includes('NaN') && (await page.textContent('.ft .ft-err')).length > 0, 'friedman-test: all-equal data gives a message, no NaN');
  // item 180 and 183: method per pair, design facts (k = 4, n = 10: CD 1.48 of 3 = 49.4 %, Holm floor 0.0117)
  await page.reload(); await page.waitForSelector('.ft .ft-big', { state: 'visible', timeout: 90000 }); await page.waitForTimeout(400);
  const meth = await page.$$eval('.ft .ft-post tbody tr', (r) => r.map((x) => x.lastElementChild.textContent));
  check(meth[0] === 'normal approximation' && meth[1] === 'exact', `friedman-test: Wilcoxon method per pair (${meth.slice(0, 2).join(', ')})`);
  const dn = await page.textContent('.ft .ft-designnote');
  check(dn.includes('1.48 of a possible 3 rank units (49.4 %)') && dn.includes('0.0117'), `friedman-test: design facts (${dn.slice(0, 90)})`);
};
