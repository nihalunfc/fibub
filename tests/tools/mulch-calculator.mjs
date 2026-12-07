// #T1211 Mulch calculator
export const path = '/everyday/mulch-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/mulch-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.ml .${s}`)).trim();
  await page.evaluate(() => document.querySelectorAll('.tool-ui details').forEach((d) => (d.open = true)));
  check((await t('ml-vol')) === '0.585 m³ (0.765 cubic yards)', 'mulch-calculator: 8 + pi m2 x 5 cm x 1.05 = 0.585 m3 = 0.765 yd3');
  check((await t('ml-vol2')).startsWith('20.7 cubic feet · 585 litres') && (await t('ml-bags')) === 'Bags: 12 (each 50 L)', 'mulch-calculator: 20.7 cu ft, 585 L, 12 bags of 50 L');
  check((await t('ml-wt')).startsWith('Weight: about 0.18 tonnes (0.19 US tons) at 0.3 t/m³'), 'mulch-calculator: mulch 0.30 t/m3 -> 0.18 t');
  await page.selectOption('.ml [data-k="mat"]', '1.20');
  check((await t('ml-wt')).includes('0.70 tonnes') || (await t('ml-wt')).includes('0.7 tonnes'), 'mulch-calculator: topsoil 1.2 t/m3 -> 0.70 t');
  await page.selectOption('.ml [data-k="bag"]', '56.634');
  check((await t('ml-bags')).startsWith('Bags: 11 '), 'mulch-calculator: 2 cu ft bags (56.6 L) -> 585/56.6 = 11 bags');
  await page.fill('.ml [data-k="pb"]', '5'); await page.fill('.ml [data-k="pm"]', '40');
  check((await t('ml-cost')).includes('In bags: 55') && (await t('ml-cost')).includes('Bulk: 23.4') && (await t('ml-cost')).includes('Bulk is cheaper'), 'mulch-calculator: 11 x 5 = 55 vs 0.585 x 40 = 23.4');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.ml .ml-csv')]);
  check(dl.suggestedFilename() === 'mulch.csv', 'mulch-calculator: Download CSV saves mulch.csv (button no longer shares a class with the depth label)');
  await page.selectOption('.ml [data-k="u"]', 'i');
  check((await page.inputValue('.ml [data-k="d"]')) === '1.97' && (await t('ml-vol')).startsWith('0.585 m³'), 'mulch-calculator: switching to imperial keeps the volume (5 cm = 1.97 in)');
  await page.fill('.ml [data-k="d"]', '0');
  check((await t('ml-say')).includes('depth more than 0') && !(await page.textContent('.ml')).includes('NaN'), 'mulch-calculator: zero depth gives a message');
};
