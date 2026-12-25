// #T1638 Bayesian t-test
export const path = '/science/bayesian-t-test/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/bayesian-t-test/`); await page.waitForSelector('.bt .bt-big', { state: 'visible', timeout: 90000 });
  await page.waitForTimeout(500);
  check((await page.textContent('.bt .bt-big')).includes('10.7'), 'bayesian-t-test: built-in two-group data gives BF10 10.7');
  check((await page.textContent('.bt .bt-say')).toLowerCase().includes('strong evidence'), 'bayesian-t-test: evidence in words');
  check(await page.$eval('.bt .bt-post', (c) => c.width > 0) && await page.$eval('.bt .bt-rob', (c) => c.width > 0), 'bayesian-t-test: posterior and robustness plots drawn');
  await page.selectOption('.bt .bt-src', 'sum'); await page.waitForTimeout(500);
  check((await page.textContent('.bt .bt-big')).includes('26.7'), 'bayesian-t-test: t 3.5, n 20 + 20 gives BF10 26.7');
  await page.selectOption('.bt .bt-design', 'paired'); await page.waitForTimeout(500);
  check((await page.textContent('.bt .bt-big')).includes('17.2'), 'bayesian-t-test: paired t 3.5, n 20 gives 17.2');
  await page.selectOption('.bt .bt-r', '1'); await page.fill('.bt .bt-t', '2.2'); await page.fill('.bt .bt-n1', '15'); await page.waitForTimeout(500);
  check((await page.textContent('.bt .bt-big')).includes('1.42'), 'bayesian-t-test: r = 1, t 2.2, n 15 gives 1.42');
  await page.fill('.bt .bt-t', '0.5'); await page.fill('.bt .bt-n1', '40'); await page.selectOption('.bt .bt-r', '0.7071067811865476'); await page.waitForTimeout(500);
  check((await page.textContent('.bt .bt-say')).toLowerCase().includes('for no effect'), 'bayesian-t-test: small t favours the null in words');
  await page.fill('.bt .bt-n1', '1'); await page.waitForTimeout(500);
  check((await page.textContent('.bt .bt-err')).includes('at least 2') && !(await page.textContent('.bt')).includes('NaN'), 'bayesian-t-test: n = 1 gives a plain message');
  // Several groups: one-way ANOVA Bayes factor (r = 0.5), checked against an independent full-covariance integration
  await page.selectOption('.bt .bt-src', 'raw'); await page.selectOption('.bt .bt-design', 'anova'); await page.waitForTimeout(800);
  check((await page.textContent('.bt .bt-big')).includes('19772') && (await page.textContent('.bt .bt-facts')).includes('30.4') && !(await page.isVisible('.bt .bt-post')), 'bayesian-t-test: three-group example gives BF10 19772 (F 30.43), no effect-size posterior shown');
  await page.selectOption('.bt .bt-ra', '1'); await page.waitForTimeout(600);
  check((await page.textContent('.bt .bt-big')).includes('33038') || (await page.textContent('.bt .bt-big')).includes('33037'), 'bayesian-t-test: wider prior r = 1 gives BF10 about 33038');
  await page.selectOption('.bt .bt-src', 'sum'); await page.fill('.bt .bt-F', '4.2'); await page.fill('.bt .bt-k', '3'); await page.fill('.bt .bt-N', '30'); await page.selectOption('.bt .bt-ra', '0.5'); await page.waitForTimeout(700);
  check((await page.textContent('.bt .bt-big')).includes('2.71'), 'bayesian-t-test: F 4.2, 3 groups, N 30 gives BF10 2.71');
  await page.selectOption('.bt .bt-src', 'raw'); await page.fill('.bt .bt-data', 'A\tB\n1\t2\n2\t3\n3\t4'); await page.waitForTimeout(600);
  check((await page.textContent('.bt .bt-err')).includes('three or more columns'), 'bayesian-t-test: two columns under several groups gives a plain message');
};
