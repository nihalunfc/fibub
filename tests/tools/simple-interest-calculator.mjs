// #T1110 Simple interest calculator
import { solve, interest, compound } from '../../src/lib/money3/simple.ts';
export const path = '/money/simple-interest-calculator/';
export default async ({ page, check, BASE }) => {
  // (no browser) New with the article on Moosa (2023), doi:10.3390/jrfm16070335: car bought at 25,000, sold for 30,000
  // in five yearly payments of 6,000; flat 4 %, effective 6.4 % (6.4022 %), year-one profit 1,600.56.
  const pv = (R) => [1, 2, 3, 4, 5].reduce((s, t) => s + 6000 / compound(1, R, t, 1), 0);
  check(solve('rate', { P: 25000, R: NaN, Y: 5, I: 5000 }).k.R === 4 && Math.abs(compound(25000, 4, 5, 1) - 30416.32) < 0.005, 'simple-interest: (no browser) 5,000 on 25,000 over 5 years is 4 % flat; compounded yearly 5,416.32');
  check(Math.abs(pv(6.4022) - 25000) < 0.05 && Math.abs(pv(6.4) - 25001.51) < 0.005 && Math.round(interest(25000, 6.40224, 1) * 100) / 100 === 1600.56, 'simple-interest: (no browser) 5 x 6,000 discount to 25,000 at 6.4022 % (paper 6.4 %); year-one profit 1,600.56');
  await page.goto(`${BASE}/money/simple-interest-calculator/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.si .${s}`)).trim();
  check((await t('si-main')) === 'Interest 300.00' && (await t('si-total')).includes('1,300.00'), 'simple-interest: 1,000 at 6% for 5 y -> interest 300, total 1,300');
  check((await t('si-c1')).includes('338.23') && (await t('si-c2')).includes('38.23'), 'simple-interest: compound yearly 338.23, 38.23 more');
  await page.selectOption('.si [data-k="mode"]', 'principal'); await page.fill('.si [data-k="I"]', '300');
  check((await t('si-main')) === 'Principal 1,000.00', 'simple-interest: solve principal -> 1,000');
  await page.selectOption('.si [data-k="mode"]', 'rate'); await page.fill('.si [data-k="P"]', '1000');
  check((await t('si-main')) === 'Rate 6% a year', 'simple-interest: solve rate -> 6%');
  await page.selectOption('.si [data-k="mode"]', 'time'); await page.fill('.si [data-k="R"]', '6');
  check((await t('si-main')).startsWith('Time 5 years'), 'simple-interest: solve time -> 5 years');
  await page.selectOption('.si [data-k="mode"]', 'interest'); await page.selectOption('.si [data-k="unit"]', 'd'); await page.fill('.si [data-k="P"]', '5000'); await page.fill('.si [data-k="R"]', '7.5'); await page.fill('.si [data-k="T"]', '90');
  check((await t('si-main')) === 'Interest 92.47', 'simple-interest: 5,000 at 7.5% for 90 days -> 92.47');
  await page.fill('.si [data-k="P"]', '-5');
  check((await t('si-say')).includes('cannot be negative') && !(await page.textContent('.si')).includes('NaN'), 'simple-interest: negative principal gives a message, no NaN');
  await page.selectOption('.si [data-k="mode"]', 'rate'); await page.fill('.si [data-k="P"]', '0');
  check((await t('si-say')).includes('more than 0'), 'simple-interest: rate with principal 0 gives a message');
};
