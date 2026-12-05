// #T1108 GST calculator India
export const path = '/money/gst-calculator-india/';
export default async ({ page, check, BASE }) => {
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
