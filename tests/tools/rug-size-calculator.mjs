// #T1790 Rug size calculator
export const path = '/everyday/rug-size-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/rug-size-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.rg .${s}`)).trim();
  check((await t('rg-need')).includes('9 ft × 12 ft') && (await t('rg-pick')).includes('9 × 12 ft'), 'rug-size-calculator: 12 x 15 ft room, 18 in border -> 9 x 12 ft');
  await page.fill('.rg [data-k="bd"]', '30');
  check((await t('rg-pick')).includes('6 × 9 ft'), 'rug-size-calculator: 30 in border -> 7 x 10 ft space -> 8x10 does not fit, 6x9 does');
  await page.fill('.rg [data-k="bd"]', '18');
  await page.selectOption('.rg [data-k="mode"]', 'dining');
  check((await t('rg-need')).includes('7 ft 6 in × 10 ft') && (await t('rg-pick')).includes('8 × 10 ft'), 'rug-size-calculator: 42 x 72 in table + 24 in -> 90 x 120 in -> 8x10');
  await page.selectOption('.rg [data-k="mode"]', 'bed');
  check((await t('rg-need')).includes('6 ft 5.5 in × 9 ft') && (await t('rg-pick')).includes('8 × 10 ft'), 'rug-size-calculator: queen bed lower two thirds -> 77.3 x 108 in -> 8x10');
  await page.selectOption('.rg [data-k="pos"]', 'whole');
  check((await t('rg-pick')).includes('9 × 12 ft'), 'rug-size-calculator: queen bed, whole bed -> 108 x 104 in -> 9x12');
  await page.selectOption('.rg [data-k="mode"]', 'runner');
  check((await t('rg-pick')).includes('2.5 × 10 ft'), 'rug-size-calculator: 3.5 x 12 ft hall -> 30 x 120 in -> 2.5 x 10 ft runner');
  await page.fill('.rg [data-k="hw"]', '0.5');
  check((await t('rg-say')).includes('bigger than the hall') && !(await page.textContent('.rg')).includes('NaN'), 'rug-size-calculator: tiny hall gives a message, no NaN');
};
