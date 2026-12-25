// #T1491 Profile picture maker
export const path = '/documents/profile-picture-maker/';
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFUlEQVR4nGP8z8DwnwEJMCFzcAoAAJ0DAQQq9CnDAAAAAElFTkSuQmCC', 'base64');
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/profile-picture-maker/`); await page.waitForTimeout(300);
  const px = (x, y) => page.evaluate(([x, y]) => Array.from(document.querySelector('.ppm-canvas').getContext('2d').getImageData(x, y, 1, 1).data), [x, y]);
  check((await px(200, 200))[3] === 255, 'profile-picture: empty frame shows the white background colour');
  await page.setInputFiles('.ppm .ppm-in', { name: 'a.png', mimeType: 'image/png', buffer: PNG }); await page.waitForTimeout(400);
  await page.selectOption('.ppm .ppm-shape', 'circle');
  check((await px(2, 2))[3] === 0 || (await px(2, 2))[3] < 255, 'profile-picture: circle leaves the corner see-through (or empty) once the colour is transparent');
  await page.selectOption('.ppm .ppm-bgmode', 'clear');
  check((await px(2, 2))[3] === 0, 'profile-picture: transparent background keeps the circle corner clear');
  check((await px(200, 200))[3] > 0 && (await px(200, 200))[0] > 200, 'profile-picture: the photo fills the middle (the test picture is red and part see-through)');
  await page.fill('.ppm .ppm-bw', '20'); await page.fill('.ppm .ppm-bc', '#ff0000');
  const e = await px(200, 3); check(e[0] === 255 && e[1] === 0 && e[3] === 255, 'profile-picture: border colour shows at the edge');
  await page.selectOption('.ppm .ppm-size', '800');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.ppm .ppm-save')]);
  check(dl.suggestedFilename() === 'profile-picture-800.png', 'profile-picture: saves a PNG named for the size');
};
