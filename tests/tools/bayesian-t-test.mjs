// #T1532 Bayesian t-test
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
};
