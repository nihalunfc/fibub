// #T1591 Photo to sketch
export const path = '/documents/photo-to-sketch/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/photo-to-sketch/`); await page.waitForTimeout(300);
  const png = Buffer.from(await page.evaluate(() => {
    const c = document.createElement('canvas'); c.width = 40; c.height = 30; const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, 40, 30); x.fillStyle = '#000'; x.fillRect(10, 8, 20, 14);
    return c.toDataURL('image/png').split(',')[1];
  }), 'base64');
  check(await page.isHidden('.pts .pts-work'), 'photo-to-sketch: controls hidden until a photo is chosen');
  await page.setInputFiles('.pts .pts-file', { name: 'box.png', mimeType: 'image/png', buffer: png });
  await page.waitForTimeout(500);
  check(await page.isVisible('.pts .pts-cv') && (await page.textContent('.pts .pts-dims')).includes('40 x 30'), 'photo-to-sketch: photo opens at 40 x 30');
  const px = (x, y) => page.evaluate(([x, y]) => [...document.querySelector('.pts .pts-cv').getContext('2d').getImageData(x, y, 1, 1).data], [x, y]);
  check((await px(2, 2))[0] === 255, 'photo-to-sketch: pencil sketch of a plain corner is white');
  await page.click('.pts [data-fx="line"]'); await page.waitForTimeout(150);
  const edge = await px(10, 15), inside = await px(20, 15);
  check(edge[0] < 128 && inside[0] === 255, 'photo-to-sketch: line art draws the edge and leaves the inside white');
  await page.check('.pts .pts-orig'); await page.waitForTimeout(150);
  check((await px(20, 15))[0] === 0, 'photo-to-sketch: original toggle shows the black box');
};
