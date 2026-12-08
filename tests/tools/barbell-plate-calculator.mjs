// #T2026 Barbell plate calculator
export const path = '/everyday/barbell-plate-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/barbell-plate-calculator/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.bpc .${s}`)).trim();
  check((await t('bpc-big')) === 'Load 140 kg' && (await t('bpc-side')) === 'Each side: 3 × 20 kg', 'barbell-plate-calculator: 140 kg on 20 kg bar -> 3 x 20 each side');
  check((await t('bpc-say')).includes('exactly your target') && (await t('bpc-say')).includes('308.65 lb'), 'barbell-plate-calculator: exact, 140 kg = 308.65 lb');
  const rows = await page.locator('.bpc-tbl tbody tr').allTextContents();
  check(rows.length === 5 && rows[1].includes('55 kg') && rows[3].includes('112.5 kg'), 'barbell-plate-calculator: warm-ups 20, 55, 85, 112.5, 125');
  await page.fill('.bpc [data-k="target"]', '102');
  check((await t('bpc-big')) === 'Load 102.5 kg' && (await t('bpc-say')).includes('0.5 kg over'), 'barbell-plate-calculator: 102 -> 102.5 closest, 0.5 over');
  await page.selectOption('.bpc [data-k="unit"]', 'lb');
  check((await page.inputValue('.bpc [data-k="target"]')) === '315' && (await t('bpc-side')) === 'Each side: 3 × 45 lb', 'barbell-plate-calculator: 315 lb on 45 lb bar -> 3 x 45');
  await page.fill('.bpc [data-k="target"]', '30');
  check((await t('bpc-say')).includes('already heavier'), 'barbell-plate-calculator: target under the bar says so');
  await page.fill('.bpc [data-k="target"]', '-5');
  check((await t('bpc-say')).includes('more than 0') && !(await page.textContent('.bpc')).includes('NaN'), 'barbell-plate-calculator: negative gives a message, no NaN');
};
