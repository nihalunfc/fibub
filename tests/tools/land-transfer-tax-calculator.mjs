// #T1183 land-transfer-tax-calculator
export const path = '/money/land-transfer-tax-calculator/';
import { ontarioLtt, ontarioRefund } from '../../src/lib/money/land-transfer-tax.ts';
export default async ({ page, check, BASE }) => {
  // Pure maths, no browser: the Ontario first-time refund is the tax up to $4,000, so a $368,333 home pays nothing.
  check(ontarioRefund(800000, ontarioLtt(800000)) === 4000 && ontarioRefund(300000, ontarioLtt(300000)) === ontarioLtt(300000) && ontarioLtt(368333.34) - ontarioRefund(368333.34, ontarioLtt(368333.34)) === 0, 'land-transfer-tax-calculator: Ontario refund is the tax up to $4,000');
  await page.goto(`${BASE}/money/land-transfer-tax-calculator/`); await page.waitForTimeout(400);
  const line = async () => (await page.textContent('.mc .mc-line')).trim();
  const all = async () => (await page.textContent('.mc-out')).trim();
  const set = async (k, v) => { await page.fill(`.mc [data-k="${k}"]`, v); await page.waitForTimeout(80); };
  const a = await all();
  check(a.includes('$12,475.00'), 'land-transfer-tax-calculator: Ontario 800k tax 12,475');
  await page.selectOption('.mc [data-k="where"]', 'to'); await page.waitForTimeout(80);
  check((await line()).includes('$24,950.00'), 'land-transfer-tax-calculator: Toronto 800k total 24,950');
  await page.check('.mc [data-k="ftb"]'); await page.waitForTimeout(80);
  check((await line()).includes('$16,475.00') && (await all()).includes('$4,475.00'), 'land-transfer-tax-calculator: first-time buyer in Toronto pays 16,475 (Ontario refund is the full $4,000)');
  await page.selectOption('.mc [data-k="where"]', 'bc'); await set('price', '900000'); await page.uncheck('.mc [data-k="ftb"]'); await page.waitForTimeout(80);
  check((await line()).includes('$16,000.00'), 'land-transfer-tax-calculator: BC 900k is 16,000');
  await page.selectOption('.mc [data-k="where"]', 'mb'); await set('price', '400000');
  check((await line()).includes('$5,650.00'), 'land-transfer-tax-calculator: Manitoba 400k is 5,650');
  await set('price', '0');
  check((await line()).includes('Type the purchase price') && !(await all()).includes('NaN'), 'land-transfer-tax-calculator: zero price gives a message');
};
