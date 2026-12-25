// #T1350 Wound healing
export const path = '/science/scratch-assay/';
export default async ({ page, check, BASE }) => {
  await page.setViewportSize({ width: page.viewportSize()?.width ?? 375, height: 1100 }); // tall, so the fixed bottom bar never covers the buttons
  await page.goto(`${BASE}/science/scratch-assay/`); await page.waitForTimeout(500);
  await page.click('.sa .sa-ex'); await page.waitForTimeout(1500);
  const tab = async () => (await page.textContent('.sa .sa-tab')).replace(/\s+/g, ' ');
  const big = async () => await page.textContent('.sa .sa-big');
  check((await big()).includes('87.17') && (await big()).includes('7.014'), 'wound-healing: example closure 87.17 % and rate 7.014 um/h');
  check((await tab()).includes('61320') && (await tab()).includes('7868'), 'wound-healing: gap areas 61320 um2 (15330 px) first, 7868 last');
  await page.fill('.sa .sa-dt', '12'); await page.waitForTimeout(400);
  check((await big()).includes('3.507'), 'wound-healing: doubling the time between images halves the rate');
  await page.selectOption('.sa .sa-tm', 'manual'); await page.fill('.sa .sa-t', '0'); await page.waitForTimeout(800);
  check(!(await page.textContent('.sa')).includes('NaN'), 'wound-healing: threshold 0 (no gap anywhere) gives no NaN');
  await page.selectOption('.sa .sa-tm', 'auto'); await page.fill('.sa .sa-dt', '6'); await page.waitForTimeout(600);
  await page.fill('.sa .sa-px', '0'); await page.waitForTimeout(500);
  check(!(await page.textContent('.sa')).includes('NaN'), 'wound-healing: pixel size 0 falls back to pixels, no NaN');
  await page.fill('.sa .sa-px', '2'); await page.waitForTimeout(500);
  await page.locator('.sa .sa-cv').scrollIntoViewIfNeeded();
  await page.click('.sa .sa-tools [data-t="remove"]');
  const b = await page.locator('.sa .sa-cv').boundingBox();
  for (const [fx, fy] of [[0.3, 0.1], [0.7, 0.1], [0.7, 0.4], [0.3, 0.4]]) await page.mouse.click(b.x + b.width * fx, b.y + b.height * fy);
  await page.locator('.sa .sa-fin').scrollIntoViewIfNeeded(); await page.click('.sa .sa-fin'); await page.waitForTimeout(400);
  check(!(await tab()).includes('61320'), 'wound-healing: removing a region changes the first image area');
  const dl = page.waitForEvent('download'); await page.click('.sa .sa-csv'); check((await dl).suggestedFilename().endsWith('-wound-healing.csv'), 'wound-healing: CSV downloads');
};
