// #T1484 SVG to PNG
export const path = '/everyday/svg-to-png/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/svg-to-png/`); await page.waitForTimeout(300);
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="50" viewBox="0 0 200 100"><rect width="200" height="100" fill="#06c"/></svg>';
  await page.fill('.sp .sp-code', svg); await page.waitForTimeout(300);
  check((await page.innerText('.sp .sp-items')).includes('100 × 50 px'), 'svg-to-png: size read from the SVG');
  check((await page.innerText('.sp .sp-size')).includes('200 × 100'), 'svg-to-png: default 2x gives 200 x 100');
  await page.fill('.sp .sp-scale', '4'); await page.waitForTimeout(100);
  check((await page.innerText('.sp .sp-size')).includes('400 × 200'), 'svg-to-png: 4x gives 400 x 200');
  await page.fill('.sp .sp-code', svg.replace('</svg>', '<image href="photo.jpg"/></svg>')); await page.waitForTimeout(300);
  check((await page.innerText('.sp .sp-warn')).includes('photo.jpg'), 'svg-to-png: warns about outside pictures');
  await page.click('.sp .sp-go'); await page.waitForSelector('.sp .sp-dl:not([hidden])', { timeout: 10000 });
  const sig = await page.evaluate(async () => new Uint8Array(await (await fetch(document.querySelector('.sp .sp-dl').href)).arrayBuffer()).slice(0, 4).join(','));
  check(sig === '137,80,78,71', 'svg-to-png: download is a PNG');
};
