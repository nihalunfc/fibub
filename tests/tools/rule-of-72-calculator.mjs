// #T1166 Rule of 72
import fs from 'node:fs';
// The tool keeps its maths in the page: read its exact() line from Tool.astro so these pins follow the real tool.
const src = fs.readFileSync(new URL('../../src/tools/rule-of-72-calculator/Tool.astro', import.meta.url), 'utf8');
const exact = new Function('r', 'f', 'return ' + /const exact = \(r: number, f: number\) => ([^;]+);/.exec(src)[1]);
export const path = '/money/rule-of-72-calculator/';
export default async ({ page, check, BASE }) => {
  // (no browser) New with the article on Bornmann, Haunschild and Mutz (2021), doi:10.1057/s41599-021-00903-w: their
  // printed growth rates give their printed doubling times, except 5.62 % (12.68 years, printed 12.6).
  const d = (r) => Math.round(exact(r, 2) * 100) / 100;
  check(d(4.10) === 17.25 && d(2.87) === 24.5 && d(5.99) === 11.91, 'rule-of-72-calculator: (no browser) 4.10 % -> 17.25 y, 2.87 % -> 24.50 y, 5.99 % -> 11.91 y (paper 17.3, 24.5, 11.9)');
  check(d(5.62) === 12.68 && Math.round(exact(5.625, 2) * 10) / 10 === 12.7, 'rule-of-72-calculator: (no browser) 5.62 % -> 12.68 y, rounds to 12.7 for any rate that rounds to 5.62 (paper prints 12.6)');
  check(Math.abs(72 / 7.85 - exact(7.85, 2)) < 0.001, 'rule-of-72-calculator: (no browser) the rule of 72 is exact near 7.85 %');
  await page.goto(`${BASE}/money/rule-of-72-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.r7 .${s}`)).trim();
  check((await t('r7-main')) === 'About 9.01 years to double at 8%', 'rule-of-72-calculator: 8% exact 9.01 years');
  check((await t('r7-say')).includes('72 ÷ 8 = 9 years'), 'rule-of-72-calculator: rule of 72 gives 9 years');
  check((await page.textContent('.r7 .r7-m tbody')).includes('-0.1%') || (await page.textContent('.r7 .r7-m tbody')).includes('-0.07%') || (await page.textContent('.r7 .r7-m tbody')).includes('-0.1'), 'rule-of-72-calculator: error shown for the rule of 72');
  check((await t('r7-triple')).includes('14.25') && (await t('r7-triple')).includes('14.27'), 'rule-of-72-calculator: tripling 14.25 vs 14.27');
  check((await t('r7-need2')).includes('7.18%') && (await t('r7-need2')).includes('7.2%'), 'rule-of-72-calculator: 10 years needs 7.18% (rule 7.2%)');
  await page.fill('.r7 [data-k="rate"]', '1');
  check((await t('r7-main')) === 'About 69.66 years to double at 1%', 'rule-of-72-calculator: 1% exact 69.66 years');
  await page.fill('.r7 [data-k="rate"]', '0');
  check((await t('r7-say')).includes('more than 0') && !(await page.textContent('.r7')).includes('NaN'), 'rule-of-72-calculator: 0% gives a message, no NaN');
  await page.fill('.r7 [data-k="rate"]', '-5');
  check((await t('r7-say')).includes('more than 0'), 'rule-of-72-calculator: negative rate gives a message');
  check((await page.locator('.r7 .r7-t tbody tr').count()) === 15, 'rule-of-72-calculator: table of 15 rates');
};
