// #T1479 Drawing pad
export const path = '/everyday/drawing-pad/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/drawing-pad/`); await page.waitForTimeout(400);
  const ink = () => page.evaluate(() => { const c = document.querySelector('.dp .dp-cv'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; });
  check((await ink()) === 0, 'drawing-pad: starts empty');
  const bx = async () => { await page.evaluate(() => document.querySelector('.dp .dp-cv').scrollIntoView({ block: 'center' })); return page.locator('.dp .dp-cv').boundingBox(); }; // keep the canvas clear of the bottom bar
  let box = await bx();
  await page.mouse.move(box.x + 50, box.y + 50); await page.mouse.down(); await page.mouse.move(box.x + 200, box.y + 120, { steps: 5 }); await page.mouse.up();
  const a = await ink();
  check(a > 100, 'drawing-pad: brush leaves ink');
  await page.click('.dp .dp-undo');
  check((await ink()) === 0, 'drawing-pad: undo removes the stroke');
  await page.click('.dp .dp-redo');
  check((await ink()) === a, 'drawing-pad: redo brings it back');
  await page.click('.dp [data-tool="fill"]'); await page.click('.dp .dp-sw[data-c="#c62828"]');
  box = await bx(); await page.mouse.click(box.x + 300, box.y + Math.min(300, box.height / 2));
  check((await ink()) > a * 10, 'drawing-pad: fill covers the blank area');
};
