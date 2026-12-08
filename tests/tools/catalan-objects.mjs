// #T1683 Catalan objects
export const path = '/science/catalan-objects/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/catalan-objects/`); await page.waitForTimeout(1200);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  check((await txt('.co-count')).startsWith('C(3) = 5') && (await page.locator('.co-six canvas').count()) === 6, `catalan-objects: n = 3 gives 5 and six pictures (${await txt('.co-count')})`);
  check((await txt('.co-facts')).includes('C(3)5') && (await txt('.co-rec')).includes('= 5'), 'catalan-objects: C(3) = 5 and the recurrence');
  // n = 4: 14 and the recurrence 1x5 + 1x2 + 2x1 + 5x1
  await page.fill('.co-n', '4'); await page.dispatchEvent('.co-n', 'change'); await page.waitForTimeout(400);
  check((await txt('.co-count')).startsWith('C(4) = 14') && (await txt('.co-rec')).includes('1×5 + 1×2 + 2×1 + 5×1') && (await txt('.co-facts')).includes('1, 6, 6, 1'), `catalan-objects: n = 4 gives 14 (${await txt('.co-rec')})`);
  // play lights a pair
  await page.click('.co-step'); await page.waitForTimeout(200);
  check((await txt('.co-map')).startsWith('Pair 1:'), `catalan-objects: Next pair lights pair 1 (${(await txt('.co-map')).slice(0, 60)})`);
  // gallery: n = 8 has 1,430 objects; tap a tile selects it
  await page.selectOption('.co-ex', '4'); await page.waitForTimeout(500);
  check((await txt('.co-gh')).includes('1,430') && (await txt('.co-count')).startsWith('C(8) = 1,430'), 'catalan-objects: n = 8 lists 1,430 objects');
  await page.locator('.co-cv').scrollIntoViewIfNeeded(); const b = await page.locator('.co-cv').boundingBox();
  await page.mouse.click(b.x + 30, b.y + 30); await page.waitForTimeout(300);
  check((await txt('.co-map')).includes('Press Play') && /^Page \d+ of 120$/.test(await txt('.co-pgl')), `catalan-objects: gallery page shown (${await txt('.co-pgl')})`);
  // ballot 5 v 3: 14 strictly ahead of 56
  await page.selectOption('.co-ex', '5'); await page.waitForTimeout(400);
  check((await txt('.co-ballot')).startsWith('56 orders') && (await txt('.co-ballot')).includes('strictly ahead in 14'), `catalan-objects: ballot 5-3 (${await txt('.co-ballot')})`);
  // broken: n = 15 too many to list
  await page.selectOption('.co-ex', '7'); await page.waitForTimeout(400);
  check((await txt('.co-count')).includes('9,694,845') && (await txt('.co-gh')).includes('too many to list') && !(await page.locator('.co-cv').isVisible()), 'catalan-objects: n = 15 shows the count only');
  await page.selectOption('.co-ex', '8'); await page.waitForTimeout(400);
  check((await txt('.co-count')).includes('3,814,986,502,092,304'), 'catalan-objects: C(30) is exact');
  // broken: n = 1 formula wrong; growth graph reads
  await page.selectOption('.co-ex', '9'); await page.locator('.co-as').scrollIntoViewIfNeeded(); const a = await page.locator('.co-as').boundingBox();
  await page.mouse.click(a.x + 44 + 2, a.y + a.height / 2); await page.waitForTimeout(200);
  check((await txt('.co-aread')).startsWith('n = 1:') && (await txt('.co-facts')).includes('error 55.7%'), `catalan-objects: n = 1 formula is far off (${await txt('.co-aread')})`);
  // edge: out-of-range n
  await page.fill('.co-n', '99'); await page.dispatchEvent('.co-n', 'change'); await page.waitForTimeout(300);
  check(await page.locator('.co-err').isVisible() && (await txt('.co-count')).startsWith('C(30)') && !(await txt('.co')).includes('NaN'), 'catalan-objects: n = 99 is capped at 30 with a message');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.co-csv')]);
  check(dl.suggestedFilename().endsWith('.csv'), 'catalan-objects: CSV downloads');
};
