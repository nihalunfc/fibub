// #T2362 Screenshot stitcher
export const path = '/everyday/screenshot-stitcher/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/screenshot-stitcher/`); await page.waitForTimeout(300);
  await page.click('.ss-sample'); await page.waitForTimeout(1500);
  check((await page.inputValue('.ss-top')) === '40' && (await page.inputValue('.ss-bot')) === '48', 'screenshot-stitcher: finds 40 top and 48 bottom bar rows, got ' + await page.inputValue('.ss-top') + '/' + await page.inputValue('.ss-bot'));
  const seams = await page.locator('.ss-seam input').evaluateAll((els) => els.map((e) => e.value));
  check(seams.join() === '172,172', 'screenshot-stitcher: overlaps 172 and 172, got ' + seams);
  check((await page.textContent('.ss-size')).includes('360 x 1400'), 'screenshot-stitcher: result 360 x 1400, got ' + await page.textContent('.ss-size'));
  check((await page.textContent('.ss-msg')).startsWith('Joined 3'), 'screenshot-stitcher: says it joined 3');
  // nudge: +5 on the first join shortens the result by 5
  await page.click('[data-seam="0"] button[aria-label^="More overlap"]'); await page.waitForTimeout(300);
  check((await page.textContent('.ss-size')).includes('360 x 1395'), 'screenshot-stitcher: nudging +5 gives 1395, got ' + await page.textContent('.ss-size'));
  // reorder: move the first down; the finder runs again
  await page.click('.ss-list li:first-child button[aria-label^="Move down"]'); await page.waitForTimeout(1200);
  const names = await page.locator('.ss-list li span').allTextContents();
  check(names[0].includes('sample-2') && (await page.textContent('.ss-msg')).includes('Could not find'), 'screenshot-stitcher: wrong order is reported');
  // blank input: nothing to join
  await page.click('.ss-list li:first-child button[aria-label^="Remove"]'); await page.waitForTimeout(1000);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.ss-dl')]);
  check(dl.suggestedFilename().endsWith('-stitched.png'), 'screenshot-stitcher: downloads a PNG');
};
