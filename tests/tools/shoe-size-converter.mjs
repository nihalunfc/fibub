// #T1418 Shoe Sizes
export const path = '/everyday/shoe-size-converter/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/shoe-size-converter/`); await page.waitForTimeout(300);
  const big = async () => page.textContent('.ssc .ssc-big');
  check(/UK 7 .* US 8 .* EU 41/.test(await big()), 'shoe-size-converter: 26 cm man is UK 7, US 8, EU 41');
  await page.selectOption('.ssc [data-k=cat]', 'women'); await page.waitForTimeout(100);
  check(/US 9\.5/.test(await big()), 'shoe-size-converter: women size differs');
  await page.selectOption('.ssc [data-k=sys]', 'eu'); await page.fill('.ssc [data-k=val]', '41'); await page.waitForTimeout(100);
  check(/Foot length/.test(await page.textContent('.ssc .ssc-out')), 'shoe-size-converter: EU input shows foot length');
  await page.fill('.ssc [data-k=val]', '90'); await page.waitForTimeout(100);
  check(/Type a number|outside/.test((await big()) + (await page.textContent('.ssc .ssc-warn'))), 'shoe-size-converter: silly input handled');
};
