// #T1177 Canada Child Benefit calculator
import { ccb, zeroPoint } from '../../src/lib/money/ccb.ts';
export const path = '/money/canada-child-benefit-calculator/';
export default async ({ page, check, BASE }) => {
  const a = ccb({ afni: 60000, under6: 1, from6: 1, disabled: 0 });
  check(Math.abs(a.annual - 12101.995) < 0.01 && a.max === 15040, 'ccb: $60,000, one under 6 and one 6 to 17 = $12,102');
  check(Math.round(ccb({ afni: 100000, under6: 1, from6: 1, disabled: 0 }).annual) === 8040, 'ccb: $100,000 second step leaves $8,040');
  check(ccb({ afni: 30000, under6: 2, from6: 0, disabled: 0 }).annual === 16314 && ccb({ afni: 38237, under6: 1, from6: 0, disabled: 0 }).annual === 8157, 'ccb: full amount at or under $38,237');
  check(Math.round(ccb({ afni: 100000, under6: 1, from6: 0, disabled: 1 }).cdb) === 3480 - Math.round(0.032 * 17153), 'ccb: CDB reduced 3.2% over $82,847 for one child');
  check(zeroPoint({ under6: 0, from6: 0, disabled: 0 }) === null && ccb({ afni: 1e7, under6: 1, from6: 0, disabled: 0 }).annual === 0, 'ccb: no children gives nothing; huge income gives 0');
  await page.goto(`${BASE}${path}`); await page.waitForTimeout(300);
  check((await page.textContent('.cb .cb-year')).includes('12,102'), 'ccb: page shows 12,102 (' + (await page.textContent('.cb .cb-year')) + ')');
  await page.fill('.cb [data-k="u6"]', '0'); await page.fill('.cb [data-k="o6"]', '0'); await page.waitForTimeout(100);
  check(await page.isVisible('.cb .cb-err') && !(await page.textContent('.cb')).includes('NaN'), 'ccb: no children shows a message');
};
