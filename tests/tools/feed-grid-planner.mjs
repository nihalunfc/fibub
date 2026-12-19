// #T2356 Feed planner
export const path = '/everyday/feed-grid-planner/';
export default async ({ page, check, BASE }) => {
  // Phone-sized, as the checks below expect; the page's old size comes back at the end.
  const oldSize = page.viewportSize(); await page.setViewportSize({ width: 375, height: 812 });
  try {
  await page.goto(`${BASE}/everyday/feed-grid-planner/`); await page.waitForTimeout(600);
  const mk = async (col, w, h) => ({ name: col.slice(1) + '.png', mimeType: 'image/png', buffer: Buffer.from(await page.evaluate(([c, w, h]) => { const e = document.createElement('canvas'); e.width = w; e.height = h; const x = e.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.fillRect(w / 2 - 10, h / 2 - 10, 20, 20); return e.toDataURL('image/png').split(',')[1]; }, [col, w, h]), 'base64') });
  await page.setInputFiles('.fg .fg-file', [await mk('#ff0000', 400, 300), await mk('#00ff00', 300, 400), await mk('#0000ff', 300, 300), await mk('#ffff00', 600, 300)]);
  await page.waitForSelector('.fg .fg-tile'); await page.waitForTimeout(500);
  check(await page.locator('.fg .fg-tile').count() === 4, 'feed-grid-planner: 4 photos make 4 tiles');
  const order = () => page.getAttribute('.fg .fg-grid', 'data-order');
  const o0 = await order(); check(o0 === '1,2,3,4', 'feed-grid-planner: starts in the order added');
  const size = () => page.evaluate(() => { const t = document.querySelector('.fg-tile').getBoundingClientRect(); return t.width / t.height; });
  check(Math.abs((await size()) - 0.75) < 0.02, 'feed-grid-planner: grid tiles are 3:4');
  await page.selectOption('.fg .fg-crop', '1x1'); check(Math.abs((await size()) - 1) < 0.02, 'feed-grid-planner: square mode makes square tiles');
  await page.selectOption('.fg .fg-crop', '3x4');
  await page.click('.fg .fg-later'); check((await order()) === '2,1,3,4', 'feed-grid-planner: Later moves the chosen post one place on');
  await page.click('.fg .fg-first'); check((await order()) === '1,2,3,4', 'feed-grid-planner: Earlier moves it back');
  check(await page.locator('.fg .fg-first').isDisabled(), 'feed-grid-planner: first post has no Earlier');
  // drag the grip of tile 1 onto position 3 (the third column of the first row)
  await page.locator('.fg .fg-grid').scrollIntoViewIfNeeded(); const g = await page.locator('.fg .fg-tile .fg-grip').first().boundingBox(), gr = await page.locator('.fg .fg-grid').boundingBox();
  await page.mouse.move(g.x + 10, g.y + 10); await page.mouse.down(); await page.mouse.move(gr.x + gr.width - 20, gr.y + 20, { steps: 5 }); await page.mouse.up();
  check((await order()) === '2,3,1,4', 'feed-grid-planner: dragging the grip to the third column reorders (' + await order() + ')');
  // set a crop point on the wide picture
  await page.locator('.fg .fg-tile').nth(3).click();
  check((await page.textContent('.fg .fg-warn')).includes('wide'), 'feed-grid-planner: a wide picture gets a warning about the 3:4 crop');
  await page.locator('.fg .fg-pv').click({ position: { x: 20, y: 20 } });
  check((await page.textContent('.fg .fg-warn')).includes('keeps 38%'), 'feed-grid-planner: a 2:1 picture keeps 38% (37.5) in the 3:4 grid crop');
  // storage is opt-in (fresh page, two photos)
  await page.goto(`${BASE}/everyday/feed-grid-planner/`); await page.waitForLoadState('networkidle'); await page.waitForTimeout(800);
  await page.setInputFiles('.fg .fg-file', [await mk('#ff0000', 400, 300), await mk('#00ff00', 300, 400), await mk('#0000ff', 300, 300), await mk('#ffff00', 600, 300)]); await page.waitForSelector('.fg .fg-tile'); await page.waitForTimeout(500);
  const dbs = () => page.evaluate(async () => (await indexedDB.databases()).map((d) => d.name));
  check(!(await dbs()).includes('fibub-feed-v1') && !(await page.isChecked('.fg .fg-store')), 'feed-grid-planner: nothing is stored and the box is unticked');
  await page.check('.fg .fg-store'); for (let i = 0; i < 40 && !(await dbs()).includes('fibub-feed-v1'); i++) await page.waitForTimeout(250); await page.waitForTimeout(1500);
  check((await dbs()).includes('fibub-feed-v1'), 'feed-grid-planner: ticking the box saves the plan ');
  await page.reload(); await page.waitForTimeout(1500);
  check(await page.locator('.fg .fg-tile').count() === 4, 'feed-grid-planner: the saved plan comes back after reload');
  await page.click('.fg .fg-clear'); await page.waitForTimeout(500);
  check(await page.locator('.fg .fg-tile').count() === 0 && !(await page.isChecked('.fg .fg-store')), 'feed-grid-planner: Clear removes the photos and unticks the box');
  await page.reload(); await page.waitForTimeout(800);
  check(await page.locator('.fg .fg-tile').count() === 0, 'feed-grid-planner: nothing comes back after Clear');
  } finally { if (oldSize) await page.setViewportSize(oldSize); }
};
