// #T2353 Match colours
export const path = '/everyday/match-colours/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/match-colours/`); await page.waitForTimeout(300);
  const png = (rgb) => page.evaluate((c) => { const k = document.createElement('canvas'); k.width = 40; k.height = 30; const x = k.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 40, 30); return k.toDataURL('image/png').split(',')[1]; }, rgb);
  const blue = Buffer.from(await png('rgb(40,60,120)'), 'base64'), sand = Buffer.from(await png('rgb(200,150,90)'), 'base64');
  await page.setInputFiles('.mc-targets', { name: 'blue.png', mimeType: 'image/png', buffer: blue });
  check((await page.locator('.mc-work').isHidden()), 'match-colours: waits for the reference photo');
  await page.setInputFiles('.mc-ref', { name: 'sand.png', mimeType: 'image/png', buffer: sand });
  await page.waitForTimeout(500);
  const px = () => page.evaluate(() => [...document.querySelector('.mc-cv').getContext('2d').getImageData(20, 15, 1, 1).data]);
  const near = (a, b, t = 2) => a.every((v, i) => Math.abs(v - b[i]) <= t);
  await page.fill('.mc-amt', '100'); await page.waitForTimeout(300);
  let p = await px(); check(near(p, [200, 150, 90, 255]), 'match-colours: 100% gives the reference colour, got ' + p);
  await page.fill('.mc-amt', '50'); await page.waitForTimeout(300);
  p = await px(); check(near(p, [131, 102, 108, 255]), 'match-colours: 50% is halfway (131,102,108), got ' + p);
  await page.fill('.mc-amt', '0'); await page.waitForTimeout(300);
  p = await px(); check(near(p, [40, 60, 120, 255], 1), 'match-colours: 0% leaves the photo alone, got ' + p);
  await page.fill('.mc-amt', '100'); await page.check('.mc-keep'); await page.waitForTimeout(300);
  p = await px(); check(Math.abs((0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2]) - 56) < 25 && p[0] > p[2], 'match-colours: keep-light stays dark-ish but turns warm, got ' + p);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.mc-dl')]);
  check(dl.suggestedFilename() === 'blue-matched.jpg', 'match-colours: downloads blue-matched.jpg');
  const [z] = await Promise.all([page.waitForEvent('download'), page.click('.mc-dlall')]);
  check(z.suggestedFilename() === 'matched-photos.zip', 'match-colours: ZIP download');
};
