// #T1788 Air purifier size
export const path = '/everyday/air-purifier-size/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/air-purifier-size/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.ap .${s}`)).trim();
  check((await t('ap-need')) === 'CADR of at least 160 cfm' && (await t('ap-conv')).startsWith('= 272 m³/h'), 'air-purifier-size: 300 sq ft, 8 ft, 4 ACH -> 160 cfm = 272 m3/h');
  await page.selectOption('.ap [data-k="goal"]', 'smoke');
  check((await t('ap-need')) === 'CADR of at least 200 cfm' && (await t('ap-say')).includes('gives 200 cfm'), 'air-purifier-size: smoke 5 ACH -> 200 cfm, matches the two-thirds rule');
  await page.selectOption('.ap [data-k="goal"]', 'allergy');
  await page.fill('.ap [data-k="cadr"]', '150');
  check((await t('ap-have')).includes('3.8 air changes') || (await t('ap-have')).includes('3.75'), 'air-purifier-size: 150 cfm gives 3.75 ACH');
  check((await t('ap-have')).includes('covers up to 281 sq ft'), 'air-purifier-size: 150 cfm at 4 ACH covers 281 sq ft');
  await page.selectOption('.ap [data-k="goal"]', 'custom'); await page.fill('.ap [data-k="ach"]', '3');
  check((await t('ap-need')) === 'CADR of at least 120 cfm', 'air-purifier-size: own 3 ACH -> 120 cfm');
  await page.fill('.ap [data-k="ach"]', '0');
  check((await t('ap-say')).includes('air changes per hour') && !(await page.textContent('.ap')).includes('NaN'), 'air-purifier-size: 0 ACH gives a message');
  await page.fill('.ap [data-k="area"]', '0');
  check((await t('ap-say')).includes('more than 0'), 'air-purifier-size: zero area gives a message');
};
