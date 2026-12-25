// #T2378 craft-pricing-calculator
export const path = '/money/craft-pricing-calculator/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}${path}`); await page.waitForFunction(() => document.querySelector('.cpc .ft-big')?.textContent);
  const t = async (s) => (await page.textContent(`.cpc ${s}`)).trim(), all = () => page.textContent('.cpc .ft-report');
  // materials 7.84 + time 27 = 34.84, + 10% = 38.324, + 1.20 = 39.524; + 20% = 47.4288; (+0.45) / 0.905 = 52.90
  check((await t('.ft-big')) === 'Sell for $52.90' && (await t('.ft-mean')).includes('$39.52'), 'craft: price ' + (await t('.ft-big')));
  check((await all()).includes('below cost'), 'craft: half price to shops is below cost');
  check((await all()).includes('$15.48 an hour'), 'craft: hourly at 40 ' + (await all()).match(/earn (\S+)/)?.[1]);
  await page.fill('.cpc [data-k="feePct"]', '100'); check((await t('.ft-big')).startsWith('Selling fees must'), 'craft: 100% fee gives a message');
  const kept = () => page.evaluate(() => localStorage.getItem('fibub-craft-pricing-v1'));
  check((await kept()) === null, 'craft: nothing kept until the box is ticked');
  await page.check('.cpc .ft-keep'); check((await kept()) !== null, 'craft: kept when ticked');
  await page.click('.cpc .ft-clear'); check((await kept()) === null, 'craft: Clear removes it');
  check(!(await page.textContent('.cpc .ft-out')).includes('NaN'), 'craft-pricing-calculator: no NaN');
};
