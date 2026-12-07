// #T1244 Long division calculator
import { divide as ldDiv, parseNum as ldNum } from '../../src/lib/everyday/long-division-calculator.ts';
export const path = '/everyday/long-division-calculator/';
export default async ({ page, check, BASE }) => {
  { const a = ldDiv(ldNum('7.5'), ldNum('0.2'), 0), b = ldDiv(ldNum('12.7'), ldNum('5'), 0), c = ldDiv(ldNum('9876'), ldNum('24'), 0); check(a.quotient === '37' && a.remainder === '0.1' && b.quotient === '2.5' && b.remainder === '0.2' && c.remainder === '12', 'lda: remainder is given in the original numbers when the point was moved (7.5 / 0.2 = 37 r 0.1)'); }
  await page.goto(`${BASE}/everyday/long-division-calculator/`); await page.waitForTimeout(500);
  const t = async (c) => (await page.textContent(`.lda ${c}`)).trim();
  const set = async (a, b, p) => { await page.fill('.lda [data-k="a"]', a); await page.fill('.lda [data-k="b"]', b); if (p != null) await page.selectOption('.lda [data-k="places"]', p); };
  check((await t('.lda-big')) === '1234 ÷ 5 = 246 remainder 4', 'lda: 1234 / 5 = 246 R4');
  check((await t('.lda-pre')).split('\n')[0].trim() === '246' && (await t('.lda-ol')).includes('34 − 30 = 4'), 'lda: layout and last step shown');
  await page.selectOption('.lda [data-k="places"]', '1'); check((await t('.lda-big')) === '1234 ÷ 5 = 246.8', 'lda: 1 decimal place 246.8');
  await set('10', '3', '3'); check((await t('.lda-big')) === '10 ÷ 3 = 3.333…' && (await t('.lda-note')).includes('keeps going'), 'lda: 10/3 cut off, says it keeps going');
  await set('12.5', '0.5', '0'); check((await t('.lda-big')) === '12.5 ÷ 0.5 = 25', 'lda: decimals 12.5 / 0.5 = 25');
  await set('7', '8', '3'); check((await t('.lda-big')) === '7 ÷ 8 = 0.875', 'lda: 7/8 = 0.875');
  await set('5', '0', '0'); check((await t('.lda-err')).includes('divide by zero'), 'lda: divide by zero message');
  await set('-5', '2', '0'); check((await t('.lda-err')).includes('positive'), 'lda: negative gives a message');
  await set('', '2', '0'); check((await t('.lda-err')).includes('Type a number') && !(await page.textContent('.lda')).includes('NaN'), 'lda: blank gives a message, no NaN');
  await page.click('.lda [data-mode="mul"]');
  check((await t('.lda-big')) === '234 × 56 = 13104' && (await t('.lda-pre')).includes('11700'), 'lda: 234 x 56 = 13104 with partial 11700');
  await set('1.5', '0.25'); check((await t('.lda-big')) === '1.5 × 0.25 = 0.375', 'lda: 1.5 x 0.25 = 0.375');
};
