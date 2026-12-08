// #T1881 Survival sample size
export const path = '/science/survival-sample-size/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/survival-sample-size/`); await page.waitForSelector('.sss .sss-out:not([hidden]) .sss-big', { timeout: 120000 });
  const t = (c) => page.textContent('.sss ' + c);
  check((await t('.sss-big')).includes('247 events') && (await t('.sss-big')).includes('364 patients'), 'survival-sample-size: default is 247 events and 364 patients');
  check(await page.$eval('.sss .sss-fig', (c) => c.width > 0) && (await t('.sss-grid')).includes('('), 'survival-sample-size: power curve and table drawn');
  await page.fill('.sss .sss-hr', '0.5'); await page.waitForTimeout(300);
  check((await t('.sss-big')).includes('66 events'), 'survival-sample-size: HR 0.5 needs 66 events');
  await page.selectOption('.sss .sss-find', 'p'); await page.fill('.sss .sss-n', '200'); await page.waitForTimeout(300);
  check((await t('.sss-big')).includes('Power') && (await t('.sss-big')).includes('200'), 'survival-sample-size: power for a given sample size');
  await page.selectOption('.sss .sss-design', 'one'); await page.waitForTimeout(300);
  check((await t('.sss-say')).includes('standard population'), 'survival-sample-size: one-sample log-rank design');
  await page.selectOption('.sss .sss-design', 'two'); await page.fill('.sss .sss-hr', '1'); await page.waitForTimeout(300);
  check((await t('.sss-err')).includes('exactly 1'), 'survival-sample-size: hazard ratio of 1 gives a friendly message');
  check(!/NaN/.test(await page.textContent('.sss')), 'survival-sample-size: no NaN on screen');
  await page.fill('.sss .sss-hr', '0.7'); await page.waitForTimeout(300);
  check((await t('.sss-cmp')).includes('Rubinstein') && (await t('.sss-cmp')).includes('Lakatos') && (await t('.sss-cmp')).includes('Schoenfeld (used)'), 'survival-sample-size: the four formulas are shown side by side');
  await page.selectOption('.sss .sss-find', 'n'); await page.waitForTimeout(200);
  await page.selectOption('.sss .sss-method', 'lakatos'); await page.fill('.sss .sss-hrp', '0, 1\n6, 0.6'); await page.waitForTimeout(500);
  { const big = await t('.sss-big'), ev = Number((big.match(/([\d,]+) events/) || [])[1]?.replace(/,/g, ''));
    check(ev > 300 && ev < 450 && big.includes('patients') && (await t('.sss-cmphelp')).includes('Lakatos uses your pieces'), `survival-sample-size: Lakatos with a delayed effect needs many more events (${ev})`); }
  await page.fill('.sss .sss-hrp', ''); await page.selectOption('.sss .sss-method', 'rubinstein'); await page.waitForTimeout(400);
  check((await t('.sss-big')).includes('249 events') && !/NaN/.test(await page.textContent('.sss')), 'survival-sample-size: Rubinstein gives 249 events for the default study, no NaN');
  await page.selectOption('.sss .sss-method', 'schoenfeld'); await page.waitForTimeout(300);
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.sss .sss-csv')]); const f = OUT + 'sss.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').includes('power curve'), 'survival-sample-size: CSV download'); }
};
