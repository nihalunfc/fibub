// #T1347 Mixed models
export const path = '/science/mixed-models/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/mixed-models/`); await page.waitForTimeout(2500);
  const t = async (s) => (await page.textContent(`.mm ${s}`)).trim();
  const fixed = await page.locator('.mm .mm-fixed tbody tr').allTextContents();
  check((await t('.mm-big')).startsWith('50 rows in 10 plant groups; random intercept and slope; REML log-likelihood −66.31'), 'mixed-models: example 50 rows, 10 plants, logLik -66.31 (statsmodels -66.3103)');
  check(fixed.length === 3 && fixed[1].startsWith('week1.845') && fixed[2].startsWith('diet[rich]1.5451'), 'mixed-models: week 1.845 and rich diet 1.5451');
  check((await t('.mm-fixhelp')).includes('Satterthwaite'), 'mixed-models: REML p-values say Satterthwaite');
  check((await t('.mm-rand')).includes('0.2335') && (await t('.mm-icc')).startsWith('Intraclass correlation (ICC) = 0.914'), 'mixed-models: residual variance 0.2335 and ICC 0.914');
  await page.selectOption('.mm .mm-slope', ''); await page.waitForTimeout(1200);
  check((await t('.mm-big')).includes('random intercept;') && !(await t('.mm-rand')).includes('Correlation'), 'mixed-models: random intercepts only drops the slope variance');
  await page.selectOption('.mm .mm-method', 'ml'); await page.waitForTimeout(1200);
  check((await t('.mm-fixhelp')).includes('normal curve') && (await t('.mm-facts')).includes('Deviance'), 'mixed-models: ML uses the normal curve');
  // Edge: response and grouping the same
  await page.selectOption('.mm .mm-grp', 'height'); await page.waitForTimeout(800);
  check((await t('.mm-err')).includes('must be different') && !(await page.textContent('.mm')).includes('NaN'), 'mixed-models: same response and grouping gives a friendly message');
};
