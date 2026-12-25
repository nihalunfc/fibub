// #T1850 Chicken coop size
export const path = '/everyday/chicken-coop-size/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/chicken-coop-size/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.ccs .${s}`)).trim();
  // 6 standard: coop 18, run 60, 2 boxes, roost 48 in
  check((await t('ccs-coop')) === 'Coop floor: 18 sq ft' && (await t('ccs-run')).includes('Run: 60 sq ft') && (await t('ccs-run')).includes('78 sq ft'), 'chicken-coop-size: 6 standard hens -> coop 18, run 60, total 78');
  const li = await page.locator('.ccs .ccs-list li').allTextContents();
  check(li[0].includes('Nest boxes: 2') && li[1].includes('48 in') && li[2].includes('6 sq ft'), 'chicken-coop-size: 2 boxes, 48 in roost, 6 sq ft vents');
  await page.fill('.ccs [data-k="n"]', '9');
  check((await t('ccs-coop')) === 'Coop floor: 27 sq ft' && (await page.locator('.ccs .ccs-list li').first().textContent()).includes('Nest boxes: 3'), 'chicken-coop-size: 9 hens -> 27 sq ft, 3 boxes');
  await page.selectOption('.ccs [data-k="s"]', 'bantam');
  check((await t('ccs-coop')) === 'Coop floor: 18 sq ft', 'chicken-coop-size: bantam 2 sq ft each');
  await page.selectOption('.ccs [data-k="run"]', '0'); await page.selectOption('.ccs [data-k="s"]', 'standard');
  check((await t('ccs-coop')) === 'Coop floor: 72 sq ft' && (await t('ccs-run')).startsWith('No run'), 'chicken-coop-size: no run -> 8 sq ft each, 72');
  await page.selectOption('.ccs [data-k="u"]', 'm');
  check((await t('ccs-coop')) === 'Coop floor: 6.7 m²', 'chicken-coop-size: metres 72 sq ft = 6.7 m2');
  await page.fill('.ccs [data-k="n"]', '0');
  check((await t('ccs-say')).includes('1 or more') && !(await page.textContent('.ccs')).includes('NaN'), 'chicken-coop-size: zero hens message');
};
