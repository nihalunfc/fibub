// #T2358 Device mockups
export const path = '/everyday/device-mockup/';
export default async ({ page, check, BASE, readFileSync }) => {
  await page.goto(`${BASE}/everyday/device-mockup/`); await page.waitForTimeout(800);
  const px = (x, y) => page.evaluate(([x, y]) => Array.from(document.querySelector('.dm-cv').getContext('2d').getImageData(x, y, 1, 1).data), [x, y]);
  const dims = () => page.evaluate(() => [document.querySelector('.dm-cv').width, document.querySelector('.dm-cv').height]);
  await page.waitForTimeout(300);
  check((await dims())[0] === 720 && (await dims())[1] === 720, 'device-mockup: square preview 720 × 720 at first');
  check((await px(5, 5))[0] === 0xe5 && (await px(5, 5))[3] === 255, 'device-mockup: background colour fills the corner');
  const snapshot = () => page.evaluate(() => document.querySelector('.dm-cv').toDataURL().length);
  const png = Buffer.from(await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 300; c.height = 600; const x = c.getContext('2d'); x.fillStyle = '#ff00ff'; x.fillRect(0, 0, 300, 600); return c.toDataURL('image/png').split(',')[1]; }), 'base64');
  await page.setInputFiles('.dm .dm-file', { name: 'shot.png', mimeType: 'image/png', buffer: png }); await page.waitForTimeout(500);
  check((await page.textContent('.dm .dm-info')).includes('300 × 600'), 'device-mockup: screenshot loads');
  const mid = await px(360, 360); check(mid[0] > 240 && mid[1] < 20 && mid[2] > 240, `device-mockup: the screenshot colour (magenta) shows at the screen centre (${mid})`);
  const s0 = await snapshot();
  await page.click('.dm [data-dev="laptop"]'); await page.waitForTimeout(300); check((await snapshot()) !== s0, 'device-mockup: switching to laptop changes the picture');
  await page.click('.dm [data-dev="phone"]');
  await page.click('.dm [data-tilt="22,6"]'); await page.waitForTimeout(500);
  check((await page.textContent('.dm [data-o="yaw"]')) === '22', 'device-mockup: preset sets the turn to 22°');
  const tilted = await px(360, 360); check(tilted[3] === 255, 'device-mockup: tilted device still covers the centre');
  await page.check('.dm .dm-trans'); await page.waitForTimeout(300); check((await px(3, 3))[3] === 0, 'device-mockup: transparent background leaves the corner see-through');
  await page.selectOption('.dm .dm-out', '1080x1920'); await page.waitForTimeout(300); check((await dims())[0] === 405 && (await dims())[1] === 720, 'device-mockup: story size previews 405 × 720');
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), page.click('.dm .dm-dl')]);
  const b = readFileSync(await dl.path());
  check(dl.suggestedFilename() === 'shot-phone-mockup.png' && b.readUInt32BE(16) === 1080 && b.readUInt32BE(20) === 1920, 'device-mockup: downloads a 1080 × 1920 PNG named shot-phone-mockup.png');
  await page.setInputFiles('.dm .dm-file', { name: 'bad.png', mimeType: 'image/png', buffer: Buffer.from('x') }); await page.waitForTimeout(500);
  check((await page.textContent('.dm .dm-err')).includes('could not be opened'), 'device-mockup: a broken file gives a friendly message');
};
