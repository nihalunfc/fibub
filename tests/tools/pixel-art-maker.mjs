// #T1492 Pixel art maker
export const path = '/everyday/pixel-art-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/pixel-art-maker/`); await page.waitForTimeout(300);
  await page.selectOption('.pam .pam-n', '8');
  const cell = async (cx, cy) => page.evaluate(([cx, cy]) => { const c = document.querySelector('.pam-canvas'); const s = c.width / 8; return Array.from(c.getContext('2d').getImageData(cx * s + s / 2, cy * s + s / 2, 1, 1).data); }, [cx, cy]);
  const tap = async (cx, cy) => { const b = await page.locator('.pam .pam-canvas').boundingBox(); await page.mouse.click(b.x + ((cx + .5) / 8) * b.width, b.y + ((cy + .5) / 8) * b.height); };
  await page.selectOption('.pam .pam-mirror', 'x'); await page.click('.pam .pam-s:nth-child(4)'); await tap(2, 3);
  const a = await cell(2, 3), b = await cell(5, 3), c = await cell(0, 0);
  check(a[0] === 237 && a[1] === 28 && b[0] === 237 && b[1] === 28, 'pixel-art: mirror left-right paints the opposite square too');
  check(!(c[0] === 237 && c[1] === 28), 'pixel-art: other squares stay empty');
  await page.click('.pam .pam-undo'); const u = await cell(2, 3); check(!(u[0] === 237 && u[1] === 28), 'pixel-art: undo removes the stroke');
  await page.selectOption('.pam .pam-scale', '4');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.pam .pam-save')]);
  check(dl.suggestedFilename() === 'pixel-art-8x8-4x.png', 'pixel-art: PNG named by grid and scale');
  check((await page.textContent('.pam .pam-msg')).includes('32 x 32'), 'pixel-art: 8 squares at 4x is 32 x 32 px');
};
