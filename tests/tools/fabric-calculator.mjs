// #T1622 Fabric calculator
export const path = '/everyday/fabric-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/fabric-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.fc .${s}`)).trim();
  // 4 pieces 50 x 60 on 112 cm: 2 per row, 2 rows = 120 cm = 1.2 m = 1.31 yd -> 1 3/8 yd
  check((await t('fc-main')) === 'Buy 1.2 m (1 3/8 yd)', 'fabric-calculator: 4 pieces 50x60 on 112 cm -> 1.2 m, 1 3/8 yd');
  await page.fill('.fc [data-k="repeat"]', '32');
  check((await t('fc-main')) === 'Buy 1.3 m (1 1/2 yd)' && (await t('fc-alt')).includes('1.28 m'), 'fabric-calculator: 32 cm repeat -> rows 64, total 128 cm');
  await page.fill('.fc [data-k="repeat"]', '0'); await page.fill('.fc [data-k="shrink"]', '5');
  check((await t('fc-alt')).includes('1.263 m') && (await t('fc-main')) === 'Buy 1.3 m (1 1/2 yd)', 'fabric-calculator: 5% shrinkage -> 120 / 0.95 = 126.3 cm');
  await page.fill('.fc [data-k="shrink"]', '0'); await page.fill('.fc [data-k="seam"]', '1.5');
  check((await t('fc-alt')).includes('1.26 m'), 'fabric-calculator: 1.5 cm seams -> pieces 53 x 63, 2 rows = 126 cm');
  await page.fill('.fc [data-k="seam"]', '0');
  // Edge cases: too wide, turned, blank, negative
  await page.fill('.fc [data-p="w"]', '150'); await page.fill('.fc [data-p="l"]', '20'); await page.fill('.fc [data-p="c"]', '1');
  check((await t('fc-say')).includes('wider than the usable fabric'), 'fabric-calculator: 150 cm piece on 112 cm fabric gives a message');
  await page.check('.fc [data-k="turn"]');
  check((await t('fc-alt')).includes('1.5 m'), 'fabric-calculator: turned 150 x 20 piece needs 150 cm');
  await page.fill('.fc [data-k="width"]', '');
  check((await t('fc-say')).includes('fabric width') && !(await page.textContent('.fc')).includes('NaN'), 'fabric-calculator: blank width gives a message, no NaN');
  await page.fill('.fc [data-k="width"]', '112'); await page.fill('.fc [data-p="w"]', '-5');
  check((await t('fc-say')).includes('more than 0'), 'fabric-calculator: negative size gives a message');
};
