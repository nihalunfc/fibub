// #T2020 US income tax
export const path = '/money/us-income-tax/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/us-income-tax/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.uit .${s}`)).trim();
  const k = (n, v) => page.fill(`.uit [data-k="${n}"]`, v);
  check((await t('uit-big')) === 'Federal tax about $8,770', 'us-income-tax: single $80,000 -> $8,770 (taxable 63,900)');
  check((await t('uit-bal')).startsWith('Refund about $1,230') && (await t('uit-notes')).includes('Marginal rate 22%'), 'us-income-tax: $10,000 withheld -> refund $1,230, marginal 22%');
  check((await page.locator('.uit tbody tr').count()) === 3, 'us-income-tax: income spans 3 brackets');
  await page.selectOption('.uit [data-k="status"]', 'mfj'); await k('wages', '150000'); await k('other', '2000'); await k('adj', '5000'); await k('extra', '1'); await k('kids', '2'); await k('withheld', '0');
  check((await t('uit-big')) === 'Federal tax about $9,917' && (await t('uit-notes')).includes('Child tax credit $4,400'), 'us-income-tax: married, 150k+2k-5k, 1 extra std, 2 kids -> $9,917');
  await k('item', '50000');
  check((await t('uit-notes')).includes('itemized deduction of $50,000'), 'us-income-tax: itemized above standard is used');
  await k('item', '0'); await k('wages', '10000'); await k('adj', '0'); await k('other', '0'); await k('kids', '0'); await k('extra', '0');
  check((await t('uit-big')) === 'Federal tax about $0', 'us-income-tax: income below the standard deduction -> $0 tax');
  await k('wages', '-5');
  check((await t('uit-say')).includes('cannot be negative') && !(await page.textContent('.uit')).includes('NaN'), 'us-income-tax: negative gives a message, no NaN');
};
