// #T1174 Cash counter
import { CASH, tally, parseCustom, wholeCount } from '../../src/lib/money/cash-counter.ts';
export const path = '/money/cash-counter/';
export default async ({ page, check, BASE }) => {
  const inr = CASH[0].denoms;
  const counts = inr.map(() => 0); counts[0] = 12; counts[2] = 250; counts[5] = 8; counts[6] = 15;
  const t = tally(inr, counts, 100, 100);
  check(t.totalMinor === (6000 + 25000 + 80 + 300) * 100 && t.bundles === 2 + 0, 'cash-counter: 12x500 + 250x100 + 8x10 + 15 coins of 20 = 31,380, 2 bundles');
  const cad = CASH[1].denoms, cc = cad.map(() => 0); cc[7] = 3; cc[8] = 3; cc[9] = 3; // 0.25 x3 + 0.10 x3 + 0.05 x3 stays exact
  check(tally(cad, cc).totalMinor === 120, 'cash-counter: CAD coins 3 quarters, 3 dimes, 3 nickels = 1.20 exactly');
  check(wholeCount('-5') === 0 && wholeCount('abc') === 0 && wholeCount('3.9') === 3, 'cash-counter: negative or text counts become 0');
  check(parseCustom('500, 100, 100, x, -5, 0').map((d) => d.value).join() === '500,100', 'cash-counter: custom list drops repeats and junk');
  await page.goto(`${BASE}${path}`); await page.waitForTimeout(300);
  check((await page.textContent('.cc .cc-total')).includes('9,380'), 'cash-counter: example total 9,380 on load (' + (await page.textContent('.cc .cc-total')) + ')');
  await page.fill('.cc .cc-row:nth-child(3) input', '250'); await page.waitForTimeout(100);
  check((await page.textContent('.cc .cc-bund')) === '2', 'cash-counter: 250 notes of 100 = 2 full bundles');
  await page.selectOption('.cc [data-k="cur"]', 'custom'); await page.fill('.cc [data-k="custom"]', ''); await page.waitForTimeout(100);
  check(await page.isVisible('.cc .cc-err') && !(await page.textContent('.cc')).includes('NaN'), 'cash-counter: empty custom list shows a message, no NaN');
};
