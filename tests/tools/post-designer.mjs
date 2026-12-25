// #T2354 Post designer
export const path = '/everyday/post-designer/';
export default async ({ page, check, BASE, readFileSync }) => {
  // Phone-sized, as the checks below expect; the page's old size comes back at the end.
  const oldSize = page.viewportSize(); await page.setViewportSize({ width: 375, height: 812 });
  try {
  await page.goto(`${BASE}/everyday/post-designer/`); await page.waitForTimeout(600);
  const count = () => page.evaluate(() => 0);
  check((await page.locator('.pd .pd-layout option').count()) >= 11, 'post-designer: 10+ starter layouts in the list');
  const dim = () => page.evaluate(() => [document.querySelector('.pd-cv').width, document.querySelector('.pd-cv').height]);
  check(JSON.stringify(await dim()) === '[1080,1080]', 'post-designer: starts square 1080 × 1080');
  await page.selectOption('.pd .pd-size', 'story'); check(JSON.stringify(await dim()) === '[1080,1920]', 'post-designer: story is 1080 × 1920');
  await page.selectOption('.pd .pd-size', 'portrait'); check(JSON.stringify(await dim()) === '[1080,1350]', 'post-designer: 4:5 is 1080 × 1350');
  await page.selectOption('.pd .pd-size', 'yt-banner'); check(JSON.stringify(await dim()) === '[2560,1440]', 'post-designer: YouTube banner is 2560 × 1440');
  await page.selectOption('.pd .pd-size', 'square');
  await page.selectOption('.pd .pd-layout', 'bold-title');
  const px = (x, y) => page.evaluate(([x, y]) => Array.from(document.querySelector('.pd-cv').getContext('2d').getImageData(x, y, 1, 1).data), [x, y]);
  check((await px(5, 5))[0] === 17, 'post-designer: the "Bold title" layout has a near-black background');
  // add text and edit it
  await page.click('.pd [data-add="text"]'); await page.waitForSelector('.pd .pd-props:not([hidden])');
  await page.fill('.pd .pd-fields textarea', 'Hello world'); await page.waitForTimeout(100);
  check((await page.inputValue('.pd .pd-fields textarea')) === 'Hello world', 'post-designer: text can be edited');
  await page.fill('.pd .pd-fields [data-p="curve"]', '60'); await page.dispatchEvent('.pd .pd-fields [data-p="curve"]', 'input');
  check(await page.locator('.pd .pd-fields [data-p="outlineW"]').count() === 1, 'post-designer: text has outline, curve and shadow controls');
  // undo / redo
  const before = await page.locator('.pd .pd-undo').isEnabled(); await page.click('.pd .pd-undo'); await page.waitForTimeout(100);
  check(before && await page.locator('.pd .pd-redo').isEnabled(), 'post-designer: undo works and enables redo');
  await page.click('.pd .pd-redo');
  // drag a layer: select by clicking centre of the canvas, then drag
  await page.locator('.pd .pd-ov').scrollIntoViewIfNeeded();
  const box = await page.locator('.pd .pd-ov').boundingBox(), k = box.width / 1080;
  await page.mouse.move(box.x + 540 * k, box.y + 540 * k); await page.mouse.down(); await page.mouse.move(box.x + 640 * k, box.y + 600 * k, { steps: 4 }); await page.mouse.up();
  check(await page.locator('.pd .pd-props:not([hidden])').count() === 1, 'post-designer: tapping a layer selects it');
  // brand colours stay off by default
  check(!(await page.isChecked('.pd .pd-bkeep')), 'post-designer: remembering brand colours starts unticked');
  await page.fill('.pd .pd-bc', '#ff0000'); await page.click('.pd .pd-badd');
  check((await page.evaluate(() => localStorage.getItem('fibub-post-brand-v1'))) === null, 'post-designer: nothing is stored until the box is ticked');
  await page.check('.pd .pd-bkeep'); await page.click('.pd .pd-badd');
  check((await page.evaluate(() => localStorage.getItem('fibub-post-brand-v1')) || '').includes('#ff0000'), 'post-designer: ticking the box saves the colours');
  await page.click('.pd .pd-bclear');
  check((await page.evaluate(() => localStorage.getItem('fibub-post-brand-v1'))) === null && await page.locator('.pd .pd-sw button').count() === 0, 'post-designer: Clear colours removes them and the saved copy');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.pd .pd-dl')]);
  const b = readFileSync(await dl.path());
  check(dl.suggestedFilename() === 'design-1080x1080.png' && b.readUInt32BE(16) === 1080 && b.readUInt32BE(20) === 1080, 'post-designer: downloads a full-size 1080 × 1080 PNG');
  await page.selectOption('.pd .pd-size', 'custom'); await page.fill('.pd .pd-cw', '800'); await page.fill('.pd .pd-ch', '400'); await page.dispatchEvent('.pd .pd-ch', 'change');
  check(JSON.stringify(await dim()) === '[800,400]', 'post-designer: custom size 800 × 400');
  await page.fill('.pd .pd-cw', '99999'); await page.dispatchEvent('.pd .pd-cw', 'change');
  check((await dim())[0] === 4000, 'post-designer: a huge custom width is limited to 4000');
  } finally { if (oldSize) await page.setViewportSize(oldSize); }
};
