// #T1241 Fraction calculator
export const path = '/everyday/fraction-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/fraction-calculator/`); await page.waitForTimeout(500);
  const t = async (c) => (await page.textContent(`.frc ${c}`)).trim();
  const set = async (a, op, b) => { await page.fill('.frc [data-k="a"]', a); await page.selectOption('.frc [data-k="op"]', op); await page.fill('.frc [data-k="b"]', b); };
  check((await t('.frc-big')) === '3/4 + 5/6 = 19/12', 'frac: 3/4 + 5/6 = 19/12 on load');
  const forms = await t('.frc-res .frc-forms');
  check(forms.includes('1 7/12') && forms.includes('1.58(3)') && forms.includes('158.(3)%'), 'frac: mixed 1 7/12, decimal 1.58(3), 158.(3)%');
  check((await t('.frc-ol')).includes('lowest common multiple of 4 and 6 is 12'), 'frac: working shows LCM 12');
  await set('2 1/2', '÷', '3/4');
  check((await t('.frc-big')).endsWith('= 10/3') && (await t('.frc-res .frc-forms')).includes('3 1/3'), 'frac: 2 1/2 ÷ 3/4 = 10/3 = 3 1/3');
  await set('1/2', '÷', '0');
  check((await t('.frc-err')).includes('divide by zero'), 'frac: divide by zero gives a message');
  await set('1/0', '+', '1/2');
  check((await t('.frc-err')).includes('bottom number cannot be 0'), 'frac: zero denominator message');
  await set('1/2', '-', '3/4');
  check((await t('.frc-big')).endsWith('= -1/4'), 'frac: 1/2 - 3/4 = -1/4');
  await set('abc', '+', '1');
  check((await t('.frc-err')).includes('not a fraction') && !(await page.textContent('.frc')).includes('NaN'), 'frac: junk input gives a message, no NaN');
  await page.fill('.frc [data-k="c"]', '0.(9)');
  check((await t('.frc-cf')).includes('Fraction1'), 'frac: 0.(9) converts to 1');
  await page.fill('.frc [data-k="c"]', '37.5%');
  check((await t('.frc-cf')).includes('3/8') && (await t('.frc-cf')).includes('0.375'), 'frac: 37.5% = 3/8 = 0.375');
  await page.fill('.frc [data-k="c"]', '0.1(6)');
  check((await t('.frc-cf')).includes('1/6'), 'frac: 0.1(6) = 1/6');
};
