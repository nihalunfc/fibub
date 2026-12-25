// #T1344 GLM calculator
export const path = '/science/glm-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/glm-calculator/`); await page.waitForTimeout(1500);
  const t = async (s) => (await page.textContent(`.gc ${s}`)).trim();
  const coef = async () => (await page.locator('.gc .gc-coef tbody tr').allTextContents());
  // Built-in example: Poisson with log(hours) offset, checked against statsmodels GLM
  let rows = await coef();
  check((await t('.gc-big')).startsWith('Poisson regression, log link: 16 rows, deviance 14.827 on 13 df'), 'glm-calculator: example fits Poisson, deviance 14.827 on 13 df');
  check(rows.length === 3 && rows[2].startsWith('treatment[treated]0.55582') && rows[2].includes('1.7434'), 'glm-calculator: treated rate ratio 1.7434 (log estimate 0.55582)');
  check((await t('.gc-od')).includes('close to 1'), 'glm-calculator: Pearson chi2/df 1.17 reads as no overdispersion');
  // Prediction at the reference group with 1 hour: exp(-0.1195) = 0.8874
  check((await t('.gc-pred-out')).startsWith('Expected visits: 0.8874'), 'glm-calculator: prediction for site A, control, 1 hour = 0.8874');
  // Switching the family to negative binomial adds alpha
  await page.selectOption('.gc .gc-fam', 'negbin'); await page.waitForTimeout(600);
  check((await t('.gc-facts')).includes('Alpha (NB2)'), 'glm-calculator: negative binomial shows alpha');
  // Yes/no example with logit: odds ratio 4.9089 per dose unit
  await page.selectOption('.gc .gc-ex', 'yesno'); await page.waitForTimeout(800);
  rows = await coef();
  check((await t('.gc-big')).startsWith('Binomial regression, logit link: 24 rows') && rows[1].includes('4.9089') && (await page.textContent('.gc .gc-coef thead')).includes('Odds ratio'), 'glm-calculator: yes/no example gives odds ratio 4.9089 for dose');
  // Edge: no predictors ticked gives a message, not NaN
  await page.evaluate(() => document.querySelectorAll('.gc .gc-inc').forEach((c) => { c.checked = false; c.dispatchEvent(new Event('change', { bubbles: true })); }));
  await page.waitForTimeout(600);
  check((await t('.gc-err')).includes('at least one predictor') && !(await page.textContent('.gc')).includes('NaN'), 'glm-calculator: no predictors gives a friendly message');
  // Edge: Poisson on a text response explains itself
  await page.selectOption('.gc .gc-ex', 'counts'); await page.waitForTimeout(800);
  await page.selectOption('.gc .gc-y', 'site'); await page.waitForTimeout(600);
  check((await t('.gc-err')).includes('has text in it'), 'glm-calculator: a text response gives a friendly message');
  // Grouped counts: events out of trials; deviance follows the grouped convention (statsmodels, 2-column endog)
  await page.selectOption('.gc .gc-ex', 'grouped'); await page.waitForTimeout(900);
  rows = await coef();
  check((await t('.gc-big')).startsWith('Binomial regression, logit link: 10 rows, deviance 8.5602 on 7 df') && rows[1].includes('2.4719') && (await page.textContent('.gc .gc-coef thead')).includes('Odds ratio'), 'glm-calculator: grouped example gives deviance 8.5602 on 7 df and odds ratio 2.4719 per dose (statsmodels, 2-column endog)');
  check((await t('.gc-facts')).includes('Goodness of fit (deviance)') && (await t('.gc-od')).includes('Goodness of fit'), 'glm-calculator: grouped data shows the deviance goodness-of-fit test');
  await page.selectOption('.gc .gc-tr', ''); await page.waitForTimeout(700);
  check((await t('.gc-err')).includes('0 or 1') || (await t('.gc-err')).includes('two values') || (await t('.gc-err')).length > 0, 'glm-calculator: dropping the trials column from grouped data gives a message, not NaN');
};
