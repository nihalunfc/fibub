// #T1175 Post office savings calculator
import { calc, limitMessage } from '../../src/lib/money/post-office.ts';
export const path = '/money/post-office-savings-calculator/';
export default async ({ page, check, BASE }) => {
  check(Math.round(calc('nsc', 100000, 7.7).maturity) === 144903, 'post-office: NSC 1,00,000 at 7.7% = 1,44,903');
  check(Math.round(calc('td', 100000, 7.5, 5).maturity) === 144995, 'post-office: 5-year TD 1,00,000 at 7.5% = 1,44,995');
  check(Math.round(calc('mis', 900000, 7.4).each) === 5550 && Math.round(calc('scss', 3000000, 8.2).each) === 61500, 'post-office: MIS 5,550 a month, SCSS 61,500 a quarter');
  check(calc('kvp', 50000, 7.5).maturity === 100000, 'post-office: KVP doubles');
  check(limitMessage('mis', 1000000, false).includes('9,00,000') && limitMessage('mis', 1000000, true) === '' && limitMessage('nsc', 500).includes('1,000') && limitMessage('nsc', 1100) === '' && limitMessage('nsc', 1050) !== '', 'post-office: limits and minimums');
  await page.goto(`${BASE}${path}`); await page.waitForTimeout(300);
  check((await page.textContent('.po .po-mat')).includes('1,44,903'), 'post-office: page shows NSC 1,44,903 (' + (await page.textContent('.po .po-mat')) + ')');
  await page.selectOption('.po [data-k="s"]', 'mis'); await page.fill('.po [data-k="amt"]', '9,00,000'); await page.waitForTimeout(100);
  check((await page.textContent('.po .po-v1')).includes('5,550'), 'post-office: MIS shows 5,550 a month');
  await page.fill('.po [data-k="amt"]', '12,00,000'); await page.waitForTimeout(100);
  check(await page.isVisible('.po .po-err') && !(await page.textContent('.po')).includes('NaN'), 'post-office: over the MIS limit shows a message');
};
