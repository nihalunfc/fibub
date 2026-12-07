// #T1119 Flooring calculator
export const path = '/everyday/flooring-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/flooring-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.fl .${s}`)).trim();
  check((await t('fl-main')) === 'Buy 10 boxes' && (await t('fl-area')).includes('180 sq ft'), 'flooring: 15x12 laminate +10% at 20/box -> 10 boxes');
  check((await t('fl-buy')).includes('198 sq ft') && (await t('fl-buy')).includes('9.9'), 'flooring: shows 198 sq ft and 9.9 boxes working');
  await page.check('.fl [data-k="ul"]');
  check((await t('fl-under')).includes('198 sq ft') && (await t('fl-under')).includes('2 rolls'), 'flooring: underlay 198 sq ft = 2 rolls');
  await page.fill('.fl [data-k="price"]', '2');
  check((await t('fl-cost')).includes('flooring 400'), 'flooring: 200 sq ft bought x 2 = 400');
  await page.click('.fl .fl-ap');
  await page.fill('.fl .fl-part >> nth=1 >> .fl-l', '5'); await page.fill('.fl .fl-part >> nth=1 >> .fl-w', '4');
  check((await t('fl-area')).includes('200 sq ft') && (await t('fl-main')) === 'Buy 11 boxes', 'flooring: L-shape adds 5x4 -> 200 sq ft, 11 boxes');
  await page.selectOption('.fl [data-k="kind"]', 'carpet');
  check((await t('fl-main')).includes('19.95 ft of 12 ft wide'), 'flooring: carpet 15+4 ft strips +5% -> 19.95 ft of 12 ft wide');
  await page.fill('.fl [data-k="roll"]', '0');
  check((await t('fl-say')).includes('roll width') && !(await page.textContent('.fl')).includes('NaN'), 'flooring: roll width 0 gives a message, no NaN');
};
