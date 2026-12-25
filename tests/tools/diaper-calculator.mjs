// #T2006 Diaper calculator
export const path = '/everyday/diaper-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/diaper-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.dc .${s}`)).trim();
  check((await t('dc-now')) === 'Newborn: about 10 diapers a day', 'diaper-calculator: newborn 10 a day');
  check((await t('dc-sum')).startsWith('To age 1: 2,861 diapers, 51 packs, 714') && (await t('dc-sum')).includes('To age 2: 5,418 diapers, 94 packs, 1,316'), 'diaper-calculator: 2,861 to age 1, 5,418 to age 2 (60 per pack, 14 a pack)');
  check((await t('dc-tot')).includes('6,514 diapers, 113 packs, 1,582'), 'diaper-calculator: 6,514 until potty at 30 months');
  check((await t('dc-cloth')).includes('Cloth: 768') && (await t('dc-cloth')).includes('Cloth is about 814 cheaper'), 'diaper-calculator: cloth 360 + 272 loads x 1.5 = 768, so 814 cheaper than 1,582');
  await page.fill('.dc [data-k="wt"]', '5.4');
  check((await t('dc-wsize')).includes('Size 1 or Size 2'), 'diaper-calculator: 5.4 kg = 11.9 lb fits size 1 or 2');
  await page.evaluate(() => document.querySelectorAll('.tool-ui details').forEach((d) => (d.open = true)));
  await page.fill('.dc [data-k="age"]', '12'); await page.fill('.dc [data-k="scale"]', '200');
  check((await t('dc-now')) === 'Size 4: about 14 diapers a day', 'diaper-calculator: 12 months at 200% = 14 a day');
  await page.fill('.dc [data-k="potty"]', '5');
  check((await t('dc-now')).includes('Potty-trained age must be above') && !(await page.textContent('.dc')).includes('NaN'), 'diaper-calculator: potty age below baby age gives a message');
  await page.fill('.dc [data-k="age"]', '-3');
  check((await t('dc-now')).includes('Type the age'), 'diaper-calculator: negative age gives a message');
};
