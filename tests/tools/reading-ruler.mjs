// #T1272 Reading ruler and magnifier
export const path = '/everyday/reading-ruler/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/reading-ruler/`); await page.waitForTimeout(500);
  const num = (sel, prop) => page.$eval(sel, (el, p) => parseFloat(el.style[p]), prop);
  check(await page.isVisible('.rr-band') && (await num('.rr-band', 'height')) === 48, 'reading-ruler: band shows at 48 px by default');
  await page.locator('.rr-scroll').scrollIntoViewIfNeeded(); await page.evaluate(() => window.scrollBy(0, 150)); const st = await page.locator('.rr-stage').boundingBox();
  await page.mouse.move(st.x + 100, st.y + 200);
  check(Math.abs((await num('.rr-band', 'top')) - (200 - 24)) < 2, 'reading-ruler: band follows the pointer (top = 176)');
  check(Math.abs((await num('.rr-top', 'height')) - 176) < 2, 'reading-ruler: shade above the band is 176 px');
  await page.focus('.rr-scroll');
  const before = await num('.rr-band', 'top');
  await page.keyboard.press('ArrowDown');
  check(Math.abs((await num('.rr-band', 'top')) - before - 10) < 0.5, 'reading-ruler: Down arrow moves the band 10 px');
  await page.keyboard.press(']');
  check((await num('.rr-band', 'height')) === 52, 'reading-ruler: ] makes the band 4 px taller');
  await page.keyboard.press('l');
  check(await page.isVisible('.rr-lens') && (await page.textContent('.rr-lens-in')).includes('reading ruler'), 'reading-ruler: L shows the magnifier with a copy of the text');
  const tr = await page.$eval('.rr-lens-in', (e) => e.style.transform);
  check(tr.includes('scale(2.5)'), 'reading-ruler: magnifier zoom 2.5x');
  await page.keyboard.press('+');
  check((await page.$eval('.rr-lens-in', (e) => e.style.transform)).includes('scale(3)'), 'reading-ruler: + raises zoom to 3x');
  await page.fill('.rr-in', '');
  check((await page.textContent('.rr-content')).includes('Paste some text') && !(await page.textContent('.rr-content')).includes('NaN'), 'reading-ruler: empty text gives a hint');
};
