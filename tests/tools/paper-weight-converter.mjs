// #T1995 Paper weight converter
export const path = '/documents/paper-weight-converter/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/paper-weight-converter/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.pwc .${s}`)).trim();
  check((await t('pwc-big')) === '80 gsm = 21.3 lb bond', 'paper-weight-converter: 80 gsm = 21.3 lb bond');
  const rows = await page.locator('.pwc-tbl tbody tr').allTextContents();
  check(rows.some((r) => r.includes('Cover') && r.includes('29.6 lb')) && rows.some((r) => r.includes('Text') && r.includes('54 lb')), 'paper-weight-converter: 80 gsm = 29.6 lb cover, 54 lb text');
  check((await t('pwc-thick')).includes('0.1 mm') && (await t('pwc-use')).includes('office'), 'paper-weight-converter: 80 gsm is about 0.1 mm, office use');
  check((await t('pwc-pack')).includes('500 sheets weigh about 2.49 kg'), 'paper-weight-converter: 500 sheets of A4 80 gsm = 2.49 kg');
  await page.selectOption('.pwc [data-k="unit"]', 'bond'); await page.fill('.pwc [data-k="v"]', '20');
  check((await t('pwc-big')) === '20 lb bond = 75.2 gsm', 'paper-weight-converter: 20 lb bond = 75.2 gsm');
  await page.fill('.pwc [data-k="v"]', '-3');
  check((await t('pwc-big')).includes('more than 0') && !(await page.textContent('.pwc')).includes('NaN'), 'paper-weight-converter: negative gives a message');
  await page.selectOption('.pwc [data-k="unit"]', 'gsm'); await page.fill('.pwc [data-k="v"]', '300');
  check((await t('pwc-use')).includes('Business cards'), 'paper-weight-converter: 300 gsm is business card stock');
};
