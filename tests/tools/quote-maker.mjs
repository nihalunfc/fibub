// #T1612 Quote maker
export const path = '/documents/quote-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/quote-maker/`); await page.waitForTimeout(300);
  const total = async () => (await page.textContent('.qm .qm-total')).trim();
  const L = '.qm [data-list="labour"]', M = '.qm [data-list="materials"]';
  check((await page.textContent('.qm .qm-say')).includes('Add at least one') && !(await page.textContent('.qm')).includes('NaN'), 'quote-maker: blank quote gives a message, no NaN');
  await page.fill(`${L} [data-f="desc"]`, 'Tiling'); await page.fill(`${L} [data-f="qty"]`, '12'); await page.fill(`${L} [data-f="rate"]`, '45');
  await page.fill(`${M} [data-f="desc"]`, 'Tiles'); await page.fill(`${M} [data-f="qty"]`, '8'); await page.fill(`${M} [data-f="rate"]`, '32.5');
  await page.click('.qm [data-add="materials"]');
  await page.locator(`${M} [data-f="desc"]`).nth(1).fill('Grout'); await page.locator(`${M} [data-f="qty"]`).nth(1).fill('3'); await page.locator(`${M} [data-f="rate"]`).nth(1).fill('12');
  check((await total()) === 'Total $836.00', 'quote-maker: 540 labour + 296 materials = $836.00');
  await page.fill('.qm [data-k="taxRate"]', '10'); await page.fill('.qm [data-k="depositPct"]', '25');
  check((await total()) === 'Total $919.60 · deposit $229.90', 'quote-maker: 10% tax -> 919.60, 25% deposit 229.90');
  const doc = await page.textContent('.qm .qm-doc');
  check(doc.includes('Balance after deposit') && doc.includes('$689.70'), 'quote-maker: balance after deposit $689.70');
  await page.fill('.qm [data-k="date"]', '2026-12-08');
  check((await page.textContent('.qm .qm-doc')).includes('valid until 2027-01-07'), 'quote-maker: 30 days from 2026-12-08 is 2027-01-07');
  await page.fill('.qm [data-k="validDays"]', '0');
  check(!(await page.textContent('.qm .qm-doc')).includes('valid until'), 'quote-maker: 0 days shows no expiry');
  await page.fill('.qm [data-k="depositPct"]', '250');
  check((await total()).includes('deposit $919.60'), 'quote-maker: deposit above 100% is capped');
  await page.fill(`${L} [data-f="qty"]`, '-2');
  check((await page.textContent('.qm .qm-say')).includes('negative'), 'quote-maker: negative hours gives a message');
};
