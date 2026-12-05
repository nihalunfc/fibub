// #T1178 GST/HST credit calculator
import { gstCredit } from '../../src/lib/money/gst-credit.ts';
export const path = '/money/gst-hst-credit-calculator/';
export default async ({ page, check, BASE }) => {
  const g = (afni, married, children) => +gstCredit({ afni, married, children }).annual.toFixed(2);
  check(g(14000, false, 0) === 493.72 && g(20000, false, 0) === 613.72 && g(30000, false, 0) === 679, 'gst: single no children phase-in matches CRA table (493.72, 613.72, 679)');
  check(g(50000, false, 0) === 500.6 && g(48000, true, 0) === 811.6 && g(55000, true, 3) === 1163.6 && g(65000, true, 0) === 0, 'gst: reduction matches CRA examples');
  check(g(50000, false, 1) === 945.6 && g(70000, false, 2) === 179.6, 'gst: single parent examples 945.60 and 179.60');
  const o = gstCredit({ afni: 50000, married: true, children: 2, ontario: true });
  check(Math.abs(o.ostc - 964.36) < 0.01 && o.people === 4, 'gst: Ontario Sales Tax Credit couple + 2 kids at 50,000 = 964.36');
  check(gstCredit({ afni: 200000, married: false, children: 0, ontario: true }).ostc === 0, 'gst: very high income gives 0');
  await page.goto(`${BASE}${path}`); await page.waitForTimeout(300);
  check((await page.textContent('.gc .gc-year')).includes('679.00'), 'gst: page shows $679.00 (' + (await page.textContent('.gc .gc-year')) + ')');
  await page.selectOption('.gc [data-k="on"]', '1'); await page.waitForTimeout(100);
  check(await page.isVisible('.gc .gc-ostc') && (await page.textContent('.gc .gc-ostc')).includes('339.88'), 'gst: Ontario box shows $339.88 (378 less 4% of 953)');
  await page.fill('.gc [data-k="inc"]', '-5'); await page.waitForTimeout(100);
  check(await page.isVisible('.gc .gc-err') && !(await page.textContent('.gc')).includes('NaN'), 'gst: negative income shows a message');
};
