// #T2009 Ice melt calculator
export const path = '/everyday/ice-melt-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/ice-melt-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.imc .${s}`)).trim();
  // 20 x 24 = 480 sq ft; 22 F snow -> 2.5 lb per 1,000; 1.2 lb
  check((await t('imc-out')).startsWith('1.2 lb (0.5 kg)') && (await t('imc-more')).startsWith('1 bag · 8'), 'ice-melt-calculator: 480 sq ft at 22 F snow -> 1.2 lb, 1 bag');
  await page.selectOption('.imc [data-k="ice"]', '1');
  check((await t('imc-out')).startsWith('1.4 lb'), 'ice-melt-calculator: ice at 22 F -> 3 lb per 1,000 = 1.4 lb');
  await page.fill('.imc [data-k="temp"]', '5');
  check((await t('imc-say')).includes('Too cold'), 'ice-melt-calculator: rock salt at 5 F says too cold');
  await page.selectOption('.imc [data-k="prod"]', 'cacl2');
  check(!(await t('imc-say')).includes('Too cold') && (await t('imc-out')).startsWith('1 lb') , 'ice-melt-calculator: calcium chloride at 5 F works, 3 x 0.7 = 2.1 per 1,000 = 1 lb');
  await page.selectOption('.imc [data-k="prod"]', 'sand');
  check((await t('imc-out')).startsWith('96 lb') && (await t('imc-more')).startsWith('2 bags'), 'ice-melt-calculator: sand 200 lb per 1,000 -> 96 lb, 2 bags');
  await page.fill('.imc [data-k="len"]', '0');
  check((await t('imc-say')).includes('more than 0') && !(await page.textContent('.imc')).includes('NaN'), 'ice-melt-calculator: zero length gives a message, no NaN');
};
