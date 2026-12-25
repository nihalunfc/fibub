// #T1603 Magnetic pendulum
export const path = '/science/magnetic-pendulum/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/magnetic-pendulum/`); await page.waitForTimeout(500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const colours = () => page.evaluate(() => { const c = document.querySelector('.mp-cv'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const s = new Set(); for (let i = 0; i < d.length; i += 4 * 37) s.add((d[i] >> 4) | ((d[i + 1] >> 4) << 4) | ((d[i + 2] >> 4) << 8)); return s.size; });
  await page.waitForFunction(() => document.querySelector('.mp-bar i').style.width === '0px' || document.querySelector('.mp-bar i').style.width === '0', null, { timeout: 60000 });
  check(await colours() >= 4, `magnetic-pendulum: basin picture has several colours (${await colours()})`);
  // tap: a path is drawn and a magnet reported
  await page.locator('.mp-cv').scrollIntoViewIfNeeded(); const b = await page.locator('.mp-cv').boundingBox();
  await page.mouse.click(b.x + b.width * 0.7, b.y + b.height * 0.35); await page.waitForTimeout(300);
  check((await txt('.mp-read')).includes('settles on magnet'), `magnetic-pendulum: tap reports a magnet (${await txt('.mp-read')})`);
  check((await txt('.mp-read')).includes('second bob'), 'magnetic-pendulum: twin bob is compared');
  // typed magnets and bad input
  await page.fill('.mp-m', '1,2,3'); await page.waitForTimeout(200);
  check(await page.locator('.mp-err').isVisible() && !(await txt('.mp')).includes('NaN'), 'magnetic-pendulum: bad magnet text gives a message');
  await page.fill('.mp-m', '0,1; -0.87,-0.5; 0.87,-0.5; 0,0.0'); await page.waitForTimeout(300);
  check(!(await page.locator('.mp-err').isVisible()), 'magnetic-pendulum: four typed magnets accepted');
  // broken: low friction shows unsettled grey share
  await page.selectOption('.mp-ex', 'lowfric'); await page.waitForTimeout(300);
  await page.waitForFunction(() => /had not settled/.test(document.querySelector('.mp-note').textContent), null, { timeout: 120000 });
  check((await txt('.mp-note')).includes('had not settled'), `magnetic-pendulum: friction 0.02 warns about unsettled starts (${(await txt('.mp-note')).slice(0, 80)})`);
  // knife edge example
  await page.selectOption('.mp-ex', 'knife'); await page.waitForTimeout(500);
  check((await txt('.mp-read')).includes('still swinging'), `magnetic-pendulum: knife edge never settles (${await txt('.mp-read')})`);
  // slider changes the friction label
  await page.selectOption('.mp-ex', 'three'); await page.fill('.mp-f', '0.4'); await page.dispatchEvent('.mp-f', 'input');
  check((await txt('.mp-fo')) === '0.4', 'magnetic-pendulum: friction slider updates');
  await page.waitForFunction(() => document.querySelector('.mp-bar i').style.width === '0px' || document.querySelector('.mp-bar i').style.width === '0', null, { timeout: 60000 });
  // measure the border
  await page.click('.mp-meas'); await page.waitForSelector('.mp-facts div', { timeout: 60000 });
  const dim = Number((await txt('.mp-facts')).match(/Border dimension([0-9.]+)/)?.[1]);
  check(dim >= 1 && dim <= 2, `magnetic-pendulum: border dimension between 1 and 2 (${dim})`);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.mp-png')]); check(dl.suggestedFilename().endsWith('.png'), 'magnetic-pendulum: PNG downloads');
  await page.locator('.mp-cv').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/') + 'magnetic-pendulum-375.png' });
};
