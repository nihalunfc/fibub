// #T1190 Stamp duty
export const path = '/money/stamp-duty-calculator/';
import { stampDuty } from '../../src/lib/money/stamp-duty.ts';
export default async ({ page, check, BASE }) => {
  // Pure maths, no browser: Wales higher rates start at £40,000.
  check(stampDuty({ country: 'wal', price: 30000, ftb: false, additional: true, nonResident: false }).tax === 0 && stampDuty({ country: 'wal', price: 40000, ftb: false, additional: true, nonResident: false }).tax === 2000, 'stamp-duty-calculator: Wales higher rates only from £40,000');
  await page.goto(`${BASE}/money/stamp-duty-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.sd ${s}`)).trim();
  check((await t('.sd-tax')) === '£5,000', 'stamp-duty-calculator: England 300,000 -> £5,000');
  await page.check('.sd [data-k="additional"]'); await page.check('.sd [data-k="nr"]');
  check((await t('.sd-tax')) === '£26,000', 'stamp-duty-calculator: second home + non-resident -> £26,000');
  await page.uncheck('.sd [data-k="additional"]'); await page.uncheck('.sd [data-k="nr"]');
  await page.fill('.sd [data-k="price"]', '400000'); await page.check('.sd [data-k="ftb"]');
  check((await t('.sd-tax')) === '£5,000', 'stamp-duty-calculator: first-time buyer 400,000 -> £5,000');
  await page.fill('.sd [data-k="price"]', '600000');
  check((await t('.sd-note')).includes('not available above'), 'stamp-duty-calculator: FTB over 500,000 loses relief, message shown');
  await page.fill('.sd [data-k="price"]', '300000'); await page.uncheck('.sd [data-k="ftb"]');
  await page.selectOption('.sd [data-k="country"]', 'sco');
  check((await t('.sd-tax')) === '£4,600' && (await t('.sd-tname')) === 'LBTT to pay', 'stamp-duty-calculator: Scotland 300,000 -> LBTT £4,600');
  await page.selectOption('.sd [data-k="country"]', 'wal');
  check((await t('.sd-tax')) === '£4,500', 'stamp-duty-calculator: Wales 300,000 -> £4,500');
  await page.check('.sd [data-k="additional"]');
  check((await t('.sd-tax')) === '£19,950', 'stamp-duty-calculator: Wales higher rates -> £19,950');
  await page.fill('.sd [data-k="price"]', '-5');
  check((await t('.sd-say')).includes('more than') && !(await page.textContent('.sd')).includes('NaN'), 'stamp-duty-calculator: negative price gives a message, no NaN');
};
