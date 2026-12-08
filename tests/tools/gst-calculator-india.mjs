// #T1111 GST calculator India
import { gstLine } from '../../src/lib/india/gst.ts';
export const path = '/money/gst-calculator-india/';
export default async ({ page, check, BASE }) => {
  // (no browser) New with the article on Roche et al. (2026), doi:10.1371/journal.pmed.1004572: GST on HFSS foods to 28 % or 40 %.
  const move = (o, n) => gstLine(gstLine(1000, o, 'remove').base, n, 'add').total;
  check(gstLine(1000, 12, 'remove').base === 892.86 && move(12, 40) === 1250 && Math.abs(1.40 / 1.12 - 5 / 4) < 1e-12, 'gst-calculator-india: (no browser) 1,000 incl. 12 % -> 892.86 before GST -> 1,250.00 at 40 % (1.40/1.12 = 5/4, a quarter more)');
  check(move(18, 28) === 1084.75 && move(18, 40) === 1186.44 && move(12, 28) === 1142.86, 'gst-calculator-india: (no browser) 1,000 incl. 18 % -> 1,084.75 at 28 %, 1,186.44 at 40 %; incl. 12 % -> 1,142.86 at 28 %');
  check(gstLine(1000, 28, 'add').gst + gstLine(1000, 12, 'add').gst === gstLine(1000, 40, 'add').gst, 'gst-calculator-india: (no browser) 28 % plus a 12 % top-up on the same value = one 40 % line (400)');
  await page.goto(`${BASE}/money/gst-calculator-india/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.gstc ${s}`)).trim();
  check((await t('.gstc-big')) === 'Total with GST: ₹1,180.00' && (await t('.gstc-sum')).includes('CGST ₹90.00 + SGST ₹90.00'), 'gst-calculator-india: 1000 + 18% = 1,180, CGST 90 + SGST 90');
  await page.selectOption('.gstc [data-k="mode"]', 'remove'); await page.fill('.gstc .gstc-am', '1180');
  check((await t('.gstc-big')) === 'Price without GST: ₹1,000.00', 'gst-calculator-india: 1180 incl. 18% -> 1,000 base');
  await page.selectOption('.gstc [data-k="supply"]', 'inter');
  check((await t('.gstc-sum')).includes('IGST ₹180.00') && !(await t('.gstc-sum')).includes('CGST'), 'gst-calculator-india: IGST 180');
  await page.selectOption('.gstc [data-k="mode"]', 'add'); await page.selectOption('.gstc .gstc-rt', '5'); await page.fill('.gstc .gstc-am', '999.99');
  check((await t('.gstc-sum')).includes('GST ₹50.00') && (await t('.gstc-big')) === 'Total with GST: ₹1,049.99', 'gst-calculator-india: 999.99 at 5% rounds to 50.00');
  await page.click('.gstc .gstc-add'); await page.locator('.gstc .gstc-am').nth(1).fill('2000'); await page.locator('.gstc .gstc-rt').nth(1).selectOption('40');
  check((await page.locator('.gstc .gstc-tbl tbody tr').count()) === 2 && (await t('.gstc-big')) === 'Total with GST: ₹3,849.99', 'gst-calculator-india: two lines, 5% and 40% = 3,849.99');
  await page.fill('.gstc .gstc-am >> nth=0', '-5'); await page.fill('.gstc .gstc-am >> nth=1', '');
  const s = await page.textContent('.gstc');
  check(s.includes('more than 0') && !s.includes('NaN'), 'gst-calculator-india: negative amount gives a message, no NaN');
};
