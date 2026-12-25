// #T1459 Whiteboard cleaner
export const path = '/documents/whiteboard-cleaner/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/whiteboard-cleaner/`); await page.waitForTimeout(300);
  check(!(await page.isVisible('.wbc .wbc-stage-panel')), 'whiteboard-cleaner: corners hidden until a photo is added');
  const b64 = await page.evaluate(() => {
    const c = document.createElement('canvas'); c.width = 400; c.height = 300; const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 400, 0); g.addColorStop(0, '#b0b0b0'); g.addColorStop(1, '#f0f0f0'); x.fillStyle = g; x.fillRect(0, 0, 400, 300);
    x.strokeStyle = '#1030c0'; x.lineWidth = 6; x.beginPath(); x.moveTo(60, 150); x.lineTo(340, 150); x.stroke();
    return c.toDataURL('image/png').split(',')[1];
  });
  await page.setInputFiles('.wbc .wbc-file', { name: 'board.png', mimeType: 'image/png', buffer: Buffer.from(b64, 'base64') }); await page.waitForTimeout(600);
  check((await page.locator('.wbc .wbc-h').count()) === 4 && await page.isVisible('.wbc .wbc-stage-panel'), 'whiteboard-cleaner: four corner handles appear');
  await page.click('.wbc .wbc-go'); await page.waitForTimeout(1200);
  const px = await page.evaluate(() => { const c = document.querySelector('.wbc .wbc-out'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const at = (x, y) => Array.from(d.slice((y * c.width + x) * 4, (y * c.width + x) * 4 + 3)); return { corner: at(5, 5), line: at(Math.round(c.width / 2), Math.round(c.height / 2)), w: c.width }; });
  check(px.corner.every((v) => v >= 240) && px.line[0] < 100 && px.line[2] > px.line[0], 'whiteboard-cleaner: background white, blue line stays');
  await page.uncheck('.wbc .wbc-clean'); await page.waitForTimeout(800);
  const shade = await page.evaluate(() => { const c = document.querySelector('.wbc .wbc-out'); return c.getContext('2d').getImageData(5, 5, 1, 1).data[0]; });
  check(shade < 240, 'whiteboard-cleaner: cleaning off keeps the grey shading');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.wbc .wbc-png')]);
  check(dl.suggestedFilename() === 'board-clean.png', 'whiteboard-cleaner: downloads the PNG');
};
